<script lang="ts">
	import { InView } from "@heyramzi/ui/effects/reveal";

	const steps = [
		{ title: "We listen", text: "A call of 45 minutes about how your team works today." },
		{ title: "We draw the plan", text: "You see every list, status and report before we build." },
		{ title: "We build it", text: "Your data moves over while the team keeps working." },
		{ title: "We hand it over", text: "Two short lessons, then a month of answers." },
	];
</script>

<!-- A keyboard can only scroll a region it can focus (axe scrollable-region-focusable). -->
<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
<div
	class="h-72 w-full max-w-sm overflow-y-auto rounded-xl border border-border bg-background focus-visible:shadow-(--ring-focus) focus-visible:outline-none"
	role="region"
	aria-label="How we work"
	tabindex="0"
>
	<p class="px-6 pt-6 text-sm text-muted-foreground">Scroll this panel.</p>
	{#each steps as step (step.title)}
		<InView preset="slide" class="flex min-h-48 flex-col justify-center gap-1 px-6">
			<h3 class="text-xl font-semibold tracking-tight">{step.title}</h3>
			<p class="text-sm text-pretty text-muted-foreground">{step.text}</p>
		</InView>
	{/each}
</div>
