<script lang="ts" generics="T extends string">
	// =========================
	// IMPORTS
	// =========================
	import { ToggleGroup } from "bits-ui";
	import { cn } from "#src/lib/utils.js";
	import Segment from "#src/components/segmented/segment.svelte";
	import type { TabDef } from "#src/components/segmented/animated-tabs.svelte";
	import SegmentedTrack from "#src/components/segmented/segmented-track.svelte";
	import SegmentedOverflow from "#src/components/segmented/segmented-overflow.svelte";
	import {
		SEGMENT_MAX,
		resolveSegmentMax,
		splitSegments,
	} from "#src/components/segmented/collapse.js";
	import {
		segmentedTriggerClass,
		type SegmentedVariant,
	} from "#src/components/segmented/segmented.js";
	import { Avatar } from "#src/ui/avatar/index.js";
	import { CaretDown } from "phosphor-svelte";
	import { Picker } from "#src/components/picker/index.js";
	import { toolbarTriggerClass } from "#src/components/toolbar/toolbar-trigger.js";
	import { getToolbarDensity } from "#src/components/toolbar/toolbar-density.js";

	// =========================
	// TYPES
	// =========================
	interface Props {
		// WHY: picks which rows are listed, with no panel of its own. That's a
		// segmented control, not a tab set.

		// WHY not `AnimatedTabs`: a strip with no tabpanel is a bits-ui single toggle group,
		// one Tab stop whose segments report checked. "Tab 1 of 4" sends a screen reader
		// looking for a panel.

		// WHY `TabDef`: an option and a tab were the same five fields written twice.
		options: readonly TabDef<T>[];
		value: T;
		// For a caller whose value is derived and can't be bound. Same contract as
		// `AnimatedTabs`, so the two are picked by ARIA alone.
		onValueChange?: (value: T) => void;
		// Count per option, keyed by value. Merged over `options[].count`, because
		// the counts usually arrive from the data while the labels are a constant.
		counts?: Partial<Record<T, number>>;
		ariaLabel: string;
		/** Fill the row rather than sit at its natural width. On for the list-page
		 *  filter strip, off for a segment sitting in a toolbar beside others. */
		block?: boolean;
		/** Objects the row may draw before its tail becomes a menu. See `collapse.ts`.
		 *  `"none"` never folds. */
		max?: number | "none";
		/** What the menu segment says. Translate at the call site. */
		moreLabel?: string;
		/** An option with an `image` or `icon` draws the mark alone; its label moves to
		 *  `aria-label` and the title. For a cramped toolbar of well-known brand marks. */
		iconOnly?: boolean;
		/** `pill`, or `underline` for a second strip beside a pill one. */
		variant?: SegmentedVariant;
		class?: string;
	}

	// =========================
	// PROPS
	// =========================
	let {
		options,
		value = $bindable(),
		onValueChange,
		counts,
		ariaLabel,
		block = true,
		max = SEGMENT_MAX,
		moreLabel,
		iconOnly = false,
		variant = "pill",
		class: className,
	}: Props = $props();

	// =========================
	// DERIVED
	// =========================

	// Counts arrive from data, labels are constant. Merged once here, so the pill
	// and the overflow hint say the same thing.
	let merged = $derived(
		options.map((option) => {
			const count = counts?.[option.value] ?? option.count;
			return count === option.count ? option : { ...option, count };
		}),
	);
	let split = $derived(
		splitSegments(
			merged,
			resolveSegmentMax(max),
			merged.findIndex((option) => option.value === value),
		),
	);

	// Inside a list-page toolbar that ran out of room, the strip folds into one
	// dropdown that names the current option. See `ListPageShell`.
	const density = getToolbarDensity();
	let folded = $derived(density?.compact === true);
	let current = $derived(merged.find((option) => option.value === value) ?? merged[0]);
	// The trigger draws the count after the label, and a name missing visible text fails axe.
	let triggerLabel = $derived(
		current && `${ariaLabel}: ${current.label}${current.count != null ? ` ${current.count}` : ""}`,
	);
	let pickerOptions = $derived(
		merged.map((option) => ({
			value: option.value,
			label: option.label,
			hint: option.count != null ? String(option.count) : undefined,
			icon: option.icon,
		})),
	);

	function pick(next: T) {
		value = next;
		onValueChange?.(next);
	}

	// bits-ui hands back a plain string, and "" when the picked segment is pressed again.
	function pickByValue(next: string) {
		const option = merged.find((o) => o.value === next);
		if (option) pick(option.value);
	}
</script>

<!-- =========================== -->
<!-- MARKUP -->
<!-- =========================== -->
<!-- WHY scroll, not wrap: it's one object. Past `max` the tail collapses into
     a menu first, so scrolling is the last resort. -->
{#if folded && current}
	<Picker
		options={pickerOptions}
		{value}
		onSelect={pick}
		triggerClass={toolbarTriggerClass({ className: "group/segment text-foreground" })}
		{triggerLabel}
		align="end"
	>
		{#snippet trigger()}
			<Segment label={current.label} count={current.count} icon={current.icon} active />
			<CaretDown
				aria-hidden="true"
				class="size-3.5 shrink-0 opacity-60 transition-transform duration-quick ease-smooth-out group-data-[state=open]/segment:rotate-180"
			/>
		{/snippet}
	</Picker>
{:else}
	<!-- WHY a function binding: a filter always has one option on, so the setter drops the ""
	     and the getter keeps showing `value`. -->
	<ToggleGroup.Root
		type="single"
		bind:value={() => value, pickByValue}
		class={cn("no-scrollbar flex max-w-full min-w-0 overflow-x-auto", className)}
		aria-label={ariaLabel}
	>
		<SegmentedTrack fill={block} {variant}>
			{#each split.visible as option (option.value)}
				{const active = $derived(value === option.value)}
				{const markOnly = $derived(iconOnly && Boolean(option.image || option.icon))}
				<ToggleGroup.Item
					value={option.value}
					class={segmentedTriggerClass({ fill: block, active, variant })}
					aria-label={markOnly ? option.label : undefined}
					title={markOnly ? option.label : undefined}
				>
					<!-- WHY the mark is drawn here, not by `Segment`: `Segment` always
				     writes the label, and a count or dot beside a bare mark reads as noise. -->
					{#if markOnly && option.image}
						<Avatar
							src={option.image}
							name={option.label}
							shape="square"
							size="2xs"
							class={cn(
								"opacity-75 transition-opacity duration-[var(--duration-fast)] ease-[var(--ease-smooth-out)] group-hover/segment:opacity-100",
								active && "opacity-100",
							)}
						/>
					{:else if markOnly && option.icon}
						<option.icon aria-hidden="true" size={16} class="shrink-0" />
					{:else}
						<Segment
							label={option.label}
							count={option.count}
							icon={option.icon}
							image={option.image}
							done={option.done}
							badge={option.badge}
							{active}
						/>
					{/if}
				</ToggleGroup.Item>
			{/each}
			{#snippet after()}
				{#if split.hidden.length > 0}
					<SegmentedOverflow items={split.hidden} onSelect={pick} label={moreLabel} fill={block} />
				{/if}
			{/snippet}
		</SegmentedTrack>
	</ToggleGroup.Root>
{/if}
