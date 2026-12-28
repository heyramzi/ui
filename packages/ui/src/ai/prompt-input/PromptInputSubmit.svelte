<script lang="ts" module>
	import type { Snippet } from "svelte";
	import type { ButtonProps, ButtonSize, ButtonVariant } from "#src/ui/button/index.js";

	export type PromptInputStatus = "ready" | "submitted" | "streaming" | "error";

	export interface PromptInputSubmitProps extends Omit<ButtonProps, "type" | "onclick"> {
		status?: PromptInputStatus;
		onStop?: () => void;
		onclick?: (event: MouseEvent) => void;
		/** Accessible name while idle. Translate at the call site. */
		submitLabel?: string;
		/** Accessible name while generating, when a click stops the run. */
		stopLabel?: string;
		class?: string;
		variant?: ButtonVariant;
		size?: ButtonSize;
		children?: Snippet;
	}
</script>

<script lang="ts">
	import { cn } from "#src/lib/utils.js";
	import { Button } from "#src/ui/button/index.js";
	import { Spinner } from "#src/ui/spinner/index.js";
	import SendIcon from "phosphor-svelte/lib/PaperPlaneTilt";
	import StopIcon from "phosphor-svelte/lib/Stop";

	let {
		status = "ready",
		onStop,
		onclick,
		submitLabel = "Submit",
		stopLabel = "Stop",
		variant = "default",
		size = "default",
		icon = true,
		class: className,
		disabled,
		ref = $bindable(null),
		children,
		...rest
	}: PromptInputSubmitProps = $props();

	const isGenerating = $derived(status === "submitted" || status === "streaming");
	const buttonType = $derived<"button" | "submit">(isGenerating ? "button" : "submit");

	const glyph = $derived(
		status === "submitted" ? "wait" : status === "streaming" ? "stop" : "send",
	);

	// A send button is disabled while the box is empty, which is where Stop leaves it. The keyboard
	// goes back to the box then, or it would drop to the page. A pointer doesn't need it.
	let byKeyboard = false;
	$effect.pre(() => {
		if (disabled) byKeyboard = ref?.matches(":focus-visible") ?? false;
	});
	$effect(() => {
		if (!disabled || !byKeyboard) return;
		byKeyboard = false;
		if (ref instanceof HTMLButtonElement) ref.form?.querySelector("textarea")?.focus();
	});

	/** One slot for the 3 glyphs, as the icon swap in `components/copy` does it. */
	const glyphClass = (shown: boolean) =>
		cn(
			"col-start-1 row-start-1 size-4 transition-[opacity,scale] duration-quick ease-smooth-out motion-reduce:transition-opacity",
			shown ? "scale-100 opacity-100" : "scale-50 opacity-0 motion-reduce:scale-100",
		);

	function handleClick(event: MouseEvent) {
		if (isGenerating) {
			event.preventDefault();
			onStop?.();
			return;
		}
		onclick?.(event);
	}
</script>

<Button
	bind:ref
	{...rest}
	{disabled}
	{variant}
	{size}
	{icon}
	type={buttonType}
	data-prompt-input-submit
	onclick={handleClick}
	aria-label={isGenerating ? stopLabel : submitLabel}
	class={cn("gap-1.5", className)}
>
	{#if children}
		{@render children()}
	{:else}
		<span class="grid place-items-center">
			<SendIcon aria-hidden="true" class={glyphClass(glyph === "send")} />
			<Spinner
				aria-hidden="true"
				class={cn(
					glyphClass(glyph === "wait"),
					glyph !== "wait" && "[animation-play-state:paused]!",
				)}
			/>
			<StopIcon aria-hidden="true" weight="fill" class={glyphClass(glyph === "stop")} />
		</span>
	{/if}
</Button>
