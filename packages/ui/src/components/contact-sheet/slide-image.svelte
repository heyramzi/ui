<script lang="ts">
	import type { Snippet } from "svelte";
	import type { ClassValue } from "svelte/elements";

	interface Props {
		src: string;
		alt: string;
		loading?: "lazy" | "eager";
		class?: ClassValue;
		/** Drawn in the picture's place when it can't load. `retry` asks for it again. */
		fallback: Snippet<[retry: () => void]>;
	}

	let { src, alt, loading = "lazy", class: className, fallback }: Props = $props();

	// The address that failed and not a flag, so a new render gets its own try.
	let failed = $state<string | null>(null);
</script>

{#if failed === src}
	{@render fallback(() => (failed = null))}
{:else}
	<img {src} {alt} {loading} decoding="async" class={className} onerror={() => (failed = src)} />
{/if}
