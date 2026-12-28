<script lang="ts">
	import Demo from "#lib/demos/pages/work.svelte";
	import PackagePage from "#lib/PackagePage.svelte";
	import { pages } from "#lib/pages.js";
</script>

<PackagePage {...pages["/work"]}>
	<div data-demo-stage><Demo /></div>
</PackagePage>
