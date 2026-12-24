<script lang="ts">
	import Demo from "#lib/demos/pages/slides.svelte";
	import { pages } from "#lib/pages.js";
	import { slidesAsData, slidesAsMarkup } from "#lib/slides-examples.js";
	import DocHeading from "#lib/DocHeading.svelte";
	import PackagePage from "#lib/PackagePage.svelte";
	import * as CodeBlock from "@heyramzi/ui/shadcn/code-block";
	import { useHighlightedCode } from "@heyramzi/ui/shadcn/hooks/use-highlighted-code.svelte";

	const examples = [
		{
			id: "write-slides",
			title: "Write slides",
			lines: useHighlightedCode(
				() => slidesAsMarkup,
				() => "svelte",
			),
		},
		{
			id: "write-data",
			title: "Or write data",
			lines: useHighlightedCode(
				() => slidesAsData,
				() => "typescript",
			),
		},
	];
</script>

<PackagePage {...pages["/slides"]}>
	<div data-demo-stage><Demo presenter="/slides/presenter" /></div>

	<div class="mt-14 grid gap-6 lg:grid-cols-2 print:hidden">
		{#each examples as example (example.id)}
			<div class="min-w-0">
				<DocHeading id={example.id} class="mb-4">{example.title}</DocHeading>
				<CodeBlock.Root class="rounded-2xl">
					<CodeBlock.Content>
						{#each example.lines.current as line, index (index)}
							<CodeBlock.Line code={line} />
						{/each}
					</CodeBlock.Content>
				</CodeBlock.Root>
			</div>
		{/each}
	</div>
</PackagePage>

<style>
	/* Print the deck and nothing else: no nav, footer, page padding or margins. */
	@media print {
		:global(body:has(.demo) .sticky),
		:global(body:has(.demo) footer) {
			display: none !important;
		}
		:global(body:has(.demo) main > div) {
			max-width: none !important;
			padding: 0 !important;
		}
		:global(body:has(.demo) main > div > div) {
			margin: 0 !important;
		}
	}
</style>
