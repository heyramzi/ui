<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { InView } from "@heyramzi/ui/effects/reveal";
	import type { PlayProps } from "#lib/playground/play.js";

	let { props }: PlayProps<ComponentProps<typeof InView>, "children"> = $props();
</script>

<InView {...props}>
	<h3 class="text-xl font-semibold tracking-tight">We listen</h3>
	<p class="text-sm text-muted-foreground">A call about how your team works today.</p>
</InView>
