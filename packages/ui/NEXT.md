### What looks different

* Toast icons carry their colour: green success, red error, amber warning, blue info. Toasts use your font and the card's corners, and their text stays readable in dark.
* Initials in an `Avatar` follow its width, so `size-7` needs no text class. Your own text size still wins.
* The `Avatar` fallback is a step darker, because its grey vanished on the page. Avatars in a group overlap less, and their ring is the card's colour.
* A `Kbd` shows on the grey page, and inside a button it takes the label's colour.
* `Command.Shortcut` uses your font. It fell back to the browser's monospace.

### New to use

* `Avatar` takes `size="xs"`, 20px.
* `Kbd` takes `size="sm"`, 16px tall with 11px text.
