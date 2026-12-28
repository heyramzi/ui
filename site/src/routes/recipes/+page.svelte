<script lang="ts">
	import DemoViewer from "#lib/DemoViewer.svelte";
	import DocHeading from "#lib/DocHeading.svelte";
	import OnThisPage, { type TocItem } from "#lib/OnThisPage.svelte";
	import PageActions from "#lib/PageActions.svelte";
	import PageHeading from "#lib/PageHeading.svelte";
	import { recipesIntro, recipesTitle } from "#lib/recipes/index.js";
	import { GithubLogo, MarkdownLogo } from "phosphor-svelte";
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

	const toc: TocItem[] = $derived(
		data.groups.flatMap((group) => [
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

<svelte:head>
	<title>{recipesTitle} | heyramzi/ui</title><meta name="description" content={recipesIntro} />
</svelte:head>

<article class="mx-auto max-w-4xl">
	<PageHeading title={recipesTitle} lede={recipesIntro}>
		{#snippet actions()}
			<PageActions value={asText} what="for every recipe" {links} />
		{/snippet}
	</PageHeading>

	<nav aria-label="Chart types" class="-mt-4 flex flex-wrap gap-1.5">
		{#each data.groups as group (group.id)}
			<a
				href="#{group.id}"
				class="flex h-7 items-center gap-1.5 rounded-(--radius-lg) border border-border px-2.5 text-(length:--text-control) text-muted-foreground transition-colors duration-(--duration-quick) hover:bg-foreground/4 hover:text-foreground any-pointer-coarse:h-11"
			>
				{group.title}
				<span class="text-xs tabular-nums">{group.recipes.length}</span>
			</a>
		{/each}
	</nav>

	{#each data.groups as group (group.id)}
		<section aria-labelledby={group.id} class="mt-16">
			<DocHeading id={group.id}>{group.title}</DocHeading>
			{#each group.recipes as recipe (recipe.id)}
				<div class="mt-12 first-of-type:mt-6">
					<DocHeading id={recipe.id} level={3} mono={false}>{recipe.title}</DocHeading>
					<p class="mt-1 max-w-2xl text-pretty text-sm leading-relaxed text-muted-foreground">
						{recipe.note}
					</p>
					<div class="mt-4">
						<DemoViewer variants={recipe.looks} height={320} label="{recipe.title} view" />
					</div>
				</div>
			{/each}
		</section>
	{/each}
</article>
<OnThisPage items={toc} />
