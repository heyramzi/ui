<script lang="ts">
	import type { Snippet } from "svelte";
	import { fromAction } from "svelte/attachments";
	import { SectionHeader } from "@heyramzi/ui/components/section-header";
	import { magnetic } from "@heyramzi/ui/effects/magnetic";
	import { Button } from "@heyramzi/ui/shadcn/button";
	import { Input } from "@heyramzi/ui/shadcn/input";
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

{#snippet near()}
	<div class="grid h-32 place-items-center rounded-lg bg-foreground/3">
		<Button {@attach fromAction(magnetic, () => ({ from: "parent" as const, range: 160 }))}>
			Book a call
		</Button>
	</div>
{/snippet}

{#snippet over()}
	<Button variant="outline" size="lg" {@attach fromAction(magnetic, () => ({}))}>
		See the pricing
	</Button>
{/snippet}

{#snippet gentle()}
	<Button variant="outline" size="lg" {@attach fromAction(magnetic, () => ({ intensity: 0.2 }))}>
		Read the guide
	</Button>
{/snippet}

{#snippet group()}
	<div
		class="flex w-full gap-2 rounded-xl bg-card p-2 shadow-card"
		{@attach fromAction(magnetic, () => ({ intensity: 0.2, range: 200 }))}
	>
		<Input type="email" autocomplete="off" aria-label="Your email" placeholder="you@studio.com" />
		<Button>Join</Button>
	</div>
{/snippet}

<!-- The part's own focus class, held on so the ring can be seen at rest. -->
{#snippet focused()}
	<Button
		variant="outline"
		size="lg"
		class="shadow-(--ring-focus)!"
		{@attach fromAction(magnetic, () => ({}))}
	>
		See the pricing
	</Button>
{/snippet}

<div class="@container flex w-full max-w-3xl flex-col gap-12">
	<section class="flex flex-col gap-5">
		<SectionHeader title="Kinds" />
		<ul class="flex flex-col gap-8">
			{@render row(near, "From nearby", "It leans as soon as the pointer enters the grey area.")}
			{@render row(over, "From the button", "It leans only while the pointer is on it.")}
			{@render row(gentle, "Gentle", "A lower intensity moves it less.")}
			{@render row(group, "A group", "The whole box moves, and the field inside still works.")}
		</ul>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader title="States" />
		<ul class="flex flex-col gap-8">
			{@render row(
				focused,
				"Focused",
				"The ring shows where you are. The keyboard never moves it.",
			)}
		</ul>
	</section>
</div>
