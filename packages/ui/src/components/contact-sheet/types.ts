/** One rendered slide. Not the deck's `Slide`, which draws its content: this one is a picture. */
export type RenderedSlide = {
  /** Its number in the set, printed under the tile. */
  n: number;
  /** The full render, for the viewer and the download. */
  src: string;
  /** The small render, for the tiles. */
  thumb: string;
  /** The saved file's name. Leave it out for a slide nobody can download. */
  download?: string;
};
