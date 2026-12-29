<script lang="ts">
	import type { Snippet } from "svelte";
	import { AgentAvatar, agentPresets, agentShapes } from "@heyramzi/ui/agents";
	import { SectionHeader } from "@heyramzi/ui/components/section-header";

	const crew = [
		{ name: "Ada", role: "Researcher", shape: "clover", color: "#41C4FF" },
		{ name: "Bo", role: "Analyst", shape: "flower", color: "#A78BFA" },
		{ name: "Cy", role: "Planner", shape: "mech", color: "#34D399" },
		{ name: "Dia", role: "Scheduler", shape: "droid", color: "#FBBF24" },
	] as const;

	/* One bot works while the rest idle; hovering a seat hands the work to it. */
	let working = $state<string>("Ada");
	let hellos = $state(0);

	const sizes = [16, 20, 24, 32, 48, 64, 96];
</script>

{#snippet row(part: Snippet, name: string, use: string)}
	<li class="grid items-center gap-x-8 gap-y-3 @2xl:grid-cols-[24rem_minmax(0,1fr)]">
		<div class="w-full max-w-96 min-w-0">{@render part()}</div>
		<div class="text-sm">
			<p class="font-medium">{name}</p>
			<p class="text-pretty text-muted-foreground">{use}</p>
		</div>
	</li>
{/snippet}

{#snippet cast()}
	<div class="grid grid-cols-4 items-end gap-2">
		{#each crew as member (member.name)}
			<div
				class="flex min-w-0 flex-col items-center gap-1.5"
				role="presentation"
				onpointerenter={() => (working = member.name)}
			>
				<div class="w-20 max-w-full">
					<AgentAvatar
						name={member.name}
						shape={member.shape}
						color={member.color}
						state={working === member.name ? "working" : "default"}
						aria-hidden="true"
					/>
				</div>
				<p class="text-xs font-medium">{member.name}</p>
				<p class="text-2xs text-muted-foreground">{member.role}</p>
			</div>
		{/each}
	</div>
{/snippet}

{#snippet scale()}
	<div class="flex flex-wrap items-end gap-x-3 gap-y-4">
		{#each sizes as size (size)}
			<div class="flex flex-col items-center gap-2">
				<AgentAvatar name="Ada" {size} paused interactive={false} aria-hidden="true" />
				<span class="text-2xs text-muted-foreground tabular-nums">{size}</span>
			</div>
		{/each}
	</div>
{/snippet}

{#snippet every()}
	<ul class="grid grid-cols-6 gap-x-2 gap-y-5">
		{#each agentShapes as shape (shape)}
			<li class="flex min-w-0 flex-col items-center gap-1.5">
				<AgentAvatar {shape} size={36} paused interactive={false} aria-hidden="true" />
				<span class="max-w-full truncate text-2xs text-muted-foreground">
					{agentPresets[shape].label}
				</span>
			</li>
		{/each}
	</ul>
{/snippet}

{#snippet dressed()}
	<div class="flex flex-wrap items-end gap-6">
		<AgentAvatar name="Ada in a beret" size={56} hat="beret" glasses="round" />
		<AgentAvatar name="Bo in a beanie" shape="flower" size={56} hat="beanie" headphones />
		<AgentAvatar name="Cy in a crown" shape="blob" size={56} hat="crown" bowTie />
		<AgentAvatar name="Dia in shades" shape="star" size={56} hat="party" glasses="shades" />
	</div>
{/snippet}

{#snippet idle()}<AgentAvatar name="Ada, idle" size={64} />{/snippet}
{#snippet busy()}<AgentAvatar name="Ada, working" size={64} state="working" />{/snippet}
{#snippet asleep()}<AgentAvatar name="Ada, asleep" size={64} state="sleeping" />{/snippet}
{#snippet still()}<AgentAvatar name="Ada, still" size={64} paused interactive={false} />{/snippet}

{#snippet button()}
	<div class="flex items-center gap-4">
		<AgentAvatar
			name="Say hello to Ada"
			size={64}
			class="rounded-full"
			onclick={() => (hellos += 1)}
		/>
		<p class="text-sm tabular-nums" role="status">
			{hellos === 1 ? "1 hello" : `${hellos} hellos`}
		</p>
	</div>
{/snippet}

<div class="@container flex w-full max-w-3xl flex-col gap-12">
	<section class="flex flex-col gap-5">
		<SectionHeader title="Kinds" />
		<ul class="flex flex-col gap-10">
			{@render row(cast, "A crew", "Point at one and it gets to work.")}
			{@render row(scale, "Sizes", "A face still reads at 16 pixels, beside a line of text.")}
			{@render row(every, "Shapes", "There are 18, and each one has its own colour.")}
			{@render row(
				dressed,
				"Dressed up",
				"Hats, glasses, headphones and a bow tie turn with the head.",
			)}
		</ul>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader title="States" />
		<ul class="flex flex-col gap-10">
			{@render row(idle, "Idle", "It breathes, looks at your pointer and jumps now and then.")}
			{@render row(busy, "Working", "It hops and spins until the work is done.")}
			{@render row(asleep, "Asleep", "Its eyes are shut.")}
			{@render row(still, "Still", "Lists and small chips hold it still.")}
			{@render row(
				button,
				"As a button",
				"Give it a click and it takes focus and Enter like any button.",
			)}
		</ul>
	</section>
</div>
