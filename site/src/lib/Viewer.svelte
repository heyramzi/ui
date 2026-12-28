<script lang="ts">
	import DemoViewer, { exampleVariant } from "#lib/DemoViewer.svelte";
	import type { LoadedExample } from "#lib/examples/index.js";
	import type { Entry } from "#lib/registry.js";

	// A part's own demo, with its named examples as variants in the same bar.
	let { entry, examples = [] }: { entry: Entry; examples?: LoadedExample[] } = $props();

	const variants = $derived([
		{ name: "default", title: "Default", tag: entry.title, what: entry.title, entry },
		...examples.map((example) => exampleVariant(entry, example)),
	]);
</script>

<DemoViewer {variants} id={entry.slug} height={entry.height} />
