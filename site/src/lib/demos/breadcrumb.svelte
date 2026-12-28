<script lang="ts">
	import type { Snippet } from "svelte";
	import { CaretDown } from "phosphor-svelte";
	import { SectionHeader } from "@heyramzi/ui/components/section-header";
	import * as Breadcrumb from "@heyramzi/ui/shadcn/breadcrumb";
	import { Button } from "@heyramzi/ui/shadcn/button";
	import * as DropdownMenu from "@heyramzi/ui/shadcn/dropdown-menu";

	const TRAIL = ["Clients", "Brightwell Studio", "2027 projects", "Website", "Design", "Homepage"];
	const FOLDED = TRAIL.slice(1, 4);
	const SIBLINGS = ["Website", "Brand book", "Newsletter"];
	const here = "#breadcrumb-kinds";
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

{#snippet step(label: string)}
	<Breadcrumb.Item><Breadcrumb.Link href={here}>{label}</Breadcrumb.Link></Breadcrumb.Item>
	<Breadcrumb.Separator />
{/snippet}

{#snippet short()}
	<Breadcrumb.Root aria-label="Path, short">
		<Breadcrumb.List>
			{@render step("Clients")}
			{@render step("Brightwell Studio")}
			<Breadcrumb.Item><Breadcrumb.Page>Website</Breadcrumb.Page></Breadcrumb.Item>
		</Breadcrumb.List>
	</Breadcrumb.Root>
{/snippet}

{#snippet folded()}
	<Breadcrumb.Root aria-label="Path, folded">
		<Breadcrumb.List>
			{@render step("Clients")}
			<Breadcrumb.Item>
				<DropdownMenu.Root>
					<DropdownMenu.Trigger>
						{#snippet child({ props })}
							<Button
								{...props}
								variant="ghost"
								size="sm"
								icon
								class="text-muted-foreground"
								aria-label="3 more steps"
							>
								<Breadcrumb.Ellipsis />
							</Button>
						{/snippet}
					</DropdownMenu.Trigger>
					<DropdownMenu.Content align="start">
						{#each FOLDED as label (label)}
							<DropdownMenu.Item>
								{#snippet child({ props })}<a {...props} href={here}>{label}</a>{/snippet}
							</DropdownMenu.Item>
						{/each}
					</DropdownMenu.Content>
				</DropdownMenu.Root>
			</Breadcrumb.Item>
			<Breadcrumb.Separator />
			{@render step("Design")}
			<Breadcrumb.Item><Breadcrumb.Page>Homepage</Breadcrumb.Page></Breadcrumb.Item>
		</Breadcrumb.List>
	</Breadcrumb.Root>
{/snippet}

{#snippet withMenu()}
	<Breadcrumb.Root aria-label="Path, with a menu">
		<Breadcrumb.List>
			{@render step("Brightwell Studio")}
			<Breadcrumb.Item>
				<DropdownMenu.Root>
					<DropdownMenu.Trigger>
						{#snippet child({ props })}
							<Button
								{...props}
								variant="ghost"
								size="sm"
								class="-mx-1.5 font-normal text-foreground"
								aria-current="page"
							>
								Website
								<CaretDown aria-hidden="true" class="text-muted-foreground" />
							</Button>
						{/snippet}
					</DropdownMenu.Trigger>
					<DropdownMenu.Content align="start">
						{#each SIBLINGS as label (label)}
							<DropdownMenu.Item>
								{#snippet child({ props })}<a {...props} href={here}>{label}</a>{/snippet}
							</DropdownMenu.Item>
						{/each}
					</DropdownMenu.Content>
				</DropdownMenu.Root>
			</Breadcrumb.Item>
		</Breadcrumb.List>
	</Breadcrumb.Root>
{/snippet}

{#snippet slash()}
	<Breadcrumb.Root aria-label="Path, with slashes">
		<Breadcrumb.List>
			<Breadcrumb.Item><Breadcrumb.Link href={here}>Docs</Breadcrumb.Link></Breadcrumb.Item>
			<Breadcrumb.Separator>/</Breadcrumb.Separator>
			<Breadcrumb.Item><Breadcrumb.Page>Invoices</Breadcrumb.Page></Breadcrumb.Item>
		</Breadcrumb.List>
	</Breadcrumb.Root>
{/snippet}

{#snippet every()}
	<Breadcrumb.Root aria-label="Path, every step">
		<Breadcrumb.List>
			{#each TRAIL.slice(0, -1) as label (label)}{@render step(label)}{/each}
			<Breadcrumb.Item><Breadcrumb.Page>{TRAIL.at(-1)}</Breadcrumb.Page></Breadcrumb.Item>
		</Breadcrumb.List>
	</Breadcrumb.Root>
{/snippet}

{#snippet longName()}
	<Breadcrumb.Root aria-label="Path, long name">
		<Breadcrumb.List class="flex-nowrap">
			{@render step("Contracts")}
			<Breadcrumb.Item class="min-w-0">
				<Breadcrumb.Page
					class="truncate"
					title="Master services agreement with Brightwell Studio, 2027"
				>
					Master services agreement with Brightwell Studio, 2027
				</Breadcrumb.Page>
			</Breadcrumb.Item>
		</Breadcrumb.List>
	</Breadcrumb.Root>
{/snippet}

<div class="@container flex w-full max-w-3xl flex-col gap-12">
	<section id="breadcrumb-kinds" class="flex flex-col gap-5">
		<SectionHeader title="Kinds" />
		<ul class="flex flex-col gap-8">
			{@render row(short, "Short", "The last step is the page you're on, so it isn't a link.")}
			{@render row(folded, "Folded", "The dots open the steps in the middle.")}
			{@render row(
				withMenu,
				"With a menu",
				"The page you're on opens a list of the pages beside it.",
			)}
			{@render row(slash, "With slashes", "Any mark can stand between the steps.")}
		</ul>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader title="States" />
		<ul class="flex flex-col gap-8">
			{@render row(
				every,
				"Many steps",
				"They wrap onto the next line. Past 4 steps, fold the middle.",
			)}
			{@render row(longName, "Long name", "The end is cut and the path stays on one line.")}
		</ul>
	</section>
</div>
