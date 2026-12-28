<script lang="ts">
	import type { Snippet } from "svelte";
	// First, because the page's Usage block shows the demo's first import.
	import { TextEffect } from "@heyramzi/ui/effects/reveal";
	import { SectionHeader } from "@heyramzi/ui/components/section-header";
	import { Button } from "@heyramzi/ui/shadcn/button";

	const LINE = "text-2xl leading-tight font-semibold tracking-tight text-balance";

	let runs = $state(0);
</script>

{#snippet row(part: Snippet, name: string, use: string)}
	<li class="grid items-center gap-x-8 gap-y-3 @2xl:grid-cols-[20rem_minmax(0,1fr)]">
		<div class="w-full max-w-80 min-w-0">{@render part()}</div>
		<div class="text-sm">
			<p class="font-medium">{name}</p>
			<p class="text-pretty text-muted-foreground">{use}</p>
		</div>
	</li>
{/snippet}

{#snippet fade()}
	<TextEffect text="Every client in one calm place." class={LINE} />
{/snippet}

{#snippet rise()}
	<TextEffect text="Your reports write themselves on Monday." preset="slide" class={LINE} />
{/snippet}

{#snippet focus()}
	<TextEffect text="Know what each project really costs." preset="blur-slide" class={LINE} />
{/snippet}

{#snippet letters()}
	<TextEffect text="Ship the thing." per="char" preset="blur-slide" class={LINE} />
{/snippet}

<div class="@container flex w-full max-w-3xl flex-col gap-5">
	<SectionHeader title="Kinds">
		{#snippet actions()}
			<Button variant="outline" size="sm" onclick={() => runs++}>Play again</Button>
		{/snippet}
	</SectionHeader>
	{#key runs}
		<ul class="flex flex-col gap-8">
			{@render row(fade, "Fade", "The words appear in turn and don't move.")}
			{@render row(rise, "Slide", "Each word also rises into place.")}
			{@render row(focus, "Blur and slide", "Each word comes into focus as it rises.")}
			{@render row(letters, "By letter", "Letters arrive in turn. Keep it for 2 or 3 words.")}
		</ul>
	{/key}
</div>
