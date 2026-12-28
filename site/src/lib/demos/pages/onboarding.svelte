<script lang="ts">
	import { Button } from "@heyramzi/ui/shadcn/button";
	import { Badge } from "@heyramzi/ui/shadcn/badge";
	import { Input } from "@heyramzi/ui/shadcn/input";
	import { Plus } from "phosphor-svelte";
	import { onMount } from "svelte";
	import {
		OnboardingProvider,
		defineTours,
		memoryStore,
		onboarding,
		type SeenStore,
		type Strings,
		type TourCardProps,
	} from "@heyramzi/ui/onboarding";

	const PROJECTS = "/demo/projects";
	const TEAM = "/demo/team";
	const FILES = "/demo/files";

	const tours = defineTours([
		{
			id: "demo:intro",
			route: "/demo/intro",
			kind: "intro",
			title: "The week in one place",
			body: "Open work sits on the left. Anything late floats to the top.",
		},
		{
			id: "demo:board",
			route: "/demo/board",
			kind: "steps",
			steps: [
				{
					target: '[data-tour="demo-new"]',
					title: "Start here",
					body: "A new project takes a name and a client. That's all.",
					placement: "bottom-end",
				},
				{
					target: '[data-tour="demo-filter"]',
					title: "Narrow it down",
					body: "Late shows what slipped. Mine shows what's yours.",
					placement: "bottom-start",
				},
				{
					target: '[data-tour="demo-list"]',
					title: "Open a row",
					body: "Click a project to see its tasks, files and notes.",
					placement: "top",
				},
			],
		},
		{
			id: "demo:pages",
			route: PROJECTS,
			kind: "steps",
			steps: [
				{
					target: '[data-tour="demo-new"]',
					title: "Add a project",
					body: "Click New project to carry on.",
					placement: "bottom-end",
					advanceOn: "click",
				},
				{
					target: '[data-tour="demo-name"]',
					title: "Give it a name",
					body: "Type one here. The client comes next.",
					interact: true,
				},
				{
					target: '[data-tour="demo-people"]',
					title: "See who's free",
					body: "The team lives on its own page.",
					placement: "top",
					route: TEAM,
				},
				{
					target: '[data-tour="demo-projects-tab"]',
					title: "Head back",
					body: "Click Projects to return to your list.",
					placement: "bottom-start",
					route: TEAM,
					advanceOn: "click",
				},
				{
					target: '[data-tour="demo-list"]',
					title: "Open a row",
					body: "Click a project to see its tasks, files and notes.",
					placement: "top",
				},
			],
		},
		{
			id: "demo:picture",
			route: "/demo/picture",
			kind: "steps",
			steps: [
				{
					target: '[data-tour="demo-new"]',
					title: "Plan it together",
					body: "Sketch the work first. Add the project when the shape is clear.",
					image: "/demos/workspace.webp",
					placement: "left",
				},
				{
					target: '[data-tour="demo-filter"]',
					title: "Narrow it down",
					body: "Late shows what slipped.",
					placement: "right",
				},
			],
		},
		{
			id: "demo:last",
			route: "/demo/last",
			kind: "steps",
			steps: [
				{
					target: '[data-tour="demo-list"]',
					title: "Open a row",
					body: "Click a project to see its tasks, files and notes.",
					placement: "top",
				},
			],
		},
		{
			id: "demo:card",
			route: "/demo/card",
			kind: "steps",
			steps: [
				{
					target: '[data-tour="demo-filter"]',
					title: "Narrow it down",
					body: "Late shows what slipped. Mine shows what's yours.",
					placement: "bottom-start",
				},
				{
					target: '[data-tour="demo-list"]',
					title: "Open a row",
					body: "Click a project to see its tasks, files and notes.",
					placement: "top",
				},
			],
		},
	]);

	const strings: Strings = {
		next: "Next",
		back: "Back",
		done: "Got it",
		skip: "Skip the tour",
		progress: (n, total) => `Step ${n} of ${total}`,
	};

	const rows = [
		{ name: "Brand refresh", detail: "Brightwell Studio", label: "On track" },
		{ name: "Pricing page", detail: "Acme", label: "Late" },
		{ name: "Launch email", detail: "Globex", label: "Draft" },
	];
	const people = [
		{ name: "Nora", detail: "Design", label: "Free" },
		{ name: "Sam", detail: "Copy", label: "Busy" },
	];
	const files = [
		{ name: "Logo pack", detail: "Brand refresh", label: "ZIP" },
		{ name: "Price list", detail: "Pricing page", label: "PDF" },
	];
	const tabs = [
		{ route: PROJECTS, label: "Projects", tour: "demo-projects-tab" },
		{ route: TEAM, label: "Team", tour: undefined },
		{ route: FILES, label: "Files", tour: undefined },
	];

	const shows = [
		{ route: "/demo/intro", label: "Show the intro card" },
		{ route: "/demo/board", label: "Show the page tour" },
		{ route: PROJECTS, label: "Show the two-page tour" },
		{ route: "/demo/picture", label: "Show a picture" },
		{ route: "/demo/last", label: "Show the last step" },
		{ route: "/demo/card", label: "Show a custom card" },
	];

	// The three tabs stand in for real pages, so the route a reload lands on is kept here.
	const ROUTE_KEY = "ui-demo:tour-route";

	let routeId = $state<string | null>(null);
	let view = $state(PROJECTS);
	let naming = $state(false);
	let run = $state(0);
	let store = $state.raw(freshStore(PROJECTS));

	// Only the tour on `route` is unseen, so moving between tabs starts no other one.
	function freshStore(route: string): SeenStore {
		const others = tours.filter((tour) => tour.route !== route);
		const memory = memoryStore(Object.fromEntries(others.map((tour) => [tour.id, 1])));
		return {
			...memory,
			markSeen: (...seen) => {
				sessionStorage.removeItem(ROUTE_KEY);
				return memory.markSeen(...seen);
			},
		};
	}

	function go(route: string) {
		view = route;
		if (routeId === null) return;
		routeId = route;
		if (sessionStorage.getItem(ROUTE_KEY)) sessionStorage.setItem(ROUTE_KEY, route);
	}

	// A fresh store each time, so the button always has an unseen tour to show.
	function start(route: string) {
		onboarding.stop();
		store = freshStore(route);
		naming = false;
		view = PROJECTS;
		routeId = route;
		run += 1;
		if (route === PROJECTS) sessionStorage.setItem(ROUTE_KEY, route);
		else sessionStorage.removeItem(ROUTE_KEY);
	}

	onMount(() => {
		const route = sessionStorage.getItem(ROUTE_KEY);
		if (!route) return;
		view = route;
		routeId = route;
	});
