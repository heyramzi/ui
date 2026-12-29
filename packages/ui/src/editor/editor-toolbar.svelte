<script lang="ts">
	// =========================
	// IMPORTS
	// =========================
	import type { Editor } from "@tiptap/core";
	// The preset type also loads the extensions, whose commands extend `editor.chain()`.
	import type { EditorPreset } from "#src/editor/extensions.js";
	import { keyLabel } from "#src/editor/editor-keys.js";
	import type { EditorLabels } from "#src/editor/editor-labels.js";
	import LinkField from "#src/editor/link-field.svelte";
	import { TOOL } from "#src/editor/tool-class.js";
	import { Toolbar } from "bits-ui";
	import { Button } from "#src/ui/button/index.js";
	import { Kbd } from "#src/ui/kbd/index.js";
	import * as Popover from "#src/ui/popover/index.js";
	import * as Tooltip from "#src/ui/tooltip/index.js";
	import {
		TextB,
		TextItalic,
		TextStrikethrough,
		LinkSimple,
		LinkSimpleBreak,
		ListBullets,
		ListNumbers,
		Quotes,
		VideoCamera,
	} from "phosphor-svelte";

	// =========================
	// TYPES
	// =========================
	interface Props {
		editor: Editor | null;
		/** Bumped by the parent on every transaction, so active states re-read. */
		tick: number;
		preset: EditorPreset;
		labels: EditorLabels;
		onInsertYoutube: () => void;
	}

	type Tool = {
		label: string;
		keys?: string;
		icon: typeof TextB;
		bold?: boolean;
		pressed?: boolean;
		run: () => void;
	};

	// =========================
	// PROPS
	// =========================
	let { editor: editorProp, tick, preset, labels, onInsertYoutube }: Props = $props();

	// =========================
	// CONSTANTS
	// =========================
	const LEVELS = [1, 2, 3] as const;

	// =========================
	// STATE
	// =========================
	let showLinkPopover = $state(false);
	let linkButton = $state<HTMLElement | null>(null);
	let linkContent = $state<HTMLElement | null>(null);
	let bar = $state<HTMLElement | null>(null);

	// =========================
	// DERIVED
	// =========================
	let editor: Editor | null = $derived(tick >= 0 ? editorProp : null);
	let linkActive = $derived(isActive("link"));
	let heading = $derived(LEVELS.find((level) => isActive("heading", { level }))?.toString() ?? "");

	// =========================
	// FUNCTIONS
	// =========================
	/**
	 * Active state for a toolbar button. `editor` is the same object every transaction, so a
	 * derived of it never re-runs the template; reading `tick` here does.
	 */
	function isActive(name: string, attributes?: Record<string, unknown>): boolean {
		return tick >= 0 && (editor?.isActive(name, attributes) ?? false);
	}

	/** The heading group's value: a level, or "" when the pressed one is pressed again. */
	function setHeading(value: string) {
		const level = LEVELS.find((l) => l.toString() === (value || heading));
		if (level) editor?.chain().focus().toggleHeading({ level }).run();
	}

	/** Opens the link field, or removes the link under the cursor. The editor binds Cmd+K to it. */
	export function toggleLink() {
		if (!editor) return;
		if (editor.isActive("link")) {
			editor.chain().focus().unsetLink().run();
			return;
		}
		if (showLinkPopover) {
			showLinkPopover = false;
			return;
		}
		showLinkPopover = true;
	}

	/** Alt+F10 from the text: the focus moves to the first tool. */
	export function focusFirst() {
		bar?.querySelector<HTMLElement>("button")?.focus();
	}

	/** With nothing selected, the address itself is the text. What you type next is no part of it. */
	function applyLink(href: string, typed: string) {
		if (editor?.state.selection.empty) {
			const marks = [{ type: "link", attrs: { href } }];
			editor.chain().insertContent({ type: "text", text: typed, marks }).unsetMark("link").run();
		} else editor?.chain().setLink({ href }).run();
		showLinkPopover = false;
	}

	/** Closing the field puts focus back in the text, unless a click already sent it elsewhere. */
	function returnToText(e: Event) {
		e.preventDefault();
		const active = document.activeElement;
		if (!active || active === document.body || linkContent?.contains(active)) {
			editor?.commands.focus();
		}
	}
</script>

