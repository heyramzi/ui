<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { AlertDescription as Raw } from "#src/shadcn/alert/index.js";

	let {
		ref = $bindable(null),
		class: className,
		...restProps
	}: ComponentProps<typeof Raw> = $props();
</script>

<!-- A link is underlined. A `Button` with an `href` is a link too, and keeps its own look. -->
<Raw
	bind:ref
	class={[
		"drop:text-balance drop:md:text-pretty drop:[&_p:not(:last-child)]:mb-4 drop:[&_a]:underline drop:[&_a]:underline-offset-3 drop:[&_a]:hover:text-foreground",
		"col-start-2 grid justify-items-start gap-1",
		"[&_a:not([data-slot=button])]:underline [&_a:not([data-slot=button])]:underline-offset-3 [&_a:not([data-slot=button])]:hover:text-foreground",
		className,
	]}
	{...restProps}
/>
