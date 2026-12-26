<script lang="ts" module>
	/* shadcn's span around the label can't shrink or wrap, so a long one ran out of the menu. A
	 * caller's last span lines up as a row. */
	const LABEL =
		"*:[span]:last:min-w-0 *:[span]:last:shrink *:[span]:last:whitespace-normal [&>span:last-child>span:last-child]:flex [&>span:last-child>span:last-child]:items-center [&>span:last-child>span:last-child]:gap-2";
</script>

<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { SelectItem as RawItem } from "#src/shadcn/select/index.js";

	let {
		ref = $bindable(null),
		class: className,
		...restProps
	}: ComponentProps<typeof RawItem> = $props();
</script>

<RawItem bind:ref class={["rounded-lg", LABEL, className]} {...restProps} />
