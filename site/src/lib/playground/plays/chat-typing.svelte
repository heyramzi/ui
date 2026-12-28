<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { TypingDots } from "@heyramzi/ui/ai/typing-dots";
	import type { PlayProps } from "#lib/playground/play.js";

	let { props }: PlayProps<ComponentProps<typeof TypingDots>> = $props();
</script>

<TypingDots {...props} />
