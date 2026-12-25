/* A fold on a grid row is the kit's own accordion recipe (`t-fold`), so it isn't a break. */
const FOLD = "grid-template-rows";

/** One motion the browser really ran, grouped when the same one plays on several elements. */
export type Played = {
  key: string;
  /** The part that moved, as `nameOf` reads it. */
  target: string;
  properties: string[];
  kind: "transition" | "keyframes" | "script";
  /** The `@keyframes` name, for a keyframe motion. */
  name?: string;
  duration: number;
  /** The `--duration-*` token holding that value, if there is one. */
  token?: string;
  delay: number;
  /** Null when a script baked the curve into its keyframes. */
  easing: string | null;
  loop: boolean;
  count: number;
  /** What breaks DESIGN.md rules 4, 5 and 10, in words. Empty when it's right. */
  issues: string[];
};

export type Recorder = {
  /** 1 is real time. 0.25 and 0.1 slow every motion, those running and those to come. */
  setSpeed(speed: number): void;
  clear(): void;
  stop(): void;
};

const LAYOUT =
  /^(?:width|height|min|max|top|left|right|bottom|inset|margin|padding|grid|font|line|gap|flex)/;
const OVERLAY = /dialog|sheet|drawer|toast|sonner|modal|deck|slide|tour/;
const KEYFRAME_FIELDS = new Set(["offset", "computedOffset", "easing", "composite"]);

/** The part's own name, or `icon in button` when only a parent has one. */
const nameOf = (el: Element) => {
  const slot = el.getAttribute("data-slot");
  if (slot) return slot;
  const tag = el.tagName.toLowerCase();
  const own = [...el.classList].find((c) => /^(?:t-|hr-|[a-z]+-?[a-z]*__)[\w-]+$/.test(c));
  if (own) return own;
  const parent = el.closest("[data-slot]")?.getAttribute("data-slot");
  const what = tag === "svg" ? "icon" : tag;
  return parent ? `${what} in ${parent}` : what;
};

const kebab = (name: string) => name.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);

function tokensOf(win: Window): Map<number, string> {
  const root = win.getComputedStyle(win.document.documentElement);
  const names = ["micro", "quick", "fast", "medium", "slow", "overlay"];
  return new Map(
    names.flatMap((name): [number, string][] => {
      const raw = root.getPropertyValue(`--duration-${name}`).trim();
      const ms = parseFloat(raw) * (raw.endsWith("ms") ? 1 : 1000);
      return Number.isFinite(ms) ? [[ms, `--duration-${name}`]] : [];
    }),
  );
}

/**
 * The duration the stylesheet asked for. A transition reversed half-way runs shorter than that
 * (a button let go mid-press plays 55 of its 80 ms), and the short one isn't a value anyone wrote.
 */
function declaredMs(animation: Animation, target: Element, pseudo: string | null): number | null {
  if (!("transitionProperty" in animation)) return null;
  const property = String(animation.transitionProperty);
  const style = target.ownerDocument.defaultView?.getComputedStyle(target, pseudo);
  if (!style) return null;
  const names = style.transitionProperty.split(",").map((n) => n.trim());
  const times = style.transitionDuration.split(",").map((t) => parseFloat(t) * 1000);
  // The last match wins in CSS, and a shorthand like `border-color` covers its four sides.
  const at = names.findLastIndex(
    (n) =>
      n === property ||
      n === "all" ||
      property.replace(/-(?:top|right|bottom|left)(?=-|$)/, "") === n ||
      property.startsWith(`${n}-`),
  );
  const ms = times[at % times.length];
  return at >= 0 && ms > 0 ? ms : null;
}

function read(animation: Animation, tokens: Map<number, string>): Played | null {
  const effect = animation.effect;
  if (!(effect && "getKeyframes" in effect)) return null;
  const { target, pseudoElement } = effect as KeyframeEffect;
  if (!target) return null;
  const frames = (effect as KeyframeEffect).getKeyframes();
  const timing = effect.getComputedTiming();
  const type = animation.constructor.name;
  const kind =
    type === "CSSTransition" ? "transition" : type === "CSSAnimation" ? "keyframes" : "script";
  const properties = [
    ...new Set(frames.flatMap((f) => Object.keys(f)).filter((k) => !KEYFRAME_FIELDS.has(k))),
  ].map(kebab);
  const ran = Math.round(Number(timing.duration) || 0);
  // Only ever longer: a style that changed since the start says nothing about this run.
  const declared = declaredMs(animation, target, pseudoElement);
  const duration = declared && declared > ran ? Math.round(declared) : ran;
  if (!duration || !properties.length) return null;
  const loop = timing.iterations === Infinity;
  const easing =
    kind === "transition"
      ? (timing.easing ?? "linear")
      : kind === "keyframes"
        ? (frames[0]?.easing ?? null)
        : null;
  const part = nameOf(target) + (pseudoElement ?? "");
  const token = tokens.get(duration);
  const overlay = OVERLAY.test(part);

  const issues: string[] = [];
  const layout = properties.filter((p) => LAYOUT.test(p) && p !== FOLD);
  if (layout.length) issues.push(`Moves ${layout.join(" and ")}, so the page lays out every frame`);
  if (!loop && duration > (overlay ? 500 : 300))
    issues.push(`Runs past the ${overlay ? 500 : 300} ms ceiling`);
  if (easing === "ease-in" || easing === "cubic-bezier(0.42, 0, 1, 1)")
    issues.push("Starts slow: ease-in reads as lag");
  const y = easing
    ?.match(/cubic-bezier\(([^)]+)\)/)?.[1]
    .split(",")
    .map(Number);
  if (y && (y[1] > 1 || y[3] > 1)) issues.push("Overshoots its end");
  if (!loop && !token) issues.push("Its duration isn't a token");

  const name = "animationName" in animation ? String(animation.animationName) : undefined;
  return {
    key: [part, kind, name, duration, easing].join("|"),
    target: part,
    properties,
    kind,
    name: name?.replace(/^svelte-\w+-/, ""),
    duration,
    token,
    delay: Math.round(timing.delay ?? 0),
    easing,
    loop,
    count: 1,
    issues,
  };
}

/** Watches a document and reports every motion it runs, the newest first. */
export function record(win: Window, onchange: (played: Played[]) => void): Recorder {
  const seen = new WeakSet<Animation>();
  const tokens = tokensOf(win);
  let log = new Map<string, Played>();
  let speed = 1;
  let frame = 0;

  const publish = () => onchange([...log.values()].reverse());
  const tick = () => {
    let changed = false;
    for (const animation of win.document.getAnimations()) {
      if (animation.playbackRate !== speed) animation.updatePlaybackRate(speed);
      if (seen.has(animation)) continue;
      seen.add(animation);
      const played = read(animation, tokens);
      if (!played) continue;
      const before = log.get(played.key);
      // Deleted first, so a motion that plays again moves to the newest place.
      log.delete(played.key);
      // CSS starts one transition per property, and they read as one motion.
      const repeat = before && played.properties.every((p) => before.properties.includes(p));
      log.set(played.key, {
        ...played,
        properties: [...new Set([...(before?.properties ?? []), ...played.properties])],
        issues: [...new Set([...(before?.issues ?? []), ...played.issues])],
        count: (before?.count ?? 1) + (repeat ? 1 : 0),
      });
      changed = true;
    }
    if (changed) publish();
    frame = win.requestAnimationFrame(tick);
  };
  frame = win.requestAnimationFrame(tick);

  return {
    setSpeed: (next) => (speed = next),
    clear: () => {
      log = new Map();
      publish();
    },
    stop: () => win.cancelAnimationFrame(frame),
  };
}
