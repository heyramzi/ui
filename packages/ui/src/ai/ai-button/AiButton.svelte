<script lang="ts" module>
	import type { ButtonProps } from "#src/ui/button/index.js";

	export type AiStatus = "idle" | "processing" | "done";

	export interface AiButtonProps {
		/** `done` swaps the sparkle for a check and reads `label` out, so say what worked in it. */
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
	import { Check, Sparkle } from "phosphor-svelte";
	import LiveRegion from "#src/lib/live-region.svelte";
	import { cn } from "#src/lib/utils.js";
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
	const done = $derived(status === "done");
	const glyph = "col-start-1 row-start-1 transition-[opacity,scale] duration-fast ease-smooth-out";
</script>

<!-- ===========================
     MARKUP
     =========================== -->
<Button
	{variant}
	{size}
	icon={iconOnly}
	{disabled}
	loading={busy}
	aria-label={busy ? processingLabel : label}
	{onclick}
	class={className}
>
	<!-- The icon swap of `components/copy`: the check grows in, the sparkle only fades. -->
	<span class="grid place-items-center" data-icon={iconOnly ? undefined : "inline-start"}>
		<Sparkle class={cn(glyph, done && "opacity-0")} aria-hidden="true" />
		<Check
			class={cn(
				glyph,
				variant !== "default" && "text-success-ink",
				!done && "scale-50 opacity-0 motion-reduce:scale-100",
			)}
			weight="bold"
			aria-hidden="true"
		/>
	</span>
	{#if !iconOnly}<span>{label}</span>{/if}
	<LiveRegion message={done ? label : ""} />
</Button>
