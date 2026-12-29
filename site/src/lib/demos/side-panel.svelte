<script lang="ts">
	import type { Snippet } from "svelte";
	import { SidePanel } from "@heyramzi/ui/panel";
	import { InfoList } from "@heyramzi/ui/record";
	import { Thread, type ThreadComment, type ThreadPost } from "@heyramzi/ui/thread";
	import { SectionHeader } from "@heyramzi/ui/components/section-header";
	import type { OpenInTool } from "@heyramzi/ui/components/open-in";
	import { Button } from "@heyramzi/ui/shadcn/button";
	import { SimpleField } from "@heyramzi/ui/shadcn/field";
	import { Input } from "@heyramzi/ui/shadcn/input";
	import { Skeleton } from "@heyramzi/ui/shadcn/skeleton";
	import { Textarea } from "@heyramzi/ui/shadcn/textarea";
	import { FigmaLogo, GithubLogo } from "phosphor-svelte";

	const uid = $props.id();

	const github: OpenInTool = { name: "GitHub", action: "Open on GitHub", icon: GithubLogo };
	const figma: OpenInTool = { name: "Figma", action: "Open in Figma", icon: FigmaLogo };
	const issue = {
		tool: github,
		href: "https://github.com/heyramzi/ui",
		label: "Open the issue on GitHub",
	};
	const handoff = {
		value: () => "Draft the pricing page copy for the three plans.",
		label: "Copy a prompt",
		copiedLabel: "Prompt copied",
	};

	const ada = { kind: "user", name: "Ada Okafor" } as const;
	const scribe = { kind: "agent", name: "Scribe" } as const;
	let comments = $state<ThreadComment[]>([
		{
			id: "c1",
			author: ada,
			body: "Can we cut the table under the plans?",
			createdAt: "2026-10-22T08:40:00Z",
		},
		{
			id: "c2",
			author: scribe,
			body: "Cut it. Each plan has its own 4 lines now.",
			createdAt: "2026-10-22T08:52:00Z",
		},
	]);
	function onPost({ body, parentId }: ThreadPost) {
		comments = [
			...comments,
			{ id: crypto.randomUUID(), author: ada, body, parentId, createdAt: new Date().toISOString() },
		];
	}

	let record = $state(false);
	let form = $state(false);
	let wide = $state(false);
	let long = $state(false);
	let loading = $state(false);
	let ready = $state(false);

	function load() {
		ready = false;
		loading = true;
		setTimeout(() => (ready = true), 2000);
	}

	const notes = Array.from(
		{ length: 14 },
		(_, i) =>
			`Week ${i + 1}. The plan names stayed, the prices moved, and two people read the page on a phone before it went out.`,
	);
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

{#snippet aRecord()}
	<Button variant="outline" onclick={() => (record = true)}>Open a task</Button>
	<SidePanel
		bind:open={record}
		title="Write the pricing page"
		description="Ada, due Friday"
		badges={[{ label: "In review", tone: "warning" }]}
		openIn={[issue]}
		{handoff}
		stats={[
			{ label: "Logged", value: "6h 30m", sub: "of 8h" },
			{ label: "Open comments", value: "0", tone: "good" },
		]}
	>
		<p class="text-sm text-pretty">
			The page shows three plans on one screen. Each plan has a price, 4 lines and one button.
		</p>
		<Thread {comments} {onPost} />
	</SidePanel>
{/snippet}

{#snippet aForm()}
	<Button variant="outline" onclick={() => (form = true)}>Add a client</Button>
	<SidePanel bind:open={form} title="Add a client">
		<SimpleField label="Name" for="{uid}-name">
			<Input id="{uid}-name" autocomplete="off" />
		</SimpleField>
		<SimpleField label="Notes" for="{uid}-notes">
			<Textarea id="{uid}-notes" rows={4} />
		</SimpleField>
		{#snippet footer()}
			<Button variant="outline" onclick={() => (form = false)}>Cancel</Button>
			<Button onclick={() => (form = false)}>Add client</Button>
		{/snippet}
	</SidePanel>
{/snippet}

{#snippet aReader()}
	<Button variant="outline" onclick={() => (wide = true)}>Read the notes</Button>
	<SidePanel bind:open={wide} title="Notes on the pricing page" width="xl">
		{#each notes as note (note)}
			<p class="text-sm text-pretty">{note}</p>
		{/each}
	</SidePanel>
{/snippet}

{#snippet longWords()}
	<Button variant="outline" onclick={() => (long = true)}>Open a crowded one</Button>
	<SidePanel
		bind:open={long}
		title="Rewrite the comparison table so a person who has never heard of us can choose TheVeryLongComparisonTableHeaderCell in a minute"
		description="Maximiliana Featherstonehaugh-Oyelaran from the Lisbon office, due the first Friday of March"
		badges={[
			{ label: "In review", tone: "warning" },
			{ label: "Late by 12 days", tone: "destructive" },
		]}
		openIn={[
			issue,
			{ tool: figma, href: "https://www.figma.com/files", label: "Open the drawing in Figma" },
		]}
		{handoff}
		stats={[
			{ label: "Logged", value: "126h 30m", sub: "of 80h", tone: "bad" },
			{ label: "Open comments", value: "1,204" },
			{ label: "Files", value: "38", tone: "muted" },
		]}
	>
		<p class="text-sm text-pretty">The header grows with its words and the body keeps scrolling.</p>
	</SidePanel>
{/snippet}

{#snippet loads()}
	<Button variant="outline" onclick={load}>Open a slow one</Button>
	<SidePanel bind:open={loading} title="Invoice 2041" description="Atelier Morel">
		{#if ready}
			<InfoList
				rows={[
					{ label: "Sent", value: "3 December" },
					{ label: "Due", value: "2 January" },
					{ label: "Total", value: "€2,400" },
				]}
			/>
		{:else}
			<div class="flex flex-col gap-3" aria-busy="true">
				{#each [1, 2, 3] as line (line)}<Skeleton class="h-5 w-full" />{/each}
			</div>
		{/if}
	</SidePanel>
{/snippet}

<div class="@container flex w-full max-w-3xl flex-col gap-12">
	<section class="flex flex-col gap-5">
		<SectionHeader title="Kinds" />
		<ul class="flex flex-col gap-8">
			{@render row(
				aRecord,
				"A record",
				"The badges, the links out and the figures sit in the same place on every record.",
			)}
			{@render row(
				aForm,
				"A short form",
				"The first field is ready to type in. The buttons stay put.",
			)}
			{@render row(
				aReader,
				"Something to read",
				"It opens wider and the text scrolls under the title.",
			)}
		</ul>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader title="States" />
		<ul class="flex flex-col gap-8">
			{@render row(longWords, "Long words", "The title wraps beside the close button.")}
			{@render row(loads, "Loading", "The title is there at once. Grey bars hold the rest.")}
		</ul>
	</section>
</div>
