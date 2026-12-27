<script lang="ts" module>
	/** A column, where shadcn's grid leaves room for a picture nothing of ours shows. */
	const COLUMN =
		"drop:grid drop:grid-rows-[auto_1fr] drop:place-items-center drop:sm:group-data-[size=default]/alert-dialog-content:place-items-start drop:sm:group-data-[size=default]/alert-dialog-content:text-left flex flex-col sm:text-start";
</script>

<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { AlertDialogHeader as RawHeader } from "#src/shadcn/alert-dialog/index.js";

	let {
		ref = $bindable(null),
		class: className,
		...restProps
	}: ComponentProps<typeof RawHeader> = $props();
</script>

<RawHeader bind:ref class={[COLUMN, className]} {...restProps} />
