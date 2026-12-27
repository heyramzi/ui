<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { AttachmentTrigger as RawTrigger } from "#src/shadcn/attachment/index.js";
	import { getAttachmentTitleId } from "#src/ui/attachment/context.js";

	let { ref = $bindable(null), ...restProps }: ComponentProps<typeof RawTrigger> = $props();

	const titleId = getAttachmentTitleId();
</script>

<!-- With no aria-label, the card's title names the trigger, since it has no text of its own. -->
<RawTrigger
	bind:ref
	aria-labelledby={restProps["aria-label"] ? undefined : titleId}
	{...restProps}
/>
