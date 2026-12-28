<script lang="ts">
	import * as CodeBlock from "@heyramzi/ui/shadcn/code-block";
	import { useHighlightedCode } from "@heyramzi/ui/shadcn/hooks/use-highlighted-code.svelte";

	// Mounted only when the Code or Prompt tab opens, so the highlighter and its grammars load then.
	let {
		source,
		lang = "svelte",
		height = 240,
	}: { source: string; lang?: "svelte" | "markdown"; height?: number } = $props();

	const lines = useHighlightedCode(
		() => source,
		() => lang,
	);
</script>

<CodeBlock.Root class="rounded-none border-0 bg-transparent dark:bg-transparent">
	{#if lang === "svelte"}
		<CodeBlock.Actions><CodeBlock.CopyButton value={source} label="Copy code" /></CodeBlock.Actions>
	{/if}
	<CodeBlock.Content
		wrap={lang === "markdown"}
		class="max-h-[560px] p-5 text-[13px]"
		style="min-height:{Math.min(height, 320)}px"
	>
		{#each lines.current as line, index (index)}
			<CodeBlock.Line code={line} />
		{/each}
	</CodeBlock.Content>
</CodeBlock.Root>
