<script lang="ts">
	import type { Snippet } from "svelte";
	import { SectionHeader } from "@heyramzi/ui/components/section-header";
	import { ShaderGradient } from "@heyramzi/ui/effects/shader-gradient";
</script>

{#snippet row(part: Snippet, name: string, use: string)}
	<li class="grid items-center gap-x-8 gap-y-3 @2xl:grid-cols-[20rem_minmax(0,1fr)]">
		<div class="h-48 w-full max-w-80 min-w-0 overflow-hidden rounded-xl">{@render part()}</div>
		<div class="text-sm">
			<p class="font-medium">{name}</p>
			<p class="text-pretty text-muted-foreground">{use}</p>
		</div>
	</li>
{/snippet}

{#snippet smooth()}
	<ShaderGradient class="size-full" />
{/snippet}

{#snippet own()}
	<ShaderGradient
		class="size-full"
		color1="#0f766e"
		color2="#d9c9a3"
		color3="#cfe8dc"
		uSpeed={0.25}
		uTime={18}
		rotationZ={120}
	/>
{/snippet}

{#snippet still()}
	<ShaderGradient class="size-full" animate={false} uTime={4} />
{/snippet}

<div class="@container flex w-full max-w-3xl flex-col gap-12">
	<section class="flex flex-col gap-5">
		<SectionHeader title="Kinds" />
		<ul class="flex flex-col gap-8">
			{@render row(smooth, "Default", "It drifts slowly and stops when it's off screen.")}
			{@render row(own, "Your colours", "Pick one strong colour, one soft one and one pale one.")}
		</ul>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader title="States" />
		<ul class="flex flex-col gap-8">
			{@render row(still, "Still", "Set animate to false. Reduced motion does the same.")}
		</ul>
	</section>
</div>
