<script module lang="ts">
	// Both outlive one page, as the selector and the schedule are separate.
	/** Choices that storage would not take, so they last for this visit. */
	const remembered = new Map<string, string>();
	/** Set when a control leads to another page, so that focus can follow. */
	let focusAfterNavigation = false;
</script>

<script lang="ts">
	import { onMount, tick, untrack } from 'svelte';
	import { MediaQuery } from 'svelte/reactivity';
	import { afterNavigate, goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { hasCityChoice } from '#lib/cities/index.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import * as Tabs from '#lib/components/ui/tabs/index.js';
	import type { City } from '#lib/cities/types.js';
	import { todayIn } from '#lib/core/dates.js';
	import { getPublishedRange, getZoneSets } from '#lib/core/schedule.js';
	import { parseSelection } from '#lib/core/selection.js';
	import type { LocalDate, Zone, ZoneSelection } from '#lib/core/types.js';
	import { fullDate, weekdayName } from '#lib/format.js';
	import { messages } from '#lib/messages.js';
	import CalendarLinks from './calendar-links.svelte';
	import MonthView from './month-view.svelte';
	import ThisWeek from './this-week.svelte';
	import UpcomingList from './upcoming-list.svelte';
	import YearView from './year-view.svelte';
	import ZonePicker from './zone-picker.svelte';

	/** `selector` is set on the zone selector, whose address does not name the city. */
	let { city, selector = false }: { city: City; selector?: boolean } = $props();

	// Unset until mounted: the prerendered page must not bake in the build date.
	let today = $state<LocalDate>();
	let selection = $state<ZoneSelection>({});
	/** The zone set being picked while a schedule is otherwise on screen. */
	let editing = $state<string>();
	let main = $state<HTMLElement>();
	let tab = $state('list');
	/** Kept here, as the year view is removed while its tab is closed. */
	let yearOffset = $state(0);

	const storageKey = $derived(`city-gc:zone:${city.id}`);
	// The list looks 8 weeks ahead, so ask for a new zone set that far in advance.
	const zoneSets = $derived(today ? getZoneSets(city.versions, today, 56) : []);
	const zone = $derived(zoneSets[0] && selection[zoneSets[0].zoneSet]);
	const missing = $derived(zoneSets.find((set) => !selection[set.zoneSet]));
	const picking = $derived(zone ? zoneSets.find((set) => set.zoneSet === editing) : zoneSets[0]);
	const validTo = $derived(getPublishedRange(city.versions).to);
	// With one city the selector and the schedule are separate pages.
	const leaving = $derived(
		!hasCityChoice && today !== undefined && (selector ? !!zone && !picking : !zone)
	);
	// The same width as Tailwind's `md`, where the schedule moves into a second column.
	const twoColumns = new MediaQuery('min-width: 48rem');

	onMount(() => {
		const refresh = () => (today = todayIn(city.timeZone));
		refresh();
		let saved: string | null = null;
		try {
			saved = localStorage.getItem(storageKey);
		} catch {
			// Storage can be blocked. The choice then lasts for this visit.
		}
		selection = parseSelection(remembered.get(storageKey) ?? saved, city.zoneSets);
		// For a page left open past midnight.
		const timer = setInterval(refresh, 60_000);
		return () => clearInterval(timer);
	});

	function cityPage() {
		return `${resolve('/[city]', { city: city.id })}/`;
	}

	function focusContent() {
		main?.querySelector<HTMLElement>('[data-focus]')?.focus();
	}

	/** Set once the router can navigate and `editing` is known. */
	let ready = $state(false);
	/** Stops a second navigation while one is under way. */
	let moving = false;

	afterNavigate(async () => {
		editing = page.state.editing;
		ready = true;
		if (focusAfterNavigation && !leaving) {
			focusAfterNavigation = false;
			await tick();
			focusContent();
		}
	});

	// Not tied to navigation: the date can change the zone set while a page is open.
	$effect(() => {
		if (!ready || !leaving || moving) return;
		moving = true;
		untrack(() => {
			const to = selector ? cityPage() : resolve('/');
			goto(to + location.search + location.hash, { replaceState: true });
		});
	});

	/** Opens or closes the picker, and moves focus to what replaced the used control. */
	async function show(zoneSet: string | undefined) {
		// With a choice of city, the picker opens in place.
		if (hasCityChoice) {
			editing = zoneSet;
			await tick();
			focusContent();
			return;
		}
		// Already on the selector, moving between zone sets.
		if (selector && zoneSet) {
			editing = zoneSet;
			return;
		}
		moving = true;
		focusAfterNavigation = true;
		if (zoneSet) {
			// From the schedule to the selector.
			await goto(resolve('/'), { state: { editing: zoneSet } });
		} else if (page.state.editing) {
			// The schedule is the previous history entry, so do not add another.
			history.back();
		} else {
			// A first visit to the selector.
			await goto(cityPage(), { replaceState: true });
		}
	}

	function choose(zoneSet: string, chosen: Zone) {
		selection = { ...selection, [zoneSet]: chosen };
		const value = JSON.stringify(selection);
		try {
			localStorage.setItem(storageKey, value);
			remembered.delete(storageKey);
		} catch {
			remembered.set(storageKey, value);
		}
		show(undefined);
	}
</script>

<svelte:document onvisibilitychange={() => (today = todayIn(city.timeZone))} />

<main bind:this={main} class="page-width flex flex-col gap-4 p-4">
	<h1 class="text-center text-2xl font-bold">
		{selector ? messages.appTitle : messages.title(city.name)}
	</h1>
	{#if hasCityChoice}
		<a class="self-center text-sm underline" href={resolve('/')}>{messages.changeCity}</a>
	{/if}
	<noscript><p>{messages.needsScript}</p></noscript>

	{#if today && !leaving}
		{#if picking}
			<div class="mx-auto w-full max-w-xl">
				{#key picking.zoneSet}
					<ZonePicker
						{city}
						zoneSet={picking.zoneSet}
						today={picking.from}
						onchoose={(chosen) => choose(picking.zoneSet, chosen)}
						oncancel={zone ? () => show(undefined) : undefined}
					/>
				{/key}
			</div>
		{:else if zone}
			<!--
				One column on a phone. From tablet width the schedule sits beside the rest. The calendar
				links move in the markup rather than by CSS, so that keyboard focus follows what is seen.
			-->
			<div class="grid items-start gap-4 md:grid-cols-[18rem_minmax(0,1fr)] md:gap-x-6">
				<div class="flex flex-col gap-4">
					<p class="flex items-center gap-2 text-sm">
						{messages.yourZone(weekdayName(zone.day), zone.group)}
						<Button variant="link" size="sm" onclick={() => show(zoneSets[0].zoneSet)}>
							{messages.changeZone}
						</Button>
					</p>

					{#if missing}
						<p class="flex flex-wrap items-center gap-2 text-sm">
							{messages.zonesChange(fullDate(missing.from))}
							<Button variant="outline" size="sm" onclick={() => show(missing.zoneSet)}>
								{messages.chooseNewZone}
							</Button>
						</p>
					{/if}

					<ThisWeek {city} {selection} {today} />
					{#if twoColumns.current}
						{@render calendars()}
					{/if}
				</div>

				<Tabs.Root bind:value={tab} class="min-w-0">
					<Tabs.List class="w-full md:w-fit">
						<Tabs.Trigger value="list">{messages.listTab}</Tabs.Trigger>
						<Tabs.Trigger value="month">{messages.monthTab}</Tabs.Trigger>
						<Tabs.Trigger value="year">{messages.yearTab}</Tabs.Trigger>
					</Tabs.List>
					<Tabs.Content value="list">
						<UpcomingList {city} {selection} {today} />
					</Tabs.Content>
					<Tabs.Content value="month">
						<MonthView {city} {selection} {today} />
					</Tabs.Content>
					<Tabs.Content value="year">
						<!-- Twelve months are costly to render, and hidden tabs still render. -->
						{#if tab === 'year'}
							<YearView {city} {selection} {today} bind:offset={yearOffset} />
						{/if}
					</Tabs.Content>
				</Tabs.Root>

				{#if !twoColumns.current}
					<div class="flex flex-col gap-4">
						{@render calendars()}
					</div>
				{/if}
			</div>
		{/if}
	{/if}

	<footer class="text-center text-xs text-muted-foreground">
		{messages.sources}
		{#each city.attribution as source (source.url)}
			<a class="mr-2 underline" href={source.url} rel="external">{source.label}</a>
		{/each}
	</footer>
</main>

{#snippet calendars()}
	{#each zoneSets as set, index (set.zoneSet)}
		{const chosen = $derived(selection[set.zoneSet])}
		{#if chosen}
			<CalendarLinks
				cityId={city.id}
				zoneSet={set.zoneSet}
				zone={chosen}
				title={index === 0 ? messages.addToCalendar : messages.addNewCalendar(fullDate(set.from))}
			/>
		{/if}
	{/each}

	{#if validTo}
		<p class="text-sm text-muted-foreground">
			{messages.publishedThrough(fullDate(validTo))}
		</p>
	{/if}
{/snippet}