</script>

<div class="flex flex-col gap-4">
	<div class="flex flex-wrap gap-2">
		{#each shows as show (show.route)}
			<Button variant="outline" size="sm" onclick={() => start(show.route)}>{show.label}</Button>
		{/each}
	</div>

	<div class="bg-card ring-foreground/10 flex flex-col gap-4 rounded-xl p-4 ring-1">
		<nav class="flex gap-1.5" aria-label="Demo pages">
			{#each tabs as tab (tab.route)}
				<Button
					variant={view === tab.route ? "outline" : "ghost"}
					size="sm"
					aria-current={view === tab.route ? "page" : undefined}
					data-tour={tab.tour}
					onclick={() => go(tab.route)}
				>
					{tab.label}
				</Button>
			{/each}
		</nav>
		{#if view === PROJECTS}
			<div class="flex items-center justify-between gap-3">
				<h2 class="text-sm font-semibold">Projects</h2>
				<Button size="sm" data-tour="demo-new" onclick={() => (naming = true)}>
					<Plus aria-hidden="true" weight="bold" />New project
				</Button>
			</div>
			{#if naming}
				<Input aria-label="Project name" placeholder="Project name" data-tour="demo-name" />
			{/if}
			<div class="flex gap-1.5" data-tour="demo-filter">
				<Badge variant="outline">All</Badge>
				<Badge variant="outline">Late</Badge>
				<Badge variant="outline">Mine</Badge>
			</div>
			{@render list(rows, "demo-list")}
		{:else if view === TEAM}
			<h2 class="text-sm font-semibold">Team</h2>
			{@render list(people, "demo-people")}
		{:else}
			<h2 class="text-sm font-semibold">Files</h2>
			{@render list(files)}
		{/if}
	</div>
</div>

{#snippet list(items: typeof rows, tour?: string)}
	<ul class="divide-border border-border divide-y rounded-lg border" data-tour={tour}>
		{#each items as item (item.name)}
			<li class="flex items-center justify-between gap-3 px-3 py-2.5 text-sm">
				<span class="min-w-0 truncate font-medium">{item.name}</span>
				<span class="text-muted-foreground hidden sm:block">{item.detail}</span>
				<Badge variant="outline">{item.label}</Badge>
			</li>
		{/each}
	</ul>
{/snippet}

{#snippet plainCard({
	step,
	index,
	total,
	next,
	back,
	close,
	titleAttrs,
	bodyAttrs,
}: TourCardProps)}
	<div class="flex flex-col items-start gap-3 p-4">
		<Badge variant="outline">{index + 1} / {total}</Badge>
		<h2 {...titleAttrs} class="text-base font-semibold">{step.title}</h2>
		<p {...bodyAttrs} class="text-muted-foreground text-sm">{step.body}</p>
		<div class="flex gap-2">
			{#if next}
				<Button size="sm" onclick={next}>{index + 1 === total ? "Finish" : "Go on"}</Button>
			{/if}
			{#if back}
				<Button size="sm" variant="outline" onclick={back}>Back</Button>
			{/if}
			<Button size="sm" variant="ghost" onclick={close}>Close</Button>
		</div>
	</div>
{/snippet}

{#key run}
	<OnboardingProvider
		{tours}
		{store}
		{strings}
		{routeId}
		replayKey={false}
		navigate={({ route }) => go(route)}
		card={routeId === "/demo/card" ? plainCard : undefined}
	/>
{/key}
