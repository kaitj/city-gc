<script lang="ts">
	import type { City } from '#lib/cities/types.js';
	import { monthGrid } from '#lib/core/dates.js';
	import type { LocalDate, PickupDay, Weekday } from '#lib/core/types.js';
	import { longDate, weekdayName } from '#lib/format.js';
	import { messages } from '#lib/messages.js';
	import StreamMark from './stream-mark.svelte';

	let {
		city,
		month,
		days,
		today,
		labelledby,
		describedby,
		compact = false
	}: {
		city: City;
		/** `YYYY-MM` */
		month: string;
		/** Pickup days by date. May cover more than this month. */
		days: Record<LocalDate, PickupDay>;
		today: LocalDate;
		labelledby: string;
		describedby?: string;
		/** For narrow cells, where full-size weekday names would touch. */
		compact?: boolean;
	} = $props();

	const weekdays: Weekday[] = [7, 1, 2, 3, 4, 5, 6];
</script>

<table
	class="w-full table-fixed text-center text-sm"
	aria-labelledby={labelledby}
	aria-describedby={describedby}
>
	<thead>
		<tr>
			{#each weekdays as day (day)}
				<th
					class={['py-1 font-normal text-muted-foreground', compact && 'text-xs']}
					abbr={weekdayName(day)}
				>
					{weekdayName(day, 'short')}
				</th>
			{/each}
		</tr>
	</thead>
	<tbody>
		{#each monthGrid(month) as week, index (index)}
			<tr>
				{#each week as date, column (column)}
					<td class="h-12 align-top" aria-current={date === today ? 'date' : undefined}>
						{#if date}
							{const pickup = $derived(days[date])}
							<span
								class={[
									'inline-flex size-6 items-center justify-center rounded-full',
									date === today && 'bg-primary text-primary-foreground',
									pickup && pickup.moved.length > 0 && 'ring-2 ring-red-600'
								]}
								aria-hidden="true"
							>
								{Number(date.slice(8))}
							</span>
							<span class="sr-only">
								{longDate(date)}{date === today ? `, ${messages.today}` : ''}
								{#if pickup}
									: {pickup.streams.map(messages.stream).join(', ')}.
									{#each pickup.moved as shift (shift.from)}
										{messages.movedFrom(
											shift.streams.map(messages.stream).join(', '),
											longDate(shift.from)
										)}.
									{/each}
								{/if}
							</span>
							{#if pickup}
								<span class="mt-1 flex flex-wrap justify-center gap-px" aria-hidden="true">
									{#each pickup.streams as stream (stream)}
										<StreamMark {stream} colour={city.colours[stream]} />
									{/each}
								</span>
							{/if}
						{/if}
					</td>
				{/each}
			</tr>
		{/each}
	</tbody>
</table>
