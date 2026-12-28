<script lang="ts">
	// A named request with 2 answers, for the test of which one spins and what a failure keeps.
	import {
		Confirmation,
		ConfirmationAction,
		ConfirmationActions,
		ConfirmationTitle,
		type ConfirmationKind,
	} from "#src/ai/confirmation/index.js";

	let { kind, executing }: { kind: ConfirmationKind; executing: boolean } = $props();
</script>

<Confirmation {kind} {executing}>
	<ConfirmationTitle>Delete 3 views?</ConfirmationTitle>
	<ConfirmationActions>
		<ConfirmationAction>Delete</ConfirmationAction>
		<ConfirmationAction variant="outline">Archive</ConfirmationAction>
	</ConfirmationActions>
</Confirmation>
