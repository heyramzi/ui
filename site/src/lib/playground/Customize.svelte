<script lang="ts">
	import { copyText } from "@heyramzi/ui/components/copy";
	import { Button } from "@heyramzi/ui/shadcn/button";
	import { Check, Copy, Shuffle } from "phosphor-svelte";
	import Controls from "#lib/playground/Controls.svelte";
	import type { Playground } from "#lib/playground/playground.svelte.js";

	// The settings panel under a docs page's preview. `code` is what the preview shows now.
	let { playground, lead, code }: { playground: Playground; lead: string[]; code: string } =
		$props();

	let result = $state<"copied" | "failed" | null>(null);
	let reset: ReturnType<typeof setTimeout> | undefined;

	async function copy() {
		result = (await copyText(code)) ? "copied" : "failed";
		clearTimeout(reset);
		reset = setTimeout(() => (result = null), 1600);
	}

	const label = $derived(
		result === "copied" ? "Copied" : result === "failed" ? "Couldn't copy" : "Copy code",
	);
</script>

<Controls {playground} title="Customize" {lead}>
	{#snippet actions()}
		<Button variant="ghost" size="sm" aria-label="Copy code" onclick={copy}>
			{#if result === "copied"}<Check aria-hidden="true" />{:else}<Copy aria-hidden="true" />{/if}
			<span class="@max-md:hidden">{label}</span>
		</Button>
		<span class="sr-only" role="status">
			{result === "copied" ? "Code copied" : result === "failed" ? "Couldn't copy the code" : ""}
		</span>
		<Button
			variant="ghost"
			size="sm"
			class={!playground.sample ? "-mr-2.5" : undefined}
			disabled={!playground.changed.length}
			onclick={() => playground.reset()}
		>
			Reset
		</Button>
		{#if playground.sample}
			<Button variant="outline" size="sm" class="ml-1" onclick={playground.newData}>
				<Shuffle aria-hidden="true" />
				<span class="@max-3xs:sr-only">New data</span>
			</Button>
		{/if}
	{/snippet}
</Controls>
