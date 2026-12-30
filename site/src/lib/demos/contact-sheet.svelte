<script lang="ts">
	import type { Snippet } from "svelte";
	import {
		ContactSheet,
		DownloadSlides,
		type RenderedSlide,
	} from "@heyramzi/ui/components/contact-sheet";
	import { SectionCard } from "@heyramzi/ui/components/section-card";
	import { SectionHeader } from "@heyramzi/ui/components/section-header";

	const title = "Write the brief before the call";
	const slides: RenderedSlide[] = [1, 2, 3, 4, 5, 6, 7].map((n) => ({
		n,
		src: `/demos/slides/${n}.webp`,
		thumb: `/demos/slides/${n}-thumb.webp`,
		download: `write-the-brief-${n}.webp`,
	}));

	const photos = ["desk", "office", "workspace"].map((name, i) => ({
		n: i + 1,
		src: `/demos/${name}.webp`,
		thumb: `/demos/${name}.webp`,
	}));

	// The second slide's files hold nothing, as when a render stops halfway.
	const empty = "data:image/webp;base64,";
	const broken = slides
		.slice(0, 3)
		.map((slide) => (slide.n === 2 ? { ...slide, src: empty, thumb: empty } : slide));

	const french = {
		slide: (name: string, n: number) => `${name}, slide ${n}`,
		open: (n: number) => `Ouvrir la slide ${n}`,
		download: (n: number) => `Télécharger la slide ${n}`,
		downloadAll: "Tout télécharger",
		downloadFailed: "Échec du téléchargement, réessayer",
		previous: "Slide précédente",
		next: "Slide suivante",
		close: "Fermer",
		position: (n: number, of: number) => `Slide ${n} sur ${of}`,
		notLoaded: "Image introuvable",
		retry: "Réessayer",
	};
</script>

{#snippet row(part: Snippet, name: string, use: string)}
	<li class="flex min-w-0 flex-col gap-3">
		<div class="text-sm">
			<p class="font-medium">{name}</p>
			<p class="text-pretty text-muted-foreground">{use}</p>
		</div>
		{@render part()}
	</li>
{/snippet}

{#snippet whole()}
	<SectionCard title="Slides">
		{#snippet actions()}
			<DownloadSlides {title} {slides} />
		{/snippet}
		<ContactSheet {title} {slides} />
	</SectionCard>
{/snippet}

{#snippet narrow()}
	<div class="w-full max-w-80">
		<ContactSheet {title} slides={slides.slice(0, 4)} />
	</div>
{/snippet}

{#snippet wide()}
	<ContactSheet title="The studio" slides={photos} preset="16:9" />
{/snippet}

{#snippet tall()}
	<ContactSheet title="The studio" slides={photos} preset="9:16" />
{/snippet}

{#snippet translated()}
	<SectionCard title="Slides">
		{#snippet actions()}
			<DownloadSlides {title} slides={slides.slice(0, 3)} labels={french} />
		{/snippet}
		<ContactSheet {title} slides={slides.slice(0, 3)} labels={french} />
	</SectionCard>
{/snippet}

{#snippet lost()}
	<SectionCard title="Slides">
		<ContactSheet {title} slides={broken} />
	</SectionCard>
{/snippet}

<div class="@container flex w-full max-w-3xl flex-col gap-12">
	<section class="flex flex-col gap-5">
		<SectionHeader title="Kinds" />
		<ul class="flex flex-col gap-10">
			{@render row(
				whole,
				"A whole set",
				"Press a slide to see it full size, then swipe or use the arrow keys.",
			)}
			{@render row(
				narrow,
				"In a narrow column",
				"Two in a row, so a slide stays big enough to read.",
			)}
			{@render row(wide, "Wide slides", "The preset sets the shape. These can't be downloaded.")}
			{@render row(tall, "Tall slides", "The same pictures at 9:16.")}
			{@render row(translated, "In French", "Every word comes from labels.")}
		</ul>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader title="States" />
		<ul class="flex flex-col gap-10">
			{@render row(lost, "A slide that's missing", "Its tile says so, and the others still open.")}
		</ul>
	</section>
</div>
