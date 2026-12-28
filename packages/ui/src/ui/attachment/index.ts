import {
  AttachmentActions,
  AttachmentContent,
  AttachmentGroup,
  AttachmentMedia,
  attachmentVariants,
  type AttachmentOrientation,
  type AttachmentSize,
  type AttachmentState,
} from "#src/shadcn/attachment/index.js";
import Action from "#src/ui/attachment/attachment-action.svelte";
import AttachmentDescription from "#src/ui/attachment/attachment-description.svelte";
import Title from "#src/ui/attachment/attachment-title.svelte";
import Trigger from "#src/ui/attachment/attachment-trigger.svelte";
import Root from "#src/ui/attachment/attachment.svelte";

export {
  Root,
  AttachmentGroup as Group,
  AttachmentMedia as Media,
  AttachmentContent as Content,
  Title,
  AttachmentDescription as Description,
  AttachmentActions as Actions,
  Action,
  Trigger,
  attachmentVariants,
  type AttachmentSize,
  type AttachmentOrientation,
  type AttachmentState,
  //
  Root as Attachment,
  AttachmentGroup,
  AttachmentMedia,
  AttachmentContent,
  Title as AttachmentTitle,
  AttachmentDescription,
  AttachmentActions,
  Action as AttachmentAction,
  Trigger as AttachmentTrigger,
};
