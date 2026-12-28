<script lang="ts">
	import type { Snippet } from "svelte";
	import {
		CaretDown,
		CheckCircle,
		CircleDashed,
		CircleHalf,
		Eye,
		type IconComponentProps,
	} from "phosphor-svelte";
	import type { Component } from "svelte";
	import { LANGUAGE_FLAGS } from "@heyramzi/ui/components/language-flag";
	import { MarkPicker, Picker, pickerTriggerClass } from "@heyramzi/ui/components/picker";
	import { SectionHeader } from "@heyramzi/ui/components/section-header";
	import { Button } from "@heyramzi/ui/shadcn/button";

	type Icon = Component<IconComponentProps>;
	type Option = { value: string; label: string; hint?: string; icon?: Icon; disabled?: boolean };

	const priorities: Option[] = [
		{ value: "urgent", label: "Urgent", hint: "P0" },
		{ value: "high", label: "High", hint: "P1" },
		{ value: "normal", label: "Normal", hint: "P2" },
		{ value: "low", label: "Low", hint: "P3" },
	];
	const stages: Option[] = [
		{ value: "todo", label: "To do", icon: CircleDashed },
		{ value: "doing", label: "In progress", icon: CircleHalf },
		{ value: "review", label: "In review", icon: Eye },
		{ value: "done", label: "Done", icon: CheckCircle },
	];
	const team = [
		{
			heading: "Design",
			options: [
				{ value: "ana", label: "Ana Costa" },
				{ value: "leo", label: "Leo Martin" },
				{ value: "max", label: "Maximiliane von Hohenstein" },
			],
		},
		{
			heading: "Print",
			options: [
				{ value: "sam", label: "Sam Weber" },
				{ value: "ines", label: "Inês Duarte" },
				{ value: "tom", label: "Tom Reed" },
				{ value: "joao", label: "João Reis", hint: "Away", disabled: true },
			],
		},
	];
	const languages = [
		{ value: "en", label: "English", image: LANGUAGE_FLAGS.en },
		{ value: "fr", label: "French", image: LANGUAGE_FLAGS.fr },
	];
	const days: Option[] = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"].map((label) => ({
		value: label.slice(0, 3),
		label,
	}));

	let picked = $state<Record<string, string | null>>({
		priority: "normal",
		stage: "doing",
		lead: "sam",
		due: "Wed",
		empty: null,
		focused: "high",
		disabled: "low",
		full: "review",
	});
	let language = $state("fr");
	let sent = $state(["Mon", "Wed"]);

	const names = $derived(
		days
			.filter(({ value }) => sent.includes(value))
			.map(({ value }) => value)
			.join(", "),
	);
</script>

