<script lang="ts">
	import { CaretUpDown } from "phosphor-svelte";
	import * as Collapsible from "@heyramzi/ui/shadcn/collapsible";
	import { buttonVariants } from "@heyramzi/ui/shadcn/button";
</script>

<Collapsible.Root class="w-full max-w-[350px] space-y-2">
	<div class="flex items-center justify-between space-x-4 px-4">
		<h4 class="text-sm font-semibold">Files for Atelier Morel</h4>
		<Collapsible.Trigger class={buttonVariants({ variant: "ghost", size: "sm", class: "w-9 p-0" })}>
			<CaretUpDown aria-hidden="true" />
			<span class="sr-only">All files</span>
		</Collapsible.Trigger>
	</div>
	<div class="rounded-md border px-4 py-3 font-mono text-sm">logo-primary.svg</div>
	<Collapsible.Content class="space-y-2">
		<div class="rounded-md border px-4 py-3 font-mono text-sm">brand-guidelines.pdf</div>
		<div class="rounded-md border px-4 py-3 font-mono text-sm">signage-mockup.png</div>
	</Collapsible.Content>
</Collapsible.Root>
