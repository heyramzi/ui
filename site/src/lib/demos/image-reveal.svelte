<script lang="ts">
	import type { Snippet } from "svelte";
	import { SectionHeader } from "@heyramzi/ui/components/section-header";
	import { ImageReveal } from "@heyramzi/ui/effects/image-reveal";
	import { Button } from "@heyramzi/ui/shadcn/button";

	const photos = [
		{ src: "/demos/desk.webp", alt: "A laptop on a long desk by a tall window" },
		{ src: "/demos/office.webp", alt: "Pink chairs around a meeting table" },
	];
	let shown = $state(0);
	let loading = $state(false);

	/** Stands in for a picture that takes a moment to arrive. */
	function next() {
		loading = true;
		setTimeout(() => {
			shown = (shown + 1) % photos.length;
			loading = false;
		}, 1200);
	}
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

{#snippet arrives()}
	<div class="flex flex-col items-start gap-3">
		<ImageReveal
			src={loading ? undefined : photos[shown].src}
			alt={photos[shown].alt}
			class="aspect-video rounded-xl"
		/>
		<Button variant="outline" size="sm" disabled={loading} onclick={next}>Next photo</Button>
	</div>
{/snippet}

{#snippet waits()}
	<ImageReveal alt="" class="aspect-video rounded-xl" />
{/snippet}

<div class="@container flex w-full max-w-3xl flex-col gap-5">
	<SectionHeader title="States" />
	<ul class="flex flex-col gap-8">
		{@render row(arrives, "It arrives", "Tiles take the photo's colours, then clear to show it.")}
		{@render row(waits, "Waiting", "With no photo yet, the tiles drift until one comes.")}
	</ul>
</div>
