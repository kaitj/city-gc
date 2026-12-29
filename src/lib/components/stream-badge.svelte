<script lang="ts">
	import { Badge } from '#lib/components/ui/badge/index.js';
	import type { StreamId } from '#lib/core/types.js';
	import { messages } from '#lib/messages.js';

	let { stream, colour }: { stream: StreamId; colour: string } = $props();
</script>

<Badge class="{colour} text-white">{messages.stream(stream)}</Badge>
