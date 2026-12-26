<script lang="ts">
	import { onDestroy, type Snippet } from "svelte";
	import { SectionHeader } from "@heyramzi/ui/components/section-header";
	import { Avatar, AvatarFallback } from "@heyramzi/ui/shadcn/avatar";
	import { Button } from "@heyramzi/ui/shadcn/button";
	import { Card, CardContent } from "@heyramzi/ui/shadcn/card";
	import { Skeleton, SkeletonDelay } from "@heyramzi/ui/shadcn/skeleton";

	const people = [
		{ initials: "LM", name: "Léa Martin", role: "Project lead" },
		{ initials: "TO", name: "Tom Okafor", role: "Designer" },
		{ initials: "IS", name: "Inès Silva", role: "Developer" },
	];
	const loads = {
		fast: { ms: 100, note: "It took 100\u00a0ms, so no skeleton showed." },
		slow: { ms: 1600, note: "It took 1.6\u00a0s, so the skeleton held the place." },
	};

	let loading = $state(false);
	let last = $state<keyof typeof loads>();
	// Each replay is a first load: a new key starts the list from blank.
	let run = $state(0);
	let timer: ReturnType<typeof setTimeout> | undefined;

	function load(speed: keyof typeof loads) {
		clearTimeout(timer);
		loading = true;
		last = speed;
		run += 1;
		timer = setTimeout(() => (loading = false), loads[speed].ms);
	}

	onDestroy(() => clearTimeout(timer));
</script>

{#snippet row(part: Snippet, name: string, use: string)}
	<li
		class="grid gap-x-6 gap-y-3 @lg:grid-cols-[16rem_minmax(0,1fr)] @lg:items-center @lg:gap-x-10"
	>
		<div class="w-full max-w-64">{@render part()}</div>
		<div class="text-sm">
			<p class="font-medium">{name}</p>
			<p class="text-pretty text-muted-foreground">{use}</p>
		</div>
	</li>
{/snippet}

{#snippet lines()}
	<div class="flex flex-col gap-2">
		<Skeleton class="h-3.5 w-full" />
		<Skeleton class="h-3.5 w-full" />
		<Skeleton class="h-3.5 w-3/5" />
	</div>
{/snippet}

{#snippet person()}
	<div class="flex h-10 items-center gap-3">
		<Skeleton class="size-8 shrink-0 rounded-full" />
		<div class="flex flex-1 flex-col gap-2">
			<Skeleton class="h-3.5 w-28" />
			<Skeleton class="h-3 w-20" />
		</div>
	</div>
{/snippet}

{#snippet card()}
	<Card size="sm" class="data-[size=sm]:pt-0">
		<Skeleton class="aspect-video rounded-none" />
		<CardContent class="flex flex-col gap-2">
			<Skeleton class="h-4 w-2/3" />
			<Skeleton class="h-3 w-full" />
			<Skeleton class="h-3 w-1/2" />
		</CardContent>
	</Card>
{/snippet}

<div class="@container flex w-full max-w-3xl flex-col gap-12">
	<section class="flex flex-col gap-5">
		<SectionHeader title="Shapes" />
		<ul class="flex flex-col gap-8">
			{@render row(lines, "Text", "One bar per line. The last one is shorter.")}
			{@render row(person, "Avatar row", "A circle for the photo, then the name and the role.")}
			{@render row(card, "Card", "The real card with bars where the content goes.")}
		</ul>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader title="Fast and slow loads" />
		<p class="max-w-prose text-sm text-pretty text-muted-foreground">
			SkeletonDelay waits 150&nbsp;ms before it shows the skeleton, then keeps it for at least
			300&nbsp;ms. A quick answer never flashes.
		</p>
		<div class="flex gap-2">
			<Button variant="outline" onclick={() => load("fast")}>Fast load</Button>
			<Button variant="outline" onclick={() => load("slow")}>Slow load</Button>
		</div>
		<!-- The height is held, so the blank first 150 ms doesn't move the page. -->
		<div class="h-36 max-w-64" aria-busy={loading}>
			{#key run}
				<SkeletonDelay {loading}>
					{#snippet skeleton()}
						<div class="flex flex-col gap-3">
							{#each people as { name } (name)}{@render person()}{/each}
						</div>
					{/snippet}
					<ul class="flex flex-col gap-3">
						{#each people as { initials, name, role } (name)}
							<li class="flex h-10 items-center gap-3">
								<Avatar><AvatarFallback>{initials}</AvatarFallback></Avatar>
								<div class="text-sm">
									<p class="font-medium">{name}</p>
									<p class="text-xs text-muted-foreground">{role}</p>
								</div>
							</li>
						{/each}
					</ul>
				</SkeletonDelay>
			{/key}
		</div>
		<p role="status" class="min-h-5 text-sm text-muted-foreground">
			{#if last && !loading}{loads[last].note}{/if}
		</p>
	</section>
</div>
