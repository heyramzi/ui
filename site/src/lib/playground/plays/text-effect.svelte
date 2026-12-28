<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { TextEffect } from "@heyramzi/ui/effects/reveal";
	import type { PlayProps } from "#lib/playground/play.js";

	let { props }: PlayProps<ComponentProps<typeof TextEffect>> = $props();
</script>

<TextEffect class="text-2xl font-semibold tracking-tight" {...props} />
