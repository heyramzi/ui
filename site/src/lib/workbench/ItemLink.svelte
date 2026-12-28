<script lang="ts" module>
	/** Why a tile is lit while another one is pointed at. */
	export type Relation = "self" | "uses" | "usedBy" | "hit";
</script>

<script lang="ts">
	import { StatusIcon } from "@heyramzi/ui/status";
	import { TONE_TEXT } from "@heyramzi/ui/lib/tone.js";
	import { cn } from "@heyramzi/ui/lib/utils.js";
	import { reviewUrl, SEVERITY, states, titleOf, worstOf } from "#lib/workbench/kit.js";
	import type { AtlasItem } from "#lib/workbench/types.js";
	import type { State } from "#lib/workbench/verdicts.svelte.js";

	// One component as a tile on the map and in the inspector, tinted by its state.
	let {
		item,
		state,
		relation,
		dim = false,
	}: {
		item: AtlasItem;
		state: State;
		relation?: Relation;
		dim?: boolean;
	} = $props();

	const TINT: Record<State, string> = {
		unreviewed: "bg-foreground/4 hover:bg-foreground/8",
		approved: "bg-success/12 hover:bg-success/20",
		flagged: "bg-destructive/12 hover:bg-destructive/20",
		changed: "bg-warning/14 hover:bg-warning/22",
	};
	const LIT: Record<Relation, string> = {
		self: "bg-foreground text-background hover:bg-foreground",
		uses: "bg-info/16 inset-ring inset-ring-info hover:bg-info/16",
		usedBy: "bg-foreground/8 inset-ring inset-ring-foreground/60 hover:bg-foreground/8",
		hit: "bg-foreground/8 inset-ring inset-ring-foreground/60 hover:bg-foreground/8",
	};

	const breaks = $derived(item.findings.length);
	const worst = $derived(worstOf(item.findings));
</script>

<a
	href={reviewUrl(item.slug)}
	data-slug={item.slug}
	title={titleOf(item.slug)}
	class={cn(
		"flex h-8 min-w-0 items-center gap-2 rounded-md px-2 text-(length:--text-control) outline-none focus-visible:shadow-(--ring-focus) any-pointer-coarse:h-11",
		"transition-[opacity,background-color] duration-quick ease-smooth-out motion-reduce:transition-none",
		TINT[state],
		relation && LIT[relation],
		dim && "opacity-30",
	)}
>
	<StatusIcon statuses={states} status={state} size={12} animate={false} />
	<span class="min-w-0 flex-1 truncate">{titleOf(item.slug)}</span>
	<span class="sr-only">, {states.label(state)}</span>
	{#if breaks && worst}
		<span
			class={cn(
				"text-2xs font-medium tabular-nums",
				relation === "self" ? "text-background" : TONE_TEXT[SEVERITY[worst].tone],
			)}
		>
			{breaks}<span class="sr-only">{breaks === 1 ? " break" : " breaks"}</span>
		</span>
	{/if}
</a>
