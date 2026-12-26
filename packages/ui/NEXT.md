### What looks different

* Icons draw at 12, 14, 16, 20 or 24px. The editor toolbar and the previous and next arrows grow to 16px, and the slash menu shrinks to 16px.
* Every 12px icon is bold. A caret that opens something is 14px and regular.
* An error shows `XCircle` in toasts, `NoticeBar` and `FileDropZone`. A warning in `NoticeBar` shows the triangle. It was the other way round there.
* Look-alike glyphs are gone: one envelope, one lock, one flag, one send arrow and one set of dots for more actions.
* An `Avatar.Badge` that holds an icon grows to 14px, or 16px on a large avatar.

### New to use

* `@heyramzi/ui/icons` exports `ICON_SIZES`, `ICON_WEIGHTS` and `ICON_MEANINGS`: the scale, and one Phosphor glyph per meaning with the look-alikes to avoid.
* `Spinner` takes `weight`.
