<script lang="ts">
	import type { Snippet } from "svelte";
	import { DateFormatter, getLocalTimeZone, today, type DateValue } from "@internationalized/date";
	import { CalendarBlank } from "phosphor-svelte";
	import { SectionHeader } from "@heyramzi/ui/components/section-header";
	import { Button } from "@heyramzi/ui/shadcn/button";
	import { Calendar } from "@heyramzi/ui/shadcn/calendar";
	import { fieldTriggerClass, SimpleField } from "@heyramzi/ui/shadcn/field";
	import * as Popover from "@heyramzi/ui/shadcn/popover";
	import * as Select from "@heyramzi/ui/shadcn/select";

	type Extra = {
		disabled?: boolean;
		class?: string;
		"aria-label"?: string;
		/** A date years away: people jump to the month and the year. */
		far?: boolean;
		quick?: boolean;
	};

	const uid = $props.id();

	const now = today(getLocalTimeZone());
	const long = new DateFormatter("en-GB", { dateStyle: "long" });
	const short = new DateFormatter("en-GB", { day: "numeric", month: "short" });
	const say = (day: DateValue, format = long) => format.format(day.toDate(getLocalTimeZone()));

	const shortcuts = [
		{ name: "Tomorrow", day: now.add({ days: 1 }) },
		{ name: "In a week", day: now.add({ weeks: 1 }) },
		{ name: "In a month", day: now.add({ months: 1 }) },
	];

	let picked = $state<Record<string, DateValue | undefined>>({
		due: now.add({ days: 9 }),
		birthday: now.set({ year: 1990, month: 5, day: 14 }),
		reminder: now.add({ weeks: 1 }),
		focused: now.add({ days: 9 }),
		disabled: now.add({ days: 9 }),
		beside: now.add({ days: 2 }),
	});
	let openId = $state("");
	let stage = $state("Brief");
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

<!-- A Popover holding a Calendar. Its trigger wears the field's own look. -->
{#snippet datePicker(id: string, prompt: string, extra: Extra = {})}
	{const value = $derived(picked[id])}
	<Popover.Root bind:open={() => openId === id, (open) => (openId = open ? id : "")}>
		<Popover.Trigger
			id="{uid}-{id}"
			role="combobox"
			data-placeholder={value ? undefined : ""}
			disabled={extra.disabled}
			aria-label={extra["aria-label"]}
			class={[fieldTriggerClass({ caret: false }), "w-full", extra.class]}
			onkeydown={(event) => {
				if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
				event.preventDefault();
				openId = id;
			}}
		>
			<span class="truncate">{value ? say(value) : prompt}</span>
			<CalendarBlank aria-hidden="true" />
		</Popover.Trigger>
		<Popover.Content align="start" class="w-auto p-0" aria-label={prompt}>
			{#if extra.quick}
				<div class="flex flex-col border-b border-border/70 p-1.5">
					{#each shortcuts as { name, day } (name)}
						<Button
							variant="ghost"
							class="justify-between font-normal"
							onclick={() => {
								picked[id] = day;
								openId = "";
							}}
						>
							{name}
							<span class="text-muted-foreground">{say(day, short)}</span>
						</Button>
					{/each}
				</div>
			{/if}
			<Calendar
				type="single"
				bind:value={picked[id]}
				captionLayout={extra.far ? "dropdown" : "label"}
				maxValue={extra.far ? now : undefined}
				preventDeselect
				initialFocus
				onValueChange={() => (openId = "")}
			/>
		</Popover.Content>
	</Popover.Root>
{/snippet}

{#snippet date()}
	<SimpleField label="Due date" for="{uid}-due">
		{@render datePicker("due", "Pick a due date")}
	</SimpleField>
{/snippet}

{#snippet far()}
	<SimpleField label="Birthday" for="{uid}-birthday">
		{@render datePicker("birthday", "Pick your birthday", { far: true })}
	</SimpleField>
{/snippet}

{#snippet quick()}
	<SimpleField label="Remind me" for="{uid}-reminder">
		{@render datePicker("reminder", "Pick a day", { quick: true })}
	</SimpleField>
{/snippet}

{#snippet placeholder()}
	<SimpleField label="Due date" for="{uid}-empty">
		{@render datePicker("empty", "Pick a due date")}
	</SimpleField>
{/snippet}

<!-- The part's own focus classes, held on so the ring can be seen at rest. -->
{#snippet focused()}
	<SimpleField label="Due date" for="{uid}-focused">
		{@render datePicker("focused", "Pick a due date", {
			class: "border-ring shadow-(--ring-focus)!",
		})}
	</SimpleField>
{/snippet}

{#snippet error()}
	<SimpleField
		label="Launch date"
		for="{uid}-error"
		error={picked.error ? undefined : "Pick a day, so the printer can plan."}
	>
		{@render datePicker("error", "Pick a launch date")}
	</SimpleField>
{/snippet}

{#snippet disabled()}
	<SimpleField label="Due date" for="{uid}-disabled">
		{@render datePicker("disabled", "Pick a due date", { disabled: true })}
	</SimpleField>
{/snippet}

{#snippet besideSelect()}
	<div class="grid grid-cols-[3fr_2fr] gap-2">
		{@render datePicker("beside", "Pick a due date", { "aria-label": "Due date" })}
		<Select.Root type="single" bind:value={stage}>
			<Select.Trigger class="w-full" aria-label="Project stage">{stage}</Select.Trigger>
			<Select.Content>
				<Select.Group>
					{#each ["Brief", "In progress", "Delivered"] as name (name)}
						<Select.Item value={name} label={name} />
					{/each}
				</Select.Group>
			</Select.Content>
		</Select.Root>
	</div>
{/snippet}

<div class="@container flex w-full max-w-3xl flex-col gap-12">
	<section class="flex flex-col gap-5">
		<SectionHeader title="Kinds" />
		<ul class="flex flex-col gap-8">
			{@render row(date, "Date", "The date reads in words, so nobody mixes up day and month.")}
			{@render row(
				far,
				"Years away",
				"People pick the month and the year, then the day. The future is off.",
			)}
			{@render row(quick, "Shortcuts", "The days people pick most come first.")}
		</ul>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader title="States" />
		<ul class="flex flex-col gap-8">
			{@render row(placeholder, "Placeholder", "Nothing is picked yet. It says what to pick.")}
			{@render row(
				focused,
				"Focused",
				"The ring shows where you are. The arrow keys open the calendar.",
			)}
			{@render row(error, "Error", "The message says how to fix it. Pick a day and it goes away.")}
			{@render row(disabled, "Disabled", "It can't be used right now. Its label fades too.")}
		</ul>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader title="In place" />
		<ul class="flex flex-col gap-8">
			{@render row(besideSelect, "Beside a select", "They're the same field with another icon.")}
		</ul>
	</section>
</div>
