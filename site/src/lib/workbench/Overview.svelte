<script lang="ts">
	import { CaretDown } from "phosphor-svelte";
	import { SectionLabel } from "@heyramzi/ui/components/section-header";
	import { Button } from "@heyramzi/ui/shadcn/button";
	import { Kbd } from "@heyramzi/ui/shadcn/kbd";
	import { Progress } from "@heyramzi/ui/shadcn/progress";
	import * as Sidebar from "@heyramzi/ui/shadcn/sidebar";
	import { TONE_TEXT } from "@heyramzi/ui/lib/tone.js";
	import Brand from "#lib/workbench/Brand.svelte";
	import CopyNotes from "#lib/workbench/CopyNotes.svelte";
	import {
		items,
		plural,
		reviewUrl,
		ruleTitle,
		SEVERITIES,
		SEVERITY,
		titleOf,
	} from "#lib/workbench/kit.js";
	import type { AtlasItem } from "#lib/workbench/types.js";
	import type { Verdicts } from "#lib/workbench/verdicts.svelte.js";

	// The map's left column: what's left, then the breaks by rule. A rule lights its components.
	let {
		verdicts,
		next,
		left,
		rule = $bindable(),
		onhover,
	}: {
		verdicts: Verdicts;
		/** The first component still to review. */
		next: AtlasItem | undefined;
		left: number;
		/** The rule held lit. */
		rule: string | undefined;
		onhover: (rule: string | undefined) => void;
	} = $props();

	const findings = items.flatMap((item) => item.findings);
	const groups = SEVERITIES.map((severity) => {
		const counts = new Map<string, number>();
		for (const f of findings)
			if (f.severity === severity) counts.set(f.rule, (counts.get(f.rule) ?? 0) + 1);
		return { severity, rules: [...counts].toSorted((a, b) => b[1] - a[1]) };
	}).filter((group) => group.rules.length);

	const flagged = $derived(items.find((item) => verdicts.stateOf(item) === "flagged"));
	let open = $state(false);
</script>

<Sidebar.Root
	collapsible="none"
	variant="inset"
	role="complementary"
	aria-label="Progress"
	class="max-lg:h-auto max-lg:w-full"
>
	<Sidebar.Header>
		<Brand />
		<div class="pt-4 lg:pt-6">
			<h1 class="flex items-baseline gap-2 text-foreground">
				<span class="text-5xl font-semibold tracking-tight">{left}</span>
				<span class="text-sm text-muted-foreground">to review</span>
			</h1>
			<Progress
				value={items.length - left}
				max={items.length}
				class="mt-4 bg-foreground/10"
				aria-label="Reviewed"
			/>
			{#if next}
				<Button href={reviewUrl(next.slug)} class="mt-5 w-full" aria-keyshortcuts="j">
					{left === items.length ? "Start with" : "Continue with"}
					{titleOf(next.slug)}
				</Button>
			{:else if flagged}
				<Button href={reviewUrl(flagged.slug)} class="mt-5 w-full">Open the first flag</Button>
			{/if}
		</div>
	</Sidebar.Header>

	<Sidebar.Content class="pt-4">
		<section aria-labelledby="breaks">
			<div class="flex items-center justify-between px-2">
				<h2 id="breaks" class="text-sm font-semibold tabular-nums">
					{plural(findings.length, "rule break")}
				</h2>
				<Button
					variant="ghost"
					size="sm"
					icon
					class="lg:hidden"
					aria-label="Rules"
					aria-expanded={open}
					aria-controls="rules"
					onclick={() => (open = !open)}
				>
					<CaretDown
						aria-hidden="true"
						class="transition-transform duration-quick ease-smooth-out motion-reduce:transition-none {open
							? 'rotate-180'
							: ''}"
					/>
				</Button>
			</div>
			<div id="rules" class={["pb-4", !open && "max-lg:hidden"]}>
				{#each groups as { severity, rules } (severity)}
					<h3 class="px-2 pt-4 pb-1"><SectionLabel>{SEVERITY[severity].title}</SectionLabel></h3>
					<ul>
						{#each rules as [id, count] (id)}
							<li>
								<Button
									variant="ghost"
									class="w-full justify-between px-2 font-normal aria-pressed:bg-foreground/10 any-pointer-coarse:px-2"
									aria-pressed={rule === id}
									onclick={() => (rule = rule === id ? undefined : id)}
									onpointerenter={() => onhover(id)}
									onpointerleave={() => onhover(undefined)}
									onfocus={() => onhover(id)}
									onblur={() => onhover(undefined)}
								>
									{ruleTitle(id)}
									<span class="font-medium tabular-nums {TONE_TEXT[SEVERITY[severity].tone]}">
										{count}
									</span>
								</Button>
							</li>
						{/each}
					</ul>
				{/each}
			</div>
		</section>
	</Sidebar.Content>
	<Sidebar.Footer><CopyNotes {verdicts} /></Sidebar.Footer>
</Sidebar.Root>
