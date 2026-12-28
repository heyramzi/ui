<script lang="ts">
	import type { Snippet } from "svelte";
	import { SectionHeader } from "@heyramzi/ui/components/section-header";
	import { Button, type ButtonSize, type ButtonVariant } from "@heyramzi/ui/shadcn/button";
	import * as DropdownMenu from "@heyramzi/ui/shadcn/dropdown-menu";
	import { CaretDown, Plus } from "phosphor-svelte";

	// Keyed by the kit's own names, so a new variant or size fails the typecheck until it's drawn here.
	const roles: Record<NonNullable<ButtonVariant>, { label: string; use: string }> = {
		default: { label: "Save changes", use: "The main action. One per view." },
		outline: { label: "Export", use: "A second action beside the main one." },
		ghost: { label: "Cancel", use: "A quiet action, in a toolbar or a row." },
		destructive: { label: "Delete project", use: "Deletes or removes something." },
		dashed: { label: "Add a step", use: "Fills an empty slot, like the next row of a list." },
		text: {
			label: "Call the client before Friday",
			use: "Text you click to edit. It wraps when it's long.",
		},
	};
	const sizes: Record<NonNullable<ButtonSize>, { name: string; height: string }> = {
		sm: { name: "Small", height: "28px" },
		default: { name: "Default", height: "32px" },
		lg: { name: "Large", height: "36px" },
	};

	const variants = Object.keys(roles) as (keyof typeof roles)[];
	const heights = Object.keys(sizes) as (keyof typeof sizes)[];

	let saving = $state(false);

	async function save() {
		saving = true;
		await new Promise((resolve) => setTimeout(resolve, 1600));
		saving = false;
	}
</script>

{#snippet row(part: Snippet, name: string, use: string)}
	<li class="grid grid-cols-[9rem_minmax(0,1fr)] items-center gap-x-3 @lg:gap-x-6">
		<div class="grid justify-items-start">{@render part()}</div>
		<div class="text-sm">
			<p class="font-medium">{name}</p>
			<p class="text-pretty text-muted-foreground">{use}</p>
		</div>
	</li>
{/snippet}

{#snippet rest()}
	<Button>Save changes</Button>
{/snippet}

{#snippet open()}
	<DropdownMenu.Root>
		<DropdownMenu.Trigger>
			{#snippet child({ props })}
				<Button {...props} variant="outline">
					Export
					<CaretDown aria-hidden="true" data-icon="inline-end" />
				</Button>
			{/snippet}
		</DropdownMenu.Trigger>
		<DropdownMenu.Content align="start">
			<DropdownMenu.Item>PDF</DropdownMenu.Item>
			<DropdownMenu.Item>Spreadsheet</DropdownMenu.Item>
		</DropdownMenu.Content>
	</DropdownMenu.Root>
{/snippet}

{#snippet link()}
	<Button href="/components/badge" variant="outline" disabled>Next page</Button>
{/snippet}

{#snippet disabled()}
	<Button disabled>Save changes</Button>
{/snippet}

{#snippet loading()}
	<Button loading={saving} onclick={save}>Save changes</Button>
{/snippet}

<div class="@container flex w-full max-w-3xl flex-col gap-12">
	<section class="flex flex-col gap-5">
		<SectionHeader title="Roles" />
		<ul class="flex flex-col gap-5">
			{#each variants as variant (variant)}
				{@const { label, use } = roles[variant]}
				{#snippet part()}<Button {variant}>{label}</Button>{/snippet}
				{@render row(part, variant[0].toUpperCase() + variant.slice(1), use)}
			{/each}
		</ul>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader title="Sizes" />
		<table class="w-fit text-left text-sm">
			<thead class="text-muted-foreground">
				<tr>
					<td class="w-18 @lg:w-42"></td>
					<th scope="col" class="pr-4 pb-2 font-normal @lg:pr-10">Label</th>
					<th scope="col" class="pr-4 pb-2 font-normal @lg:pr-10">With icon</th>
					<th scope="col" class="pb-2 font-normal">Icon only</th>
				</tr>
			</thead>
			<tbody>
				{#each heights as size (size)}
					{@const { name, height } = sizes[size]}
					<tr>
						<th scope="row" class="py-2 font-medium">
							{name}
							<span class="block font-normal text-muted-foreground tabular-nums">{height}</span>
						</th>
						<td class="py-2 pr-4 @lg:pr-10"><Button variant="outline" {size}>Invite</Button></td>
						<td class="py-2 pr-4 @lg:pr-10">
							<Button variant="outline" {size}>
								<Plus aria-hidden="true" data-icon="inline-start" />Invite
							</Button>
						</td>
						<td class="py-2">
							<Button variant="outline" {size} icon aria-label="Invite">
								<Plus aria-hidden="true" />
							</Button>
						</td>
					</tr>
				{/each}
			</tbody>
		</table>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader title="States" />
		<ul class="flex flex-col gap-5">
			{@render row(rest, "Rest", "Hover it, press it or tab to it.")}
			{@render row(open, "Open", "Click it. It keeps the hover look while its menu is open.")}
			{@render row(disabled, "Disabled", "The action can't run yet.")}
			{@render row(link, "Disabled link", "It fades like a button, and Tab skips it.")}
			{@render row(loading, "Loading", "Click it to run a 1.6\u00a0s save.")}
		</ul>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader title="Side by side" />
		<div class="flex items-center gap-2">
			<Button variant="ghost">Cancel</Button>
			<Button variant="outline">Save draft</Button>
			<Button>Publish</Button>
		</div>
	</section>
</div>
