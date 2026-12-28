<script lang="ts" module>
	import type { HTMLTextareaAttributes } from "svelte/elements";

	export interface PromptInputTextareaProps extends Omit<
		HTMLTextareaAttributes,
		"value" | "name" | "onkeydown"
	> {
		value?: string;
		name?: string;
		class?: string;
		/** WHY: opt-out of "Enter submits, Shift+Enter newline" if the consumer
		 *  prefers explicit Cmd/Ctrl+Enter only. */
		enterSubmits?: boolean;
		/** Accessible name. A placeholder isn't one. Translate at the call site. */
		label?: string;
	}
</script>

<script lang="ts">
	import { cn } from "#src/lib/utils.js";
	import { InputGroupTextarea } from "#src/ui/input-group/index.js";
	import { getPromptContext } from "#src/ai/prompt-input/prompt-context.js";

	let {
		class: className,
		value = $bindable(""),
		name = "message",
		placeholder = "Ask anything",
		enterSubmits = true,
		label = "Message",
		...rest
	}: PromptInputTextareaProps = $props();

	const prompt = getPromptContext();

	function handleKeyDown(event: KeyboardEvent) {
		// Enter that confirms a character never sends. Safari ends the composition before this event,
		// so there only the key code still says so.
		if (event.isComposing || event.keyCode === 229) return;

		// WHY: Cmd/Ctrl+Enter always submits regardless of `enterSubmits`. Power
		// users expect this even when plain Enter inserts a newline.
		if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
			event.preventDefault();
			requestSubmit(event);
			return;
		}

		if (!enterSubmits) return;
		if (event.key !== "Enter") return;
		if (event.shiftKey) return;

		event.preventDefault();
		requestSubmit(event);
	}

	function requestSubmit(event: KeyboardEvent) {
		const form = (event.currentTarget as HTMLTextAreaElement).form;
		if (!form) return;
		const submit =
			form.querySelector<HTMLButtonElement>("[data-prompt-input-submit]") ??
			form.querySelector<HTMLButtonElement>('button[type="submit"]');
		// While a reply generates the button turns into type="button" (Stop), and requestSubmit throws on a non-submit button.
		if (submit && (submit.disabled || submit.type !== "submit")) return;
		if (submit) {
			form.requestSubmit(submit);
		} else {
			form.requestSubmit();
		}
	}
</script>

<InputGroupTextarea
	class={cn("drop:md:text-sm max-h-48 min-h-10 p-3 text-sm", className)}
	{name}
	bind:value
	onkeydown={handleKeyDown}
	{placeholder}
	aria-label={label}
	aria-invalid={prompt?.errorId ? true : undefined}
	aria-describedby={prompt?.errorId}
	{...rest}
/>
