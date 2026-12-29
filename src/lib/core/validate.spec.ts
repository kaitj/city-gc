import { describe, expect, it } from 'vitest';
import { validateVersions } from './validate';

describe('validateVersions', () => {
	it('accepts a well formed version', () => {
		expect(
			validateVersions([
				{
					validFrom: '2026-01-01',
					zones: 'z',
					rules: [
						{
							stream: 'yard',
							intervalWeeks: 1,
							anchor: '2026-03-02',
							season: { from: '02-29', to: '12-31' }
						}
					],
					exceptions: [{ from: '2026-05-18', to: null, streams: ['yard'] }]
				}
			])
		).toEqual([]);
	});

	it('reports each mistake', () => {
		const problems = validateVersions([
			{
				validFrom: '2026-02-01',
				validTo: '2026-01-01',
				zones: 'z',
				rules: [
					{
						stream: 'yard',
						intervalWeeks: 0,
						anchor: 'March',
						season: { from: '3-1', to: '12-31' }
					},
					{ stream: 'bulk', dates: ['2026-02-30'] }
				],
				exceptions: [{ from: '2026-5-18', to: '2026-05-19', streams: ['yrad'] }]
			}
		]);
		expect(problems).toEqual([
			'version 0: validTo is before validFrom',
			'version 0: yard anchor is not a date: March',
			'version 0: yard intervalWeeks must be a positive whole number',
			'version 0: yard season is not MM-DD: 3-1',
			'version 0: bulk date is not a date: 2026-02-30',
			'version 0: exception from is not a date: 2026-5-18',
			'version 0: exception names an unknown stream: yrad'
		]);
	});
});
