<script lang="ts">
	import * as InputGroup from "#src/ui/input-group/index.js";

	let { onclick }: { onclick?: () => void } = $props();
</script>

<InputGroup.Root>
	<InputGroup.Textarea aria-label="Reply" />
	<InputGroup.Addon align="block-end" {onclick}>
		<InputGroup.Button aria-label="Attach">+</InputGroup.Button>
	</InputGroup.Addon>
</InputGroup.Root>
