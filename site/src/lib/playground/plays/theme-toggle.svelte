<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { ThemeToggle } from "@heyramzi/ui/effects/theme-toggle";
	import type { PlayProps } from "#lib/playground/play.js";

	let { props }: PlayProps<ComponentProps<typeof ThemeToggle>, "onToggle"> = $props();

	let dark = $state(false);
</script>

<ThemeToggle isDark={dark} onToggle={() => (dark = !dark)} {...props} />
