### What looks different

* Filled, ghost and destructive buttons paint their full height. They drew 2px short beside an outline button.
* `Toggle`, `ToggleGroup` and `ButtonGroup` have Button's 10px corners. `Toggle` also takes its hover, its press and its bigger size on touch, and a pressed one is darker. Items inside a padded track of your own may need `rounded-md`.
* A large button has 12px of side padding, and less on the side with an icon.
* A `text` button wraps inside a flex row, and one line of it is as tall as the button beside it.
* `ThemeToggle` is built on Button. At `size="default"` the button is 36px, and it was 40px. The slide keeps its size.
* Three Apple symbols were solid shapes and now draw properly: `arrow.up.circle.fill`, `square.stack.3d.up` and `square.and.pencil`.
