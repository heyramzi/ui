<script lang="ts" module>
	import {
		ArrowDownIcon,
		CaretDownIcon,
		CaretLeftIcon,
		CaretRightIcon,
		CaretUpIcon,
		CheckIcon,
		CircleIcon,
		CircleNotchIcon,
		CopyIcon,
		DotsThreeIcon,
		MagnifyingGlassIcon,
		MinusIcon,
		SidebarSimpleIcon,
	} from "phosphor-svelte";

	/** Each glyph a raw shadcn part asks for by its Phosphor name. The spinner is a ring here. */
	const ICONS = {
		ArrowDownIcon,
		CaretDownIcon,
		CaretLeftIcon,
		CaretRightIcon,
		CaretUpIcon,
		CheckIcon,
		CircleIcon,
		CopyIcon,
		DotsThreeIcon,
		MagnifyingGlassIcon,
		MinusIcon,
		SidebarIcon: SidebarSimpleIcon,
		SpinnerIcon: CircleNotchIcon,
	};
</script>

<script lang="ts">
	import type { ComponentProps } from "svelte";
	import type { PhosphorIcon } from "#src/lib/icon-types.js";

	// shadcn names one glyph per icon set and its site picks one. We only have Phosphor.
	let {
		phosphor,
		lucide: _lucide,
		tabler: _tabler,
		hugeicons: _hugeicons,
		remixicon: _remixicon,
		...restProps
	}: ComponentProps<PhosphorIcon> & {
		phosphor: keyof typeof ICONS;
		lucide?: string;
		tabler?: string;
		hugeicons?: string;
		remixicon?: string;
	} = $props();

	const Icon: PhosphorIcon = $derived(ICONS[phosphor]);
	// A glyph with a name of its own, like the spinner's, is read out.
	const hidden = $derived(restProps["aria-label"] ? undefined : true);
</script>

<Icon aria-hidden={hidden} {...restProps} />
