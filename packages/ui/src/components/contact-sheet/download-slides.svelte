<script lang="ts">
	// =========================
	// IMPORTS
	// =========================
	import { ArrowCounterClockwise, DownloadSimple } from "phosphor-svelte";
	import LiveRegion from "#src/lib/live-region.svelte";
	import { tryCatchAsync } from "#src/lib/result.js";
	import { Button } from "#src/ui/button/index.js";
	import { resolveLabels, type ContactSheetLabels } from "#src/components/contact-sheet/labels.js";
	import type { RenderedSlide } from "#src/components/contact-sheet/types.js";
	import { zip, type ZipEntry } from "#src/components/contact-sheet/zip.js";

	// =========================
	// TYPES
	// =========================
	interface Props {
		/** Names the zip. */
		title: string;
		/** The ones with a `download` name go in, under that name. */
		slides: RenderedSlide[];
		labels?: Partial<ContactSheetLabels>;
	}

	// =========================
	// PROPS
	// =========================
	let { title, slides, labels }: Props = $props();

	// =========================
	// STATE
	// =========================
	let status = $state<"idle" | "loading" | "failed">("idle");

	// =========================
	// DERIVED
	// =========================
	const text = $derived(resolveLabels(labels));
	const files = $derived(
		slides.flatMap(({ src, download }) => (download ? [{ src, name: download }] : [])),
	);

	// =========================
	// FUNCTIONS
	// =========================
	async function fetchFile({ src, name }: { src: string; name: string }): Promise<ZipEntry> {
		const response = await fetch(src);
		if (!response.ok) throw new Error(`${name}: ${response.status}`);
		return { name, bytes: new Uint8Array(await response.arrayBuffer()) };
	}

	// One zip, because a browser asks before it saves several files, and stops at the first when
	// the answer is no.
	async function save() {
		status = "loading";
		const read = await tryCatchAsync(() => Promise.all(files.map(fetchFile)));
		// A zip that lacks a slide would look whole, so one missing file fails the lot.
		status = read.ok ? "idle" : "failed";
		if (!read.ok) return;

		const url = URL.createObjectURL(zip(read.value));
		const link = document.createElement("a");
		link.href = url;
		link.download = `${title.replace(/[\\/:*?"<>|]+/g, " ").trim() || "slides"}.zip`;
		link.click();
		// Safari reads the address after the click returns.
		setTimeout(() => URL.revokeObjectURL(url), 60_000);
	}
</script>

<!-- =========================== -->
<!-- MARKUP -->
<!-- =========================== -->
{#if files.length}
	<Button variant="outline" size="sm" loading={status === "loading"} onclick={save}>
		{#if status === "failed"}
			<ArrowCounterClockwise aria-hidden="true" />{text.downloadFailed}
		{:else}
			<DownloadSimple aria-hidden="true" />{text.downloadAll}
		{/if}
	</Button>
	<LiveRegion message={status === "failed" ? text.downloadFailed : ""} />
{/if}
