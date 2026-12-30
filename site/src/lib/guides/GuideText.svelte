<script lang="ts">
	import { inline } from "#lib/guides/index.js";

	// One run of a guide's text, with its code and links.
	let { text }: { text: string } = $props();
</script>

{#each inline(text) as part, i (i)}
	{#if part.code}
		<code
			class="inline-block max-w-full rounded-(--radius-sm) bg-foreground/6 px-1.5 py-0.5 font-mono text-[0.85em] leading-snug text-foreground [overflow-wrap:anywhere]"
		>
			{part.text}
		</code>
	{:else if part.href}
		<a
			href={part.href}
			class="font-medium text-foreground underline decoration-foreground/25 underline-offset-4 transition-colors duration-(--duration-quick) hover:decoration-foreground"
		>
			{part.text}
		</a>
	{:else}
		{part.text}
	{/if}
{/each}
