<script lang="ts">
	import ui from "@heyramzi/ui/package.json";
	// These two don't export theirs, so it's read from the workspace.
	import marketing from "../../../../packages/marketing/package.json";
	import review from "../../../../packages/review/package.json";
	import * as Sidebar from "@heyramzi/ui/shadcn/sidebar";
	import { sourceUrl } from "#lib/workbench/kit.js";

	// The three packages this repo ships and the version each stands at, over its changelog.
	const packages = [
		{ folder: "ui", ...ui },
		{ folder: "review", ...review },
		{ folder: "marketing", ...marketing },
	].map(({ folder, name, version }) => ({
		name,
		version,
		href: sourceUrl(`packages/${folder}/CHANGELOG.md`),
	}));
</script>

<nav aria-label="Package versions">
	<Sidebar.Menu>
		{#each packages as { name, version, href } (name)}
			<Sidebar.MenuItem>
				<Sidebar.MenuButton size="sm" class="text-muted-foreground">
					{#snippet child({ props })}
						<a {...props} {href} target="_blank" rel="noreferrer" title="Open its changelog">
							<span class="flex-1">{name}</span>
							<span class="tabular-nums">{version}</span>
						</a>
					{/snippet}
				</Sidebar.MenuButton>
			</Sidebar.MenuItem>
		{/each}
	</Sidebar.Menu>
</nav>
