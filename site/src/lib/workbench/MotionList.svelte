<script lang="ts">
	import { Warning } from "phosphor-svelte";
	import { TONE_TEXT } from "@heyramzi/ui/lib/tone.js";
	import EasingCurve from "#lib/components/icons/EasingCurve.svelte";
	import type { Played } from "#lib/workbench/recorder.js";

	let { played }: { played: Played[] } = $props();

	/** The browser runs one transition per side, and `border-color` is what the source says. */
	const whole = (property: string) =>
		property.replace(/^border-(?:top|right|bottom|left|inline|block)(?:-start|-end)?-/, "border-");
	const moves = (m: Played) => [...new Set(m.properties.map(whole))].join(", ");
</script>

<!-- Pulled out by the rows' own padding, so their text starts on the panel's edge. -->
<ul class="-mx-2.5">
	{#each played as motion (motion.key)}
		<li
			class="transition-[opacity,translate] duration-quick ease-smooth-out motion-reduce:transition-none starting:-translate-y-1 starting:opacity-0"
		>
			<div class="flex items-start gap-2 px-2.5 py-2">
				<span class="mt-0.5 shrink-0" title={motion.easing ?? undefined}>
					<EasingCurve easing={motion.easing} />
				</span>
				<div class="min-w-0 flex-1">
					<p class="flex items-center gap-2 text-sm leading-snug font-medium">
						<span class="truncate" title={motion.name ?? motion.target}>{motion.target}</span>
						{#if motion.count > 1}
							<span class="font-normal text-muted-foreground tabular-nums">{motion.count}x</span>
						{/if}
					</p>
					<p class="line-clamp-1 text-xs text-muted-foreground" title={moves(motion)}>
						{moves(motion)}
					</p>
					{#each motion.issues as issue (issue)}
						<p class={["flex gap-1 text-xs", TONE_TEXT.warning]}>
							<Warning aria-hidden="true" class="mt-0.5 size-3 shrink-0" weight="bold" />
							{issue}
						</p>
					{/each}
				</div>
				<div class="shrink-0 text-right tabular-nums">
					<p class="text-sm leading-snug font-medium">{motion.duration} ms</p>
					<p class="text-xs text-muted-foreground">
						{[
							motion.loop ? "loop" : motion.token?.replace("--duration-", ""),
							motion.delay > 0 && `after ${motion.delay}`,
						]
							.filter(Boolean)
							.join(", ")}
					</p>
				</div>
			</div>
		</li>
	{/each}
</ul>
