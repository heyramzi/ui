<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { FieldLabel as Raw } from "#src/shadcn/field/index.js";
	import { FIELD_FADE } from "#src/ui/field/fade.js";
	import { markLabel } from "#src/ui/field/in-label.js";
	import { labelChanges, type LabelVariant } from "#src/ui/label/label.svelte";

	let {
		ref = $bindable(null),
		class: className,
		variant = "default",
		...restProps
	}: ComponentProps<typeof Raw> & { variant?: LabelVariant } = $props();

	markLabel();
</script>

<!-- `leading-snug` again, because the muted size resets shadcn's line height. Around a whole field
     the label is a card: a checked one takes the full accent edge, and the control keeps the
     focus ring. -->
<Raw
	bind:ref
	class={[
		labelChanges(variant),
		FIELD_FADE,
		"leading-snug",
		"drop:has-[>[data-slot=field]]:not-has-[:disabled,[data-disabled]]:hover:bg-muted/50 drop:has-[>[data-slot=field]]:has-[:focus-visible]:border-ring drop:has-[>[data-slot=field]]:has-[:focus-visible]:ring-ring/50 drop:has-[>[data-slot=field]]:has-[:focus-visible]:ring-3",
		"drop:dark:has-data-checked:border-primary/20 has-data-checked:border-primary *:data-[slot=field]:p-4",
		className,
	]}
	{...restProps}
/>
