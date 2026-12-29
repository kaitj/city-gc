<script lang="ts">
	import { Button } from '#lib/components/ui/button/index.js';
	import type { City } from '#lib/cities/types.js';
	import { addDays, addMonths, monthGrid } from '#lib/core/dates.js';
	import { getPickupDays } from '#lib/core/schedule.js';
	import type { LocalDate, Weekday, ZoneSelection } from '#lib/core/types.js';
	import { longDate, monthName, weekdayName } from '#lib/format.js';
	import { messages } from '#lib/messages.js';

	let { city, selection, today }: { city: City; selection: ZoneSelection; today: LocalDate } =
		$props();

	/** Months from today, so the view follows the date until the user moves. */
	let offset = $state(0);

	const month = $derived(addMonths(today.slice(0, 7), offset));
	const firstMonth = $derived(city.versions[0].validFrom.slice(0, 7));
	const lastMonth = $derived(city.versions.at(-1)!.validTo?.slice(0, 7));
	const weekdays: Weekday[] = [7, 1, 2, 3, 4, 5, 6];

	const days = $derived.by(() => {
		const end = addDays(`${addMonths(month, 1)}-01`, -1);
		const found = getPickupDays(city.versions, selection, `${month}-01`, end);
		return Object.fromEntries(found.map((day) => [day.date, day]));
	});

	const headingId = $props.id();
	const shown = $derived([...new Set(Object.values(days).flatMap((day) => day.streams))]);
</script>

<div class="flex items-center justify-between py-2">
	<Button
		variant="outline"
		size="sm"
		disabled={month <= firstMonth}
		aria-label={messages.previousMonth}
		onclick={() => offset--}
	>
		←
	</Button>
	<h3 id={headingId} class="font-medium" aria-live="polite">{monthName(month)}</h3>
	<Button
		variant="outline"
		size="sm"
		disabled={lastMonth !== undefined && month >= lastMonth}
		aria-label={messages.nextMonth}
		onclick={() => offset++}
	>
		→
	</Button>
</div>

<table class="w-full table-fixed text-center text-sm" aria-labelledby={headingId}>
	<thead>
		<tr>
			{#each weekdays as day (day)}
				<th class="py-1 font-normal text-muted-foreground" abbr={weekdayName(day)}>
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
								<span class="mt-1 flex justify-center gap-px" aria-hidden="true">
									{#each pickup.streams as stream (stream)}
										{@render mark(stream)}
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

{#snippet mark(stream: string)}
	<span
		class={[
			'inline-flex size-3.5 items-center justify-center rounded-sm text-[10px] font-bold text-white',
			city.colours[stream]
		]}
	>
		{messages.mark(stream)}
	</span>
{/snippet}

<ul class="flex flex-wrap gap-3 pt-3 text-sm">
	{#each shown as stream (stream)}
		<li class="flex items-center gap-1">
			<span aria-hidden="true">{@render mark(stream)}</span>
			{messages.stream(stream)}
		</li>
	{/each}
	<li class="flex items-center gap-1">
		<span class="size-3 rounded-full ring-2 ring-red-600"></span>
		{messages.moved}
	</li>
</ul>
