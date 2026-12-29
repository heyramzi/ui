<script lang="ts">
	import { X } from "phosphor-svelte";
	import { toolbarTriggerClass } from "#src/components/toolbar/toolbar-trigger.js";
	import { focusNeighbour } from "#src/lib/focus.js";
	import { cn } from "#src/lib/utils.js";

	interface Props {
		label: string;
		/** Clears the filter, or flips it when `pressed` is set. */
		onclick: () => void;
		/** The chip's name for a screen reader. Translate at the call site, and keep the label in it. */
		clearLabel?: string;
		/** Set on a chip that stays in the row and turns its filter on and off. */
		pressed?: boolean;
		class?: string;
	}

	let {
		label,
		onclick,
		clearLabel = `Clear ${label}`,
		pressed,
		class: className,
	}: Props = $props();

	let stays = $derived(pressed !== undefined);
	let on = $derived(pressed ?? true);

	// A cleared chip leaves the row, so the keyboard goes to the control beside it first.
	function press(event: MouseEvent & { currentTarget: HTMLButtonElement }) {
		const row = event.currentTarget.parentElement;
		if (!stays && row) focusNeighbour([...row.querySelectorAll("button")]);
		onclick();
	}
</script>

<!-- A filter that is on, beside the menu that set it. The whole chip is the target, not its cross.
     It comes and goes with no motion: the toolbar measures its width to decide what folds. At its
     last fold a chip that clears hides, and the menu's count stands for it. -->
<button
	type="button"
	aria-pressed={pressed}
	aria-label={stays ? undefined : clearLabel}
	title={stays ? label : clearLabel}
	class={toolbarTriggerClass({
		active: on,
		className: cn("max-w-56 shrink-0", !stays && "group-data-[fold=3]/toolbar:hidden", className),
	})}
	onclick={press}
>
	<span class="truncate">{label}</span>
	{#if on}
		<X aria-hidden="true" weight="bold" class="size-3 shrink-0 opacity-60" />
	{/if}
</button>
