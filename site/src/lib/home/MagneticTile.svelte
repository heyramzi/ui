<script lang="ts">
	import { fromAction } from "svelte/attachments";
	import { magnetic } from "@heyramzi/ui/effects/magnetic";
	import { Button } from "@heyramzi/ui/shadcn/button";
</script>

<div class="grid h-44 w-full place-items-center">
	<Button
		variant="outline"
		size="lg"
		{@attach fromAction(magnetic, () => ({ from: "parent" as const, range: 160 }))}
	>
		Book a call
	</Button>
</div>
