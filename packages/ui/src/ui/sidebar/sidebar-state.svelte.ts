import { getContext, setContext } from "svelte";
import { SIDEBAR_KEYBOARD_SHORTCUT } from "#src/shadcn/sidebar/constants.js";
import { IsMobile } from "#src/shadcn/hooks/is-mobile.svelte.js";

/** Tailwind's `lg`, where our sidebar stops being a drawer and stands beside the page. */
const LG = 1024;

/** The key shadcn's own parts read, so they find this state too. */
const KEY = Symbol.for("scn-sidebar");

type Props = { open: () => boolean; setOpen: (open: boolean) => void };

/**
 * shadcn's state turns to a drawer under 768px, and its class takes no other width. Our sidebar hides
 * under `lg`, so from 768px to 1023px it was hidden and its trigger opened nothing.
 */
class SidebarState {
  readonly #props: Props;
  readonly #narrow = new IsMobile(LG);
  openMobile = $state(false);

  constructor(props: Props) {
    this.#props = props;
  }

  get open() {
    return this.#props.open();
  }
  get state() {
    return this.open ? "expanded" : "collapsed";
  }
  /** Whether the sidebar is a drawer. */
  get isMobile() {
    return this.#narrow.current;
  }

  setOpen = (open: boolean) => this.#props.setOpen(open);
  setOpenMobile = (open: boolean) => {
    this.openMobile = open;
  };
  toggle = () => {
    if (this.isMobile) this.setOpenMobile(!this.openMobile);
    else this.setOpen(!this.open);
  };

  handleShortcutKeydown = (event: KeyboardEvent) => {
    if (event.key !== SIDEBAR_KEYBOARD_SHORTCUT || !(event.metaKey || event.ctrlKey)) return;
    event.preventDefault();
    this.toggle();
  };
}

/** Called by Sidebar.Provider. */
export const setSidebar = (props: Props) => setContext(KEY, new SidebarState(props));

/** The enclosing provider's sidebar: whether it's open, whether it's a drawer, and how to change it. */
export const useSidebar = () => getContext<SidebarState>(KEY);
