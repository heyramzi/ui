<script lang="ts">
	import type { Snippet } from "svelte";
	import { Mark } from "@heyramzi/ui/components/mark";
	import { SectionHeader } from "@heyramzi/ui/components/section-header";
	import * as Avatar from "@heyramzi/ui/shadcn/avatar";
	import type { AvatarSize } from "@heyramzi/ui/shadcn/avatar";
	import { Check, User } from "phosphor-svelte";
	import atelier from "#lib/demos/marks/atelier.svg?url";

	// Keyed by the kit's own names, so a new size fails the typecheck until it's drawn here.
	const sizes: Record<AvatarSize, { name: string; use: string }> = {
		xs: { name: "Extra small, 20px", use: "In a chip or on a line of small text." },
		sm: { name: "Small, 24px", use: "In a list row or beside a comment." },
		default: { name: "Default, 32px", use: "In a menu or a list of members." },
		lg: { name: "Large, 40px", use: "In the header of a person's page." },
	};
	const sizeNames = Object.keys(sizes) as AvatarSize[];

	const team = [
		{ name: "Julien Morel", initials: "JM", photo: "/avatars/02.png" },
		{ name: "Ana Okafor", initials: "AO", photo: "/avatars/10.png" },
		{ name: "Bruno Weiss", initials: "BW", photo: undefined },
	];

	// Not an image, so it fails like a dead link does, with no request sent.
	const broken = "data:image/png;base64,AA==";
</script>

{#snippet row(part: Snippet, name: string, use: string)}
	<li class="grid grid-cols-[9rem_minmax(0,1fr)] items-center gap-x-3 @lg:gap-x-6">
		<div class="flex items-center gap-2">{@render part()}</div>
		<div class="text-sm">
			<p class="font-medium tabular-nums">{name}</p>
			<p class="text-pretty text-muted-foreground">{use}</p>
		</div>
	</li>
{/snippet}

{#snippet own()}
	<Avatar.Root class="size-7"><Avatar.Fallback>JM</Avatar.Fallback></Avatar.Root>
	<Avatar.Root class="size-14"><Avatar.Fallback>JM</Avatar.Fallback></Avatar.Root>
{/snippet}

{#snippet photo()}
	<Avatar.Root>
		<Avatar.Image src="/avatars/02.png" alt="Julien Morel" />
		<Avatar.Fallback>JM</Avatar.Fallback>
	</Avatar.Root>
{/snippet}

{#snippet initials()}
	<Avatar.Root><Avatar.Fallback>JM</Avatar.Fallback></Avatar.Root>
{/snippet}

{#snippet failed()}
	<Avatar.Root>
		<Avatar.Image src={broken} alt="Ana Okafor" />
		<Avatar.Fallback>AO</Avatar.Fallback>
	</Avatar.Root>
{/snippet}

{#snippet nobody()}
	<Avatar.Root>
		<Avatar.Fallback><User class="size-4" aria-label="Nobody" /></Avatar.Fallback>
	</Avatar.Root>
{/snippet}

{#snippet people(size: AvatarSize)}
	{#each team as { name, initials, photo } (name)}
		<Avatar.Root {size}>
			{#if photo}<Avatar.Image src={photo} alt={name} />{/if}
			<Avatar.Fallback>{initials}</Avatar.Fallback>
		</Avatar.Root>
	{/each}
{/snippet}

{#snippet group()}
	<Avatar.Group>{@render people("default")}</Avatar.Group>
{/snippet}

{#snippet groupCount()}
	<Avatar.Group>
		{@render people("default")}
		<Avatar.GroupCount>+4</Avatar.GroupCount>
	</Avatar.Group>
{/snippet}

{#snippet smallGroup()}
	<Avatar.Group>
		{@render people("xs")}
		<Avatar.GroupCount>+4</Avatar.GroupCount>
	</Avatar.Group>
{/snippet}

{#snippet dot()}
	<Avatar.Root>
		<Avatar.Image src="/avatars/10.png" alt="Ana Okafor" />
		<Avatar.Fallback>AO</Avatar.Fallback>
		<Avatar.Badge class="bg-success"><span class="sr-only">Online</span></Avatar.Badge>
	</Avatar.Root>
{/snippet}

{#snippet check()}
	<Avatar.Root size="lg">
		<Avatar.Image src="/avatars/02.png" alt="Julien Morel" />
		<Avatar.Fallback>JM</Avatar.Fallback>
		<Avatar.Badge><Check weight="bold" aria-label="Approved" /></Avatar.Badge>
	</Avatar.Root>
{/snippet}

{#snippet person()}
	<span class="flex items-center gap-2 text-sm">
		<Avatar.Root size="sm" aria-hidden="true">
			<Avatar.Image src="/avatars/02.png" alt="" />
			<Avatar.Fallback>JM</Avatar.Fallback>
		</Avatar.Root>
		Julien Morel
	</span>
{/snippet}

{#snippet company()}
	<span class="flex items-center gap-2 text-sm">
		<Mark
			src={atelier}
			label="Atelier Morel"
			class="size-6 rounded-md outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10"
		/>
		Atelier Morel
	</span>
{/snippet}

<div class="@container flex w-full max-w-3xl flex-col gap-12">
	<section class="flex flex-col gap-5">
		<SectionHeader title="Sizes" />
		<ul class="flex flex-col gap-5">
			{#each sizeNames as size (size)}
				{@const { name, use } = sizes[size]}
				{#snippet part()}
					<Avatar.Root {size}>
						<Avatar.Image src="/avatars/02.png" alt="Julien Morel" />
						<Avatar.Fallback>JM</Avatar.Fallback>
					</Avatar.Root>
					<Avatar.Root {size}><Avatar.Fallback>BW</Avatar.Fallback></Avatar.Root>
				{/snippet}
				{@render row(part, name, use)}
			{/each}
			{@render row(own, "Your own size", "Set it with a class. The letters follow the width.")}
		</ul>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader title="Photo or initials" />
		<ul class="flex flex-col gap-5">
			{@render row(photo, "Photo", "Use it when the person has one.")}
			{@render row(initials, "Initials", "They stand in when there's no photo.")}
			{@render row(failed, "Photo that fails", "The link is dead, so the initials stay.")}
			{@render row(nobody, "Nobody", "A task with no owner yet.")}
		</ul>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader title="Group" />
		<ul class="flex flex-col gap-5">
			{@render row(group, "Group", "A few people on the same thing.")}
			{@render row(groupCount, "With a count", "Show 3 or 4 faces. The count holds the rest.")}
			{@render row(smallGroup, "Extra small", "The count takes the size of the avatars.")}
		</ul>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader title="Badge" />
		<ul class="flex flex-col gap-5">
			{@render row(dot, "Dot", "The person is online.")}
			{@render row(check, "Icon", "The person approved it. The icon needs 32px or more.")}
		</ul>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader title="Avatar or logo?" />
		<ul class="flex flex-col gap-5">
			{@render row(person, "Avatar", "A person is round.")}
			{@render row(company, "Mark", "A company is a square with a thin outline.")}
		</ul>
	</section>
</div>
