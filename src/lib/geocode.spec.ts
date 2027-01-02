import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Bounds } from './core/geo';
import { geocode } from './geocode';

const bounds: Bounds = [-80, 43, -79, 44];
const reply = (body: unknown, status = 200) =>
	vi.fn<typeof fetch>(async () => new Response(JSON.stringify(body), { status }));

// Fake timers skip the wait between requests. Time moves forward for each test.
let now = Date.now();
beforeEach(() => {
	vi.useFakeTimers({ now: (now += 60_000) });
});
afterEach(() => {
	vi.useRealTimers();
});

const search = async (address: string, fetcher: typeof fetch) => {
	const result = geocode(address, bounds, 'ca', fetcher);
	result.catch(() => {});
	await vi.runAllTimersAsync();
	return result;
};

describe('geocode', () => {
	it('keeps calls made together a second apart', async () => {
		const sent: number[] = [];
		const fetcher = vi.fn<typeof fetch>(async () => {
			sent.push(Date.now());
			return new Response('[]');
		});
		const both = Promise.all(['one', 'two'].map((a) => geocode(a, bounds, 'ca', fetcher)));
		await vi.runAllTimersAsync();
		await both;

		// Each searches twice, having found nothing within the bounds.
		expect(sent.map((at) => at - sent[0])).toEqual([0, 1000, 2000, 3000]);
	});

	it('searches within the bounds and caches the answer', async () => {
		const fetcher = reply([
			{ lat: '43.5', lon: '-79.6', display_name: '1 Main St', address: { house_number: '1' } }
		]);
		const expected = { lat: 43.5, lng: -79.6, label: '1 Main St', exact: true };

		expect(await search(' 1 Main St ', fetcher)).toEqual(expected);
		expect(await search('1 Main St', fetcher)).toEqual(expected);

		expect(fetcher).toHaveBeenCalledOnce();
		const url = new URL(String(fetcher.mock.calls[0][0]));
		expect(url.searchParams.get('q')).toBe('1 Main St');
		expect(url.searchParams.get('viewbox')).toBe('-80,43,-79,44');
		expect(url.searchParams.get('bounded')).toBe('1');
	});

	it('searches the country when nothing is within the bounds', async () => {
		const fetcher = vi.fn<typeof fetch>(async (url) => {
			const local = new URL(String(url)).searchParams.has('bounded');
			return new Response(
				JSON.stringify(local ? [] : [{ lat: '45.4', lon: '-75.7', display_name: 'Ottawa' }])
			);
		});

		expect((await search('Wellington Street', fetcher))?.label).toBe('Ottawa');
		expect(fetcher).toHaveBeenCalledTimes(2);
		const second = new URL(String(fetcher.mock.calls[1][0])).searchParams;
		expect(second.has('viewbox')).toBe(false);
		expect(second.get('countrycodes')).toBe('ca');
	});

	it('marks a match without a house number as inexact', async () => {
		const fetcher = reply([{ lat: '43.5', lon: '-79.6', display_name: 'Elm St', address: {} }]);
		expect((await search('Elm St', fetcher))?.exact).toBe(false);
	});

	it('returns nothing for no match and throws on an error', async () => {
		expect(await search('nowhere', reply([]))).toBeUndefined();
		await expect(search('broken', reply([], 503))).rejects.toThrow('503');
	});
});
