import {
  Sheet,
  SheetClose,
  SheetDescription,
  SheetOverlay,
  SheetPortal,
  SheetTrigger,
} from "#src/shadcn/sheet/index.js";
import Body from "#src/ui/sheet/sheet-body.svelte";
import Content from "#src/ui/sheet/sheet-content.svelte";
import Footer from "#src/ui/sheet/sheet-footer.svelte";
import Header from "#src/ui/sheet/sheet-header.svelte";
import Title from "#src/ui/sheet/sheet-title.svelte";

export {
  Sheet as Root,
  SheetClose as Close,
  SheetTrigger as Trigger,
  SheetPortal as Portal,
  SheetOverlay as Overlay,
  Content,
  Header,
  Footer,
  Title,
  SheetDescription as Description,
  Body,
  //
  Sheet,
  SheetClose,
  SheetTrigger,
  SheetPortal,
  SheetOverlay,
  Content as SheetContent,
  Header as SheetHeader,
  Footer as SheetFooter,
  Title as SheetTitle,
  SheetDescription,
  Body as SheetBody,
};
