<script lang="ts">
	import type { Component, Snippet } from "svelte";
	import { ICON_MEANINGS, ICON_SIZES, ICON_WEIGHTS, type IconGlyph } from "@heyramzi/ui/icons";
	import { EmptyState } from "@heyramzi/ui/components/list-page";
	import { SectionHeader } from "@heyramzi/ui/components/section-header";
	import { Svg } from "@heyramzi/ui/components/svg";
	import { Badge } from "@heyramzi/ui/shadcn/badge";
	import { Button } from "@heyramzi/ui/shadcn/button";
	import { Toggle } from "@heyramzi/ui/shadcn/toggle";
	import {
		ArrowCounterClockwise,
		ArrowLeft,
		ArrowRight,
		ArrowsClockwise,
		ArrowSquareOut,
		Bell,
		CalendarBlank,
		CaretDown,
		CaretLeft,
		CaretRight,
		CaretUpDown,
		ChatCircle,
		Check,
		CheckCircle,
		CircleNotch,
		Clock,
		ClockCounterClockwise,
		Copy,
		DotsSixVertical,
		DotsThree,
		DownloadSimple,
		EnvelopeSimple,
		EnvelopeSimpleOpen,
		Eye,
		EyeSlash,
		FileText,
		Flag,
		FolderSimple,
		Funnel,
		GearSix,
		Image,
		Info,
		LinkSimple,
		LinkSimpleBreak,
		List,
		Lock,
		LockOpen,
		MagnifyingGlass,
		PaperPlaneTilt,
		PencilSimple,
		Plus,
		SidebarSimple,
		SlidersHorizontal,
		Sparkle,
		StackPlus,
		Trash,
		UploadSimple,
		User,
		UsersThree,
		Warning,
		X,
		XCircle,
		type IconComponentProps,
	} from "phosphor-svelte";
	import mark from "#lib/demos/icon-mark.svg?raw";

	// Keyed by the system's own names, so a new meaning fails the typecheck until it's drawn here.
	const glyphs: Record<IconGlyph, Component<IconComponentProps>> = {
		ArrowCounterClockwise,
		ArrowLeft,
		ArrowRight,
		ArrowsClockwise,
		ArrowSquareOut,
		Bell,
		CalendarBlank,
		CaretDown,
		CaretLeft,
		CaretRight,
		CaretUpDown,
		ChatCircle,
		Check,
		CheckCircle,
		CircleNotch,
		Clock,
		ClockCounterClockwise,
		Copy,
		DotsSixVertical,
		DotsThree,
		DownloadSimple,
		EnvelopeSimple,
		EnvelopeSimpleOpen,
		Eye,
		EyeSlash,
		FileText,
		Flag,
		FolderSimple,
		Funnel,
		GearSix,
		Image,
		Info,
		LinkSimple,
		LinkSimpleBreak,
		List,
		Lock,
		LockOpen,
		MagnifyingGlass,
		PaperPlaneTilt,
		PencilSimple,
		Plus,
		SidebarSimple,
		SlidersHorizontal,
		Sparkle,
		StackPlus,
		Trash,
		UploadSimple,
		User,
		UsersThree,
		Warning,
		X,
		XCircle,
	};

	const sizeParts: Record<(typeof ICON_SIZES)[number]["px"], Snippet> = {
		12: badge,
		14: smallButton,
		16: button,
		20: pageTitle,
		24: emptyState,
	};
	const weightParts: Record<(typeof ICON_WEIGHTS)[number]["weight"], Snippet> = {
		regular: regularText,
		bold: semiboldText,
		fill: onState,
	};

	let first = $state(false);
	let second = $state(true);
</script>

