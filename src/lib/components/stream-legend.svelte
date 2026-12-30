<script lang="ts">
	import type { City } from '#lib/cities/types.js';
	import type { PickupDay } from '#lib/core/types.js';
	import { messages } from '#lib/messages.js';
	import StreamMark from './stream-mark.svelte';

	let { city, days }: { city: City; days: PickupDay[] } = $props();

	const shown = $derived([...new Set(days.flatMap((day) => day.streams))]);
</script>

<ul class="flex flex-wrap gap-3 pt-3 text-sm">
	{#each shown as stream (stream)}
		<li class="flex items-center gap-1">
			<span aria-hidden="true"><StreamMark {stream} colour={city.colours[stream]} /></span>
			{messages.stream(stream)}
		</li>
	{/each}
	<li class="flex items-center gap-1">
		<span class="size-3 rounded-full ring-2 ring-red-600"></span>
		{messages.moved}
	</li>
</ul>
