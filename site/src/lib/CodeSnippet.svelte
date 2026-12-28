<script lang="ts">
	import type { Component } from "svelte";
	import * as CodeBlock from "@heyramzi/ui/shadcn/code-block";
	import { CopyButton } from "@heyramzi/ui/components/copy";

	// A short block with a copy button. With `lang`, it highlights once it scrolls into view. `title`
	// names the file above the code, and `full` shows every line where the block would scroll.
	let {
		code,
		lang,
		label,
		title,
		wrap = true,
		full = false,
	}: {
		code: string;
		lang?: string;
		label: string;
		title?: string;
		wrap?: boolean;
		full?: boolean;
	} = $props();

	let box = $state<HTMLElement | null>(null);
	let Lines = $state<Component<{ code: string; lang: string }> | null>(null);

	$effect(() => {
		if (!lang || !box || Lines) return;
		const seen = new IntersectionObserver((hits) => {
			if (!hits.some((hit) => hit.isIntersecting)) return;
			seen.disconnect();
			void import("#lib/HighlightedLines.svelte").then((mod) => (Lines = mod.default));
		});
		seen.observe(box);
		return () => seen.disconnect();
	});
</script>

<div bind:this={box} class="overflow-hidden rounded-(--radius-xl) border border-border bg-card">
	<div class="relative">
		<CodeBlock.Root class="rounded-none border-0 bg-transparent dark:bg-transparent">
			{#if title}
				<CodeBlock.Header class="h-11 border-b border-border bg-muted/40 py-0">
					<CodeBlock.Title class="font-mono text-xs text-muted-foreground">{title}</CodeBlock.Title>
				</CodeBlock.Header>
			{/if}
			<CodeBlock.Content
				{wrap}
				class={["py-3.5 text-[13px]", title ? "pt-3.5!" : "pr-14", !full && "max-h-80"]}
			>
				{#if Lines && lang}<Lines {code} {lang} />{:else}{code}{/if}
			</CodeBlock.Content>
		</CodeBlock.Root>
		<!-- As tall as the bar or the first line, so the bigger touch button stays centred on it. -->
		<div class={["absolute top-0 right-2 flex items-center", title ? "h-11" : "h-12"]}>
			<CopyButton value={code} {label} size="md" />
		</div>
	</div>
</div>
