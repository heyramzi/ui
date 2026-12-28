<script lang="ts">
	// =========================
	// IMPORTS
	// =========================
	import "#src/effects/theme-toggle/ThemeToggle.css";
	import { cn } from "#src/lib/utils.js";
	import { Switch } from "bits-ui";
	import { Monitor, Moon, Sun } from "phosphor-svelte";
	import { buttonVariants } from "#src/ui/button/index.js";
	import { revealTheme } from "#src/lib/theme-transition.js";

	// =========================
	// TYPES
	// =========================
	interface Props {
		/** Used when `mode` is absent. */
		isDark?: boolean;
		/** The icon follows the mode: Sun, Moon or Monitor. The slide variant has no third state, so `system` reads as light. */
		mode?: "light" | "dark" | "system";
		/** Fires after the wipe has started. The caller flips the theme here. */
		onToggle: (event: MouseEvent) => void;
		/** `slide` is a pill track with a thumb that moves between a sun and a moon. */
		variant?: "outline" | "ghost" | "inverted" | "slide";
		/** Alias for `variant="inverted"`. */
		inverted?: boolean;
		/** A button is 32px at `sm` and 36px at `default`, like Button. The slide is 32px and 40px. */
		size?: "default" | "sm";
		/** Overrides the aria-label and the screen-reader text. */
		label?: string;
		title?: string;
		/** Apply the change without the circular wipe. */
		skipTransition?: boolean;
		class?: string;
	}

	// =========================
	// PROPS
	// =========================
	let {
		isDark,
		mode,
		onToggle,
		variant = "outline",
		inverted = false,
		size = "sm",
		label,
		title,
		skipTransition = false,
		class: className,
	}: Props = $props();

	// =========================
	// DERIVED
	// =========================
	let active = $derived(mode ?? (isDark ? "dark" : "light"));
	let style = $derived(inverted ? "inverted" : variant);
	let text = $derived(
		label ?? (mode ? `Theme: ${mode}` : isDark ? "Switch to light mode" : "Switch to dark mode"),
	);
	// A switch reads its own on or off, so its name stays put instead of naming the next press.
	let slideText = $derived(label ?? "Dark mode");

	// =========================
	// FUNCTIONS
	// =========================
	function handleClick(event: MouseEvent) {
		revealTheme(event, () => onToggle(event), { skip: skipTransition });
	}

	// bits-ui flips a switch on keydown with no click, and `onToggle` wants a MouseEvent, so the
	// key becomes the click a plain button would have fired. preventDefault stops bits-ui's own.
	function clickOnKey(event: KeyboardEvent & { currentTarget: HTMLButtonElement }) {
		if (event.key !== "Enter" && event.key !== " ") return;
		event.preventDefault();
		event.currentTarget.click();
	}

	function iconClass(show: boolean, tilt: "rotate-90" | "-rotate-90") {
		return `absolute size-4 transition-[opacity,scale,rotate] duration-fast ease-smooth-out motion-reduce:transition-opacity ${
			show
				? "scale-100 rotate-0 opacity-100"
				: `scale-90 ${tilt} opacity-0 motion-reduce:scale-100 motion-reduce:rotate-0`
		}`;
	}
</script>

<!-- =========================== -->
<!-- MARKUP -->
<!-- =========================== -->
{#if style === "slide"}
	<!-- WHY a no-op setter: the theme is the caller's, so `onclick` hands it the MouseEvent and
	     the switch only mirrors `active`. -->
	<Switch.Root
		bind:checked={() => active === "dark", () => {}}
		onclick={handleClick}
		onkeydown={clickOnKey}
		aria-label={slideText}
		{title}
		data-mode={active === "dark" ? "dark" : "light"}
		class={cn("theme-toggle-slide", size === "default" && "theme-toggle-slide--lg", className)}
	>
		<span class="theme-toggle-slide__glow" aria-hidden="true"></span>
		<span class="theme-toggle-slide__icon theme-toggle-slide__icon--sun" aria-hidden="true">
			<Sun aria-hidden="true" size={14} weight="fill" />
		</span>
		<span class="theme-toggle-slide__icon theme-toggle-slide__icon--moon" aria-hidden="true">
			<Moon aria-hidden="true" size={14} weight="fill" />
		</span>
		<span class="theme-toggle-slide__thumb" aria-hidden="true">
			<Sun
				aria-hidden="true"
				size={14}
				weight="fill"
				class="theme-toggle-slide__mark theme-toggle-slide__mark--sun"
			/>
			<Moon
				aria-hidden="true"
				size={14}
				weight="fill"
				class="theme-toggle-slide__mark theme-toggle-slide__mark--moon"
			/>
		</span>
		<span class="sr-only">{slideText}</span>
	</Switch.Root>
{:else}
	<button
		type="button"
		onclick={handleClick}
		aria-label={text}
		{title}
		class={cn(
			buttonVariants({
				variant: style === "outline" ? "outline" : "ghost",
				size: size === "sm" ? "default" : "lg",
				icon: true,
			}),
			"relative flex text-muted-foreground",
			style === "inverted" &&
				"border-background/30 bg-background/8 text-background/70 hover:border-background/40 hover:bg-background/12 hover:text-background",
			className,
		)}
	>
		<Sun aria-hidden="true" class={iconClass(active === "light", "rotate-90")} />
		<Moon aria-hidden="true" class={iconClass(active === "dark", "-rotate-90")} />
		{#if mode}
			<Monitor aria-hidden="true" class={iconClass(active === "system", "rotate-90")} />
		{/if}
		<span class="sr-only">{text}</span>
	</button>
{/if}
