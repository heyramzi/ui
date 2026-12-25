<script lang="ts">
	import { RadioGroup as RadioGroupPrimitive } from "bits-ui";
	import { Circle } from "phosphor-svelte";
	import { cn, type WithoutChildrenOrChild } from "#src/lib/utils.js";

	let {
		ref = $bindable(null),
		class: className,
		...restProps
	}: WithoutChildrenOrChild<RadioGroupPrimitive.ItemProps> = $props();
</script>

<RadioGroupPrimitive.Item
	bind:ref
	data-slot="radio-group-item"
	class={cn(
		"border-input data-checked:border-primary data-checked:bg-primary dark:data-checked:bg-primary focus-visible:border-ring aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive dark:bg-input/30 relative after:absolute after:-inset-2 any-pointer-coarse:after:-inset-3.5 aspect-square size-4 shrink-0 rounded-full border shadow-field transition-[background-color,border-color] duration-[var(--duration-micro)] ease-[var(--ease-smooth-out)] focus-visible:transition-[background-color] outline-none focus-visible:shadow-(--ring-focus) disabled:cursor-not-allowed disabled:opacity-50",
		className,
	)}
	{...restProps}
>
	{#snippet children({ checked })}
		<div data-slot="radio-group-indicator" class="relative flex items-center justify-center">
			<!-- Always drawn, so it can leave. It waits for the circle to fill on the way in only. -->
			<Circle
				aria-hidden="true"
				weight="fill"
				class={cn(
					"fill-primary-foreground absolute start-1/2 top-1/2 size-2 -translate-x-1/2 -translate-y-1/2 transition-[scale,opacity] ease-[var(--ease-smooth-out)] motion-reduce:scale-100",
					checked
						? "scale-100 opacity-100 delay-[var(--duration-micro)] duration-[var(--duration-quick)]"
						: "scale-50 opacity-0 duration-[var(--duration-micro)]",
				)}
			/>
		</div>
	{/snippet}
</RadioGroupPrimitive.Item>
