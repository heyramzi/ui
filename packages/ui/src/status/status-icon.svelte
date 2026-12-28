<script lang="ts">
	import type { Component } from "svelte";
	import StatusDot from "#src/status/status-dot.svelte";
	import { cn } from "#src/lib/utils.js";
	import { TONE_ICON } from "#src/lib/tone.js";
	import { changedSinceArrival } from "#src/status/changed.svelte.js";
	import type { Statuses } from "#src/status/status-types.js";

	interface Props {
		statuses: Statuses;
		status: string;
		size?: number;
		/** Brings the new icon in when the status changes. It never moves on arrival. */
		animate?: boolean;
		/** Names the icon for a screen reader, like the status word. Leave it out when the word is printed beside it. */
		label?: string;
		class?: string;
	}

	let { statuses, status, size = 14, animate = true, label, class: className }: Props = $props();

	// An icon in the map wins; otherwise the status falls back to its dot.
	let icon = $derived(
		statuses.icon(status) as
			| Component<{
					size?: number;
					weight?: "regular" | "bold";
					class?: string;
					style?: string;
					"aria-hidden"?: boolean | "true" | "false";
			  }>
			| undefined,
	);
	let tone = $derived(statuses.tone(status));
	let color = $derived(statuses.color(status));
	const changed = changedSinceArrival(() => status);
</script>

{#snippet mark()}
	{#if icon}
		{const Icon = $derived(icon)}
		<!-- Keyed, because two statuses can share a glyph. -->
		{#key status}
			<Icon
				aria-hidden="true"
				{size}
				weight={size <= 12 ? "bold" : undefined}
				style={color ? `color: ${color}` : undefined}
				class={cn(
					"shrink-0 forced-colors:text-current!",
					TONE_ICON[tone],
					animate &&
						changed.current &&
						"transition-[opacity,scale] duration-quick ease-smooth-out starting:scale-(--scale-medium) starting:opacity-0 motion-reduce:starting:scale-100",
					className,
				)}
			/>
		{/key}
	{:else}
		<StatusDot {statuses} {status} {size} {animate} class={className} />
	{/if}
{/snippet}

<!-- Decorative by default: the status word usually sits beside it. Alone, `label` names it. -->
{#if label}
	<span role="img" aria-label={label} class="inline-flex shrink-0">{@render mark()}</span>
{:else}
	{@render mark()}
{/if}
