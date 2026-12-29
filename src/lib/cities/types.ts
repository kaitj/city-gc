import type { Bounds, ZoneArea } from '#lib/core/geo.js';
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
		/** Address searches are limited to this area. */
		bounds: Bounds;
		/** Zone boundaries per zone set, loaded only when needed. */
		areas: Record<string, () => Promise<ZoneArea[]>>;
	};
}
