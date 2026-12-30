<script lang="ts">
	// =========================
	// IMPORTS
	// =========================
	import "#src/charts/chart-tokens.css";
	import "#src/charts/legend.css";
	import type { Snippet } from "svelte";
	import { cn } from "#src/lib/utils.js";

	// =========================
	// TYPES
	// =========================
	type LegendItem = {
		label: string;
		/** Left out, the row is the marker and its label. */
		value?: number;
		/** Required when `showProgress` or `showPercentage` is set. */
		maxValue?: number;
		color: string;
	};

	interface Props {
		items: LegendItem[];
		title?: string;
		/** Stacked rows vs inline wrap. */
		layout?: "vertical" | "horizontal";
		/** Render a progress bar under each row (needs maxValue). */
		showProgress?: boolean;
		/** Show the value beside each label. */
		showValue?: boolean;
		/** Append a percentage (needs maxValue). */
		showPercentage?: boolean;
		/** Drawn before item `i`'s label, like a logo. The label names it, so it's hidden from screen readers. */
		icon?: Snippet<[i: number]>;
		formatValue?: (v: number) => string;
		formatPercentage?: (p: number) => string;
		/** Hovered index, bindable for chart hover-sync. */
		hoveredIndex?: number | null;
		onHoveredIndexChange?: (index: number | null) => void;
		class?: string;
	}

	// =========================
	// PROPS
	// =========================
	let {
		items,
		title,
		layout = "vertical",
		showProgress = false,
		showValue = true,
		showPercentage = false,
		icon,
		formatValue = (v) => v.toLocaleString(),
		formatPercentage = (p) => `${p.toFixed(0)}%`,
		hoveredIndex = $bindable(null),
		onHoveredIndexChange,
		class: className,
	}: Props = $props();

	// =========================
	// FUNCTIONS
	// =========================
	function pct(item: LegendItem): number {
		if (!item.maxValue || item.maxValue <= 0) return 0;
		return Math.max(0, Math.min(100, ((item.value ?? 0) / item.maxValue) * 100));
	}

	function setHover(index: number | null) {
		hoveredIndex = index;
		onHoveredIndexChange?.(index);
	}
</script>

<!-- =========================== -->
<!-- MARKUP -->
<!-- =========================== -->
<div class={[cn("hr-legend", className), { horizontal: layout === "horizontal" }]}>
	{#if title}
		<p class="hr-legend-title">{title}</p>
	{/if}
	<ul class="hr-legend-items">
		{#each items as item, i (item.label + i)}
			{const dimmed = $derived(hoveredIndex !== null && hoveredIndex !== i)}
			<!-- A row, not a button: hover only highlights its series, so a Tab stop here did nothing. -->
			<li
				class={["hr-legend-item", { dimmed }]}
				onmouseenter={() => setHover(i)}
				onmouseleave={() => setHover(null)}
			>
				<span class="hr-legend-marker" style:background={item.color}></span>
				<span class="hr-legend-label">
					{#if icon}
						<span class="hr-legend-icon" aria-hidden="true">
							{@render icon(i)}
						</span>
					{/if}{item.label}
				</span>
				{#if showValue && item.value !== undefined}
					<span class="hr-legend-value">
						{formatValue(item.value)}{#if showPercentage && item.maxValue}
							<span class="hr-legend-pct">
								{formatPercentage(pct(item))}
							</span>
						{/if}
					</span>
				{/if}
				{#if showProgress && item.maxValue}
					<span class="hr-legend-track">
						<span
							class="hr-legend-bar"
							style:--hr-bar-scale={pct(item) / 100}
							style:background={item.color}
							style:animation-delay="{160 + i * 120}ms"
						></span>
					</span>
				{/if}
			</li>
		{/each}
	</ul>
</div>
