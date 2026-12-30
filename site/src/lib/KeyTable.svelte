<script lang="ts">
	import type { A11yNote } from "#lib/a11y-notes.js";
	import { Kbd } from "@heyramzi/ui/shadcn/kbd";
	import * as Table from "@heyramzi/ui/shadcn/table";

	// What each key does. One string in a row's `keys` is one alternative, and "Shift+Tab" is a chord.
	let { rows }: { rows: NonNullable<A11yNote["keys"]> } = $props();

	const glyphs: Record<string, string> = {
		ArrowRight: "→",
		ArrowLeft: "←",
		ArrowUp: "↑",
		ArrowDown: "↓",
	};
</script>

{#snippet key(name: string)}
	<Kbd class="h-6 min-w-6 border border-border bg-card px-1.5 font-mono text-foreground">
		{#if glyphs[name]}
			<span aria-hidden="true">{glyphs[name]}</span><span class="sr-only">
				{name.replace("Arrow", "Arrow ")}
			</span>
		{:else}
			{name}
		{/if}
	</Kbd>
{/snippet}

<div class="overflow-hidden rounded-(--radius-xl) border border-border">
	<Table.Root class="min-w-0">
		<Table.Header class="border-b border-border bg-muted/40">
			<Table.Row class="hover:bg-transparent">
				<Table.Head class="w-[40%] pl-4 sm:w-[36%]">Key</Table.Head>
				<Table.Head class="pr-4">Does</Table.Head>
			</Table.Row>
		</Table.Header>
		<Table.Body>
			{#each rows as row (row.keys.join())}
				<Table.Row class="border-b border-border last:border-0">
					<Table.Cell wrap class="py-3 pl-4 align-top">
						<span class="flex flex-wrap items-center gap-1.5">
							{#each row.keys as alt (alt)}
								<span class="flex items-center gap-1">
									{#each alt.split("+") as part, i (part)}
										{#if i}
											<span aria-hidden="true" class="text-xs text-muted-foreground">+</span>
										{/if}
										{@render key(part)}
									{/each}
								</span>
							{/each}
						</span>
					</Table.Cell>
					<Table.Cell wrap class="py-3 pr-4 align-top text-sm text-muted-foreground">
						{row.does}
					</Table.Cell>
				</Table.Row>
			{/each}
		</Table.Body>
	</Table.Root>
</div>
