<script lang="ts">
	import type { PageLink } from "#lib/nav.js";
	import { ArrowLeft, ArrowRight } from "phosphor-svelte";

	// The pages before and after this one. The first and last page of a run have one side.
	let { prev, next }: { prev?: PageLink; next?: PageLink } = $props();
</script>

<nav aria-label="Pager" class="grid grid-cols-2 gap-3 border-t border-border pt-6">
	{#if prev}
		<a
			href={prev.href}
			class="group flex min-w-0 flex-col gap-0.5 rounded-(--radius-xl) border border-border px-4 py-3 transition-[border-color] duration-(--duration-quick) hover:border-foreground/20"
		>
			<span class="flex items-center gap-1 text-xs text-muted-foreground">
				<ArrowLeft
					class="size-3.5 transition-transform duration-(--duration-quick) group-hover:-translate-x-0.5 motion-reduce:transition-none"
					aria-hidden="true"
				/>
				Previous
			</span>
			<span class="truncate text-sm font-medium">{prev.title}</span>
		</a>
	{:else}
		<span></span>
	{/if}
	{#if next}
		<a
			href={next.href}
			class="group flex min-w-0 flex-col items-end gap-0.5 rounded-(--radius-xl) border border-border px-4 py-3 text-right transition-[border-color] duration-(--duration-quick) hover:border-foreground/20"
		>
			<span class="flex items-center gap-1 text-xs text-muted-foreground">
				Next
				<ArrowRight
					class="size-3.5 transition-transform duration-(--duration-quick) group-hover:translate-x-0.5 motion-reduce:transition-none"
					aria-hidden="true"
				/>
			</span>
			<span class="max-w-full truncate text-sm font-medium">{next.title}</span>
		</a>
	{/if}
</nav>
