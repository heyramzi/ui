<script lang="ts" module>
	export type LabelVariant = "default" | "muted";

	/* `peer-disabled` misses a label above its field. This one fades when the next element is
	 * disabled, or holds only disabled fields. An app's opacity wins. */
	const FADE =
		"[:where(&:has(+_:disabled))]:opacity-50 [:where(&:has(+_*_:is(input,select,textarea):disabled):not(:has(+_*_:is(input,select,textarea):enabled)))]:opacity-50";

	/* Beside a checkbox, a radio or a switch, a finger gets 30px of label. The control has its own
	 * 44px, and more here would steal taps from the next row. */
	const TOUCH =
		"any-pointer-coarse:[:where(:is([role=checkbox],[role=radio],[role=switch])~&)]:-my-2 any-pointer-coarse:[:where(:is([role=checkbox],[role=radio],[role=switch])~&)]:py-2";

	/** What we add to shadcn's label. FieldLabel passes it too, because shadcn's draws the raw one. */
	export const labelChanges = (variant: LabelVariant) => [
		FADE,
		TOUCH,
		variant === "muted" && "text-xs text-muted-foreground",
	];
</script>

<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { Label as RawLabel } from "#src/shadcn/label/index.js";

	let {
		ref = $bindable(null),
		class: className,
		variant = "default",
		...restProps
	}: ComponentProps<typeof RawLabel> & {
		/** `muted` is small and grey, for a tight panel; `default` is the size of the field's text. */
		variant?: LabelVariant;
	} = $props();
</script>

<RawLabel bind:ref class={[labelChanges(variant), className]} {...restProps} />
