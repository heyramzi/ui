<script lang="ts">
	import type { Snippet } from "svelte";
	import { SectionHeader } from "@heyramzi/ui/components/section-header";
	import { ImageComparison } from "@heyramzi/ui/effects/image-comparison";

	const desk = {
		before: { src: "/demos/desk-before.webp", alt: "The desk by the window, in black and white" },
		after: { src: "/demos/desk.webp", alt: "The same desk in colour" },
	};
	const office = {
		before: { src: "/demos/office-before.webp", alt: "The meeting room before the edit" },
		after: { src: "/demos/office.webp", alt: "The meeting room after the edit" },
	};

	const FRAME = "aspect-3/2 rounded-xl";

	let position = $state(50);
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

{#snippet badge(text: string)}
	<span class="rounded-sm bg-black/60 px-2 py-0.5 text-xs font-medium text-white">{text}</span>
{/snippet}

{#snippet light()}<ImageComparison
		class={FRAME}
		label="Compare the desk photos"
		{...desk}
	/>{/snippet}

{#snippet dark()}<ImageComparison
		class={FRAME}
		label="Compare the meeting room photos"
		{...office}
	/>{/snippet}

{#snippet badges()}
	<ImageComparison class={FRAME} label="Compare the photo edit" {...office}>
		{#snippet beforeBadge()}{@render badge("Before")}{/snippet}
		{#snippet afterBadge()}{@render badge("After")}{/snippet}
	</ImageComparison>
{/snippet}

{#snippet hover()}
	<ImageComparison class={FRAME} label="Compare as the pointer moves" hover {...desk} />
{/snippet}

{#snippet hint()}
	<ImageComparison class={FRAME} label="Compare after the hint" hint={[20, 75]} {...office} />
{/snippet}

{#snippet bound()}
	<div class="flex flex-col gap-2">
		<ImageComparison class={FRAME} label="Compare and read the position" bind:position {...desk} />
		<p class="text-xs text-muted-foreground tabular-nums">Handle at {Math.round(position)}%</p>
	</div>
{/snippet}

<!-- The part's own focus look, held on so it can be seen at rest. -->
{#snippet focused()}
	<ImageComparison
		class="{FRAME} [--hr-compare-grip-shadow:0_0_0_1px_rgb(0_0_0/0.5),0_0_0_3px_white,0_0_0_5px_black]"
		label="Compare with the keyboard"
		{...desk}
	/>
{/snippet}

{#snippet edge()}
	<ImageComparison class={FRAME} label="Compare from the left edge" position={0} {...office} />
{/snippet}

<div class="@container flex w-full max-w-3xl flex-col gap-12">
	<section class="flex flex-col gap-5">
		<SectionHeader title="Kinds" />
		<ul class="flex flex-col gap-8">
			{@render row(light, "On a light picture", "A thin dark edge keeps the white handle in view.")}
			{@render row(dark, "On a dark picture", "The white line stands out by itself.")}
			{@render row(badges, "With badges", "Each side says what it is.")}
			{@render row(hover, "On hover", "It follows the pointer, then goes back to the middle.")}
			{@render row(hint, "With a hint", "It moves once on its own, so people know it can.")}
			{@render row(bound, "With its position", "Your page can read the position or set it.")}
		</ul>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader title="States" />
		<ul class="flex flex-col gap-8">
			{@render row(
				focused,
				"Focused",
				"The arrow keys move it by 1%. Page up and down move it by 10%.",
			)}
			{@render row(
				edge,
				"At the edge",
				"The handle stays in reach when one picture fills the frame.",
			)}
		</ul>
	</section>
</div>
