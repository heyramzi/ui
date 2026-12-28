<script lang="ts" module>
	const managers = [
		{ value: "pnpm", label: "pnpm", add: "pnpm add" },
		{ value: "npm", label: "npm", add: "npm install" },
		{ value: "bun", label: "bun", add: "bun add" },
		{ value: "yarn", label: "yarn", add: "yarn add" },
	] as const;
	type Manager = (typeof managers)[number]["value"];

	const key = "docs:package-manager";

	// Storage throws in a private window or with site data blocked; the pick then lasts the visit.
	function stored(): Manager {
		try {
			const value = localStorage.getItem(key);
			return managers.some((m) => m.value === value) ? (value as Manager) : "pnpm";
		} catch {
			return "pnpm";
		}
	}
</script>

<script lang="ts">
	import { SegmentedFilter } from "@heyramzi/ui/components/segmented";
	import { CopyButton } from "@heyramzi/ui/components/copy";
	import * as CodeBlock from "@heyramzi/ui/shadcn/code-block";
	import BandFrame from "#lib/BandFrame.svelte";

	let { packages }: { packages: string } = $props();

	let manager = $state<Manager>("pnpm");
	$effect.pre(() => {
		manager = stored();
	});

	function pick(next: Manager) {
		manager = next;
		try {
			localStorage.setItem(key, next);
		} catch {
			// Kept in memory only.
		}
	}

	const command = $derived(`${managers.find((m) => m.value === manager)?.add} ${packages}`);
</script>

<BandFrame>
	{#snippet band()}
		<SegmentedFilter
			options={managers}
			value={manager}
			onValueChange={pick}
			ariaLabel="Package manager"
			block={false}
		/>
	{/snippet}
	<div class="relative">
		<CodeBlock.Root class="rounded-none border-0 dark:bg-transparent">
			<CodeBlock.Content wrap class="py-3.5 pr-14 text-[13px]">{command}</CodeBlock.Content>
		</CodeBlock.Root>
		<!-- As tall as the first line, so the bigger touch button stays centred on it. -->
		<div class="absolute top-0 right-2 flex h-12 items-center">
			<CopyButton value={command} label="Copy install command" size="md" />
		</div>
	</div>
</BandFrame>
