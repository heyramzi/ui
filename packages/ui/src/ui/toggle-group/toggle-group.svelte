<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { ToggleGroup as RawToggleGroup } from "#src/shadcn/toggle-group/index.js";

	let {
		ref = $bindable(null),
		value = $bindable(),
		class: className,
		...restProps
	}: ComponentProps<typeof RawToggleGroup> = $props();
</script>

<!-- `never` for the same reason as inside: one value or several, and `$bindable` splits them. -->
<RawToggleGroup
	bind:ref
	bind:value={value as never}
	class={["drop:data-[spacing=0]:data-[variant=outline]:shadow-xs rounded-lg", className]}
	{...restProps}
/>
