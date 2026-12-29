<script lang="ts">
	// =========================
	// IMPORTS
	// =========================
	import { LinkSimpleBreak } from "phosphor-svelte";
	import type { EditorLabels } from "#src/editor/editor-labels.js";
	import { typedLink } from "#src/editor/safe-url.js";
	import { Button } from "#src/ui/button/index.js";
	import { Input } from "#src/ui/input/index.js";

	// =========================
	// TYPES
	// =========================
	interface Props {
		/** The link to start from, or "". */
		url: string;
		labels: EditorLabels;
		/** Gets the address, with its https, and the words as they were typed. */
		onApply: (href: string, typed: string) => void;
		/** Shows a button that takes the link off. */
		onRemove?: () => void;
	}

	// =========================
	// PROPS
	// =========================
	let { url, labels, onApply, onRemove }: Props = $props();

	// =========================
	// STATE
	// =========================
	const uid = $props.id();
	let input = $state<HTMLInputElement | null>(null);
	let typed = $derived(url);
	let invalid = $state(false);

	// =========================
	// EFFECTS
	// =========================
	$effect(() => {
		input?.focus({ preventScroll: true });
		input?.select();
	});

	// =========================
	// FUNCTIONS
	// =========================
	function submit(e: SubmitEvent) {
		e.preventDefault();
		const href = typedLink(typed);
		invalid = !href;
		if (href) onApply(href, typed.trim());
	}
</script>

<!-- =========================== -->
<!-- MARKUP -->
<!-- =========================== -->
<form class="flex items-center gap-1" novalidate onsubmit={submit}>
	<Input
		bind:ref={input}
		bind:value={typed}
		type="url"
		size="sm"
		class="w-56"
		placeholder={labels.linkPlaceholder}
		aria-label={labels.link}
		aria-invalid={invalid || undefined}
		aria-describedby={invalid ? `${uid}-error` : undefined}
		oninput={() => (invalid = false)}
	/>
	{#if invalid}
		<span id="{uid}-error" role="alert" class="px-1 text-xs text-destructive-ink">
			{labels.linkInvalid}
		</span>
	{/if}
	<Button type="submit" size="sm">{labels.applyLink}</Button>
	{#if onRemove}
		<Button
			variant="ghost"
			size="sm"
			icon
			class="text-muted-foreground"
			aria-label={labels.removeLink}
			title={labels.removeLink}
			onclick={onRemove}
		>
			<LinkSimpleBreak aria-hidden="true" class="size-4" />
		</Button>
	{/if}
</form>
