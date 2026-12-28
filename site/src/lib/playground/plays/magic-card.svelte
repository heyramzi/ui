<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { MagicCard } from "@heyramzi/ui/effects/magic-card";
	import type { PlayProps } from "#lib/playground/play.js";

	let { props }: PlayProps<ComponentProps<typeof MagicCard>, "children"> = $props();
</script>

<MagicCard class="w-full max-w-80" {...props}>
	<p class="font-medium">Weekly report</p>
	<p class="text-sm text-muted-foreground">Your client gets it on Monday at 9:00.</p>
</MagicCard>
