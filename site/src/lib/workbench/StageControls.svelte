<script lang="ts">
	import { ArrowCounterClockwise, ArrowsIn, ArrowsOut, Moon, Sun } from "phosphor-svelte";
	import { SegmentedFilter } from "@heyramzi/ui/components/segmented";
	import { Button } from "@heyramzi/ui/shadcn/button";
	import { Kbd } from "@heyramzi/ui/shadcn/kbd";
	import { Switch } from "@heyramzi/ui/shadcn/switch";
	import { SPEEDS, WIDTHS, type StageSettings } from "#lib/workbench/stage.svelte.js";

	let { settings, examples }: { settings: StageSettings; examples: number } = $props();

	const themes = [
		{ value: "light", label: "Light", icon: Sun },
		{ value: "dark", label: "Dark", icon: Moon },
	] as const;
	const wideLabel = $derived(settings.wide ? "Show the panels" : "Hide the panels");
</script>

<!-- The most used come first, so on a phone the row scrolls the rest. -->
<Button variant="outline" size="sm" onclick={settings.replay} aria-keyshortcuts="r">
	<ArrowCounterClockwise aria-hidden="true" />
	Replay
	<Kbd aria-hidden="true" class="max-lg:hidden">R</Kbd>
</Button>
<SegmentedFilter
	options={SPEEDS}
	bind:value={settings.speed}
	ariaLabel="Speed"
	block={false}
	class="shrink-0"
/>
<SegmentedFilter
	options={themes}
	bind:value={settings.theme}
	ariaLabel="Stage theme"
	block={false}
	iconOnly
	class="shrink-0"
/>
<SegmentedFilter
	options={WIDTHS}
	bind:value={settings.width}
	ariaLabel="Width"
	block={false}
	class="shrink-0"
/>
{#if examples}
	<!-- First on a desktop, where the row holds to the right edge, so nothing else moves. -->
	<label
		class="flex shrink-0 items-center gap-2 text-xs font-medium whitespace-nowrap text-muted-foreground lg:order-first lg:mr-1 any-pointer-coarse:h-11"
	>
		<Switch size="sm" bind:checked={settings.examples} />
		All examples
	</label>
{/if}
<Button
	variant="ghost"
	size="sm"
	icon
	class="text-muted-foreground max-lg:hidden"
	aria-label={wideLabel}
	title={wideLabel}
	onclick={() => (settings.wide = !settings.wide)}
>
	{#if settings.wide}<ArrowsIn aria-hidden="true" />{:else}<ArrowsOut aria-hidden="true" />{/if}
</Button>
