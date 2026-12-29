import { fromDayNumber, toDayNumber, weekdayOf, weekNumber } from './dates';
import type { LocalDate, Pickup, ScheduleVersion, StreamRule, Zone, ZoneSelection } from './types';

/**
 * Pickups that happen from `from` to `to` inclusive, oldest first.
 * Versions with no zone in `selection` contribute nothing.
 */
export function getPickups(
	versions: ScheduleVersion[],
	selection: ZoneSelection,
	from: LocalDate,
	to: LocalDate
): Pickup[] {
	const first = toDayNumber(from);
	const last = toDayNumber(to);
	const pickups: Pickup[] = [];

	for (const version of versions) {
		const zone = selection[version.zones];
		if (!zone) continue;

		// A shift can move a pickup into the range from outside it.
		const reach = Math.max(
			0,
			...version.exceptions.map((e) =>
				e.to === null ? 0 : Math.abs(toDayNumber(e.to) - toDayNumber(e.from))
			)
		);
		const start = Math.max(first - reach, toDayNumber(version.validFrom));
		const end = Math.min(
			last + reach,
			version.validTo === undefined ? Infinity : toDayNumber(version.validTo)
		);

		const rules = version.rules.map((rule) => ({
			rule,
			anchorWeek: 'dates' in rule ? 0 : weekNumber(toDayNumber(rule.anchor))
		}));

		for (let day = start; day <= end; day++) {
			const scheduled = fromDayNumber(day);
			const byDate = new Map<LocalDate, string[]>();

			for (const { rule, anchorWeek } of rules) {
				if (!occursOn(rule, anchorWeek, zone, day, scheduled)) continue;
				const shift = version.exceptions.find(
					(e) => e.from === scheduled && (!e.streams || e.streams.includes(rule.stream))
				);
				const date = shift ? shift.to : scheduled;
				if (date === null) continue;
				const streams = byDate.get(date) ?? [];
				if (!streams.includes(rule.stream)) streams.push(rule.stream);
				byDate.set(date, streams);
			}

			for (const [date, streams] of byDate) {
				const actual = toDayNumber(date);
				if (actual >= first && actual <= last) pickups.push({ date, scheduled, streams });
			}
		}
	}

	return pickups.sort(
		(a, b) => a.date.localeCompare(b.date) || a.scheduled.localeCompare(b.scheduled)
	);
}

/**
 * Everything collected on the first pickup date on or after `today`, looking up to
 * `horizonDays` ahead.
 */
export function getNextPickup(
	versions: ScheduleVersion[],
	selection: ZoneSelection,
	today: LocalDate,
	horizonDays = 60
): Pick<Pickup, 'date' | 'streams'> | undefined {
	const to = fromDayNumber(toDayNumber(today) + horizonDays);
	const pickups = getPickups(versions, selection, today, to);
	if (pickups.length === 0) return undefined;

	const { date } = pickups[0];
	const streams = pickups.filter((p) => p.date === date).flatMap((p) => p.streams);
	return { date, streams: [...new Set(streams)] };
}

function occursOn(
	rule: StreamRule,
	anchorWeek: number,
	zone: Zone,
	day: number,
	scheduled: LocalDate
): boolean {
	if (rule.group !== undefined && rule.group !== zone.group) return false;

	if ('dates' in rule) {
		if (rule.day !== undefined && rule.day !== zone.day) return false;
		return rule.dates.includes(scheduled);
	}

	if (weekdayOf(day) !== zone.day) return false;
	if ((weekNumber(day) - anchorWeek) % rule.intervalWeeks !== 0) return false;
	return !rule.season || inSeason(scheduled.slice(5), rule.season);
}

function inSeason(monthDay: string, { from, to }: { from: string; to: string }): boolean {
	return from <= to ? monthDay >= from && monthDay <= to : monthDay >= from || monthDay <= to;
}
