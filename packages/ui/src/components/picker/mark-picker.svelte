<script lang="ts" generics="V extends string">
	// =========================
	// IMPORTS
	// =========================
	import { CaretDown } from "phosphor-svelte";
	import { Avatar } from "#src/ui/avatar/index.js";
	import { cn } from "#src/lib/utils.js";
	import Picker from "#src/components/picker/picker.svelte";
	import { pickerTriggerClass } from "#src/components/picker/trigger.js";
	import type { PickerOption } from "#src/components/picker/types.js";

	// =========================
	// TYPES
	// =========================

	/**
	 * The picker for named things carrying a mark: a kit, a channel, a client. It
	 * wraps `Picker` because the kit strip and the channel row wrote the same two
	 * snippets.
	 */
	interface Props {
		options: PickerOption<V>[];
		value: V | null;
		onSelect: (value: V) => void;
		ariaLabel: string;
		/** Said by the trigger when nothing in the list is the current value. */
		placeholder?: string;
		/** The search field's own prompt, on a list long enough to show one. */
		searchPlaceholder?: string;
		/** `circle` for a face or an avatar, `square` for a logo. */
		shape?: "square" | "circle";
		width?: "sm" | "default" | "lg";
		class?: string;
	}

	// =========================
	// PROPS
	// =========================
	let {
		options,
		value,
		onSelect,
		ariaLabel,
		placeholder = "Select",
		searchPlaceholder = "Search",
		shape = "square",
		width = "lg",
		class: className,
	}: Props = $props();

	// =========================
	// DERIVED
	// =========================
	let selected = $derived(options.find((option) => option.value === value));
</script>

<!-- =========================== -->
<!-- MARKUP -->
<!-- =========================== -->
<Picker
	{options}
	{value}
	{onSelect}
	{width}
	{searchPlaceholder}
	triggerClass={cn(pickerTriggerClass(), className)}
	triggerLabel={selected ? `${ariaLabel}: ${selected.label}` : ariaLabel}
>
	{#snippet trigger()}
		{#if selected?.image}
			<Avatar src={selected.image} name={selected.label} {shape} size="2xs" />
		{:else if selected?.icon}
			{const Icon = $derived(selected.icon)}
			<Icon aria-hidden="true" class="text-muted-foreground size-4" />
		{/if}
		<span class="truncate">{selected?.label ?? placeholder}</span>
		<CaretDown
			aria-hidden="true"
			class="text-muted-foreground size-3.5 transition-transform duration-fast ease-smooth-out group-data-[state=open]/picker:rotate-180 motion-reduce:transition-none"
		/>
	{/snippet}
	<!-- A row with an icon of its own is drawn by `Picker`; this is every other
	     row, the ones that carry a mark. -->
	{#snippet lead(option)}
		<Avatar src={option.image} name={option.label} {shape} size="2xs" />
	{/snippet}
</Picker>
