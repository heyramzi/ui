<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { AvatarGroupCount as RawGroupCount } from "#src/shadcn/avatar/index.js";

	let {
		ref = $bindable(null),
		class: className,
		...restProps
	}: ComponentProps<typeof RawGroupCount> = $props();
</script>

<RawGroupCount
	bind:ref
	class={[
		"bg-[color-mix(in_oklab,var(--color-foreground)_5%,var(--color-muted))] ring-card",
		"group-has-data-[size=xs]/avatar-group:size-5 group-has-data-[size=xs]/avatar-group:ring-1 group-has-data-[size=xs]/avatar-group:[&>svg]:size-3",
		// The same text as the initials beside it, and an app's own text size still wins.
		"drop:text-sm [:where(&)]:text-sm group-has-data-[size=sm]/avatar-group:[:where(&)]:text-xs group-has-data-[size=xs]/avatar-group:[:where(&)]:text-2xs",
		// High contrast mode drops the fill, and unlike an avatar the count has no edge.
		"forced-colors:outline forced-colors:-outline-offset-1",
		className,
	]}
	{...restProps}
/>
