<script lang="ts">
	import { RichEditor, RichRenderer } from "@heyramzi/ui/editor";
	import { SectionHeader } from "@heyramzi/ui/components/section-header";
	import { callNotes, handover, launchPlan } from "#lib/fixtures/brightwell-doc.js";
</script>

<div class="flex w-full max-w-3xl min-w-0 flex-col gap-14">
	<section class="flex flex-col gap-8">
		<SectionHeader
			title="Page"
			description="A document has no frame and no toolbar. The words start right away."
		/>
		<!-- The left margin is where a block's handle appears, beside the text. -->
		<div class="sm:px-16">
			<RichEditor
				content={launchPlan}
				variant="page"
				label="Website launch plan"
				placeholder="Type / for commands"
				minHeight="20rem"
			/>
		</div>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader
			title="Box"
			description="A field in a form or a task has a frame, and a toolbar on top."
		/>
		<RichEditor
			content={callNotes}
			label="Call notes"
			placeholder="Type / for commands"
			minHeight="12rem"
		/>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader
			title="Empty"
			description="The first line says how to start. Every new line says it again."
		/>
		<RichEditor label="New note" placeholder="Type / for commands" minHeight="8rem" />
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader
			title="Read only"
			description="The reader sees the same page. The boxes no longer answer a click."
		/>
		<RichRenderer content={handover} />
	</section>
</div>
