<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { Marquee } from "@heyramzi/ui/effects/marquee";
	import type { PlayProps } from "#lib/playground/play.js";

	let { props }: PlayProps<ComponentProps<typeof Marquee>, "children"> = $props();

	const tools = ["Notion", "ClickUp", "Airtable", "Google Sheets", "Slack", "Asana"];
</script>

<Marquee class="max-h-48 w-full max-w-xl" {...props}>
	{#each tools as tool (tool)}
		<span class="text-sm font-medium whitespace-nowrap">{tool}</span>
	{/each}
</Marquee>
