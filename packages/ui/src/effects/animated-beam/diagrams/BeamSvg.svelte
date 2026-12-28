<script lang="ts">
	// =========================
	// IMPORTS
	// =========================
	import { prefersReducedMotion } from "svelte/motion";
	import { cn } from "#src/lib/utils.js";
	import type { BeamPath } from "#src/effects/animated-beam/beam-path.js";
	import type { AnimatedBeamProps } from "#src/effects/animated-beam/types.js";

	// =========================
	// PROPS
	// =========================
	type Look =
		| "duration"
		| "delay"
		| "pathColor"
		| "pathWidth"
		| "pathOpacity"
		| "gradientStartColor"
		| "gradientStopColor";
	let {
		path,
		class: className,
		duration,
		delay,
		pathColor,
		pathWidth,
		pathOpacity,
		gradientStartColor,
		gradientStopColor,
	}: { path: BeamPath; class?: string } & Required<Pick<AnimatedBeamProps, Look>> = $props();

	// =========================
	// STATE
	// =========================
	const id = $props.id();
	let svgEl = $state<SVGSVGElement | null>(null);

	// =========================
	// EFFECTS
	// =========================
	// An SVG clock ticks and repaints off screen too, so stop it there.
	$effect(() => {
		if (!svgEl) return;
		const svg = svgEl;
		const observer = new IntersectionObserver(([entry]) =>
			entry.isIntersecting ? svg.unpauseAnimations() : svg.pauseAnimations(),
		);
		observer.observe(svg);
		return () => observer.disconnect();
	});
</script>

<!-- =========================== -->
<!-- MARKUP -->
<!-- =========================== -->
<svg
	bind:this={svgEl}
	aria-hidden="true"
	fill="none"
	width={path.width}
	height={path.height}
	viewBox="0 0 {path.width} {path.height}"
	class={cn("pointer-events-none absolute top-0 left-0 transform-gpu", className)}
	stroke-width={pathWidth}
	stroke-linecap="round"
>
	<path d={path.d} stroke={pathColor} stroke-opacity={pathOpacity} />
	{#if !prefersReducedMotion.current}
		<path d={path.d} stroke="url(#{id})" />
		<!-- The light runs along the line between the two nodes, so it keeps its length and its
		     pace whatever the size of the box and whichever way the line goes. -->
		<linearGradient
			{id}
			gradientUnits="userSpaceOnUse"
			x1={path.head[0]}
			y1={path.head[1]}
			x2={path.tail[0]}
			y2={path.tail[1]}
		>
			<animateTransform
				attributeName="gradientTransform"
				type="translate"
				values="0 0; {path.travel.join(' ')}; {path.travel.join(' ')}"
				keyTimes="0; 0.6; 1"
				calcMode="spline"
				keySplines="0.45 0 0.4 1; 0 0 1 1"
				dur="{duration}s"
				begin="{delay}s"
				repeatCount="indefinite"
			/>
			<stop stop-color={gradientStartColor} stop-opacity="0" />
			<stop stop-color={gradientStartColor} />
			<stop offset="32.5%" stop-color={gradientStopColor} />
			<stop offset="100%" stop-color={gradientStopColor} stop-opacity="0" />
		</linearGradient>
	{/if}
</svg>
