<script lang="ts" module>
	import type { HTMLButtonAttributes } from "svelte/elements";

	// Exported so a wrapper's published declaration can name it (scripts/svelte-dts.mjs).
	export interface CopyButtonProps extends Omit<
		HTMLButtonAttributes,
		"value" | "onclick" | "children"
	> {
		/**
		 * What lands on the clipboard. A function runs on the click, so a long list
		 * doesn't build every prompt up front. It may return a promise.
		 */
		value: string | (() => string | Promise<string>);
		/** Names the thing being copied, for a screen reader and the tooltip. */
		label?: string;
		/** Announced when the write lands; see `announce`. */
		copiedLabel?: string;
		/** Announced when the browser refuses the write or `value` throws; see `announce`. */
		failedLabel?: string;
		/** The chip's visible text. Its presence is what makes this a chip. */
		text?: string;
		/** Marks the payload as an instruction for an AI rather than a raw string. */
		agent?: boolean;
		/**
		 * `sm` matches `OpenIn`, for the icon row inside a calendar chip. `md` is
		 * the 28px icon `Button`, for a toolbar that sits beside other icon buttons.
		 */
		size?: "default" | "md" | "sm";
		/**
		 * Ghost unless it sits beside an outline button; `inline` is for the chip,
		 * taking the surrounding text's font and colour.
		 */
		variant?: "ghost" | "outline" | "inline";
		/**
		 * `region` announces `copiedLabel` or `failedLabel` in a live region; `name` swaps the
		 * button's name to it (write it in full), for a page rendering hundreds of these.
		 */
		announce?: "region" | "name";
		/** Runs after a write that landed, for a toast the call site owns. */
		onCopied?: () => void;
		class?: string;
	}

	/** Drawn 20px tall. The hit area is 24px, and 44px under a thumb. */
	const SMALL =
		"relative rounded-sm hover:bg-foreground/6 disabled:pointer-events-none disabled:opacity-50 after:absolute after:top-1/2 after:left-1/2 after:h-[max(100%,1.5rem)] after:w-[max(100%,1.5rem)] after:-translate-x-1/2 after:-translate-y-1/2 any-pointer-coarse:after:h-[max(100%,2.75rem)] any-pointer-coarse:after:w-[max(100%,2.75rem)]";
</script>

<script lang="ts">
	/**
	 * The one copy control. No `text` prop draws the icon button; `text` draws the
	 * chip. `agent` marks a payload written for a model.
	 */

	// =========================
	// IMPORTS
	// =========================
	import { Check, Copy, Sparkle, X } from "phosphor-svelte";
	import { cn } from "#src/lib/utils.js";
	import LiveRegion from "#src/lib/live-region.svelte";
	import { buttonVariants } from "#src/ui/button/index.js";
	import { FOCUS_RING } from "#src/ui/focus-ring.js";
	import { copyText } from "#src/components/copy/clipboard.js";

	// =========================
	// PROPS
	// =========================
	let {
		value,
		label = "Copy",
		copiedLabel = "Copied",
		failedLabel = "Couldn't copy",
		text,
		agent = false,
		size = "default",
		variant = "ghost",
		announce = "region",
		onCopied,
		class: className,
		...restProps
	}: CopyButtonProps = $props();

	// =========================
	// STATE
	// =========================
	let result = $state<"copied" | "failed" | null>(null);
	let resetAt: ReturnType<typeof setTimeout> | undefined;
	let live: LiveRegion | undefined = $state();

	// =========================
	// DERIVED
	// =========================
	const inline = $derived(text !== undefined && variant === "inline");
	// A chip's name holds the text it shows (WCAG 2.5.3, label in name), so a
	// speech user who says "click acme-4821" reaches it.
	const restingName = $derived(
		text === undefined || label.toLowerCase().includes(text.toLowerCase())
			? label
			: `${label} ${text}`,
	);
	const outcome = $derived(
		result === "copied" ? copiedLabel : result === "failed" ? failedLabel : "",
	);

	// =========================
	// FUNCTIONS
	// =========================
	async function copy(event: MouseEvent) {
		// Rows and cards are clickable; taking the payload out of one must not also
		// open the record it belongs to.
		event.stopPropagation();
		event.preventDefault();
		const landed = await write();
		show(landed ? "copied" : "failed");
		clearTimeout(resetAt);
		resetAt = setTimeout(() => show(null), 1400);
		if (landed) onCopied?.();
	}

	/** A `value` that throws is a failed copy too. */
	async function write(): Promise<boolean> {
		try {
			return await copyText(typeof value === "function" ? await value() : value);
		} catch {
			return false;
		}
	}

	/** `announce` clears the region first, so a second copy is read out again. */
	function show(next: typeof result) {
		result = next;
		void live?.announce(outcome);
	}

	const markClass = (shown: boolean, tone: string) =>
		cn(
			"col-start-1 row-start-1 size-full transition-[opacity,scale] duration-fast ease-smooth-out motion-reduce:transition-opacity",
			tone,
			shown ? "scale-100 opacity-100" : "scale-50 opacity-0 motion-reduce:scale-100",
		);
