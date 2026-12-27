<script lang="ts" module>
	export type LabelVariant = "default" | "muted";

	/* `peer-disabled` misses a label above its field. This one fades when the next element is
	 * disabled, or holds only disabled fields. An app's opacity wins. */
	const FADE =
		"[:where(&:has(+_:disabled))]:opacity-50 [:where(&:has(+_*_:is(input,select,textarea):disabled):not(:has(+_*_:is(input,select,textarea):enabled)))]:opacity-50";

	/** What we add to shadcn's label. FieldLabel passes it too, because shadcn's draws the raw one. */
	export const labelChanges = (variant: LabelVariant) => [
		FADE,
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
