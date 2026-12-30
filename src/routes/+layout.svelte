<script lang="ts">
	import './layout.css';
	import ThemeToggle from '#lib/components/theme-toggle.svelte';
	import favicon from '#lib/assets/favicon.svg';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

<div class="page-width flex min-h-12 justify-end px-4 pt-4 pointer-coarse:min-h-15">
	<ThemeToggle />
</div>

{@render children()}
