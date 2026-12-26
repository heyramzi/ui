<script lang="ts">
	import { CheckCircle, Info, Warning, XCircle } from "phosphor-svelte";

	import { Spinner } from "#src/shadcn/spinner/index.js";
	import { Toaster as Sonner, type ToasterProps as SonnerProps } from "svelte-sonner";
	import { mode } from "mode-watcher";

	import { cn } from "#src/lib/utils.js";
	import { TONE_ICON, type Tone } from "#src/lib/tone.js";

	let { style, ...restProps }: SonnerProps = $props();

	// `richColors` tints the whole toast and brings its own ink, so the icon takes that there.
	const icon = (tone: Tone) =>
		cn("size-4", TONE_ICON[tone], "in-data-[rich-colors=true]:text-current");
</script>

<Sonner
	theme={mode.current}
	class="toaster group"
	style="--normal-bg: var(--color-popover); --normal-text: var(--color-popover-foreground); --normal-border: var(--color-border); {style ?? ''}"
	{...restProps}
	>{#snippet loadingIcon()}
		<!-- Hidden: the words say what's loading, and a settled promise toast keeps this in the page. -->
		<Spinner aria-hidden="true" />
	{/snippet}
	{#snippet successIcon()}
		<CheckCircle aria-hidden="true" class={icon("success")} />
	{/snippet}
	{#snippet errorIcon()}
		<XCircle aria-hidden="true" class={icon("destructive")} />
	{/snippet}
	{#snippet infoIcon()}
		<Info aria-hidden="true" class={icon("info")} />
	{/snippet}
	{#snippet warningIcon()}
		<Warning aria-hidden="true" class={icon("warning")} />
	{/snippet}
</Sonner>

<!-- Sonner types these out, unlayered: a system font, 8px and 4px corners, a black focus ring that
     vanishes in dark, and a description grey picked by its `theme` prop, which goes unreadable
     where the page is dark and the prop isn't. -->
<style>
	:global(ol[data-sonner-toaster]) {
		--border-radius: var(--radius-xl);
		font-family: inherit;
	}

	:global(
		[data-sonner-toaster] [data-sonner-toast][data-styled="true"]:not([data-rich-colors="true"]) [data-description]
	) {
		color: var(--color-muted-foreground);
	}

	:global([data-sonner-toaster] [data-sonner-toast][data-styled="true"] [data-button]) {
		border-radius: var(--radius-sm);
	}

	:global([data-sonner-toaster] [data-sonner-toast][data-styled="true"] [data-button]:focus-visible) {
		box-shadow: var(--ring-focus);
	}

	/* The button draws 24px tall, so on touch its hit area grows to 44. */
	@media (any-pointer: coarse) {
		:global([data-sonner-toaster] [data-sonner-toast][data-styled="true"] [data-button]) {
			position: relative;
		}
		:global([data-sonner-toaster] [data-sonner-toast][data-styled="true"] [data-button]::after) {
			content: "";
			position: absolute;
			inset: -10px;
		}
	}
</style>
