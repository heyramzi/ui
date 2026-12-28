<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { InteractiveHoverButton } from "@heyramzi/ui/effects/interactive-hover-button";
	import type { PlayProps } from "#lib/playground/play.js";

	let { props }: PlayProps<ComponentProps<typeof InteractiveHoverButton>, "children"> = $props();
</script>

<InteractiveHoverButton {...props}>Book a call</InteractiveHoverButton>
