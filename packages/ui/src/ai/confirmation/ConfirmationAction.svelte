<script lang="ts" module>
	import type { ButtonProps } from "#src/ui/button/index.js";

	export interface ConfirmationActionProps extends ButtonProps {
		/** The button's name while it works. On screen, a spinner takes the label's place. */
		busyLabel?: string;
		/** `default` spins the action that was pressed, or the main one when no press started it. */
		busyWhen?: "always" | "default" | "never";
	}
</script>

<script lang="ts">
	import { Button } from "#src/ui/button/index.js";
	import { getConfirmationContext } from "#src/ai/confirmation/confirmation-context.svelte.js";

	let {
		variant = "default",
		size = "default",
		disabled,
		children,
		busyLabel,
		busyWhen = "default",
		...rest
	}: ConfirmationActionProps = $props();

	const ctx = getConfirmationContext();
	const self = Symbol();
	const started = $derived(
		ctx.pressed ? ctx.pressed === self : variant === "default" || variant === "destructive",
	);
	const showBusy = $derived(
		busyWhen === "always" ? ctx.executing : busyWhen === "never" ? false : ctx.executing && started,
	);

	// An action that leaves the box can't be the one running.
	$effect(() => () => {
		if (ctx.pressed === self) ctx.pressed = null;
	});

	// A disabled button drops focus to the page, so while the action runs it's aria-disabled and stops presses here.
	function press(event: MouseEvent) {
		if (!ctx.executing) {
			ctx.pressed = self;
			return;
		}
		event.preventDefault();
		event.stopImmediatePropagation();
	}
</script>

<Button
	{...rest}
	{variant}
	{size}
	type="button"
	{disabled}
	loading={showBusy}
	aria-label={showBusy && busyLabel ? busyLabel : rest["aria-label"]}
	aria-disabled={ctx.executing || undefined}
	onclickcapture={press}
>
	{@render children?.()}
</Button>
