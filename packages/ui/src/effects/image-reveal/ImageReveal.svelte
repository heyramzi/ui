<script lang="ts">
	// =========================
	// IMPORTS
	// =========================
	import "#src/effects/image-reveal/ImageReveal.css";
	import { cn } from "#src/lib/utils.js";

	// =========================
	// TYPES
	// =========================
	interface ImageRevealProps {
		/** The picture. While there's none, the tiles wait for it, then resolve into it. */
		src?: string;
		/** What the picture shows, for a screen reader. */
		alt: string;
		/** Gives the picture its shape, such as `aspect-video rounded-xl`. */
		class?: string;
	}

	// =========================
	// PROPS
	// =========================
	let { src, alt, class: className }: ImageRevealProps = $props();

	// =========================
	// CONSTANTS
	// =========================
	const REVEAL_MS = 1300;
	/** The part of the run one tile takes. The rest is the wave crossing the picture. */
	const TILE = 0.4;
	const TILE_PX = 14;
	const MAX_COLUMNS = 48;

	// =========================
	// STATE
	// =========================
	let imageEl = $state<HTMLImageElement | null>(null);
	/** The tiles cover the picture. False on the server, so with no script the picture just shows. */
	let covered = $state(false);

	// =========================
	// FUNCTIONS
	// =========================
	const clamp = (n: number) => Math.min(1, Math.max(0, n));

	/** Paints the tiles until the picture is there and on screen, then opens them once. */
	function tiles(canvas: HTMLCanvasElement) {
		const ctx = canvas.getContext("2d");
		if (!ctx) {
			covered = false;
			return;
		}
		const ratio = Math.min(2, window.devicePixelRatio || 1);
		let columns = 0;
		let rows = 0;
		let starts: number[] = [];
		/** Where each tile is in the light that crosses the wait. */
		let phases: number[] = [];
		/** The picture at one pixel a tile. */
		let small: HTMLCanvasElement | null = null;
		let openedAt = 0;
		let onScreen = false;
		let frame = 0;

		function resize() {
			canvas.width = Math.max(1, Math.round(canvas.clientWidth * ratio));
			canvas.height = Math.max(1, Math.round(canvas.clientHeight * ratio));
			columns = Math.min(MAX_COLUMNS, Math.max(2, Math.round(canvas.clientWidth / TILE_PX)));
			rows = Math.max(2, Math.round((columns * canvas.height) / canvas.width));
			// The wave runs from the top left corner, with enough chance in it to look scattered.
			starts = Array.from({ length: columns * rows }, (_, i) => {
				const across = (i % columns) / columns;
				const down = Math.floor(i / columns) / rows;
				return ((across + down) * 0.35 + Math.random() * 0.3) * (1 - TILE);
			});
			phases = starts.map((start) => start * 9 + Math.random() * 1.5);
			small = null;
		}

		/** Never reads the pixels back: a picture from another domain would throw. */
		function shrink(image: HTMLImageElement) {
			const target = document.createElement("canvas");
			target.width = columns;
			target.height = rows;
			const { naturalWidth: w, naturalHeight: h } = image;
			const scale = Math.max(columns / w, rows / h);
			const [sw, sh] = [columns / scale, rows / scale];
			target
				.getContext("2d")
				?.drawImage(image, (w - sw) / 2, (h - sh) / 2, sw, sh, 0, 0, columns, rows);
			return target;
		}

		function paint(now: number) {
			if (!ctx) return;
			const image = imageEl;
			// It failed before the page was ready, so `onerror` never ran here.
			if (image?.complete && !image.naturalWidth) {
				covered = false;
				return;
			}
			if (!openedAt && image?.complete && image.naturalWidth) openedAt = now;
			const run = openedAt ? (now - openedAt) / REVEAL_MS : 0;
			if (run >= 1) {
				covered = false;
				return;
			}
			if (openedAt && image && !small) small = shrink(image);

			const ink = getComputedStyle(canvas).color;
			const ground = getComputedStyle(canvas.parentElement ?? canvas).backgroundColor;
			const [w, h] = [canvas.width / columns, canvas.height / rows];
			ctx.clearRect(0, 0, canvas.width, canvas.height);
			ctx.imageSmoothingEnabled = false;
			for (let i = 0; i < columns * rows; i++) {
				const cx = i % columns;
				const cy = Math.floor(i / columns);
				// Each tile takes the picture's colour, then clears to show the picture under it.
				const t = clamp((run - starts[i]) / TILE);
				const gone = clamp(t * 2 - 1);
				if (gone === 1) continue;
				const x = Math.round(cx * w);
				const y = Math.round(cy * h);
				const width = Math.round((cx + 1) * w) - x;
				const height = Math.round((cy + 1) * h) - y;
				const light = Math.sin(phases[i] - now * 0.002) * 0.5 + 0.5;
				ctx.globalAlpha = 1 - gone;
				ctx.fillStyle = ground;
				ctx.fillRect(x, y, width, height);
				ctx.globalAlpha = (1 - gone) * (0.02 + light * 0.08);
				ctx.fillStyle = ink;
				ctx.fillRect(x, y, width, height);
				if (small && t > 0) {
					ctx.globalAlpha = (1 - gone) * clamp(t * 2);
					ctx.drawImage(small, cx, cy, 1, 1, x, y, width, height);
				}
			}
			frame = onScreen ? requestAnimationFrame(paint) : 0;
		}

		resize();
		const sizes = new ResizeObserver(resize);
		sizes.observe(canvas);
		const views = new IntersectionObserver(
			(entries) => {
				onScreen = entries[entries.length - 1].isIntersecting;
				if (onScreen && !frame) frame = requestAnimationFrame(paint);
			},
			{ threshold: 0.1 },
		);
		views.observe(canvas);

		return () => {
			cancelAnimationFrame(frame);
			sizes.disconnect();
			views.disconnect();
		};
	}

	// =========================
	// EFFECTS
	// =========================
	// A picture the visitor already sees stays as it is. One that's still loading, or further down
	// the page, gets its tiles.
	$effect(() => {
		if (!src) {
			covered = true;
			return;
		}
		const image = imageEl;
		if (!image) return;
		const box = image.getBoundingClientRect();
		const seen = box.top < window.innerHeight && box.bottom > 0;
		if (!seen || !image.complete) covered = true;
	});
</script>

<!-- =========================== -->
<!-- MARKUP -->
<!-- =========================== -->
<div class={cn("hr-image-reveal", className)}>
	{#if src}
		<img bind:this={imageEl} {src} {alt} onerror={() => (covered = false)} />
	{/if}
	{#if covered}
		<canvas {@attach tiles} aria-hidden="true"></canvas>
	{/if}
</div>
