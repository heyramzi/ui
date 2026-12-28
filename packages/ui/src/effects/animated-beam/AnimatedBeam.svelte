<script lang="ts" module>
	import type { AnimatedBeamProps } from "#src/effects/animated-beam/types.js";
</script>

<script lang="ts">
	// =========================
	// IMPORTS
	// =========================
	import { beamPath, type BeamPath } from "#src/effects/animated-beam/beam-path.js";
	import BeamSvg from "#src/effects/animated-beam/diagrams/BeamSvg.svelte";

	// =========================
	// PROPS
	// =========================
	let {
		class: className,
		containerRef,
		fromRef,
		toRef,
		fromAnchor = "center",
		toAnchor = "center",
		duration = 4,
		delay = 0,
		pathColor = "gray",
		pathWidth = 2,
		pathOpacity = 0.2,
		gradientStartColor = "#ffaa40",
		gradientStopColor = "#414fd2",
	}: AnimatedBeamProps = $props();

	// =========================
	// STATE
	// =========================
	let path = $state.raw<BeamPath | null>(null);

	// =========================
	// EFFECTS
	// =========================
	$effect(() => {
		if (!containerRef || !fromRef || !toRef) return;
		const [container, from, to] = [containerRef, fromRef, toRef];
		const measure = () => (path = beamPath(container, from, to, fromAnchor, toAnchor));
		measure();
		let raf = 0;
		const observer = new ResizeObserver(() => {
			cancelAnimationFrame(raf);
			raf = requestAnimationFrame(measure);
		});
		observer.observe(container);
		return () => {
			cancelAnimationFrame(raf);
			observer.disconnect();
		};
	});
</script>

<!-- =========================== -->
<!-- MARKUP -->
<!-- =========================== -->
{#if path}
	<BeamSvg
		{path}
		class={className}
		{duration}
		{delay}
		{pathColor}
		{pathWidth}
		{pathOpacity}
		{gradientStartColor}
		{gradientStopColor}
	/>
{/if}
