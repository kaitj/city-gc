import { describe, expect, it } from 'vitest';
import { todayIn, toDayNumber, weekdayOf } from './dates';
import {
	getGroupDifferences,
	getNextPickup,
	getPickups,
	getPickupWeek,
	getZoneSets
} from './schedule';
import type { ScheduleVersion, ZoneSelection } from './types';

// Made-up schedule: organics weekly, garbage and recycling alternating by group.
// 2026-03-02 is a Monday.
const base: ScheduleVersion = {
	validFrom: '2026-01-01',
	zones: 'old',
	rules: [
		{ stream: 'organics', intervalWeeks: 1, anchor: '2026-03-02' },
		{ stream: 'garbage', group: 'A', intervalWeeks: 2, anchor: '2026-03-02' },
		{ stream: 'recycling', group: 'A', intervalWeeks: 2, anchor: '2026-03-09' },
		{ stream: 'recycling', group: 'B', intervalWeeks: 2, anchor: '2026-03-02' },
		{ stream: 'garbage', group: 'B', intervalWeeks: 2, anchor: '2026-03-09' }
	],
	exceptions: []
};

const mondayA: ZoneSelection = { old: { day: 1, group: 'A' } };

const summary = (versions: ScheduleVersion[], selection: ZoneSelection, from: string, to: string) =>
	getPickups(versions, selection, from, to).map((p) => `${p.date} ${p.streams.join('+')}`);

describe('dates', () => {
	it('finds the weekday, including before 1970', () => {
		expect(weekdayOf(toDayNumber('2026-03-02'))).toBe(1);
		expect(weekdayOf(toDayNumber('2026-03-08'))).toBe(7);
		expect(weekdayOf(toDayNumber('1969-12-31'))).toBe(3);
	});

	it('rejects dates that do not exist', () => {
		expect(() => toDayNumber('2026-02-30')).toThrow(RangeError);
		expect(() => toDayNumber('soon')).toThrow(RangeError);
	});

	it('uses the city timezone for today', () => {
		const now = new Date('2026-03-02T03:00:00Z');
		expect(todayIn('America/Toronto', now)).toBe('2026-03-01');
		expect(todayIn('UTC', now)).toBe('2026-03-02');
	});
});

describe('getPickups', () => {
	it('alternates streams between groups', () => {
		expect(summary([base], mondayA, '2026-03-02', '2026-03-09')).toEqual([
			'2026-03-02 organics+garbage',
			'2026-03-09 organics+recycling'
		]);
		expect(summary([base], { old: { day: 1, group: 'B' } }, '2026-03-02', '2026-03-09')).toEqual([
			'2026-03-02 organics+recycling',
			'2026-03-09 organics+garbage'
		]);
	});

	it('keeps the alternation before the anchor, across years and daylight saving', () => {
		expect(summary([base], mondayA, '2026-02-23', '2026-02-23')).toEqual([
			'2026-02-23 organics+recycling'
		]);
		// 52 weeks after the anchor, and clocks changed twice in between.
		expect(summary([base], mondayA, '2027-03-01', '2027-03-01')).toEqual([
			'2027-03-01 organics+garbage'
		]);
	});

	it('uses the zone weekday', () => {
		expect(summary([base], { old: { day: 4, group: 'A' } }, '2026-03-02', '2026-03-08')).toEqual([
			'2026-03-05 organics+garbage'
		]);
	});

	it('moves a holiday pickup and keeps its scheduled date', () => {
		const version = { ...base, exceptions: [{ from: '2026-03-02', to: '2026-03-03' }] };
		expect(getPickups([version], mondayA, '2026-03-03', '2026-03-03')).toEqual([
			{ date: '2026-03-03', scheduled: '2026-03-02', streams: ['organics', 'garbage'] }
		]);
		expect(getPickups([version], mondayA, '2026-03-02', '2026-03-02')).toEqual([]);
	});

	it('shifts or cancels only the named streams', () => {
		const version = {
			...base,
			exceptions: [{ from: '2026-03-02', to: null, streams: ['organics'] }]
		};
		expect(summary([version], mondayA, '2026-03-02', '2026-03-02')).toEqual(['2026-03-02 garbage']);
	});

	it('lets an earlier stream shift override a later general one', () => {
		const version = {
			...base,
			exceptions: [
				{ from: '2026-03-02', to: '2026-03-02', streams: ['garbage'] },
				{ from: '2026-03-02', to: '2026-03-03' }
			]
		};
		expect(summary([version], mondayA, '2026-03-02', '2026-03-03')).toEqual([
			'2026-03-02 garbage',
			'2026-03-03 organics'
		]);
	});

	it('limits seasonal streams, including a season that wraps the new year', () => {
		const seasonal = (from: string, to: string): ScheduleVersion => ({
			...base,
			rules: [{ stream: 'yard', intervalWeeks: 1, anchor: '2026-03-02', season: { from, to } }]
		});
		expect(summary([seasonal('03-09', '03-16')], mondayA, '2026-03-02', '2026-03-23')).toEqual([
			'2026-03-09 yard',
			'2026-03-16 yard'
		]);
		expect(summary([seasonal('12-28', '01-04')], mondayA, '2026-12-21', '2027-01-11')).toEqual([
			'2026-12-28 yard',
			'2027-01-04 yard'
		]);
	});

	it('supports explicit dates', () => {
		const version: ScheduleVersion = {
			...base,
			rules: [{ stream: 'bulk', day: 1, dates: ['2026-03-11'] }]
		};
		expect(summary([version], mondayA, '2026-03-01', '2026-03-31')).toEqual(['2026-03-11 bulk']);
		expect(summary([version], { old: { day: 2 } }, '2026-03-01', '2026-03-31')).toEqual([]);
	});

	it('switches versions, using the zone chosen for each zone set', () => {
		const versions: ScheduleVersion[] = [
			{ ...base, validTo: '2026-03-08' },
			{ ...base, validFrom: '2026-03-09', zones: 'new' }
		];
		expect(summary(versions, mondayA, '2026-03-02', '2026-03-20')).toEqual([
			'2026-03-02 organics+garbage'
		]);
		const both: ZoneSelection = { ...mondayA, new: { day: 5, group: 'A' } };
		expect(summary(versions, both, '2026-03-02', '2026-03-13')).toEqual([
			'2026-03-02 organics+garbage',
			'2026-03-13 organics+recycling'
		]);
	});
});

