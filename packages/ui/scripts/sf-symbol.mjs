#!/usr/bin/env node
// Print the `sf-symbols.ts` entry for an SF Symbol, read off this Mac. node packages/ui/scripts/sf-symbol.mjs macwindow

// The SF Symbols app is the better source when somebody has it open, because its export is the artwork Apple ships for that symbol at that weight.

// This is for the rest of the time: it asks macOS for the symbol it would draw, takes the outline, and writes it in the same unit space the app's

// exports use. How it gets a vector out of an image: `NSImage(systemSymbolName:)` hands back an `NSSymbolImageRep`, which answers `outlinePath` with the CGPath it fills.

// Drawing that image into a PDF context does not work, because AppKit rasterises it into an image mask.

// `outlinePath` is not API, which is why this is a script somebody runs on their own machine rather than anything the package ships.

// The space: at 512pt Regular Medium the outline measures exactly twice the app's export on both axes, checked against folder, doc.on.doc and magnifyingglass,

// so SCALE is 0.5 and the result drops straight into the shared 768 canvas. trash is the one symbol where the two disagree beyond that,

// macOS 26 having redrawn its lid a little taller, which is a reason to prefer a fresh export when there is one.

import { execFileSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const SCALE = 0.5;

// The outline lists its pieces in paint order without saying which ones cut, and filling them all turns arrow.up.circle.fill into a plain disc.
// So this adds or subtracts each piece in every combination and keeps the one closest to what macOS draws.
// oxlint-disable-next-line @heyramzi/lint/no-em-dash -- the hyphens are Swift subtractions
const SWIFT = `
import AppKit
let cfg = NSImage.SymbolConfiguration(pointSize: 512, weight: .regular, scale: .medium)
guard let image = NSImage(systemSymbolName: CommandLine.arguments[1], accessibilityDescription: nil)?
        .withSymbolConfiguration(cfg),
      let raw = image.representations.first?.value(forKey: "outlinePath") as? NSBezierPath else {
    FileHandle.standardError.write("no such symbol\\n".data(using: .utf8)!)
    exit(2)
}
let outline = raw.cgPath

var pieces: [CGMutablePath] = []
outline.applyWithBlock { e in
    let p = e.pointee.points
    switch e.pointee.type {
    case .moveToPoint: pieces.append(CGMutablePath()); pieces.last!.move(to: p[0])
    case .addLineToPoint: pieces.last!.addLine(to: p[0])
    case .addQuadCurveToPoint: pieces.last!.addQuadCurve(to: p[1], control: p[0])
    case .addCurveToPoint: pieces.last!.addCurve(to: p[2], control1: p[0], control2: p[1])
    case .closeSubpath: pieces.last!.closeSubpath()
    @unknown default: break
    }
}

let side = 192
func canvas(_ w: Int, _ h: Int) -> CGContext {
    CGContext(data: nil, width: w, height: h, bitsPerComponent: 8, bytesPerRow: w * 4,
              space: CGColorSpaceCreateDeviceRGB(), bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue)!
}
/// The alpha of each pixel.
func bytes(_ c: CGContext) -> [UInt8] {
    let all = UnsafeRawBufferPointer(start: c.data!, count: c.bytesPerRow * c.height)
    return stride(from: 3, to: all.count, by: 4).map { all[$0] }
}
func pixels(_ box: CGRect, _ draw: (CGContext) -> Void) -> [UInt8] {
    let c = canvas(side, side)
    c.scaleBy(x: CGFloat(side) / box.width, y: CGFloat(side) / box.height)
    c.translateBy(x: -box.minX, y: -box.minY)
    draw(c)
    return bytes(c)
}

/// The box of the ink in the image, in points, read at one pixel a point.
func ink() -> CGRect {
    let w = Int(image.size.width.rounded(.up)), h = Int(image.size.height.rounded(.up))
    let c = canvas(w, h)
    paint(c)
    let data = bytes(c)
    var x0 = w, x1 = 0, y0 = h, y1 = 0
    for y in 0..<h { for x in 0..<w where data[y * w + x] > 127 {
        x0 = min(x0, x); x1 = max(x1, x + 1); y0 = min(y0, h - 1 - y); y1 = max(y1, h - y)
    } }
    return CGRect(x: x0, y: y0, width: x1 - x0, height: y1 - y0)
}
func paint(_ c: CGContext) {
    NSGraphicsContext.saveGraphicsState()
    NSGraphicsContext.current = NSGraphicsContext(cgContext: c, flipped: false)
    image.draw(in: CGRect(origin: .zero, size: image.size))
    NSGraphicsContext.restoreGraphicsState()
}
let truth = pixels(ink(), paint)
guard truth.contains(where: { $0 > 127 }), !pieces.isEmpty else {
    FileHandle.standardError.write("nothing to compare: \\(pieces.count) pieces, ink \\(ink())\\n".data(using: .utf8)!)
    exit(4)
}
func distance(_ path: CGPath) -> Double {
    // The outline runs top down and the image bottom up.
    var flip = CGAffineTransform(scaleX: 1, y: -1)
    let up = path.copy(using: &flip)!
    let mine = pixels(up.boundingBoxOfPath) { $0.addPath(up); $0.fillPath() }
    return zip(truth, mine).reduce(0.0) { $0 + abs(Double($1.0) - Double($1.1)) } / Double(255 * side * side)
}

var best: CGPath = outline
var off = distance(outline)
if off > 0.01 && pieces.count > 1 && pieces.count <= 10 {
    for mask in 0..<(1 << (pieces.count - 1)) {
        var path: CGPath = pieces[0]
        for (i, piece) in pieces.dropFirst().enumerated() {
            path = mask & (1 << i) == 0 ? path.union(piece) : path.subtracting(piece)
        }
        let d = path.isEmpty ? 1 : distance(path)
        if d < off { off = d; best = path }
    }
}
FileHandle.standardError.write("\\(CommandLine.arguments[1]): \\(pieces.count) pieces, \\(String(format: "%.2f", off * 100))% off what macOS draws\\n".data(using: .utf8)!)
// Edge pixels alone reach 6% on a thin outline like trash.
if off > 0.08 { exit(3) }
print(NSBezierPath(cgPath: best).description)
`;

const name = process.argv[2];
if (!name) {
  console.error("usage: sf-symbol.mjs <symbol-name>");
  process.exit(1);
}

const swiftFile = join(mkdtempSync(join(tmpdir(), "sf-symbol-")), "outline.swift");
writeFileSync(swiftFile, SWIFT);
const dump = execFileSync("swift", [swiftFile, name], {
  encoding: "utf8",
  maxBuffer: 64 * 1024 * 1024,
});

/** CGPath's own description, which lists one segment per line in PostScript order. */
const commands = [];
for (const line of dump.split("\n")) {
  const parts = line.trim().split(/\s+/);
  const numbers = parts.slice(0, -1).map(Number);
  if (numbers.some(Number.isNaN)) continue;
  const letter = { moveto: "M", lineto: "L", curveto: "C", closepath: "Z" }[parts.at(-1)];
  if (letter) commands.push([letter, letter === "Z" ? [] : numbers]);
}

if (!commands.length) {
  console.error(`no outline for ${name}`);
  process.exit(2);
}

const xs = [];
const ys = [];
for (const [, numbers] of commands) {
  for (const [i, value] of numbers.entries()) (i % 2 ? ys : xs).push(value);
}
const minX = Math.min(...xs);
const minY = Math.min(...ys);

/** Three decimals, which is what the app's own exports carry. */
const round = (value) => Math.round(value * SCALE * 1000) / 1000;

const d = commands
  .map(([letter, numbers]) =>
    letter === "Z"
      ? "Z"
      : letter + numbers.map((v, i) => round(v - (i % 2 ? minY : minX))).join(" "),
  )
  .join("");

const key = /^[a-z][\w]*$/i.test(name) ? name : `"${name}"`;
console.log(`  ${key}: {
    w: ${round(Math.max(...xs) - minX)},
    h: ${round(Math.max(...ys) - minY)},
    paths: [
      "${d}",
    ],
  },`);
