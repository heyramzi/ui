### What looks different

* Toast icons carry their colour: green success, red error, amber warning, blue info. Toasts use your font and the card's corners, and their text stays readable in dark.
* Initials in an `Avatar` follow its width, so `size-7` needs no text class. Your own text size still wins.
* The `Avatar` fallback is a step darker, because its grey vanished on the page. Avatars in a group overlap less, and their ring is the card's colour.
* A `Kbd` shows on the grey page, and inside a button it takes the label's colour.
* `Command.Shortcut` uses your font. It fell back to the browser's monospace.
* Fields share one set of states. Focus is one clean ring that follows the corner, an error is a red edge with no glow, and an error you're typing in keeps the ring in red. A read-only field turns grey, and the value stays black in an error.
* `InputOTP` draws separate boxes with a blinking cursor, and spellcheck no longer marks the code. Pass `aria-invalid` when the code is wrong.
* A number `Input` has no arrows.

### New to use

* `Avatar` takes `size="xs"`, 20px.
* `Input` and `SecretInput` take `size="sm"`, 28px.
* `Kbd` takes `size="sm"`, 16px tall with 11px text.
* `@heyramzi/ui/raw/<part>` is shadcn's own part, untouched. `@heyramzi/ui/shadcn/<part>` stays ours.

### Under the hood

* `Kbd`, `Badge`, `Button`, `Input`, `Textarea`, `InputGroup` and `InputOTP` now wrap shadcn's raw parts in place of an edited copy. The first three look and behave the same.
* An app that lists kit folders in `@source` adds `node_modules/@heyramzi/ui/src/ui`, or those parts lose our styles. An app that scans all of `@heyramzi/ui/src`, or imports the kit's design CSS, needs nothing.
