<script lang="ts">
	// =========================
	// IMPORTS
	// =========================
	import "#src/charts/axis-pill.css";
	import { getChartContext } from "layerchart";
	import { prefersReducedMotion, Spring } from "svelte/motion";
	import { fade } from "svelte/transition";
	import { pillCenter } from "#src/charts/axis-pill.js";
	import { plotX } from "#src/charts/plot-x.js";

	// =========================
	// TYPES
	// =========================
	interface Props {
		/** Writes the hovered row's x value the way the axis does. */
		format: (x: unknown) => string;
	}

	// =========================
	// PROPS
	// =========================
	let { format }: Props = $props();

	// =========================
	// STATE
	// =========================
	const HEIGHT = 20;
	const PADDING = 8;
	const ctx = getChartContext();
	const at = new Spring(0, { stiffness: 0.2, damping: 0.85 });
	let group = $state<SVGGElement>();
	let text = $state<SVGTextElement>();
	let textWidth = $state(0);

	// =========================
	// DERIVED
	// =========================
	const row = $derived(ctx.tooltip.data);
	const x = $derived(row ? plotX(ctx, row) : null);
	const label = $derived(row ? format(ctx.x(row)) : "");
	const width = $derived(textWidth + PADDING * 2);
	const center = $derived(pillCenter(at.current, width, ctx.width));
	const duration = $derived(prefersReducedMotion.current ? 0 : 150);

	// =========================
	// EFFECTS
	// =========================
	// WHY instant on first hover: the pill opens where the pointer is, then slides.
	let wasOn = false;
	$effect(() => {
		if (x === null) {
			wasOn = false;
			return;
		}
		at.set(x, { instant: !wasOn || prefersReducedMotion.current });
		wasOn = true;
	});

	$effect(() => {
		if (label && text) textWidth = text.getComputedTextLength();
	});

	// A label half under the pill reads as another date, so the ones it lands on fade out.
	$effect(() => {
		// WHY from the numbers and not the pill's own box: with reduced motion the pill jumps, and its
		// box still stood at the old place, so the wrong label stayed hidden.
		const plot = (group?.parentNode as SVGGraphicsElement | null)?.getScreenCTM();
		if (!group || !plot || Number.isNaN(center)) return;
		const left = plot.e + (center - width / 2) * plot.a;
		const right = left + width * plot.a;
		const labels = group.ownerSVGElement?.querySelectorAll(".placement-bottom .lc-axis-tick-label");
		const covered = [...(labels ?? [])].filter((el) => {
			const box = el.getBoundingClientRect();
			return box.right > left && box.left < right;
		});
		for (const el of covered) el.toggleAttribute("data-under-pill", true);
		return () => covered.forEach((el) => el.removeAttribute("data-under-pill"));
	});
</script>

<!-- =========================== -->
<!-- AXIS PILL -->
<!-- =========================== -->
{#if label}
	<g
		bind:this={group}
		class="hr-axis-pill"
		aria-hidden="true"
		transform="translate({center} {ctx.height + 1})"
		transition:fade={{ duration }}
	>
		<rect x={-width / 2} {width} height={HEIGHT} rx={HEIGHT / 2} />
		<text bind:this={text} y={HEIGHT / 2} text-anchor="middle" dominant-baseline="central">
			{label}
		</text>
	</g>
{/if}
