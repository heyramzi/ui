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
	import { fade } from "svelte/transition";

	let {
		class: className,
		onSubmit,
		error = null,
		accent,
		children,
		...rest
	}: PromptInputProps = $props();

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

<form
	class={cn(
		"focus-box w-full overflow-hidden rounded-lg border bg-[color:var(--card,white)]",
		"border-[color:var(--border,rgba(0,0,0,0.1))]",
		className,
	)}
	style:--ring-color={accent}
	style:--ring-focus={accentRing}
	onsubmit={handleSubmit}
	{...rest}
>
	{@render children?.()}
	{#if error}
		<p role="alert" class="text-destructive-ink px-3 pb-2 text-xs" in:fade={{ duration: 150 }}>
			{error}
		</p>
	{/if}
</form>
