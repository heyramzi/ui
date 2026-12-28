<script lang="ts" module>
	import { Button, type ButtonProps } from "#src/ui/button/index.js";

	export interface SuggestionProps extends Omit<ButtonProps, "onclick" | "children"> {
		suggestion: string;
		onclick?: (suggestion: string) => void;
		class?: string;
		children?: import("svelte").Snippet;
	}
</script>

<script lang="ts">
	import { cn } from "#src/lib/utils.js";

	let {
		suggestion,
		onclick,
		class: className,
		variant = "outline",
		size = "sm",
		children,
		...rest
	}: SuggestionProps = $props();

	/** Button's own heights, as the least a suggestion takes. */
	const HEIGHTS: Record<NonNullable<ButtonProps["size"]>, string> = {
		sm: "min-h-7 any-pointer-coarse:min-h-10",
		default: "min-h-(--control-height)",
		lg: "min-h-9 any-pointer-coarse:min-h-11",
	};

	const handleClick = () => {
		onclick?.(suggestion);
	};
</script>

<!-- As tall as its words, so a long question wraps where a button would run off the screen. -->
<Button
	class={cn(
		"h-auto max-w-full py-0.75 text-left whitespace-normal any-pointer-coarse:h-auto",
		HEIGHTS[size],
		className,
	)}
	onclick={handleClick}
	{size}
	type="button"
	{variant}
	{...rest}
>
	{#if children}
		{@render children()}
	{:else}
		{suggestion}
	{/if}
</Button>
