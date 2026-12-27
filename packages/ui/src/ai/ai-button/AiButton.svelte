<script lang="ts" module>
	import type { ButtonProps } from "#src/ui/button/index.js";

	export type AiStatus = "idle" | "processing" | "done";

	export interface AiButtonProps {
		status?: AiStatus;
		label?: string;
		/** The button's name while it works. On screen, a spinner takes the label's place. */
		processingLabel?: string;
		variant?: ButtonProps["variant"];
		size?: ButtonProps["size"];
		disabled?: boolean;
		onclick?: (e: MouseEvent) => void;
		class?: string;
		iconOnly?: boolean;
	}
</script>

<script lang="ts">
	// =========================
	// IMPORTS
	// =========================
	import { cn } from "#src/lib/utils.js";
	import { Sparkle } from "phosphor-svelte";
	import { Button } from "#src/ui/button/index.js";

	// =========================
	// PROPS
	// =========================
	let {
		status = "idle",
		label = "Generate",
		processingLabel = "Processing...",
		variant = "outline",
		size = "sm",
		disabled = false,
		onclick,
		class: className,
		iconOnly = false,
	}: AiButtonProps = $props();

	const busy = $derived(status === "processing");
</script>

<!-- ===========================
     MARKUP
     =========================== -->
<Button
	{variant}
	size={iconOnly ? "sm" : size}
	icon={iconOnly}
	{disabled}
	loading={busy}
	aria-label={busy ? processingLabel : iconOnly ? label : undefined}
	{onclick}
	class={cn(!iconOnly && "gap-1.5", className)}
>
	<Sparkle class={iconOnly ? "size-4" : "size-3.5"} weight="fill" aria-hidden="true" />
	{#if !iconOnly}<span>{label}</span>{/if}
</Button>
