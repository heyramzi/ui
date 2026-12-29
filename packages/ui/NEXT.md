### Breaking changes

No app used any of these, so they're gone:

* The `avatar-group-hover`, `card-tilt`, `input-clear-dissolve`, `like-button`, `number-subtle-change`, `plus-menu-morph`, `resize` and `spinning-counter` animations, and `changeNumber`. For a number that moves, use `digit-pop-in`.
* `ChartTooltip`. The charts draw their own tooltip.
* `Toolbar` from `components/toolbar`. Use `ListPageShell`, which draws the same row.

### Looks

* A toast's action button is an outline, so the message reads first.
* The success check is flat and uses `--color-success`.
