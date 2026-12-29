<script lang="ts">
	import type { City } from '#lib/cities/types.js';
	import { addDays } from '#lib/core/dates.js';
	import { getPickupDays } from '#lib/core/schedule.js';
	import type { LocalDate, ZoneSelection } from '#lib/core/types.js';
	import { shortDate } from '#lib/format.js';
	import { messages } from '#lib/messages.js';
	import StreamBadge from './stream-badge.svelte';

	let { city, selection, today }: { city: City; selection: ZoneSelection; today: LocalDate } =
		$props();

	const days = $derived(getPickupDays(city.versions, selection, today, addDays(today, 55)));
</script>

<h3 class="sr-only">{messages.listTab}</h3>
<ul class="divide-y">
	{#each days as day (day.date)}
		<li class="flex flex-col gap-1 py-3">
			<span class="font-medium">{shortDate(day.date)}</span>
			<span class="flex flex-wrap gap-1">
				{#each day.streams as stream (stream)}
					<StreamBadge {stream} colour={city.colours[stream]} />
				{/each}
			</span>
			{#each day.moved as shift (shift.from)}
				<span class="text-sm text-muted-foreground">
					{messages.movedFrom(shift.streams.map(messages.stream).join(', '), shortDate(shift.from))}
				</span>
			{/each}
		</li>
	{/each}
</ul>
