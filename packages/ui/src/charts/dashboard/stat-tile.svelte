<script lang="ts" module>
	/**
	 * Which way a metric has to move to be good news. `neutral` fits a figure like
	 * spend, which isn't a win or a loss until the return sits beside it.
	 */
	export type StatDirection = "up-good" | "down-good" | "neutral";

	/** A point with the name its tooltip shows, such as "Mar". */
	export type StatPoint = { label: string; value: number };
</script>

<script lang="ts">
	// =========================
	// IMPORTS
	// =========================
	import NumberChart from "#src/charts/number-chart.svelte";
	import Sparkline from "#src/charts/sparkline.svelte";
	import type { Snippet } from "svelte";
	import { cn } from "#src/lib/utils.js";
	import type { PhosphorIcon } from "#src/lib/icon-types.js";

	// =========================
	// TYPES
	// =========================
	interface Props {
		label: string;
		/** A string prints as it is. A number counts up, written by `format`. */
		value: string | number;
		/** Writes a numeric `value` and the figures in the chart's tooltip. */
		format?: (value: number) => string;
		/**
		 * Percent change against the previous period. `null` means nothing to
		 * compare yet and draws a dash. Omit it when the figure has no period at all.
		 */
		deltaPct?: number | null;
		direction?: StatDirection;
		/** The one figure the screen was opened to read. Set it on exactly one tile. */
		lead?: boolean;
		/** A quiet line under the value: what it was measured over, or why it is a dash. */
		hint?: string;
		/**
		 * 0 to 1, drawn as a track under the value: share of a total or progress to
		 * a target. Omit it for a cash balance.
		 */
		share?: number;
		/** What `share` is measured against, e.g. "of revenue". Only with `share`. */
		shareLabel?: string;
		/** Track colour. The first series token unless a tile means something else. */
		color?: string;
		/**
		 * The number's history, oldest first, bled along the card's bottom. Plain
		 * numbers draw a shape; points with a label answer the pointer too.
		 */
		series?: number[] | StatPoint[];
		/** `bar` for a total per period. */
		seriesVariant?: "area" | "bar";
		/** The chart's height in pixels. */
		seriesHeight?: number;
		/** Leading mark before the label. */
		icon?: PhosphorIcon;
		/**
		 * Makes the tile a link, like a balance that opens the bank. It lives here so
		 * a linked figure isn't drawn as a second, different card style.
		 */
		href?: string;
		/** What the link opens, shown on hover. Only with `href`. */
		hrefLabel?: string;
		/**
		 * `_blank` for a figure that leaves the app (a bank, a provider console),
		 * `_self` for one that is another page of this app. Only with `href`.
		 */
		target?: "_self" | "_blank";
		/**
		 * A chip at the end of the label row: the limit the figure is judged against,
		 * the state it is in. Wins over `hrefLabel`, which is only a hover hint.
		 */
		badge?: Snippet;
		/** A loss or an overrun: the figure turns the destructive colour. */
		negative?: boolean;
		class?: string;
	}

	// =========================
	// PROPS
	// =========================
	let {
		label,
		value,
		format,
		deltaPct,
		direction = "neutral",
		lead = false,
		hint,
		share,
		shareLabel,
		color,
		series,
		seriesVariant = "area",
		seriesHeight = 48,
		icon: Icon,
		href,
		hrefLabel,
		target = "_blank",
		badge,
		negative = false,
		class: className,
	}: Props = $props();

	// =========================
	// DERIVED
	// =========================
	// `Sparkline` plots rows, and a card carries a bare series. Two points is a
	// line, not a shape, so it is not drawn.
	let points = $derived(
		series?.map((point, index) =>
			typeof point === "number"
				? { x: String(index), y: point }
				: { x: point.label, y: point.value },
		) ?? [],
	);
	let hasSeries = $derived(points.length > 2);
	// How many characters the figure takes, so a long one can shrink to its card.
	let chars = $derived(
		(typeof value === "number" && format ? format(value) : String(value)).length,
	);
	// WHY not on a link: the chart takes focus to step through its points, and a link can't hold another stop.
	let readable = $derived(typeof series?.[0] === "object" && !href);
</script>

<!-- =========================== -->
<!-- MARKUP -->
<!-- =========================== -->
<!-- The figure is `NumberChart` from the chart library, because this tile and
     the numbers on the panels beside it are the same object and drawn twice
     they drift. -->
