import { addDays } from './dates';
import type { LocalDate } from './types';

export interface CalendarEvent {
	/** Must stay the same across builds, so that updates replace the event. */
	uid: string;
	date: LocalDate;
	summary: string;
	description?: string;
}

/** An iCalendar (RFC 5545) file of all-day events. */
export function toIcs(name: string, events: CalendarEvent[], stamp: Date): string {
	const created = stamp.toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
	const day = (date: LocalDate) => date.replace(/-/g, '');

	const lines = [
		'BEGIN:VCALENDAR',
		'VERSION:2.0',
		'PRODID:-//city-gc//Waste collection//EN',
		'CALSCALE:GREGORIAN',
		`X-WR-CALNAME:${escapeText(name)}`,
		// How often a subscribed calendar should look again. Apps may ignore it.
		'REFRESH-INTERVAL;VALUE=DURATION:P1D',
		'X-PUBLISHED-TTL:P1D',
		...events.flatMap((event) => [
			'BEGIN:VEVENT',
			`UID:${event.uid}`,
			`DTSTAMP:${created}`,
			`DTSTART;VALUE=DATE:${day(event.date)}`,
			// The end date is exclusive.
			`DTEND;VALUE=DATE:${day(addDays(event.date, 1))}`,
			`SUMMARY:${escapeText(event.summary)}`,
			...(event.description ? [`DESCRIPTION:${escapeText(event.description)}`] : []),
			// Does not mark the resident as busy.
			'TRANSP:TRANSPARENT',
			'END:VEVENT'
		]),
		'END:VCALENDAR'
	];
	return lines.map(fold).join('\r\n') + '\r\n';
}

function escapeText(text: string): string {
	return text.replace(/[\\;,]/g, '\\$&').replace(/\r\n?|\n/g, '\\n');
}

// Lines are limited to 75 bytes. Longer ones continue on a line starting with a space.
function fold(line: string): string {
	const encoder = new TextEncoder();
	let folded = '';
	let bytes = 0;
	for (const character of line) {
		const size = encoder.encode(character).length;
		if (bytes + size > 75) {
			folded += '\r\n ';
			bytes = 1;
		}
		folded += character;
		bytes += size;
	}
	return folded;
}
