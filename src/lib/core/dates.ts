import type { LocalDate, Weekday } from './types';

// All arithmetic is in UTC so that daylight saving never changes a date.
const DAY_MS = 86_400_000;

/** Days since 1970-01-01. */
export function toDayNumber(date: LocalDate): number {
	const ms = Date.parse(`${date}T00:00:00Z`);
	// Date.parse rolls 2026-02-30 over to March, so compare the round trip.
	if (Number.isNaN(ms) || fromDayNumber(ms / DAY_MS) !== date) {
		throw new RangeError(`Invalid date: ${date}`);
	}
	return ms / DAY_MS;
}

export function fromDayNumber(day: number): LocalDate {
	return new Date(day * DAY_MS).toISOString().slice(0, 10);
}

export function weekdayOf(day: number): Weekday {
	// Day 0 was a Thursday.
	return (((((day + 3) % 7) + 7) % 7) + 1) as Weekday;
}

/** Counts Monday-based weeks, so two dates in one week give the same number. */
export function weekNumber(day: number): number {
	return Math.floor((day + 3) / 7);
}

export function todayIn(timeZone: string, now: Date = new Date()): LocalDate {
	const parts = new Intl.DateTimeFormat('en-CA', {
		timeZone,
		year: 'numeric',
		month: '2-digit',
		day: '2-digit'
	}).formatToParts(now);
	const part = (type: Intl.DateTimeFormatPartTypes) => parts.find((p) => p.type === type)!.value;
	return `${part('year')}-${part('month')}-${part('day')}`;
}
