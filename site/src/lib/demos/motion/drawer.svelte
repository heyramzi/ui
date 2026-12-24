<script lang="ts">
	import DemoStage from "#lib/DemoStage.svelte";
	import { Button } from "@heyramzi/ui/shadcn/button";
	import * as Drawer from "@heyramzi/ui/shadcn/drawer";

	let open = $state(false);
</script>

<DemoStage
	title="Drawer"
	note="Slides in and turns around mid-way"
	importPath={"import '@heyramzi/ui/animations/drawer.css';"}
>
	<Button variant="outline" onclick={() => (open = true)}>Open drawer</Button>
	<Drawer.Root bind:open>
		<Drawer.Content>
			<Drawer.Header>
				<Drawer.Title>Invoice 2041</Drawer.Title>
				<Drawer.Description>Close it while it's still opening: it turns back.</Drawer.Description>
			</Drawer.Header>
		</Drawer.Content>
	</Drawer.Root>
</DemoStage>
