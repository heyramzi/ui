<script lang="ts">
	import { DocPage } from "@heyramzi/ui/components/docs";
	import { SectionHeader } from "@heyramzi/ui/components/section-header";
	import { Button } from "@heyramzi/ui/shadcn/button";
	import { Lightbulb, PencilSimple, Phone } from "phosphor-svelte";

	const sections = [
		{
			id: "what-worked",
			label: "What worked",
			body: [
				"We split the call in half and kept the tool for the second part. Everyone had the whole picture before any detail landed.",
				"Priya brought her front desk manager to that part. He found 2 steps nobody had written down. We added them the same day.",
			],
		},
		{
			id: "what-to-fix",
			label: "What to fix",
			body: [
				"The specs weren't clear enough before the call. We should refine the task descriptions before the kickoff, not after it.",
				"The first estimate left out the training video. It took a day, and nobody had planned it.",
			],
		},
		{
			id: "access",
			label: "Access on day one",
			body: [
				"The spaces weren't shared and the field manager wouldn't open. Check workspace access during onboarding.",
			],
		},
		{
			id: "reusable",
			label: "What became reusable",
			body: ["The time report, the budget alerts and the invoice cap now sit in the template."],
		},
	];
</script>

{#snippet text(paragraphs: string[])}
	{#each paragraphs as paragraph (paragraph)}
		<p class="mb-4 text-base leading-relaxed text-muted-foreground">{paragraph}</p>
	{/each}
{/snippet}

<!-- w-full: the doc page is a size container, so it has no width of its own to shrink to. -->
<div class="flex w-full flex-col gap-14">
	<section class="flex flex-col gap-5">
		<SectionHeader
			title="With an outline"
			description="The outline marks the section you are reading. On a phone it folds into a bar on top."
		/>
		<div
			class="flex h-[520px] flex-col overflow-hidden rounded-xl border border-border bg-background"
		>
			<DocPage
				title="What the Hartley project taught us"
				summary="Four things to keep in mind before the next website launch."
				icon={Lightbulb}
				section="Patterns and learnings"
				updated="Updated 20 Oct 2026"
				headings={sections.map(({ id, label }) => ({ id, label }))}
				contentsLabel="On this page"
			>
				{#each sections as s (s.id)}
					<h2
						id={s.id}
						class="mt-10 mb-3 font-heading text-lg font-semibold text-foreground first:mt-0"
					>
						{s.label}
					</h2>
					{@render text(s.body)}
				{/each}
			</DocPage>
		</div>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader
			title="Short page"
			description="A page with fewer than two headings has no outline. Its own buttons sit beside the title."
		/>
		<div
			class="flex h-[340px] flex-col overflow-hidden rounded-xl border border-border bg-background"
		>
			<DocPage
				title="Who to call"
				icon={Phone}
				updated="Updated 4 Dec 2026"
				contentsLabel="On this page"
			>
				{#snippet actions()}
					<Button variant="outline" size="sm">
						<PencilSimple aria-hidden="true" />
						Edit
					</Button>
				{/snippet}
				{@render text([
					"Call Maya when the site is down. She puts the old version back in about two minutes.",
				])}
			</DocPage>
		</div>
	</section>
</div>
