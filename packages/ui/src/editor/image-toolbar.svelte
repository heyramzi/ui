<script lang="ts">
	// =========================
	// IMPORTS
	// =========================
	import { Toolbar } from "bits-ui";
	import ToolButton from "#src/editor/tool-button.svelte";
	import { topLayer } from "#src/editor/top-layer.js";
	import * as Popover from "#src/ui/popover/index.js";
	import { Separator } from "#src/ui/separator/index.js";
	import * as Tooltip from "#src/ui/tooltip/index.js";
	import { Trash, TextAlignLeft, TextAlignCenter, TextAlignRight } from "phosphor-svelte";

	// =========================
	// TYPES
	// =========================
	interface Props {
		/** The image the toolbar floats over. */
		anchor: HTMLElement | null;
		open: boolean;
		onAlign: (align: "left" | "center" | "right") => void;
		onDelete: () => void;
	}

	type Tool = {
		label: string;
		icon: typeof Trash;
		run: () => void;
	};

	// =========================
	// PROPS
	// =========================
	let { anchor, open = $bindable(), onAlign, onDelete }: Props = $props();

	// =========================
	// CONSTANTS
	// =========================
	const ALIGN: Tool[] = [
		{ label: "Align left", icon: TextAlignLeft, run: () => onAlign("left") },
		{ label: "Align center", icon: TextAlignCenter, run: () => onAlign("center") },
		{ label: "Align right", icon: TextAlignRight, run: () => onAlign("right") },
	];

	// =========================
	// STATE
	// =========================
	let content = $state<HTMLElement | null>(null);

	// =========================
	// FUNCTIONS
	// =========================
	/** Tab or Alt+F10 in the text: the focus moves to the first tool. */
	export function focusFirst() {
		content?.querySelector<HTMLElement>("button")?.focus();
	}

	/** Esc from inside the toolbar goes back to the text, which still holds the image selected. */
	function returnToText(e: Event) {
		e.preventDefault();
		const active = document.activeElement;
		if (!active || active === document.body || content?.contains(active)) {
			anchor?.closest<HTMLElement>("[contenteditable='true']")?.focus();
		}
	}
</script>

<!-- =========================== -->
<!-- MARKUP -->
<!-- =========================== -->
<!-- Not portaled, so a press in it is still a press in the editor. Focus stays in the text when it opens. -->
<Popover.Root bind:open>
	<Popover.Content
		{@attach topLayer}
		bind:ref={content}
		customAnchor={anchor}
		side="top"
		sideOffset={6}
		trapFocus={false}
		portalProps={{ disabled: true }}
		onOpenAutoFocus={(e) => e.preventDefault()}
		onCloseAutoFocus={returnToText}
		class="flex w-max items-center gap-px rounded-xl p-1"
	>
		{#snippet child({ props, wrapperProps })}
			<div {...wrapperProps}>
				<!-- Esc closes the toolbar itself here; left to Bits, the first one only shuts the tooltip. -->
				<Toolbar.Root
					{...props}
					aria-label="Image"
					onkeydown={(e: KeyboardEvent) => {
						if (e.key === "Escape") open = false;
					}}
				>
					{#snippet child({ props: root })}
						<Tooltip.Provider>
							<div {...root}>
								{#each ALIGN as t (t.label)}
									<ToolButton {...t} />
								{/each}
								<Separator orientation="vertical" class="mx-1 h-4 self-center" />
								<ToolButton
									label="Delete image"
									icon={Trash}
									class="hover:bg-destructive/10 hover:text-destructive-ink"
									run={onDelete}
								/>
							</div>
						</Tooltip.Provider>
					{/snippet}
				</Toolbar.Root>
			</div>
		{/snippet}
	</Popover.Content>
</Popover.Root>
