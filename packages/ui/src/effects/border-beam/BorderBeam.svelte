<script lang="ts" module>
	import type { ResolvedTheme } from "#src/effects/border-beam/presets.js";
	import type { BorderBeamProps } from "#src/effects/border-beam/types.js";
</script>

<script lang="ts">
	import { fromAction } from "svelte/attachments";
	// IMPORTS
	import { onMount } from "svelte";
	import { generateCss } from "#src/effects/border-beam/css.js";
	import { sizePresets, sizeThemePresets } from "#src/effects/border-beam/presets.js";
	import { registerBorderBeamProperties } from "#src/effects/border-beam/register-properties.js";

	// PROPS
	let {
		children,
		size = "md",
		colorVariant = "colorful",
		theme = "auto",
		staticColors = false,
		duration,
		active = true,
		borderRadius,
		brightness = 1.3,
		strength = 1,
		colors,
		bloom = true,
		class: className,
		onanimationend: userAnimationEnd,
		style: userStyle,
		...rest
	}: BorderBeamProps = $props();

	// STATE
	const uid = `bb-${Math.random().toString(36).slice(2, 10)}`;
	let container = $state<HTMLElement | null>(null);
	let pageTheme = $state<ResolvedTheme>("light");
	let isActive = $state(false);
	let isFading = $state(false);
	let detectedRadius = $state<number | null>(null);
	let isOffscreen = $state(false);
	let isDocHidden = $state(false);

	// DERIVED
	const resolvedTheme = $derived(theme === "auto" ? pageTheme : theme);
	const sizeConfig = $derived(sizePresets[size]);
	const themeColorsForSize = $derived(sizeThemePresets[size][resolvedTheme]);
	const effectiveRadius = $derived(borderRadius ?? detectedRadius ?? sizeConfig.borderRadius);
	const effectiveDuration = $derived(duration ?? (size === "line" ? 2.4 : 1.96));
	const resolvedStatic = $derived(colorVariant === "mono" ? true : staticColors);

	const css = $derived(
		generateCss({
			id: uid,
			borderRadius: effectiveRadius,
			borderWidth: sizeConfig.borderWidth,
			duration: effectiveDuration,
			strokeOpacity: themeColorsForSize.strokeOpacity,
			innerOpacity: themeColorsForSize.innerOpacity,
			bloomOpacity: themeColorsForSize.bloomOpacity,
			innerShadow: themeColorsForSize.innerShadow,
			size,
			colorVariant,
			staticColors: resolvedStatic,
			brightness,
			saturation: themeColorsForSize.saturation,
			hueRange: size === "line" ? 13 : 30,
			theme: resolvedTheme,
			colors,
			bloom,
		}),
	);

	// WHY: paused state combines viewport visibility and document visibility.
	// Either being false freezes the beam via `animation-play-state: paused`.
	const paused = $derived(isOffscreen || isDocHidden);

	const clampedStrength = $derived(Math.max(0, Math.min(1, strength)));

	// EFFECTS
	onMount(() => {
		// WHY: shadow-DOM consumers (chrome extensions, embedded widgets) hit a Chromium edge case where @property at-rules emitted in an injected stylesheet do not register reliably for the shadow scope.

		// Without the registration, the angle property is treated as a string, the keyframe can't interpolate, and the beam appears frozen with one repaint per iteration.

		// CSS.registerProperty is global and document-scoped so it always succeeds, and duplicate registrations are silently ignored.
		registerBorderBeamProperties(uid, size);
	});

	// The kit is light until a `.dark` class says otherwise, so read that and never the system.
	$effect(() => {
		if (theme !== "auto" || !container) return;
		const host = container;
		const root = document.documentElement;
		const read = () => {
			pageTheme = root.classList.contains("dark") || host.closest(".dark") ? "dark" : "light";
		};
		read();
		const observer = new MutationObserver(read);
		observer.observe(root, { attributeFilter: ["class"] });
		return () => observer.disconnect();
	});

	$effect(() => {
		if (borderRadius != null || !container) return;
		const detect = () => {
			const first = container?.firstElementChild as HTMLElement | null;
			if (!first) return;
			const cs = getComputedStyle(first);
			const r = parseFloat(cs.borderTopLeftRadius);
			if (!isNaN(r) && r > 0) detectedRadius = r;
		};
		detect();
		const observer = new MutationObserver(detect);
		observer.observe(container, { childList: true });
		return () => observer.disconnect();
	});

	$effect(() => {
		if (active && !isActive && !isFading) {
			isActive = true;
		} else if (!active && isActive && !isFading) {
			isFading = true;
		}
	});

	// WHY: pause beam animation while the host is offscreen or the tab is hidden.

	// CSS animations keep ticking on backgrounded tabs in some browsers, and an offscreen beam burns rasterization budget for nothing.
	$effect(() => {
		if (!container) return;

		const observer = new IntersectionObserver(
			(entries) => {
				const entry = entries[0];
				if (entry) isOffscreen = !entry.isIntersecting;
			},
			{ rootMargin: "64px" },
		);
		observer.observe(container);

		const onVisChange = () => {
			isDocHidden = document.hidden;
		};
		isDocHidden = document.hidden;
		document.addEventListener("visibilitychange", onVisChange);

		return () => {
			observer.disconnect();
			document.removeEventListener("visibilitychange", onVisChange);
		};
	});

	// FUNCTIONS
	function handleAnimationEnd(e: AnimationEvent) {
		// A child's own fade ends here too, so match this beam's keyframe by its id.
		if (e.animationName === `beam-fade-out-${uid}`) {
			isActive = false;
			isFading = false;
		}
		userAnimationEnd?.(e as AnimationEvent & { currentTarget: EventTarget & HTMLDivElement });
	}

	// WHY: imperative CSS injection via Svelte action. The rolldown-based

	// vite-plugin-svelte preprocessor does naive substring matching for the stylesheet markup, so an inline @html template literal containing the markup tag would trip postcss on the interpolated text.

	// The action route attaches a real stylesheet node next to the host, bypassing the HTML parser entirely.
	function injectStyle(node: Element, value: string) {
		const styleEl = node.ownerDocument.createElement("style");
		styleEl.textContent = value;
		node.parentNode?.insertBefore(styleEl, node);
		// WHY: $derived recomputes on any prop change, but the CSS string is
		// often identical across reruns. Skip the DOM write so the browser
		// doesn't re-parse the stylesheet for no reason.
		let last = value;
		return {
			update(next: string) {
				if (next === last) return;
				last = next;
				styleEl.textContent = next;
			},
			destroy() {
				styleEl.remove();
			},
		};
	}
</script>

<!-- MARKUP -->
<div
	bind:this={container}
	{...rest}
	data-beam={uid}
	data-active={isActive && !isFading ? "" : undefined}
	data-fading={isFading ? "" : undefined}
	data-paused={paused ? "" : undefined}
	class={className}
	style="--beam-strength: {clampedStrength};{userStyle ?? ''}"
	onanimationend={handleAnimationEnd}
	{@attach fromAction(injectStyle, () => css)}
>
	{@render children()}
	{#if bloom}
		<div data-beam-bloom aria-hidden="true"></div>
	{/if}
</div>