describe('getNextPickup', () => {
	it('includes today and otherwise looks ahead', () => {
		expect(getNextPickup([base], mondayA, '2026-03-02')?.date).toBe('2026-03-02');
		expect(getNextPickup([base], mondayA, '2026-03-03')?.date).toBe('2026-03-09');
	});

	it('combines pickups that shifts put on one date', () => {
		const version: ScheduleVersion = {
			...base,
			rules: [
				{ stream: 'bulk', dates: ['2026-03-02', '2026-03-03'] },
				{ stream: 'organics', dates: ['2026-03-03'] }
			],
			exceptions: [{ from: '2026-03-02', to: '2026-03-03' }]
		};
		expect(getNextPickup([version], mondayA, '2026-03-02')).toEqual({
			date: '2026-03-03',
			streams: ['bulk', 'organics'],
			moved: [{ from: '2026-03-02', streams: ['bulk'] }]
		});
	});

	it('returns nothing once every version has ended', () => {
		const ended = { ...base, validTo: '2026-03-31' };
		expect(getNextPickup([ended], mondayA, '2026-04-01')).toBeUndefined();
	});
});

describe('getPickupWeek', () => {
	const split = {
		...base,
		exceptions: [{ from: '2026-03-02', to: '2026-03-03', streams: ['garbage'] }]
	};

	it('includes earlier days of the week that still has a pickup', () => {
		expect(getPickupWeek([split], mondayA, '2026-03-03').map((d) => d.date)).toEqual([
			'2026-03-02',
			'2026-03-03'
		]);
	});

	it('moves to the next week once nothing is left in this one', () => {
		expect(getPickupWeek([split], mondayA, '2026-03-04').map((d) => d.date)).toEqual([
			'2026-03-09'
		]);
	});
});

describe('getGroupDifferences', () => {
	const differences = (version: ScheduleVersion, today: string) =>
		getGroupDifferences([version], 'old', 1, ['A', 'B'], today);

	it('compares next week and dates each differing stream', () => {
		const version = {
			...base,
			rules: [
				...base.rules,
				{ stream: 'yard', group: 'A', intervalWeeks: 1, anchor: '2026-03-02' }
			],
			exceptions: [{ from: '2026-03-09', to: '2026-03-10', streams: ['yard'] }]
		};
		expect(differences(version, '2026-03-03')).toEqual({
			A: [
				{ date: '2026-03-09', streams: ['recycling'] },
				{ date: '2026-03-10', streams: ['yard'] }
			],
			B: [{ date: '2026-03-09', streams: ['garbage'] }]
		});
	});

	it('falls back to this week when the schedule ends', () => {
		expect(differences({ ...base, validTo: '2026-03-08' }, '2026-03-02')).toEqual({
			A: [{ date: '2026-03-02', streams: ['garbage'] }],
			B: [{ date: '2026-03-02', streams: ['recycling'] }]
		});
	});
});

describe('getZoneSets', () => {
	const versions: ScheduleVersion[] = [
		{ ...base, validTo: '2026-03-31' },
		{ ...base, validFrom: '2026-04-01', zones: 'new' }
	];

	it('adds the next zone set once it comes within the horizon', () => {
		expect(getZoneSets(versions, '2026-01-10', 30)).toEqual([
			{ zoneSet: 'old', from: '2026-01-10' }
		]);
		expect(getZoneSets(versions, '2026-03-10', 30)).toEqual([
			{ zoneSet: 'old', from: '2026-03-10' },
			{ zoneSet: 'new', from: '2026-04-01' }
		]);
	});

	it('drops ended versions but keeps the last one', () => {
		expect(getZoneSets(versions, '2026-04-02', 30)).toEqual([
			{ zoneSet: 'new', from: '2026-04-02' }
		]);
		expect(getZoneSets([versions[0]], '2027-01-01', 30)).toEqual([
			{ zoneSet: 'old', from: '2027-01-01' }
		]);
	});
});
