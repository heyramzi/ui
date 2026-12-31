<script lang="ts" generics="S extends string = string">
	// =========================
	// IMPORTS
	// =========================
	import { untrack, type ComponentProps, type Snippet } from "svelte";
	import EmptyState from "#src/components/list-page/empty-state.svelte";
	import RailBody from "#src/components/list-page/rail-body.svelte";
	import RailHead from "#src/components/list-page/rail-head.svelte";
	import type { TabDef } from "#src/components/segmented/animated-tabs.svelte";
	import SegmentedFilter from "#src/components/segmented/segmented-filter.svelte";
	import ToolbarSearch from "#src/components/toolbar/toolbar-search.svelte";
	import { focusAfterRender } from "#src/lib/focus.js";

	// =========================
	// TYPES
	// =========================
	type BaseProps = {
		/** Names the list, at the top of the rail. */
		label?: string;
		/** A quiet control or a badge beside the label. */
		action?: Snippet;
		/** Drawn above the search, like a composer the action opens. */
		head?: Snippet;
		/** Bind it to show the search. Leave it out for a list with nothing to search. */
		search?: string;
		/** The search field's placeholder, and its accessible name. */
		searchPlaceholder?: string;
		/** Any other filter (a select, a second strip), under the stage filter. */
		filters?: Snippet;
		/** Shown in place of the rows. Pass it only when the list came back empty. */
		empty?: ComponentProps<typeof EmptyState> | null;
		/** The rows, as `RailRow`s. */
		children?: Snippet;
	};

	type StageProps = {
		/** The stage that's on. Bind it, through a function binding when it's derived. */
		stage: S;
		/** Pass it to show the stage filter, with `stage` and `stageAriaLabel`. */
		stages: readonly TabDef<S>[];
		/** Names the stage filter for a screen reader. */
		stageAriaLabel: string;
		/** Rows per stage, beside each label. */
		counts?: Partial<Record<S, number>>;
		/** Segments drawn before the rest fold into a menu. */
		max?: number | "none";
		/** What that menu's segment says. */
		moreLabel?: string;
	};

	type NoStageProps = {
		stage?: undefined;
		stages?: undefined;
		stageAriaLabel?: undefined;
		counts?: undefined;
		max?: undefined;
		moreLabel?: undefined;
	};

	type Props = BaseProps & (NoStageProps | StageProps);

	// =========================
	// PROPS
	// =========================
	let {
		label,
		action,
		head,
		search = $bindable(),
		searchPlaceholder,
		stage = $bindable(),
		stages,
		stageAriaLabel,
		counts,
		max,
		moreLabel,
		filters,
		empty,
		children,
	}: Props = $props();

	// =========================
	// STATE
	// =========================
	let searchEl = $state<HTMLElement>();
	let emptyEl = $state<HTMLElement>();

	// =========================
	// EFFECTS
	// =========================
	// "Clear the search" leaves with the message it sits in, so focus goes to the search, or to
	// the first row of a rail with none.
	$effect.pre(() => {
		if (empty) return;
		const message = untrack(() => emptyEl);
		if (!message?.contains(document.activeElement)) return;
		const field = untrack(() => searchEl)?.querySelector("input");
		void focusAfterRender(message.parentElement, field, "a, button");
	});
</script>

<!-- =========================== -->
<!-- MARKUP -->
<!-- =========================== -->
<!-- `MasterDetail`'s rail, in one order no caller can change. The search that filters this list
     sits here, under its label, never in the page toolbar (DESIGN.md, Page header and toolbar). -->
<RailHead {label} {action}>
	{@render head?.()}
	{#if search !== undefined}
		<div bind:this={searchEl}>
			<ToolbarSearch
				bind:value={search}
				placeholder={searchPlaceholder}
				label={searchPlaceholder}
			/>
		</div>
	{/if}
	{#if stages && stage !== undefined}
		<SegmentedFilter
			bind:value={stage}
			options={stages}
			{counts}
			{max}
			{moreLabel}
			ariaLabel={stageAriaLabel ?? ""}
		/>
	{/if}
	{@render filters?.()}
</RailHead>

<RailBody>
	<!-- Always here, so a screen reader hears the message when a search finds nothing. -->
	<div bind:this={emptyEl} class="contents" aria-live="polite">
		{#if empty}
			<EmptyState size="sm" class="h-full" {...empty} />
		{/if}
	</div>
	{#if !empty}
		{@render children?.()}
	{/if}
</RailBody>
