<script lang="ts">
	import { page } from "$app/state";
	import { itemLink, sections } from "#lib/nav.js";
	import { revealInScroller } from "@heyramzi/ui/lib/reveal-in-scroller.js";

	// The docs tree: Get started, then every section in the order the kit builds up.
	let { onnavigate }: { onnavigate?: () => void } = $props();

	const tree = [
		{
			id: "docs",
			title: "Get started",
			href: "/docs",
			categories: [
				{
					title: "",
					items: [
						{ title: "Introduction", href: "/docs" },
						{ title: "Installation", href: "/docs#install" },
						{ title: "Theming", href: "/docs#theming" },
						{ title: "Recipes", href: "/recipes" },
					],
				},
			],
		},
		...sections.map((s) => ({
			id: s.id,
			title: s.title,
			href: `/${s.id}`,
			categories: s.categories.map((c) => ({ title: c.title, items: c.items.map(itemLink) })),
		})),
	];

	const current = (href: string) => page.url.pathname === href;

	// The rail is taller than the window, so the page you're on starts below its fold.
	let nav: HTMLElement;
	$effect(() => {
		void page.url.pathname;
		const link = nav.querySelector<HTMLElement>('[aria-current="page"]');
		if (link) revealInScroller(link, "center");
	});
</script>

<nav bind:this={nav} aria-label="Library" class="flex flex-col gap-8 text-sm">
	{#each tree as section (section.id)}
		<div>
			<a
				href={section.href}
				aria-current={current(section.href) && section.id !== "docs" ? "page" : undefined}
				class={[
					"mb-1 flex h-8 items-center rounded-(--radius-lg) px-3 font-semibold transition-colors duration-(--duration-quick)",
					current(section.href) && section.id !== "docs"
						? "bg-foreground/6"
						: "hover:bg-foreground/4",
				]}
			>
				{section.title}
			</a>
			{#each section.categories as category (category.title)}
				{#if category.title}
					<p class="mt-4 mb-1 px-3 text-xs leading-5 font-medium text-foreground">
						{category.title}
					</p>
				{/if}
				<ul class="flex flex-col gap-px">
					{#each category.items as item (item.href)}
						<li>
							<a
								href={item.href}
								onclick={onnavigate}
								aria-current={current(item.href) ? "page" : undefined}
								class={[
									"flex h-8 items-center rounded-(--radius-lg) px-3 transition-colors duration-(--duration-quick)",
									current(item.href)
										? "bg-foreground/6 font-medium text-foreground"
										: "text-muted-foreground hover:bg-foreground/4 hover:text-foreground",
								]}
							>
								<span class="truncate">{item.title}</span>
							</a>
						</li>
					{/each}
				</ul>
			{/each}
		</div>
	{/each}
</nav>
