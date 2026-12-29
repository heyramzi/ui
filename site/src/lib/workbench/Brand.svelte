<script lang="ts">
	import { ThemeToggle } from "@heyramzi/ui/effects/theme-toggle";
	import { mode, toggleMode } from "@heyramzi/ui/components/theme";
	import * as Sidebar from "@heyramzi/ui/shadcn/sidebar";
</script>

<!-- The toggle's glyph, not its box, sits on the column's edge. -->
<div class="-mr-2 flex h-8 shrink-0 items-center gap-2">
	<a
		href="/"
		aria-label="heyramzi/ui"
		class="grid size-6 place-items-center rounded-md bg-foreground text-xs font-bold text-background outline-none focus-visible:shadow-(--ring-focus)"
	>
		h
	</a>
	<a
		href="/workbench"
		class="mr-auto rounded-md px-1 py-1 text-sm font-semibold tracking-tight text-foreground outline-none focus-visible:shadow-(--ring-focus)"
	>
		Workbench
	</a>
	<ThemeToggle isDark={mode.current === "dark"} variant="ghost" onToggle={toggleMode} />
	<!-- The phone's drawer closes on its own, so it has no icon. -->
	<Sidebar.Trigger
		class="-ml-2 text-muted-foreground max-lg:hidden"
		aria-label="Components"
		title="Hide the list"
	/>
</div>
