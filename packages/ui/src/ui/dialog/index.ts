import {
  Dialog,
  DialogClose,
  DialogDescription,
  DialogPortal,
  DialogTrigger,
} from "#src/shadcn/dialog/index.js";
import Body from "#src/ui/dialog/dialog-body.svelte";
import Content from "#src/ui/dialog/dialog-content.svelte";
import Footer from "#src/ui/dialog/dialog-footer.svelte";
import Header from "#src/ui/dialog/dialog-header.svelte";
import Overlay from "#src/ui/dialog/dialog-overlay.svelte";
import Title from "#src/ui/dialog/dialog-title.svelte";

export {
  Dialog as Root,
  Title,
  DialogPortal as Portal,
  Footer,
  Header,
  DialogTrigger as Trigger,
  Overlay,
  Content,
  DialogDescription as Description,
  DialogClose as Close,
  Body,
  //
  Dialog,
  Title as DialogTitle,
  DialogPortal,
  Footer as DialogFooter,
  Header as DialogHeader,
  DialogTrigger,
  Overlay as DialogOverlay,
  Content as DialogContent,
  DialogDescription,
  DialogClose,
  Body as DialogBody,
};
