<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { InputOTPGroup as RawGroup } from "#src/shadcn/input-otp/index.js";

	let {
		ref = $bindable(null),
		class: className,
		...restProps
	}: ComponentProps<typeof RawGroup> = $props();
</script>

<!-- The cells stand apart, so each one's ring closes round its own corners. Each cell turns red
     by itself, so the group's error ring goes. -->
<RawGroup
	bind:ref
	class={[
		"drop:has-aria-invalid:ring-3 drop:has-aria-invalid:ring-destructive/20 drop:dark:has-aria-invalid:ring-destructive/40 drop:has-aria-invalid:border-destructive drop:rounded-md",
		"min-w-0 gap-1.5",
		className,
	]}
	{...restProps}
/>
