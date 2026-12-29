import { describe, expect, it } from 'vitest';
import { validateVersions } from '#lib/core/validate.js';
import { cities } from './index';

describe.each(Object.entries(cities))('%s', (id, city) => {
	it('is consistent', () => {
		expect(city.id).toBe(id);
		expect(validateVersions(city.versions)).toEqual([]);
		for (const version of city.versions) {
			expect(city.zoneSets).toHaveProperty(version.zones);
			for (const rule of version.rules) expect(city.colours).toHaveProperty(rule.stream);
		}
	});
});
