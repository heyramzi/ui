<script lang="ts">
	import { applyBrand, defineBrand } from "@heyramzi/ui/brand";
	import { SegmentedFilter } from "@heyramzi/ui/components/segmented";
	import { brands as named } from "#lib/demo-brands.js";

	// The other brands only move the accent. This one moves the surfaces, lines and text too.
	const sand = defineBrand({
		colors: {
			brand: "oklch(0.5 0.12 45)",
			brandOnDark: "oklch(0.78 0.11 60)",
			primary: "oklch(0.32 0.05 45)",
			primaryOnDark: "oklch(0.9 0.04 75)",
			surfaceLight: "oklch(0.99 0.008 85)",
			lineLight: "oklch(0.88 0.025 80)",
			ink: "oklch(0.17 0.015 55)",
			surface: "oklch(0.225 0.018 55)",
			line: "oklch(0.32 0.022 55)",
			raised: "oklch(0.27 0.02 55)",
			paper: "oklch(0.96 0.012 80)",
		},
		vars: {
			"--brand-canvas-light": "oklch(0.945 0.022 80)",
			"--gray-300": "oklch(0.84 0.02 75)",
			"--gray-700": "oklch(0.45 0.035 55)",
			"--gray-900": "oklch(0.2 0.025 50)",
		},
	});
	const brands = [...named.filter(({ name }) => name !== "Emerald"), { name: "Sand", brand: sand }];
	const options = brands.map(({ name }) => ({ value: name, label: name }));

	let picked = $state("Neutral");

	$effect(() => {
		const brand = brands.find(({ name }) => name === picked)?.brand;
		if (brand) return applyBrand(brand);
	});

	const groups = [
		{
			title: "Set by your app",
			note: "Pick a brand and watch these change.",
			colors: [
				{ token: "brand", use: "Links, focus, first chart colour" },
				{ token: "primary", use: "The main button" },
				{ token: "background", use: "The page" },
				{ token: "card", use: "Cards and menus" },
				{ token: "border", use: "Lines" },
				{ token: "foreground", use: "Text" },
				{ token: "muted-foreground", use: "Quieter text" },
			],
		},
		{
			title: "Utility",
			note: "These stay the same in every app, so red always means a problem.",
			colors: [
				{ token: "cat-red", use: "Error, delete" },
				{ token: "cat-amber", use: "Warning" },
				{ token: "cat-green", use: "Success, chart 4" },
				{ token: "cat-blue", use: "Info, chart 2" },
				{ token: "cat-orange", use: "Tags, chart 3" },
				{ token: "cat-pink", use: "Tags, chart 5" },
				{ token: "cat-teal", use: "Tags, chart 6" },
				{ token: "cat-purple", use: "Tags" },
			],
		},
	];
</script>

<div class="@container flex w-full max-w-3xl flex-col gap-8">
	<SegmentedFilter {options} bind:value={picked} ariaLabel="Brand" />
	{#each groups as group (group.title)}
		<section>
			<h3 class="text-sm font-medium">{group.title}</h3>
			<p class="mb-3 text-sm text-muted-foreground">{group.note}</p>
			<ul class="grid grid-cols-1 gap-2 @sm:grid-cols-2 @2xl:grid-cols-4">
				{#each group.colors as { token, use } (token)}
					<li class="flex items-center gap-3 rounded-xl border border-border bg-card p-2">
						<span
							class="size-10 shrink-0 rounded-lg border border-border forced-color-adjust-none"
							style:background="var(--color-{token})"
						></span>
						<span class="min-w-0">
							<code class="block font-mono text-xs">--{token}</code>
							<span class="block text-xs text-pretty text-muted-foreground">{use}</span>
						</span>
					</li>
				{/each}
			</ul>
		</section>
	{/each}
</div>
