<script lang="ts">
	import { toast } from "svelte-sonner";
	import { Button } from "@heyramzi/ui/shadcn/button";
</script>

<Button
	variant="outline"
	onclick={() =>
		toast("Kickoff call booked", {
			description: "Thursday at 10:00, with Atelier Morel",
			action: {
				label: "Undo",
				onClick: () => console.info("Undo"),
			},
		})}
>
	Book the call
</Button>
