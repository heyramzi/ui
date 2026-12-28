<script lang="ts">
	/*
	 * A titled settings or content block. It is `Panel` underneath (TSK-2309):
	 * the same hairline box and 44px header as every dashboard and detail panel,
	 * with the title kept as an h3 so the page outline doesn't change.
	 */

	// =========================
	// IMPORTS
	// =========================
	import type { Snippet } from "svelte";
	import Panel from "#src/lib/panel.svelte";

	// =========================
	// TYPES
	// =========================
	interface Props {
		title: string;
		/** Controls at the far end of the header. */
		actions?: Snippet;
		/** No padding in the body, so a table runs edge to edge under the header. */
		flush?: boolean;
		class?: string;
		children: Snippet;
	}

	// =========================
	// PROPS
	// =========================
	let { title, actions, flush = false, class: className, children }: Props = $props();

	// A table's own cells start 8px in and the title 16px, so the words had two left edges.
	const TABLE_EDGES =
		"[&_:is([data-slot=table-head],[data-slot=table-cell]):not([colspan]):first-child]:ps-4 [&_:is([data-slot=table-head],[data-slot=table-cell]):not([colspan]):last-child]:pe-4";
</script>

<!-- =========================== -->
<!-- MARKUP -->
<!-- =========================== -->
<Panel
	label={title}
	heading={3}
	{actions}
	pad={!flush}
	bodyClass={flush ? TABLE_EDGES : undefined}
	class={className}
>
	{@render children()}
</Panel>
