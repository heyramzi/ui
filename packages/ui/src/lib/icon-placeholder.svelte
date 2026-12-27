<script lang="ts" module>
	import {
		CaretDownIcon,
		CaretLeftIcon,
		CaretRightIcon,
		CaretUpIcon,
		CheckIcon,
		DotsThreeIcon,
		MinusIcon,
	} from "phosphor-svelte";

	/** Each glyph a raw shadcn part asks for by its Phosphor name. */
	const ICONS = {
		CaretDownIcon,
		CaretLeftIcon,
		CaretRightIcon,
		CaretUpIcon,
		CheckIcon,
		DotsThreeIcon,
		MinusIcon,
	};
</script>

<script lang="ts">
	// shadcn names one glyph per icon set and its site picks one. We only have Phosphor.
	let {
		phosphor,
		class: className,
		"data-slot": slot,
		"data-icon": place,
	}: {
		phosphor: keyof typeof ICONS;
		lucide?: string;
		tabler?: string;
		hugeicons?: string;
		remixicon?: string;
		class?: string;
		"data-slot"?: string;
		"data-icon"?: string;
		"aria-hidden"?: boolean;
	} = $props();

	const Icon = $derived(ICONS[phosphor]);
</script>

<Icon aria-hidden="true" data-slot={slot} data-icon={place} class={className} />
