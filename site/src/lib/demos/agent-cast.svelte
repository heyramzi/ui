<script lang="ts">
	import { AgentCast, type Agent } from "@heyramzi/ui/agents";

	/* The colour says the business area, the shape says who it is. These are the kit's
	   --cat-green, --cat-purple and --cat-blue as hex, since a canvas can't read var(). Marketing is
	   brighter than --cat-amber, which the fur's shading turns orange-brown. */
	const sales = { group: "Sales", color: "#1EAB53" };
	const marketing = { group: "Marketing", color: "#FFCB2E" };
	const production = { group: "Production", color: "#9A49E0" };
	const admin = { group: "Admin", color: "#0089ED" };

	const cast: Agent[] = [
		{ id: "ada", name: "Ada", role: "Sales manager", shape: "circle", ...sales },
		{ id: "bo", name: "Bo", role: "Outbound", shape: "blob", ...sales },
		{ id: "cy", name: "Cy", role: "Growth", shape: "star", ...marketing },
		{ id: "dia", name: "Dia", role: "Content", shape: "drop", ...marketing },
		{ id: "eli", name: "Eli", role: "Engineer", shape: "droid", ...production },
		{ id: "fay", name: "Fay", role: "Project manager", shape: "hexagon", ...production },
		{ id: "gus", name: "Gus", role: "Chief of staff", shape: "cloud", ...admin },
		{ id: "hal", name: "Hal", role: "Bookkeeper", shape: "clover", ...admin },
	];

	let selected = $state<string | null>("ada");
</script>

<div class="w-full max-w-md">
	<AgentCast agents={cast} selectedId={selected} onSelect={(a) => (selected = a.id ?? a.name)} />
</div>
