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
	import { Textarea } from "#src/shadcn/textarea/index.js";
	import { FIELD_BARE } from "#src/ui/field-states.js";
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

	/** Shadcn's `InputGroupTextarea` classes. That part merges twice, and `drop:` only reaches the
	 * first merge, so its 14px on a desktop would beat the size an app passes. */
	const IN_GROUP =
		"flex-1 resize-none rounded-none border-0 bg-transparent shadow-none ring-0 focus-visible:ring-0 aria-invalid:ring-0 dark:bg-transparent";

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

<Textarea
	data-slot="input-group-control"
	class={[IN_GROUP, FIELD_BARE, "drop:md:text-sm max-h-48 min-h-10 p-3 text-sm", className]}
	{name}
	bind:value
	onkeydown={handleKeyDown}
	{placeholder}
	aria-label={label}
	aria-invalid={prompt?.errorId ? true : undefined}
	aria-describedby={prompt?.errorId}
	{...rest}
/>
