<script lang="ts">
	import type { Snippet } from "svelte";
	import { SectionCard } from "@heyramzi/ui/components/section-card";
	import { SectionHeader } from "@heyramzi/ui/components/section-header";
	import { Button } from "@heyramzi/ui/shadcn/button";
	import { Separator } from "@heyramzi/ui/shadcn/separator";
	import { LinkSimple, ListBullets, ListNumbers, TextB, TextItalic } from "phosphor-svelte";

	const invoices = [
		{ client: "Atelier Morel", amount: "€2,400" },
		{ client: "Northwind Coffee", amount: "€1,150" },
		{ client: "Harbour Dental", amount: "€3,800" },
	];
</script>

{#snippet row(part: Snippet, name: string, use: string)}
	<li class="grid items-center gap-x-8 gap-y-3 @2xl:grid-cols-[20rem_minmax(0,1fr)]">
		<div class="w-full max-w-80 min-w-0">{@render part()}</div>
		<div class="text-sm">
			<p class="font-medium">{name}</p>
			<p class="text-pretty text-muted-foreground">{use}</p>
		</div>
	</li>
{/snippet}

{#snippet horizontal()}
	<div class="flex flex-col gap-3 text-sm">
		<p>The final files go to the sign maker on Thursday.</p>
		<Separator />
		<p class="text-muted-foreground">Sent by Lena</p>
	</div>
{/snippet}

{#snippet word()}
	<div class="flex flex-col gap-3">
		<Button class="w-full">Continue with Google</Button>
		<div class="flex items-center gap-3 text-sm text-muted-foreground">
			<Separator class="flex-1" />or<Separator class="flex-1" />
		</div>
		<Button variant="outline" class="w-full">Use my email</Button>
	</div>
{/snippet}

<!-- The row sets the height. Without one the line has nothing to fill and doesn't show. -->
{#snippet columns()}
	<div class="flex h-10 gap-4 text-sm">
		<div class="flex-1">
			<p class="text-muted-foreground">Budget</p>
			<p class="font-medium tabular-nums">€12,000</p>
		</div>
		<Separator orientation="vertical" />
		<div class="flex-1">
			<p class="text-muted-foreground">Spent</p>
			<p class="font-medium tabular-nums">€7,350</p>
		</div>
	</div>
{/snippet}

<!-- The height goes behind the same variant as the part's own, or the part's full height wins. -->
{#snippet tools()}
	<div role="group" aria-label="Text style" class="flex items-center gap-1">
		<Button variant="ghost" icon aria-label="Bold"><TextB aria-hidden="true" /></Button>
		<Button variant="ghost" icon aria-label="Italic"><TextItalic aria-hidden="true" /></Button>
		<Separator orientation="vertical" class="mx-1 data-[orientation=vertical]:h-4" />
		<Button variant="ghost" icon aria-label="Bulleted list">
			<ListBullets aria-hidden="true" />
		</Button>
		<Button variant="ghost" icon aria-label="Numbered list">
			<ListNumbers aria-hidden="true" />
		</Button>
		<Separator orientation="vertical" class="mx-1 data-[orientation=vertical]:h-4" />
		<Button variant="ghost" icon aria-label="Add a link"><LinkSimple aria-hidden="true" /></Button>
	</div>
{/snippet}

{#snippet facts()}
	<div class="flex items-center gap-2.5 text-sm text-muted-foreground">
		<span>Kickoff call</span>
		<Separator orientation="vertical" class="data-[orientation=vertical]:h-3" />
		<span>12 March</span>
		<Separator orientation="vertical" class="data-[orientation=vertical]:h-3" />
		<span class="tabular-nums">45 min</span>
	</div>
{/snippet}

{#snippet line()}
	<ul class="text-sm">
		{#each invoices as { client, amount }, index (client)}
			<li>
				{#if index > 0}<Separator />{/if}
				<div class="flex justify-between gap-4 py-2">
					<span>{client}</span><span class="tabular-nums">{amount}</span>
				</div>
			</li>
		{/each}
	</ul>
{/snippet}

{#snippet space()}
	<div class="flex flex-col gap-6 text-sm">
		<div>
			<p class="font-medium">Scope</p>
			<p class="text-muted-foreground">Logo, shop sign and menu.</p>
		</div>
		<div>
			<p class="font-medium">Timeline</p>
			<p class="text-muted-foreground">Six weeks from the kickoff call.</p>
		</div>
	</div>
{/snippet}

{#snippet card()}
	<SectionCard title="Billing contact">
		<p class="text-sm text-muted-foreground">Camille Morel gets every invoice by email.</p>
	</SectionCard>
{/snippet}

<div class="@container flex w-full max-w-3xl flex-col gap-12">
	<section class="flex flex-col gap-5">
		<SectionHeader title="Horizontal" />
		<ul class="flex flex-col gap-8">
			{@render row(horizontal, "Line", "It splits a block in two. It takes the full width.")}
			{@render row(
				word,
				"With a word",
				"Two lines with the word between them. In a form, FieldSeparator does it for you.",
			)}
		</ul>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader title="Vertical" />
		<ul class="flex flex-col gap-8">
			{@render row(
				columns,
				"Between columns",
				"It fills the row, so give the row a height. This one is 40px.",
			)}
			{@render row(
				tools,
				"In a toolbar",
				"Set it to 16px. It groups the buttons that go together.",
			)}
			{@render row(facts, "Between facts", "Set it to 12px, so it's no taller than the words.")}
		</ul>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader title="Line, space or card?" />
		<ul class="flex flex-col gap-8">
			{@render row(line, "Separator", "The rows are all the same kind, like invoices.")}
			{@render row(space, "Space", "Each part has its own heading, so a line adds nothing.")}
			{@render row(card, "SectionCard", "The block stands on its own. Its edge is the line.")}
		</ul>
	</section>
</div>
