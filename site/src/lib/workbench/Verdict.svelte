<script lang="ts">
	import { untrack } from "svelte";
	import { Check, Flag } from "phosphor-svelte";
	import { StatusBadge } from "@heyramzi/ui/status";
	import { Button } from "@heyramzi/ui/shadcn/button";
	import { Kbd } from "@heyramzi/ui/shadcn/kbd";
	import { Textarea } from "@heyramzi/ui/shadcn/textarea";
	import { focusAfterRender } from "@heyramzi/ui/lib/focus.js";
	import { states } from "#lib/workbench/kit.js";
	import type { AtlasItem } from "#lib/workbench/types.js";
	import type { Verdicts } from "#lib/workbench/verdicts.svelte.js";

	// One component's verdict. The page keys it, so the draft starts from this one's saved note.
	let {
		item,
		verdicts,
		seen,
		onapprove,
		onnext,
	}: {
		item: AtlasItem;
		verdicts: Verdicts;
		/** How the stage is set right now. */
		seen: string;
		onapprove: () => void;
		onnext: () => void;
	} = $props();

	const verdict = $derived(verdicts.of(item.slug));
	const status = $derived(verdicts.stateOf(item));
	const flagged = $derived(status === "flagged");

	// `set` trims, so the field keeps its own copy, or it would eat the space being typed.
	let draft = $state(untrack(() => verdicts.of(item.slug)?.note ?? ""));
	let root: HTMLElement;

	export function flag() {
		verdicts.set(item, "flagged", draft, seen);
		void focusAfterRender(root, "textarea");
	}

	function save() {
		verdicts.set(item, "flagged", draft, verdict?.seen ?? seen);
	}

	function clear() {
		draft = "";
		verdicts.clear(item.slug);
	}

	function onkeydown(event: KeyboardEvent) {
		if (event.key === "Escape") (event.currentTarget as HTMLElement).blur();
		if (event.key !== "Enter" || !(event.metaKey || event.ctrlKey)) return;
		event.preventDefault();
		onnext();
	}
</script>

<section bind:this={root} aria-label="Verdict" class="space-y-3">
	<div class="grid grid-cols-2 gap-2">
		<Button size="lg" onclick={onapprove} aria-keyshortcuts="a">
			<Check aria-hidden="true" weight="bold" />
			Approve
			<Kbd aria-hidden="true" class="ml-auto max-lg:hidden">A</Kbd>
		</Button>
		<Button
			size="lg"
			variant={flagged ? "destructive" : "outline"}
			aria-pressed={flagged}
			aria-keyshortcuts="f"
			onclick={flag}
		>
			<Flag aria-hidden="true" weight={flagged ? "fill" : "bold"} />
			Flag
			<Kbd aria-hidden="true" class="ml-auto max-lg:hidden">F</Kbd>
		</Button>
	</div>

	{#if flagged}
		<div
			class="space-y-2 transition-[opacity,translate] duration-quick ease-smooth-out motion-reduce:transition-none starting:-translate-y-1 starting:opacity-0"
		>
			<Textarea
				bind:value={draft}
				oninput={save}
				{onkeydown}
				aria-label="Note"
				placeholder="What needs fixing"
				rows={3}
			/>
			<div class="flex justify-end">
				<Button size="sm" variant="outline" onclick={onnext} aria-keyshortcuts="Meta+Enter">
					Next
					<Kbd aria-hidden="true" class="max-lg:hidden">⌘↵</Kbd>
				</Button>
			</div>
		</div>
	{/if}

	{#if verdict}
		<div class="flex min-w-0 items-center gap-2 text-xs text-muted-foreground">
			<StatusBadge statuses={states} {status} />
			<span class="min-w-0 flex-1 truncate tabular-nums" title={verdict.seen}>{verdict.seen}</span>
			<Button variant="ghost" size="sm" onclick={clear}>Clear</Button>
		</div>
		{#if status === "changed" && verdict.note}
			<p class="text-(length:--text-control) text-pretty text-muted-foreground">{verdict.note}</p>
		{/if}
	{/if}
</section>
