<script lang="ts">
	import { Button } from '#lib/components/ui/button/index.js';

	let {
		id,
		label,
		previousLabel,
		nextLabel,
		atStart,
		atEnd,
		onstep
	}: {
		/** For the heading, so a table can be labelled by it. */
		id?: string;
		label: string;
		previousLabel: string;
		nextLabel: string;
		atStart: boolean;
		atEnd: boolean;
		onstep: (step: 1 | -1) => void;
	} = $props();
</script>

<div class="flex items-center justify-between py-2">
	<Button
		variant="outline"
		size="sm"
		disabled={atStart}
		aria-label={previousLabel}
		onclick={() => onstep(-1)}
	>
		←
	</Button>
	<h3 {id} class="font-medium" aria-live="polite">{label}</h3>
	<Button
		variant="outline"
		size="sm"
		disabled={atEnd}
		aria-label={nextLabel}
		onclick={() => onstep(1)}
	>
		→
	</Button>
</div>
