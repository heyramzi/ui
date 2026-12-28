<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { AiButton } from "@heyramzi/ui/ai/ai-button";
	import type { PlayProps } from "#lib/playground/play.js";

	let { props }: PlayProps<ComponentProps<typeof AiButton>> = $props();
</script>

<AiButton {...props} />
