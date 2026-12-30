import { addDays, fromDayNumber, toDayNumber, weekdayOf, weekNumber } from './dates';
import type {
	LocalDate,
	Pickup,
	PickupDay,
	ScheduleVersion,
	StreamRule,
	Zone,
	ZoneSelection
} from './types';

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

/** Like {@link getPickups}, with everything collected on one date combined. */
export function getPickupDays(
	versions: ScheduleVersion[],
	selection: ZoneSelection,
	from: LocalDate,
	to: LocalDate
): PickupDay[] {
	const days: PickupDay[] = [];
	for (const { date, scheduled, streams } of getPickups(versions, selection, from, to)) {
		let day = days.at(-1);
		if (day?.date !== date) days.push((day = { date, streams: [], moved: [] }));
		day.streams = [...new Set([...day.streams, ...streams])];
		if (scheduled !== date) day.moved.push({ from: scheduled, streams });
	}
	return days;
}

/** The first and last dates the schedule covers. No `to` means it has no end. */
export function getPublishedRange(versions: ScheduleVersion[]): {
	from: LocalDate;
	to?: LocalDate;
} {
	return { from: versions[0].validFrom, to: versions.at(-1)!.validTo };
}

export function byDate(days: PickupDay[]): Record<LocalDate, PickupDay> {
	return Object.fromEntries(days.map((day) => [day.date, day]));
}

/** The first day with a pickup on or after `today`, looking up to `horizonDays` ahead. */
export function getNextPickup(
	versions: ScheduleVersion[],
	selection: ZoneSelection,
	today: LocalDate,
	horizonDays = 60
): PickupDay | undefined {
	return getPickupDays(versions, selection, today, addDays(today, horizonDays))[0];
}

/**
 * Every pickup day in the Monday-based week of the next pickup, including days already
 * past, since shifts can split one week's collection over several dates.
 */
export function getPickupWeek(
	versions: ScheduleVersion[],
	selection: ZoneSelection,
	today: LocalDate
): PickupDay[] {
	const next = getNextPickup(versions, selection, today);
	if (!next) return [];
	const monday = mondayOf(next.date);
	return getPickupDays(versions, selection, monday, addDays(monday, 6));
}

/**
 * What tells a weekday's groups apart: for each group, the days and streams that not
 * every group has. Compares next week, or the rest of this one when the schedule ends.
 */
export function getGroupDifferences(
	versions: ScheduleVersion[],
	zoneSet: string,
	day: Zone['day'],
	groups: string[],
	today: LocalDate
): Record<string, Pick<PickupDay, 'date' | 'streams'>[]> {
	const compare = (from: LocalDate, to: LocalDate) =>
		groups.map((group) => getPickupDays(versions, { [zoneSet]: { day, group } }, from, to));

	const nextMonday = addDays(mondayOf(today), 7);
	let weeks = compare(nextMonday, addDays(nextMonday, 6));
	if (weeks.every((week) => week.length === 0)) {
		weeks = compare(today, addDays(nextMonday, -1));
	}

	const collected = weeks.map((week) => new Set(week.flatMap((d) => d.streams)));
	const own = (stream: string) => !collected.every((streams) => streams.has(stream));

	return Object.fromEntries(
		groups.map((group, index) => [
			group,
			weeks[index]
				.map(({ date, streams }) => ({ date, streams: streams.filter(own) }))
				.filter((d) => d.streams.length > 0)
		])
	);
}

/** The zone sets in use from `today` for `horizonDays`, in order, and when each applies. */
export function getZoneSets(
	versions: ScheduleVersion[],
	today: LocalDate,
	horizonDays: number
): { zoneSet: string; from: LocalDate }[] {
	const until = addDays(today, horizonDays);
	const current = versions.filter((v) => v.validTo === undefined || v.validTo >= today);
	// Once every version has ended, the last one is still the resident's.
	const used = current.length
		? current.filter((v, i) => i === 0 || v.validFrom <= until)
		: versions.slice(-1);
	return used
		.filter((v, i) => used.findIndex((other) => other.zones === v.zones) === i)
		.map((v) => ({ zoneSet: v.zones, from: v.validFrom > today ? v.validFrom : today }));
}

function mondayOf(date: LocalDate): LocalDate {
	return addDays(date, 1 - weekdayOf(toDayNumber(date)));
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
