<script lang="ts" module>
	import { MinusIcon } from "phosphor-svelte";

	/** Each glyph a raw shadcn part asks for by its Phosphor name. */
	const ICONS = { MinusIcon };
</script>

<script lang="ts">
	// shadcn names one glyph per icon set and its site picks one. We only have Phosphor.
	let {
		phosphor,
		class: className,
	}: {
		phosphor: keyof typeof ICONS;
		lucide?: string;
		tabler?: string;
		hugeicons?: string;
		remixicon?: string;
		class?: string;
	} = $props();

	const Icon = $derived(ICONS[phosphor]);
</script>

<Icon aria-hidden="true" class={className} />
