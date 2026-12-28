<script lang="ts">
	import type { Snippet } from "svelte";
	import { SectionHeader } from "@heyramzi/ui/components/section-header";
	import { Button } from "@heyramzi/ui/shadcn/button";
	import {
		Card,
		CardAction,
		CardContent,
		CardDescription,
		CardFooter,
		CardHeader,
		CardTitle,
	} from "@heyramzi/ui/shadcn/card";
	import * as Field from "@heyramzi/ui/shadcn/field";
	import { Input } from "@heyramzi/ui/shadcn/input";
	import { DotsThree } from "phosphor-svelte";

	const uid = $props.id();

	const stats = [
		{ label: "Open tasks", value: "18" },
		{ label: "Overdue", value: "2" },
	];
</script>

{#snippet row(part: Snippet, name: string, use: string)}
	<li class="grid items-center gap-x-8 gap-y-3 @2xl:grid-cols-[24rem_minmax(0,1fr)]">
		<div class="w-full max-w-96 min-w-0">{@render part()}</div>
		<div class="text-sm">
			<p class="font-medium">{name}</p>
			<p class="text-pretty text-muted-foreground">{use}</p>
		</div>
	</li>
{/snippet}

{#snippet plan()}
	<Card>
		<CardHeader>
			<CardTitle as="h3">Team plan</CardTitle>
			<CardDescription>Up to 10 people, billed each month.</CardDescription>
		</CardHeader>
		<CardContent>
			<p class="text-3xl font-semibold tracking-tight">
				$49 <span class="text-sm font-normal text-muted-foreground">a month</span>
			</p>
		</CardContent>
		<CardFooter class="flex-wrap gap-2">
			<Button size="sm" href="#card-kinds">Upgrade</Button>
			<Button size="sm" variant="ghost" href="#card-kinds">Compare plans</Button>
		</CardFooter>
	</Card>
{/snippet}

{#snippet action()}
	<Card>
		<CardHeader>
			<CardTitle as="h3">Weekly report</CardTitle>
			<CardDescription>4 people get it on Monday at 9:00.</CardDescription>
			<CardAction>
				<Button variant="ghost" size="sm" icon aria-label="Report options" href="#card-kinds">
					<DotsThree aria-hidden="true" weight="bold" />
				</Button>
			</CardAction>
		</CardHeader>
	</Card>
{/snippet}

{#snippet form()}
	<Card>
		<CardHeader>
			<CardTitle as="h3">Invite a teammate</CardTitle>
		</CardHeader>
		<CardContent>
			<Field.Field>
				<Field.Label for="{uid}-email">Email</Field.Label>
				<Input id="{uid}-email" type="email" autocomplete="off" placeholder="sam@example.com" />
			</Field.Field>
		</CardContent>
		<CardFooter class="justify-end gap-2 border-t">
			<Button variant="ghost" href="#card-kinds">Cancel</Button>
			<Button href="#card-kinds">Send invite</Button>
		</CardFooter>
	</Card>
{/snippet}

{#snippet picture()}
	<Card>
		<img
			src="/demos/office.webp"
			alt="A bright office with a long table"
			width="768"
			height="384"
			class="aspect-2/1 w-full object-cover"
		/>
		<CardHeader>
			<CardTitle as="h3">Atelier Morel</CardTitle>
			<CardDescription>Website redesign, due 12 January.</CardDescription>
		</CardHeader>
	</Card>
{/snippet}

{#snippet small()}
	<div class="grid grid-cols-2 gap-3">
		{#each stats as stat (stat.label)}
			<Card size="sm">
				<CardHeader>
					<CardTitle as="h3" class="font-normal text-muted-foreground">{stat.label}</CardTitle>
				</CardHeader>
				<CardContent>
					<p class="text-2xl font-semibold tabular-nums">{stat.value}</p>
				</CardContent>
			</Card>
		{/each}
	</div>
{/snippet}

{#snippet bare()}
	<Card>
		<CardContent>
			<p>Julien sends the last photos on Thursday, so the page goes live on Friday.</p>
		</CardContent>
	</Card>
{/snippet}

{#snippet long()}
	<Card>
		<CardHeader>
			<CardTitle as="h3">Website redesign and brand guidelines for Atelier Morel</CardTitle>
			<CardDescription>
				atelier_morel_website_redesign_brand_guidelines_final_version_3.pdf
			</CardDescription>
			<CardAction>
				<Button variant="outline" size="sm" href="#card-states">Share</Button>
			</CardAction>
		</CardHeader>
		<CardFooter class="flex-wrap gap-2">
			<Button size="sm" href="#card-states">Send for approval</Button>
			<Button size="sm" variant="outline" href="#card-states">Download the files</Button>
			<Button size="sm" variant="ghost" href="#card-states">Archive</Button>
		</CardFooter>
	</Card>
{/snippet}

<div class="@container flex w-full max-w-3xl flex-col gap-12">
	<section id="card-kinds" class="flex flex-col gap-5">
		<SectionHeader title="Kinds" />
		<ul class="flex flex-col gap-8">
			{@render row(
				plan,
				"Title, content, buttons",
				"Each part keeps the same distance from the edge.",
			)}
			{@render row(action, "With an action", "The button sits top right, beside the title.")}
			{@render row(form, "A form", "A line splits the buttons from the fields.")}
			{@render row(picture, "With a picture", "The picture fills the card up to its corners.")}
			{@render row(small, "Small", "Less space inside suits a row of numbers.")}
		</ul>
	</section>

	<section id="card-states" class="flex flex-col gap-5">
		<SectionHeader title="States" />
		<ul class="flex flex-col gap-8">
			{@render row(bare, "Only content", "A card needs no title when the words say enough.")}
			{@render row(
				long,
				"Long words",
				"The title wraps beside the button, and the buttons wrap too.",
			)}
		</ul>
	</section>
</div>
