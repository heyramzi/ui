<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { Attachment as RawAttachment } from "#src/shadcn/attachment/index.js";
	import { setAttachmentTitleId } from "#src/ui/attachment/context.js";

	let { ref = $bindable(null), ...restProps }: ComponentProps<typeof RawAttachment> = $props();

	const uid = $props.id();
	setAttachmentTitleId(`${uid}-title`);
</script>

<RawAttachment bind:ref {...restProps} />
