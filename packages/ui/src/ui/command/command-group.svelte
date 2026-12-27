<script lang="ts" module>
	const HEADING =
		"[&>[data-command-group-heading]]:px-2.5 [&>[data-command-group-heading]]:pt-2.5 [&>[data-command-group-heading]]:pb-1.5";

	/** A heading makes a group a section, and a section needs a rule above it. One that follows a
	 * Separator already has its line, and an untitled group stays seamless. */
	const RULE =
		"[&:not(:first-child,[data-slot=command-separator]+*)]:border-border/50 [&:not(:first-child,[data-slot=command-separator]+*)]:mt-1 [&:not(:first-child,[data-slot=command-separator]+*)]:border-t";
</script>

<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { CommandGroup as RawGroup } from "#src/shadcn/command/index.js";

	let {
		ref = $bindable(null),
		class: className,
		heading,
		...restProps
	}: ComponentProps<typeof RawGroup> = $props();
</script>

<RawGroup bind:ref {heading} class={[heading && [HEADING, RULE], className]} {...restProps} />
