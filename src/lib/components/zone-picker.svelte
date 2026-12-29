<script lang="ts">
	import { Button } from '#lib/components/ui/button/index.js';
	import * as Card from '#lib/components/ui/card/index.js';
	import * as ToggleGroup from '#lib/components/ui/toggle-group/index.js';
	import type { City } from '#lib/cities/types.js';
	import { getGroupDifferences } from '#lib/core/schedule.js';
	import { isCompleteZone } from '#lib/core/selection.js';
	import type { LocalDate, Weekday, Zone } from '#lib/core/types.js';
	import { shortDate, weekdayName } from '#lib/format.js';
	import { messages } from '#lib/messages.js';
	import ZoneLookup from './zone-lookup.svelte';

	let {
		city,
		zoneSet,
		today,
		onchoose,
		oncancel
	}: {
		city: City;
		zoneSet: string;
		today: LocalDate;
		onchoose: (zone: Zone) => void;
		oncancel?: () => void;
	} = $props();

	const options = $derived(city.zoneSets[zoneSet]);
	let day = $state<Weekday>();

	function choose(group?: string) {
		const zone = { day, ...(group === undefined ? {} : { group }) };
		if (isCompleteZone(zone, options)) onchoose(zone);
	}

	const hints = $derived(
		day === undefined || !options.groups
			? {}
			: getGroupDifferences(city.versions, zoneSet, day, options.groups, today)
	);
</script>

<Card.Root>
	<Card.Header>
		<Card.Title><h2 tabindex="-1" data-focus>{messages.chooseZone}</h2></Card.Title>
	</Card.Header>
	<Card.Content class="flex flex-col gap-4">
		{#if city.lookup?.areas[zoneSet]}
			<ZoneLookup lookup={city.lookup} {zoneSet} {options} {onchoose} />
		{/if}

		<div class="flex flex-col gap-2">
			<span class="font-medium">{messages.day}</span>
			<ToggleGroup.Root
				type="single"
				variant="outline"
				spacing={2}
				class="flex-wrap"
				aria-label={messages.day}
				onValueChange={(value) => {
					day = value ? (Number(value) as Weekday) : undefined;
					if (!options.groups) choose();
				}}
			>
				{#each options.days as option (option)}
					<ToggleGroup.Item value={String(option)}>{weekdayName(option)}</ToggleGroup.Item>
				{/each}
			</ToggleGroup.Root>
		</div>

		{#if day !== undefined && options.groups}
			<div class="flex flex-col gap-2">
				<span class="font-medium">{messages.group}</span>
				<ToggleGroup.Root
					type="single"
					variant="outline"
					spacing={2}
					class="flex-wrap"
					aria-label={messages.group}
					onValueChange={choose}
				>
					{#each options.groups as group (group)}
						<ToggleGroup.Item value={group} class="h-auto flex-col items-start py-2">
							<span>{messages.groupName(group)}</span>
							{#each hints[group] ?? [] as hint (hint.date)}
								<span class="text-xs text-muted-foreground">
									{messages.groupHint(
										hint.streams.map(messages.stream).join(', '),
										shortDate(hint.date)
									)}
								</span>
							{/each}
						</ToggleGroup.Item>
					{/each}
				</ToggleGroup.Root>
			</div>
		{/if}

		<a class="text-sm underline" href={options.lookupUrl} rel="external">{messages.lookup}</a>
		{#if oncancel}
			<Button variant="ghost" class="self-start" onclick={oncancel}>{messages.cancel}</Button>
		{/if}
	</Card.Content>
</Card.Root>
