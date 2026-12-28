<script lang="ts">
	import type { Snippet } from "svelte";
	import { SectionHeader } from "@heyramzi/ui/components/section-header";
	import { ThemeToggle } from "@heyramzi/ui/effects/theme-toggle";

	const MODES = ["light", "dark", "system"] as const;
	let mode = $state<(typeof MODES)[number]>("light");
	let isDark = $state(false);

	const cycle = () => (mode = MODES[(MODES.indexOf(mode) + 1) % MODES.length]);
	const flip = () => (isDark = !isDark);
</script>

{#snippet row(part: Snippet, name: string, use: string)}
	<li class="grid grid-cols-[9rem_minmax(0,1fr)] items-center gap-x-3 @lg:gap-x-6">
		<div class="flex items-center gap-3">{@render part()}</div>
		<div class="text-sm">
			<p class="font-medium">{name}</p>
			<p class="text-pretty text-muted-foreground">{use}</p>
		</div>
	</li>
{/snippet}

{#snippet two()}
	<ThemeToggle {isDark} onToggle={flip} />
{/snippet}

{#snippet three()}
	<ThemeToggle {mode} onToggle={cycle} />
{/snippet}

{#snippet ghost()}
	<ThemeToggle {mode} variant="ghost" onToggle={cycle} />
{/snippet}

{#snippet inverted()}
	<div class="rounded-xl bg-foreground p-2">
		<ThemeToggle {mode} variant="inverted" onToggle={cycle} />
	</div>
{/snippet}

{#snippet slide()}
	<ThemeToggle {isDark} variant="slide" onToggle={flip} />
{/snippet}

{#snippet brand()}
	<ThemeToggle
		{isDark}
		variant="slide"
		size="default"
		class="[--theme-toggle-thumb-light:oklch(0.72_0.17_55)] [--theme-toggle-thumb-dark:oklch(0.55_0.2_285)] [--theme-toggle-glow:oklch(0.65_0.2_285)]"
		onToggle={flip}
	/>
{/snippet}

<!-- Stills: `inert` keeps the pointer and the Tab key off them. -->
{#snippet light()}
	<div inert class="contents">
		<ThemeToggle mode="light" onToggle={() => {}} />
		<ThemeToggle variant="slide" onToggle={() => {}} />
	</div>
{/snippet}

{#snippet dark()}
	<div inert class="contents">
		<ThemeToggle mode="dark" onToggle={() => {}} />
		<ThemeToggle isDark variant="slide" onToggle={() => {}} />
	</div>
{/snippet}

{#snippet system()}
	<div inert class="contents">
		<ThemeToggle mode="system" onToggle={() => {}} />
	</div>
{/snippet}

<div class="@container flex w-full max-w-3xl flex-col gap-12">
	<section class="flex flex-col gap-5">
		<SectionHeader title="Kinds" />
		<ul class="flex flex-col gap-5">
			{@render row(
				two,
				"Light or dark",
				"Each press swaps the two. The name says what a press does.",
			)}
			{@render row(three, "With system", "Each press moves on: light, dark, then system.")}
			{@render row(ghost, "Ghost", "It sits in a header, with no edge of its own.")}
			{@render row(inverted, "Inverted", "It sits on a bar darker or lighter than the page.")}
			{@render row(slide, "Slide", "The thumb moves over the theme that's on.")}
			{@render row(
				brand,
				"In your colours",
				"The slide takes a colour for each theme, and a glow.",
			)}
		</ul>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader title="States" />
		<ul class="flex flex-col gap-5">
			{@render row(light, "Light", "The sun shows.")}
			{@render row(dark, "Dark", "The moon shows.")}
			{@render row(system, "System", "The screen shows, and the computer picks the theme.")}
		</ul>
	</section>
</div>
