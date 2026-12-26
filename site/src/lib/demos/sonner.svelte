<script lang="ts">
	import { onMount, type Snippet } from "svelte";
	import { toast } from "svelte-sonner";
	import { NoticeBar } from "@heyramzi/ui/components/list-page";
	import { SectionHeader } from "@heyramzi/ui/components/section-header";
	import * as Alert from "@heyramzi/ui/shadcn/alert";
	import { Button } from "@heyramzi/ui/shadcn/button";
	import { SimpleField } from "@heyramzi/ui/shadcn/field";
	import { Input } from "@heyramzi/ui/shadcn/input";
	import { Toaster } from "@heyramzi/ui/shadcn/sonner";
	import { Info } from "phosphor-svelte";

	type Example = { id: string; name: string; use: string; show: (id: string) => void };

	// Held in the page: each id has its own Toaster below, and the toast never times out.
	const held = (id: string) => ({
		id,
		toasterId: id,
		duration: Number.POSITIVE_INFINITY,
		dismissible: false,
	});

	const types: Example[] = [
		{
			id: "success",
			name: "Success",
			use: "The action worked.",
			show: (id) => toast.success("Invoice sent", held(id)),
		},
		{
			id: "error",
			name: "Error",
			use: "The action failed. Say what to do about it.",
			show: (id) => toast.error("Invoice not sent. Try again.", held(id)),
		},
		{
			id: "warning",
			name: "Warning",
			use: "It worked, and there's something to check.",
			show: (id) => toast.warning("Saved without a due date", held(id)),
		},
		{
			id: "info",
			name: "Info",
			use: "There was nothing to do.",
			show: (id) => toast.info("Contacts already up to date", held(id)),
		},
		{
			id: "loading",
			name: "Loading",
			use: "The work is still running. It stays until you replace it.",
			show: (id) => toast.loading("Exporting the board", held(id)),
		},
		{
			id: "plain",
			name: "Plain",
			use: "A small fact with no good or bad side.",
			show: (id) => toast("Link copied", held(id)),
		},
	];

	const contents: Example[] = [
		{
			id: "description",
			name: "Description",
			use: "One more fact, like a date or a name.",
			show: (id) =>
				toast.success("Kickoff call booked", {
					...held(id),
					description: "Thursday at 10:00, with Atelier Morel",
				}),
		},
		{
			id: "action",
			name: "Action",
			use: "One button. Undo is the best use for it.",
			show: (id) =>
				toast("Project archived", {
					...held(id),
					action: {
						label: "Undo",
						onClick: (event) => {
							// A click would close this one, and it has to stay on the page.
							event.preventDefault();
							toast.success("Project restored");
						},
					},
				}),
		},
		{
			id: "long",
			name: "Long text",
			use: "It wraps. Keep it to 2 lines.",
			show: (id) =>
				toast.error("The export stopped. The board has 214 images and the limit is 200.", held(id)),
		},
	];

	const guide: Example = {
		id: "guide",
		name: "Toast",
		use: "What a click just did. It's fine if someone misses it.",
		show: (id) => toast.success("Changes saved", held(id)),
	};

	onMount(() => {
		const all = [...types, ...contents, guide];
		for (const { id, show } of all) show(id);
		return () => {
			for (const { id } of all) toast.dismiss(id);
		};
	});

	const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

	function send(works: boolean) {
		const sending = wait(1600).then(() => {
			if (!works) throw new Error("refused");
		});
		toast.promise(sending, {
			loading: "Sending the invoice",
			success: "Invoice sent",
			error: "Invoice not sent. Check the email address.",
		});
	}

	function archive() {
		toast("Project archived", {
			action: { label: "Undo", onClick: () => toast.success("Project restored") },
		});
	}

	async function several() {
		toast.success("Contacts imported");
		await wait(250);
		toast.warning("3 contacts have no email");
		await wait(250);
		toast.info("Open the list to fix them");
	}

	let email = $state("ana@atelier");
</script>

{#snippet row(part: Snippet, name: string, use: string)}
	<li class="grid items-center gap-x-6 gap-y-2 @xl:grid-cols-[22.25rem_minmax(0,1fr)]">
		<div class="grid min-w-0 grid-cols-1 justify-items-start">{@render part()}</div>
		<div class="text-sm">
			<p class="font-medium">{name}</p>
			<p class="text-pretty text-muted-foreground">{use}</p>
		</div>
	</li>
{/snippet}

<!-- The real toast, in the page's flow: only where it sits is changed. -->
{#snippet example({ id, name, use }: Example)}
	{#snippet part()}
		<div class="min-h-13 w-full max-w-89">
			<Toaster
				{id}
				position="top-left"
				containerAriaLabel="{name} example"
				style="position: static; width: 100%"
				toastOptions={{ class: "relative! w-full!" }}
			/>
		</div>
	{/snippet}
	{@render row(part, name, use)}
{/snippet}

{#snippet works()}
	<Button variant="outline" onclick={() => send(true)}>Send invoice</Button>
{/snippet}

{#snippet fails()}
	<Button variant="outline" onclick={() => send(false)}>Send to a wrong address</Button>
{/snippet}

{#snippet undo()}
	<Button variant="outline" onclick={archive}>Archive project</Button>
{/snippet}

{#snippet stack()}
	<Button variant="outline" onclick={several}>Import contacts</Button>
{/snippet}

{#snippet notice()}
	<NoticeBar tone="warning" class="max-w-89">
		Your card expires on 31 January
		{#snippet actions()}<Button variant="outline" size="sm">Update</Button>{/snippet}
	</NoticeBar>
{/snippet}

{#snippet alert()}
	<Alert.Root role="status" class="max-w-89">
		<Info aria-hidden="true" />
		<Alert.Title>This report covers 3 clients</Alert.Title>
		<Alert.Description>The other 2 have no time tracked this month.</Alert.Description>
	</Alert.Root>
{/snippet}

{#snippet field()}
	<SimpleField
		label="Email"
		for="sonner-email"
		error={/@.+\..+/.test(email) ? undefined : "Add the end of the address, like .com"}
		class="max-w-89"
	>
		<Input id="sonner-email" type="email" autocomplete="off" bind:value={email} />
	</SimpleField>
{/snippet}

<div class="@container flex w-full max-w-3xl flex-col gap-12">
	<section class="flex flex-col gap-5">
		<SectionHeader title="Types" />
		<ul class="flex flex-col gap-5">
			{#each types as type (type.id)}{@render example(type)}{/each}
		</ul>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader title="What it can hold" />
		<ul class="flex flex-col gap-5">
			{#each contents as content (content.id)}{@render example(content)}{/each}
		</ul>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader title="Try it" />
		<ul class="flex flex-col gap-5">
			{@render row(
				works,
				"Loading, then success",
				"One toast changes in place when the work ends.",
			)}
			{@render row(fails, "Loading, then error", "The same toast says what went wrong.")}
			{@render row(undo, "Undo", "It leaves after 4 seconds. Hover to hold it, or swipe it away.")}
			{@render row(
				stack,
				"Several at once",
				"The newest sits in front. Hover the stack to spread it.",
			)}
		</ul>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader title="Toast, alert or inline message?" />
		<ul class="flex flex-col gap-5">
			{@render example(guide)}
			{@render row(
				notice,
				"NoticeBar",
				"A problem that stays until someone fixes it. It sits at the top of the page.",
			)}
			{@render row(alert, "Alert", "Something to know about one part of the page.")}
			{@render row(field, "Field error", "One field is wrong. The message stays until it's right.")}
		</ul>
	</section>
</div>
