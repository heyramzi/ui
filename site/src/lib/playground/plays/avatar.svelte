<script lang="ts">
	import type { ComponentProps } from "svelte";
	import * as Avatar from "@heyramzi/ui/shadcn/avatar";
	import type { PlayProps } from "#lib/playground/play.js";

	let { props }: PlayProps<ComponentProps<typeof Avatar.Root>> = $props();
</script>

<Avatar.Root {...props}>
	<Avatar.Image src="/avatars/02.png" alt="Julien Morel" />
	<Avatar.Fallback>JM</Avatar.Fallback>
</Avatar.Root>
