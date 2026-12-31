<script lang="ts">
	import { onMount } from 'svelte';
	import Moon from '@lucide/svelte/icons/moon';
	import Sun from '@lucide/svelte/icons/sun';
	import { Button } from '#lib/components/ui/button/index.js';
	import { messages } from '#lib/messages.js';
	import { isDark, loadTheme, saveTheme, STORAGE_KEY, systemDark, type Theme } from '#lib/theme.js';

	// Unset until mounted: the prerendered page does not know the saved choice.
	let theme = $state<Theme>();
	let prefersDark = $state(false);

	const dark = $derived(theme !== undefined && isDark(theme, prefersDark));

	$effect(() => {
		if (theme) document.documentElement.classList.toggle('dark', dark);
	});

	onMount(() => {
		const query = systemDark();
		const follow = () => (prefersDark = query.matches);
		follow();
		theme = loadTheme();
		query.addEventListener('change', follow);
		return () => query.removeEventListener('change', follow);
	});

	/** Follows a choice made in another tab. A null key means storage was cleared. */
	function sync(event: StorageEvent) {
		if (event.key === STORAGE_KEY || event.key === null) theme = loadTheme();
	}

	function flip() {
		const next = !dark;
		// Matching the system again goes back to following it.
		theme = next === prefersDark ? 'system' : next ? 'dark' : 'light';
		saveTheme(theme);
	}
</script>

<svelte:window onstorage={sync} />

{#if theme}
	{const label = $derived(dark ? messages.useLightTheme : messages.useDarkTheme)}
	<Button variant="outline" size="icon" aria-label={label} title={label} onclick={flip}>
		{#if dark}
			<Sun aria-hidden="true" />
		{:else}
			<Moon aria-hidden="true" />
		{/if}
	</Button>
{/if}
