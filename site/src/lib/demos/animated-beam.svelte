<script lang="ts">
	import type { Snippet } from "svelte";
	import { SectionHeader } from "@heyramzi/ui/components/section-header";
	import { AnimatedBeam } from "@heyramzi/ui/effects/animated-beam";

	const NODE =
		"relative z-[1] grid h-10 place-items-center rounded-xl border border-border bg-card px-3 text-xs font-medium";

	let pairBox = $state<HTMLElement | null>(null);
	let from = $state<HTMLElement | null>(null);
	let to = $state<HTMLElement | null>(null);

	const tools = [
		{ name: "Forms", color: "#0ea5e9" },
		{ name: "Email", color: "#f97316" },
		{ name: "Calls", color: "#10b981" },
	];
	let fanBox = $state<HTMLElement | null>(null);
	let hub = $state<HTMLElement | null>(null);
	let sources = $state<HTMLElement[]>([]);
</script>

{#snippet row(part: Snippet, name: string, use: string)}
	<li class="grid items-center gap-x-8 gap-y-3 @2xl:grid-cols-[20rem_minmax(0,1fr)]">
		<div class="w-full max-w-80 min-w-0">{@render part()}</div>
		<div class="text-sm">
			<p class="font-medium">{name}</p>
			<p class="text-pretty text-muted-foreground">{use}</p>
		</div>
	</li>
{/snippet}

{#snippet pair()}
	<div bind:this={pairBox} class="relative flex items-center justify-between">
		<div bind:this={from} class={NODE}>ClickUp</div>
		<div bind:this={to} class={NODE}>Sheets</div>
		<AnimatedBeam
			containerRef={pairBox}
			fromRef={from}
			toRef={to}
			fromAnchor="right"
			toAnchor="left"
			gradientStartColor="#10b981"
			gradientStopColor="#0ea5e9"
			pathColor="var(--muted-foreground)"
		/>
	</div>
{/snippet}

{#snippet fan()}
	<div bind:this={fanBox} class="relative flex items-center justify-between">
		<div class="flex flex-col gap-3">
			{#each tools as tool, i (tool.name)}
				<div bind:this={sources[i]} class={NODE}>{tool.name}</div>
			{/each}
		</div>
		<div bind:this={hub} class={NODE}>Client board</div>
		{#each tools as tool, i (tool.name)}
			<AnimatedBeam
				containerRef={fanBox}
				fromRef={sources[i]}
				toRef={hub}
				fromAnchor="right"
				toAnchor="left"
				delay={i * 0.7}
				gradientStartColor={tool.color}
				gradientStopColor={tool.color}
				pathColor="var(--muted-foreground)"
			/>
		{/each}
	</div>
{/snippet}

<div class="@container flex w-full max-w-3xl flex-col gap-5">
	<SectionHeader title="Kinds" />
	<ul class="flex flex-col gap-8">
		{@render row(pair, "One to one", "A light runs from the first box to the second.")}
		{@render row(fan, "Many to one", "Give each line its own colour and delay.")}
	</ul>
</div>
