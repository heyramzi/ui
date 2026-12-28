<script lang="ts" module>
	import type { Snippet } from "svelte";
	import type { HTMLAttributes } from "svelte/elements";

	export interface ConfirmationTitleProps extends HTMLAttributes<HTMLParagraphElement> {
		class?: string;
		children?: Snippet;
	}
</script>

<script lang="ts">
	import { cn } from "#src/lib/utils.js";

	import { getConfirmationContext } from "#src/ai/confirmation/confirmation-context.svelte.js";

	const ctx = getConfirmationContext();

	let { class: className, id = ctx.titleId, children, ...rest }: ConfirmationTitleProps = $props();

	$effect(() => {
		if (id !== ctx.titleId) return;
		ctx.titled = true;
		return () => (ctx.titled = false);
	});
</script>

<p {id} class={cn("text-sm font-medium text-pretty text-foreground", className)} {...rest}>
	{@render children?.()}
</p>
