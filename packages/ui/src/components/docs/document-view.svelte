<script lang="ts">
	// =========================
	// IMPORTS
	// =========================
	import type { Component, Snippet } from "svelte";
	import DocPage from "#src/components/docs/doc-page.svelte";
	import DocumentBody from "#src/components/docs/document-body.svelte";
	import type { DocHeading } from "#src/components/docs/scroll-spy.svelte.js";

	// =========================
	// TYPES
	// =========================
	interface Props {
		title: string;
		/** Breadcrumb, as a reader would say it: "Marketing / Reports". */
		section?: string;
		/** Already worded and localised: "Updated 30 Jul 2026". */
		updated?: string;
		icon?: Component<{
			class?: string;
			weight?: "bold";
			"aria-hidden"?: boolean | "true" | "false";
		}>;
		actions?: Snippet;
		/** The body's h2s, anchored by id, for the "On this page" rail. */
		headings?: DocHeading[];
		contentsLabel: string;
		/** The rendered body. Trusted HTML from the consumer's own parser, never user input. */
		html: string;
		/** Changes when another document is shown: the pane returns to the top and the body re-enters. */
		resetKey: string;
		measure?: "prose" | "wide";
		/** Runs on the body after every swap (icons, diagrams). Returns its cleanup. */
		enhance?: (root: HTMLElement) => void | (() => void);
		class?: string;
	}

	// =========================
	// PROPS
	// =========================
	let {
		title,
		section,
		updated,
		icon,
		actions,
		headings = [],
		contentsLabel,
		html,
		resetKey,
		measure = "prose",
		enhance,
		class: className = "",
	}: Props = $props();
</script>

<!-- =========================== -->
<!-- MARKUP -->
<!-- =========================== -->
<!-- Inline, not framed: a link is an ordinary anchor, so the router swaps only this body. -->
<DocPage
	{title}
	{section}
	{updated}
	{icon}
	{actions}
	{headings}
	{contentsLabel}
	{resetKey}
	{measure}
>
	{#key resetKey}
		<DocumentBody {html} {enhance} class="t-enter {className}" />
	{/key}
</DocPage>
