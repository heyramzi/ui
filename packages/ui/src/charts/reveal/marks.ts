import { arc, pie } from "d3-shape";
import { playParticles, type ParticleMark } from "#src/charts/reveal/particles.js";
import { cssRevealTime, expoInOutTime } from "#src/charts/reveal/sweep.js";

type Playing = (() => void) | undefined;

/** An element's CSS entrance: how far in it is and how it's timed. */
function entranceOf(el: Element) {
  const [animation] = el.getAnimations();
  const timing = animation?.effect?.getTiming();
  if (!timing) return null;
  return {
    elapsed: Number(animation.currentTime ?? 0),
    timing: {
      delay: timing.delay ?? 0,
      duration: Number(timing.duration),
      timeAt: cssRevealTime,
    },
  };
}

export function ringParticles(
  host: HTMLElement,
  ring: {
    rings: { radius: number; progress: number; color: string }[];
    center: number;
    strokeWidth: number;
    lineCap: "round" | "butt";
  },
): Playing {
  const { rings, center, strokeWidth, lineCap } = ring;
  const fills = [...host.querySelectorAll<SVGCircleElement>("circle.fill")];
  const frame = fills[0]?.parentElement;
  if (!(frame instanceof SVGGraphicsElement)) return;
  let elapsed = Infinity;
  const marks = rings.flatMap(({ radius, progress, color }, i): ParticleMark[] => {
    const entrance = fills[i] && entranceOf(fills[i]);
    if (!entrance || progress === 0) return [];
    elapsed = entrance.elapsed;
    const span = progress * Math.PI * 2;
    return [
      {
        ...entrance.timing,
        color,
        sweep: { kind: "turn", from: 0, span },
        paint(ctx) {
          ctx.lineWidth = strokeWidth;
          ctx.lineCap = lineCap;
          ctx.beginPath();
          ctx.arc(center, center, radius, 0, span);
          ctx.stroke();
        },
      },
    ];
  });
  return playParticles({ host, frame, marks, center: [center, center], elapsed });
}

export function donutParticles(
  chart: HTMLElement,
  donut: {
    slices: { value: number; color: string }[];
    innerRadius: number;
    outerRadius: number;
    padAngle: number;
    cornerRadius: number;
    elapsed: number;
    duration: number;
    delayOf: (i: number) => number;
  },
): Playing {
  const { slices, duration, delayOf, elapsed } = donut;
  const frame = chart.querySelector(".hr-donut-arc")?.parentElement;
  const host = chart.querySelector("svg")?.parentElement;
  if (!host || !(frame instanceof SVGGraphicsElement)) return;
  const angles = pie<(typeof slices)[number]>()
    .value((d) => d.value)
    .sort(null)
    .padAngle(donut.padAngle)(slices);
  const shape = arc<(typeof angles)[number]>()
    .innerRadius(donut.innerRadius)
    .outerRadius(donut.outerRadius)
    .cornerRadius(donut.cornerRadius);
  const marks = angles.map((slice, i): ParticleMark => ({
    color: slice.data.color,
    delay: delayOf(i),
    duration,
    timeAt: expoInOutTime,
    // d3 counts from 12 o'clock, atan2 from 3.
    sweep: {
      kind: "turn",
      from: slice.startAngle - Math.PI / 2,
      span: slice.endAngle - slice.startAngle,
    },
    paint: (ctx) => ctx.fill(new Path2D(shape(slice) ?? "")),
  }));
  return playParticles({ host, frame, marks, center: [0, 0], elapsed });
}

export function funnelParticles(chart: HTMLElement, vertical: boolean): Playing {
  const group = chart.querySelector<SVGGElement>(".hr-funnel-marks");
  const frame = group?.parentElement;
  const host = group?.ownerSVGElement?.parentElement;
  const entrance = group && entranceOf(group);
  if (!entrance || !host || !(frame instanceof SVGGraphicsElement)) return;
  const { x, y, width, height } = group.getBBox();
  const marks = [...group.querySelectorAll<SVGPathElement | SVGRectElement>("path, rect")].map(
    (el): ParticleMark => {
      // The fill may be a pattern, so the colour travels as `color`.
      const { color, fillOpacity } = getComputedStyle(el);
      const box = el.getBBox();
      return {
        ...entrance.timing,
        color,
        opacity: Number(fillOpacity),
        sweep: { kind: "open", axis: vertical ? "x" : "y" },
        paint(ctx) {
          if (el instanceof SVGRectElement) ctx.fillRect(box.x, box.y, box.width, box.height);
          else ctx.fill(new Path2D(el.getAttribute("d") ?? ""));
        },
      };
    },
  );
  const center: [number, number] = [x + width / 2, y + height / 2];
  return playParticles({ host, frame, marks, center, elapsed: entrance.elapsed });
}
