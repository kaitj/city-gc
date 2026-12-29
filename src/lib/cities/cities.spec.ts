import { describe, expect, it } from 'vitest';
import { addDays } from '#lib/core/dates.js';
import { getPickups } from '#lib/core/schedule.js';
import { validateVersions } from '#lib/core/validate.js';
import { messages } from '#lib/messages.js';
import { allCities } from './index';
import { testville } from './testville/config';

it('gives every city its own id', () => {
	expect(new Set(allCities.map((city) => city.id)).size).toBe(allCities.length);
});

// The contract every city has to meet.
describe.each(allCities)('$name', (city) => {
	const streams = [...new Set(city.versions.flatMap((v) => v.rules.map((r) => r.stream)))];

	it('has a valid schedule and timezone', () => {
		expect(validateVersions(city.versions)).toEqual([]);
		expect(() => new Intl.DateTimeFormat('en', { timeZone: city.timeZone })).not.toThrow();
	});

	it('gives every stream a colour, a name and its own mark', () => {
		for (const stream of streams) {
			expect(city.colours).toHaveProperty(stream);
			expect(messages.stream(stream)).not.toBe(stream);
		}
		expect(new Set(streams.map(messages.mark)).size).toBe(streams.length);
	});

	it('only names zone sets, days and groups it offers', () => {
		for (const version of city.versions) {
			const options = city.zoneSets[version.zones];
			expect(options).toBeDefined();
			for (const rule of version.rules) {
				if (rule.group !== undefined) expect(options.groups).toContain(rule.group);
				if ('dates' in rule && rule.day !== undefined) expect(options.days).toContain(rule.day);
			}
		}
	});

	it('has lookup areas that match its zones', async () => {
		for (const [zoneSet, load] of Object.entries(city.lookup?.areas ?? {})) {
			const options = city.zoneSets[zoneSet];
			expect(options).toBeDefined();
			for (const area of await load()) {
				expect(options.days).toContain(area.day);
				if (options.groups) expect(options.groups).toContain(area.group);
				else expect(area.group).toBeUndefined();
			}
		}
	});

	it('has pickups for every zone', () => {
		for (const version of city.versions) {
			const { days, groups } = city.zoneSets[version.zones];
			for (const day of days) {
				for (const group of groups ?? [undefined]) {
					const selection = { [version.zones]: { day, group } };
					const to = version.validTo ?? addDays(version.validFrom, 365);
					expect(getPickups([version], selection, version.validFrom, to)).not.toEqual([]);
				}
			}
		}
	});
});

describe('Testville', () => {
	const pickups = (day: 4 | 5, from: string, to: string) =>
		getPickups(testville.versions, { town: { day } }, from, to).map(
			(p) => `${p.date} ${p.streams.join('+')}`
		);

	it('collects recycling weekly and cancels on a holiday', () => {
		expect(pickups(5, '2026-12-25', '2027-01-08')).toEqual([
			'2026-12-25 recycling+garbage',
			'2027-01-08 recycling+garbage'
		]);
	});

	it('keeps explicit dates to their weekday', () => {
		expect(pickups(5, '2026-04-17', '2026-04-17')).toEqual(['2026-04-17 recycling+garbage+bulk']);
		expect(pickups(4, '2026-04-16', '2026-04-16')).toEqual(['2026-04-16 recycling+garbage']);
	});
});
