/** The kit's popup motion in place of shadcn's keyframes, which can't turn back halfway. Each part
 * drops shadcn's `origin-` class itself, because the variable in it carries the part's name. */
export const POPUP_MOTION =
  "drop:data-open:animate-in drop:data-closed:animate-out drop:data-closed:fade-out-0 drop:data-open:fade-in-0 drop:data-closed:zoom-out-95 drop:data-open:zoom-in-95 drop:data-[side=bottom]:slide-in-from-top-2 drop:data-[side=left]:slide-in-from-right-2 drop:data-[side=right]:slide-in-from-left-2 drop:data-[side=top]:slide-in-from-bottom-2 drop:duration-100 t-dropdown";
