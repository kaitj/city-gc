import { describe, expect, it } from 'vitest';
import { findZone, withinPolygons, type ZoneArea } from '#lib/core/geo.js';
import boundary from './boundary.json';
import points from './fixtures/points.json';
import areas from './zones.json';

// Each point is an address whose official calendar gives this zone.
describe('Mississauga zone boundaries', () => {
	it.each(points)('puts $lat, $lng in day $day group $group', ({ lat, lng, day, group }) => {
		expect(findZone({ lat, lng }, areas as ZoneArea[])).toEqual({ day, group });
		expect(withinPolygons({ lat, lng }, boundary)).toBe(true);
	});

	it('leaves Brampton City Hall outside the city', () => {
		expect(withinPolygons({ lat: 43.6853, lng: -79.7599 }, boundary)).toBe(false);
	});
});
