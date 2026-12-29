<script lang="ts">
	import { Button } from "#src/ui/button/index.js";
	import * as Field from "#src/ui/field/index.js";
	import { Input } from "#src/ui/input/index.js";
	import * as Popover from "#src/ui/popover/index.js";
	import { pickerTriggerClass } from "#src/components/picker/trigger.js";
	import { getWorkload } from "#src/work/workload/context.js";
	import { parseHours } from "#src/work/workload/logic.js";
	import type { WorkloadPerson } from "#src/work/workload/types.js";

	interface Props {
		person: WorkloadPerson;
		/** What the trigger says: "22h of 35h", or the prompt to set some. */
		words: string;
		/** More of the sentence follows the trigger. */
		continues?: boolean;
		onCapacityChange: (personId: string, minutes: number) => void | Promise<void>;
	}

	let { person, words, continues = false, onCapacityChange }: Props = $props();

	const view = getWorkload();
	const uid = $props.id();
	let labels = $derived(view.labels);

	let open = $state(false);
	let text = $state("");
	let error = $state("");
	let saving = $state(false);

	function start(next: boolean): void {
		if (!next) return;
		error = "";
		text = person.capacityMinutes === null ? "" : labels.duration(person.capacityMinutes);
	}

	async function save(event: SubmitEvent): Promise<void> {
		event.preventDefault();
		const minutes = parseHours(text);
		if (minutes === null) {
			error = labels.hoursInvalid;
			return;
		}
		saving = true;
		error = "";
		try {
			await onCapacityChange(person.id, minutes);
			open = false;
		} catch {
			error = labels.hoursFailed;
		} finally {
			saving = false;
		}
	}
</script>

<Popover.Root bind:open onOpenChange={start}>
	<Popover.Trigger
		class={pickerTriggerClass({
			size: "sm",
			empty: true,
			// On touch the line keeps its height and the finger gets the 44px around it.
			class:
				"relative z-10 -ms-1.5 -me-2 text-xs font-normal tabular-nums after:absolute after:inset-x-0 after:-inset-y-2.5 any-pointer-coarse:h-6 any-pointer-coarse:pe-2 any-pointer-fine:after:hidden",
		})}
		aria-label={`${words}. ${labels.hoursFor(person.name)}`}
	>
		{words}{continues ? "," : ""}
	</Popover.Trigger>
	<Popover.Content align="start" class="w-64 p-3" aria-label={labels.hoursFor(person.name)}>
		<form class="flex flex-col gap-3" onsubmit={save}>
			<Field.Field data-invalid={error ? true : undefined}>
				<Field.Label for={uid}>{labels.hoursFor(person.name)}</Field.Label>
				<Input
					id={uid}
					bind:value={text}
					placeholder={labels.duration(2100)}
					autocomplete="off"
					aria-invalid={error ? true : undefined}
					aria-describedby={error ? `${uid}-error` : undefined}
				/>
				{#if error}
					<Field.Error id="{uid}-error">{error}</Field.Error>
				{/if}
			</Field.Field>
			<Button type="submit" loading={saving} class="self-end">{labels.save}</Button>
		</form>
	</Popover.Content>
</Popover.Root>
