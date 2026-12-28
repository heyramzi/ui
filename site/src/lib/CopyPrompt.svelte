<script lang="ts">
	import { Button, type ButtonProps } from "@heyramzi/ui/shadcn/button";
	import { copyText } from "@heyramzi/ui/components/copy";
	import { Check, Copy } from "phosphor-svelte";

	// Copies the text an agent works from. `what` names the part for a screen reader, `tag` shows it
	// on the button, and `compact` leaves the icon alone where the bar it sits in is narrow.
	let {
		value,
		what,
		tag,
		compact = false,
		variant = "outline",
	}: {
		value: () => string | Promise<string>;
		what: string;
		tag?: string;
		compact?: boolean;
		variant?: ButtonProps["variant"];
	} = $props();

	let result = $state<"copied" | "failed" | null>(null);
	let reset: ReturnType<typeof setTimeout> | undefined;

	async function copy() {
		let landed = false;
		try {
			landed = await copyText(await value());
		} catch {
			// A source that didn't load is a failed copy too.
		}
		result = landed ? "copied" : "failed";
		clearTimeout(reset);
		reset = setTimeout(() => (result = null), 1600);
	}

	const label = $derived(
		result === "copied" ? "Copied" : result === "failed" ? "Couldn't copy" : "Copy prompt",
	);
</script>

<Button {variant} onclick={copy} aria-label="Copy prompt {what}">
	{#if result === "copied"}<Check aria-hidden="true" />{:else}<Copy aria-hidden="true" />{/if}
	<!-- Every label holds the widest one's place, so the button never changes width. -->
	<span class={["grid text-left *:[grid-area:1/1]", compact && "@max-lg:hidden"]}>
		<span class="invisible" aria-hidden="true">Couldn't copy</span>
		<span>{label}</span>
	</span>
	{#if tag}
		<span
			class="max-w-36 truncate rounded-(--radius-sm) bg-foreground/6 px-1.5 text-2xs leading-5 text-muted-foreground @max-lg:hidden"
		>
			{tag}
		</span>
	{/if}
</Button>
<span class="sr-only" role="status">
	{result === "copied" ? "Prompt copied" : result === "failed" ? "Couldn't copy the prompt" : ""}
</span>
