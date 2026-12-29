<script lang="ts">
	import type { Snippet } from "svelte";
	import type { Attachment } from "svelte/attachments";
	import Field from "#src/ui/field/field.svelte";
	import FieldLabel from "#src/ui/field/field-label.svelte";
	import FieldDescription from "#src/ui/field/field-description.svelte";
	import FieldError from "#src/ui/field/field-error.svelte";

	interface Props {
		label?: string;
		description?: string;
		error?: string;
		/** Id of the control the label binds to. Also picks the control that gets the message link. */
		for?: string;
		/** "default" is text-sm foreground; "muted" is a text-xs micro-label. */
		labelVariant?: "default" | "muted";
		class?: string;
		/** The control. With an `action` it takes the width the button leaves. */
		children: Snippet;
		/** The button that acts on the control, at the control's height on its right. */
		action?: Snippet;
	}

	let {
		label,
		description,
		error,
		for: htmlFor,
		labelVariant = "default",
		class: className,
		children,
		action,
	}: Props = $props();

	const uid = $props.id();
	const messageId = `${uid}-message`;
	const labelId = `${uid}-label`;
	let message = $derived(error || description);

	// WHY an attachment: the control is the caller's snippet, so the wrapper can't
	// set its props. Wiring the DOM here means no call site can forget the link.
	const CONTROL =
		"input, textarea, select, [role=combobox], [role=switch], [role=checkbox], [role=radiogroup]";
	const link: Attachment<HTMLElement> = (node) => {
		if (!message) return;
		const found =
			(htmlFor ? node.querySelector<HTMLElement>(`[id="${CSS.escape(htmlFor)}"]`) : null) ??
			node.querySelector<HTMLElement>(CONTROL);
		// Nothing to point at, like a segmented track: the group says it.
		const control = found ?? node;
		const before = control.getAttribute("aria-describedby");
		control.setAttribute("aria-describedby", [before, messageId].filter(Boolean).join(" "));
		if (error && found) control.setAttribute("aria-invalid", "true");
		return () => {
			if (before === null) control.removeAttribute("aria-describedby");
			else control.setAttribute("aria-describedby", before);
			if (error && found) control.removeAttribute("aria-invalid");
		};
	};
</script>

<!-- With no `for`, the label names the group, so a screen reader still says it. -->
<Field
	class={className}
	aria-labelledby={label && !htmlFor ? labelId : undefined}
	data-invalid={error ? "true" : undefined}
	{@attach link}
>
	{#if label}
		<FieldLabel
			id={labelId}
			for={htmlFor}
			variant={labelVariant}
			class={labelVariant === "muted" ? "leading-4" : undefined}
		>
			{label}
		</FieldLabel>
	{/if}
	{#if action}
		<!-- WHY the coarse-pointer height: Button grows to 44px on touch and a text field does not, so
		     the pair drew a 12px step. -->
		<div
			class="flex items-start gap-2 any-pointer-coarse:[&_:is([data-slot=input],[data-slot=input-group],[data-slot=select-trigger])]:h-11"
		>
			<div class="min-w-0 flex-1">{@render children()}</div>
			<!-- A disabled action reads as a muted button and never a half-faded one. -->
			<div
				class="shrink-0 [&_button:disabled]:bg-foreground/6 [&_button:disabled]:text-muted-foreground [&_button:disabled]:opacity-100 [&_button:disabled]:shadow-none"
			>
				{@render action()}
			</div>
		</div>
	{:else}
		{@render children()}
	{/if}
	{#if error}
		<FieldError id={messageId} class="text-xs">{error}</FieldError>
	{:else if description}
		<FieldDescription id={messageId} class="text-xs">{description}</FieldDescription>
	{/if}
</Field>
