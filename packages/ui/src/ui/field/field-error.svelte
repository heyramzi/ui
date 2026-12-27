<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { FieldError as Raw } from "#src/shadcn/field/index.js";
	import "#src/animations/input-shake.css";

	let {
		ref = $bindable(null),
		class: className,
		...restProps
	}: ComponentProps<typeof Raw> = $props();
</script>

<Raw bind:ref class={["t-error-msg text-destructive-ink", className]} {...restProps} />
