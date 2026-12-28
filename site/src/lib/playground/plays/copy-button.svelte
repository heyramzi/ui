<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { CopyButton } from "@heyramzi/ui/components/copy";
	import type { PlayProps } from "#lib/playground/play.js";

	let { props }: PlayProps<ComponentProps<typeof CopyButton>, "value"> = $props();
</script>

<CopyButton value="pnpm add @heyramzi/ui" {...props} />
