import { describe, expect, it } from 'vitest';
import { parseSelection } from './selection';
import type { ZoneOptions } from './types';

const sets: Record<string, ZoneOptions> = {
	a: { days: [1, 2], groups: ['A', 'B'], lookupUrl: '' },
	b: { days: [5], lookupUrl: '' }
};

describe('parseSelection', () => {
	it('keeps valid zones', () => {
		const saved = { a: { day: 2, group: 'B' }, b: { day: 5 } };
		expect(parseSelection(JSON.stringify(saved), sets)).toEqual(saved);
	});

	it('drops zones the city does not offer', () => {
		const saved = { a: { day: 3, group: 'A' }, b: { day: 5, group: 'A' }, c: { day: 1 } };
		expect(parseSelection(JSON.stringify(saved), sets)).toEqual({});
	});

	it('ignores missing or damaged storage', () => {
		for (const saved of [null, 'nonsense', '3', 'null']) {
			expect(parseSelection(saved, sets)).toEqual({});
		}
	});
});
