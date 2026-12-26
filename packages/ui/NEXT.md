### What looks different

* Filled, ghost and destructive buttons paint their full height. They drew 2px short beside an outline button.
* `Toggle`, `ToggleGroup` and `ButtonGroup` have Button's 10px corners. `Toggle` also takes its hover, its press and its bigger size on touch, and a pressed one is darker. Items inside a padded track of your own may need `rounded-md`.
* A large button has 12px of side padding, and less on the side with an icon.
* A `text` button wraps inside a flex row, and one line of it is as tall as the button beside it.
* `ThemeToggle` is built on Button. At `size="default"` the button is 36px, and it was 40px. The slide keeps its size, and its halo, turning sun and rocking moon no longer loop.
* Three Apple symbols were solid shapes and now draw properly: `arrow.up.circle.fill`, `square.stack.3d.up` and `square.and.pencil`.
* A `secondary` badge and the `Progress` track show on the grey page, where their grey used to vanish. The `Progress` fill has a round end.
* A `Spinner` at `size-3` is bold. Under reduced motion it fades in place, where it used to freeze.
* Skeletons are easier to see in dark.
* A badge that's a link keeps its own colour on hover.

### New to use

* `Badge` takes `size="sm"`: 16px tall with 11px text.
* `Progress` takes `size`: `sm` 4px, `default` 6px, `lg` 8px.
