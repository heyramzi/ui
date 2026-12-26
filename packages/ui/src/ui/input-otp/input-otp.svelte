<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { InputOTP as RawInputOTP } from "#src/shadcn/input-otp/index.js";

	let {
		ref = $bindable(null),
		inputRef = $bindable(null),
		value = $bindable(""),
		class: className,
		...restProps
	}: ComponentProps<typeof RawInputOTP> = $props();
</script>

<!-- `aria-invalid` here turns every cell red. -->
<RawInputOTP
	bind:ref
	bind:inputRef
	bind:value
	class={["group/input-otp gap-2 [&_input]:disabled:cursor-not-allowed", className]}
	{...restProps}
/>
