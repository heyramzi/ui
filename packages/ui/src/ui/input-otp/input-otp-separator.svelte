<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { InputOTPSeparator as RawSeparator } from "#src/shadcn/input-otp/index.js";

	let {
		ref = $bindable(null),
		class: className,
		...restProps
	}: ComponentProps<typeof RawSeparator> = $props();
</script>

<RawSeparator bind:ref class={["text-muted-foreground", className]} {...restProps} />
