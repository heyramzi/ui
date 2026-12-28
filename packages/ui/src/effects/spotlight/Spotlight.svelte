<script lang="ts">
	// =========================
	// IMPORTS
	// =========================
	import "#src/effects/spotlight/Spotlight.css";
	import { cn } from "#src/lib/utils.js";

	// =========================
	// TYPES
	// =========================
	interface Props {
		class?: string;
		/** The light's colour. White needs a dark surface under it. */
		fill?: string;
	}

	// =========================
	// PROPS
	// =========================
	let { class: className, fill = "white" }: Props = $props();

	// =========================
	// STATE
	// =========================
	const id = $props.id();
</script>

<!-- =========================== -->
<!-- MARKUP -->
<!-- =========================== -->
<svg
	class={cn("hr-spotlight pointer-events-none absolute top-[10%] left-[40%] w-[110%]", className)}
	xmlns="http://www.w3.org/2000/svg"
	viewBox="0 0 3787 2842"
	fill="none"
	aria-hidden="true"
>
	<g filter="url(#{id}-blur)">
		<ellipse
			cx="1924.71"
			cy="273.501"
			rx="1924.71"
			ry="273.501"
			transform="matrix(-0.822377 -0.568943 -0.568943 0.822377 3631.88 2291.09)"
			fill="url(#{id}-light)"
		/>
	</g>
	<defs>
		<!-- The far end comes first here. A light fades with distance, so only the lamp's end is bright. -->
		<linearGradient id="{id}-light">
			<stop stop-color={fill} stop-opacity="0" />
			<stop offset="60%" stop-color={fill} stop-opacity="0.16" />
			<stop offset="100%" stop-color={fill} stop-opacity="0.34" />
		</linearGradient>
		<filter
			id="{id}-blur"
			x="0"
			y="0"
			width="3787"
			height="2842"
			filterUnits="userSpaceOnUse"
			color-interpolation-filters="sRGB"
		>
			<feGaussianBlur stdDeviation="151" />
		</filter>
	</defs>
</svg>
