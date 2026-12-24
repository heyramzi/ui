<script lang="ts">
	import * as CodeBlock from "@heyramzi/ui/shadcn/code-block";
	import { useHighlightedCode } from "@heyramzi/ui/shadcn/hooks/use-highlighted-code.svelte";
	import DocHeading from "#lib/DocHeading.svelte";
	import PageHeading from "#lib/PageHeading.svelte";
	import { sections } from "#lib/nav.js";
	import { docBlocks, docsIntro, docsTitle, peers, peersTitle } from "#lib/docs-content.js";

	const blocks = docBlocks.map((b) => ({
		...b,
		steps: b.steps.map((s) => ({
			...s,
			lines: useHighlightedCode(
				() => s.code,
				() => s.lang,
			),
		})),
	}));
</script>

<svelte:head><title>{docsTitle} | heyramzi/ui</title></svelte:head>

<article class="max-w-3xl pb-12">
	<PageHeading title={docsTitle} lede={docsIntro} />

	<ul class="flex flex-wrap gap-x-5 gap-y-2 text-sm">
		{#each sections as s (s.id)}
			<li>
				<a
					href="/{s.id}"
					class="font-medium underline decoration-border underline-offset-4 transition-colors hover:decoration-foreground"
				>
					{s.title}
				</a>
			</li>
		{/each}
	</ul>

	{#each blocks as block (block.id)}
		<section aria-labelledby={block.id} class="mt-14">
			<DocHeading id={block.id}>{block.title}</DocHeading>
			{#each block.steps as step (step.label)}
				<h3 class="mb-3 mt-8 text-sm font-medium">{step.label}</h3>
				<CodeBlock.Root class="rounded-2xl border-0 bg-card shadow-card dark:bg-card">
					<CodeBlock.Actions>
						<CodeBlock.CopyButton value={step.code} label="Copy code" />
					</CodeBlock.Actions>
					<CodeBlock.Content>
						{#each step.lines.current as line, index (index)}<CodeBlock.Line code={line} />{/each}
					</CodeBlock.Content>
				</CodeBlock.Root>
			{/each}
			{#if block.id === "install"}
				<h3 class="mb-3 mt-8 text-sm font-medium">{peersTitle}</h3>
				<dl class="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
					{#each peers as [name, part] (name)}<dt class="font-mono text-xs leading-5">{name}</dt>
						<dd class="text-muted-foreground">{part}</dd>{/each}
				</dl>
			{/if}
		</section>
	{/each}
</article>
