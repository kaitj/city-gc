<script lang="ts">
	import * as Card from '#lib/components/ui/card/index.js';
	import type { City } from '#lib/cities/types.js';
	import { addDays, toDayNumber, weekNumber } from '#lib/core/dates.js';
	import { getPickupWeek } from '#lib/core/schedule.js';
	import type { LocalDate, ZoneSelection } from '#lib/core/types.js';
	import { longDate } from '#lib/format.js';
	import { messages } from '#lib/messages.js';
	import StreamBadge from './stream-badge.svelte';

	let { city, selection, today }: { city: City; selection: ZoneSelection; today: LocalDate } =
		$props();

	const week = $derived(getPickupWeek(city.versions, selection, today));
	const current = $derived(
		week.length > 0 && weekNumber(toDayNumber(week[0].date)) === weekNumber(toDayNumber(today))
	);
</script>

<Card.Root>
	<Card.Header>
		<Card.Title>
			<h2 tabindex="-1" data-focus>{current ? messages.thisWeek : messages.nextPickup}</h2>
		</Card.Title>
	</Card.Header>
	<Card.Content class="flex flex-col gap-4">
		{#each week as day (day.date)}
			<div class={['flex flex-col gap-2', day.date < today && 'text-muted-foreground']}>
				{#if day.date < today}
					<p class="text-sm">{messages.past}</p>
				{/if}
				<p class={['font-semibold', day.date < today ? 'text-base' : 'text-2xl']}>
					{#if day.date === today}
						{messages.today},
					{:else if day.date === addDays(today, 1)}
						{messages.tomorrow},
					{/if}
					{longDate(day.date)}
				</p>
				<ul class="flex flex-wrap gap-2">
					{#each day.streams as stream (stream)}
						<li><StreamBadge {stream} colour={city.colours[stream]} /></li>
					{/each}
				</ul>
			</div>
		{:else}
			<p>{messages.noSchedule}</p>
		{/each}
	</Card.Content>
</Card.Root>
