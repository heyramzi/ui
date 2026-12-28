<script lang="ts">
	import { Warning } from "phosphor-svelte";
	import * as Item from "@heyramzi/ui/shadcn/item";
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
			<Item.Root size="xs">
				<Item.Media title={motion.easing ?? undefined}>
					<EasingCurve easing={motion.easing} />
				</Item.Media>
				<Item.Content>
					<Item.Title class="max-w-full">
						<span class="truncate" title={motion.name ?? motion.target}>{motion.target}</span>
						{#if motion.count > 1}
							<span class="font-normal text-muted-foreground tabular-nums">{motion.count}x</span>
						{/if}
					</Item.Title>
					<Item.Description class="line-clamp-1" title={moves(motion)}>
						{moves(motion)}
					</Item.Description>
					{#each motion.issues as issue (issue)}
						<p class={["flex gap-1 text-xs", TONE_TEXT.warning]}>
							<Warning aria-hidden="true" class="mt-0.5 size-3 shrink-0" weight="bold" />
							{issue}
						</p>
					{/each}
				</Item.Content>
				<Item.Content class="items-end self-start tabular-nums">
					<Item.Title>{motion.duration} ms</Item.Title>
					<Item.Description>
						{[
							motion.loop ? "loop" : motion.token?.replace("--duration-", ""),
							motion.delay > 0 && `after ${motion.delay}`,
						]
							.filter(Boolean)
							.join(", ")}
					</Item.Description>
				</Item.Content>
			</Item.Root>
		</li>
	{/each}
</ul>
