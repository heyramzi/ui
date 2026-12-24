<script lang="ts">
	import { CalendarBlank, CheckCircle, WarningCircle } from "phosphor-svelte";
	import * as Alert from "@heyramzi/ui/shadcn/alert";
</script>

<div class="grid w-full max-w-xl items-start gap-4">
	<Alert.Root>
		<CheckCircle aria-hidden="true" />
		<Alert.Title>Atelier Morel has your quote</Alert.Title>
		<Alert.Description>Julien has until Friday to sign it.</Alert.Description>
	</Alert.Root>
	<Alert.Root>
		<CalendarBlank aria-hidden="true" />
		<Alert.Title>The kickoff call moved to Thursday</Alert.Title>
	</Alert.Root>
	<Alert.Root variant="destructive">
		<WarningCircle aria-hidden="true" />
		<Alert.Title>The bank declined your card</Alert.Title>
		<Alert.Description>
			<p>Check these 3 things before you pay again.</p>
			<ul class="list-inside list-disc text-sm">
				<li>The card number and expiry date</li>
				<li>The balance on the account</li>
				<li>The billing address</li>
			</ul>
		</Alert.Description>
	</Alert.Root>
</div>
