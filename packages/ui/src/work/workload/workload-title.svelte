<script lang="ts">
	import { cn } from "#src/lib/utils.js";
	import { workLooks } from "#src/components/work-parts/looks.js";
	import { getWorkload } from "#src/work/workload/context.js";
	import type { WorkloadTask } from "#src/work/workload/types.js";

	interface Props {
		task: WorkloadTask;
		/** What a screen reader hears after the title: the time, the project. */
		detail?: string;
		class?: string;
	}

	let { task, detail, class: className }: Props = $props();

	const view = getWorkload();

	// A click opens the task in the app. With a modifier it stays a link, for a new tab.
	function open(event: MouseEvent): void {
		if (!view.onSelect) return;
		if (event.metaKey || event.ctrlKey || event.shiftKey) return;
		event.preventDefault();
		view.onSelect(task.id);
	}

	let hint = $derived(detail ? `${task.title}, ${detail}` : task.title);
	let look = $derived(cn("min-w-0 truncate text-start", className));
	// Its hit area is the whole row, and the plan button sits above it.
	const REACH = `cursor-pointer outline-none after:absolute after:inset-0 ${workLooks.chipLink} focus-visible:shadow-none focus-visible:after:rounded-[inherit] focus-visible:after:shadow-(--ring-focus-inset)`;
</script>

{#snippet words()}
	{task.title}{#if detail}<span class="sr-only">, {detail}</span>{/if}
{/snippet}

{#if task.href}
	<!-- Not draggable itself, or the browser would drag the link and not the task. -->
	<a
		href={task.href}
		draggable="false"
		data-workload-open
		title={hint}
		class={cn(look, REACH)}
		onclick={open}
	>
		{@render words()}
	</a>
{:else if view.onSelect}
	<button type="button" data-workload-open title={hint} class={cn(look, REACH)} onclick={open}>
		{@render words()}
	</button>
{:else}
	<span class={look} title={hint}>{@render words()}</span>
{/if}
