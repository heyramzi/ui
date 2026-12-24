<script lang="ts">
	import Demo from "#lib/demos/pages/work.svelte";
	import DetailDemo from "#lib/demos/pages/work-detail.svelte";
	import DocHeading from "#lib/DocHeading.svelte";
	import PackagePage from "#lib/PackagePage.svelte";
	import { pages } from "#lib/pages.js";
</script>

<PackagePage {...pages["/work"]}>
	<div data-demo-stage><Demo /></div>
	<section class="mt-14" aria-labelledby="task-detail">
		<DocHeading id="task-detail" class="mb-4">Task detail</DocHeading>
		<div data-demo-stage><DetailDemo /></div>
	</section>
</PackagePage>
