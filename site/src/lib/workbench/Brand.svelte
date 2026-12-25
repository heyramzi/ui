<script lang="ts">
	import { ThemeToggle } from "@heyramzi/ui/effects/theme-toggle";
	import { mode, toggleMode } from "@heyramzi/ui/components/theme";
</script>

<div class="flex h-12 shrink-0 items-center gap-2 pr-2 pl-4">
	<a
		href="/"
		aria-label="heyramzi/ui"
		class="grid size-6 place-items-center rounded-md bg-foreground text-xs font-bold text-background outline-none focus-visible:shadow-(--ring-focus)"
	>
		h
	</a>
	<a
		href="/workbench"
		class="mr-auto rounded-md px-1 py-1 text-sm font-semibold tracking-tight outline-none focus-visible:shadow-(--ring-focus)"
	>
		Workbench
	</a>
	<ThemeToggle isDark={mode.current === "dark"} variant="ghost" onToggle={toggleMode} />
</div>
