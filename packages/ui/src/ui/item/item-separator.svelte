<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { ItemSeparator as Raw } from "#src/shadcn/item/index.js";

	let { ref = $bindable(null), ...restProps }: ComponentProps<typeof Raw> = $props();
</script>

<!-- Decorative: a list may only hold its rows, and a screen reader counted the line as one. -->
<Raw bind:ref decorative {...restProps} />
