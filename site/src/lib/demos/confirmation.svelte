<script lang="ts">
	import type { Snippet } from "svelte";
	import { CalendarBlank, PaperPlaneTilt, Receipt, X, XCircle } from "phosphor-svelte";
	import {
		Confirmation,
		ConfirmationAction,
		ConfirmationActions,
		ConfirmationState,
		ConfirmationTitle,
		type ConfirmationKind,
	} from "@heyramzi/ui/ai/confirmation";
	import { SectionHeader } from "@heyramzi/ui/components/section-header";
	import { SuccessCheck } from "@heyramzi/ui/components/success-check";

	type Ask = { kind: ConfirmationKind; executing: boolean };
	const asking = (): Ask => ({ kind: "requested", executing: false });

	const risky = $state(asking());
	const plan = $state(asking());
	const choice = $state(asking());
	const broken = $state<Ask>({ kind: "failed", executing: false });
	let answer = $state("");

	/** The question stays up while it runs, so a slow step never looks lost. */
	async function run(ask: Ask, end: ConfirmationKind) {
		ask.kind = "requested";
		ask.executing = true;
		await new Promise((resolve) => setTimeout(resolve, 1800));
		ask.executing = false;
		ask.kind = end;
	}

	const steps = [
		{ icon: Receipt, text: "Mark invoice 2041 as paid" },
		{ icon: PaperPlaneTilt, text: "Send the receipt to accounts@northwind.example" },
		{ icon: CalendarBlank, text: "Move the kick-off to Monday 12 January at 10:00" },
	];
</script>

{#snippet row(part: Snippet, name: string, use: string)}
	<li class="grid items-center gap-x-8 gap-y-3 @2xl:grid-cols-[22rem_minmax(0,1fr)]">
		<div class="w-full max-w-88 min-w-0">{@render part()}</div>
		<div class="text-sm">
			<p class="font-medium">{name}</p>
			<p class="text-pretty text-muted-foreground">{use}</p>
		</div>
	</li>
{/snippet}

{#snippet worked(text: string)}
	<p class="flex items-start gap-1.5"><SuccessCheck bare class="mt-0.5" />{text}</p>
{/snippet}

{#snippet refused(text: string)}
	<p class="flex items-start gap-1.5 text-muted-foreground">
		<X class="mt-0.5 size-4 shrink-0" aria-hidden="true" />{text}
	</p>
{/snippet}

{#snippet failure(text: string)}
	<p class="flex items-start gap-1.5 text-destructive-ink">
		<XCircle class="mt-0.5 size-4 shrink-0" aria-hidden="true" />{text}
	</p>
{/snippet}

{#snippet views(ask: Ask)}
	<Confirmation kind={ask.kind} executing={ask.executing}>
		<ConfirmationTitle>Delete 3 old views?</ConfirmationTitle>
		<ConfirmationState when="requested">
			<p class="text-pretty text-muted-foreground">
				They were last opened in March. You can't get them back.
			</p>
		</ConfirmationState>
		<ConfirmationState when="failed">
			{@render failure("The views are still there. The connection dropped.")}
		</ConfirmationState>
		<ConfirmationState when="accepted">{@render worked("3 views are gone.")}</ConfirmationState>
		<ConfirmationState when="rejected">
			{@render refused("You kept all 3 views.")}
		</ConfirmationState>
		<!-- Outside the states, so the button that was pressed stays, with the focus, after a failure. -->
		<ConfirmationActions>
			<ConfirmationAction
				variant="destructive"
				busyLabel="Deleting the views"
				onclick={() => run(ask, "accepted")}
			>
				{ask.kind === "failed" ? "Try again" : "Delete views"}
			</ConfirmationAction>
			<ConfirmationAction variant="ghost" onclick={() => (ask.kind = "rejected")}>
				Keep them
			</ConfirmationAction>
		</ConfirmationActions>
	</Confirmation>
{/snippet}

{#snippet riskyStep()}{@render views(risky)}{/snippet}

{#snippet planned()}
	<Confirmation kind={plan.kind} executing={plan.executing}>
		<ConfirmationTitle>Close the Northwind quote?</ConfirmationTitle>
		<ul class="flex flex-col gap-1.5">
			{#each steps as { icon: Icon, text } (text)}
				<li class="flex items-start gap-2">
					<Icon class="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
					<span class="min-w-0 wrap-anywhere">{text}</span>
				</li>
			{/each}
		</ul>
		<ConfirmationState when="accepted">{@render worked("All 3 steps are done.")}</ConfirmationState>
		<ConfirmationState when="rejected">{@render refused("Nothing changed.")}</ConfirmationState>
		<ConfirmationActions>
			<ConfirmationAction busyLabel="Running the steps" onclick={() => run(plan, "accepted")}>
				Run 3 steps
			</ConfirmationAction>
			<ConfirmationAction variant="ghost" onclick={() => (plan.kind = "rejected")}>
				Cancel
			</ConfirmationAction>
		</ConfirmationActions>
	</Confirmation>
{/snippet}

{#snippet choices()}
	<Confirmation kind={choice.kind} executing={choice.executing}>
		<ConfirmationTitle>Send this reply to Anna?</ConfirmationTitle>
		<ConfirmationState when="requested">
			<p class="text-pretty text-muted-foreground">
				"The first moodboard is ready. Are you free on Thursday to go through it?"
			</p>
		</ConfirmationState>
		<ConfirmationState when="accepted">{@render worked(answer)}</ConfirmationState>
		<ConfirmationActions>
			{#each
				[
					{ label: "Send", said: "Anna has your reply." },
					{ label: "Rewrite", said: "A new version is on its way." },
					{ label: "Leave it", said: "The reply is in your drafts." },
				] as { label, said }, i (label)
			}
				<ConfirmationAction
					variant={i ? "outline" : "default"}
					onclick={() => {
						answer = said;
						void run(choice, "accepted");
					}}
				>
					{label}
				</ConfirmationAction>
			{/each}
		</ConfirmationActions>
	</Confirmation>
{/snippet}

{#snippet held(kind: ConfirmationKind, executing = false)}
	{@render views({
		kind,
		executing,
	})}
{/snippet}
{#snippet working()}{@render held("requested", true)}{/snippet}
{#snippet failed()}{@render views(broken)}{/snippet}
{#snippet accepted()}{@render held("accepted")}{/snippet}
{#snippet rejected()}{@render held("rejected")}{/snippet}

<div class="@container flex w-full max-w-3xl flex-col gap-12">
	<section class="flex flex-col gap-5">
		<SectionHeader title="Kinds" />
		<ul class="flex flex-col gap-8">
			{@render row(
				riskyStep,
				"One risky step",
				"The red button deletes. Click it, and the card says how it went.",
			)}
			{@render row(planned, "Several steps", "The list says what will happen before it happens.")}
			{@render row(
				choices,
				"More than 2 answers",
				"The spinner shows on the answer you picked, never on another.",
			)}
		</ul>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader title="States" />
		<ul class="flex flex-col gap-8">
			{@render row(working, "Working", "The question stays, and nothing can be pressed twice.")}
			{@render row(
				failed,
				"Failed",
				"The card says what's still true. Try again and it works this time.",
			)}
			{@render row(accepted, "Accepted", "The buttons go away. A screen reader hears the result.")}
			{@render row(
				rejected,
				"Refused",
				"The card keeps the answer, so the chat still makes sense.",
			)}
		</ul>
	</section>
</div>
