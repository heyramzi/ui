<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { FieldTitle as Raw } from "#src/shadcn/field/index.js";
	import { FIELD_FADE } from "#src/ui/field/fade.js";

	let {
		ref = $bindable(null),
		class: className,
		...restProps
	}: ComponentProps<typeof Raw> = $props();
</script>

<Raw bind:ref class={["leading-snug", FIELD_FADE, className]} {...restProps} />
