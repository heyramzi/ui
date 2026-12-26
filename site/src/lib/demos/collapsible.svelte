<script lang="ts">
	import type { Snippet } from "svelte";
	import { SectionHeader } from "@heyramzi/ui/components/section-header";
	// Accordion also loads the stylesheet behind `t-fold`. Collapsible doesn't load it by itself.
	import * as Accordion from "@heyramzi/ui/shadcn/accordion";
	import { Button } from "@heyramzi/ui/shadcn/button";
	import * as Collapsible from "@heyramzi/ui/shadcn/collapsible";
	import * as Tabs from "@heyramzi/ui/shadcn/tabs";
	import { CaretDown, CaretRight, File, FolderSimple } from "phosphor-svelte";

	const people = ["Lena Fischer", "Tom Okafor", "Camille Morel"];
	const morePeople = ["Priya Nair", "Jonas Berg", "Sofia Reyes", "Marc Petit"];

	let showAll = $state(false);

	const rowTrigger =
		"group flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-sm outline-none transition-colors duration-(--duration-quick) hover:bg-accent focus-visible:shadow-(--ring-focus) disabled:pointer-events-none disabled:opacity-50";
	const turn =
		"size-3.5 shrink-0 text-muted-foreground transition-transform duration-(--duration-fast) ease-(--ease-smooth-out) motion-reduce:transition-none";
</script>

