import { describe, expect, it } from 'vitest';
import { toIcs } from './ics';

const stamp = new Date('2026-12-29T12:34:56.789Z');

describe('toIcs', () => {
	it('writes all-day events with CRLF line endings', () => {
		const ics = toIcs(
			'Home',
			[
				{
					uid: 'a@b',
					date: '2026-12-31',
					summary: 'Garbage, Organics',
					description: 'x;y\nz\r\nw\rv'
				}
			],
			stamp
		);
		for (const line of [
			'UID:a@b',
			'DTSTAMP:20261229T123456Z',
			'DTSTART;VALUE=DATE:20261231',
			'DTEND;VALUE=DATE:20270101',
			'SUMMARY:Garbage\\, Organics',
			'DESCRIPTION:x\\;y\\nz\\nw\\nv'
		]) {
			expect(ics).toContain(`\r\n${line}\r\n`);
		}
		expect(ics.startsWith('BEGIN:VCALENDAR\r\n')).toBe(true);
		expect(ics.endsWith('END:VCALENDAR\r\n')).toBe(true);
	});

	it('folds long lines at 75 bytes without splitting characters', () => {
		const summary = 'é'.repeat(100);
		const ics = toIcs('Home', [{ uid: 'a', date: '2026-01-01', summary }], stamp);
		const encoder = new TextEncoder();

		expect(ics.split('\r\n').every((line) => encoder.encode(line).length <= 75)).toBe(true);
		expect(ics.replace(/\r\n /g, '')).toContain(`SUMMARY:${summary}`);
	});
});
