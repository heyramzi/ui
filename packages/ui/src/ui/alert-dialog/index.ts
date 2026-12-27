import {
  AlertDialog,
  AlertDialogOverlay,
  AlertDialogPortal,
  AlertDialogTrigger,
} from "#src/shadcn/alert-dialog/index.js";
import Action from "#src/ui/alert-dialog/alert-dialog-action.svelte";
import Cancel from "#src/ui/alert-dialog/alert-dialog-cancel.svelte";
import Content from "#src/ui/alert-dialog/alert-dialog-content.svelte";
import Description from "#src/ui/alert-dialog/alert-dialog-description.svelte";
import Footer from "#src/ui/alert-dialog/alert-dialog-footer.svelte";
import Header from "#src/ui/alert-dialog/alert-dialog-header.svelte";
import Title from "#src/ui/alert-dialog/alert-dialog-title.svelte";

export {
  AlertDialog as Root,
  Title,
  Action,
  Cancel,
  AlertDialogPortal as Portal,
  Footer,
  Header,
  AlertDialogTrigger as Trigger,
  AlertDialogOverlay as Overlay,
  Content,
  Description,
  //
  AlertDialog,
  Title as AlertDialogTitle,
  Action as AlertDialogAction,
  Cancel as AlertDialogCancel,
  AlertDialogPortal,
  Footer as AlertDialogFooter,
  Header as AlertDialogHeader,
  AlertDialogTrigger,
  AlertDialogOverlay,
  Content as AlertDialogContent,
  Description as AlertDialogDescription,
};
