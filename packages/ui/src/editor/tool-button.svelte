<script lang="ts">
	import { Toolbar } from "bits-ui";
	import type { TextB } from "phosphor-svelte";
	import type { ClassValue } from "svelte/elements";
	import { keyLabel } from "#src/editor/editor-keys.js";
	import { TOOL } from "#src/editor/tool-class.js";
	import { Button } from "#src/ui/button/index.js";
	import { Kbd } from "#src/ui/kbd/index.js";
	import * as Tooltip from "#src/ui/tooltip/index.js";

	interface Props {
		label: string;
		/** The shortcut, shown in the tooltip after the label. */
		keys?: string;
		icon: typeof TextB;
		bold?: boolean;
		/** Left out for a tool that acts once and has no on state. */
		pressed?: boolean;
		class?: ClassValue;
		run: () => void;
	}

	let { label, keys, icon: Icon, bold = false, pressed, class: className, run }: Props = $props();
</script>

<!-- One icon in any of the editor's toolbars. Its toolbar gives it the arrow keys. -->
<Tooltip.Root>
	<Tooltip.Trigger aria-label={label} aria-pressed={pressed} onclick={run}>
		{#snippet child({ props: trigger })}
			<Toolbar.Button {...trigger}>
				{#snippet child({ props })}
					<Button {...props} variant="ghost" size="sm" icon class={[TOOL, className]}>
						<Icon aria-hidden="true" class="size-4" weight={bold ? "bold" : undefined} />
					</Button>
				{/snippet}
			</Toolbar.Button>
		{/snippet}
	</Tooltip.Trigger>
	<Tooltip.Content>
		{label}
		{#if keys}<Kbd>{keyLabel(keys)}</Kbd>{/if}
	</Tooltip.Content>
</Tooltip.Root>
