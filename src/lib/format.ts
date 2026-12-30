import type { LocalDate, Weekday } from '#lib/core/types.js';

const LOCALE = 'en-CA';

// A LocalDate is formatted as UTC so the viewer's timezone cannot move it.
// Building a formatter is slow and a calendar formats hundreds of dates, so each is kept.
function formatter(options: Intl.DateTimeFormatOptions) {
	const format = new Intl.DateTimeFormat(LOCALE, { ...options, timeZone: 'UTC' });
	return (date: LocalDate) => format.format(new Date(`${date}T00:00:00Z`));
}

export const longDate = formatter({ weekday: 'long', month: 'long', day: 'numeric' });

export const shortDate = formatter({ weekday: 'short', month: 'short', day: 'numeric' });

export const fullDate = formatter({ year: 'numeric', month: 'long', day: 'numeric' });

const yearMonth = formatter({ year: 'numeric', month: 'long' });
export const monthName = (month: string) => yearMonth(`${month}-01`);

const monthOnly = formatter({ month: 'long' });
/** For where the year is already shown. */
export const monthNameWithoutYear = (month: string) => monthOnly(`${month}-01`);

const weekdayNames = {
	long: formatter({ weekday: 'long' }),
	short: formatter({ weekday: 'short' })
};
// 2024-01-01 was a Monday.
export const weekdayName = (day: Weekday, width: 'long' | 'short' = 'long') =>
	weekdayNames[width](`2024-01-0${day}`);
