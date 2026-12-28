<script lang="ts" generics="TGroup">
	// =========================
	// IMPORTS
	// =========================
	import { untrack, type Snippet } from "svelte";
	import { SvelteSet } from "svelte/reactivity";
	import { Accordion } from "bits-ui";
	import { CaretDown, Plus } from "phosphor-svelte";
	import { cn } from "#src/lib/utils.js";
	import GroupHead from "#src/components/work-parts/group-head.svelte";
	import { workLooks } from "#src/components/work-parts/looks.js";
	import WorkWell from "#src/components/work-parts/work-well.svelte";

	// =========================
	// TYPES
	// =========================
	interface Props {
		groups: TGroup[];
		getKey: (group: TGroup) => string;
		defaultCollapsed?: string[];
		/** WHY: a page that drives its own keyboard cursor has to know which rows
		    are on screen, and the collapsed set is the only thing that says so. */
		onCollapsedChange?: (keys: string[]) => void;
		header: Snippet<[TGroup, { collapsed: boolean }]>;
		/** Controls beside the header, outside its toggle button so a click on
		    one doesn't collapse the group. Shown on hover of the header row. */
		actions?: Snippet<[TGroup]>;
		rows: Snippet<[TGroup]>;
		/** A count beside the header, in a small pill. Leave it out when the header draws its own. */
		getCount?: (group: TGroup) => number;
		/** Shows an add button at the end of the header row. */
		onAdd?: (group: TGroup) => void;
		/** The add button's accessible name. */
		addLabel?: string;
		/** Drops the wells, for groups inside a surface that is grey already, such as a rail. */
		flat?: boolean;
		class?: string;
		onGroupDragOver?: (e: DragEvent, group: TGroup) => void;
		onGroupDragLeave?: (e: DragEvent) => void;
		onGroupDrop?: (e: DragEvent, group: TGroup) => void;
	}

	// =========================
	// PROPS
	// =========================
	let {
		groups,
		getKey,
		defaultCollapsed = [],
		onCollapsedChange,
		header,
		actions,
		rows,
		getCount,
		onAdd,
		addLabel = "Add",
		flat = false,
		class: className,
		onGroupDragOver,
		onGroupDragLeave,
		onGroupDrop,
	}: Props = $props();

	// =========================
	// STATE
	// =========================
	// WHY the collapsed set stays the truth and not the accordion's open list: a group that
	// leaves `groups` and comes back keeps its fold.
	const collapsed = new SvelteSet<string>(untrack(() => defaultCollapsed));
	const uid = $props.id();

	// =========================
	// DERIVED
	// =========================
	let openKeys = $derived(groups.map(getKey).filter((key) => !collapsed.has(key)));

	// =========================
	// FUNCTIONS
	// =========================
	function setOpen(next: string[]) {
		for (const group of groups) {
			const key = getKey(group);
			if (next.includes(key)) collapsed.delete(key);
			else collapsed.add(key);
		}
		onCollapsedChange?.([...collapsed]);
	}
</script>

<!-- =========================== -->
<!-- MARKUP -->
<!-- =========================== -->
{#snippet groupParts(group: TGroup, key: string, rowsId: string)}
	{const isCollapsed = $derived(collapsed.has(key))}
	<!-- In a well the head sits on its grey. Flat, a quiet band makes it the group's lid without a
	     border, and the tint is on the foreground: bg-muted vanishes on the canvas. -->
	<div
		class={cn(
			"group/header hover-row flex items-center gap-1 transition-colors duration-quick ease-smooth-out motion-reduce:transition-none any-pointer-coarse:min-h-11",
			flat ? "min-h-8 rounded-lg bg-foreground/4 hover:bg-foreground/6" : "min-h-10",
		)}
	>
		<!-- No Accordion.Header: it would make every group lid a heading. -->
		<Accordion.Trigger
			class={cn(
				"flex min-w-0 flex-1 cursor-pointer items-center gap-2 self-stretch px-2.5 text-left outline-none focus-visible:shadow-[var(--ring-focus)]",
				flat ? "rounded-lg" : "my-1 rounded-xl hover:bg-foreground/4",
			)}
			aria-controls={rowsId}
		>
			<!-- The accordion chevron: it turns on the fast step and holds still under
			     reduced motion, where the open state is aria-expanded and the rows. -->
			<CaretDown
				aria-hidden="true"
				class={cn(
					"size-3.5 shrink-0 text-muted-foreground transition-transform duration-fast ease-smooth-out motion-reduce:transition-none",
					isCollapsed && "-rotate-90",
				)}
			/>
			<!-- h-auto: the band sets the height, so a tall header still grows it. -->
			<GroupHead count={getCount?.(group)} class="h-auto">
				{#snippet title()}
					{@render header(group, { collapsed: isCollapsed })}
				{/snippet}
			</GroupHead>
		</Accordion.Trigger>
		{#if actions}
			<div class="row-action flex shrink-0 items-center gap-1 pe-1">
				{@render actions(group)}
			</div>
		{/if}
		{#if onAdd}
			<button
				type="button"
				class="t-press me-1 grid size-6 shrink-0 place-items-center rounded-sm text-muted-foreground transition-colors duration-quick ease-smooth-out outline-none hover:bg-foreground/6 hover:text-foreground focus-visible:shadow-[var(--ring-focus)] motion-reduce:transition-none any-pointer-coarse:size-11"
				aria-label={addLabel}
				onclick={() => onAdd(group)}
			>
				<Plus class="size-3.5" weight="bold" aria-hidden="true" />
			</button>
		{/if}
	</div>

	<!-- bits-ui keeps a closed panel in the DOM, hidden. The rows stay unmounted, so a
	     folded group of 200 rows costs nothing. -->
	<Accordion.Content id={rowsId}>
		{#if !isCollapsed}
			{#if flat}
				{@render rows(group)}
			{:else}
				<!-- The clip rounds the first and last row. What a row opens is portalled, so it stays whole. -->
				<div class={cn("mb-1.5 overflow-clip", workLooks.panel)}>{@render rows(group)}</div>
			{/if}
		{/if}
	</Accordion.Content>
{/snippet}

<Accordion.Root
	type="multiple"
	bind:value={() => openKeys, setOpen}
	class={cn("flex w-full flex-col", flat ? "gap-4" : "gap-2", className)}
>
	{#each groups as group, index (getKey(group))}
		{const key = $derived(getKey(group))}
		{const rowsId = $derived(`${uid}-rows-${index}`)}
		<!-- Groups part by space, not a rule: the head already marks where one starts
		     (DESIGN.md rule 19). -->
		<Accordion.Item
			value={key}
			role={onGroupDragOver || onGroupDrop ? "group" : undefined}
			ondragover={onGroupDragOver ? (e) => onGroupDragOver(e, group) : undefined}
			ondragleave={onGroupDragLeave}
			ondrop={onGroupDrop ? (e) => onGroupDrop(e, group) : undefined}
		>
			{#if flat}
				{@render groupParts(group, key, rowsId)}
			{:else}
				<WorkWell scrolls={false} class="px-1.5">
					{@render groupParts(group, key, rowsId)}
				</WorkWell>
			{/if}
		</Accordion.Item>
	{/each}
</Accordion.Root>

<!-- No entrance motion. Four stacked animations made the last group of a
     40-row board arrive two seconds late. Working surfaces don't animate in. -->
<!-- Flat groups never clip, so what a row opens in place shows whole. -->
