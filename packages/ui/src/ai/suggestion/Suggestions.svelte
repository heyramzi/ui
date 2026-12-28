<script lang="ts">
	import { cn } from "#src/lib/utils.js";
	import type { Snippet } from "svelte";
	import type { HTMLAttributes } from "svelte/elements";

	export interface SuggestionsProps extends HTMLAttributes<HTMLDivElement> {
		children?: Snippet;
		/** The group's name for a screen reader. */
		label?: string;
		class?: string;
	}

	let { children, label = "Suggestions", class: className, ...rest }: SuggestionsProps = $props();
</script>

<div
	class={cn("flex w-full flex-wrap items-center gap-2", className)}
	role="group"
	aria-label={label}
	{...rest}
>
	{@render children?.()}
</div>
