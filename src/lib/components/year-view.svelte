<script lang="ts">
	import { onMount } from 'svelte';
	import type { City } from '#lib/cities/types.js';
	import { addMonths } from '#lib/core/dates.js';
	import { byDate, getPickupDays, getPublishedRange } from '#lib/core/schedule.js';
	import type { LocalDate, ZoneSelection } from '#lib/core/types.js';
	import { monthNameWithoutYear } from '#lib/format.js';
	import { messages } from '#lib/messages.js';
	import MonthGrid from './month-grid.svelte';
	import PeriodNav from './period-nav.svelte';
	import StreamLegend from './stream-legend.svelte';

	let {
		city,
		selection,
		today,
		offset = $bindable(0)
	}: {
		city: City;
		selection: ZoneSelection;
		today: LocalDate;
		/** Years from today, so the view follows the date until the user moves. */
		offset?: number;
	} = $props();

	const year = $derived(Number(today.slice(0, 4)) + offset);
	const range = $derived(getPublishedRange(city.versions));
	const firstMonth = $derived(range.from.slice(0, 7));
	const lastMonth = $derived(range.to?.slice(0, 7));
	const firstYear = $derived(Number(firstMonth.slice(0, 4)));
	const lastYear = $derived(lastMonth?.slice(0, 4));
	const months = $derived(Array.from({ length: 12 }, (_, i) => addMonths(`${year}-01`, i)));

	const pickups = $derived(
		getPickupDays(city.versions, selection, `${year}-01-01`, `${year}-12-31`)
	);
	const days = $derived(byDate(pickups));

	const id = $props.id();
	let grid: HTMLElement;

	// In a single column the current month can be far below, so bring it into view.
	onMount(() => {
		const columns = getComputedStyle(grid).gridTemplateColumns.split(' ').length;
		if (offset !== 0 || columns > 1) return;
		document.getElementById(`${id}-${today.slice(0, 7)}`)?.scrollIntoView({ block: 'nearest' });
	});
</script>

<PeriodNav
	label={String(year)}
	previousLabel={messages.previousYear}
	nextLabel={messages.nextYear}
	atStart={year <= firstYear}
	atEnd={lastYear !== undefined && year >= Number(lastYear)}
	onstep={(step) => (offset += step)}
/>

<div class="@container">
	<div bind:this={grid} class="grid gap-4 @min-[26rem]:grid-cols-2">
		{#each months as month (month)}
			{const published = $derived(month >= firstMonth && (!lastMonth || month <= lastMonth))}
			<div id="{id}-{month}">
				<h4 id="{id}-{month}-name" class="text-center text-sm font-medium">
					{monthNameWithoutYear(month)}
				</h4>
				{#if !published}
					<p id="{id}-{month}-note" class="text-center text-xs text-muted-foreground">
						{messages.unpublished}
					</p>
				{/if}
				<div class={[!published && 'text-muted-foreground']}>
					<MonthGrid
						{city}
						{month}
						{days}
						{today}
						compact
						labelledby="{id}-{month}-name"
						describedby={published ? undefined : `${id}-${month}-note`}
					/>
				</div>
			</div>
		{/each}
	</div>
</div>

<StreamLegend {city} days={pickups} />
