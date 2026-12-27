<script lang="ts">
	import type { Snippet } from "svelte";
	import { SectionHeader } from "@heyramzi/ui/components/section-header";
	import { Button, buttonVariants } from "@heyramzi/ui/shadcn/button";
	import { SimpleField } from "@heyramzi/ui/shadcn/field";
	import { Input } from "@heyramzi/ui/shadcn/input";
	import { Label } from "@heyramzi/ui/shadcn/label";
	import * as Popover from "@heyramzi/ui/shadcn/popover";
	import { Switch } from "@heyramzi/ui/shadcn/switch";
	import { Info } from "phosphor-svelte";

	const uid = $props.id();

	const aligns = ["start", "center", "end"] as const;
	const settings = ["Show weekends", "Show finished tasks", "Show the budget"];
	const changes = Array.from({ length: 24 }, (_, i) => `Version ${24 - i}`);

	let renaming = $state(false);
	let name = $state("Spring menu");
	let draft = $state("Spring menu");
</script>

{#snippet row(part: Snippet, title: string, use: string)}
	<li class="grid items-center gap-x-8 gap-y-3 @2xl:grid-cols-[20rem_minmax(0,1fr)]">
		<div class="w-full max-w-80 min-w-0">{@render part()}</div>
		<div class="text-sm">
			<p class="font-medium">{title}</p>
			<p class="text-pretty text-muted-foreground">{use}</p>
		</div>
	</li>
{/snippet}

{#snippet details()}
	<Popover.Root>
		<Popover.Trigger>
			{#snippet child({ props })}
				<Button {...props} variant="ghost" icon aria-label="Rounded hours">
					<Info aria-hidden="true" />
				</Button>
			{/snippet}
		</Popover.Trigger>
		<Popover.Content align="start">
			<Popover.Header>
				<Popover.Title>Rounded hours</Popover.Title>
				<Popover.Description>
					We round each day to the nearest 15 minutes. Travel isn't counted.
				</Popover.Description>
			</Popover.Header>
		</Popover.Content>
	</Popover.Root>
{/snippet}

{#snippet form()}
	<Popover.Root bind:open={renaming} onOpenChange={() => (draft = name)}>
		<Popover.Trigger class={buttonVariants({ variant: "outline" })}>Rename</Popover.Trigger>
		<Popover.Content align="start">
			<form
				class="flex flex-col gap-3"
				onsubmit={(event) => {
					event.preventDefault();
					name = draft;
					renaming = false;
				}}
			>
				<SimpleField label="Project name" for="{uid}-name">
					<Input id="{uid}-name" autocomplete="off" bind:value={draft} />
				</SimpleField>
				<div class="flex justify-end gap-2">
					<Popover.Close class={buttonVariants({ variant: "ghost" })}>Cancel</Popover.Close>
					<Button type="submit">Save</Button>
				</div>
			</form>
		</Popover.Content>
	</Popover.Root>
{/snippet}

{#snippet options()}
	<Popover.Root>
		<Popover.Trigger class={buttonVariants({ variant: "outline" })}>View</Popover.Trigger>
		<Popover.Content align="start" class="flex w-64 flex-col gap-3 any-pointer-coarse:gap-6">
			{#each settings as setting, i (setting)}
				<div class="flex items-center justify-between gap-3">
					<Label for="{uid}-view-{i}">{setting}</Label>
					<Switch id="{uid}-view-{i}" checked={i === 0} />
				</div>
			{/each}
		</Popover.Content>
	</Popover.Root>
{/snippet}

{#snippet place()}
	<div class="flex flex-wrap gap-2">
		{#each aligns as align (align)}
			<Popover.Root>
				<Popover.Trigger class={buttonVariants({ variant: "outline", class: "capitalize" })}>
					{align}
				</Popover.Trigger>
				<Popover.Content {align} class="w-56">
					<p>The proof is due on Friday at noon.</p>
				</Popover.Content>
			</Popover.Root>
		{/each}
	</div>
{/snippet}

{#snippet beside()}
	<Popover.Root>
		<Popover.Trigger class={buttonVariants({ variant: "outline" })}>Due Friday</Popover.Trigger>
		<Popover.Content side="right" class="w-56">
			<p>The proof is due on Friday at noon.</p>
		</Popover.Content>
	</Popover.Root>
{/snippet}

{#snippet long()}
	<Popover.Root>
		<Popover.Trigger class={buttonVariants({ variant: "outline" })}>History</Popover.Trigger>
		<Popover.Content align="start" class="w-64">
			<Popover.Title>History</Popover.Title>
			<ul class="mt-2 flex flex-col">
				{#each changes as change (change)}
					<li class="py-1.5 text-muted-foreground tabular-nums">{change}</li>
				{/each}
			</ul>
		</Popover.Content>
	</Popover.Root>
{/snippet}

{#snippet disabled()}
	<Popover.Root>
		<Popover.Trigger disabled class={buttonVariants({ variant: "outline" })}>View</Popover.Trigger>
		<Popover.Content>
			<p>There's nothing to set yet.</p>
		</Popover.Content>
	</Popover.Root>
{/snippet}

<div class="@container flex w-full max-w-3xl flex-col gap-12">
	<section class="flex flex-col gap-5">
		<SectionHeader title="Kinds" />
		<ul class="flex flex-col gap-8">
			{@render row(details, "Details", "A short text people ask for. It opens on a tap too.")}
			{@render row(form, "A small form", "The first field is ready to type in. Enter saves.")}
			{@render row(options, "Settings", "Each switch works at once, so it stays open.")}
		</ul>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader title="Place" />
		<ul class="flex flex-col gap-8">
			{@render row(place, "Aligned", "It opens below, and stays 8px inside the window.")}
			{@render row(beside, "To the side", "In a narrow window, it opens below.")}
		</ul>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader title="States" />
		<ul class="flex flex-col gap-8">
			{@render row(long, "Taller than the window", "It stops at the edge and scrolls inside.")}
			{@render row(disabled, "Disabled", "The button fades and nothing opens.")}
		</ul>
	</section>
</div>
