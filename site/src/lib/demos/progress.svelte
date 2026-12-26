<script lang="ts">
	import type { ComponentProps, Snippet } from "svelte";
	import { SectionHeader } from "@heyramzi/ui/components/section-header";
	import { Button } from "@heyramzi/ui/shadcn/button";
	import { Progress } from "@heyramzi/ui/shadcn/progress";
	import type { Tone } from "@heyramzi/ui/lib/tone.js";

	type Size = NonNullable<ComponentProps<typeof Progress>["size"]>;

	const values = [
		{ value: 0, use: "Nothing is done yet. The empty track still shows." },
		{ value: 40, use: "The fill slides to each new value." },
		{ value: 100, use: "It's done. Say so in words too." },
	];
	// Keyed by the kit's own names, so a new tone or size fails the typecheck until it's drawn here.
	const tones: Record<Tone, { value: number; use: string }> = {
		neutral: { value: 30, use: "A share that's neither good nor bad." },
		accent: { value: 45, use: "The brand colour. This site's brand is neutral." },
		info: { value: 55, use: "Work that's running by itself." },
		success: { value: 100, use: "The goal is reached." },
		warning: { value: 85, use: "A limit is close." },
		destructive: { value: 100, use: "The limit is reached, or the work failed." },
	};
	const sizes: Record<Size, { name: string; height: string; use: string }> = {
		sm: { name: "Small", height: "4px", use: "Along the edge of a card or a row." },
		default: { name: "Default", height: "6px", use: "Under a label." },
		lg: { name: "Large", height: "8px", use: "The main thing on the card, like a quota." },
	};

	const toneNames = Object.keys(tones) as (keyof typeof tones)[];
	const sizeNames = Object.keys(sizes) as (keyof typeof sizes)[];

	const id = $props.id();
	const total = 240;

	// `null` while the length is unknown, then how many are in.
	let imported = $state<number | null>(96);
	let running = $state(false);

	const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

	async function run() {
		running = true;
		imported = null;
		await wait(2400);
		for (const step of [0, 38, 96, 151, 204, total]) {
			imported = step;
			await wait(500);
		}
		running = false;
	}
</script>

{#snippet row(part: Snippet, name: string, use: string)}
	<li class="grid grid-cols-[9rem_minmax(0,1fr)] items-center gap-x-3 @lg:gap-x-6">
		{@render part()}
		<div class="text-sm">
			<p class="font-medium tabular-nums">{name}</p>
			<p class="text-pretty text-muted-foreground">{use}</p>
		</div>
	</li>
{/snippet}

{#snippet unknown()}
	<Progress value={null} aria-label="Syncing contacts" />
{/snippet}

<div class="@container flex w-full max-w-3xl flex-col gap-12">
	<section class="flex flex-col gap-5">
		<SectionHeader title="With a label and a figure" />
		<div class="flex max-w-md flex-col gap-6">
			<div class="flex flex-col gap-2 text-sm">
				<div class="flex items-baseline justify-between gap-4">
					<span id="{id}-import" class="font-medium">
						{imported === null ? "Reading the file" : "Importing contacts"}
					</span>
					{#if imported !== null}
						<span class="text-muted-foreground tabular-nums">{imported} of {total}</span>
					{/if}
				</div>
				<Progress value={imported} max={total} aria-labelledby="{id}-import" />
			</div>
			<Button variant="outline" size="sm" class="self-start" loading={running} onclick={run}>
				Run the import
			</Button>
		</div>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader title="Known length" />
		<ul class="flex flex-col gap-5">
			{#each values as { value, use } (value)}
				{#snippet part()}<Progress {value} aria-label="Upload" />{/snippet}
				{@render row(part, `${value}%`, use)}
			{/each}
		</ul>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader title="Unknown length" />
		<ul class="flex flex-col gap-5">
			{@render row(unknown, "Sweep", "You can't say how long it takes. Pass null as the value.")}
		</ul>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader title="Tones" />
		<ul class="flex flex-col gap-5">
			{#each toneNames as tone (tone)}
				{@const { value, use } = tones[tone]}
				{#snippet part()}<Progress {value} {tone} aria-label="Storage used" />{/snippet}
				{@render row(part, tone[0].toUpperCase() + tone.slice(1), use)}
			{/each}
		</ul>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader title="Sizes" />
		<ul class="flex flex-col gap-5">
			{#each sizeNames as size (size)}
				{@const { name, height, use } = sizes[size]}
				{#snippet part()}<Progress value={60} {size} aria-label="Course progress" />{/snippet}
				{@render row(part, `${name}, ${height}`, use)}
			{/each}
		</ul>
	</section>
</div>
