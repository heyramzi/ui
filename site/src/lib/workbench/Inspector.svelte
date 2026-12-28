<script lang="ts">
	import type { Snippet } from "svelte";
	import * as Accordion from "@heyramzi/ui/shadcn/accordion";
	import { ArrowSquareOut } from "phosphor-svelte";
	import { Badge, type BadgeVariant } from "@heyramzi/ui/shadcn/badge";
	import { Button } from "@heyramzi/ui/shadcn/button";
	import * as Item from "@heyramzi/ui/shadcn/item";
	import { SectionHeader } from "@heyramzi/ui/components/section-header";
	import { StatusDot } from "@heyramzi/ui/status";
	import { TONE_COLOR } from "@heyramzi/ui/lib/tone.js";
	import { ORIGIN_LABEL, type Origin } from "#lib/origin.js";
	import { creditsOf } from "#lib/credits.js";
	import ItemLink from "#lib/workbench/ItemLink.svelte";
	import {
		appsOf,
		fileName,
		itemBySlug,
		originFor,
		plural,
		ruleTitle,
		SEVERITIES,
		SEVERITY,
		sourceUrl,
	} from "#lib/workbench/kit.js";
	import MotionList from "#lib/workbench/MotionList.svelte";
	import type { Played } from "#lib/workbench/recorder.js";
	import type { AtlasItem, Finding } from "#lib/workbench/types.js";
	import type { Verdicts } from "#lib/workbench/verdicts.svelte.js";

	let {
		item,
		verdicts,
		played,
		onclear,
		verdict,
	}: {
		item: AtlasItem;
		verdicts: Verdicts;
		played: Played[];
		/** Empties the list of played motions. */
		onclear: () => void;
		verdict: Snippet;
	} = $props();

	const known = (slugs: string[]) => slugs.flatMap((slug) => itemBySlug(slug) ?? []);
	const uses = $derived(known(item.uses));
	const usedBy = $derived(known(item.usedBy));

	const apps = $derived(appsOf(item));
	const from = $derived(originFor(item));
	const credits = $derived(creditsOf(item, from.docs));
	const shadcnParts = $derived(uses.filter((one) => from.builtOn.includes(one.slug)));
	const otherParts = $derived(uses.filter((one) => !from.builtOn.includes(one.slug)));
	/** The more of it is ours, the heavier the badge. */
	const WEIGHT: Record<Origin, BadgeVariant> = {
		shadcn: "outline",
		wrapped: "secondary",
		ours: "default",
	};
	const story = $derived(
		from.origin === "ours"
			? !shadcnParts.length && "Uses no shadcn part"
			: `${plural(from.files, "file")} from shadcn, as shipped`,
	);

	// The same rule with the same fix says it once, over the lines that break it.
	const rules = $derived.by(() => {
		const out = new Map<string, Finding[]>();
		for (const severity of SEVERITIES)
			for (const f of item.findings.filter((one) => one.severity === severity)) {
				const key = `${f.rule} ${f.fix}`;
				out.set(key, [...(out.get(key) ?? []), f]);
			}
		return [...out.values()];
	});

	const PATH =
		"-mx-1 flex min-h-6 min-w-0 items-center rounded-sm px-1 font-mono text-2xs outline-none hover:bg-foreground/4 focus-visible:shadow-(--ring-focus) any-pointer-coarse:min-h-11";
	const folderOf = (file: string) =>
		file.slice(0, file.lastIndexOf("/") + 1).replace("packages/ui/src/", "");
</script>

