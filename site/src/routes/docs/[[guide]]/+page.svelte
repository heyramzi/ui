<script lang="ts">
	import { goto } from "$app/navigation";
	import DocHeading from "#lib/DocHeading.svelte";
	import OnThisPage from "#lib/OnThisPage.svelte";
	import PageActions from "#lib/PageActions.svelte";
	import PageHeading from "#lib/PageHeading.svelte";
	import Pager from "#lib/Pager.svelte";
	import GuideBlocks from "#lib/guides/GuideBlocks.svelte";
	import { guideHref, guides } from "#lib/guides/index.js";
	import { recipesTitle } from "#lib/recipes/groups.js";
	import { GithubLogo, MarkdownLogo } from "phosphor-svelte";
	import { onMount } from "svelte";
	import type { PageProps } from "./$types";

	let { data }: PageProps = $props();
	const { card, guide } = $derived(data);

	const twin = $derived(`${guideHref(card.slug)}.md`);
	const links = $derived([
		{
			href: `https://github.com/heyramzi/ui/blob/main/site/src/lib/guides/content/${card.slug || "introduction"}.ts`,
			label: "Source",
			icon: GithubLogo,
		},
		{ href: twin, label: "Markdown", icon: MarkdownLogo },
	]);

	// The sidebar's Get started rows, in its order, so the pager walks down them.
	const pages = [
		...guides.map((g) => ({ title: g.title, href: guideHref(g.slug) })),
		{ title: recipesTitle, href: "/recipes" },
	];
	const index = $derived(guides.findIndex((g) => g.slug === card.slug));

	/** The page as text, from its Markdown twin. */
	async function asText() {
		const response = await fetch(twin);
		if (!response.ok) throw new Error(`${twin} answered ${response.status}`);
		return response.text();
	}

	// `/docs` was one page, so links to its old sections still arrive.
	const moved: Record<string, string> = {
		"#install": "/docs/installation",
		"#theming": "/docs/theming",
	};
	onMount(() => {
		const to = card.slug ? undefined : moved[location.hash];
		if (to) void goto(to, { replaceState: true });
	});
</script>

<svelte:head>
	<title>{card.title} | heyramzi/ui</title>
	<meta name="description" content={card.description} />
</svelte:head>

<!-- A wrapper, so the contents list stays a sibling of the article when the guide changes. -->
<div>
	<article class="mx-auto flex min-h-[calc(100dvh-12rem)] max-w-4xl flex-col">
		<PageHeading title={card.title} lede={card.description}>
			{#snippet actions()}
				<PageActions value={asText} what={card.title} {links} />
			{/snippet}
		</PageHeading>

		{#key card.slug}
			{#each guide.sections as section (section.id)}
				<section aria-labelledby={section.id} class="mt-14 first-of-type:mt-2">
					<DocHeading id={section.id}>{section.title}</DocHeading>
					<GuideBlocks blocks={section.body} />
				</section>
			{/each}
		{/key}

		<div class="mt-auto pt-16">
			<Pager prev={pages[index - 1]} next={pages[index + 1]} />
		</div>
	</article>

	{#key card.slug}
		<OnThisPage items={guide.sections.map((s) => ({ id: s.id, label: s.title }))} />
	{/key}
</div>
