import { describe, expect, it } from 'vitest';
import { addDays, addMonths, monthGrid } from './dates';

describe('date helpers', () => {
	it('adds days and months across years', () => {
		expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
		expect(addMonths('2026-12', 1)).toBe('2027-01');
		expect(addMonths('2027-01', -1)).toBe('2026-12');
	});

	it('lays a month out in Sunday-first weeks', () => {
		const grid = monthGrid('2027-02');
		expect(grid[0]).toEqual([
			null,
			'2027-02-01',
			'2027-02-02',
			'2027-02-03',
			'2027-02-04',
			'2027-02-05',
			'2027-02-06'
		]);
		expect(grid.at(-1)).toEqual(['2027-02-28', null, null, null, null, null, null]);
		expect(grid.every((week) => week.length === 7)).toBe(true);
	});
});
