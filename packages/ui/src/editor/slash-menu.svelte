<script lang="ts">
	// =========================
	// IMPORTS
	// =========================
	import type { EditorLabels } from "#src/editor/editor-labels.js";
	import { groupSlashItems, type SlashItem } from "#src/editor/slash-items.js";
	import { topLayer } from "#src/editor/top-layer.js";
	import { revealInScroller } from "#src/lib/reveal-in-scroller.js";
	import { menuItemClass, menuLabelClass } from "#src/ui/menu-classes.js";
	import * as Popover from "#src/ui/popover/index.js";

	// =========================
	// TYPES
	// =========================
	interface Props {
		/** The listbox id. Option `i` is `${id}-${i}`, which the text points at while it's highlighted. */
		id: string;
		open: boolean;
		/** Where the slash sits in the window. */
		anchor: { getBoundingClientRect: () => DOMRect } | null;
		items: SlashItem[];
		labels: EditorLabels;
		selectedIndex: number;
		onSelect: (item: SlashItem) => void;
		onClose: () => void;
	}

	// =========================
	// PROPS
	// =========================
	let {
		id,
		open,
		anchor,
		items,
		labels,
		selectedIndex = $bindable(),
		onSelect,
		onClose,
	}: Props = $props();

	// =========================
	// CONSTANTS
	// =========================
	// One row is lit: the picked one. A pointer resting on the list doesn't light a second.
	const ROW = [
		menuItemClass({ block: true }),
		"h-8 gap-2 text-left any-pointer-coarse:h-11",
		"hover:not-aria-selected:bg-transparent aria-selected:bg-accent aria-selected:text-accent-foreground",
		// High contrast mode drops the fill, so the picked row takes the system's own highlight.
		"forced-colors:outline-none forced-colors:aria-selected:forced-color-adjust-none forced-colors:aria-selected:bg-[Highlight] forced-colors:aria-selected:text-[HighlightText] forced-colors:aria-selected:*:text-[HighlightText]!",
	];

	// =========================
	// STATE
	// =========================
	let content = $state<HTMLElement | null>(null);

	// =========================
	// DERIVED
	// =========================
	let groups = $derived(groupSlashItems(items, labels));

	// =========================
	// EFFECTS
	// =========================
	// The first row brings its heading with it, the last one the panel's bottom edge.
	$effect(() => {
		if (!open || !content) return;
		if (selectedIndex === 0 || selectedIndex === items.length - 1) {
			content.scrollTop = selectedIndex === 0 ? 0 : content.scrollHeight;
			return;
		}
		const row = document.getElementById(`${id}-${selectedIndex}`);
		if (row) revealInScroller(row);
	});
</script>

<!-- =========================== -->
<!-- MARKUP -->
<!-- =========================== -->
<!-- Not portaled, so a press in the menu is still a press in the editor. Focus stays in the text. -->
<Popover.Root
	bind:open={
		() => open,
		(next) => {
			if (!next) onClose();
		}
	}
>
	<Popover.Content
		{@attach topLayer}
		{id}
		bind:ref={content}
		customAnchor={anchor}
		side="bottom"
		align="start"
		sideOffset={6}
		trapFocus={false}
		portalProps={{ disabled: true }}
		onOpenAutoFocus={(e) => e.preventDefault()}
		onCloseAutoFocus={(e) => e.preventDefault()}
		class="max-h-[min(20rem,var(--bits-floating-available-height,100svh))] w-64 scroll-py-1 rounded-xl p-1"
	>
		{#snippet child({ props, wrapperProps })}
			<div {...wrapperProps}>
				{#if items.length > 0}
					<div
						{...props}
						role="listbox"
						tabindex="-1"
						aria-label={labels.commands}
						onmousedown={(e) => e.preventDefault()}
					>
						{#each groups as group (group.id)}
							<div role="group" aria-labelledby="{id}-{group.id}" class="not-first:mt-1.5">
								<div id="{id}-{group.id}" class={menuLabelClass}>{group.label}</div>
								{#each group.items as item (item.id)}
									{const index = $derived(items.indexOf(item))}
									<button
										id="{id}-{index}"
										type="button"
										role="option"
										tabindex="-1"
										aria-selected={index === selectedIndex}
										class={ROW}
										onclick={() => onSelect(item)}
										onpointermove={() => (selectedIndex = index)}
									>
										<item.icon aria-hidden="true" class="text-muted-foreground" />
										<span class="min-w-0 flex-1 truncate">{item.label}</span>
										{#if item.mark}
											<span aria-hidden="true" class="font-mono text-xs text-muted-foreground">
												{item.mark}
											</span>
										{/if}
									</button>
								{/each}
							</div>
						{/each}
					</div>
				{:else}
					<div {...props} role="status" aria-label={undefined}>
						<p class="px-1.5 py-1.5 text-sm text-muted-foreground">{labels.noResults}</p>
					</div>
				{/if}
			</div>
		{/snippet}
	</Popover.Content>
</Popover.Root>