{#snippet relatives(title: string, list: AtlasItem[])}
	{#if list.length}
		<section class="space-y-2">
			<SectionHeader {title} count={list.length} countLabel="components" />
			<ul class="grid grid-cols-2 gap-1">
				{#each list as one (one.slug)}
					<li class="min-w-0"><ItemLink item={one} state={verdicts.stateOf(one)} /></li>
				{/each}
			</ul>
		</section>
	{/if}
{/snippet}

<div class="space-y-7 p-4 pb-10">
	{@render verdict()}

	<section class="space-y-2">
		<SectionHeader title="Origin" />
		<div
			class="flex items-center gap-2 text-(length:--text-control) text-muted-foreground tabular-nums"
		>
			<Badge variant={WEIGHT[from.origin]}>{ORIGIN_LABEL[from.origin]}</Badge>
			{story || ""}
		</div>
		{#if from.original}
			<p class="text-(length:--text-control) text-muted-foreground">
				{from.origin === "wrapped" ? "Our wrapper adds the rest." : "We use it as it is."}
				<a
					class="rounded-sm text-foreground underline underline-offset-2 outline-none focus-visible:shadow-(--ring-focus)"
					href={from.original}
					target="_blank"
					rel="noreferrer"
				>
					See the raw original
				</a>
			</p>
		{/if}
		{#if credits.length}
			<ul class="space-y-1 text-(length:--text-control) text-muted-foreground">
				{#each credits as credit (credit.href)}
					<li>
						<a
							class="inline-flex items-center gap-1 rounded-sm text-foreground underline underline-offset-2 outline-none focus-visible:shadow-(--ring-focus)"
							href={credit.href}
							target="_blank"
							rel="noreferrer"
						>
							{credit.name}
							<ArrowSquareOut aria-hidden="true" class="size-3.5" />
						</a>
						by {credit.by}
					</li>
				{/each}
			</ul>
		{/if}
		{#if apps !== undefined}
			<p
				class={[
					"text-(length:--text-control) tabular-nums",
					apps ? "text-muted-foreground" : "font-medium",
				]}
			>
				{apps ? `Used by ${plural(apps, "app")}` : "No app uses this"}
			</p>
		{/if}
	</section>

	{#if from.origin === "ours"}
		{@render relatives("Built on shadcn", shadcnParts)}
		{@render relatives("Built on our own", otherParts)}
	{:else}
		{@render relatives("Built from", uses)}
	{/if}
	{@render relatives("Used by", usedBy)}

	<section class="space-y-3">
		<SectionHeader title="Motion" count={played.length} countLabel="motions">
			{#snippet actions()}
				{#if played.length}
					<!-- Pulled in to the label's height, so the header sits like the others. -->
					<Button variant="ghost" size="sm" class="-my-1.5 -mr-2.5" onclick={onclear}>Clear</Button>
				{/if}
			{/snippet}
		</SectionHeader>
		{#if played.length}
			<MotionList {played} />
		{:else}
			<p class="text-(length:--text-control) text-muted-foreground">
				{item.motion.length ? "Nothing played yet" : "Nothing moves"}
			</p>
		{/if}
		{#if item.motion.length}
			<Accordion.Root type="single">
				<Accordion.Item value="source">
					<Accordion.Trigger class="py-1 text-xs text-muted-foreground tabular-nums">
						{item.motion.length} in the source
					</Accordion.Trigger>
					<Accordion.Content class="pt-1 pb-0">
						<ul>
							{#each item.motion as motion (`${motion.kind} ${motion.name} ${motion.file}:${motion.line}`)}
								<li>
									<a
										href={sourceUrl(motion.file, motion.line)}
										target="_blank"
										rel="noreferrer"
										title="{fileName(motion.file)}:{motion.line}"
										class={PATH}
									>
										<span class="truncate">{motion.name}</span>
									</a>
								</li>
							{/each}
						</ul>
					</Accordion.Content>
				</Accordion.Item>
			</Accordion.Root>
		{/if}
	</section>

	<section class="space-y-3">
		<SectionHeader title="Rules it breaks" count={item.findings.length} countLabel="breaks" />
		{#if rules.length}
			<ul class="-mx-2.5">
				{#each rules as group (group[0].rule + group[0].fix)}
					{const first = $derived(group[0])}
					<li>
						<Item.Root size="xs">
							<Item.Media>
								<StatusDot
									variant="filled"
									color={TONE_COLOR[SEVERITY[first.severity].tone]}
									size={8}
									animate={false}
									class="mt-1"
								/>
							</Item.Media>
							<Item.Content>
								<Item.Title>
									<h3>
										{ruleTitle(first.rule)}<span class="sr-only">
											, {SEVERITY[first.severity].title}
										</span>
									</h3>
								</Item.Title>
								<Item.Description class="line-clamp-none">{first.fix}</Item.Description>
								<ul class="mt-1.5">
									{#each group as finding, i (i)}
										<li>
											<a
												href={sourceUrl(finding.file, finding.line)}
												target="_blank"
												rel="noreferrer"
												title={finding.found}
												class={PATH}
											>
												<span class="truncate">{fileName(finding.file)}</span>:{finding.line}
											</a>
										</li>
									{/each}
								</ul>
							</Item.Content>
						</Item.Root>
					</li>
				{/each}
			</ul>
		{/if}
	</section>

	<section class="space-y-2">
		<SectionHeader title="Files" count={item.files.length} countLabel="files">
			{#snippet actions()}
				<span class="text-xs text-muted-foreground tabular-nums">
					{item.lines.toLocaleString()} lines
				</span>
			{/snippet}
		</SectionHeader>
		<ul>
			{#each item.files as file (file)}
				<li>
					<a href={sourceUrl(file)} target="_blank" rel="noreferrer" title={file} class={PATH}>
						<span class="truncate text-muted-foreground">{folderOf(file)}</span>
						<span class="shrink-0">{fileName(file)}</span>
					</a>
				</li>
			{/each}
		</ul>
	</section>
</div>
