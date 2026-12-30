<script lang="ts">
	import { untrack } from "svelte";
	import type { Attachment } from "svelte/attachments";
	import { Spinner } from "@heyramzi/ui/shadcn/spinner";
	import { record, type Played, type Recorder } from "#lib/workbench/recorder.js";
	import type { Theme } from "#lib/workbench/stage.svelte.js";

	// One load of one component. The stage keys it, because a new `src` on a live iframe adds
	// a history entry, and Back would then rewind the frame.
	let {
		src,
		title,
		theme,
		speed,
		onkeydown,
		onwheel,
		onheight,
		onplayed,
		link,
	}: {
		src: string;
		title: string;
		theme: Theme;
		speed: number;
		/** A key pressed inside the frame, once the component has had its turn at it. */
		onkeydown: (event: KeyboardEvent) => void;
		/** A wheel turned over the frame, before the page inside scrolls. */
		onwheel: (event: WheelEvent) => void;
		/** The height the component takes, its padding included. */
		onheight: (height: number) => void;
		onplayed: (played: Played[]) => void;
		/** Keeps the page inside on a playground's values. */
		link?: Attachment<HTMLIFrameElement>;
	} = $props();

	let ready = $state(false);
	let doc = $state.raw<Document>();
	let recorder = $state.raw<Recorder>();

	export const clear = () => recorder?.clear();

	/** The swap paints in one step: with transitions on, every colour in the demo would play. */
	function paint(target: Document, next: Theme) {
		const root = target.documentElement;
		const right = root.classList.contains("dark") === (next === "dark");
		if (right && root.style.colorScheme === next) return;
		const still = target.createElement("style");
		still.textContent = "*, *::before, *::after { transition: none !important }";
		target.head.append(still);
		root.classList.toggle("dark", next === "dark");
		root.style.colorScheme = next;
		void root.offsetWidth;
		requestAnimationFrame(() => requestAnimationFrame(() => still.remove()));
	}

	/** Waits for the dispatch to end, so a component that takes the key has already said so. */
	const pass = (event: KeyboardEvent) => setTimeout(() => onkeydown(event));

	/** Reports the height of what's drawn. The page itself is always as tall as the frame. */
	function measure(page: HTMLElement) {
		const sizes = new ResizeObserver(() => {
			const boxes = [...page.children].map((child) => child.getBoundingClientRect());
			if (!boxes.length) return;
			const { paddingTop, paddingBottom } = getComputedStyle(page);
			const drawn =
				Math.max(...boxes.map((box) => box.bottom)) - Math.min(...boxes.map((box) => box.top));
			onheight(Math.ceil(drawn + parseFloat(paddingTop) + parseFloat(paddingBottom)));
		});
		const watch = () => {
			sizes.disconnect();
			for (const child of page.children) sizes.observe(child);
		};
		// A part that replays is swapped for a new one.
		const swaps = new MutationObserver(watch);
		swaps.observe(page, { childList: true });
		watch();
		return () => {
			sizes.disconnect();
			swaps.disconnect();
		};
	}

	function open(win: Window) {
		const target = win.document;
		paint(target, theme);
		doc = target;
		recorder = record(win, onplayed);
		recorder.setSpeed(speed);

		// The page inside follows the site's own theme, so it's held to the stage's.
		const held = new MutationObserver(() => paint(target, theme));
		held.observe(target.documentElement, { attributeFilter: ["class", "style"] });

		let unmeasure: (() => void) | undefined;
		const drawn = new MutationObserver(check);
		function check() {
			const page = target.querySelector<HTMLElement>("[data-frame-ready]");
			if (!page) return;
			ready = true;
			unmeasure = measure(page);
			drawn.disconnect();
		}
		drawn.observe(target.body, { childList: true, subtree: true });
		check();

		win.addEventListener("keydown", pass);
		win.addEventListener("wheel", onwheel, { passive: false });

		return () => {
			recorder?.stop();
			held.disconnect();
			drawn.disconnect();
			unmeasure?.();
			win.removeEventListener("keydown", pass);
			win.removeEventListener("wheel", onwheel);
		};
	}

	function watch(frame: HTMLIFrameElement) {
		let close: (() => void) | undefined;
		const load = () => {
			close?.();
			close = frame.contentWindow ? open(frame.contentWindow) : undefined;
		};
		frame.addEventListener("load", load);
		return () => {
			frame.removeEventListener("load", load);
			close?.();
		};
	}

	$effect(() => recorder?.setSpeed(speed));
	$effect(() => {
		const next = theme;
		untrack(() => doc && paint(doc, next));
	});
</script>

{#if !ready}
	<div
		class="absolute inset-0 grid place-items-center text-muted-foreground transition-opacity delay-(--duration-slow) duration-quick starting:opacity-0"
	>
		<Spinner />
	</div>
{/if}
<!-- Shown at once: a fade would sit over the component's own entrance, the thing being judged. -->
<iframe
	{@attach watch}
	{@attach link}
	{src}
	{title}
	class={["size-full", !ready && "opacity-0"]}
></iframe>
