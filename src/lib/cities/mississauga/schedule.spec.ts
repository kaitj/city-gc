import { describe, expect, it } from 'vitest';
import { getPickups } from '#lib/core/schedule.js';
import type { Weekday } from '#lib/core/types.js';
import { validateVersions } from '#lib/core/validate.js';
import official from './fixtures/official.json';
import { versions } from './schedule';

it('has a well formed config', () => {
	expect(validateVersions(versions)).toEqual([]);
});

describe.each(official.zones)('day $day group $group', ({ day, group, peel, recycling }) => {
	const pickups = getPickups(
		versions,
		{ peel: { day: day as Weekday, group } },
		'2026-01-01',
		'2027-09-30'
	);

	it('matches the Peel calendar', () => {
		const entries = pickups
			.map((p) => [p.date, p.streams.filter((s) => s !== 'recycling').sort()] as const)
			.filter(([, streams]) => streams.length > 0);
		// Object.fromEntries would hide a second entry for a date.
		expect(new Set(entries.map(([date]) => date)).size).toBe(entries.length);
		expect(Object.fromEntries(entries)).toEqual(peel);
	});

	// Circular Materials had only published 2026 when the fixture was taken.
	it('matches the Circular Materials recycling calendar', () => {
		const actual = pickups
			.filter((p) => p.streams.includes('recycling') && p.date.startsWith('2026'))
			.map((p) => p.date);
		expect(actual).toEqual(recycling);
	});
});
