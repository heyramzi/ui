<script lang="ts">
	import Demo from "#lib/demos/pages/onboarding.svelte";
	import PackagePage from "#lib/PackagePage.svelte";
	import { pages } from "#lib/pages.js";
</script>

<PackagePage {...pages["/onboarding"]}>
	<div data-demo-stage><Demo /></div>
</PackagePage>
