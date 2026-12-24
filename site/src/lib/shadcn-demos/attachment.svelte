<script lang="ts">
	import { FileCode, X } from "phosphor-svelte";
	import * as Attachment from "@heyramzi/ui/shadcn/attachment";
	import { Spinner } from "@heyramzi/ui/shadcn/spinner";

	const images = [
		{
			name: "workspace.png",
			meta: "PNG · 820 KB",
			src: "/demos/workspace.webp",
			alt: "Workspace",
		},
		{
			name: "desk-reference.jpg",
			meta: "JPG · 1.1 MB",
			src: "/demos/desk.webp",
			alt: "Desk",
		},
		{
			name: "office-reference.jpg",
			meta: "JPG · 940 KB",
			src: "/demos/office.webp",
			alt: "Office",
		},
	];
</script>

<div class="mx-auto flex w-full max-w-sm flex-col gap-3 py-12">
	<Attachment.Group>
		{#each images as image (image.name)}
			<Attachment.Root orientation="vertical">
				<Attachment.Media variant="image">
					<img src={image.src} alt={image.alt} />
				</Attachment.Media>
				<Attachment.Content>
					<Attachment.Title>{image.name}</Attachment.Title>
					<Attachment.Description>{image.meta}</Attachment.Description>
				</Attachment.Content>
				<Attachment.Trigger onclick={() => window.open(image.src, "_blank")} />
			</Attachment.Root>
		{/each}
	</Attachment.Group>
	<Attachment.Root state="uploading" class="w-full">
		<Attachment.Media>
			<Spinner />
		</Attachment.Media>
		<Attachment.Content>
			<Attachment.Title>brand-guidelines.pdf</Attachment.Title>
			<Attachment.Description>Uploading · 64%</Attachment.Description>
		</Attachment.Content>
		<Attachment.Actions>
			<Attachment.Action aria-label="Cancel upload">
				<X aria-hidden="true" />
			</Attachment.Action>
		</Attachment.Actions>
	</Attachment.Root>
	<Attachment.Root class="w-full">
		<Attachment.Media>
			<FileCode aria-hidden="true" />
		</Attachment.Media>
		<Attachment.Content>
			<Attachment.Title>invoice-table.svelte</Attachment.Title>
			<Attachment.Description>Svelte · 12 KB</Attachment.Description>
		</Attachment.Content>
		<Attachment.Actions>
			<Attachment.Action>
				<X aria-hidden="true" />
			</Attachment.Action>
		</Attachment.Actions>
	</Attachment.Root>
</div>
