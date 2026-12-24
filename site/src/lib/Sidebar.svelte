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

<nav bind:this={nav} aria-label="Library" class="flex flex-col gap-7 text-[13px]">
	{#each tree as section (section.id)}
		<div>
			<a
				href={section.href}
				aria-current={current(section.href) && section.id !== "docs" ? "page" : undefined}
				class="-mt-0.5 mb-1.5 block px-2 py-0.5 text-sm font-semibold {current(section.href)
					? 'text-foreground'
					: 'text-foreground/90 hover:text-foreground'}"
			>
				{section.title}
			</a>
			{#each section.categories as category (category.title)}
				{#if category.title}
					<p class="mb-1 mt-3 px-2 text-2xs font-medium text-muted-foreground">
						{category.title}
					</p>
				{/if}
				<ul class="flex flex-col">
					{#each category.items as item (item.href)}
						<li>
							<a
								href={item.href}
								onclick={onnavigate}
								aria-current={current(item.href) ? "page" : undefined}
								class="block rounded-md px-2 py-1 transition-colors {current(item.href)
									? 'bg-foreground/6 font-medium text-foreground'
									: 'text-muted-foreground hover:text-foreground'}"
							>
								{item.title}
							</a>
						</li>
					{/each}
				</ul>
			{/each}
		</div>
	{/each}
</nav>
