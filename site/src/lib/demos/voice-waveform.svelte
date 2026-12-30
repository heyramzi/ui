<script lang="ts">
	import type { Snippet } from "svelte";
	import { Microphone, Stop } from "phosphor-svelte";
	import { VoiceWaveform } from "@heyramzi/ui/ai/voice-waveform";
	import { SectionHeader } from "@heyramzi/ui/components/section-header";
	import { Button } from "@heyramzi/ui/shadcn/button";

	let recording = $state(true);
</script>

{#snippet row(part: Snippet, name: string, use: string)}
	<li class="grid items-center gap-x-8 gap-y-3 @2xl:grid-cols-[20rem_minmax(0,1fr)]">
		<div class="w-full max-w-80 min-w-0 text-sm">{@render part()}</div>
		<div class="text-sm">
			<p class="font-medium">{name}</p>
			<p class="text-pretty text-muted-foreground">{use}</p>
		</div>
	</li>
{/snippet}

{#snippet button()}
	<Button
		variant="outline"
		aria-label={recording ? "Stop recording" : "Start recording"}
		onclick={() => (recording = !recording)}
	>
		{#if recording}
			<Stop aria-hidden="true" weight="fill" />
		{:else}
			<Microphone aria-hidden="true" />
		{/if}
		<VoiceWaveform active={recording} />
	</Button>
{/snippet}

{#snippet words()}
	<p class="flex items-center gap-3"><VoiceWaveform active /> Listening</p>
{/snippet}

{#snippet levels()}
	<VoiceWaveform active bars={[8, 12, 18, 24, 28, 24, 18, 12, 8]} />
{/snippet}

{#snippet speaking()}
	<VoiceWaveform active />
{/snippet}

{#snippet quiet()}
	<VoiceWaveform />
{/snippet}

<div class="@container flex w-full max-w-3xl flex-col gap-12">
	<section class="flex flex-col gap-5">
		<SectionHeader title="Kinds" />
		<ul class="flex flex-col gap-8">
			{@render row(
				button,
				"In a button",
				"Click to stop, and the bars go flat. The button's name says what a click does.",
			)}
			{@render row(
				words,
				"Beside a word",
				"A screen reader skips the bars, so a word says what they mean.",
			)}
			{@render row(
				levels,
				"Your own bars",
				"You set how many there are and how tall each one gets.",
			)}
		</ul>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader title="States" />
		<ul class="flex flex-col gap-8">
			{@render row(
				speaking,
				"Speaking",
				"The bars are tall and move. With reduced motion they're tall and still.",
			)}
			{@render row(quiet, "Quiet", "The bars are short, faint and still.")}
		</ul>
	</section>
</div>
