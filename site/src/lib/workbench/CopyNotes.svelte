<script lang="ts">
	import { Check, Copy } from "phosphor-svelte";
	import { copyText } from "@heyramzi/ui/components/copy";
	import { StatusIcon } from "@heyramzi/ui/status";
	import { Button } from "@heyramzi/ui/shadcn/button";
	import { version } from "@heyramzi/ui/package.json";
	import { items, states } from "#lib/workbench/kit.js";
	import type { Verdicts } from "#lib/workbench/verdicts.svelte.js";

	let { verdicts }: { verdicts: Verdicts } = $props();

	const flagged = $derived(items.filter((item) => verdicts.stateOf(item) === "flagged").length);
	let copied = $state(false);
	let reset: ReturnType<typeof setTimeout> | undefined;

	async function copy() {
		if (!(await copyText(verdicts.toMarkdown(items, version)))) return;
		copied = true;
		clearTimeout(reset);
		reset = setTimeout(() => (copied = false), 1600);
	}
</script>

<div class="flex items-center justify-between gap-2 text-xs font-medium">
	<span class="flex items-center gap-2 tabular-nums">
		<StatusIcon statuses={states} status="flagged" size={14} />
		{flagged} flagged
	</span>
	<Button variant="outline" size="sm" disabled={!flagged} onclick={copy}>
		{#if copied}<Check aria-hidden="true" />{:else}<Copy aria-hidden="true" />{/if}
		<span aria-live="polite">{copied ? "Copied" : "Copy notes"}</span>
	</Button>
</div>
