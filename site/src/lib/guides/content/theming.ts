import type { Guide } from "#lib/guides/types.js";

const brand = `:root {
  /* Links, focus rings, the active state and the first chart colour */
  --brand: oklch(0.51 0.23 277);
  --brand-on-dark: oklch(0.72 0.16 277);

  /* The main button, the switch and the badge */
  --brand-primary: oklch(0.51 0.23 277);
  --brand-primary-on-dark: oklch(0.72 0.16 277);

  --font-sans: "Geist", system-ui, sans-serif;
}`;

const brandFile = `import { defineBrand } from "@heyramzi/ui/brand";

export const brand = defineBrand({
  colors: {
    brand: "oklch(0.52 0.14 163)",
    brandOnDark: "oklch(0.76 0.15 163)",
    primary: "oklch(0.52 0.14 163)",
    primaryOnDark: "oklch(0.76 0.15 163)",
  },
  fonts: { sans: "Geist, system-ui, sans-serif" },
});`;

const hook = `import { brandStyle } from "@heyramzi/ui/brand";
import type { Handle } from "@sveltejs/kit/hooks";
import { brand } from "#lib/brand.js";

export const handle: Handle = ({ event, resolve }) =>
  resolve(event, {
    transformPageChunk: ({ html }) =>
      html.replace("<html", \`<html style='\${brandStyle(brand)}'\`),
  });`;

const hue = `:root {
  --cat-blue: oklch(0.6 0.14 220);
}`;

const series = `<script lang="ts">
  import { BarChart } from "@heyramzi/ui/charts";

  const data = [
    { month: "Jan", won: 12, lost: 5 },
    { month: "Feb", won: 15, lost: 4 },
    { month: "Mar", won: 19, lost: 7 },
  ];
</script>

<BarChart
  {data}
  xKey="month"
  series={[
    { key: "won", label: "Won", color: "var(--chart-1)" },
    { key: "lost", label: "Lost", color: "var(--chart-3)" },
  ]}
  label="Deals by month"
/>`;

const radius = `:root {
  --radius-sm: 4px; /* badges, tags and inline code */
  --radius-lg: 6px; /* buttons, fields and menu rows */
  --radius-xl: 8px; /* cards and panels */
  --radius-2xl: 10px; /* dialogs, sheets and popovers */
  --radius-3xl: 12px; /* the panel around a whole page */
}`;

const own = `:root {
  --promo: oklch(0.93 0.07 95);
}

.dark {
  --promo: oklch(0.35 0.06 95);
}`;

const modes = `import { mode, resetMode, setMode } from "@heyramzi/ui/components/theme";

mode.current; // "light" or "dark"
setMode("dark");
resetMode(); // follow the system again`;

export default {
  sections: [
    {
      id: "tokens",
      title: "Tokens",
      body: [
        "A token is a CSS variable named for its job, like `--card` or `--border`. The `tokens.css` file you imported sets them all, once for light and once for dark.",
        "Tailwind knows them too. Write `bg-card`, `text-muted-foreground`, `border-border` or `text-brand` in your own markup and it matches the parts in both themes.",
        "You change a token by setting it again under the imports in your stylesheet. The [colours page](/components/colors) shows which ones your brand sets and which ones stay. The [motion page](/components/motion) does the same for the animations.",
      ],
    },
    {
      id: "brand",
      title: "Put your brand on it",
      body: [
        "The kit is grey until you name a colour. These lines turn it indigo.",
        { code: brand, lang: "css", title: "src/routes/layout.css" },
        "The kit reads a light and a dark value per colour, because a colour that reads well on white is too dark on a dark page. Make the dark value lighter, around 0.72 to 0.76 for the first number.",
        "The label on the main button is near-white in light mode and near-black in dark mode. If your light colour is a pale one, like yellow, set `--brand-primary-foreground` to a dark colour so the label stays readable.",
        "The font variable only names the family. You still load the font file yourself.",
        "You can try a few brands live on the [theming page](/components/theming).",
      ],
    },
    {
      id: "brand-per-customer",
      title: "Use a brand per customer",
      body: [
        "When the brand comes from your data, write it as an object. `defineBrand` checks the names as you type. Any role you leave out keeps its grey default.",
        { code: brandFile, lang: "typescript", title: "src/lib/brand.ts" },
        "Then put it on the page from the server, so the first paint already has the colours.",
        { code: hook, lang: "typescript", title: "src/hooks.server.ts" },
        "If you leave out `primaryForeground`, the label on the main button turns light or dark, whichever reads better on your colour. This works for a hex, `rgb()`, `hsl()` or `oklch()` value. Set the label yourself when the colour is a name or a `var()`.",
        "Keep the single quotes around the style. A font name can hold double quotes, which would end the attribute early. On SvelteKit 2, `Handle` comes from `@sveltejs/kit` and the brand from `$lib/brand`.",
        "You can also preview a brand live in the browser. Call `applyBrand(brand)` from the same path. It returns a function that takes the brand off again.",
      ],
    },
    {
      id: "chart-colours",
      title: "Chart colours",
      body: [
        "A chart has 6 series colours, `--chart-1` to `--chart-6`. The first is your brand colour. Blue and orange come next, since they're the easiest pair to tell apart if you're colour blind. Green, pink and teal follow.",
        "Pick one for a series with `color`. It takes any CSS colour, so a hex value works too.",
        { code: series, lang: "svelte" },
        "To change a colour in every chart, set the hue behind it. `--chart-2` comes from `--cat-blue`. The next ones come from `--cat-orange`, `--cat-green`, `--cat-pink` and `--cat-teal`.",
        "The status colours use the same hues. `--success` is the green, `--warning` the amber, `--info` the blue and `--error` the red. Move a hue and its status moves with it.",
        { code: hue, lang: "css", title: "src/routes/layout.css" },
        "Setting `--chart-2` itself on `:root` won't change what you see. Charts set their series colours again on themselves, so an older shadcn theme in your app can't change them by accident.",
      ],
    },
    {
      id: "radius",
      title: "Radius",
      body: [
        "The kit has a radius for each kind of surface, 5 in all. Change all 5 together so the corners still nest. This set is sharper than the default.",
        { code: radius, lang: "css", title: "src/routes/layout.css" },
        "Tailwind's `rounded-lg` and `rounded-xl` read the same values, so your own boxes follow.",
      ],
    },
    {
      id: "dark-mode",
      title: "Dark mode",
      body: [
        "Dark mode is a `dark` class on the `html` element. The theme provider from the [installation guide](/docs/installation#dark-mode) adds it and takes it off.",
        "Give your own colours a value for each side.",
        { code: own, lang: "css", title: "src/routes/layout.css" },
        "Tailwind's `dark:` classes follow the same class, so they match what the person picked.",
        "To read or change the mode from code, import it from the same path as the provider.",
        { code: modes, lang: "typescript" },
      ],
    },
  ],
} satisfies Guide;
