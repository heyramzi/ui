<script lang="ts" module>
	import {
		ArrowDownIcon,
		CaretDownIcon,
		CaretRightIcon,
		CaretUpIcon,
		CheckIcon,
		CopyIcon,
		MagnifyingGlassIcon,
		MinusIcon,
		SidebarSimpleIcon,
	} from "phosphor-svelte";

	/** Each glyph a raw shadcn part asks for by its Phosphor name. */
	const ICONS = {
		ArrowDownIcon,
		CaretDownIcon,
		CaretRightIcon,
		CaretUpIcon,
		CheckIcon,
		CopyIcon,
		MagnifyingGlassIcon,
		MinusIcon,
		SidebarIcon: SidebarSimpleIcon,
	};
</script>

<script lang="ts">
	// shadcn names one glyph per icon set and its site picks one. We only have Phosphor.
	let {
		phosphor,
		class: className,
		"data-slot": slot,
	}: {
		phosphor: keyof typeof ICONS;
		lucide?: string;
		tabler?: string;
		hugeicons?: string;
		remixicon?: string;
		class?: string;
		"data-slot"?: string;
		"aria-hidden"?: boolean;
	} = $props();

	const Icon = $derived(ICONS[phosphor]);
</script>

<Icon aria-hidden="true" data-slot={slot} class={className} />
