import type { City } from '#lib/cities/types.js';

/**
 * A made-up city whose rules differ from Mississauga's, to catch assumptions in shared
 * code: five collection days, no groups, weekly recycling, explicit dates, a cancelled
 * holiday and no end date. Set VITE_MOCK_CITY=1 to see it in the app.
 */
export const testville: City = {
	id: 'testville',
	name: 'Testville',
	timeZone: 'America/Vancouver',
	versions: [
		{
			validFrom: '2026-01-01',
			zones: 'town',
			rules: [
				{ stream: 'recycling', intervalWeeks: 1, anchor: '2026-01-05' },
				{ stream: 'garbage', intervalWeeks: 2, anchor: '2026-01-05' },
				{ stream: 'bulk', day: 5, dates: ['2026-04-17', '2027-04-16'] }
			],
			exceptions: [{ from: '2027-01-01', to: null }]
		}
	],
	zoneSets: {
		town: { days: [1, 2, 3, 4, 5], lookupUrl: 'https://example.com/lookup' }
	},
	lookup: {
		bounds: [-124, 48, -122, 50],
		country: 'ca',
		boundary: async () => [
			[
				[
					[-123.4, 49],
					[-122.9, 49],
					[-122.9, 49.1],
					[-123.4, 49.1],
					[-123.4, 49]
				]
			]
		],
		// One square per day, side by side.
		areas: {
			town: async () =>
				([1, 2, 3, 4, 5] as const).map((day) => {
					const west = -123.5 + day / 10;
					return {
						day,
						polygons: [
							[
								[
									[west, 49],
									[west + 0.1, 49],
									[west + 0.1, 49.1],
									[west, 49.1],
									[west, 49]
								]
							]
						]
					};
				})
		}
	},
	colours: {
		garbage: 'bg-zinc-600',
		recycling: 'bg-blue-600',
		bulk: 'bg-purple-700'
	},
	attribution: [{ label: 'Testville', url: 'https://example.com' }]
};