<!-- =========================== -->
<!-- MARKUP -->
<!-- =========================== -->
{#snippet tip(label: string, keys?: string)}
	{label}
	{#if keys}<Kbd>{keyLabel(keys)}</Kbd>{/if}
{/snippet}

{#snippet tool(t: Tool)}
	<Tooltip.Root>
		<Tooltip.Trigger aria-label={t.label} aria-pressed={t.pressed} onclick={t.run}>
			{#snippet child({ props: trigger })}
				<Toolbar.Button {...trigger}>
					{#snippet child({ props })}
						<Button {...props} variant="ghost" size="sm" icon class={TOOL}>
							<t.icon aria-hidden="true" class="size-4" weight={t.bold ? "bold" : undefined} />
						</Button>
					{/snippet}
				</Toolbar.Button>
			{/snippet}
		</Tooltip.Trigger>
		<Tooltip.Content>{@render tip(t.label, t.keys)}</Tooltip.Content>
	</Tooltip.Root>
{/snippet}

<Tooltip.Provider>
	<Toolbar.Root aria-label="Formatting">
		{#snippet child({ props: root })}
			<div {...root} bind:this={bar} class="editor-toolbar">
				{#if editor}
					<Toolbar.Group
						type="single"
						class="flex items-center gap-px"
						aria-label={labels.turnInto}
						bind:value={() => heading, setHeading}
					>
						{#each LEVELS as level (level)}
							<Tooltip.Root>
								<Tooltip.Trigger aria-label={labels[`heading${level}`]}>
									{#snippet child({ props: trigger })}
										<Toolbar.GroupItem {...trigger} value={level.toString()}>
											{#snippet child({ props })}
												<Button
													{...props}
													variant="ghost"
													size="sm"
													icon
													class={[TOOL, "font-heading text-xs font-bold"]}
												>
													H{level}
												</Button>
											{/snippet}
										</Toolbar.GroupItem>
									{/snippet}
								</Tooltip.Trigger>
								<Tooltip.Content>
									{@render tip(labels[`heading${level}`], `mod+alt+${level}`)}
								</Tooltip.Content>
							</Tooltip.Root>
						{/each}
					</Toolbar.Group>

					<div class="toolbar-divider"></div>

					{@render tool({
						label: labels.bold,
						keys: "mod+B",
						icon: TextB,
						bold: true,
						pressed: isActive("bold"),
						run: () => editor?.chain().focus().toggleBold().run(),
					})}
					{@render tool({
						label: labels.italic,
						keys: "mod+I",
						icon: TextItalic,
						pressed: isActive("italic"),
						run: () => editor?.chain().focus().toggleItalic().run(),
					})}
					{@render tool({
						label: labels.strike,
						keys: "mod+shift+S",
						icon: TextStrikethrough,
						pressed: isActive("strike"),
						run: () => editor?.chain().focus().toggleStrike().run(),
					})}

					<div class="toolbar-divider"></div>

					<!-- One button that changes its job, so the toolbar's Tab stop never lands on a removed node. -->
					<Tooltip.Root>
						<Tooltip.Trigger
							aria-label={linkActive ? labels.removeLink : labels.link}
							aria-pressed={linkActive || undefined}
							aria-expanded={linkActive ? undefined : showLinkPopover}
							onclick={toggleLink}
						>
							{#snippet child({ props: trigger })}
								<Toolbar.Button {...trigger} bind:ref={linkButton}>
									{#snippet child({ props })}
										<Button {...props} variant="ghost" size="sm" icon class={TOOL}>
											{#if linkActive}
												<LinkSimpleBreak aria-hidden="true" class="size-4" />
											{:else}
												<LinkSimple aria-hidden="true" class="size-4" />
											{/if}
										</Button>
									{/snippet}
								</Toolbar.Button>
							{/snippet}
						</Tooltip.Trigger>
						<Tooltip.Content>
							{@render tip(linkActive ? labels.removeLink : labels.link, "mod+K")}
						</Tooltip.Content>
					</Tooltip.Root>

					<div class="toolbar-divider"></div>

					{@render tool({
						label: labels.bulletList,
						keys: "mod+shift+8",
						icon: ListBullets,
						pressed: isActive("bulletList"),
						run: () => editor?.chain().focus().toggleBulletList().run(),
					})}
					{@render tool({
						label: labels.orderedList,
						keys: "mod+shift+7",
						icon: ListNumbers,
						pressed: isActive("orderedList"),
						run: () => editor?.chain().focus().toggleOrderedList().run(),
					})}
					{@render tool({
						label: labels.quote,
						keys: "mod+shift+B",
						icon: Quotes,
						pressed: isActive("blockquote"),
						run: () => editor?.chain().focus().toggleBlockquote().run(),
					})}

					{#if preset === "full"}
						<div class="toolbar-divider"></div>

						{@render tool({
							label: labels.youtube,
							icon: VideoCamera,
							pressed: isActive("youtube"),
							run: onInsertYoutube,
						})}
					{/if}
				{/if}
			</div>
		{/snippet}
	</Toolbar.Root>
</Tooltip.Provider>

<Popover.Root bind:open={showLinkPopover}>
	<Popover.Content
		bind:ref={linkContent}
		customAnchor={linkButton}
		align="start"
		class="w-auto rounded-xl p-1"
		onCloseAutoFocus={returnToText}
		onInteractOutside={(e) => {
			if (linkButton?.contains(e.target as Node)) e.preventDefault();
		}}
	>
		<LinkField url="" {labels} onApply={applyLink} />
	</Popover.Content>
</Popover.Root>

<!-- =========================== -->
<!-- STYLE -->
<!-- =========================== -->
<style>
	@layer theme, base, components, utilities;

	@layer components {
		/* ---- PERSISTENT TOOLBAR ---- */
		.editor-toolbar {
			display: flex;
			overflow-x: auto;
			scrollbar-width: none;
			align-items: center;
			gap: 1px;
			padding: 6px 8px;
			border-bottom: 1px solid var(--color-border);
			background: oklch(from var(--color-muted) l c h / 0.35);
			border-top-left-radius: var(--radius-xl);
			border-top-right-radius: var(--radius-xl);
			min-height: 2.375rem;
		}

		.toolbar-divider {
			flex-shrink: 0;
			width: 1px;
			height: 1rem;
			background: var(--color-border);
			margin: 0 4px;
			opacity: 0.6;
		}
	}
</style>