{#snippet row(part: Snippet, name: string, use: string)}
	<li class="grid items-center gap-x-8 gap-y-3 @2xl:grid-cols-[20rem_minmax(0,1fr)]">
		<div class="w-full max-w-80 min-w-0">{@render part()}</div>
		<div class="text-sm">
			<p class="font-medium">{name}</p>
			<p class="text-pretty text-muted-foreground">{use}</p>
		</div>
	</li>
{/snippet}

{#snippet caret()}
	<CaretDown
		aria-hidden="true"
		class="size-3.5 text-muted-foreground transition-transform duration-fast ease-smooth-out group-data-[state=open]/picker:rotate-180 motion-reduce:transition-none"
	/>
{/snippet}

<!-- A property row: what it is on the left, the picker on the right. -->
{#snippet property(label: string, part: Snippet)}
	<div class="grid grid-cols-[6rem_minmax(0,1fr)] items-center">
		<span
			class="text-(length:--text-control) text-muted-foreground has-[+div_:disabled]:opacity-50"
		>
			{label}
		</span>
		<div class="min-w-0">{@render part()}</div>
	</div>
{/snippet}

{#snippet single(
	id: string,
	label: string,
	options: Option[],
	extra: {
		class?: string;
		disabled?: boolean;
		block?: boolean;
		footer?: Snippet<[{ close: () => void }]>;
	} = {},
)}
	{const now = $derived(options.find(({ value }) => value === picked[id]))}
	<Picker
		{options}
		value={picked[id]}
		onSelect={(next) => (picked[id] = next)}
		triggerClass={[pickerTriggerClass({ empty: !now, block: extra.block }), extra.class].join(" ")}
		triggerLabel={now ? `${label}: ${now.label}` : `Set ${label.toLowerCase()}`}
		disabled={extra.disabled}
		footer={extra.footer}
	>
		{#snippet trigger()}
			{#if now?.icon}<now.icon aria-hidden="true" class="size-4 text-muted-foreground" />{/if}
			<span class="truncate">{now?.label ?? `Set ${label.toLowerCase()}`}</span>
			{@render caret()}
		{/snippet}
	</Picker>
{/snippet}

{#snippet list()}
	{#snippet part()}{@render single("priority", "Priority", priorities)}{/snippet}
	{@render property("Priority", part)}
{/snippet}

{#snippet icons()}
	{#snippet part()}{@render single("stage", "Stage", stages)}{/snippet}
	{@render property("Stage", part)}
{/snippet}

{#snippet search()}
	{#snippet part()}
		{const lead = $derived(
			team.flatMap(({ options }) => options).find(({ value }) => value === picked.lead),
		)}
		<Picker
			groups={team}
			value={picked.lead}
			onSelect={(next) => (picked.lead = next)}
			triggerClass={pickerTriggerClass()}
			triggerLabel="Lead: {lead?.label}"
			searchPlaceholder="Search people"
			emptyLabel="Nobody by that name."
			width="lg"
		>
			{#snippet trigger()}
				<span class="truncate">{lead?.label}</span>
				{@render caret()}
			{/snippet}
		</Picker>
	{/snippet}
	{@render property("Lead", part)}
{/snippet}

{#snippet marks()}
	{#snippet part()}
		<MarkPicker
			options={languages}
			value={language}
			onSelect={(next) => (language = next)}
			ariaLabel="Language"
			width="sm"
		/>
	{/snippet}
	{@render property("Language", part)}
{/snippet}

{#snippet several()}
	{#snippet part()}
		<Picker
			options={days}
			value={sent}
			onSelect={(day) =>
				(sent = sent.includes(day) ? sent.filter((other) => other !== day) : [...sent, day])}
			triggerClass={pickerTriggerClass({ empty: sent.length === 0 })}
			triggerLabel={names ? `Report days: ${names}` : "Set report days"}
		>
			{#snippet trigger()}
				<span class="truncate">{names || "Set report days"}</span>
				{@render caret()}
			{/snippet}
		</Picker>
	{/snippet}
	{@render property("Report days", part)}
{/snippet}

{#snippet clear({ close }: { close: () => void })}
	<Button
		variant="ghost"
		size="sm"
		class="w-full"
		disabled={!picked.due}
		onclick={() => {
			picked.due = null;
			close();
		}}
	>
		Clear the day
	</Button>
{/snippet}

{#snippet footed()}
	{#snippet part()}{@render single("due", "Due day", days, { footer: clear })}{/snippet}
	{@render property("Due day", part)}
{/snippet}

{#snippet full()}
	{@render single("full", "Stage, full width", stages, { block: true })}
{/snippet}

{#snippet empty()}
	{#snippet part()}{@render single("empty", "Priority", priorities)}{/snippet}
	{@render property("Priority", part)}
{/snippet}

<!-- The part's own focus shadow, held on so the ring can be seen at rest. -->
{#snippet focused()}
	{#snippet part()}
		{@render single("focused", "Priority", priorities, { class: "shadow-(--ring-focus)!" })}
	{/snippet}
	{@render property("Priority", part)}
{/snippet}

{#snippet disabled()}
	{#snippet part()}{@render single("disabled", "Priority", priorities, {
			disabled: true,
		})}{/snippet}
	{@render property("Priority", part)}
{/snippet}

<div class="@container flex w-full max-w-3xl flex-col gap-12">
	<section class="flex flex-col gap-5">
		<SectionHeader title="Kinds" />
		<ul class="flex flex-col gap-8">
			{@render row(
				list,
				"List",
				"A short list opens on the current choice. A letter jumps to a row.",
			)}
			{@render row(icons, "With icons", "The icon shows in the list and on the button.")}
			{@render row(
				search,
				"Search and groups",
				"A search box shows once there are 7 choices or more.",
			)}
			{@render row(marks, "With marks", "A flag, a logo or a face leads each row.")}
			{@render row(
				several,
				"Several",
				"The list stays open, and each click ticks or clears a row.",
			)}
			{@render row(footed, "With an action", "A button under the list clears the choice.")}
			{@render row(full, "Full width", "The button fills its column.")}
		</ul>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader title="States" />
		<ul class="flex flex-col gap-8">
			{@render row(empty, "Nothing picked", "The button says what to set, in a quiet grey.")}
			{@render row(focused, "Focused", "The ring shows where you are. Enter opens the list.")}
			{@render row(
				disabled,
				"Disabled",
				"It can't be changed right now, and the choice still shows.",
			)}
		</ul>
	</section>
</div>
