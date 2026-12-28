<script lang="ts" module>
	/** On a picture card the action sits on the picture, so it brings its own ground. */
	const ON_PICTURE = [
		"group-data-[orientation=vertical]/attachment:bg-card",
		"group-data-[orientation=vertical]/attachment:shadow-btn",
		"group-data-[orientation=vertical]/attachment:hover:bg-muted",
	];
</script>

<script lang="ts">
	import { Button, type ButtonProps } from "#src/ui/button/index.js";
	import { getAttachmentTitleId } from "#src/ui/attachment/context.js";

	let {
		ref = $bindable(null),
		variant = "ghost",
		size = "sm",
		icon = true,
		class: className,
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
	class={[ON_PICTURE, className]}
	aria-label={ariaLabel ?? (icon ? "Remove" : undefined)}
	aria-describedby={icon && !ariaLabel ? titleId : undefined}
	{...restProps}
/>
