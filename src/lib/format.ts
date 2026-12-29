import type { LocalDate, Weekday } from '#lib/core/types.js';

const LOCALE = 'en-CA';

// A LocalDate is formatted as UTC so the viewer's timezone cannot move it.
function format(date: LocalDate, options: Intl.DateTimeFormatOptions): string {
	return new Intl.DateTimeFormat(LOCALE, { ...options, timeZone: 'UTC' }).format(
		new Date(`${date}T00:00:00Z`)
	);
}

export const longDate = (date: LocalDate) =>
	format(date, { weekday: 'long', month: 'long', day: 'numeric' });

export const shortDate = (date: LocalDate) =>
	format(date, { weekday: 'short', month: 'short', day: 'numeric' });

export const fullDate = (date: LocalDate) =>
	format(date, { year: 'numeric', month: 'long', day: 'numeric' });

export const monthName = (month: string) =>
	format(`${month}-01`, { year: 'numeric', month: 'long' });

// 2024-01-01 was a Monday.
export const weekdayName = (day: Weekday, width: 'long' | 'short' = 'long') =>
	format(`2024-01-0${day}`, { weekday: width });
