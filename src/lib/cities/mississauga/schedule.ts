import type { ScheduleVersion } from '#lib/core/types.js';

// Yard waste is weekly in spring and fall. In summer it goes out on recycling weeks.
const spring = { from: '03-07', to: '06-27' };
const summer = { from: '06-28', to: '09-25' };
const fall = { from: '09-26', to: '12-13' };

// Any date in a week of each kind.
const groupA = { garbage: '2026-01-05', recycling: '2026-01-12' };
const groupB = { garbage: '2026-01-12', recycling: '2026-01-05' };

/**
 * Region of Peel collection. The City of Mississauga takes over on 2027-10-01,
 * which needs a new version once the city publishes its schedule.
 */
export const versions: ScheduleVersion[] = [
	{
		validFrom: '2026-01-01',
		validTo: '2027-09-30',
		zones: 'peel',
		rules: [
			{ stream: 'organics', intervalWeeks: 1, anchor: groupA.garbage },
			{ stream: 'garbage', group: 'A', intervalWeeks: 2, anchor: groupA.garbage },
			{ stream: 'garbage', group: 'B', intervalWeeks: 2, anchor: groupB.garbage },
			{ stream: 'recycling', group: 'A', intervalWeeks: 2, anchor: groupA.recycling },
			{ stream: 'recycling', group: 'B', intervalWeeks: 2, anchor: groupB.recycling },
			{ stream: 'yardwaste', intervalWeeks: 1, anchor: groupA.garbage, season: spring },
			{
				stream: 'yardwaste',
				group: 'A',
				intervalWeeks: 2,
				anchor: groupA.recycling,
				season: summer
			},
			{
				stream: 'yardwaste',
				group: 'B',
				intervalWeeks: 2,
				anchor: groupB.recycling,
				season: summer
			},
			{ stream: 'yardwaste', intervalWeeks: 1, anchor: groupA.garbage, season: fall }
		],
		exceptions: [
			// Where Circular Materials' recycling calendar differs from Peel's.
			// The first match wins, so these stay above the holiday shifts.
			{ from: '2026-07-02', to: '2026-07-02', streams: ['recycling'] },
			{ from: '2026-12-28', to: '2026-12-29', streams: ['recycling'] },
			// Holiday shifts
			{ from: '2026-01-01', to: '2026-01-02' },
			{ from: '2026-02-16', to: '2026-02-17' },
			{ from: '2026-02-17', to: '2026-02-18' },
			{ from: '2026-02-18', to: '2026-02-19' },
			{ from: '2026-02-19', to: '2026-02-20' },
			{ from: '2026-05-18', to: '2026-05-19' },
			{ from: '2026-05-19', to: '2026-05-20' },
			{ from: '2026-05-20', to: '2026-05-21' },
			{ from: '2026-05-21', to: '2026-05-22' },
			{ from: '2026-07-01', to: '2026-07-02' },
			{ from: '2026-07-02', to: '2026-07-03' },
			{ from: '2026-08-03', to: '2026-08-04' },
			{ from: '2026-08-04', to: '2026-08-05' },
			{ from: '2026-08-05', to: '2026-08-06' },
			{ from: '2026-08-06', to: '2026-08-07' },
			{ from: '2026-09-07', to: '2026-09-08' },
			{ from: '2026-09-08', to: '2026-09-09' },
			{ from: '2026-09-09', to: '2026-09-10' },
			{ from: '2026-09-10', to: '2026-09-11' },
			{ from: '2026-10-12', to: '2026-10-13' },
			{ from: '2026-10-13', to: '2026-10-14' },
			{ from: '2026-10-14', to: '2026-10-15' },
			{ from: '2026-10-15', to: '2026-10-16' },
			{ from: '2027-02-15', to: '2027-02-16' },
			{ from: '2027-02-16', to: '2027-02-17' },
			{ from: '2027-02-17', to: '2027-02-18' },
			{ from: '2027-02-18', to: '2027-02-19' },
			{ from: '2027-05-24', to: '2027-05-25' },
			{ from: '2027-05-25', to: '2027-05-26' },
			{ from: '2027-05-26', to: '2027-05-27' },
			{ from: '2027-05-27', to: '2027-05-28' },
			{ from: '2027-07-01', to: '2027-07-02' },
			{ from: '2027-08-02', to: '2027-08-03' },
			{ from: '2027-08-03', to: '2027-08-04' },
			{ from: '2027-08-04', to: '2027-08-05' },
			{ from: '2027-08-05', to: '2027-08-06' },
			{ from: '2027-09-06', to: '2027-09-07' },
			{ from: '2027-09-07', to: '2027-09-08' },
			{ from: '2027-09-08', to: '2027-09-09' },
			{ from: '2027-09-09', to: '2027-09-10' }
		]
	}
];
