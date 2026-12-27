<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { AlertDialogCancel as RawCancel } from "#src/shadcn/alert-dialog/index.js";
	import { buttonChanges } from "#src/ui/button/button-variants.js";

	let {
		ref = $bindable(null),
		class: className,
		// Inside a form, a bare button submits it: Locameublé's Annuler archived the bien (TSK-2744).
		type = "button",
		...restProps
	}: Omit<ComponentProps<typeof RawCancel>, "variant" | "size"> = $props();
</script>

<RawCancel
	bind:ref
	{type}
	class={[buttonChanges({ variant: "outline" }), className]}
	{...restProps}
/>
