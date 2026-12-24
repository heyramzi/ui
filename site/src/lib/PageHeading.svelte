<script lang="ts" module>
	/** One step above the page. Without `href` it's plain text, like an error's status code. */
	export type Crumb = { label: string; href?: string };
</script>

<script lang="ts">
	import type { Snippet } from "svelte";

	// The top of every page. It owns the gap under the nav, so a page adds no top padding of its
	// own and the title sits at one height on all of them. The title's centre line is the
	// sidebar's first row.
	let {
		title,
		lede,
		crumbs = [],
		meta,
	}: { title: string; lede?: string; crumbs?: Crumb[]; meta?: Snippet } = $props();
</script>

<header class="mb-10 pt-5 print:hidden">
	<!-- The row keeps its height when it's empty: a page with no parent starts where the rest do. -->
	<div class="mb-2 h-5 text-[13px] leading-5 text-muted-foreground">
		{#if crumbs.length}
			<nav aria-label="Breadcrumb">
				<ol class="flex items-center gap-1.5">
					{#each crumbs as crumb, i (crumb.label)}
						{#if i}<li aria-hidden="true">/</li>{/if}
						<li>
							{#if crumb.href}
								<a href={crumb.href} class="transition-colors hover:text-foreground">
									{crumb.label}
								</a>
							{:else}{crumb.label}{/if}
						</li>
					{/each}
				</ol>
			</nav>
		{/if}
	</div>
	<h1 class="text-balance text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h1>
	{#if lede}
		<p class="mt-3 max-w-2xl text-pretty text-base leading-relaxed text-muted-foreground">
			{lede}
		</p>
	{/if}
	{#if meta}
		<div class="mt-5 flex flex-wrap gap-2">{@render meta()}</div>
	{/if}
</header>
