<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { AttachmentTitle as RawTitle } from "#src/shadcn/attachment/index.js";
	import { getAttachmentTitleId } from "#src/ui/attachment/context.js";

	let {
		ref = $bindable(null),
		id = getAttachmentTitleId(),
		...restProps
	}: ComponentProps<typeof RawTitle> = $props();
</script>

<RawTitle bind:ref {id} {...restProps} />