<!-- The badge, buttons and empty state size their own icon, so a drift in the kit shows up here. -->
{#snippet badge()}
	<Badge variant="secondary"><CalendarBlank aria-hidden="true" weight="bold" />Friday</Badge>
{/snippet}

{#snippet smallButton()}
	<Button size="sm" variant="outline"><CalendarBlank aria-hidden="true" />Pick a date</Button>
{/snippet}

{#snippet button()}
	<Button variant="outline"><CalendarBlank aria-hidden="true" />Pick a date</Button>
{/snippet}

{#snippet pageTitle()}
	<p class="flex items-center gap-2 font-heading text-lg font-semibold tracking-tight">
		<CalendarBlank aria-hidden="true" class="size-5" weight="bold" />Calendar
	</p>
{/snippet}

{#snippet emptyState()}
	<EmptyState
		size="sm"
		icon={CalendarBlank}
		title="No events this week"
		class="w-fit flex-none p-0"
	/>
{/snippet}

{#snippet regularText()}
	<span class="flex items-center gap-2 text-sm">
		<Flag aria-hidden="true" class="size-4" />Priority
	</span>
{/snippet}

{#snippet semiboldText()}
	<span class="flex items-center gap-2 text-sm font-semibold">
		<Flag aria-hidden="true" class="size-4" weight="bold" />Priority
	</span>
{/snippet}

{#snippet onState()}
	<div class="flex gap-2">
		<Toggle variant="outline" bind:pressed={first}>
			<Flag aria-hidden="true" weight={first ? "fill" : "regular"} />Priority
		</Toggle>
		<Toggle variant="outline" bind:pressed={second}>
			<Flag aria-hidden="true" weight={second ? "fill" : "regular"} />Priority
		</Toggle>
	</div>
{/snippet}

{#snippet rule(glyph: Snippet, name: string, use: string, part: Snippet)}
	<li
		class="grid grid-cols-[1.5rem_minmax(0,1fr)] items-center gap-x-3 gap-y-3 @lg:grid-cols-[1.5rem_minmax(0,1fr)_14rem]"
	>
		{@render glyph()}
		<div class="text-sm">
			<p class="font-medium tabular-nums">{name}</p>
			<p class="text-pretty text-muted-foreground">{use}</p>
		</div>
		<div class="col-start-2 flex @lg:col-start-3">{@render part()}</div>
	</li>
{/snippet}

<div class="@container flex w-full max-w-3xl flex-col gap-12">
	<section class="flex flex-col gap-5">
		<SectionHeader title="Sizes" />
		<ul class="flex flex-col gap-6 @lg:gap-5">
			{#each ICON_SIZES as { px, weight, use } (px)}
				{#snippet glyph()}<CalendarBlank aria-hidden="true" size={px} {weight} />{/snippet}
				{@render rule(glyph, `${px}px`, use, sizeParts[px])}
			{/each}
		</ul>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader title="Weights" />
		<ul class="flex flex-col gap-6 @lg:gap-5">
			{#each ICON_WEIGHTS as { weight, use } (weight)}
				{#snippet glyph()}<Flag aria-hidden="true" class="size-4" {weight} />{/snippet}
				{@render rule(glyph, weight[0].toUpperCase() + weight.slice(1), use, weightParts[weight])}
			{/each}
		</ul>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader title="Meanings" count={ICON_MEANINGS.length} countLabel="meanings" />
		<ul class="grid gap-x-6 gap-y-4 @md:grid-cols-2 @2xl:grid-cols-3">
			{#each ICON_MEANINGS as row (row.glyph)}
				{@const Glyph = glyphs[row.glyph]}
				<li class="grid grid-cols-[1rem_minmax(0,1fr)] gap-x-3">
					<Glyph aria-hidden="true" class="mt-0.5 size-4" />
					<div>
						<div
							class="flex flex-wrap items-baseline justify-between gap-x-3 @md:flex-col @md:items-start"
						>
							<p class="text-sm font-medium">{row.meaning}</p>
							<code class="font-mono text-xs text-muted-foreground">{row.glyph}</code>
						</div>
						{#if "insteadOf" in row}
							<p class="mt-0.5 text-2xs text-pretty text-muted-foreground">
								Not {row.insteadOf.join(", ")}
							</p>
						{/if}
					</div>
				</li>
			{/each}
		</ul>
		<p class="mt-3 grid grid-cols-[1rem_minmax(0,1fr)] gap-x-3 text-sm text-muted-foreground">
			<Svg src={mark} class="mt-0.5 size-4 text-foreground" />
			<span>
				A product's own mark comes from its SVG file, through
				<code class="font-mono text-xs">Svg</code>.
			</span>
		</p>
	</section>
</div>
