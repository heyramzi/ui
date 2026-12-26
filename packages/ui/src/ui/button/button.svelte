<script lang="ts" module>
	import type { ButtonProps as RawButtonProps } from "#src/shadcn/button/index.js";
	import type { ButtonSize, ButtonVariant } from "#src/ui/button/button-variants.js";

	export type ButtonProps = Omit<RawButtonProps, "variant" | "size"> & {
		variant?: ButtonVariant;
		size?: ButtonSize;
		icon?: boolean;
		/**
		 * Working: clicks do nothing, and past 300 ms a spinner takes the label's place at the
		 * same width. Pass `false` at rest.
		 */
		loading?: boolean;
	};
</script>

<script lang="ts">
	import { untrack } from "svelte";
	import { FEEDBACK_MS } from "#src/lib/motion.js";
	import { cn } from "#src/lib/utils.js";
	import { Button as RawButton } from "#src/shadcn/button/index.js";
	import { Spinner } from "#src/shadcn/spinner/index.js";
	import { buttonChanges, rawVariant } from "#src/ui/button/button-variants.js";

	let {
		class: className,
		variant = "default",
		size = "default",
		icon = false,
		ref = $bindable(null),
		loading,
		children,
		...restProps
	}: ButtonProps = $props();

	let spinning = $state(false);
	let shownAt = 0;

	// Busy lasts as long as the spinner does, so what the button shows and takes agree.
	const busy = $derived(Boolean(loading) || spinning);
	const animated = $derived(loading !== undefined || spinning);

	$effect(() => {
		const working = Boolean(loading);
		if (working === untrack(() => spinning)) return;
		const wait = working
			? FEEDBACK_MS.delay
			: Math.max(0, shownAt + FEEDBACK_MS.hold - performance.now());
		const timer = setTimeout(() => {
			spinning = working;
			shownAt = performance.now();
		}, wait);
		return () => clearTimeout(timer);
	});

	// WHY not `disabled` or `pointer-events: none`: the first drops focus, the second clicks
	// whatever sits behind. Captured, so it runs before the caller's `onclick` or a submit.
	function ignore(event: MouseEvent) {
		event.preventDefault();
		event.stopImmediatePropagation();
	}

	const busyProps = $derived(
		busy ? { "aria-busy": true, "aria-disabled": true, onclickcapture: ignore } : {},
	);
</script>

<RawButton
	bind:ref
	variant={rawVariant(variant)}
	{size}
	class={[
		buttonChanges({ variant, size, icon }),
		animated && "relative",
		busy && "cursor-progress",
		className,
	]}
	{...restProps}
	{...busyProps}
>
	{#if animated}
		<!-- Hidden, the label keeps its place and still names the button, so the width holds. -->
		<span
			data-slot="button-label"
			class={cn(
				"inline-flex min-w-0 grow [align-items:inherit] [justify-content:inherit] gap-[inherit] transition-[opacity,scale] duration-[var(--duration-quick)] ease-[var(--ease-smooth-out)]",
				spinning && "scale-90 opacity-0 motion-reduce:scale-100",
			)}
		>
			{@render children?.()}
		</span>
		<span
			aria-hidden="true"
			data-slot="button-spinner"
			class={cn(
				"pointer-events-none absolute inset-0 grid place-items-center transition-[opacity,scale] ease-[var(--ease-smooth-out)]",
				spinning
					? "duration-[var(--duration-quick)]"
					: "scale-75 opacity-0 duration-[var(--duration-micro)] motion-reduce:scale-100",
			)}
		>
			<Spinner
				class={cn(
					"motion-reduce:animate-pulse!",
					size === "sm" && "size-3.5",
					!spinning && "[animation-play-state:paused]!",
				)}
			/>
		</span>
	{:else}
		{@render children?.()}
	{/if}
</RawButton>
