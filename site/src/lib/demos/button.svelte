<script lang="ts">
	import { Button } from "@heyramzi/ui/shadcn/button";

	let saving = $state(false);
	let renaming = $state(false);

	const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

	async function save() {
		saving = true;
		await wait(1600);
		saving = false;
	}

	// Done before the spinner's delay, so none shows.
	async function rename() {
		renaming = true;
		await wait(150);
		renaming = false;
	}
</script>

<div class="flex flex-wrap items-center justify-center gap-3">
	<Button>Primary</Button>
	<Button variant="outline">Outline</Button>
	<Button variant="ghost">Ghost</Button>
	<Button variant="destructive">Delete</Button>
	<Button variant="dashed">Add row</Button>
	<Button size="sm">Small</Button>
	<Button loading={saving} onclick={save}>Save, 1.6 s</Button>
	<Button variant="outline" loading={renaming} onclick={rename}>Rename, 0.15 s</Button>
</div>
