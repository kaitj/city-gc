import type { Bounds, Point } from './core/geo';

/** A position to match to a zone. */
export interface Place extends Point {
	label?: string;
	/** False when the point may be far off, such as a match on the street alone. */
	exact: boolean;
}

const SEARCH_URL = 'https://nominatim.openstreetmap.org/search';
// Nominatim's usage policy: at most one request a second, and cache the results.
// The policy counts all visitors together, which a static site cannot enforce.
const MIN_INTERVAL_MS = 1000;
export const TIMEOUT_MS = 10_000;
const cache = new Map<string, Place | undefined>();
let nextSlot = 0;

/**
 * Looks within the bounds first, then across the country, so that places outside the city
 * are still found.
 */
export async function geocode(
	address: string,
	bounds: Bounds,
	country: string,
	fetcher: typeof fetch = fetch
): Promise<Place | undefined> {
	const params = { q: address.trim(), format: 'jsonv2', limit: '1', addressdetails: '1' };
	// Without `bounded`, a street with no city named can match one far away.
	const local = new URLSearchParams({ ...params, viewbox: bounds.join(','), bounded: '1' });
	return (
		(await search(local.toString(), fetcher)) ??
		(await search(new URLSearchParams({ ...params, countrycodes: country }).toString(), fetcher))
	);
}

async function search(query: string, fetcher: typeof fetch): Promise<Place | undefined> {
	if (cache.has(query)) return cache.get(query);

	// Reserved before waiting, so that calls made together still go out apart.
	const at = Math.max(Date.now(), nextSlot);
	nextSlot = at + MIN_INTERVAL_MS;
	const wait = at - Date.now();
	if (wait > 0) await new Promise((done) => setTimeout(done, wait));

	const response = await fetcher(`${SEARCH_URL}?${query}`, {
		signal: AbortSignal.timeout(TIMEOUT_MS)
	});
	if (!response.ok) throw new Error(`Address search failed: ${response.status}`);
	const [match] = (await response.json()) as {
		lat: string;
		lon: string;
		display_name: string;
		address?: { house_number?: string };
	}[];
	const result = match && {
		lat: Number(match.lat),
		lng: Number(match.lon),
		label: match.display_name,
		exact: match.address?.house_number !== undefined
	};
	cache.set(query, result);
	return result;
}
