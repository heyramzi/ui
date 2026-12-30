<script lang="ts">
	import { tick } from "svelte";
	import { afterNavigate } from "$app/navigation";
	import DemoViewer from "#lib/DemoViewer.svelte";
	import DocHeading from "#lib/DocHeading.svelte";
	import OnThisPage, { type TocItem } from "#lib/OnThisPage.svelte";
	import PageActions from "#lib/PageActions.svelte";
	import PageHeading from "#lib/PageHeading.svelte";
	import { recipesIntro, recipesTitle } from "#lib/recipes/index.js";
	import { searchRecipes } from "#lib/recipes/search.js";
	import { EmptyState } from "@heyramzi/ui/components/list-page";
	import * as InputGroup from "@heyramzi/ui/shadcn/input-group";
	import { Kbd } from "@heyramzi/ui/shadcn/kbd";
	import { GithubLogo, MagnifyingGlass, MarkdownLogo, X } from "phosphor-svelte";
	import type { PageProps } from "./$types";

	let { data }: PageProps = $props();

	const links = [
		{
			href: "https://github.com/heyramzi/ui/tree/main/site/src/lib/recipes",
			label: "Source",
			icon: GithubLogo,
		},
		{ href: "/recipes.md", label: "Markdown", icon: MarkdownLogo },
	];

	const count = (groups: { recipes: unknown[] }[]) =>
		groups.reduce((sum, group) => sum + group.recipes.length, 0);

	let query = $state("");
	let field = $state<HTMLInputElement | null>(null);
	const searching = $derived(query.trim() !== "");
	const found = $derived(searchRecipes(data.groups, query));
	const shown = $derived(new Set(found.flatMap((g) => [g.id, ...g.recipes.map((r) => r.id)])));
	const total = $derived(count(data.groups));
	const matches = $derived(count(found));

	function clear() {
		query = "";
		field?.focus();
	}

	const typing = (target: EventTarget | null) =>
		target instanceof HTMLElement &&
		(target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName));

	// On the document, so it runs before the site search, which takes "/" on every other page.
	function onkeydown(event: KeyboardEvent) {
		if (event.key !== "/" || event.metaKey || event.ctrlKey || event.altKey) return;
		if (event.defaultPrevented || typing(event.target)) return;
		event.preventDefault();
		// Centred, or the sticky nav covers the field. At once, or typing stops the scroll halfway.
		field?.focus({ preventScroll: true });
		field?.scrollIntoView({ block: "center", behavior: "instant" });
		field?.select();
	}

	// A link to a recipe the search hides, from the site search or the back button, brings it back.
	afterNavigate(async ({ to }) => {
		const id = to?.url.hash.slice(1);
		if (!id || !searching || shown.has(id)) return;
		query = "";
		await tick();
		document.getElementById(id)?.scrollIntoView();
	});

	const toc: TocItem[] = $derived(
		found.flatMap((group) => [
			{ id: group.id, label: group.title },
			...group.recipes.map((recipe) => ({
				id: recipe.id,
				label: recipe.title,
				depth: 2 as const,
				mono: false,
			})),
		]),
	);

	/** The page as text, from its Markdown twin. */
	async function asText() {
		const response = await fetch("/recipes.md");
		if (!response.ok) throw new Error(`recipes.md answered ${response.status}`);
		return response.text();
	}
</script>

<svelte:document {onkeydown} />

<svelte:head>
	<title>{recipesTitle} | heyramzi/ui</title>
	<meta name="description" content={recipesIntro} />
</svelte:head>

<article class="mx-auto max-w-4xl">
	<PageHeading title={recipesTitle} lede={recipesIntro}>
		{#snippet actions()}
			<PageActions value={asText} what="for every recipe" {links} />
		{/snippet}
	</PageHeading>

	<div class="-mt-4 flex flex-col gap-4">
		<div role="search" class="sm:max-w-sm">
			<InputGroup.Root>
				<InputGroup.Addon><MagnifyingGlass aria-hidden="true" /></InputGroup.Addon>
				<InputGroup.Input
					autocomplete="off"
					aria-label="Search recipes"
					aria-keyshortcuts="/"
					enterkeyhint="search"
					placeholder="Search recipes"
					bind:ref={field}
					bind:value={query}
					onkeydown={(event) => {
						if (event.key === "Escape") query = "";
					}}
				/>
				<InputGroup.Addon align="inline-end">
					{#if searching}
						<span class="text-xs font-normal tabular-nums" aria-hidden="true">
							{matches} of {total}
						</span>
						<InputGroup.Button size="icon-xs" aria-label="Clear the search" onclick={clear}>
							<X aria-hidden="true" />
						</InputGroup.Button>
					{:else}
						<Kbd class="any-pointer-coarse:hidden" aria-hidden="true">/</Kbd>
					{/if}
				</InputGroup.Addon>
			</InputGroup.Root>
			<p role="status" class="sr-only">
				{#if searching}
					{matches === 0 ? "No recipe matches" : `${matches} of ${total} recipes match`}
				{/if}
			</p>
		</div>

		{#if found.length}
			<nav aria-label="Chart types" class="flex flex-wrap gap-1.5">
				{#each found as group (group.id)}
					<a
						href="#{group.id}"
						class="flex h-7 items-center gap-1.5 rounded-(--radius-lg) border border-border px-2.5 text-(length:--text-control) text-muted-foreground transition-colors duration-(--duration-quick) hover:bg-foreground/4 hover:text-foreground any-pointer-coarse:h-11"
					>
						{group.title}
						<span class="text-xs tabular-nums">{group.recipes.length}</span>
					</a>
				{/each}
			</nav>
		{/if}
	</div>

	{#if !found.length}
		<EmptyState
			icon={MagnifyingGlass}
			title={`No recipe matches "${query.trim()}"`}
			description="Try the kind of chart, like donut, or what it shows, like margin."
			actionLabel="Show all {total} recipes"
			onAction={clear}
		/>
	{/if}

	<!-- Hidden and not removed, so a recipe keeps its look and its open tab through a search. -->
	{#each data.groups as group (group.id)}
		<section aria-labelledby={group.id} class="mt-16" hidden={!shown.has(group.id)}>
			<DocHeading id={group.id}>{group.title}</DocHeading>
			<div class="mt-6 flex flex-col gap-12">
				{#each group.recipes as recipe (recipe.id)}
					<div class="min-w-0" hidden={!shown.has(recipe.id)}>
						<DocHeading id={recipe.id} level={3} mono={false}>{recipe.title}</DocHeading>
						<p class="mt-1 max-w-2xl text-pretty text-sm leading-relaxed text-muted-foreground">
							{recipe.note}
						</p>
						<div class="mt-4">
							<DemoViewer
								variants={recipe.looks}
								height={320}
								label="{recipe.title} view"
								enterOnSight
							/>
						</div>
					</div>
				{/each}
			</div>
		</section>
	{/each}
</article>
<OnThisPage items={toc} />
