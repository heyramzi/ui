<script lang="ts">
	import type { Snippet } from "svelte";
	import { getLocalTimeZone, isWeekend, today, type DateValue } from "@internationalized/date";
	import { SectionHeader } from "@heyramzi/ui/components/section-header";
	import { Calendar } from "@heyramzi/ui/shadcn/calendar";

	const now = today(getLocalTimeZone());
	const month = now.set({ day: 1 });

	// This page's own frames take 8rem of a phone's width, more than a calendar in an app loses.
	const frame =
		"w-fit rounded-xl shadow-edge-card any-pointer-coarse:[--cell-size:min(2.75rem,calc((100vw-8rem)/7))]";

	let due = $state<DateValue | undefined>(now.add({ days: 2 }));
	let shoots = $state<DateValue[] | undefined>([
		month.set({ day: 9 }),
		month.set({ day: 10 }),
		month.set({ day: 17 }),
	]);
	let birthday = $state<DateValue | undefined>(now.set({ year: 1990, month: 5, day: 14 }));
	let launch = $state<DateValue | undefined>(month.add({ months: 1, days: 11 }));
	let french = $state<DateValue | undefined>(month.set({ day: 15 }));
	let delivery = $state<DateValue>();
	let call = $state<DateValue>();
</script>

{#snippet row(part: Snippet, name: string, use: string)}
	<li class="grid items-start gap-x-8 gap-y-3 @2xl:grid-cols-[20rem_minmax(0,1fr)]">
		<div class="min-w-0">{@render part()}</div>
		<div class="text-sm">
			<p class="font-medium">{name}</p>
			<p class="text-pretty text-muted-foreground">{use}</p>
		</div>
	</li>
{/snippet}

{#snippet one()}
	<Calendar type="single" bind:value={due} calendarLabel="Due date" class={frame} />
{/snippet}

{#snippet several()}
	<Calendar type="multiple" bind:value={shoots} calendarLabel="Shoot days" class={frame} />
{/snippet}

{#snippet pickers()}
	<Calendar
		type="single"
		bind:value={birthday}
		captionLayout="dropdown"
		maxValue={now}
		calendarLabel="Birthday"
		class={frame}
	/>
{/snippet}

{#snippet locale()}
	<Calendar
		type="single"
		bind:value={french}
		locale="fr-FR"
		calendarLabel="Date de livraison"
		class={frame}
	/>
{/snippet}

{#snippet limits()}
	<Calendar
		type="single"
		bind:value={delivery}
		minValue={now}
		maxValue={now.add({ months: 2 })}
		calendarLabel="Delivery date"
		class={frame}
	/>
{/snippet}

{#snippet taken()}
	<Calendar
		type="single"
		bind:value={call}
		isDateUnavailable={(day) => isWeekend(day, "en-GB")}
		calendarLabel="Call date"
		class={frame}
	/>
{/snippet}

{#snippet readonly()}
	<Calendar
		type="single"
		value={month.set({ day: 20 })}
		readonly
		calendarLabel="Contract date"
		class={frame}
	/>
{/snippet}

{#snippet disabled()}
	<Calendar
		type="single"
		value={month.set({ day: 20 })}
		captionLayout="dropdown"
		disabled
		calendarLabel="Invoice date"
		class={frame}
	/>
{/snippet}

<div class="@container flex w-full max-w-3xl flex-col gap-12">
	<section class="flex flex-col gap-5">
		<SectionHeader title="Kinds" />
		<ul class="flex flex-col gap-8">
			{@render row(one, "One day", "The filled day is the picked one. The grey day is today.")}
			{@render row(several, "Several days", "Each click adds a day or takes it away.")}
			{@render row(
				pickers,
				"Month and year",
				"The date can be years away, so people jump straight to it.",
			)}
			{@render row(locale, "In French", "The words and the first letters follow the language.")}
		</ul>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader title="Two months" />
		<Calendar
			type="single"
			bind:value={launch}
			numberOfMonths={2}
			calendarLabel="Launch date"
			class={frame}
		/>
		<p class="text-sm text-pretty text-muted-foreground">
			It shows both sides of a month end. On a phone the months stack.
		</p>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader title="States" />
		<ul class="flex flex-col gap-8">
			{@render row(limits, "Limits", "Days before today are off. So is anything past two months.")}
			{@render row(taken, "Days off", "Weekends are crossed out. They can't be picked.")}
			{@render row(readonly, "Read only", "The date shows and can't be changed.")}
			{@render row(disabled, "Disabled", "It can't be used right now.")}
		</ul>
	</section>
</div>
