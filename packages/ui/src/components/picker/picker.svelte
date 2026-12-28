<script lang="ts" generics="V extends string">
	import { untrack, type Snippet } from "svelte";
	import type { Command as CommandPrimitive } from "bits-ui";
	import * as Command from "#src/ui/command/index.js";
	import * as Popover from "#src/ui/popover/index.js";
	import { cn } from "#src/lib/utils.js";
	import type { PickerGroup, PickerOption } from "#src/components/picker/types.js";

	/**
	 * One menu for every "pick one of these" in the app: priority, person, week,
	 * goal, status. It's the Command palette at popover scale, same keys.
	 */
	// It replaced four pickers in one sidebar, each built differently. Only one
	// had search, only one had arrow keys, and the check mark sat in three places.

	interface Props {
		/** Flat list. Mutually exclusive with `groups`. */
		options?: PickerOption<V>[];
		/** Titled runs, when the menu has a shape worth naming. */
		groups?: PickerGroup<V>[];
		/** An array checks each row in it, and a pick leaves the menu open for the next one. */
		value: V | V[] | null;
		onSelect: (value: V) => void;
		/** The control that opens the menu. Rendered inside `Popover.Trigger`. */
		trigger: Snippet;
		/** Class for the trigger. Use `pickerTriggerClass` to build it. */
		triggerClass?: string;
		triggerLabel?: string;
		/**
		 * A mark drawn at the head of a row when the option carries no icon: an
		 * avatar, a client logo, a colour swatch.
		 */
		lead?: Snippet<[PickerOption<V>]>;
		/** Pinned under the list: a clear action, a hint, a secondary surface. */
		footer?: Snippet<[{ close: () => void }]>;
		/**
		 * Search field. `auto` shows it from seven rows, the point at which the
		 * eye stops finding a name faster than the fingers can type it.
		 */
		searchable?: boolean | "auto";
		searchPlaceholder?: string;
		emptyLabel?: string;
		open?: boolean;
		align?: "start" | "center" | "end";
		/** `sm` fits a word, `default` a name, `lg` a name and a date. */
		width?: "sm" | "default" | "lg";
		disabled?: boolean;
	}

	let {
		options,
		groups,
		value,
		onSelect,
		trigger,
		triggerClass,
		triggerLabel,
		lead,
		footer,
		searchable = "auto",
		searchPlaceholder,
		emptyLabel = "No matches",
		open = $bindable(false),
		align = "start",
		width = "default",
		disabled = false,
	}: Props = $props();

	let resolved = $derived<PickerGroup<V>[]>(groups ?? [{ options: options ?? [] }]);
	let count = $derived(resolved.reduce((n, g) => n + g.options.length, 0));
	let showSearch = $derived(searchable === "auto" ? count >= 7 : searchable);

	// 176 / 208 / 240px. The reference runs a 5-row priority menu at 206px, so
	// `default` is the common case. `lg` fits a name and a date without cutting.
	const WIDTH = { sm: "w-44", default: "w-52", lg: "w-60" } as const;

	function pick(next: V) {
		if (!Array.isArray(value)) open = false;
		onSelect(next);
	}

	function isChecked(option: PickerOption<V>): boolean {
		return Array.isArray(value) ? value.includes(option.value) : option.value === value;
	}

	/**
	 * WHY a custom filter: the default one scores `value`, which is often an id.
	 * Typing "an" fuzzy-matched every uuid, so only the visible words are searched.
	 */
	function filter(_value: string, search: string, keywords?: string[]) {
		return keywords ? Command.computeCommandScore(keywords.join(" "), search) : 0;
	}

	function keywordsFor(option: PickerOption<V>): string[] {
		return [option.label, option.hint, option.keywords].filter(Boolean) as string[];
	}

	let listRef = $state<HTMLElement | null>(null);
	let commandApi = $state<CommandPrimitive.Root | null>(null);

	// The menu opens on the current value, as Select does, and the highlight moves from there.
	let highlighted = $state("");
	$effect.pre(() => {
		if (open) highlighted = untrack(() => (Array.isArray(value) ? value[0] : value) ?? "");
	});

	// With no search field the list takes the focus, inside Command's root where its keys live. It
	// points at the highlighted row, or a screen reader hears nothing as the arrows move.
	const uid = $props.id();
	let ids = $derived(
		new Map<string, string>(
			resolved.flatMap((g) => g.options).map((o, i) => [o.value, `${uid}-option-${i}`]),
		),
	);
	function focusList(event: Event) {
		if (showSearch) return;
		event.preventDefault();
		listRef?.focus();
	}

	let labels = $derived(new Map(resolved.flatMap((g) => g.options.map((o) => [o.value, o.label]))));

	// Typeahead without a search field: a letter moves to the next row whose label starts with it.
	function typeahead(event: KeyboardEvent) {
		if (showSearch || event.key.length !== 1 || event.metaKey || event.ctrlKey || event.altKey)
			return;
		const items = commandApi?.getValidItems() ?? [];
		const from = items.findIndex((el) => el.getAttribute("aria-selected") === "true");
		const letter = event.key.toLowerCase();
		for (let step = 1; step <= items.length; step++) {
			const index = (from + step) % items.length;
			const label = labels.get(items[index].getAttribute("data-value") as V) ?? "";
			if (label.toLowerCase().startsWith(letter)) {
				event.preventDefault();
				commandApi?.updateSelectedToIndex(index);
				return;
			}
		}
	}
