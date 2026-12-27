### What looks different

* `Select` and `NativeSelect` share the fields' states. A finger gets 44px, the same as an `Input` beside them, and 40px at `size="sm"`. A height you set on `Select.Trigger` now works, where the old one ignored it.
* `NativeSelect` text is 16px on a phone, so iOS doesn't zoom in.
* A label above a disabled field fades by itself.
* `ScrollArea` shows its bar whenever there's more to see, and the bar is dark enough to find. Pass `type="hover"` for the old way. In dark, the browser's own scrollbar is easier to see too.

* `Accordion` puts its caret on the middle of the first line and keeps a long question clear of it. Hover darkens the caret and no longer underlines the question. The focus ring stands off the text, and a plain link in an answer gets its underline back.
* `Collapsible` folds open and shut like the accordion. `forceMount`, `child` or your own `t-fold` leaves the motion to you.
* An upright `Separator` fills its row with no height set, and a plain `h-4` works.
* `ToolbarSearch`, the record fields and the time tracker use the small `Input`, so a finger gets a taller field.

* A half-ticked `Checkbox` is filled. An error on a `Checkbox` or a radio is a red edge with no halo. A radio's edge answers hover, its label fades when it's disabled, and its rows sit 44px apart on touch.
* A focused `Checkbox`, radio, `Switch`, `Slider` or `Button` has an outline in high contrast mode. Stack checkboxes 44px apart on touch, so their tap areas don't overlap.
* A click on an `InputOTP` box picks that digit, and your text size holds on a phone.
* `Switch` answers hover, and an error on it is a red edge with no halo.
* A `Slider`'s empty line shows in dark, and a finger can grab it along its whole length.
* The picked row of a menu or a `Select` is easier to see in dark. `Select`'s text is 16px on a phone, like an `Input`, and `Select.Separator` reaches both edges.
* A link in an `AlertDialog` description is underlined.
* `Toaster` adds your `class` to its own, where it used to replace it.

### Removed, because no app used it

* `SecretInput` has no `variant="obfuscate"`, `maskedLabel` or `size`.
* `Accordion.Trigger` has no `indicator`.
* `ToolbarSearch` has no `size`. Both values gave the same box.
* `MessageScroller.Button` has no `variant`, `size`, `label` or `child`.
* `Command.Input` has no `wrapperClass`, and `Command.Dialog` has no `closeLabel`.
* `Sidebar.Trigger` and `Sidebar.Rail` have no `label`. `useSidebar()` has no `expanded` or `id`.
* `Tooltip.Content` has no `arrowClasses`. The `MenuItemVariant` type is gone.

### New to use

* `Label` takes `variant="muted"`, small and grey.
* `Select.Value` shows the picked label, or a `placeholder`.
* An `aria-label` on `ScrollArea` names the box that scrolls, so a screen reader says it.

### Under the hood

* Every shadcn part we changed now wraps shadcn's raw code in place of an edited copy.
* An app that lists kit folders in `@source` and doesn't import `@heyramzi/ui/design` adds `@heyramzi/ui/src/ui`.
* CSS aimed at `.t-modal-backdrop` no longer reaches a `Sheet` or an `AlertDialog`. Aim at `[data-slot="sheet-overlay"]` or `[data-slot="alert-dialog-overlay"]`.
* `Command.Shortcut` renders a `span`, where it was a `kbd`.
* `bubbleVariants` and `codeBlockVariants` return shadcn's classes. Use the components for the kit's look.
