<script lang="ts">
	import { AnimatedGroup } from "@heyramzi/ui/effects/reveal";
	import { Button } from "@heyramzi/ui/shadcn/button";

	const steps = [
		{ name: "Audit", time: "1 week" },
		{ name: "Blueprint", time: "2 weeks" },
		{ name: "Build", time: "4 weeks" },
		{ name: "Handover", time: "1 week" },
	];
	let runs = $state(0);
</script>

<div class="flex w-full max-w-md flex-col items-start gap-5">
	{#key runs}
		<AnimatedGroup as="ul" preset="blur-slide" stagger={70} class="grid w-full grid-cols-2 gap-3">
			{#each steps as step (step.name)}
				<li class="rounded-xl bg-card px-4 py-3 shadow-(--elev-card)">
					<p class="text-sm font-medium">{step.name}</p>
					<p class="text-sm text-muted-foreground tabular-nums">{step.time}</p>
				</li>
			{/each}
		</AnimatedGroup>
	{/key}
	<Button variant="outline" size="sm" onclick={() => runs++}>Play again</Button>
</div>
