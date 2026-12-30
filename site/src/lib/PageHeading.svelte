<script lang="ts" module>
	/** One step above the page. Without `href` it's plain text, like an error's status code. */
	export type Crumb = { label: string; href?: string };
</script>

<script lang="ts">
	import type { Snippet } from "svelte";

	// The top of every page, so the title sits at one height on all of them. `actions` holds what
	// the page offers, at the right of the title and under the lede on a phone.
	let {
		title,
		lede,
		crumbs = [],
		actions,
	}: { title: string; lede?: string; crumbs?: Crumb[]; actions?: Snippet } = $props();
</script>

<header class="mb-10 print:hidden sm:mb-12">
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
							{:else}
								{crumb.label}
							{/if}
						</li>
					{/each}
				</ol>
			</nav>
		{/if}
	</div>
	<div class="flex flex-col items-start gap-x-8 gap-y-5 sm:flex-row sm:justify-between">
		<div class="min-w-0">
			<h1 class="text-balance text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h1>
			{#if lede}
				<p
					class="mt-3 max-w-2xl text-pretty text-base leading-relaxed text-muted-foreground sm:text-lg"
				>
					{lede}
				</p>
			{/if}
		</div>
		{#if actions}<div class="shrink-0 sm:pt-1">{@render actions()}</div>{/if}
	</div>
</header>
