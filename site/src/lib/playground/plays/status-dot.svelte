<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { StatusDot } from "@heyramzi/ui/status";
	import type { PlayProps } from "#lib/playground/play.js";

	let { props }: PlayProps<ComponentProps<typeof StatusDot>> = $props();
</script>

<StatusDot {...props} />
