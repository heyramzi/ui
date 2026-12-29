<script lang="ts">
	import { tick } from "svelte";
	import { linkify } from "#src/canvas/headless/linkify.js";
	import { revealInScroller } from "#src/lib/reveal-in-scroller.js";
	import { cn } from "#src/lib/utils.js";
	import { measureClamp } from "#src/record/measure-clamp.js";
	import { Button } from "#src/ui/button/index.js";

	interface Props {
		text: string;
		more: string;
		less: string;
		class?: string;
	}

	let { text, more, less, class: className }: Props = $props();

	let open = $state(false);
	// Measured, not counted: 420 letters fill 7 lines in a side panel and 4 on a wide page.
	let cut = $state(false);
	let toggleEl = $state<HTMLElement | null>(null);

	async function toggle() {
		open = !open;
		await tick();
		// Folding a long text pulls the button up past the top of the view.
		if (!open && toggleEl) revealInScroller(toggleEl);
	}
</script>

<div class="flex flex-col items-start gap-1">
	<!-- One line, since the text keeps its own spaces and line breaks. -->
	<!-- prettier-ignore -->
	<p
		{@attach measureClamp(
			() => open,
			(value) => (cut = value),
		)}
		class={cn(
			// A long unbroken word, such as a class name, otherwise widens a narrow rail.
			"max-w-full text-sm leading-relaxed font-normal whitespace-pre-wrap text-pretty wrap-anywhere",
			!open && "line-clamp-6",
			className,
		)}
	>{#each linkify(text) as part, i (i)}{#if part.href}<a href={part.href} target="_blank" rel="noopener noreferrer" class="rounded-sm underline decoration-muted-foreground/60 underline-offset-2 outline-none hover:decoration-current focus-visible:shadow-(--ring-focus)">{part.text}</a>{:else}{part.text}{/if}{/each}</p>
	{#if cut}
		<Button
			bind:ref={toggleEl}
			variant="ghost"
			size="sm"
			class="-ms-2.5 text-muted-foreground any-pointer-coarse:-ms-3"
			onclick={toggle}
		>
			{open ? less : more}
		</Button>
	{/if}
</div>
