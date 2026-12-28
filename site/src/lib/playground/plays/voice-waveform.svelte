<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { VoiceWaveform } from "@heyramzi/ui/ai/voice-waveform";
	import type { PlayProps } from "#lib/playground/play.js";

	let { props }: PlayProps<ComponentProps<typeof VoiceWaveform>> = $props();
</script>

<VoiceWaveform {...props} />
