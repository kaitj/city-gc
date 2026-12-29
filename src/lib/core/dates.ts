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

export function addDays(date: LocalDate, days: number): LocalDate {
	return fromDayNumber(toDayNumber(date) + days);
}

/** `month` is `YYYY-MM`. */
export function addMonths(month: string, count: number): string {
	const [year, number] = month.split('-').map(Number);
	return new Date(Date.UTC(year, number - 1 + count, 1)).toISOString().slice(0, 7);
}

/** A month as Sunday-first weeks, with `null` for cells outside the month. */
export function monthGrid(month: string): (LocalDate | null)[][] {
	const first = toDayNumber(`${month}-01`);
	const length = toDayNumber(`${addMonths(month, 1)}-01`) - first;
	const cells: (LocalDate | null)[] = Array(weekdayOf(first) % 7).fill(null);
	for (let day = 0; day < length; day++) cells.push(fromDayNumber(first + day));
	while (cells.length % 7) cells.push(null);
	return Array.from({ length: cells.length / 7 }, (_, i) => cells.slice(i * 7, i * 7 + 7));
}
