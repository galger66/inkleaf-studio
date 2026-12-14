/**
 * SVG shape helpers.
 * Line-art pages use white fills so later shapes knock out earlier ones
 * and leave closed regions to color. Flat mode uses a small original palette.
 * "ink" shapes (pupils, noses) stay filled so they read as marks, not holes.
 */

import { n } from "./format.js";

const PALETTES = {
  children: {
    fur: "#f2d3b3",
    cream: "#fffdf8",
    cheek: "#f0b6a6",
    accent: "#d97856",
    leaf: "#6d9470",
    wood: "#c4a36e",
    water: "#8ebfcc",
    sky: "#d7e7ef",
    ground: "#d5dec4",
    spot: "#f6efe6",
    metal: "#d5d8de",
  },
  adults: {
    fur: "#e7e0d6",
    cream: "#f7f4ef",
    cheek: "#e3d0c6",
    accent: "#b7aea3",
    leaf: "#b9b3a8",
    wood: "#cbbfae",
    water: "#c9d3d6",
    sky: "#e4e7e4",
    ground: "#d9d3c8",
    spot: "#efeae3",
    metal: "#d5d2cc",
  },
};

const INK = "#1a1814";

export function createPen(look, audience, hollow) {
  const palette = audience === "adults" ? PALETTES.adults : PALETTES.children;

  function fill(tone, open) {
    if (open || tone === "none") return "none";
    if (tone === "ink") return INK;
    if (hollow || look === "line") return "#ffffff";
    return palette[tone] || "#fffdf8";
  }

  function stroke(tone, open) {
    if (tone === "ink" && !open) return "none";
    return INK;
  }

  function width(sw, tone, open) {
    if (tone === "ink" && !open) return 0;
    return sw;
  }

  function tag(name, tone, open, sw, attrs) {
    const parts = [
      `fill="${fill(tone, open)}"`,
      `stroke="${stroke(tone, open)}"`,
      `stroke-width="${n(width(sw, tone, open))}"`,
      'stroke-linecap="round"',
      'stroke-linejoin="round"',
    ];
    for (const [key, value] of Object.entries(attrs)) {
      if (value != null && value !== "") parts.push(`${key}="${value}"`);
    }
    return `<${name} ${parts.join(" ")}/>`;
  }

  return {
    sw(sw) {
      return {
        circle(tone, cx, cy, r) {
          return tag("circle", tone, false, sw, { cx: n(cx), cy: n(cy), r: n(Math.max(0.5, r)) });
        },
        ellipse(tone, cx, cy, rx, ry, rot) {
          const transform = rot
            ? `rotate(${n(rot)} ${n(cx)} ${n(cy)})`
            : null;
          return tag("ellipse", tone, false, sw, {
            cx: n(cx),
            cy: n(cy),
            rx: n(Math.max(0.5, rx)),
            ry: n(Math.max(0.5, ry)),
            transform,
          });
        },
        rect(tone, x, y, w, h, rx = 0) {
          return tag("rect", tone, false, sw, {
            x: n(x),
            y: n(y),
            width: n(Math.max(0, w)),
            height: n(Math.max(0, h)),
            rx: n(rx),
            ry: n(rx),
          });
        },
        poly(tone, points, evenodd = false) {
          const text = points.map(([x, y]) => `${n(x)},${n(y)}`).join(" ");
          return tag("polygon", tone, false, sw, {
            points: text,
            "fill-rule": evenodd ? "evenodd" : null,
          });
        },
        path(tone, d, open = false) {
          return tag("path", tone, open, sw, { d });
        },
        wrap(transform, inner) {
          return `<g transform="${transform}">${inner}</g>`;
        },
      };
    },
  };
}

export function strokeWidth(difficulty, style) {
  const base = { easy: 8, medium: 6.2, detailed: 4.5, intricate: 3.2 }[difficulty] || 6;
  const mul = { bold: 1.48, classic: 1, fine: 0.7, double: 0.62 }[style] || 1;
  return base * mul;
}

export function detailLevel(difficulty, style) {
  let level = { easy: 1, medium: 2, detailed: 3, intricate: 4 }[difficulty] || 2;
  if (style === "bold") level = Math.max(1, level - 1);
  if (style === "fine") level = Math.min(4, level + 1);
  return level;
}
