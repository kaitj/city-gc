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
}
