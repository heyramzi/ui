<script lang="ts">
	import type { Snippet } from "svelte";
	import * as Collapsible from "@heyramzi/ui/shadcn/collapsible";
	import * as Sidebar from "@heyramzi/ui/shadcn/sidebar";
	import { SectionHeader } from "@heyramzi/ui/components/section-header";
	import {
		CaretRight,
		ChartBar,
		FolderSimple,
		GearSix,
		House,
		Plus,
		Receipt,
		Tray,
		UsersThree,
	} from "phosphor-svelte";

	const rows = [
		{ title: "Home", icon: House },
		{ title: "Inbox", icon: Tray, badge: "4" },
		{ title: "Clients", icon: UsersThree },
		{ title: "Reports", icon: ChartBar },
	];
	const projects = [
		{ title: "Halden Studio", pages: ["Brief", "Timeline", "Files"] },
		{ title: "Marlow Bakery rebrand and new website", pages: ["Brief", "Invoices"] },
	];
	const settings = ["General", "Members", "Billing"];

	/** A transformed box holds the sidebar, which an app pins to the window. */
	const FRAME = "w-full overflow-hidden rounded-xl border border-border [transform:translateZ(0)]";

	let active = $state("Home");
	let section = $state("General");
	let team = $state("Design");
</script>

