<script lang="ts" module>
	import type { Component } from "svelte";

	export type PageLink = { href: string; label: string; icon: Component };
</script>

<script lang="ts">
	import CopyPrompt from "#lib/CopyPrompt.svelte";
	import { Button } from "@heyramzi/ui/shadcn/button";
	import * as ButtonGroup from "@heyramzi/ui/shadcn/button-group";
	import * as DropdownMenu from "@heyramzi/ui/shadcn/dropdown-menu";
	import { CaretDown } from "phosphor-svelte";

	// What a page offers beside its title: the prompt first, its other addresses in a menu.
	let {
		value,
		what,
		links,
	}: { value: () => string | Promise<string>; what: string; links: PageLink[] } = $props();
</script>

<ButtonGroup.Root aria-label="Page actions">
	<CopyPrompt {value} {what} />
	<DropdownMenu.Root>
		<DropdownMenu.Trigger>
			{#snippet child({ props })}
				<Button {...props} variant="outline" icon aria-label="More links">
					<CaretDown aria-hidden="true" class="size-3.5" weight="bold" />
				</Button>
			{/snippet}
		</DropdownMenu.Trigger>
		<DropdownMenu.Content align="end">
			{#each links as link (link.href)}
				<DropdownMenu.Item>
					{#snippet child({ props })}
						<a {...props} href={link.href}><link.icon aria-hidden="true" />{link.label}</a>
					{/snippet}
				</DropdownMenu.Item>
			{/each}
		</DropdownMenu.Content>
	</DropdownMenu.Root>
</ButtonGroup.Root>
