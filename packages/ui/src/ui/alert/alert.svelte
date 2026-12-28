<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { Alert as Raw } from "#src/shadcn/alert/index.js";

	// A caller whose message isn't urgent passes `role="status"`, so a screen reader doesn't interrupt.
	let {
		ref = $bindable(null),
		class: className,
		variant = "default",
		...restProps
	}: ComponentProps<typeof Raw> = $props();
</script>

<!-- The text always sits in the second column: an icon turns the empty first one into its own. -->
<Raw
	bind:ref
	{variant}
	class={[
		"drop:gap-0.5 drop:text-left drop:*:[svg]:row-span-2",
		"grid-cols-[0_1fr] items-start wrap-anywhere gap-y-0.5 has-[>svg]:grid-cols-[calc(var(--spacing)*4)_1fr] has-[>svg]:gap-x-3 [&>svg]:size-4",
		variant === "destructive" &&
			"text-destructive-ink *:data-[slot=alert-description]:text-destructive-ink",
		className,
	]}
	{...restProps}
/>
