<script lang="ts">
	import {
		ArrowsClockwise,
		CornersOut,
		MagnifyingGlassMinus,
		MagnifyingGlassPlus,
		Moon,
		Sun,
	} from "phosphor-svelte";
	import * as ToggleGroup from "@heyramzi/ui/shadcn/toggle-group";
	import { TooltipProvider } from "@heyramzi/ui/shadcn/tooltip";
	import { SPEEDS, WIDTHS, type StageSettings } from "#lib/workbench/stage.svelte.js";
	import ToolButton from "#lib/workbench/ToolButton.svelte";

	let { settings }: { settings: StageSettings } = $props();

	const dark = $derived(settings.theme === "dark");
</script>

{#snippet rule()}
	<span aria-hidden="true" class="mx-1 h-4 w-px shrink-0 bg-border"></span>
{/snippet}

{#snippet picks<T extends string>(
	label: string,
	options: readonly { value: T; label: string }[],
	value: T,
	pick: (value: T) => void,
)}
	<!-- Pressing the one that's on changes nothing: a stage always has a width and a speed. -->
	<ToggleGroup.Root
		type="single"
		size="sm"
		spacing={0.5}
		aria-label={label}
		class="shrink-0"
		bind:value={
			() => value,
			(next) => {
				const found = options.find((option) => option.value === next);
				if (found) pick(found.value);
			}
		}
	>
		{#each options as option (option.value)}
			<ToggleGroup.Item value={option.value} class="px-2 text-muted-foreground tabular-nums">
				{option.label}
			</ToggleGroup.Item>
		{/each}
	</ToggleGroup.Root>
{/snippet}

<TooltipProvider>
	<div
		class="absolute bottom-4 left-1/2 z-10 max-w-[calc(100%-1.5rem)] -translate-x-1/2 overflow-hidden rounded-xl bg-card shadow-raised max-lg:bottom-3"
	>
		<!-- The fade says there's more to the side on a phone. -->
		<div
			role="toolbar"
			aria-label="Stage"
			class="scroll-fade-x no-scrollbar flex items-center gap-0.5 overflow-x-auto p-1"
		>
			<ToolButton label="Zoom out" disabled={settings.closest} onclick={() => settings.step(-1)}>
				<MagnifyingGlassMinus aria-hidden="true" />
			</ToolButton>
			<ToolButton
				label="Zoom to 100%"
				icon={false}
				class="w-12 px-0 tabular-nums"
				onclick={() => (settings.zoom = 1)}
			>
				{Math.round(settings.scale * 100)}%
			</ToolButton>
			<ToolButton label="Zoom in" disabled={settings.furthest} onclick={() => settings.step(1)}>
				<MagnifyingGlassPlus aria-hidden="true" />
			</ToolButton>
			<ToolButton label="Fit the frame" onclick={() => (settings.zoom = "fit")}>
				<CornersOut aria-hidden="true" />
			</ToolButton>
			{@render rule()}
			<ToolButton label="Replay" shortcut="R" onclick={settings.replay}>
				<ArrowsClockwise aria-hidden="true" />
			</ToolButton>
			{@render picks("Speed", SPEEDS, settings.speed, (next) => (settings.speed = next))}
			{@render rule()}
			<ToolButton
				label={dark ? "Show it in light" : "Show it in dark"}
				onclick={() => (settings.theme = dark ? "light" : "dark")}
			>
				{#if dark}<Sun aria-hidden="true" />{:else}<Moon aria-hidden="true" />{/if}
			</ToolButton>
			{@render rule()}
			{@render picks("Width", WIDTHS, settings.width, (next) => (settings.width = next))}
		</div>
	</div>
</TooltipProvider>
