<script lang="ts">
	import { Button, type ButtonProps } from "#src/ui/button/index.js";
	import { getAttachmentTitleId } from "#src/ui/attachment/context.js";

	let {
		ref = $bindable(null),
		variant = "ghost",
		size = "sm",
		icon = true,
		"aria-label": ariaLabel,
		...restProps
	}: ButtonProps = $props();

	const titleId = getAttachmentTitleId();
</script>

<!-- shadcn's action is its Button with a slot, so ours is our Button with the same slot. An unnamed
     icon action reads "Remove", with the card's title as its description. -->
<Button
	bind:ref
	data-slot="attachment-action"
	{variant}
	{size}
	{icon}
	aria-label={ariaLabel ?? (icon ? "Remove" : undefined)}
	aria-describedby={icon && !ariaLabel ? titleId : undefined}
	{...restProps}
/>
