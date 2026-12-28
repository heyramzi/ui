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
		onplayed,
		link,
	}: {
		src: string;
		title: string;
		theme: Theme;
		speed: number;
		/** A key pressed inside the frame, once the component has had its turn at it. */
		onkeydown: (event: KeyboardEvent) => void;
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

	function open(win: Window) {
		const target = win.document;
		paint(target, theme);
		doc = target;
		recorder = record(win, onplayed);
		recorder.setSpeed(speed);

		// The page inside follows the site's own theme, so it's held to the stage's.
		const held = new MutationObserver(() => paint(target, theme));
		held.observe(target.documentElement, { attributeFilter: ["class", "style"] });

		const drawn = new MutationObserver(check);
		function check() {
			if (!target.querySelector("[data-frame-ready]")) return;
			ready = true;
			drawn.disconnect();
		}
		drawn.observe(target.body, { childList: true, subtree: true });
		check();

		win.addEventListener("keydown", pass);

		return () => {
			recorder?.stop();
			held.disconnect();
			drawn.disconnect();
			win.removeEventListener("keydown", pass);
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
<iframe {@attach watch} {@attach link} {src} {title} class={["size-full", !ready && "opacity-0"]}
></iframe>
