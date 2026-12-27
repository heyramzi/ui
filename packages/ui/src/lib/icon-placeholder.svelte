<script lang="ts" module>
	import {
		CaretDownIcon,
		CaretUpIcon,
		CheckCircleIcon,
		CheckIcon,
		CircleNotchIcon,
		InfoIcon,
		MinusIcon,
		WarningIcon,
		XCircleIcon,
		XIcon,
	} from "phosphor-svelte";

	/** Each glyph a raw shadcn part asks for by its Phosphor name. */
	const ICONS = {
		CaretDownIcon,
		CaretUpIcon,
		CheckCircleIcon,
		CheckIcon,
		InfoIcon,
		MinusIcon,
		// The kit's spinner is the open ring, here as in `Spinner`.
		SpinnerIcon: CircleNotchIcon,
		WarningIcon,
		XCircleIcon,
		XIcon,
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
