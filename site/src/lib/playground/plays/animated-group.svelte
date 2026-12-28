<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { AnimatedGroup } from "@heyramzi/ui/effects/reveal";
	import type { PlayProps } from "#lib/playground/play.js";

	let { props }: PlayProps<ComponentProps<typeof AnimatedGroup>, "children" | "as"> = $props();

	const steps = ["Audit", "Blueprint", "Build", "Handover"];
</script>

<AnimatedGroup as="ul" class="grid w-full max-w-md grid-cols-2 gap-3" {...props}>
	{#each steps as step (step)}
		<li class="rounded-xl bg-card px-4 py-3 text-sm font-medium shadow-(--elev-card)">{step}</li>
	{/each}
</AnimatedGroup>
