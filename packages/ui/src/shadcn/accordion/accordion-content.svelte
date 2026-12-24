<script lang="ts">
	import "#src/shadcn/collapsible/fold.css";
	import { Accordion as AccordionPrimitive } from "bits-ui";
	import { cn, type WithoutChild } from "#src/lib/utils.js";

	let {
		ref = $bindable(null),
		class: className,
		children,
		...restProps
	}: WithoutChild<AccordionPrimitive.ContentProps> = $props();
</script>

<AccordionPrimitive.Content
	bind:ref
	data-slot="accordion-content"
	class="t-fold text-sm"
	{...restProps}
>
	<div>
		<div class={cn("pt-0 pb-4 [&_p:not(:last-child)]:mb-4", className)}>
			{@render children?.()}
		</div>
	</div>
</AccordionPrimitive.Content>
