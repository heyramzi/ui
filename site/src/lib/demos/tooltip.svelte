<script lang="ts">
	import type { Snippet } from "svelte";
	import { SectionHeader } from "@heyramzi/ui/components/section-header";
	import { Button } from "@heyramzi/ui/shadcn/button";
	import { Kbd } from "@heyramzi/ui/shadcn/kbd";
	import * as Tooltip from "@heyramzi/ui/shadcn/tooltip";
	import {
		Archive,
		ArrowsClockwise,
		Copy,
		LinkSimple,
		MagnifyingGlass,
		Trash,
	} from "phosphor-svelte";

	const actions = [
		{ name: "Copy the link", icon: LinkSimple },
		{ name: "Archive", icon: Archive },
		{ name: "Delete", icon: Trash },
	];
	const sides = ["top", "right", "bottom", "left"] as const;
	const file = "Atelier Morel spring menu final proof for the printer.pdf";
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

{#snippet icon()}
	<Tooltip.Root>
		<Tooltip.Trigger>
			{#snippet child({ props })}
				<Button {...props} variant="outline" icon aria-label="Copy">
					<Copy aria-hidden="true" />
				</Button>
			{/snippet}
		</Tooltip.Trigger>
		<Tooltip.Content>Copy</Tooltip.Content>
	</Tooltip.Root>
{/snippet}

{#snippet shortcut()}
	<Tooltip.Root>
		<Tooltip.Trigger>
			{#snippet child({ props })}
				<Button {...props} variant="outline" icon aria-label="Search">
					<MagnifyingGlass aria-hidden="true" />
				</Button>
			{/snippet}
		</Tooltip.Trigger>
		<Tooltip.Content>Search <Kbd size="sm">⌘K</Kbd></Tooltip.Content>
	</Tooltip.Root>
{/snippet}

{#snippet sentence()}
	<Tooltip.Root>
		<Tooltip.Trigger>
			{#snippet child({ props })}
				<Button {...props} variant="outline">
					<ArrowsClockwise aria-hidden="true" />
					Check again
				</Button>
			{/snippet}
		</Tooltip.Trigger>
		<Tooltip.Content>
			We check your site every night. This checks it now and takes about a minute.
		</Tooltip.Content>
	</Tooltip.Root>
{/snippet}

{#snippet cut()}
	<Tooltip.Root>
		<Tooltip.Trigger>
			{#snippet child({ props })}
				<Button {...props} variant="outline" class="w-full justify-start">
					<span class="truncate">{file}</span>
				</Button>
			{/snippet}
		</Tooltip.Trigger>
		<Tooltip.Content>{file}</Tooltip.Content>
	</Tooltip.Root>
{/snippet}

{#snippet toolbar()}
	<div class="flex gap-1">
		{#each actions as { name, icon: Glyph } (name)}
			<Tooltip.Root>
				<Tooltip.Trigger>
					{#snippet child({ props })}
						<Button {...props} variant="ghost" icon aria-label={name}>
							<Glyph aria-hidden="true" />
						</Button>
					{/snippet}
				</Tooltip.Trigger>
				<Tooltip.Content>{name}</Tooltip.Content>
			</Tooltip.Root>
		{/each}
	</div>
{/snippet}

{#snippet place()}
	<div class="flex flex-wrap gap-2">
		{#each sides as side (side)}
			<Tooltip.Root>
				<Tooltip.Trigger>
					{#snippet child({ props })}
						<Button {...props} variant="outline" size="sm" class="capitalize">{side}</Button>
					{/snippet}
				</Tooltip.Trigger>
				<Tooltip.Content {side}>Saved 2 minutes ago</Tooltip.Content>
			</Tooltip.Root>
		{/each}
	</div>
{/snippet}

{#snippet off()}
	<Tooltip.Root disabled>
		<Tooltip.Trigger>
			{#snippet child({ props })}
				<Button {...props} variant="outline">
					<Copy aria-hidden="true" />
					Copy
				</Button>
			{/snippet}
		</Tooltip.Trigger>
		<Tooltip.Content>Copy</Tooltip.Content>
	</Tooltip.Root>
{/snippet}

<Tooltip.Provider>
	<div class="@container flex w-full max-w-3xl flex-col gap-12">
		<section class="flex flex-col gap-5">
			<SectionHeader title="Kinds" />
			<ul class="flex flex-col gap-8">
				{@render row(icon, "Icon's name", "Every button with only an icon has one.")}
				{@render row(shortcut, "With a shortcut", "People learn the key while they use the mouse.")}
				{@render row(sentence, "A sentence", "It wraps at 320px. Keep it to 2 lines.")}
				{@render row(cut, "Full name", "It shows what the row had no room for.")}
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
				{@render row(
					toolbar,
					"In a group",
					"The first one waits 0.4s. The next ones open at once.",
				)}
				{@render row(off, "Turned off", "The label already says it, so nothing opens.")}
			</ul>
		</section>

		<section class="flex flex-col gap-3 text-sm">
			<SectionHeader title="On a phone" />
			<p class="max-w-prose text-pretty text-muted-foreground">
				A finger can't hover, so a tooltip never opens on touch. Put what people need on the page,
				or in a popover.
			</p>
		</section>
	</div>
</Tooltip.Provider>
