<script lang="ts">
	import { Response } from "@heyramzi/ui/ai/response";
	import DocHeading from "#lib/DocHeading.svelte";
	import PageHeading from "#lib/PageHeading.svelte";
	import { formatDay, releases } from "#lib/changelog.js";

	const description =
		"Every @heyramzi/ui release, newest first: breaking changes, new parts and fixes.";
</script>

<svelte:head>
	<title>Changelog | heyramzi/ui</title><meta name="description" content={description} />
</svelte:head>

<article class="max-w-3xl pb-12">
	<PageHeading title="Changelog" lede={description} />

	{#each releases as release (release.id)}
		<section aria-labelledby={release.id} class="mt-14 first-of-type:mt-0">
			<div class="flex flex-wrap items-baseline gap-x-3">
				<DocHeading id={release.id}>{release.version}</DocHeading>
				{#if release.date}
					<time datetime={release.date} class="text-sm text-muted-foreground">
						{formatDay(release.date)}
					</time>
				{/if}
			</div>
			{#if release.body}
				<Response
					content={release.body}
					class="mt-4 text-sm leading-6 text-muted-foreground [&_a]:text-foreground [&_code]:font-mono [&_code]:text-xs [&_code]:text-foreground [&_h3]:mt-8 [&_h3]:mb-3 [&_h3]:text-sm [&_h3]:font-medium [&_h3]:text-foreground [&_li]:my-1.5 [&_ul]:ml-5"
				/>
			{/if}
		</section>
	{/each}
</article>
