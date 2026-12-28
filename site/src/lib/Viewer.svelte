<script lang="ts" module>
	import type { Control } from "#lib/playground/controls.js";

	/** The settings a part's page opens on, worked out at build time. `more` wait behind a button. */
	export type Settings = {
		rows: { name: string; label: string; kind: Control["kind"] }[];
		more: boolean;
	};
</script>

<script lang="ts">
	import type { Component, ComponentProps } from "svelte";
	import DemoViewer, { exampleVariant } from "#lib/DemoViewer.svelte";
	import type { LoadedExample } from "#lib/examples/index.js";
	import type Customize from "#lib/playground/Customize.svelte";
	import CustomizeShell from "#lib/playground/CustomizeShell.svelte";
	import Play from "#lib/playground/Play.svelte";
	import type { Playground } from "#lib/playground/playground.svelte.js";
	import type { Entry } from "#lib/registry.js";

	// A part's own demo, with its named examples as variants in the same bar and its settings under
	// the preview. The demo stays until a setting is turned.
	let {
		entry,
		examples = [],
		settings = null,
	}: { entry: Entry; examples?: LoadedExample[]; settings?: Settings | null } = $props();

	const DEFAULT = "default";
	let picked = $state<string>();
	let loaded = $state.raw<{
		playground: Playground;
		Customize: Component<ComponentProps<typeof Customize>>;
	} | null>();

	// The controls and the sliders behind them come after the page is up.
	$effect(() => {
		if (!settings) return;
		let left = false;
		void Promise.all([
			import("#lib/playground/open.js"),
			import("#lib/playground/Customize.svelte"),
		])
			.then(async ([{ openPlayground }, { default: Customize }]) => {
				const playground = await openPlayground(entry.slug, new URLSearchParams());
				if (!left) loaded = playground && { playground, Customize };
			})
			.catch(() => {
				// The page reads fine without the panel, so a chunk that didn't load takes it away.
				if (!left) loaded = null;
			});
		return () => (left = true);
	});

	const playground = $derived(loaded?.playground);
	const turned = $derived(playground?.changed.length ? playground : undefined);

	const variants = $derived([
		{
			name: DEFAULT,
			title: "Default",
			tag: entry.title,
			what: entry.title,
			entry: turned ? { ...entry, source: turned.code.trim() } : entry,
			prompt: turned?.prompt,
			live: turned && live,
		},
		...examples.map((example) => exampleVariant(entry, example)),
	]);
	const shown = $derived(variants.find((variant) => variant.name === picked) ?? variants[0]);

	// A setting belongs to the part itself, so turning one leaves the example that was on show.
	$effect(() => {
		if (playground?.query) picked = DEFAULT;
	});
</script>

{#snippet live()}
	{#if playground}<Play {playground} />{/if}
{/snippet}

{#snippet customize()}
	<div class="p-4 sm:px-5">
		{#if loaded && settings}
			<loaded.Customize
				playground={loaded.playground}
				lead={settings.rows.map((setting) => setting.name)}
				code={shown.entry.source}
			/>
		{:else if settings}
			<CustomizeShell {...settings} />
		{/if}
	</div>
{/snippet}

<DemoViewer
	{variants}
	id={entry.slug}
	height={entry.height}
	bind:picked
	below={settings && loaded !== null ? customize : undefined}
/>
