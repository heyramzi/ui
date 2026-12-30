<script lang="ts">
	import type { Snippet } from "svelte";
	import { ChatGptWindow, type ChatMessage } from "@heyramzi/ui/ai/chat-window";
	import { SectionHeader } from "@heyramzi/ui/components/section-header";
	import { Button } from "@heyramzi/ui/shadcn/button";
	import { Timer } from "phosphor-svelte";

	let run = $state(0);

	const messages: ChatMessage[] = [
		{ role: "user", text: "How many hours did we log on the Harbor site last week?" },
		{ role: "tool", name: "Tally", label: "Read week 45 timesheets", icon: tally },
		{ role: "assistant", content: answer },
	];

	const short: ChatMessage[] = [
		{ role: "user", text: "Who is on site tomorrow?" },
		{ role: "tool", name: "Tally", label: "Read the rota", icon: tally },
		{ role: "assistant", text: "Ines and Marco, from 8:00. Yuki joins them after lunch." },
	];

	const long: ChatMessage[] = [
		{
			role: "user",
			text: "Compare the hours we planned for the Harbor roof survey with the hours each person logged, and tell me which days ran over.",
		},
		{
			role: "tool",
			name: "Vandenberghe Timesheets",
			label: "Read weeks 41 to 45 for the Harbor roof survey and its three subcontractors",
		},
		{
			role: "assistant",
			text: "Two days ran over. Ines logged 11 hours on Thursday against 7 planned, because the east side needed a second lift. Marco logged 9 on Friday against 8.",
		},
	];
</script>

{#snippet tally()}
	<span class="grid size-5 place-items-center rounded-md bg-teal-700 text-white">
		<Timer size={14} weight="bold" aria-hidden="true" />
	</span>
{/snippet}

{#snippet answer()}
	<p>Your team logged <strong>86 hours</strong> on Harbor in week 45, 12 more than week 44.</p>
	<table>
		<thead>
			<tr>
				<th>Person</th>
				<th>Hours</th>
			</tr>
		</thead>
		<tbody>
			<tr>
				<td>Ines</td>
				<td>34</td>
			</tr>
			<tr>
				<td>Marco</td>
				<td>29</td>
			</tr>
			<tr>
				<td>Yuki</td>
				<td>23</td>
			</tr>
		</tbody>
	</table>
	<p>Most of the rise is Ines's Thursday on the roof survey.</p>
{/snippet}

{#snippet kind(part: Snippet, name: string, use: string)}
	<li class="flex flex-col gap-3">
		<div class="text-sm">
			<p class="font-medium">{name}</p>
			<p class="text-pretty text-muted-foreground">{use}</p>
		</div>
		{@render part()}
	</li>
{/snippet}

{#snippet plays()}
	<div class="flex flex-col items-end gap-3">
		<div class="h-152 w-full sm:h-144">
			{#key run}
				<ChatGptWindow title="Harbor hours" model="ChatGPT 5.5" {messages} reveal />
			{/key}
		</div>
		<Button variant="outline" size="sm" onclick={() => run++}>Replay</Button>
	</div>
{/snippet}

{#snippet still()}
	<div class="h-96">
		<ChatGptWindow title="Tomorrow's rota" messages={short} frame={false} />
	</div>
{/snippet}

{#snippet dark()}
	<div class="h-96">
		<ChatGptWindow title="Tomorrow's rota" messages={short} theme="dark" />
	</div>
{/snippet}

{#snippet words()}
	<div class="h-128">
		<ChatGptWindow
			title="Harbor overruns"
			model="ChatGPT 5.5 Thinking with extended research"
			messages={long}
		/>
	</div>
{/snippet}

{#snippet crop()}
	<div class="h-72">
		<ChatGptWindow title="Harbor hours" {messages} />
	</div>
{/snippet}

<div class="flex w-full max-w-3xl flex-col gap-12">
	<section class="flex flex-col gap-5">
		<SectionHeader title="Kinds" />
		<ul class="flex flex-col gap-10">
			{@render kind(
				plays,
				"Plays the conversation",
				"The messages arrive once the window is on screen. With reduced motion they are all there from the start.",
			)}
			{@render kind(
				still,
				"Still",
				"Nothing moves, and the window can go without the Mac's three dots.",
			)}
			{@render kind(dark, "Always dark", "It keeps ChatGPT's dark colors on a light page too.")}
		</ul>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader title="States" />
		<ul class="flex flex-col gap-10">
			{@render kind(
				words,
				"Long text",
				"The model's name and the call stop short. The messages wrap.",
			)}
			{@render kind(crop, "Short window", "The newest message stays, and the top is cut.")}
		</ul>
	</section>
</div>
