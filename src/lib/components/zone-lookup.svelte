<script lang="ts">
	import LocateFixed from '@lucide/svelte/icons/locate-fixed';
	import { Button } from '#lib/components/ui/button/index.js';
	import type { City } from '#lib/cities/types.js';
	import { ISSUES_URL } from '#lib/config.js';
	import { findZone, withinPolygons } from '#lib/core/geo.js';
	import { isCompleteZone } from '#lib/core/selection.js';
	import type { Zone, ZoneOptions } from '#lib/core/types.js';
	import { weekdayName } from '#lib/format.js';
	import { geocode, TIMEOUT_MS, type Place } from '#lib/geocode.js';
	import { messages } from '#lib/messages.js';

	let {
		lookup,
		zoneSet,
		options,
		onchoose
	}: {
		lookup: NonNullable<City['lookup']>;
		zoneSet: string;
		options: ZoneOptions;
		onchoose: (zone: Zone) => void;
	} = $props();

	// A device position less certain than this is shown as approximate.
	const ACCURATE_METRES = 50;

	const inputId = $props.id();
	let address = $state('');
	let busy = $state(false);
	let found = $state<{ zone: Zone; label?: string; exact: boolean }>();
	let problem = $state<string>();
	/** Set when the place was found outside the city. */
	let uncovered = $state<{ label?: string; exact: boolean }>();

	/** Runs one lookup. The result is only shown for confirmation, never applied. */
	async function run(locate: () => Promise<Place | undefined>, failure: string) {
		if (busy) return;
		busy = true;
		found = problem = uncovered = undefined;
		try {
			const place = await locate();
			if (!place) {
				problem = messages.addressNotFound;
				return;
			}
			const data = await Promise.all([lookup.boundary(), lookup.areas[zoneSet]()]).catch(
				() => undefined
			);
			if (!data) {
				problem = messages.zonesFailed;
				return;
			}
			const [boundary, areas] = data;
			if (!withinPolygons(place, boundary)) {
				uncovered = { label: place.label, exact: place.exact };
				return;
			}
			const zone = findZone(place, areas);
			if (zone && isCompleteZone(zone, options)) {
				found = { zone, label: place.label, exact: place.exact };
			} else {
				problem = messages.outsideZones;
			}
		} catch {
			problem = failure;
		} finally {
			busy = false;
		}
	}

	function search(event: SubmitEvent) {
		event.preventDefault();
		if (!address.trim()) return;
		run(() => geocode(address, lookup.bounds, lookup.country), messages.searchFailed);
	}

	function devicePosition() {
		return new Promise<Place>((resolve, reject) => {
			// The API's own timeout does not run while the permission prompt is open.
			const timer = setTimeout(reject, TIMEOUT_MS);
			navigator.geolocation.getCurrentPosition(
				({ coords }) => {
					clearTimeout(timer);
					resolve({
						lat: coords.latitude,
						lng: coords.longitude,
						exact: coords.accuracy <= ACCURATE_METRES
					});
				},
				(error) => {
					clearTimeout(timer);
					reject(error);
				},
				{ enableHighAccuracy: true, timeout: TIMEOUT_MS }
			);
		});
	}
</script>

<div class="flex flex-col gap-2">
	<form class="flex flex-col gap-2" onsubmit={search}>
		<label class="font-medium" for={inputId}>{messages.address}</label>
		<div class="flex gap-2">
			<input
				id={inputId}
				class="h-8 min-w-0 flex-1 rounded-lg border border-input bg-transparent px-2.5 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 sm:text-sm pointer-coarse:h-11"
				autocomplete="street-address"
				required
				bind:value={address}
				oninput={() => (found = problem = uncovered = undefined)}
			/>
			<!-- aria-disabled, because a disabled button loses keyboard focus. -->
			<Button type="submit" class="aria-disabled:opacity-50" aria-disabled={busy}>
				{messages.search}
			</Button>
		</div>
	</form>
	<Button
		variant="outline"
		size="lg"
		class="w-full aria-disabled:opacity-50"
		aria-disabled={busy}
		onclick={() => run(devicePosition, messages.locationFailed)}
	>
		<LocateFixed aria-hidden="true" />
		{messages.useLocation}
	</Button>

	<div aria-live="polite" class="flex flex-col gap-2 text-sm">
		{#if busy}
			<p>{messages.searching}</p>
		{:else if problem}
			<p>{problem}</p>
		{:else if uncovered}
			{#if uncovered.label}<p>{uncovered.label}</p>{/if}
			<p>{messages.noData}</p>
			{#if !uncovered.exact}<p>{messages.approximate}</p>{/if}
			<a class="underline" href={ISSUES_URL} rel="external">{messages.requestData}</a>
			<p>{messages.noDataByHand}</p>
		{:else if found}
			<div class="flex flex-col gap-2 rounded-lg border bg-muted p-3">
				{#if found.label}<p>{found.label}</p>{/if}
				<p class="font-medium">
					{messages.found(messages.yourZone(weekdayName(found.zone.day), found.zone.group))}
				</p>
				<p>{found.exact ? messages.boundary : messages.inexact}</p>
				<Button class="w-full" onclick={() => onchoose(found!.zone)}>{messages.useZone}</Button>
			</div>
		{/if}
	</div>

	<p class="text-xs text-muted-foreground">
		{messages.searchPrivacy}
		<a class="underline" href="https://www.openstreetmap.org/copyright" rel="external">
			{messages.searchCredit}
		</a>
	</p>
</div>