</script>

<Popover.Root bind:open>
	<Popover.Trigger class={triggerClass} aria-label={triggerLabel} {disabled}>
		{@render trigger()}
	</Popover.Trigger>
	<!-- A picker opens below its trigger. `side` was a prop taking four edges and
	 no caller in any repo had ever passed one. Deleted 4 Sep 2026. -->
	<Popover.Content
		{align}
		side="bottom"
		class={cn("p-0", WIDTH[width])}
		onOpenAutoFocus={focusList}
	>
		<Command.Root
			{filter}
			loop
			bind:value={highlighted}
			bind:api={commandApi}
			onkeydown={typeahead}
			label={triggerLabel}
		>
			{#if showSearch}
				<Command.Input placeholder={searchPlaceholder} />
			{/if}
			<Command.List
				bind:ref={listRef}
				aria-label={triggerLabel}
				tabindex={showSearch ? undefined : -1}
				aria-activedescendant={showSearch ? undefined : ids.get(highlighted)}
				class={cn(!showSearch && "py-1.5 focus-visible:shadow-none focus-visible:outline-hidden")}
			>
				{#if showSearch}
					<Command.Empty>{emptyLabel}</Command.Empty>
				{/if}
				{#each resolved as group, i (group.heading ?? i)}
					<Command.Group heading={group.heading}>
						{#each group.options as option (option.value)}
							{const active = $derived(isChecked(option))}
							<Command.Item
								id={ids.get(option.value)}
								value={option.value}
								keywords={keywordsFor(option)}
								disabled={option.disabled}
								data-checked={active ? "true" : undefined}
								aria-checked={active}
								onSelect={() => pick(option.value)}
							>
								{#if option.icon}
									{const Icon = $derived(option.icon)}
									<Icon aria-hidden="true" class={cn("size-4", option.tone)} />
								{:else if lead}
									{@render lead(option)}
								{/if}
								<span class={cn("min-w-0 flex-1 truncate text-left", active && option.tone)}>
									{option.label}
								</span>
								{#if option.hint}
									<span class="text-muted-foreground shrink-0 text-xs tabular-nums">
										{option.hint}
									</span>
								{/if}
							</Command.Item>
						{/each}
					</Command.Group>
				{/each}
			</Command.List>
		</Command.Root>
		<!-- Outside Command, whose root answers Enter by picking the highlighted row. -->
		{#if footer}
			<div class="border-border/70 border-t p-1.5">
				{@render footer({ close: () => (open = false) })}
			</div>
		{/if}
	</Popover.Content>
</Popover.Root>
