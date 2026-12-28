<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { Textarea } from "@heyramzi/ui/shadcn/textarea";
	import type { PlayProps } from "#lib/playground/play.js";

	let { props }: PlayProps<ComponentProps<typeof Textarea>> = $props();
</script>

<Textarea aria-label="Note" class="max-w-80" {...props} />
