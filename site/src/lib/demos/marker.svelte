<script lang="ts">
	import type { Snippet } from "svelte";
	import { SectionHeader } from "@heyramzi/ui/components/section-header";
	import * as Marker from "@heyramzi/ui/shadcn/marker";
	import { Spinner } from "@heyramzi/ui/shadcn/spinner";
	import { FileText, GitBranch, MagnifyingGlass } from "phosphor-svelte";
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

{#snippet note()}
	<Marker.Root>
		<Marker.Icon><GitBranch aria-hidden="true" /></Marker.Icon>
		<Marker.Content>Switched to a new branch</Marker.Content>
	</Marker.Root>
{/snippet}

{#snippet divider()}
	<Marker.Root variant="separator">
		<Marker.Content>Today</Marker.Content>
	</Marker.Root>
{/snippet}

{#snippet bordered()}
	<Marker.Root variant="border">
		<Marker.Icon><MagnifyingGlass aria-hidden="true" /></Marker.Icon>
		<Marker.Content>Read 4 files about the invoice export</Marker.Content>
	</Marker.Root>
{/snippet}

{#snippet link()}
	<Marker.Root class="any-pointer-coarse:min-h-11">
		{#snippet child({ props })}
			<a href="#marker-kinds" {...props}>
				<Marker.Icon><FileText aria-hidden="true" /></Marker.Icon>
				<Marker.Content>Open the signed contract</Marker.Content>
			</a>
		{/snippet}
	</Marker.Root>
{/snippet}

{#snippet working()}
	<Marker.Root role="status">
		<Marker.Icon><Spinner /></Marker.Icon>
		<Marker.Content class="shimmer">Reading your files</Marker.Content>
	</Marker.Root>
{/snippet}

<div class="@container flex w-full max-w-3xl flex-col gap-12">
	<section id="marker-kinds" class="flex flex-col gap-5">
		<SectionHeader title="Kinds" />
		<ul class="flex flex-col gap-8">
			{@render row(note, "A note", "It says what happened between two messages.")}
			{@render row(divider, "A divider", "A date or an event splits the thread in two.")}
			{@render row(bordered, "With a line", "The line under it closes one step before the next.")}
			{@render row(
				link,
				"A link",
				"The whole line opens the thing it names. Hover makes it stand out.",
			)}
		</ul>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader title="States" />
		<ul class="flex flex-col gap-8">
			{@render row(working, "Working", "A light crosses the words until the work is done.")}
		</ul>
	</section>
</div>
