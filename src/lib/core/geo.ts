import type { Zone } from './types';

export interface Point {
	lat: number;
	lng: number;
}

/** Rings of `[lng, lat]` pairs, as in GeoJSON. The first is the outline, the rest holes. */
type Polygon = number[][][];

export interface ZoneArea extends Zone {
	polygons: Polygon[];
}

/** The zone containing the point, or nothing if it is outside all or the areas disagree. */
export function findZone(point: Point, areas: ZoneArea[]): Zone | undefined {
	const matches = areas.filter((area) => area.polygons.some((p) => contains(p, point)));
	const [first] = matches;
	if (!first || matches.some((m) => m.day !== first.day || m.group !== first.group)) {
		return undefined;
	}
	return first.group === undefined ? { day: first.day } : { day: first.day, group: first.group };
}

/** `[west, south, east, north]` */
export type Bounds = [number, number, number, number];

export function withinBounds({ lat, lng }: Point, [west, south, east, north]: Bounds): boolean {
	return lng >= west && lng <= east && lat >= south && lat <= north;
}

// Even-odd ray casting. Counting every ring together makes holes work.
function contains(polygon: Polygon, { lat, lng }: Point): boolean {
	let inside = false;
	for (const ring of polygon) {
		for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
			const [x1, y1] = ring[i];
			const [x2, y2] = ring[j];
			if (y1 > lat !== y2 > lat && lng < ((x2 - x1) * (lat - y1)) / (y2 - y1) + x1) {
				inside = !inside;
			}
		}
	}
	return inside;
}
