<script lang="ts">
	import type { StreamId } from '#lib/core/types.js';
	import { messages } from '#lib/messages.js';

	let { stream, colour }: { stream: StreamId; colour: string } = $props();
</script>

<span
	class={[
		'inline-flex size-3.5 items-center justify-center rounded-sm text-[10px] font-bold text-white',
		colour
	]}
>
	{messages.mark(stream)}
</span>
