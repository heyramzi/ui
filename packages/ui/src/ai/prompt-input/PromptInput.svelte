<script lang="ts" module>
	import type { Snippet } from "svelte";
	import type { HTMLFormAttributes } from "svelte/elements";

	export interface PromptInputProps extends Omit<HTMLFormAttributes, "onsubmit"> {
		onSubmit?: (value: string, event: SubmitEvent) => void | Promise<void>;
		class?: string;
		/** A line under the input, for a send that failed. Cleared by passing null. */
		error?: string | null;
		/** Colour of the focus ring. Falls back to `--ring-color`. */
		accent?: string;
		children?: Snippet;
	}
</script>

<script lang="ts">
	import { cn } from "#src/lib/utils.js";
	import { FieldError } from "#src/ui/field/index.js";
	import { InputGroup } from "#src/ui/input-group/index.js";
	import { setPromptContext } from "#src/ai/prompt-input/prompt-context.js";

	let {
		class: className,
		onSubmit,
		error = null,
		accent,
		children,
		...rest
	}: PromptInputProps = $props();

	const uid = $props.id();
	const errorId = `${uid}-error`;

	setPromptContext({
		get errorId() {
			return error ? errorId : undefined;
		},
	});

	// The shared ring is resolved on `:root`, so a colour set here has to write the ring again.
	const accentRing = $derived(
		accent && `0 0 0 1px ${accent}, 0 0 0 3px color-mix(in oklab, ${accent} 10%, transparent)`,
	);

	async function handleSubmit(event: SubmitEvent) {
		event.preventDefault();
		if (!onSubmit) return;
		const form = event.currentTarget as HTMLFormElement;
		const data = new FormData(form);
		const value = (data.get("message") as string | null) ?? "";
		await onSubmit(value, event);
	}
</script>

<!-- Input group's box, so its edge, hover, focus, error and high contrast look are every field's.
     One radius step up, because the buttons inside have the field's own corner. -->
<form onsubmit={handleSubmit} {...rest}>
	<InputGroup
		class={cn("block h-auto overflow-hidden rounded-xl bg-card", className)}
		style={
			accent && `--color-ring: ${accent}; --ring-color: ${accent}; --ring-focus: ${accentRing}`
		}
	>
		{@render children?.()}
		{#if error}
			<FieldError id={errorId} class="px-3 pb-2 text-xs">{error}</FieldError>
		{/if}
	</InputGroup>
</form>