{#snippet row(part: Snippet, name: string, use: string)}
	<li class="grid items-start gap-x-8 gap-y-3 @2xl:grid-cols-[20rem_minmax(0,1fr)]">
		<div class="w-full max-w-80 min-w-0">{@render part()}</div>
		<div class="text-sm @2xl:pt-1.5">
			<p class="font-medium">{name}</p>
			<p class="text-pretty text-muted-foreground">{use}</p>
		</div>
	</li>
{/snippet}

{#snippet header(label: string)}
	<span class="flex-1 font-medium">{label}</span>
	<CaretDown aria-hidden="true" class={[turn, "group-data-[state=open]:rotate-180"]} />
{/snippet}

{#snippet plain()}
	<Collapsible.Root>
		<Collapsible.Trigger class={rowTrigger}>
			{@render header("Billing address")}
		</Collapsible.Trigger>
		<Collapsible.Content>
			<p class="px-2 pt-1 pb-2 text-sm text-muted-foreground">14 rue des Lices, 35000 Rennes</p>
		</Collapsible.Content>
	</Collapsible.Root>
{/snippet}

<!-- `t-fold` needs one plain wrapper. Padding goes inside it, or the fold never closes all the way. -->
{#snippet folding()}
	<Collapsible.Root>
		<Collapsible.Trigger class={rowTrigger}>
			{@render header("Billing address")}
		</Collapsible.Trigger>
		<Collapsible.Content class="t-fold">
			<div>
				<p class="px-2 pt-1 pb-2 text-sm text-muted-foreground">14 rue des Lices, 35000 Rennes</p>
			</div>
		</Collapsible.Content>
	</Collapsible.Root>
{/snippet}

{#snippet person(name: string)}
	<li class="px-2 py-1.5">{name}</li>
{/snippet}

{#snippet showMore()}
	<Collapsible.Root bind:open={showAll}>
		<ul class="text-sm">
			{#each people as name (name)}{@render person(name)}{/each}
		</ul>
		<Collapsible.Content class="t-fold">
			<div>
				<ul class="text-sm">
					{#each morePeople as name (name)}{@render person(name)}{/each}
				</ul>
			</div>
		</Collapsible.Content>
		<Collapsible.Trigger>
			{#snippet child({ props })}
				<Button {...props} variant="ghost" size="sm" class="px-2 text-muted-foreground">
					{showAll ? "Show less" : `Show ${morePeople.length} more`}
				</Button>
			{/snippet}
		</Collapsible.Trigger>
	</Collapsible.Root>
{/snippet}

{#snippet section()}
	<Collapsible.Root open>
		<Collapsible.Trigger class={rowTrigger}>
			<span class="font-medium">Done this week</span>
			<span class="flex-1 text-muted-foreground tabular-nums">3</span>
			<CaretDown aria-hidden="true" class={[turn, "group-data-[state=open]:rotate-180"]} />
		</Collapsible.Trigger>
		<Collapsible.Content class="t-fold">
			<div>
				<ul class="text-sm text-muted-foreground">
					<li class="px-2 py-1.5">Send the logo to the sign maker</li>
					<li class="px-2 py-1.5">Pick the menu paper</li>
					<li class="px-2 py-1.5">Invoice the first half</li>
				</ul>
			</div>
		</Collapsible.Content>
	</Collapsible.Root>
{/snippet}

{#snippet folder(name: string)}
	<CaretRight aria-hidden="true" class={[turn, "group-data-[state=open]:rotate-90"]} />
	<FolderSimple aria-hidden="true" class="size-4 shrink-0 text-muted-foreground" />{name}
{/snippet}

{#snippet file(name: string)}
	<li class="flex items-center gap-2 py-1.5 pr-2 pl-7.5">
		<File aria-hidden="true" class="size-4 shrink-0 text-muted-foreground" />{name}
	</li>
{/snippet}

{#snippet nested()}
	<Collapsible.Root open>
		<Collapsible.Trigger class={rowTrigger}>{@render folder("Atelier Morel")}</Collapsible.Trigger>
		<Collapsible.Content class="t-fold">
			<div>
				<div class="pl-5.5 text-sm">
					<Collapsible.Root open>
						<Collapsible.Trigger class={rowTrigger}>{@render folder("Logo")}</Collapsible.Trigger>
						<Collapsible.Content class="t-fold">
							<div>
								<ul>
									{@render file("logo-black.svg")}
									{@render file("logo-white.svg")}
								</ul>
							</div>
						</Collapsible.Content>
					</Collapsible.Root>
					<Collapsible.Root>
						<Collapsible.Trigger class={rowTrigger}>
							{@render folder("Shop sign")}
						</Collapsible.Trigger>
						<Collapsible.Content class="t-fold">
							<div><ul>{@render file("sign-final.pdf")}</ul></div>
						</Collapsible.Content>
					</Collapsible.Root>
				</div>
			</div>
		</Collapsible.Content>
	</Collapsible.Root>
{/snippet}

{#snippet disabled()}
	<Collapsible.Root disabled>
		<Collapsible.Trigger class={rowTrigger}>{@render header("Past invoices")}</Collapsible.Trigger>
	</Collapsible.Root>
{/snippet}

{#snippet accordion()}
	<Accordion.Root type="single" class="px-2">
		<Accordion.Item value="time">
			<Accordion.Trigger class="py-2">How long does it take?</Accordion.Trigger>
			<Accordion.Content>Six weeks for most clients.</Accordion.Content>
		</Accordion.Item>
		<Accordion.Item value="files">
			<Accordion.Trigger class="py-2">Do I own the files?</Accordion.Trigger>
			<Accordion.Content>Yes, once the last invoice is paid.</Accordion.Content>
		</Accordion.Item>
	</Accordion.Root>
{/snippet}

{#snippet tabs()}
	<Tabs.Root value="tasks">
		<Tabs.List>
			<Tabs.Trigger value="tasks">Tasks</Tabs.Trigger>
			<Tabs.Trigger value="files">Files</Tabs.Trigger>
		</Tabs.List>
		<Tabs.Content value="tasks" class="px-2 pt-2 text-sm text-muted-foreground">
			8 tasks, 2 due today
		</Tabs.Content>
		<Tabs.Content value="files" class="px-2 pt-2 text-sm text-muted-foreground">
			14 files, the last one from Lena
		</Tabs.Content>
	</Tabs.Root>
{/snippet}

<div class="@container flex w-full max-w-3xl flex-col gap-12">
	<section class="flex flex-col gap-5">
		<SectionHeader title="In place" />
		<ul class="flex flex-col gap-8">
			{@render row(
				showMore,
				"Show more",
				"The first few are always there. The button says how many are left.",
			)}
			{@render row(
				section,
				"Section",
				"The whole row is the button. The caret shows which way it goes.",
			)}
			{@render row(
				nested,
				"Nested",
				"Each level opens by itself and remembers what was open inside.",
			)}
			{@render row(disabled, "Disabled", "There's nothing to open yet.")}
		</ul>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader title="Motion" />
		<ul class="flex flex-col gap-8">
			{@render row(plain, "As it ships", "It opens at once, with no motion.")}
			{@render row(
				folding,
				"With t-fold",
				"Add class t-fold and one div inside. It then opens and closes like the accordion.",
			)}
		</ul>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader title="Accordion, collapsible or tabs?" />
		<ul class="flex flex-col gap-8">
			{@render row(accordion, "Accordion", "Several parts of the same kind, like questions.")}
			{@render row(folding, "Collapsible", "One part to hide, on its own.")}
			{@render row(tabs, "Tabs", "A few views of one thing. One is always open.")}
		</ul>
	</section>
</div>
