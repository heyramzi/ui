<script lang="ts">
	import { WarningCircle } from "phosphor-svelte";
	import EasingCurve from "#lib/components/icons/EasingCurve.svelte";
	import type { Played } from "#lib/workbench/recorder.js";

	let { played }: { played: Played[] } = $props();

	/** The browser runs one transition per side, and `border-color` is what the source says. */
	const whole = (property: string) =>
		property.replace(/^border-(?:top|right|bottom|left|inline|block)(?:-start|-end)?-/, "border-");
	const moves = (m: Played) => [...new Set(m.properties.map(whole))].join(", ");
</script>

<ul class="space-y-3">
	{#each played as motion (motion.key)}
		<li
			class="flex gap-3 transition-[opacity,translate] duration-quick ease-smooth-out motion-reduce:transition-none starting:-translate-y-1 starting:opacity-0"
		>
			<span title={motion.easing ?? undefined}><EasingCurve easing={motion.easing} /></span>
			<div class="min-w-0 flex-1 text-xs">
				<div class="flex gap-3">
					<div class="min-w-0 flex-1">
						<p class="flex gap-1.5">
							<span
								class="truncate text-(length:--text-control) font-medium"
								title={motion.name ?? motion.target}
							>
								{motion.target}
							</span>
							{#if motion.count > 1}
								<span class="text-muted-foreground tabular-nums">{motion.count}x</span>
							{/if}
						</p>
						<p class="truncate text-muted-foreground" title={moves(motion)}>{moves(motion)}</p>
					</div>
					<div class="shrink-0 text-right tabular-nums">
						<p class="text-(length:--text-control) font-medium">{motion.duration} ms</p>
						<p class="text-muted-foreground">
							{[
								motion.loop ? "loop" : motion.token?.replace("--duration-", ""),
								motion.delay > 0 && `after ${motion.delay}`,
							]
								.filter(Boolean)
								.join(", ")}
						</p>
					</div>
				</div>
				{#each motion.issues as issue (issue)}
					<p class="mt-0.5 flex gap-1 text-warning-800 dark:text-warning-400">
						<WarningCircle aria-hidden="true" class="mt-0.5 size-3 shrink-0" weight="bold" />
						{issue}
					</p>
				{/each}
			</div>
		</li>
	{/each}
</ul>
