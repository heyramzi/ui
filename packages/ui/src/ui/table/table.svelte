<script lang="ts">
	import "#src/ui/table/table.css";
	import type { ComponentProps } from "svelte";
	import { Table as Raw } from "#src/shadcn/table/index.js";

	let {
		ref = $bindable(null),
		class: className,
		...restProps
	}: ComponentProps<typeof Raw> = $props();

	// WHY: Safari never focuses a scroller by itself, so a keyboard couldn't reach the hidden
	// columns. A table that fits gets no tab stop. The stop says the table's name.
	function tabStopWhileScrolling(table: HTMLTableElement) {
		const box = table.parentElement;
		if (!box) return;
		const sync = () => {
			const name = table.ariaLabel ?? table.caption?.textContent.trim();
			if (box.scrollWidth <= box.clientWidth) {
				for (const attribute of ["tabindex", "role", "aria-label"]) box.removeAttribute(attribute);
				return;
			}
			box.tabIndex = 0;
			if (!name) return;
			box.role = "group";
			box.ariaLabel = name;
		};
		const sizes = new ResizeObserver(sync);
		sizes.observe(box);
		sizes.observe(table);
		return () => sizes.disconnect();
	}
</script>

<!-- WHY the floor: on a phone a four-column table squeezes every cell to about 90px. At this width
     the container scrolls sideways instead. A caller's own `min-w-*` replaces it, and a narrow
     table opts out with `min-w-0`. -->
<Raw bind:ref class={["min-w-[34rem]", className]} {...restProps} {@attach tabStopWhileScrolling} />
