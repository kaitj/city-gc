<script lang="ts">
	import { resolve } from '$app/paths';
	import { cities } from '#lib/cities/index.js';
	import { messages } from '#lib/messages.js';
</script>

<svelte:head>
	<title>{messages.chooseCity}</title>
	<meta name="description" content={messages.homeDescription} />
</svelte:head>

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
