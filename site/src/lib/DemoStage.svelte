<script lang="ts">
	import type { Snippet } from "svelte";
	import { creditOfImport } from "#lib/credits.js";

	// One labelled demo inside a demo that stacks several: a name, a line on what it shows, the
	// import it needs and an optional replay for one that animates once.
	interface Props {
		title: string;
		note?: string;
		importPath?: string;
		onaction?: () => void;
		actionLabel?: string;
		children: Snippet;
	}

	let { title, note, importPath, onaction, actionLabel = "Replay", children }: Props = $props();
	const original = $derived(creditOfImport(importPath));
</script>

<article class="rounded-(--radius-xl) border border-border">
	<header
		class="flex flex-wrap items-start justify-between gap-x-4 gap-y-2 border-b border-border bg-muted/40 px-4 py-3"
	>
		<div class="min-w-0">
			<h3 class="text-sm font-medium">{title}</h3>
			{#if note}<p class="text-[13px] text-muted-foreground">{note}</p>{/if}
			{#if original}
				<p class="text-[13px] text-muted-foreground">
					Original:
					<a
						href={original.href}
						target="_blank"
						rel="noreferrer"
						class="rounded-sm text-foreground underline underline-offset-2 outline-none focus-visible:shadow-(--ring-focus)"
					>
						{original.name} by {original.by}
					</a>
				</p>
			{/if}
		</div>
		<div class="flex items-center gap-2">
			{#if onaction}
				<button
					type="button"
					class="t-press h-7 shrink-0 rounded-(--radius-lg) border border-border bg-card px-2.5 text-xs font-medium whitespace-nowrap"
					onclick={onaction}
				>
					{actionLabel}
				</button>
			{/if}
			{#if importPath}<code
					class="rounded-md bg-muted px-2 py-1 font-mono text-[11px] text-muted-foreground"
				>
					{importPath}
				</code>{/if}
		</div>
	</header>
	<div class="flex min-h-28 items-center justify-center p-6">{@render children()}</div>
</article>
