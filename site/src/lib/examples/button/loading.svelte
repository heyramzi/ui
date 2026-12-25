<script lang="ts">
	import { FloppyDisk } from "phosphor-svelte";
	import { Button } from "@heyramzi/ui/shadcn/button";

	let saving = $state(false);

	async function save() {
		saving = true;
		await new Promise((resolve) => setTimeout(resolve, 1600));
		saving = false;
	}
</script>

<div class="flex flex-wrap items-center justify-center gap-2">
	<Button variant="outline" disabled>Disabled</Button>
	<Button loading={saving} onclick={save}>
		<FloppyDisk aria-hidden="true" data-icon="inline-start" />
		Save changes
	</Button>
</div>
