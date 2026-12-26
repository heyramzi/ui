<script lang="ts">
	import { cn } from "#src/lib/utils.js";
	import { CircleNotch as SpinnerIcon } from "phosphor-svelte";
	import type { IconWeight } from "#src/lib/icon-types.js";
	import type { SVGAttributes } from "svelte/elements";

	let {
		class: className,
		role = "status",
		// we add name, color, and stroke for compatibility with different icon libraries props
		name,
		color,
		stroke,
		weight,
		"aria-label": ariaLabel = "Loading",
		...restProps
	}: SVGAttributes<SVGSVGElement> & {
		/** The stroke's weight. Left out, it's regular, and bold at `size-3` (12px). */
		weight?: IconWeight;
	} = $props();

	// Under reduced motion it breathes in place, since a ring held still reads as a broken icon.
	// `!important` in a layer outranks the reduced-motion floor in tokens/base.css.
	const classes = $derived(cn("size-4 animate-spin motion-reduce:animate-pulse!", className));
	// DESIGN.md rule 17: an icon at 12px is bold, because regular is under 1px thick there.
	const small = $derived(classes.split(" ").includes("size-3"));
</script>

<SpinnerIcon
	{role}
	name={name === null ? undefined : name}
	color={color === null ? undefined : color}
	stroke={stroke === null ? undefined : stroke}
	weight={weight ?? (small ? "bold" : undefined)}
	aria-label={ariaLabel}
	class={classes}
	{...restProps}
/>
