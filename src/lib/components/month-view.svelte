<script lang="ts">
	import type { City } from '#lib/cities/types.js';
	import { addDays, addMonths } from '#lib/core/dates.js';
	import { byDate, getPickupDays, getPublishedRange } from '#lib/core/schedule.js';
	import type { LocalDate, ZoneSelection } from '#lib/core/types.js';
	import { monthName } from '#lib/format.js';
	import { messages } from '#lib/messages.js';
	import MonthGrid from './month-grid.svelte';
	import PeriodNav from './period-nav.svelte';
	import StreamLegend from './stream-legend.svelte';

	let { city, selection, today }: { city: City; selection: ZoneSelection; today: LocalDate } =
		$props();

	/** Months from today, so the view follows the date until the user moves. */
	let offset = $state(0);

	const month = $derived(addMonths(today.slice(0, 7), offset));
	const range = $derived(getPublishedRange(city.versions));
	const firstMonth = $derived(range.from.slice(0, 7));
	const lastMonth = $derived(range.to?.slice(0, 7));

	const days = $derived.by(() => {
		const end = addDays(`${addMonths(month, 1)}-01`, -1);
		return byDate(getPickupDays(city.versions, selection, `${month}-01`, end));
	});

	const headingId = $props.id();
</script>

<PeriodNav
	id={headingId}
	label={monthName(month)}
	previousLabel={messages.previousMonth}
	nextLabel={messages.nextMonth}
	atStart={month <= firstMonth}
	atEnd={lastMonth !== undefined && month >= lastMonth}
	onstep={(step) => (offset += step)}
/>

<MonthGrid {city} {month} {days} {today} labelledby={headingId} />

<StreamLegend {city} days={Object.values(days)} />
