<script lang="ts" module>
	// It floats over the messages, so an outline button's two dark washes are mixed into the card
	// here. See-through, the words under it ran through the arrow.
	const LOOK =
		"drop:duration-200 drop:data-[active=false]:duration-400 drop:data-[active=false]:ease-[cubic-bezier(0.7,0,0.84,0)] drop:data-[active=true]:ease-[cubic-bezier(0.23,1,0.32,1)] bg-card dark:bg-[color-mix(in_oklab,var(--color-input)_30%,var(--color-card))] dark:hover:bg-[color-mix(in_oklab,var(--color-input)_50%,var(--color-card))] duration-fast ease-smooth-out data-[active=false]:duration-quick";
</script>

<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { prefersReducedMotion } from "svelte/motion";
	import { ArrowDown } from "phosphor-svelte";
	import { MessageScrollerButton as RawButton } from "#src/shadcn/message-scroller/index.js";
	import { Button } from "#src/ui/button/index.js";

	// Named, or the packed types can't spell out the raw part's props.
	interface Props extends Omit<ComponentProps<typeof RawButton>, "variant" | "size" | "child"> {}

	let {
		ref = $bindable(null),
		class: className,
		direction = "end",
		behavior,
		children,
		onclick,
		...restProps
	}: Props = $props();

	// The primitive blurs the button and it turns inert at the end, dropping focus to the page.
	// Focus goes to the thread instead.
	function handleClick(event: MouseEvent & { currentTarget: EventTarget & HTMLButtonElement }) {
		onclick?.(event);
		if (event.defaultPrevented) return;
		const viewport = event.currentTarget
			.closest('[data-slot="message-scroller"]')
			?.querySelector<HTMLElement>('[data-slot="message-scroller-viewport"]');
		queueMicrotask(() => viewport?.focus({ preventScroll: true }));
	}
</script>

<RawButton
	bind:ref
	{direction}
	behavior={behavior ?? (prefersReducedMotion.current ? "auto" : "smooth")}
	variant="outline"
	size="sm"
	onclick={handleClick}
	class={[LOOK, className]}
	{...restProps}
>
	{#snippet child({ props })}
		<Button variant="outline" size="sm" icon={!children} {...props}>
			{#if children}
				{@render children()}
			{:else}
				<ArrowDown aria-hidden="true" />
				<span class="sr-only">{direction === "end" ? "Scroll to end" : "Scroll to start"}</span>
			{/if}
		</Button>
	{/snippet}
</RawButton>
