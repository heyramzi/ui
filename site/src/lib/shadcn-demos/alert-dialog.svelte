<script lang="ts">
	import * as AlertDialog from "@heyramzi/ui/shadcn/alert-dialog";
	import { buttonVariants } from "@heyramzi/ui/shadcn/button";
</script>

<AlertDialog.Root>
	<AlertDialog.Trigger class={buttonVariants({ variant: "outline" })}>
		Delete project
	</AlertDialog.Trigger>
	<AlertDialog.Content>
		<AlertDialog.Header>
			<AlertDialog.Title>Delete the Atelier Morel project?</AlertDialog.Title>
			<AlertDialog.Description>
				Its tasks, invoices and files go with it. You can't undo this.
			</AlertDialog.Description>
		</AlertDialog.Header>
		<AlertDialog.Footer>
			<AlertDialog.Cancel>Keep it</AlertDialog.Cancel>
			<AlertDialog.Action class={buttonVariants({ variant: "destructive" })}>
				Delete project
			</AlertDialog.Action>
		</AlertDialog.Footer>
	</AlertDialog.Content>
</AlertDialog.Root>