<svelte:element
	this={href ? "a" : "div"}
	{href}
	target={href ? target : undefined}
	rel={href && target === "_blank" ? "noopener noreferrer" : undefined}
	data-series={hasSeries ? "" : undefined}
	style:--stat-chars={chars}
	style:--stat-chart={hasSeries ? `${seriesHeight}px` : undefined}
	class={cn(
		"hr-stat-tile group/tile relative block rounded-xl",
		href && "t-press focus-visible:shadow-(--ring-focus) focus-visible:outline-hidden",
		className,
	)}
>
	{#snippet tileIcon()}
		{#if Icon}<Icon aria-hidden="true" size={14} class="shrink-0" />{/if}
	{/snippet}

	<NumberChart
		{label}
		{value}
		{format}
		delta={deltaPct}
		{direction}
		{share}
		{shareLabel}
		{color}
		icon={Icon ? tileIcon : undefined}
		size={lead ? "lg" : "md"}
		caption={hint}
		class={cn(
			"h-full",
			// Words are never clipped: a long label or hint takes a second line, and a chip that
			// doesn't fit drops under the label.
			"[&_.hr-number-label]:flex-wrap [&_.hr-number-label-text]:shrink-0 [&_.hr-number-label-text]:whitespace-normal",
			Icon
				? "[&_.hr-number-label-text]:max-w-[calc(100%-1.25rem)]"
				: "[&_.hr-number-label-text]:max-w-full",
			"[&_.hr-number-caption]:whitespace-normal",
			deltaPct === undefined && "[&_.hr-number-delta]:hidden!",
		)}
		{negative}
		trailing={badge ?? (href && hrefLabel ? linkHint : undefined)}
	/>

	<!-- The shape behind the number, bled to the card's bottom corners. The
	     scoped rule below reserves the room so it never sits on the caption. -->
	{#if hasSeries}
		<div
			class={cn(
				"absolute inset-x-px bottom-px h-(--stat-chart) overflow-hidden rounded-b-[calc(var(--radius-xl)-1px)]",
				!readable && "pointer-events-none",
			)}
			aria-hidden={readable ? undefined : "true"}
		>
			<Sparkline
				data={points}
				xKey="x"
				yKey="y"
				variant={seriesVariant}
				color={color ?? "var(--chart-series-1)"}
				height={seriesHeight}
				bare={!readable}
				bleed
				{label}
				yLabel={label}
				formatValue={format}
			/>
		</div>
	{/if}
</svelte:element>

{#snippet linkHint()}
	<!-- Gone from a phone's half-width card, where it took a line of its own while hidden. -->
	<span
		class="opacity-0 transition-opacity duration-quick ease-smooth-out group-hover/tile:opacity-100 group-focus-visible/tile:opacity-100 any-pointer-coarse:opacity-100 @max-[12rem]:hidden"
	>
		{hrefLabel}
	</span>
{/snippet}

<!-- =========================== -->
<!-- STYLE -->
<!-- =========================== -->
<style>
	@layer theme, base, components, utilities;

	@layer components {
		/* WHY scoped here: `NumberChart` has no
		   series, so the sparkline's bottom room is added on the tile that draws it. */
		.hr-stat-tile[data-series] :global(.hr-number-chart) {
			padding-bottom: calc(var(--stat-chart) + 1.25rem);
		}

		/* The card's own edge sat on the focus ring and hid its dark line. */
		.hr-stat-tile:focus-visible :global(.hr-number-chart) {
			box-shadow: none;
		}

		/* A long figure shrinks to its card, whose width `StatBand` measures. A figure
		   runs about 0.52em a character, and 2.5rem is the card's padding. */
		.hr-stat-tile :global(.hr-number-chart .hr-number-value) {
			--stat-fit: calc((100cqi - 2.5rem) / (var(--stat-chars) * 0.54));
			overflow-wrap: anywhere;
		}

		.hr-stat-tile :global(.hr-number-chart[data-size="md"] .hr-number-value) {
			font-size: clamp(0.75rem, var(--stat-fit), 1.25rem);
		}

		.hr-stat-tile :global(.hr-number-chart[data-size="lg"] .hr-number-value) {
			font-size: clamp(0.75rem, var(--stat-fit), 1.5rem);
		}
	}
</style>
