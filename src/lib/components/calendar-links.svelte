<script lang="ts">
	import { resolve } from '$app/paths';
	import { Button } from '#lib/components/ui/button/index.js';
	import { calendarFile } from '#lib/calendar.js';
	import type { Zone } from '#lib/core/types.js';
	import { messages } from '#lib/messages.js';

	let {
		cityId,
		zoneSet,
		zone,
		title
	}: { cityId: string; zoneSet: string; zone: Zone; title: string } = $props();

	// Only rendered in the browser, so the full address is known.
	const url = $derived(
		new URL(
			resolve('/[city]/calendar/[file]', { city: cityId, file: calendarFile(zoneSet, zone) }),
			location.href
		)
	);
	const subscribeUrl = $derived(url.href.replace(/^https?:/, 'webcal:'));

	/** The outcome of the last copy, for that address only, so it clears on a zone change. */
	let copied = $state<{ url: string; ok: boolean }>();

	async function copy() {
		const { href } = url;
		try {
			await navigator.clipboard.writeText(href);
			copied = { url: href, ok: true };
		} catch {
			copied = { url: href, ok: false };
		}
	}
</script>

<section class="flex flex-col gap-2">
	<h2 class="font-medium">{title}</h2>
	<div class="flex flex-wrap gap-2">
		<Button href={subscribeUrl} rel="external">{messages.subscribe}</Button>
		<Button variant="outline" href={url.href} rel="external" download>{messages.download}</Button>
		<Button variant="outline" onclick={copy}>{messages.copyLink}</Button>
	</div>
	<p class="text-xs break-all text-muted-foreground">{url.href}</p>
	<p class="text-sm" aria-live="polite">
		{#if copied?.url === url.href}
			{copied.ok ? messages.copied : messages.copyFailed}
		{/if}
	</p>
	<p class="text-xs text-muted-foreground">{messages.calendarHelp}</p>
</section>
