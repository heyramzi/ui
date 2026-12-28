<script lang="ts">
	import type { Snippet } from "svelte";
	import { CopyButton } from "@heyramzi/ui/components/copy";
	import { SectionHeader } from "@heyramzi/ui/components/section-header";
	import { Button } from "@heyramzi/ui/shadcn/button";

	/** A copy the browser turns down, as it does when a site has no clipboard permission. */
	const refuse = () => Promise.reject(new Error("No clipboard permission"));
</script>

{#snippet row(part: Snippet, name: string, use: string)}
	<li class="grid grid-cols-[9rem_minmax(0,1fr)] items-center gap-x-3 @lg:gap-x-6">
		<div class="flex items-center gap-2">{@render part()}</div>
		<div class="text-sm">
			<p class="font-medium">{name}</p>
			<p class="text-pretty text-muted-foreground">{use}</p>
		</div>
	</li>
{/snippet}

{#snippet icon()}
	<CopyButton value="pnpm add @heyramzi/ui" label="Copy install command" />
{/snippet}

{#snippet outline()}
	<Button variant="outline">Share</Button>
	<CopyButton value="https://ui.heyramzi.com" label="Copy link" variant="outline" />
{/snippet}

{#snippet chip()}
	<CopyButton value="acme-4821" text="acme-4821" label="Copy id" />
{/snippet}

{#snippet agent()}
	<CopyButton value="Fix the failing checkout test." label="Copy prompt" agent />
{/snippet}

{#snippet inline()}
	<p class="text-sm">
		Code
		<CopyButton
			value="26011200"
			text="26011200"
			label="Copy CN code 26011200"
			copiedLabel="CN code 26011200 copied"
			failedLabel="CN code 26011200 not copied"
			variant="inline"
			announce="name"
		/>
	</p>
{/snippet}

{#snippet copied()}
	<CopyButton value="acme-4821" label="Copy client id" />
{/snippet}

{#snippet failed()}
	<CopyButton value={refuse} label="Copy a value that fails" />
{/snippet}

{#snippet disabled()}
	<CopyButton value="acme-4821" label="Copy disabled id" disabled />
	<CopyButton value="acme-4821" text="acme-4821" label="Copy disabled chip" disabled />
{/snippet}

<div class="@container flex w-full max-w-3xl flex-col gap-12">
	<section class="flex flex-col gap-5">
		<SectionHeader title="Kinds" />
		<ul class="flex flex-col gap-5">
			{@render row(icon, "Icon", "It sits at the end of a field or a line of code.")}
			{@render row(outline, "Outline", "It stands beside an outline button.")}
			{@render row(chip, "Chip", "It shows the value, and a click anywhere on it copies.")}
			{@render row(inline, "In a sentence", "It takes the font and colour of the text around it.")}
			{@render row(agent, "For an AI", "The sparkle says the text is a prompt.")}
		</ul>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader title="States" />
		<ul class="flex flex-col gap-5">
			{@render row(copied, "Copied", "Click it. A check shows for 1.4\u00a0s.")}
			{@render row(failed, "Failed", "Click it. A red cross shows when the browser says no.")}
			{@render row(disabled, "Disabled", "There's nothing to copy yet.")}
		</ul>
	</section>
</div>
