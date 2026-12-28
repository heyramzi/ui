<script lang="ts">
	import { componentSources } from "#lib/component-sources.js";
	import DemoViewer from "#lib/DemoViewer.svelte";
	import type { GuideDemo } from "#lib/guides/types.js";
	import { cardOf } from "#lib/nav.js";

	// A live part inside a guide: the viewer a part's own page has, on one example.
	let { demo }: { demo: GuideDemo } = $props();

	const card = $derived(cardOf(demo.part));
	const variant = $derived({
		name: demo.part,
		title: demo.title,
		tag: demo.title,
		what: `${demo.title} for ${card.title}`,
		entry: {
			...card,
			title: `${card.title}: ${demo.title}`,
			component: demo.component,
			source: demo.source,
			sourceFiles: componentSources[demo.part] ?? [],
		},
	});
</script>

<!-- The demo reads at the page's own size, where a guide's text runs larger. -->
<div class="text-sm leading-normal text-foreground">
	<DemoViewer variants={[variant]} height={320} label="{demo.title} view" />
</div>
