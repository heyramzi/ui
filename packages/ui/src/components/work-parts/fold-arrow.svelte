<script lang="ts">
	import { CaretDown } from "phosphor-svelte";
	import { cn } from "#src/lib/utils.js";

	interface Props {
		open: boolean;
		class?: string;
	}

	let { open, class: className }: Props = $props();
</script>

<!-- The arrow beside a heading that folds: it points down when open and right when shut, and turns
     on the fast step. Under reduced motion it jumps. -->
<CaretDown
	aria-hidden="true"
	class={cn(
		"size-3.5 shrink-0 transition-transform duration-fast ease-smooth-out motion-reduce:transition-none",
		!open && "-rotate-90",
		className,
	)}
/>
