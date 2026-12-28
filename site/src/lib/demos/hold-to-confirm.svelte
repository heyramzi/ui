<script lang="ts">
	import type { Snippet } from "svelte";
	import { Copy, DotsThree, PencilSimple, Trash } from "phosphor-svelte";
	import { HoldToConfirm } from "@heyramzi/ui/components/hold-to-confirm";
	import { SectionHeader } from "@heyramzi/ui/components/section-header";
	import { Button } from "@heyramzi/ui/shadcn/button";
	import * as DropdownMenu from "@heyramzi/ui/shadcn/dropdown-menu";

	let deleted = $state(false);
	let erased = $state(false);
	let menuOpen = $state(false);
	let said = $state("");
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

{#snippet words()}
	<div class="flex items-center gap-3">
		<HoldToConfirm onConfirm={() => (deleted = true)}>
			{#snippet idle()}Hold to delete{/snippet}
			{#snippet holding()}Keep holding{/snippet}
		</HoldToConfirm>
		<p role="status" class="text-sm text-muted-foreground">{deleted ? "Deleted." : ""}</p>
	</div>
{/snippet}

{#snippet small()}
	<HoldToConfirm size="sm" onConfirm={() => (said = "3 contacts removed.")}>
		{#snippet idle()}<Trash aria-hidden="true" />Remove 3 contacts{/snippet}
		{#snippet holding()}<Trash aria-hidden="true" />Hold to remove{/snippet}
	</HoldToConfirm>
{/snippet}

{#snippet quiet()}
	<HoldToConfirm
		variant="ghost"
		size="sm"
		class="text-destructive-ink hover:text-destructive-ink"
		onConfirm={() => (said = "The bank is disconnected.")}
	>
		{#snippet idle()}<Trash aria-hidden="true" />Disconnect the bank{/snippet}
		{#snippet holding()}<Trash aria-hidden="true" />Hold to disconnect{/snippet}
	</HoldToConfirm>
{/snippet}

{#snippet glyph()}
	<HoldToConfirm
		variant="ghost"
		icon
		aria-label="Hold to delete the slide"
		onConfirm={() => (said = "The slide is deleted.")}
	>
		{#snippet idle()}<Trash aria-hidden="true" />{/snippet}
		{#snippet holding()}<Trash aria-hidden="true" weight="fill" />{/snippet}
	</HoldToConfirm>
{/snippet}

{#snippet menu()}
	<DropdownMenu.Root bind:open={menuOpen}>
		<DropdownMenu.Trigger>
			{#snippet child({ props })}
				<Button {...props} variant="outline" icon aria-label="Project actions">
					<DotsThree aria-hidden="true" weight="bold" />
				</Button>
			{/snippet}
		</DropdownMenu.Trigger>
		<DropdownMenu.Content align="start" class="w-52">
			<DropdownMenu.Item><PencilSimple aria-hidden="true" />Rename</DropdownMenu.Item>
			<DropdownMenu.Item><Copy aria-hidden="true" />Duplicate</DropdownMenu.Item>
			<DropdownMenu.Separator />
			<DropdownMenu.Item variant="destructive" closeOnSelect={false}>
				{#snippet child({ props })}
					<HoldToConfirm
						{...props}
						variant={null}
						onConfirm={() => {
							menuOpen = false;
							said = "The project is in the trash.";
						}}
					>
						{#snippet idle()}<Trash aria-hidden="true" />Move to trash{/snippet}
						{#snippet holding()}<Trash aria-hidden="true" />Hold to confirm{/snippet}
					</HoldToConfirm>
				{/snippet}
			</DropdownMenu.Item>
		</DropdownMenu.Content>
	</DropdownMenu.Root>
{/snippet}

{#snippet slow()}
	<div class="flex items-center gap-3">
		<HoldToConfirm duration={2000} onConfirm={() => (erased = true)}>
			{#snippet idle()}Hold to erase the workspace{/snippet}
			{#snippet holding()}Keep holding for 2 seconds{/snippet}
		</HoldToConfirm>
		<p role="status" class="text-sm text-muted-foreground">{erased ? "Erased." : ""}</p>
	</div>
{/snippet}

{#snippet disabled()}
	<HoldToConfirm disabled onConfirm={() => {}}>
		{#snippet idle()}Hold to archive{/snippet}
		{#snippet holding()}Keep holding{/snippet}
	</HoldToConfirm>
{/snippet}

<div class="@container flex w-full max-w-3xl flex-col gap-12">
	<section class="flex flex-col gap-5">
		<SectionHeader title="Kinds" />
		<ul class="flex flex-col gap-8">
			{@render row(words, "With words", "The words say to hold. Let go early and nothing happens.")}
			{@render row(small, "Small", "It sits in a toolbar, with an icon before the words.")}
			{@render row(quiet, "Quiet", "It has no fill at rest, for a page where deleting is rare.")}
			{@render row(glyph, "Icon only", "It needs a name for screen readers.")}
			{@render row(menu, "In a menu", "The whole row fills. The arrow keys reach it.")}
		</ul>
		<p role="status" class="min-h-5 text-sm text-muted-foreground">{said}</p>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader title="States" />
		<ul class="flex flex-col gap-8">
			{@render row(
				slow,
				"Held",
				"The words turn white as the red reaches them. This one takes 2 seconds.",
			)}
			{@render row(disabled, "Disabled", "It fades and takes no press.")}
		</ul>
	</section>
</div>
