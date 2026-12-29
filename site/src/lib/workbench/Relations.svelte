<script lang="ts">
	import { SectionHeader } from "@heyramzi/ui/components/section-header";
	import { componentUrl, relationsOf, titleOf } from "#lib/workbench/kit.js";
	import LayerIcon from "#lib/workbench/LayerIcon.svelte";
	import type { AtlasItem } from "#lib/workbench/types.js";

	// What a part is built from and what uses it. Each side says which way a change travels.
	let { item }: { item: AtlasItem } = $props();

	const relations = $derived(relationsOf(item));
</script>

{#each relations as { title, count, means, none, levels } (title)}
	<section class="space-y-3">
		<div class="space-y-1">
			<SectionHeader {title} {count} countLabel="components" />
			<p class="text-xs text-pretty text-muted-foreground">{count ? means : none}</p>
		</div>
		{#each levels as level (level.layer)}
			<div class="space-y-1.5">
				<h3 class="flex items-center gap-1.5 text-xs font-medium tabular-nums">
					<LayerIcon layer={level.layer} />
					{level.title}
					<span class="font-normal text-muted-foreground">{level.parts.length}</span>
				</h3>
				<ul class="flex flex-wrap gap-1">
					{#each level.parts as { slug } (slug)}
						<li class="max-w-full min-w-0">
							<a
								href={componentUrl(slug)}
								class="flex h-7 items-center rounded-md bg-foreground/4 px-2 text-(length:--text-control) outline-none hover:bg-foreground/8 focus-visible:shadow-(--ring-focus) any-pointer-coarse:h-11 any-pointer-coarse:px-3"
							>
								<span class="truncate">{titleOf(slug)}</span>
							</a>
						</li>
					{/each}
				</ul>
			</div>
		{/each}
	</section>
{/each}
