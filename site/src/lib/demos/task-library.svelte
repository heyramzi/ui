<script lang="ts">
	import { page } from "$app/state";
	import { DocumentBody } from "@heyramzi/ui/components/docs";
	import { Button } from "@heyramzi/ui/shadcn/button";
	import { TaskLibrary } from "@heyramzi/ui/work";
	import { PencilSimple } from "phosphor-svelte";
	import { groups, headingsOf, sopHtml, tasks } from "#lib/fixtures/task-library.js";

	// The open task lives in the URL. An app gives each task its own page, such as /tasks/thumbnail.
	const selectedId = $derived(page.url.hash.match(/^#task=(.*)$/)?.[1] ?? "thumbnail");
	const selected = $derived(tasks.find((task) => task.id === selectedId));
</script>

<div class="h-195 w-full">
	<TaskLibrary
		{tasks}
		{groups}
		{selectedId}
		hrefFor={(task) => `#task=${task.id}`}
		listHref="#task="
		headings={selected ? headingsOf(selected) : []}
	>
		{#snippet document(task)}
			<DocumentBody html={sopHtml(task)} />
		{/snippet}
		{#snippet detailActions(task)}
			<Button size="sm" variant="outline">
				<PencilSimple aria-hidden="true" class="size-4" />
				{task.hasSop ? "Edit" : "Write the SOP"}
			</Button>
		{/snippet}
	</TaskLibrary>
</div>
