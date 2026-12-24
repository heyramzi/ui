<script lang="ts">
	import { FileDropZone } from "@heyramzi/ui/components/file-drop-zone";

	let files = $state<File[]>([]);

	// The component speaks French until `labels` says otherwise.
	const labels = {
		title: "Drop your files here",
		subtitle: "or click to choose them",
		dragging: "Let go to add them",
		hint: "PDF, images or CSV, 10 MB each",
		remove: (name: string) => `Remove ${name}`,
		tooLarge: (name: string) => `${name} is over 10 MB`,
		wrongType: (name: string) => `${name} isn't a PDF, an image or a CSV`,
		tooMany: (max: number) => `${max} files at most`,
	};
</script>

<div class="w-full max-w-md">
	<FileDropZone
		name="receipts"
		accept=".pdf,image/*,.csv"
		multiple
		maxFiles={4}
		maxFileSize={10 * 1024 * 1024}
		capturePaste
		{labels}
		locale="en-US"
		bind:files
	/>
</div>
