import type { A11yNote } from "#lib/a11y-notes.js";

export const effectNotes: Record<string, A11yNote> = {
  // Effects
  "text-effect": {
    notes: [
      "A screen reader hears the whole line once. The split pieces that animate are hidden from it.",
      "With reduced motion on, the text shows at once.",
    ],
  },
  marquee: {
    notes: [
      "The repeated copies are inert and hidden from screen readers, so the content is read once and its links take focus once.",
      "A mouse over it, a tap or focus inside it holds it still.",
      "An endless strip needs a pause button that a keyboard can reach. Bind paused to one.",
      "With reduced motion on, it stands still and scrolls by hand. It also pauses offscreen and in a hidden tab.",
    ],
  },
  spotlight: {
    notes: [
      "It's hidden from screen readers.",
      "With reduced motion on, the light fades in where it stands.",
    ],
  },
  "border-beam": {
    notes: [
      "With reduced motion on, the light stands still. It keeps its fade in and out.",
      "It also pauses offscreen and in a hidden tab.",
    ],
  },
  "magic-card": {
    notes: [
      "The glow follows the pointer only. A keyboard user sees the plain card.",
      "A finger never triggers it.",
    ],
  },
  "animated-beam": {
    notes: [
      "It's hidden from screen readers, so say what connects to what in the text.",
      "With reduced motion on, the line stays drawn but no light travels along it. It also pauses offscreen.",
    ],
  },
  "shader-gradient": {
    notes: [
      "It's hidden from screen readers.",
      "With reduced motion on, it draws a still frame. It also pauses offscreen and in a hidden tab.",
    ],
  },
  "in-view": {
    notes: [
      "With reduced motion on, the content shows at once with no fade or blur.",
      "With no script, or before it loads, the content is there to read.",
    ],
  },
  "animated-group": {
    notes: ["With reduced motion on, every child shows at once and nothing staggers."],
  },
  "image-reveal": {
    notes: [
      "The photo is a real image, so a screen reader hears its alt text. The tiles are hidden from it.",
      "While there's no photo yet, nothing is read. Say what's coming in text nearby.",
      "With reduced motion on, the photo shows at once.",
    ],
  },
  magnetic: {
    notes: [
      "The pull follows a mouse or a pen. Keyboard focus and a finger don't move the element.",
      "With reduced motion on, there's no pull at all.",
    ],
  },
  "interactive-hover-button": {
    keys: [
      {
        keys: ["Space", "Enter"],
        does: "Presses the button. With href it's a link, and only Enter follows it.",
      },
    ],
    notes: [
      "The duplicate label and arrow that slide in on hover are hidden from screen readers.",
      "Keyboard focus fills it as hover does. A tap on a phone doesn't leave it filled.",
      "With reduced motion on, the spinning edge goes, and the fill and label swap in place.",
    ],
  },
  "image-comparison": {
    keys: [
      { keys: ["Tab"], does: "Moves focus to the divider." },
      { keys: ["ArrowLeft", "ArrowDown"], does: "Moves the divider left one percent." },
      { keys: ["ArrowRight", "ArrowUp"], does: "Moves the divider right one percent." },
      { keys: ["PageUp"], does: "Moves the divider right ten percent." },
      { keys: ["PageDown"], does: "Moves the divider left ten percent." },
      { keys: ["Home"], does: "Moves the divider to the left edge." },
      { keys: ["End"], does: "Moves the divider to the right edge." },
    ],
    notes: [
      "The divider is a real range input named by label. Both images keep their own alt.",
      "A finger that swipes up or down scrolls the page and leaves the divider where it is.",
      "Pressing a key stops the hint animation.",
      "With reduced motion on, the hint doesn't play and the divider moves without easing.",
    ],
  },
};
