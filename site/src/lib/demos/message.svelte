<script lang="ts">
	import * as Avatar from "@heyramzi/ui/shadcn/avatar";
	import * as Message from "@heyramzi/ui/shadcn/message";
	import { ThumbsUp } from "phosphor-svelte";

	const variants = [
		{ variant: "default", label: "Default" },
		{ variant: "secondary", label: "Secondary" },
		{ variant: "muted", label: "Muted" },
		{ variant: "tinted", label: "Tinted" },
		{ variant: "outline", label: "Outline" },
		{ variant: "destructive", label: "Destructive" },
		{ variant: "ghost", label: "Ghost" },
	] as const;
</script>

{#snippet avatar(src: string, name: string, initials: string)}
	<Message.Avatar>
		<Avatar.Root>
			<Avatar.Image {src} alt={name} />
			<Avatar.Fallback>{initials}</Avatar.Fallback>
		</Avatar.Root>
	</Message.Avatar>
{/snippet}

<div class="flex w-full max-w-md flex-col gap-10">
	<div class="flex flex-col gap-8">
		<Message.Root>
			{@render avatar("/avatars/02.png", "Julien Morel", "JM")}
			<Message.Content>
				<Message.Header>Julien, Atelier Morel</Message.Header>
				<Message.BubbleGroup>
					<Message.Bubble variant="muted">
						<Message.BubbleContent>
							The sign maker needs the logo by Thursday.
						</Message.BubbleContent>
					</Message.Bubble>
					<Message.Bubble variant="muted">
						<Message.BubbleContent>Can you send me the vector file?</Message.BubbleContent>
						<Message.BubbleReactions role="img" aria-label="Reaction: thumbs up">
							<ThumbsUp weight="fill" class="size-3.5" aria-hidden="true" />
						</Message.BubbleReactions>
					</Message.Bubble>
				</Message.BubbleGroup>
			</Message.Content>
		</Message.Root>

		<Message.Root align="end">
			{@render avatar("/avatars/10.png", "Ada Okafor", "AO")}
			<Message.Content>
				<Message.Bubble>
					<Message.BubbleContent>
						It's in the project folder, as SVG and PDF. Use the dark one on the glass door.
					</Message.BubbleContent>
				</Message.Bubble>
				<Message.Footer>Read at 10:42</Message.Footer>
			</Message.Content>
		</Message.Root>
	</div>

	<div class="flex flex-wrap items-center gap-2" role="group" aria-label="Bubble variants">
		{#each variants as { variant, label } (variant)}
			<Message.Bubble {variant}>
				<Message.BubbleContent>{label}</Message.BubbleContent>
			</Message.Bubble>
		{/each}
	</div>
</div>