{#snippet kind(part: Snippet, name: string, use: string)}
	<li class="flex flex-col gap-3">
		<div class="text-sm">
			<p class="font-medium">{name}</p>
			<p class="text-pretty text-muted-foreground">{use}</p>
		</div>
		{@render part()}
	</li>
{/snippet}

{#snippet state(part: Snippet, name: string, use: string)}
	<li class="grid items-center gap-x-8 gap-y-3 @2xl:grid-cols-[16rem_minmax(0,1fr)]">
		<!-- One row of a sidebar that never folds, alone on the sidebar's own grey. -->
		<Sidebar.Provider persist={false} class="h-auto w-full max-w-64 rounded-lg">
			<Sidebar.Root collapsible="none" class="w-full p-2">
				<Sidebar.Menu>
					{@render part()}
				</Sidebar.Menu>
			</Sidebar.Root>
		</Sidebar.Provider>
		<div class="text-sm">
			<p class="font-medium">{name}</p>
			<p class="text-pretty text-muted-foreground">{use}</p>
		</div>
	</li>
{/snippet}

{#snippet shell()}
	<div class={[FRAME, "h-124"]}>
		<Sidebar.Provider class="h-full">
			<Sidebar.Root variant="inset" collapsible="icon" class="h-full">
				<Sidebar.Header>
					<Sidebar.Menu>
						<Sidebar.MenuItem>
							<Sidebar.MenuButton tooltipContent="Brightwell">
								<span
									aria-hidden="true"
									class="grid size-4 shrink-0 place-items-center rounded-sm bg-primary text-2xs font-semibold text-primary-foreground"
								>
									B
								</span>
								<span class="font-semibold">Brightwell</span>
							</Sidebar.MenuButton>
						</Sidebar.MenuItem>
					</Sidebar.Menu>
				</Sidebar.Header>
				<Sidebar.Content>
					<nav aria-label="Main">
						<Sidebar.Group>
							<Sidebar.GroupLabel>Workspace</Sidebar.GroupLabel>
							<Sidebar.GroupContent>
								<Sidebar.Menu>
									{#each rows as row (row.title)}
										<Sidebar.MenuItem>
											<Sidebar.MenuButton
												isActive={active === row.title}
												tooltipContent={row.title}
												onclick={() => (active = row.title)}
											>
												<row.icon aria-hidden="true" />
												<span>{row.title}</span>
											</Sidebar.MenuButton>
											{#if row.badge}<Sidebar.MenuBadge>{row.badge}</Sidebar.MenuBadge>{/if}
										</Sidebar.MenuItem>
									{/each}
								</Sidebar.Menu>
							</Sidebar.GroupContent>
						</Sidebar.Group>
						<Sidebar.Group>
							<Sidebar.GroupLabel>Projects</Sidebar.GroupLabel>
							<Sidebar.GroupContent>
								<Sidebar.Menu>
									{#each projects as project, i (project.title)}
										<Collapsible.Root open={i === 0} class="group/project">
											{#snippet child({ props })}
												<Sidebar.MenuItem {...props}>
													<Sidebar.MenuButton
														isActive={active === project.title}
														tooltipContent={project.title}
														onclick={() => (active = project.title)}
													>
														<FolderSimple aria-hidden="true" />
														<span>{project.title}</span>
													</Sidebar.MenuButton>
													<Collapsible.Trigger>
														{#snippet child({ props })}
															<Sidebar.MenuAction {...props} aria-label="Pages in {project.title}">
																<CaretRight
																	aria-hidden="true"
																	class="transition-transform duration-fast ease-smooth-out group-data-[state=open]/project:rotate-90"
																/>
															</Sidebar.MenuAction>
														{/snippet}
													</Collapsible.Trigger>
													<Collapsible.Content>
														<Sidebar.MenuSub>
															{#each project.pages as page (page)}
																{const name = `${project.title}, ${page}`}
																<Sidebar.MenuSubItem>
																	<Sidebar.MenuSubButton isActive={active === name}>
																		{#snippet child({ props })}
																			<button
																				type="button"
																				{...props}
																				onclick={() => (active = name)}
																			>
																				<span>{page}</span>
																			</button>
																		{/snippet}
																	</Sidebar.MenuSubButton>
																</Sidebar.MenuSubItem>
															{/each}
														</Sidebar.MenuSub>
													</Collapsible.Content>
												</Sidebar.MenuItem>
											{/snippet}
										</Collapsible.Root>
									{/each}
								</Sidebar.Menu>
							</Sidebar.GroupContent>
						</Sidebar.Group>
					</nav>
				</Sidebar.Content>
				<Sidebar.Footer>
					<Sidebar.Menu>
						<Sidebar.MenuItem>
							<Sidebar.MenuButton
								isActive={active === "Settings"}
								tooltipContent="Settings"
								onclick={() => (active = "Settings")}
							>
								<GearSix aria-hidden="true" />
								<span>Settings</span>
							</Sidebar.MenuButton>
						</Sidebar.MenuItem>
					</Sidebar.Menu>
				</Sidebar.Footer>
				<Sidebar.Rail />
			</Sidebar.Root>
			<Sidebar.Inset class="min-w-0">
				<header class="flex h-12 shrink-0 items-center gap-2 px-3">
					<Sidebar.Trigger />
					<h3 class="min-w-0 truncate text-sm font-semibold">{active}</h3>
				</header>
				<p class="px-4 text-sm text-muted-foreground">Your page goes here.</p>
			</Sidebar.Inset>
		</Sidebar.Provider>
	</div>
{/snippet}

{#snippet away()}
	<div class={[FRAME, "h-56"]}>
		<Sidebar.Provider persist={false} class="h-full" style="--sidebar-width: 13rem">
			<Sidebar.Root class="h-full">
				<Sidebar.Content>
					<Sidebar.Group>
						<Sidebar.GroupLabel>Teams</Sidebar.GroupLabel>
						<Sidebar.GroupAction aria-label="Add a team">
							<Plus aria-hidden="true" />
						</Sidebar.GroupAction>
						<Sidebar.GroupContent>
							<Sidebar.Menu>
								{#each ["Design", "Sales", "Finance"] as name (name)}
									<Sidebar.MenuItem>
										<Sidebar.MenuButton isActive={team === name} onclick={() => (team = name)}>
											<span>{name}</span>
										</Sidebar.MenuButton>
									</Sidebar.MenuItem>
								{/each}
							</Sidebar.Menu>
						</Sidebar.GroupContent>
					</Sidebar.Group>
				</Sidebar.Content>
			</Sidebar.Root>
			<div class="min-w-0 flex-1 bg-card">
				<div class="flex h-12 items-center gap-2 px-3">
					<Sidebar.Trigger />
					<h3 class="truncate text-sm font-semibold">{team}</h3>
				</div>
			</div>
		</Sidebar.Provider>
	</div>
{/snippet}

{#snippet fixed()}
	<div class={[FRAME, "h-48"]}>
		<Sidebar.Provider persist={false} class="h-full" style="--sidebar-width: 10rem">
			<Sidebar.Root collapsible="none" class="border-r border-sidebar-border">
				<Sidebar.Content>
					<Sidebar.Group>
						<Sidebar.GroupLabel>Settings</Sidebar.GroupLabel>
						<Sidebar.GroupContent>
							<Sidebar.Menu>
								{#each settings as name (name)}
									<Sidebar.MenuItem>
										<Sidebar.MenuButton
											isActive={section === name}
											onclick={() => (section = name)}
										>
											<span>{name}</span>
										</Sidebar.MenuButton>
									</Sidebar.MenuItem>
								{/each}
							</Sidebar.Menu>
						</Sidebar.GroupContent>
					</Sidebar.Group>
				</Sidebar.Content>
			</Sidebar.Root>
			<div class="min-w-0 flex-1 bg-card p-4">
				<h3 class="truncate text-sm font-semibold">{section}</h3>
			</div>
		</Sidebar.Provider>
	</div>
{/snippet}

{#snippet current()}
	<Sidebar.MenuItem>
		<Sidebar.MenuButton isActive>
			<Tray aria-hidden="true" />
			<span>Inbox</span>
		</Sidebar.MenuButton>
	</Sidebar.MenuItem>
{/snippet}

{#snippet long()}
	<Sidebar.MenuItem>
		<Sidebar.MenuButton>
			<Receipt aria-hidden="true" />
			<span>Invoices waiting for a second approval</span>
		</Sidebar.MenuButton>
		<Sidebar.MenuBadge>128</Sidebar.MenuBadge>
	</Sidebar.MenuItem>
{/snippet}

{#snippet disabled()}
	<Sidebar.MenuItem>
		<Sidebar.MenuButton>
			{#snippet child({ props })}
				<button type="button" {...props} disabled>
					<ChartBar aria-hidden="true" />
					<span>Reports</span>
				</button>
			{/snippet}
		</Sidebar.MenuButton>
	</Sidebar.MenuItem>
{/snippet}

{#snippet loading()}
	{#each { length: 2 }, i (i)}
		<Sidebar.MenuItem><Sidebar.MenuSkeleton showIcon /></Sidebar.MenuItem>
	{/each}
{/snippet}

<div class="@container flex w-full max-w-3xl flex-col gap-12">
	<section class="flex flex-col gap-5">
		<SectionHeader title="Kinds" />
		<ul class="flex flex-col gap-10">
			{@render kind(
				shell,
				"Folds to icons",
				"The button folds it, and Cmd+B does too. Under 1024px it opens as a drawer.",
			)}
			{@render kind(away, "Slides away", "Closed, it leaves the whole width to the page.")}
			{@render kind(fixed, "Always open", "A short list beside a page, on a phone too.")}
		</ul>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader title="States" />
		<ul class="flex flex-col gap-8">
			{@render state(current, "Current page", "A screen reader says it's the current page.")}
			{@render state(long, "Long name", "The name stops before the count.")}
			{@render state(disabled, "Disabled", "The row fades and takes no click.")}
			{@render state(loading, "Loading", "Grey rows hold the place until the list arrives.")}
		</ul>
	</section>
</div>
