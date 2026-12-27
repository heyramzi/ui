<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { AlertDialogAction as RawAction } from "#src/shadcn/alert-dialog/index.js";
	import { buttonChanges } from "#src/ui/button/button-variants.js";

	let {
		ref = $bindable(null),
		class: className,
		...restProps
	}: Omit<ComponentProps<typeof RawAction>, "variant" | "size"> = $props();
</script>

<RawAction bind:ref class={[buttonChanges(), className]} {...restProps} />
