<script lang="ts">
	import { SuccessCheck } from "@heyramzi/ui/components/success-check";
	import DemoStage from "#lib/DemoStage.svelte";

	let runs = $state(0);
</script>

<DemoStage
	title="Success check"
	note="The disc comes into focus while the tick draws"
	importPath={"import { SuccessCheck } from '@heyramzi/ui/components/success-check';"}
	onaction={() => runs++}
>
	{#key runs}<SuccessCheck class="size-16" />{/key}
</DemoStage>
