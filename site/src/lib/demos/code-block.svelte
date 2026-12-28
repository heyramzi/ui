<script lang="ts">
	import type { Snippet } from "svelte";
	import { SectionHeader } from "@heyramzi/ui/components/section-header";
	import { Button } from "@heyramzi/ui/shadcn/button";
	import * as CodeBlock from "@heyramzi/ui/shadcn/code-block";
	import { useHighlightedCode } from "@heyramzi/ui/shadcn/hooks/use-highlighted-code.svelte";
	import { ArrowBendDownLeft, FileCode, Terminal } from "phosphor-svelte";

	const route = `import { json } from "@sveltejs/kit";

export async function POST({ request, locals }) {
  const { client, lines } = await request.json();
  const total = lines.reduce((sum, line) => sum + line.hours * line.rate, 0);

  return json(await locals.quotes.create({ client, total }), { status: 201 });
}`;
	const colored = useHighlightedCode(
		() => route,
		() => "ts",
	);

	const install = "pnpm add @heyramzi/ui";
	const diff = [
		{ variant: "default", code: "export const plan = {" },
		{ variant: "removed", code: "  seats: 5," },
		{ variant: "added", code: "  seats: 10," },
		{ variant: "default", code: "  price: 49," },
		{ variant: "default", code: "};" },
	] as const;
	const command =
		'curl -X POST https://api.example.com/v1/quotes -H "Authorization: Bearer $TOKEN" -d @quote.json';
	const log = Array.from(
		{ length: 24 },
		(_, i) => `09:${String(i + 10)}  Sent invoice 2026-${String(i + 101)}`,
	).join("\n");
	const crash = `TypeError: Cannot read properties of undefined (reading 'rate')
    at POST (src/routes/api/quotes/+server.ts:5:58)`;

	let wrap = $state(true);
</script>

