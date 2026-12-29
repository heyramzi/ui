<script lang="ts" module>
	export interface GenerationSteps {
		completed: number;
		total: number;
		currentStep?: string;
	}

	// No `variant` prop: bar, card and inline drew the same four facts three ways.
	export interface GenerationProgressProps {
		status: "idle" | "generating" | "failed";
		progress?: GenerationSteps | null;
		label?: string;
		showElapsed?: boolean;
		class?: string;
	}
</script>

<script lang="ts">
	// =========================
	// IMPORTS
	// =========================
	import "#src/animations/digit-pop-in.css";
	import "#src/animations/shimmer-text.css";
	import { cn } from "#src/lib/utils.js";
	import { Progress } from "#src/ui/progress/index.js";

	// =========================
	// PROPS
	// =========================
	let {
		status,
		progress = null,
		label,
		showElapsed = false,
		class: className,
	}: GenerationProgressProps = $props();

	// =========================
	// STATE
	// =========================
	let elapsed = $state(0);

	// =========================
	// DERIVED
	// =========================
	let heading = $derived(label || "Generating");
	// What the live region says: the step as it changes, and a failure. The count and timer stay quiet.
	let spoken = $derived(
		status === "failed"
			? "Generation failed"
			: status === "generating"
				? [heading, progress?.currentStep].filter(Boolean).join(": ")
				: "",
	);

	// =========================
	// EFFECTS
	// =========================
	$effect(() => {
		if (!showElapsed || status !== "generating") {
			elapsed = 0;
			return;
		}

		const interval = setInterval(() => {
			elapsed += 1;
		}, 1000);

		return () => clearInterval(interval);
	});
</script>

<!-- ===========================
     MARKUP
     =========================== -->
{#if status === "failed"}
	<div class={cn("gen gen-failed", className)}>
		<div class="gen-head">
			<span class="gen-dot"></span>
			<span class="gen-label">Generation failed</span>
		</div>
	</div>
{:else if status === "generating"}
	<div class={cn("gen", className)}>
		<div class="gen-head">
			<span class="gen-dot"></span>
			<!-- data-text carries the same string for the shimmer's ::before layer. -->
			<span class="gen-label t-shimmer" data-text={heading}>{heading}</span>
			<span class="gen-meta">
				{#if progress}
					<span class="gen-count">
						<!-- #key is the reflow: Svelte drops the node and builds a new one,
						     which is what replays the pop-in on every step. -->
						{#key progress.completed}
							<span class="t-digit-group is-animating">
								<span class="t-digit">{progress.completed}</span>
							</span>
						{/key}<span class="gen-total">/{progress.total}</span>
					</span>
				{/if}
				{#if showElapsed}
					<span class="gen-elapsed">{elapsed}s</span>
				{/if}
			</span>
		</div>

		<Progress
			size="sm"
			value={progress ? progress.completed : null}
			max={progress?.total}
			class="mt-2 [--fill:var(--color-brand)]"
			aria-label={heading}
			aria-valuetext={progress ? `${progress.completed} of ${progress.total}` : undefined}
		/>

		{#if progress?.currentStep}
			{#key progress.currentStep}
				<p class="gen-step">{progress.currentStep}</p>
			{/key}
		{/if}
	</div>
{/if}
<!-- Always drawn, even idle, so a screen reader is already listening when generation starts. -->
<span class="sr-only" role="status">{spoken}</span>

<!-- ===========================
     STYLE
     =========================== -->
<style>
	@layer theme, base, components, utilities;

	@layer components {
		/* ── Surface ─────────────────────────────────────────── */
		.gen {
			--shimmer-dur: 2200ms;
			--shimmer-base: var(--color-brand);
			/* The band is darker than the base on a pale tint and lighter on ink.
			   Otherwise the sweep looks like the label dropping out. */
			--shimmer-highlight: color-mix(in oklab, black 45%, var(--color-brand));
			--shimmer-band: 400%;
			--shimmer-ease: linear;
			--digit-dur: var(--duration-slow);
			--digit-distance: var(--distance-base);
			--digit-blur: var(--blur-small);
			--digit-ease: var(--ease-smooth-out);
			--digit-dir-x: 0;
			--digit-dir-y: 1;

			padding: 0.625rem 0.875rem;
			border-radius: var(--radius-lg);
			background: color-mix(in oklab, var(--color-brand) 10%, transparent);
		}

		:global(.dark) .gen {
			--shimmer-highlight: color-mix(in oklab, white 70%, var(--color-brand));
		}

		.gen-failed {
			--shimmer-base: var(--color-destructive);
			background: color-mix(in oklab, var(--color-destructive) 10%, transparent);
		}

		.gen-head {
			display: flex;
			align-items: center;
			justify-content: space-between;
			gap: 0.5rem;
		}

		.gen-dot {
			flex: none;
			width: 0.375rem;
			height: 0.375rem;
			border-radius: 9999px;
			background: var(--color-brand);
			animation: gen-pulse 1.8s var(--ease-in-out, ease-in-out) infinite;
		}

		.gen-failed .gen-dot {
			background: var(--color-destructive);
			animation: none;
		}

		.gen-label {
			margin-inline-end: auto;
			font-size: 0.75rem;
			font-weight: 500;
			line-height: 1.4;
		}

		/* signal-600, not --color-destructive: that token is tuned for fills, and at
		   L=0.6 small text on the pale tint fails. Dark mode uses the lighter step. */
		.gen-failed .gen-label {
			color: var(--color-signal-600);
		}

		:global(.dark) .gen-failed .gen-label {
			color: var(--color-signal-400);
		}

		.gen-meta {
			display: flex;
			align-items: baseline;
			gap: 0.375rem;
			font-size: 0.75rem;
			font-weight: 500;
			font-variant-numeric: tabular-nums;
			color: var(--color-brand);
		}

		.gen-count {
			display: inline-flex;
			align-items: baseline;
		}

		/* A muted token, not opacity: brand at 60% fell to 3.8:1 on the card. */
		.gen-total,
		.gen-elapsed {
			color: var(--color-muted-foreground);
		}

		.gen-step {
			margin: 0.375rem 0 0;
			overflow: hidden;
			font-size: 0.75rem;
			line-height: 1.5;
			white-space: nowrap;
			text-overflow: ellipsis;
			/* Mix toward the foreground, not transparent: a 70% indigo wash on its
			   own track measured 2.9:1. This stays quieter than the label and AA. */
			color: color-mix(in oklab, var(--color-brand) 70%, var(--color-foreground));
			animation: gen-step-in var(--duration-quick, 150ms) var(--ease-in-out, ease-in-out) both;
		}

		/* High contrast mode paints every fill the page's colour, so the card and the dot vanished. */
		@media (forced-colors: active) {
			.gen {
				outline: 1px solid;
				outline-offset: -1px;
			}
			.gen-dot,
			.gen-failed .gen-dot {
				background: CanvasText;
			}
		}

		@media (prefers-reduced-motion: reduce) {
			.gen-dot,
			.gen-step {
				animation: none;
			}
		}
	}

	@keyframes gen-pulse {
		0%,
		100% {
			opacity: 1;
		}
		50% {
			opacity: 0.35;
		}
	}

	@keyframes gen-step-in {
		from {
			opacity: 0;
			transform: translateY(var(--distance-micro, 4px));
			filter: blur(var(--blur-small, 2px));
		}
		to {
			opacity: 1;
			transform: none;
			filter: blur(0);
		}
	}
</style>
