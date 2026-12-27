<script lang="ts">
	import type { ComponentProps } from "svelte";
	import type { IconWeight } from "#src/lib/icon-types.js";
	import { cn } from "#src/lib/utils.js";
	import { Spinner as RawSpinner } from "#src/shadcn/spinner/index.js";

	let {
		class: className,
		weight,
		...restProps
	}: ComponentProps<typeof RawSpinner> & {
		/** The stroke's weight. Left out, it's regular, and bold at `size-3` (12px). */
		weight?: IconWeight;
	} = $props();

	// DESIGN.md rule 17: an icon at 12px is bold, because regular is under 1px thick there.
	const small = $derived(cn(className).split(" ").includes("size-3"));
	// Spread, since the raw spinner hands every prop on to the icon but only types an svg's own.
	const icon = $derived({ weight: weight ?? (small ? "bold" : undefined) });
</script>

<!-- Under reduced motion it breathes in place, since a ring held still reads as a broken icon.
     `!important` in a layer outranks the reduced-motion floor in tokens/base.css. -->
<RawSpinner class={["motion-reduce:animate-pulse!", className]} {...icon} {...restProps} />
