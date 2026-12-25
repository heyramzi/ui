<script lang="ts">
	import { onMount } from "svelte";
	import { Button } from "@heyramzi/ui/shadcn/button";
	import { Progress } from "@heyramzi/ui/shadcn/progress";

	let value = $state<number | null>(13);

	onMount(() => {
		const timer = setTimeout(() => (value = 66), 500);
		return () => clearTimeout(timer);
	});
</script>

<div class="flex w-[60%] flex-col gap-5">
	<Progress {value} max={100} aria-label="Upload" />
	<Progress value={null} aria-label="Syncing contacts" />
	<Button
		variant="outline"
		size="sm"
		class="self-start"
		onclick={() => (value = value === null ? 66 : null)}
	>
		{value === null ? "Set to 66%" : "Set to unknown"}
	</Button>
</div>
