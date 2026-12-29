import type { City } from './cities/types';
import { addDays, todayIn } from './core/dates';
import { toIcs } from './core/ics';
import { getPickups } from './core/schedule';
import type { Zone } from './core/types';
import { shortDate } from './format';
import { messages } from './messages';

export function calendarFile(zoneSet: string, { day, group }: Zone): string {
	return `${[zoneSet, day, group].filter((part) => part !== undefined).join('-')}.ics`;
}

/** Every zone of a city, each of which gets its own calendar file. */
export function calendarZones(city: City) {
	return Object.entries(city.zoneSets).flatMap(([zoneSet, { days, groups }]) =>
		days.flatMap((day) =>
			(groups ?? [undefined]).map((group) => {
				const zone: Zone = group === undefined ? { day } : { day, group };
				return { file: calendarFile(zoneSet, zone), zoneSet, zone };
			})
		)
	);
}

/** The whole published schedule for one zone. */
export function buildCalendar(city: City, zoneSet: string, zone: Zone, now: Date): string {
	const versions = city.versions.filter((v) => v.zones === zoneSet);
	const from = versions[0].validFrom;
	// A schedule with no end is written a year past the build. With an end, the margin keeps
	// a last pickup that a holiday moved past it.
	const { validTo } = versions.at(-1)!;
	const to = validTo ? addDays(validTo, 31) : addDays(todayIn(city.timeZone, now), 365);
	const events = getPickups(versions, { [zoneSet]: zone }, from, to).map(
		({ date, scheduled, streams }) => ({
			// Recycling can shift apart from the rest, so the date alone is not unique.
			uid: `${city.id}-${calendarFile(zoneSet, zone)}-${scheduled}-${[...streams].sort().join('.')}@city-gc`,
			date,
			summary: streams.map(messages.stream).join(', '),
			description:
				date === scheduled
					? undefined
					: messages.movedFrom(streams.map(messages.stream).join(', '), shortDate(scheduled))
		})
	);
	return toIcs(messages.title(city.name), events, now);
}
