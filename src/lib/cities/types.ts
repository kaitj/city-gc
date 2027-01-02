import type { Bounds, Polygon, ZoneArea } from '#lib/core/geo.js';
import type { ScheduleVersion, StreamId, ZoneOptions } from '#lib/core/types.js';

export interface City {
	id: string;
	name: string;
	/** IANA name, used to decide what day it is. */
	timeZone: string;
	versions: ScheduleVersion[];
	zoneSets: Record<string, ZoneOptions>;
	/** Tailwind background class for each stream. */
	colours: Record<StreamId, string>;
	attribution: { label: string; url: string }[];
	/** Finds a zone from an address or location. Without it, zones are chosen by hand. */
	lookup?: {
		/** Address searches prefer matches in this area. */
		bounds: Bounds;
		/** ISO 3166-1 code. Address search does not look beyond this country. */
		country: string;
		/** The city's outline. Places outside it have no zone. */
		boundary: () => Promise<Polygon[]>;
		/** Zone boundaries per zone set, loaded only when needed. */
		areas: Record<string, () => Promise<ZoneArea[]>>;
	};
}
