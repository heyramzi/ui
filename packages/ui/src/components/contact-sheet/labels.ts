/** Every string the sheet and its viewer render. Pass a partial `labels` prop to translate. */
export type ContactSheetLabels = {
  /** The picture's description in the viewer. */
  slide: (title: string, n: number) => string;
  open: (n: number) => string;
  download: (n: number) => string;
  downloadAll: string;
  downloadFailed: string;
  previous: string;
  next: string;
  close: string;
  /** Read out as the viewer moves. */
  position: (n: number, of: number) => string;
  notLoaded: string;
  retry: string;
};

const defaultLabels: ContactSheetLabels = {
  slide: (title, n) => `${title}, slide ${n}`,
  open: (n) => `Open slide ${n}`,
  download: (n) => `Download slide ${n}`,
  downloadAll: "Download all",
  downloadFailed: "Download failed, try again",
  previous: "Previous slide",
  next: "Next slide",
  close: "Close",
  position: (n, of) => `Slide ${n} of ${of}`,
  notLoaded: "Couldn't load",
  retry: "Try again",
};

export const resolveLabels = (labels?: Partial<ContactSheetLabels>): ContactSheetLabels => ({
  ...defaultLabels,
  ...labels,
});
