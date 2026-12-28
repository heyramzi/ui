<script lang="ts" module>
	/** A depth 2 row names code in mono unless `mono` is false. */
	export type TocItem = { id: string; label: string; depth?: 1 | 2; mono?: boolean };
</script>

<script lang="ts">
	let { items }: { items: TocItem[] } = $props();

	let active = $state("");

	// The last heading above the line 30% down the viewport is the one being read.
	$effect(() => {
		const targets = items
			.map((item) => document.getElementById(item.id))
			.filter((el): el is HTMLElement => el !== null);
		if (!targets.length) return;
		const update = () => {
			const line = window.innerHeight * 0.3;
			let current = targets[0].id;
			for (const el of targets) if (el.getBoundingClientRect().top <= line) current = el.id;
			const atEnd = window.innerHeight + window.scrollY >= document.body.scrollHeight - 2;
			active = atEnd ? targets[targets.length - 1].id : current;
		};
		update();
		window.addEventListener("scroll", update, { passive: true });
		window.addEventListener("resize", update);
		return () => {
			window.removeEventListener("scroll", update);
			window.removeEventListener("resize", update);
		};
	});
</script>

<!-- Hung off the sheet's right edge, in the room the layout keeps for a page that has one. An empty
     list goes out of sight and keeps that room, so the sheet stays as wide. -->
<aside
	data-toc
	class={[
		"absolute inset-y-0 left-full ml-6 hidden w-48 xl:block print:hidden",
		!items.length && "invisible",
	]}
>
	<div class="sticky top-24 max-h-[calc(100dvh-7rem)] overflow-y-auto pt-4 [scrollbar-width:thin]">
		<nav aria-labelledby="on-this-page" class="text-[13px]">
			<p id="on-this-page" class="mb-3 font-medium">On this page</p>
			<ul class="border-l border-border">
				{#each items as item (item.id)}
					<li>
						<a
							href="#{item.id}"
							aria-current={active === item.id ? "location" : undefined}
							class="-ml-px block border-l-2 border-transparent py-1.5 leading-4 text-muted-foreground transition-colors duration-(--duration-quick) hover:text-foreground aria-[current]:border-foreground aria-[current]:text-foreground {item.depth ===
							2
								? item.mono === false
									? 'pl-7'
									: 'pl-7 font-mono text-xs'
								: 'pl-3.5'}"
						>
							{item.label}
						</a>
					</li>
				{/each}
			</ul>
		</nav>
	</div>
</aside>
