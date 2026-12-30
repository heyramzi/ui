<script lang="ts">
	import * as Table from "@heyramzi/ui/shadcn/table";
	import CodeSnippet from "#lib/CodeSnippet.svelte";
	import InstallCommand from "#lib/InstallCommand.svelte";
	import KeyTable from "#lib/KeyTable.svelte";
	import GuideDemo from "#lib/guides/GuideDemo.svelte";
	import GuideText from "#lib/guides/GuideText.svelte";
	import type { Block } from "#lib/guides/types.js";

	let { blocks }: { blocks: Block[] } = $props();

	// Code with no file still gets a bar, so its first line never runs under the copy button.
	const languages = {
		bash: undefined,
		css: "CSS",
		markdown: "Markdown",
		svelte: "Svelte",
		typescript: "TypeScript",
	};
	// Prose and a one-line command wrap. Anything indented scrolls.
	const wraps = new Set(["bash", "markdown"]);
</script>

<!-- One gap between pieces, and a wider one round anything that isn't text. -->
<div
	class="mt-4 flex flex-col gap-4 text-base leading-7 text-pretty text-muted-foreground *:data-box:my-2 *:data-box:last:mb-0"
>
	{#each blocks as block, i (i)}
		{#if typeof block === "string"}
			<p class="max-w-2xl"><GuideText text={block} /></p>
		{:else if "list" in block}
			<ul class="flex max-w-2xl list-disc flex-col gap-2 pl-5 marker:text-foreground/30">
				{#each block.list as item (item)}
					<li><GuideText text={item} /></li>
				{/each}
			</ul>
		{:else if "code" in block}
			<div data-box class="min-w-0">
				<CodeSnippet
					code={block.code}
					lang={block.lang}
					title={block.title ?? languages[block.lang]}
					wrap={wraps.has(block.lang)}
					label="Copy code"
					full
				/>
			</div>
		{:else if "demo" in block}
			<div data-box class="min-w-0"><GuideDemo demo={block.demo} /></div>
		{:else if "install" in block}
			<div data-box class="min-w-0"><InstallCommand packages={block.install} /></div>
		{:else if "keys" in block}
			<div data-box class="min-w-0"><KeyTable rows={block.keys} /></div>
		{:else if "table" in block}
			<div data-box class="min-w-0 overflow-hidden rounded-(--radius-xl) border border-border">
				<Table.Root class="min-w-0">
					<Table.Header class="border-b border-border bg-muted/40">
						<Table.Row class="hover:bg-transparent">
							{#each block.table.head as head (head)}
								<Table.Head class="px-3 sm:px-4">{head}</Table.Head>
							{/each}
						</Table.Row>
					</Table.Header>
					<Table.Body>
						{#each block.table.rows as cells (cells[0])}
							<Table.Row class="border-b border-border last:border-0">
								{#each cells as cell, j (j)}
									<Table.Cell
										wrap
										class="px-3 py-3 align-top sm:px-4 text-sm leading-6 text-muted-foreground first:[overflow-wrap:break-word] first:[&_code]:whitespace-nowrap"
									>
										<GuideText text={cell} />
									</Table.Cell>
								{/each}
							</Table.Row>
						{/each}
					</Table.Body>
				</Table.Root>
			</div>
		{:else}
			<ul class="flex flex-col divide-y divide-border border-y border-border">
				{#each block.links as link (link.href)}
					<li>
						<a
							href={link.href}
							class="group grid gap-x-6 gap-y-0.5 py-3.5 sm:grid-cols-[10rem_minmax(0,1fr)]"
						>
							<span
								class="font-medium text-foreground underline decoration-transparent underline-offset-4 transition-colors duration-(--duration-quick) group-hover:decoration-foreground/40"
							>
								{link.title}
							</span>
							<span class="text-sm leading-6 sm:pt-0.5"><GuideText text={link.text} /></span>
						</a>
					</li>
				{/each}
			</ul>
		{/if}
	{/each}
</div>
