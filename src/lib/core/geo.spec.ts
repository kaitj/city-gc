import { describe, expect, it } from 'vitest';
import { findZone, withinPolygons, type ZoneArea } from './geo';

const square = (x: number, y: number, size: number) => [
	[x, y],
	[x + size, y],
	[x + size, y + size],
	[x, y + size],
	[x, y]
];

const areas: ZoneArea[] = [
	// A square with a hole, and a second separate square.
	{ day: 1, group: 'A', polygons: [[square(0, 0, 10), square(4, 4, 2)], [square(20, 0, 5)]] },
	{ day: 2, polygons: [[square(4, 4, 2)]] },
	{ day: 3, polygons: [[square(8, 8, 4)]] }
];

describe('findZone', () => {
	it('finds the area around a point', () => {
		expect(findZone({ lng: 1, lat: 1 }, areas)).toEqual({ day: 1, group: 'A' });
		expect(findZone({ lng: 22, lat: 2 }, areas)).toEqual({ day: 1, group: 'A' });
		expect(findZone({ lng: 5, lat: 5 }, areas)).toEqual({ day: 2 });
	});

	it('returns nothing outside every area or where areas overlap', () => {
		expect(findZone({ lng: 15, lat: 1 }, areas)).toBeUndefined();
		expect(findZone({ lng: 9, lat: 9 }, areas)).toBeUndefined();
	});
});

describe('withinPolygons', () => {
	const square = [
		[
			[0, 0],
			[2, 0],
			[2, 2],
			[0, 2],
			[0, 0]
		]
	];

	it('finds a point in any of the polygons', () => {
		expect(withinPolygons({ lng: 1, lat: 1 }, [square])).toBe(true);
		expect(withinPolygons({ lng: 3, lat: 1 }, [square])).toBe(false);
		expect(withinPolygons({ lng: 1, lat: 1 }, [])).toBe(false);
	});
});
