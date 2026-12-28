<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { cn } from "#src/lib/utils.js";
	import { CommandLoading as RawLoading } from "#src/shadcn/command/index.js";

	let {
		ref = $bindable(null),
		class: className,
		children,
		...restProps
	}: Omit<ComponentProps<typeof RawLoading>, "child" | "progress"> = $props();
</script>

<!-- WHY an option: a list box may only hold options, and Bits puts a progress bar in it. The arrow keys skip it.
     Its own words name it: Bits calls every one "Loading...". -->
<RawLoading bind:ref {...restProps}>
	{#snippet child({ props })}
		<div
			{...props}
			role="option"
			aria-label={restProps["aria-label"]}
			aria-valuenow={undefined}
			aria-valuemin={undefined}
			aria-valuemax={undefined}
			aria-disabled="true"
			aria-selected="false"
			class={cn(
				"flex items-center justify-center gap-2 py-6 text-(length:--text-control) text-muted-foreground",
				className,
			)}
		>
			{@render children?.()}
		</div>
	{/snippet}
</RawLoading>
