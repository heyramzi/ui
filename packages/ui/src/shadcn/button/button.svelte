<script lang="ts" module>
	import { cn, type WithElementRef } from "#src/lib/utils.js";
	import type { HTMLAnchorAttributes, HTMLButtonAttributes } from "svelte/elements";
	import { type VariantProps, tv } from "tailwind-variants";

	// A foreground wash, not `bg-muted`: muted is L 0.94 and the canvas 0.945, so a
	// ghost hover on the page drew nothing. The wash reads on canvas and card alike.
	const wash =
		"hover:bg-foreground/6 hover:text-foreground aria-expanded:bg-foreground/6 aria-expanded:text-foreground";

	export const buttonVariants = tv({
		// Focus is the kit's one ring, `--ring-focus`, written as a utility because the
		// variant shadows (`shadow-key`, `shadow-btn`) would otherwise cover the base-layer rule.
		base: "t-press focus-visible:shadow-(--ring-focus) aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive dark:aria-invalid:border-destructive/50 rounded-lg border border-transparent text-sm font-medium aria-invalid:ring-3 [&_svg:not([class*='size-'])]:size-4 group/button inline-flex shrink-0 items-center justify-center whitespace-nowrap outline-none select-none disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0",
		variants: {
			// Six roles: fill, outline, ghost, destructive, text for a label that wraps, and
			// dashed for an empty slot. `secondary` and `link` went on 4 Sep 2026, one real caller between
			// them.
			variant: {
				// No border above or below: an inset shadow starts inside the border, so `shadow-key`'s
				// lit edge drew a pixel under the top. The sides stay, so swapping variants keeps the width.
				default:
					"border-y-0 bg-primary text-primary-foreground shadow-key hover:bg-primary/90 not-aria-disabled:active:shadow-none [a]:hover:bg-primary/80",
				outline:
					// `bg-card`, not `bg-background`: the background is the grey canvas now, so an
					// outline button on a white panel read as a grey slab.
					"border-border bg-card bg-clip-padding shadow-btn hover:bg-muted hover:border-foreground/15 hover:text-foreground not-aria-disabled:active:shadow-none dark:bg-input/30 dark:border-input dark:hover:bg-input/50 aria-expanded:bg-muted aria-expanded:text-foreground",
				ghost: wash,
				destructive:
					"bg-destructive/10 hover:bg-destructive/20 dark:bg-destructive/20 text-destructive-ink focus-visible:border-destructive/40 dark:hover:bg-destructive/30",
				// Quiet text that opens an editor or a menu: a ghost that wraps to as many lines as its
				// label needs, aligned left, never a fixed-height square.
				text: wash,
				// WHY a variant and not a class every call site writes: "add another

				// row", "add a step", "attach a call" is one affordance, and it was hand-drawn eleven times across the app with four radii, three text sizes and three different hover hues.

				// A dashed edge says the slot is empty and the click fills it; nothing else in the set says that.
				dashed:
					"border-dashed border-border bg-clip-padding text-muted-foreground hover:border-muted-foreground/40 hover:bg-muted/40 hover:text-foreground",
			},
			// Three heights; a square button is one of them with `icon` set. Eight
			// until 4 Sep 2026: `icon-lg` had no caller, `xs` drew 24px into a 28px
			// row.

			// WHY: every height is authored for a mouse. Under a thumb, Apple's floor is 44px, so each size grows wherever a coarse pointer exists.

			// WHY sm carries a hit area: 28px is under the 32px desktop floor, so an ::after box keeps it 32px (44 on coarse) without changing its look.

			// Icon buttons grow both axes because they have no label to widen them. any-pointer, not pointer: see the note in tokens/base.css.
			size: {
				sm: "relative after:absolute after:top-1/2 after:left-1/2 after:h-[max(100%,2rem)] after:w-[max(100%,2rem)] after:-translate-x-1/2 after:-translate-y-1/2 any-pointer-coarse:after:h-[max(100%,2.75rem)] any-pointer-coarse:after:w-[max(100%,2.75rem)] h-7 gap-1 px-2.5 text-(length:--text-control) has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3.5 any-pointer-coarse:h-10 any-pointer-coarse:px-3",
				default:
					"h-(--control-height) gap-1.5 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2 any-pointer-coarse:px-3.5",
				lg: "h-9 gap-1.5 px-3 has-data-[icon=inline-end]:pr-2.5 has-data-[icon=inline-start]:pl-2.5 any-pointer-coarse:h-11 any-pointer-coarse:px-3.5",
			},
			/** A glyph with no label: square at the height its size already sets. */
			icon: { true: "", false: "" },
		},
		compoundVariants: [
			// After `size` so its heights lose: a text button is as tall as its lines.
			{
				variant: "text",
				class:
					"h-auto min-h-(--control-height) min-w-0 shrink justify-start py-1 text-left whitespace-normal any-pointer-coarse:h-auto any-pointer-coarse:min-h-11",
			},
			{ variant: "text", size: "sm", class: "min-h-7" },
			{
				size: "sm",
				icon: true,
				class: "size-7 px-0 any-pointer-coarse:size-10 any-pointer-coarse:px-0",
			},
			{
				size: "default",
				icon: true,
				class: "size-8 px-0 any-pointer-coarse:size-11 any-pointer-coarse:px-0",
			},
			{
				size: "lg",
				icon: true,
				class: "size-9 px-0 any-pointer-coarse:size-11 any-pointer-coarse:px-0",
			},
		],
		defaultVariants: {
			variant: "default",
			size: "default",
			icon: false,
		},
	});

	export type ButtonVariant = VariantProps<typeof buttonVariants>["variant"];
	export type ButtonSize = VariantProps<typeof buttonVariants>["size"];

	export type ButtonProps = WithElementRef<HTMLButtonAttributes> &
		WithElementRef<HTMLAnchorAttributes> & {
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
	import { Spinner } from "#src/shadcn/spinner/index.js";

	let {
		class: className,
		variant = "default",
		size = "default",
		icon = false,
		ref = $bindable(null),
		href = undefined,
		type = "button",
		disabled,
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
		busy
			? { "aria-busy": true, "aria-disabled": true, onclickcapture: ignore }
			: {},
	);

	const classes = $derived(
		cn(
			buttonVariants({ variant, size, icon }),
			animated && "relative",
			busy && "cursor-progress",
			className,
		),
	);
</script>

{#snippet content()}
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
{/snippet}

{#if href}
	<a
		bind:this={ref}
		data-slot="button"
		class={classes}
		href={disabled ? undefined : href}
		aria-disabled={disabled}
		role={disabled ? "link" : undefined}
		tabindex={disabled ? -1 : undefined}
		{...restProps}
		{...busyProps}
	>
		{@render content()}
	</a>
{:else}
	<button
		bind:this={ref}
		data-slot="button"
		class={classes}
		{type}
		{disabled}
		{...restProps}
		{...busyProps}
	>
		{@render content()}
	</button>
{/if}
