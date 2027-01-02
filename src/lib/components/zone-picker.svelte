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

	// The default pressed style is too faint to show what was picked.
	const selected =
		'data-[state=on]:border-primary data-[state=on]:bg-primary data-[state=on]:text-primary-foreground';

	function choose(group?: string) {
		const zone = { day, ...(group === undefined ? {} : { group }) };
		if (isCompleteZone(zone, options)) onchoose(zone);
	}

	const hints = $derived(
		day === undefined || !options.groups
			? {}
			: getGroupDifferences(city.versions, zoneSet, day, options.groups, today)
	);
	// There are none past the end of the schedule, or in a week when the groups do not differ.
	const hasHints = $derived(Object.values(hints).some((found) => found.length > 0));

	const id = $props.id();
</script>

<Card.Root>
	<Card.Header>
		<Card.Title><h2 tabindex="-1" data-focus>{messages.chooseZone}</h2></Card.Title>
		<Card.Description>{messages.chooseZoneHelp}</Card.Description>
	</Card.Header>
	<Card.Content class="flex flex-col gap-4">
		{#if city.lookup?.areas[zoneSet]}
			<ZoneLookup cityName={city.name} lookup={city.lookup} {zoneSet} {options} {onchoose} />
			<p class="flex items-center gap-3 text-sm text-muted-foreground">
				<span class="h-px flex-1 bg-border"></span>
				{messages.chooseByHand}
				<span class="h-px flex-1 bg-border"></span>
			</p>
		{/if}

		<div class="flex flex-col gap-2">
			<span id="{id}-day" class="font-medium">{messages.day}</span>
			<ToggleGroup.Root
				type="single"
				variant="outline"
				spacing={2}
				class="grid w-full grid-cols-2 sm:grid-cols-4"
				aria-labelledby="{id}-day"
				onValueChange={(value) => {
					day = value ? (Number(value) as Weekday) : undefined;
					if (!options.groups) choose();
				}}
			>
				{#each options.days as option (option)}
					<ToggleGroup.Item value={String(option)} size="lg" class={selected}>
						{weekdayName(option)}
					</ToggleGroup.Item>
				{/each}
			</ToggleGroup.Root>
		</div>

		{#if day !== undefined && options.groups}
			<div class="flex flex-col gap-2">
				<span id="{id}-group" class="font-medium">
					{hasHints ? messages.group : messages.groupOnly}
				</span>
				<ToggleGroup.Root
					type="single"
					variant="outline"
					spacing={2}
					class="grid w-full items-stretch sm:grid-cols-2"
					aria-labelledby="{id}-group"
					onValueChange={choose}
				>
					{#each options.groups as group (group)}
						<!-- What goes out comes first: residents know that better than a group letter. -->
						<ToggleGroup.Item
							value={group}
							class={['h-auto flex-col items-start py-2 text-left whitespace-normal', selected]}
						>
							{#each hints[group] ?? [] as hint (hint.date)}
								<span>
									{messages.groupHint(
										hint.streams.map(messages.stream).join(', '),
										shortDate(hint.date)
									)}
								</span>
							{/each}
							<span class={[hasHints && 'text-xs opacity-70']}>{messages.groupName(group)}</span>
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
