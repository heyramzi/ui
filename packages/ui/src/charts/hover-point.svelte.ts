/** What a chart needs from layerchart's state to move its tooltip. */
type TooltipOwner<TData> = {
  tooltip: { show: (at: { data: TData }) => void; hide: () => void };
};

/** The point a chart reads out: the one under the pointer, or the one the arrow keys stepped to. */
export class HoverPoint<TData, TContext extends TooltipOwner<TData>> {
  active = $state.raw<TData | null>(null);
  /** The chart's own state, from `bind:context`. */
  context = $state.raw<TContext>();

  /**
   * Returns `label` and marks `d` as the active point. The tooltip header calls it as its value,
   * so it runs again for each point: an unread `{@const}` runs once. The microtask moves the write
   * out of the template's evaluation.
   */
  track(d: TData, label: string): string {
    queueMicrotask(() => {
      this.active = d;
    });
    return label;
  }

  /** Moves the tooltip to `d` for the keyboard, or closes it. */
  step(d: TData | null) {
    if (d !== null) {
      this.context?.tooltip.show({ data: d });
      return;
    }
    this.context?.tooltip.hide();
    this.active = null;
  }

  /** Leaving only resets the readout. A finger lifting off keeps the point it chose. */
  leave = (event: PointerEvent) => {
    if (event.pointerType !== "touch") this.active = null;
  };
}
