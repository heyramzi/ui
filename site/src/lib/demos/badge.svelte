<script lang="ts">
	import type { Snippet } from "svelte";
	import { CountChip, TagChip } from "@heyramzi/ui/components/chip";
	import { SectionHeader } from "@heyramzi/ui/components/section-header";
	import type { Tone } from "@heyramzi/ui/lib/tone.js";
	import { Badge, type BadgeSize, type BadgeVariant } from "@heyramzi/ui/shadcn/badge";
	import { StatusBadge } from "@heyramzi/ui/status";
	import { ArrowSquareOut, Lock } from "phosphor-svelte";
	import { salesStatuses } from "#lib/fixtures/sales.js";

	// Keyed by the kit's own names, so a new variant, tone or size fails the typecheck until it's drawn here.
	const variants: Record<NonNullable<BadgeVariant>, { label: string; use: string }> = {
		outline: { label: "Invoice", use: "A plain fact, like a type or a plan. Start with this one." },
		secondary: { label: "Optional", use: "The same fact when it has to be spotted in a list." },
		default: { label: "New", use: "The one label that must stand out. One per view." },
		destructive: { label: "Card expired", use: "It says something is wrong." },
	};
	const tones: Record<Tone, { label: string; use: string }> = {
		neutral: { label: "Not rated", use: "There's nothing to judge yet." },
		accent: { label: "Recommended", use: "The one we'd pick." },
		info: { label: "Beta", use: "Good to know. It needs no action." },
		success: { label: "On budget", use: "It's going well." },
		warning: { label: "Low margin", use: "Look at it soon." },
		destructive: { label: "High risk", use: "It needs fixing now." },
	};
	const sizes: Record<NonNullable<BadgeSize>, { name: string; height: string }> = {
		default: { name: "Default", height: "20px" },
		sm: { name: "Small", height: "16px" },
	};

	const variantNames = Object.keys(variants) as (keyof typeof variants)[];
	const toneNames = Object.keys(tones) as (keyof typeof tones)[];
	const sizeNames = Object.keys(sizes) as (keyof typeof sizes)[];

	const sentence = (name: string) => name[0].toUpperCase() + name.slice(1);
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

{#snippet plainLink()}
	<Badge variant="outline" href="#badge-links">
		Invoice 204<ArrowSquareOut aria-hidden="true" data-icon="inline-end" weight="bold" />
	</Badge>
{/snippet}

{#snippet toneLink()}
	<Badge tone="warning" href="#badge-links">Low margin</Badge>
{/snippet}

{#snippet badge()}
	<Badge variant="outline">Invoice</Badge>
{/snippet}

{#snippet status()}
	<StatusBadge statuses={salesStatuses} status="won" />
{/snippet}

{#snippet count()}
	<CountChip count={12} aria-label="12 unread" />
{/snippet}

{#snippet tag()}
	<TagChip>Q1 launch</TagChip>
{/snippet}

<div class="@container flex w-full max-w-3xl flex-col gap-12">
	<section class="flex flex-col gap-5">
		<SectionHeader title="Variants" />
		<ul class="flex flex-col gap-5">
			{#each variantNames as variant (variant)}
				{@const { label, use } = variants[variant]}
				{#snippet part()}<Badge {variant}>{label}</Badge>{/snippet}
				{@render row(part, sentence(variant), use)}
			{/each}
		</ul>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader title="Tones" />
		<ul class="flex flex-col gap-5">
			{#each toneNames as tone (tone)}
				{@const { label, use } = tones[tone]}
				{#snippet part()}<Badge {tone}>{label}</Badge>{/snippet}
				{@render row(part, sentence(tone), use)}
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
					<th scope="col" class="pb-2 font-normal">Beside text</th>
				</tr>
			</thead>
			<tbody>
				{#each sizeNames as size (size)}
					{@const { name, height } = sizes[size]}
					<tr>
						<th scope="row" class="py-2 font-medium">
							{name}
							<span class="block font-normal text-muted-foreground tabular-nums">{height}</span>
						</th>
						<td class="py-2 pr-4 @lg:pr-10">
							<div class="flex"><Badge variant="secondary" {size}>Optional</Badge></div>
						</td>
						<td class="py-2 pr-4 @lg:pr-10">
							<div class="flex">
								<Badge variant="secondary" {size}>
									<Lock aria-hidden="true" data-icon="inline-start" weight="bold" />Private
								</Badge>
							</div>
						</td>
						<td class="py-2">
							<span class={["flex items-center gap-1.5", size === "sm" && "text-xs"]}>
								Kickoff<Badge variant="outline" {size}>Call</Badge>
							</span>
						</td>
					</tr>
				{/each}
			</tbody>
		</table>
	</section>

	<section id="badge-links" class="flex flex-col gap-5">
		<SectionHeader title="As a link" />
		<ul class="flex flex-col gap-5">
			{@render row(plainLink, "Link", "It opens the record it names. Hover it or tab to it.")}
			{@render row(toneLink, "Link with a tone", "The tint gets deeper and keeps its colour.")}
		</ul>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader title="Badge, status, count or tag?" />
		<ul class="flex flex-col gap-5">
			{@render row(badge, "Badge", "A fact that stays the same, like a type or a plan.")}
			{@render row(status, "StatusBadge", "A step the record moves through. It's always a pill.")}
			{@render row(count, "CountChip", "A number of things, like unread messages.")}
			{@render row(tag, "TagChip", "A label the user typed and can remove.")}
		</ul>
	</section>
</div>
