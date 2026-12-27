<script lang="ts" module>
	const LOOK =
		"drop:duration-200 drop:data-[active=false]:duration-400 drop:data-[active=false]:ease-[cubic-bezier(0.7,0,0.84,0)] drop:data-[active=true]:ease-[cubic-bezier(0.23,1,0.32,1)] bg-card duration-fast ease-smooth-out data-[active=false]:duration-quick";
</script>

<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { ArrowDown } from "phosphor-svelte";
	import { MessageScrollerButton as RawButton } from "#src/shadcn/message-scroller/index.js";
	import { Button } from "#src/ui/button/index.js";

	let {
		ref = $bindable(null),
		class: className,
		direction = "end",
		children,
		onclick,
		...restProps
	}: Omit<ComponentProps<typeof RawButton>, "variant" | "size" | "child"> = $props();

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
