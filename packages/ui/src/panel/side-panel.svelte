<script lang="ts" module>
	import type { PanelStat, SidePanelWidth } from "#src/panel/side-panel-types.js";
	export type { PanelStat, SidePanelWidth };
</script>

<script lang="ts">
	// =========================
	// IMPORTS
	// =========================
	import type { Snippet } from "svelte";
	import * as Sheet from "#src/ui/sheet/index.js";
	import { OpenIn, type OpenInTool } from "#src/components/open-in/index.js";
	import { CopyButton } from "#src/components/copy/index.js";
	import { TONE_TEXT, type Tone } from "#src/lib/tone.js";
	import { cn } from "#src/lib/utils.js";
	import StatusBadge from "#src/status/status-badge.svelte";
	import PopValue from "#src/charts/pop-value.svelte";

	// =========================
	// PROPS
	// =========================
	interface Props {
		open: boolean;
		/** Names the dialog for screen readers and heads the panel. */
		title: string;
		/** Merged onto the title. A short path is set `font-mono`, a subject is not. */
		titleClass?: string;
		/** The facts the record is filed under, read out under the title. */
		description?: string;
		/** Status chips, left of the action row. */
		badges?: { label: string; tone: Tone }[];
		/** Doors out to another tool. `text` replaces the tool's name on the button. */
		openIn?: { tool: OpenInTool; href: string; label: string; text?: string }[];
		/** A prompt for an AI about this record, copied on click. */
		handoff?: { value: () => string | Promise<string>; label: string; copiedLabel: string };
		/** The record's numbers, as a strip under the badges. Same place in every panel. */
		stats?: PanelStat[];
		/** Anything else the record can do, drawn last in the action row. */
		actions?: Snippet;
		/** Pinned actions. The body scrolls above it; the caller aligns the row. */
		footer?: Snippet;
		children: Snippet;
		width?: SidePanelWidth;
		/** What a screen reader calls the close button, in the app's language. */
		closeLabel?: string;
		/** The body brings its own header: the title is read out but not drawn, and
	    the body is neither padded nor scrolled by the panel. */
		bare?: boolean;
		/** Called with the new state when the close button, Escape or the overlay closes the panel. */
		onOpenChange?: (open: boolean) => void;
	}
	let {
		open = $bindable(),
		title,
		titleClass,
		description,
		badges = [],
		openIn = [],
		handoff,
		stats = [],
		actions,
		footer,
		children,
		width = "sm",
		closeLabel,
		bare = false,
		onOpenChange,
	}: Props = $props();

	// =========================
	// STATE
	// =========================
	let panel = $state<HTMLElement | null>(null);

	// =========================
	// DERIVED
	// =========================
	let hasRow = $derived(badges.length > 0 || openIn.length > 0 || Boolean(handoff || actions));
	const STAT_TONE = {
		default: "",
		muted: TONE_TEXT.neutral,
		good: TONE_TEXT.success,
		bad: TONE_TEXT.destructive,
	} as const;
	const WIDTH: Record<SidePanelWidth, string> = {
		sm: "sm:max-w-sm",
		md: "sm:max-w-md",
		lg: "sm:max-w-xl",
		xl: "sm:max-w-2xl",
		"2xl": "sm:max-w-3xl",
	};

	// =========================
	// HANDLERS
	// =========================
	// Focus goes to the panel unless a text field comes first, or the first control draws
	// a ring on a record nobody touched.
	const FIRST_CONTROL =
		'a[href], button:not([disabled]), input:not([type="hidden"]):not([disabled]), textarea:not([disabled]), select:not([disabled])';
	function onOpenAutoFocus(event: Event) {
		if (!panel || panel.querySelector(FIRST_CONTROL)?.matches("input, textarea, select")) return;
		event.preventDefault();
		panel.focus();
	}
</script>

<!-- =========================== -->
<!-- MARKUP -->
<!-- =========================== -->
<Sheet.Root bind:open {onOpenChange}>
	<Sheet.Content
		side="right"
		bind:ref={panel}
		tabindex={-1}
		floating
		{closeLabel}
		class={cn("flex w-full flex-col gap-0 overflow-hidden p-0", WIDTH[width])}
		{onOpenAutoFocus}
	>
		{#if bare}
			<Sheet.Header class="sr-only">
				<Sheet.Title>{title}</Sheet.Title>
			</Sheet.Header>
			{@render children()}
		{:else}
			<Sheet.Header class="gap-1 border-b border-border in-data-close:pe-4">
				<!-- Only the words stop short of the close button. The row and the figures under it run to
				     the panel's own edge. -->
				<Sheet.Title class={cn("pe-9 leading-snug wrap-anywhere", titleClass)}>{title}</Sheet.Title>
				{#if description}
					<Sheet.Description class="pe-9 wrap-anywhere">{description}</Sheet.Description>
				{/if}
				{#if hasRow}
					<!-- Wraps, so a long badge or a third door drops a line instead of leaving the panel. -->
					<div class="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 pt-1.5">
						<div class="flex min-w-0 flex-wrap items-center gap-2">
							{#each badges as badge (`${badge.tone}:${badge.label}`)}
								<StatusBadge tone={badge.tone}>{badge.label}</StatusBadge>
							{/each}
						</div>
						<div class="flex min-w-0 flex-wrap items-center gap-1">
							{#each openIn as door (door.href)}
								<OpenIn
									tool={door.tool}
									href={door.href}
									title={door.label}
									label={door.text}
									variant="button"
									size="sm"
								/>
							{/each}
							{#if handoff}
								<CopyButton
									agent
									value={handoff.value}
									label={handoff.label}
									copiedLabel={handoff.copiedLabel}
								/>
							{/if}
							{@render actions?.()}
						</div>
					</div>
				{/if}
				{#if stats.length > 0}
					<dl class="flex flex-wrap gap-x-6 gap-y-3 pt-3">
						{#each stats as stat (stat.label)}
							<div class="min-w-0">
								<dt class="text-xs text-muted-foreground">{stat.label}</dt>
								<dd
									class={cn(
										"text-lg leading-tight font-semibold tabular-nums",
										STAT_TONE[stat.tone ?? "default"],
									)}
								>
									<PopValue value={stat.value} />
									{#if stat.sub}
										<span class="ms-1 text-xs font-normal text-muted-foreground">{stat.sub}</span>
									{/if}
								</dd>
							</div>
						{/each}
					</dl>
				{/if}
			</Sheet.Header>

			<!-- The panel has no gap of its own, so the body gives back the margins that close one. -->
			<Sheet.Body class="mt-0 has-[+[data-slot=sheet-footer]]:mb-0">
				{@render children()}
			</Sheet.Body>

			{#if footer}
				<Sheet.Footer class="mt-0 flex-row items-center justify-end border-t border-border">
					{@render footer()}
				</Sheet.Footer>
			{/if}
		{/if}
	</Sheet.Content>
</Sheet.Root>