{#snippet row(part: Snippet, name: string, use: string)}
	<li class="grid items-center gap-x-8 gap-y-3 @2xl:grid-cols-[26rem_minmax(0,1fr)]">
		<div class="w-full max-w-[26rem] min-w-0">{@render part()}</div>
		<div class="text-sm">
			<p class="font-medium">{name}</p>
			<p class="text-pretty text-muted-foreground">{use}</p>
		</div>
	</li>
{/snippet}

{#snippet file()}
	<CodeBlock.Root>
		<CodeBlock.Header>
			<CodeBlock.Title><FileCode aria-hidden="true" />quotes/+server.ts</CodeBlock.Title>
			<CodeBlock.Actions><CodeBlock.CopyButton value={route} /></CodeBlock.Actions>
		</CodeBlock.Header>
		<CodeBlock.Content lineNumbers>
			{#each colored.current as line, index (index)}
				<CodeBlock.Line code={line} variant={index === 4 ? "highlighted" : "default"} />
			{/each}
		</CodeBlock.Content>
	</CodeBlock.Root>
{/snippet}

{#snippet bare()}
	<CodeBlock.Root>
		<CodeBlock.Actions><CodeBlock.CopyButton value={install} /></CodeBlock.Actions>
		<CodeBlock.Content code={install} />
	</CodeBlock.Root>
{/snippet}

{#snippet changes()}
	<CodeBlock.Root>
		<CodeBlock.Content>
			{#each diff as line (line.code)}
				<CodeBlock.Line code={line.code} variant={line.variant} />
			{/each}
		</CodeBlock.Content>
	</CodeBlock.Root>
{/snippet}

{#snippet footer()}
	<CodeBlock.Root>
		<CodeBlock.Header>
			<CodeBlock.Title><Terminal aria-hidden="true" />Tests</CodeBlock.Title>
		</CodeBlock.Header>
		<CodeBlock.Content code={"$ vp test run\n✓ 128 tests passed"} />
		<CodeBlock.Footer class="text-xs">Finished in 4 seconds</CodeBlock.Footer>
	</CodeBlock.Root>
{/snippet}

{#snippet small()}
	<CodeBlock.Root size="sm">
		<CodeBlock.Header>
			<CodeBlock.Title><Terminal aria-hidden="true" />Terminal</CodeBlock.Title>
			<CodeBlock.Actions><CodeBlock.CopyButton value={install} /></CodeBlock.Actions>
		</CodeBlock.Header>
		<CodeBlock.Content code={install} />
	</CodeBlock.Root>
{/snippet}

{#snippet longLine()}
	<CodeBlock.Root>
		<CodeBlock.Content code={command} />
	</CodeBlock.Root>
{/snippet}

{#snippet wrapped()}
	<CodeBlock.Root>
		<CodeBlock.Header>
			<CodeBlock.Title>
				atelier_morel_website_redesign_send_every_quote_final_version.sh
			</CodeBlock.Title>
			<CodeBlock.Actions>
				<Button
					variant="ghost"
					size="sm"
					icon
					aria-label="Wrap long lines"
					aria-pressed={wrap}
					class="aria-pressed:bg-foreground/6 aria-pressed:text-foreground"
					onclick={() => (wrap = !wrap)}
				>
					<ArrowBendDownLeft aria-hidden="true" />
				</Button>
				<CodeBlock.CopyButton value={command} />
			</CodeBlock.Actions>
		</CodeBlock.Header>
		<CodeBlock.Content {wrap} code={command} />
	</CodeBlock.Root>
{/snippet}

{#snippet tall()}
	<CodeBlock.Root>
		<CodeBlock.Actions><CodeBlock.CopyButton value={log} /></CodeBlock.Actions>
		<CodeBlock.Content wrap lineNumbers startLine={96} code={log} class="max-h-48" />
	</CodeBlock.Root>
{/snippet}

{#snippet failed()}
	<CodeBlock.Root variant="destructive">
		<CodeBlock.Header>
			<CodeBlock.Title><Terminal aria-hidden="true" />The quote failed</CodeBlock.Title>
			<CodeBlock.Actions><CodeBlock.CopyButton value={crash} /></CodeBlock.Actions>
		</CodeBlock.Header>
		<CodeBlock.Content wrap code={crash} />
	</CodeBlock.Root>
{/snippet}

{#snippet refused()}
	<CodeBlock.Root>
		<CodeBlock.Header>
			<CodeBlock.Title>API key</CodeBlock.Title>
			<CodeBlock.Actions>
				<CodeBlock.CopyButton
					value={() => {
						throw new Error("The key is gone");
					}}
				/>
			</CodeBlock.Actions>
		</CodeBlock.Header>
		<CodeBlock.Content code="sk_live_••••••••4f2a" />
	</CodeBlock.Root>
{/snippet}

<div class="@container flex w-full max-w-3xl flex-col gap-12">
	<section id="code-block-kinds" class="flex flex-col gap-5">
		<SectionHeader title="Kinds" />
		<ul class="flex flex-col gap-8">
			{@render row(file, "A file", "It has a name, line numbers and one line that stands out.")}
			{@render row(bare, "Only code", "The copy button shows when you point at it, or on a phone.")}
			{@render row(changes, "Changes", "A plus marks a new line and a minus marks an old one.")}
			{@render row(footer, "With a footer", "A short note sits under the output.")}
			{@render row(small, "Small", "The text is one size down, for a panel or a chat.")}
		</ul>
	</section>

	<section id="code-block-states" class="flex flex-col gap-5">
		<SectionHeader title="States" />
		<ul class="flex flex-col gap-8">
			{@render row(longLine, "A long line", "It scrolls sideways and fades where there is more.")}
			{@render row(wrapped, "Wrapped", "The arrow turns wrapping on and off. A long name is cut.")}
			{@render row(
				tall,
				"A long file",
				"It stops at a height, then scrolls. The numbers can start anywhere.",
			)}
			{@render row(failed, "An error", "The edge and the words turn red.")}
			{@render row(
				refused,
				"A copy that fails",
				"Press copy. A cross shows and a screen reader says so.",
			)}
		</ul>
	</section>
</div>
