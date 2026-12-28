<script lang="ts">
	import { CaretDown } from "phosphor-svelte";
	import { SectionLabel } from "@heyramzi/ui/components/section-header";
	import { Button } from "@heyramzi/ui/shadcn/button";
	import * as Collapsible from "@heyramzi/ui/shadcn/collapsible";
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
	// The phone folds the rules, so the map under them is one swipe away.
	const sidebar = Sidebar.useSidebar();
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

	<Sidebar.Content class="pt-2">
		<Sidebar.Group class="px-0">
			<Collapsible.Root bind:open={() => open || !sidebar.isMobile, (next) => (open = next)}>
				<div class="flex h-8 items-center justify-between px-2">
					<h2 class="text-sm font-semibold text-foreground tabular-nums">
						{plural(findings.length, "rule break")}
					</h2>
					<Collapsible.Trigger>
						{#snippet child({ props })}
							<Button
								{...props}
								variant="ghost"
								size="sm"
								icon
								class="group/rules lg:hidden"
								aria-label="Rules"
							>
								<CaretDown
									aria-hidden="true"
									class="transition-transform duration-quick ease-smooth-out group-data-[state=open]/rules:rotate-180 motion-reduce:transition-none"
								/>
							</Button>
						{/snippet}
					</Collapsible.Trigger>
				</div>
				<Collapsible.Content>
					{#each groups as { severity, rules } (severity)}
						<Sidebar.GroupLabel class="mt-2">
							{#snippet child({ props })}
								<h3 {...props}><SectionLabel>{SEVERITY[severity].title}</SectionLabel></h3>
							{/snippet}
						</Sidebar.GroupLabel>
						<Sidebar.Menu>
							{#each rules as [id, count] (id)}
								<Sidebar.MenuItem>
									<Sidebar.MenuButton
										isActive={rule === id}
										aria-pressed={rule === id}
										onclick={() => (rule = rule === id ? undefined : id)}
										onpointerenter={() => onhover(id)}
										onpointerleave={() => onhover(undefined)}
										onfocus={() => onhover(id)}
										onblur={() => onhover(undefined)}
									>
										<span>
											{ruleTitle(id)}<span class="sr-only">, {plural(count, "break")}</span>
										</span>
									</Sidebar.MenuButton>
									<Sidebar.MenuBadge aria-hidden="true" class={TONE_TEXT[SEVERITY[severity].tone]}>
										{count}
									</Sidebar.MenuBadge>
								</Sidebar.MenuItem>
							{/each}
						</Sidebar.Menu>
					{/each}
				</Collapsible.Content>
			</Collapsible.Root>
		</Sidebar.Group>
	</Sidebar.Content>
	<Sidebar.Footer><CopyNotes {verdicts} /></Sidebar.Footer>
</Sidebar.Root>
