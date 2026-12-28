<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { StatusBadge } from "@heyramzi/ui/status";
	import type { PlayProps } from "#lib/playground/play.js";

	let { props }: PlayProps<ComponentProps<typeof StatusBadge>> = $props();
</script>

<StatusBadge {...props}>In review</StatusBadge>