</script>

<!-- =========================== -->
<!-- MARKUP -->
<!-- =========================== -->
<button
	{...restProps}
	type="button"
	onclick={copy}
	title={label}
	aria-label={announce === "name" && outcome ? outcome : restingName}
	class={cn(
		"group/copy t-press shrink-0",
		text === undefined
			? size === "sm"
				? [FOCUS_RING, SMALL, "grid size-5 place-items-center"]
				: buttonVariants({
						variant: variant === "outline" ? "outline" : "ghost",
						size: size === "md" ? "sm" : "default",
						icon: true,
					})
			: inline
				? [FOCUS_RING, "inline-flex cursor-copy items-baseline gap-1.5 hover:text-foreground"]
				: [
						FOCUS_RING,
						SMALL,
						"flex items-center gap-1 px-1.5 py-0.5 font-mono text-xs tabular-nums text-muted-foreground hover:text-foreground",
					],
		className,
	)}
>
	<!-- One slot, per the transitions-dev icon-swap: the check or the cross grows in from half
	     size, the copy glyph only fades. Reduced motion keeps the fade. -->
	<span
		class={cn(
			"relative grid place-items-center",
			text !== undefined || size === "sm" ? "size-3" : size === "md" ? "size-3.5" : "size-4",
			inline &&
				"order-last self-center transition-opacity duration-quick ease-smooth-out group-hover/copy:opacity-100",
			inline && !result && "opacity-60",
		)}
	>
		<Check
			class={markClass(result === "copied", inline ? "text-current" : "text-success-ink")}
			weight="bold"
			aria-hidden="true"
		/>
		<X
			class={markClass(result === "failed", "text-destructive-ink")}
			weight="bold"
			aria-hidden="true"
		/>
		{#if agent}
			<Sparkle
				class={cn(
					"col-start-1 row-start-1 size-full text-brand/70 transition-[opacity,color] duration-fast ease-smooth-out motion-reduce:transition-opacity group-hover/copy:text-brand",
					result ? "opacity-0" : "opacity-100",
				)}
				weight="bold"
				aria-hidden="true"
			/>
		{:else}
			<Copy
				class={cn(
					"col-start-1 row-start-1 size-full transition-[opacity,color] duration-fast ease-smooth-out motion-reduce:transition-opacity",
					inline ? "text-current" : "text-muted-foreground group-hover/copy:text-foreground",
					result ? "opacity-0" : "opacity-100",
				)}
				weight={text === undefined && size !== "sm" ? "regular" : "bold"}
				aria-hidden="true"
			/>
		{/if}
	</span>

	{#if text !== undefined}
		<span>{text}</span>
	{/if}

	<!-- The swap is invisible to a reader who cannot see it. -->
	{#if announce === "region"}
		<LiveRegion bind:this={live} />
	{/if}
</button>
