### Breaking changes

* The category palette goes from 11 colors to 7. These 4 are gone, as `--cat-X`, `--color-cat-X` and every utility built on them (`bg-cat-X`, `text-cat-X`), and so is `--color-cat-cyan-ink`. Each was a near copy of the color that replaces it:
  * `cyan` becomes `teal`
  * `indigo` becomes `blue`
  * `rose` becomes `pink`
  * `yellow` becomes `amber`
* `--chart-2` to `--chart-5` are now the same colors on a page as inside a chart: blue, orange, green, pink. Outside a chart they were green, highlight, signal and cyan. `--chart-6` (teal) is new there.
