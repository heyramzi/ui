<script lang="ts">
	import { useSvelteFlow } from "@xyflow/svelte";
	import type { EditorKeyAction } from "@heyramzi/ui/canvas";

	// Svelte Flow hands its zoom out only to what sits inside it, so this draws nothing.
	const flow = useSvelteFlow();

	/** Runs a zoom key. False when the action isn't one. */
	export function zoom(action: EditorKeyAction): boolean {
		if (action === "zoom-in") void flow.zoomIn();
		else if (action === "zoom-out") void flow.zoomOut();
		else if (action === "zoom-100") void flow.setZoom(1);
		else if (action === "zoom-fit") void flow.fitView();
		else return false;
		return true;
	}
</script>
