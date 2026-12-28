<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { cn } from "#src/lib/utils.js";
	import { ScrollArea as RawScrollArea } from "#src/shadcn/scroll-area/index.js";
	import { BAR } from "#src/ui/scroll-area/scroll-area-scrollbar.svelte";

	let {
		ref = $bindable(null),
		viewportRef = $bindable(null),
		class: className,
		type = "auto",
		scrollbarXClasses,
		scrollbarYClasses,
		role,
		"aria-label": label,
		"aria-labelledby": labelledby,
		...restProps
	}: ComponentProps<typeof RawScrollArea> = $props();

	const named = $derived(Boolean(label || labelledby));

	// shadcn passes no props to the box that scrolls, so its name and its tab stop are set here.
	$effect(() => {
		const viewport = viewportRef;
		if (!viewport) return;
		const attributes = {
			tabindex: "0",
			role: named ? (role ?? "region") : null,
			"aria-label": label,
			"aria-labelledby": labelledby,
		};
		for (const [name, value] of Object.entries(attributes)) {
			if (value) viewport.setAttribute(name, value);
			else viewport.removeAttribute(name);
		}
	});

	// The ring is a shadow, which high contrast mode drops, so there it's an outline.
	const VIEWPORT =
		"[&>[data-slot=scroll-area-viewport]]:transition-none [&>[data-slot=scroll-area-viewport]:focus-visible]:ring-0 [&>[data-slot=scroll-area-viewport]:focus-visible]:shadow-(--ring-focus) forced-colors:[&>[data-slot=scroll-area-viewport]:focus-visible]:outline-2 forced-colors:[&>[data-slot=scroll-area-viewport]:focus-visible]:outline-solid";
</script>

<RawScrollArea
	bind:ref
	bind:viewportRef
	{type}
	role={named ? undefined : role}
	class={[VIEWPORT, className]}
	scrollbarXClasses={cn(BAR, scrollbarXClasses)}
	scrollbarYClasses={cn(BAR, scrollbarYClasses)}
	{...restProps}
/>
