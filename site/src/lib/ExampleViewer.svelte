<script lang="ts">
	import DemoViewer, { exampleVariant } from "#lib/DemoViewer.svelte";
	import type { LoadedExample } from "#lib/examples/index.js";
	import type { Entry } from "#lib/registry.js";

	// Viewer's slimmer sibling for one named example. Its prompt carries this file and the part's source.
	let { entry, example }: { entry: Entry; example: LoadedExample } = $props();
</script>

<DemoViewer variants={[exampleVariant(entry, example)]} height={176} label="{example.title} view" />
