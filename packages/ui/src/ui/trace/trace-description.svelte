<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { TraceDescription as RawDescription } from "#src/shadcn/trace/index.js";

	let {
		ref = $bindable(null),
		class: className,
		...restProps
	}: ComponentProps<typeof RawDescription> = $props();
</script>

<!-- At 70% the grey fell under AA contrast. -->
<RawDescription bind:ref class={["text-muted-foreground", className]} {...restProps} />
