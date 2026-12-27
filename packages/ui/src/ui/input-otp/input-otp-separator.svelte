<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { InputOTPSeparator as RawSeparator } from "#src/shadcn/input-otp/index.js";

	let {
		ref = $bindable(null),
		class: className,
		...restProps
	}: ComponentProps<typeof RawSeparator> = $props();
</script>

<!-- Hidden like the cells: a screen reader reads the one real field. -->
<RawSeparator
	bind:ref
	aria-hidden="true"
	class={["text-muted-foreground", className]}
	{...restProps}
/>
