import type { Zone, ZoneOptions, ZoneSelection } from './types';

export function isCompleteZone(zone: Partial<Zone>, options: ZoneOptions): zone is Zone {
	if (zone.day === undefined || !options.days.includes(zone.day)) return false;
	if (!options.groups) return zone.group === undefined;
	return zone.group !== undefined && options.groups.includes(zone.group);
}

/** Reads a saved selection, dropping anything the city no longer offers. */
export function parseSelection(
	saved: string | null,
	zoneSets: Record<string, ZoneOptions>
): ZoneSelection {
	let data: unknown;
	try {
		data = JSON.parse(saved ?? '{}');
	} catch {
		return {};
	}
	if (typeof data !== 'object' || data === null) return {};

	const selection: ZoneSelection = {};
	for (const [name, options] of Object.entries(zoneSets)) {
		const zone = (data as Record<string, Partial<Zone> | undefined>)[name];
		if (zone && isCompleteZone(zone, options)) selection[name] = zone;
	}
	return selection;
}
