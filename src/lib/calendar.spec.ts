import { describe, expect, it } from 'vitest';
import { buildCalendar, calendarZones } from './calendar';
import { mississauga } from './cities/mississauga/config';
import { testville } from './cities/testville/config';

const now = new Date('2026-12-29T12:00:00Z');
const count = (text: string, part: string) => text.split(part).length - 1;

describe('calendars', () => {
	it('has one file per zone', () => {
		expect(calendarZones(mississauga).map((z) => z.file)).toEqual(
			['1-A', '1-B', '2-A', '2-B', '3-A', '3-B', '4-A', '4-B'].map((z) => `peel-${z}.ics`)
		);
		expect(calendarZones(testville)[0].file).toBe('town-1.ics');
	});

	it('gives every event its own id that does not change between builds', () => {
		for (const { zoneSet, zone } of calendarZones(mississauga)) {
			const uids = (at: Date) =>
				buildCalendar(mississauga, zoneSet, zone, at)
					.replace(/\r\n /g, '')
					.match(/^UID:.*$/gm)!;
			const first = uids(now);
			expect(new Set(first).size).toBe(first.length);
			expect(uids(new Date('2027-05-01T00:00:00Z'))).toEqual(first);
		}
	});

	it('covers every version of a zone set, including a pickup moved past the end', () => {
		const version = {
			validFrom: '2026-03-02',
			validTo: '2026-03-08',
			zones: 'town',
			rules: [{ stream: 'garbage', intervalWeeks: 1, anchor: '2026-03-02' }],
			exceptions: []
		};
		const city = {
			...testville,
			versions: [
				version,
				{
					...version,
					validFrom: '2026-03-09',
					validTo: '2026-03-09',
					exceptions: [{ from: '2026-03-09', to: '2026-03-10' }]
				},
				{ ...version, zones: 'other' }
			]
		};
		const ics = buildCalendar(city, 'town', { day: 1 }, now);

		expect(count(ics, 'BEGIN:VEVENT')).toBe(2);
		expect(ics).toContain('DTSTART;VALUE=DATE:20260310');
	});

	it('keeps ids when the config lists streams in another order', () => {
		const [version] = testville.versions;
		const reversed = {
			...testville,
			versions: [{ ...version, rules: version.rules.toReversed() }]
		};
		const uids = (city: typeof testville) =>
			buildCalendar(city, 'town', { day: 5 }, now)
				.replace(/\r\n /g, '')
				.match(/^UID:.*$/gm);

		expect(uids(reversed)).toEqual(uids(testville));
	});

	it('notes a moved pickup', () => {
		const ics = buildCalendar(mississauga, 'peel', { day: 1, group: 'A' }, now);
		expect(ics).toContain('DTSTART;VALUE=DATE:20261229');
		expect(ics).toContain('DESCRIPTION:Recycling moved from Mon\\, Dec 28');
	});

	it('writes a year ahead for a schedule with no end', () => {
		const ics = buildCalendar(testville, 'town', { day: 5 }, now);
		expect(ics).toContain('DTSTART;VALUE=DATE:20271224');
		expect(count(ics, 'DTSTART;VALUE=DATE:2028')).toBe(0);
	});
});
