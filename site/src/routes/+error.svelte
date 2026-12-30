<script lang="ts">
	import { page } from "$app/state";
	import PageHeading from "#lib/PageHeading.svelte";
	import { Button } from "@heyramzi/ui/shadcn/button";

	const missing = $derived(page.status === 404);
</script>

<svelte:head>
	<title>{missing ? "Page not found" : "Something broke"} | heyramzi/ui</title>
</svelte:head>

<div class="min-h-[60dvh]">
	<PageHeading
		title={missing ? "This page isn't here." : "This page didn't load."}
		lede={
			missing
				? "The part may have been renamed or removed. Search finds it if it still exists."
				: (page.error?.message ?? "Try again in a moment.")
		}
		crumbs={[{ label: String(page.status) }]}
	/>
	<div class="flex flex-wrap gap-2">
		<Button href="/components">Browse all parts</Button>
		<Button href="/" variant="outline">Home</Button>
	</div>
</div>
