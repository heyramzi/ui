<script lang="ts">
	import { ChatText, Code } from "phosphor-svelte";
	import { SectionHeader } from "@heyramzi/ui/components/section-header";
	import { Button } from "@heyramzi/ui/shadcn/button";
	import * as Sheet from "@heyramzi/ui/shadcn/sheet";
	import CodeSnippet from "#lib/CodeSnippet.svelte";
	import type { Playground } from "#lib/playground/playground.svelte.js";

	// Two buttons on one sheet: the code for what's on screen, and the same as a brief for an agent.
	let { playground, open = $bindable(false) }: { playground: Playground; open?: boolean } =
		$props();

	let from = $state<"code" | "prompt">("code");
	let sections = $state<Record<"code" | "prompt", HTMLElement | undefined>>({
		code: undefined,
		prompt: undefined,
	});

	function show(part: typeof from) {
		from = part;
		open = true;
	}

	/** Lands on the copy button of the part that was asked for. */
	function onOpenAutoFocus(event: Event) {
		event.preventDefault();
		const section = sections[from];
		section?.querySelector<HTMLElement>("button")?.focus({ preventScroll: true });
		section?.scrollIntoView({ block: "nearest" });
	}
</script>

<div class="grid grid-cols-2 gap-2">
	<Button size="lg" aria-haspopup="dialog" onclick={() => show("code")}>
		<Code aria-hidden="true" weight="bold" />
		Code
	</Button>
	<Button size="lg" variant="outline" aria-haspopup="dialog" onclick={() => show("prompt")}>
		<ChatText aria-hidden="true" weight="bold" />
		Prompt
	</Button>
</div>

<Sheet.Root bind:open>
	<Sheet.Content class="max-sm:w-full sm:max-w-xl" {onOpenAutoFocus}>
		<Sheet.Header>
			<Sheet.Title>{playground.title}</Sheet.Title>
		</Sheet.Header>
		<Sheet.Body class="gap-6">
			<section class="space-y-2" bind:this={sections.code}>
				<SectionHeader title="Code" level={3} />
				<CodeSnippet code={playground.code} lang="svelte" label="Copy the code" wrap={false} />
			</section>
			<section class="space-y-2" bind:this={sections.prompt}>
				<SectionHeader title="Prompt" level={3} />
				<CodeSnippet code={playground.prompt} lang="markdown" label="Copy the prompt" />
			</section>
		</Sheet.Body>
	</Sheet.Content>
</Sheet.Root>
