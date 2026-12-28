<script lang="ts" module>
	/** A picture is faint while it uploads, and comes up to full strength once it's in. */
	const ARRIVE =
		"*:data-[slot=attachment-media]:transition-opacity *:data-[slot=attachment-media]:duration-(--duration-fast) *:data-[slot=attachment-media]:ease-(--ease-smooth-out)";
</script>

<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { Attachment as RawAttachment } from "#src/shadcn/attachment/index.js";
	import { setAttachmentTitleId } from "#src/ui/attachment/context.js";

	let {
		ref = $bindable(null),
		class: className,
		...restProps
	}: ComponentProps<typeof RawAttachment> = $props();

	const uid = $props.id();
	setAttachmentTitleId(`${uid}-title`);
</script>

<RawAttachment bind:ref class={[ARRIVE, className]} {...restProps} />
