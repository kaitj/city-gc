<script lang="ts">
	import { cities } from '#lib/cities/index.js';
	import CityView from '#lib/components/city-view.svelte';
	import { messages } from '#lib/messages.js';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const city = $derived(cities[data.cityId]);
</script>

<svelte:head>
	<title>{messages.title(city.name)}</title>
	<meta name="description" content={messages.description(city.name)} />
</svelte:head>

{#key city.id}
	<CityView {city} />
{/key}
