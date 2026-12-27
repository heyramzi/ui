<script lang="ts">
	import type { Snippet } from "svelte";
	import { SectionHeader } from "@heyramzi/ui/components/section-header";
	import * as Avatar from "@heyramzi/ui/shadcn/avatar";
	import * as HoverCard from "@heyramzi/ui/shadcn/hover-card";
	import { CalendarBlank, Clock } from "phosphor-svelte";

	const LINK =
		"rounded-sm font-medium underline decoration-foreground/30 underline-offset-4 hover:decoration-foreground";

	const sides = ["top", "right", "bottom", "left"] as const;
</script>

{#snippet row(part: Snippet, name: string, use: string)}
	<li class="grid items-center gap-x-8 gap-y-3 @2xl:grid-cols-[20rem_minmax(0,1fr)]">
		<div class="w-full max-w-80 min-w-0 text-sm">{@render part()}</div>
		<div class="text-sm">
			<p class="font-medium">{name}</p>
			<p class="text-pretty text-muted-foreground">{use}</p>
		</div>
	</li>
{/snippet}

{#snippet ada()}
	<div class="flex gap-3">
		<Avatar.Root>
			<Avatar.Image src="/avatars/10.png" alt="" />
			<Avatar.Fallback>AO</Avatar.Fallback>
		</Avatar.Root>
		<div class="flex min-w-0 flex-col gap-1 text-sm">
			<p class="font-medium">Ada Okafor</p>
			<p class="text-pretty text-muted-foreground">
				Ada runs the Atelier Morel project. She's in Lisbon.
			</p>
		</div>
	</div>
{/snippet}

{#snippet person()}
	<p>
		<HoverCard.Root>
			<HoverCard.Trigger href="/components/avatar" class={LINK}>Ada Okafor</HoverCard.Trigger>
			<HoverCard.Content>{@render ada()}</HoverCard.Content>
		</HoverCard.Root>
		is your contact.
	</p>
{/snippet}

{#snippet event()}
	<HoverCard.Root openDelay={350}>
		<HoverCard.Trigger
			href="/components/calendar"
			class="flex items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-foreground/4"
		>
			<CalendarBlank aria-hidden="true" class="size-4 text-muted-foreground" />
			<span class="flex-1">Kickoff call</span>
			<span class="text-muted-foreground tabular-nums">10:00</span>
		</HoverCard.Trigger>
		<HoverCard.Content side="right" align="start" class="flex flex-col gap-2 text-sm">
			<p class="font-medium">Kickoff call</p>
			<p class="flex items-center gap-2 text-muted-foreground tabular-nums">
				<Clock aria-hidden="true" class="size-4 shrink-0" />
				Tuesday, 10:00 to 10:45
			</p>
			<p class="text-pretty">Bring the 3 menu drafts and the print quote.</p>
		</HoverCard.Content>
	</HoverCard.Root>
{/snippet}

{#snippet place()}
	<div class="flex flex-wrap gap-5">
		{#each sides as side (side)}
			<HoverCard.Root openDelay={150}>
				<HoverCard.Trigger href="/components/avatar" class="{LINK} capitalize">
					{side}
				</HoverCard.Trigger>
				<HoverCard.Content {side}>{@render ada()}</HoverCard.Content>
			</HoverCard.Root>
		{/each}
	</div>
{/snippet}

{#snippet keyboard()}
	<HoverCard.Root openDelay={0}>
		<HoverCard.Trigger href="/components/avatar" class={LINK}>Ada Okafor</HoverCard.Trigger>
		<HoverCard.Content>{@render ada()}</HoverCard.Content>
	</HoverCard.Root>
{/snippet}

<div class="@container flex w-full max-w-3xl flex-col gap-12">
	<section class="flex flex-col gap-5">
		<SectionHeader title="Kinds" />
		<ul class="flex flex-col gap-8">
			{@render row(person, "On a link", "It waits 0.7s, so passing over a name opens nothing.")}
			{@render row(
				event,
				"Beside a row",
				"It opens to the side, so the next row stays in view. In a narrow window it opens below.",
			)}
		</ul>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader title="Side" />
		<ul class="flex flex-col gap-8">
			{@render row(place, "4 sides", "It opens on top. With no room there, it flips over.")}
		</ul>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader title="States" />
		<ul class="flex flex-col gap-8">
			{@render row(keyboard, "By keyboard", "Tab to the link and it opens. Escape closes it.")}
		</ul>
	</section>

	<section class="flex flex-col gap-3 text-sm">
		<SectionHeader title="On a phone" />
		<p class="max-w-prose text-pretty text-muted-foreground">
			A tap follows the link and the card never opens. Everything in the card must be on the page it
			links to. When there's no page to open, use a popover.
		</p>
	</section>
</div>
