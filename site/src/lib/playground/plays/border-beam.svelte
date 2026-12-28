<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { BorderBeam } from "@heyramzi/ui/effects/border-beam";
	import type { PlayProps } from "#lib/playground/play.js";

	let { props }: PlayProps<ComponentProps<typeof BorderBeam>, "children"> = $props();
</script>

<BorderBeam class="w-full max-w-80" {...props}>
	<div class="rounded-xl border border-border bg-card p-5">
		<p class="text-sm font-medium">Summary</p>
		<p class="text-sm text-muted-foreground">3 tasks are late.</p>
	</div>
</BorderBeam>
