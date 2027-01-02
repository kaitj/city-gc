<script lang="ts">
	import { resolve } from '$app/paths';
	import { cities, hasCityChoice } from '#lib/cities/index.js';
	import CityView from '#lib/components/city-view.svelte';
	import { messages } from '#lib/messages.js';
</script>

<svelte:head>
	<title>{hasCityChoice ? messages.chooseCity : messages.appTitle}</title>
	<meta
		name="description"
		content={hasCityChoice ? messages.homeDescription : messages.appDescription}
	/>
</svelte:head>

{#if hasCityChoice}
	<main class="page-width flex flex-col gap-4 p-4">
		<h1 class="text-2xl font-bold">{messages.chooseCity}</h1>
		<ul class="flex flex-col gap-2">
			{#each Object.values(cities) as city (city.id)}
				<li>
					<a class="underline" href="{resolve('/[city]', { city: city.id })}/">{city.name}</a>
				</li>
			{/each}
		</ul>
	</main>
{:else}
	<!-- With one city there is nothing to pick, so its zone selector is the home page. -->
	<CityView city={Object.values(cities)[0]} selector />
{/if}
