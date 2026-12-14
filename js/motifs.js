/**
 * Original geometric cartoons. Nothing here depicts a copyrighted character,
 * brand, or a specific living artist's style. Shapes are simple closed regions
 * so a page can be colored.
 *
 * Each drawing lives in a local box (usually 300×320). The page composer scales it.
 */

import { n } from "./format.js";

function vary(rng, base, amount) {
  return base + (rng() - 0.5) * 2 * amount;
}

function eyes(pen, x1, y, x2, r) {
  return (
    pen.circle("cream", x1, y, r) +
    pen.circle("cream", x2, y, r) +
    pen.circle("ink", x1 + r * 0.18, y + r * 0.12, Math.max(1.4, r * 0.36)) +
    pen.circle("ink", x2 + r * 0.18, y + r * 0.12, Math.max(1.4, r * 0.36))
  );
}

function smile(pen, x, y, width, depth) {
  return pen.path(
    "none",
    `M ${n(x - width)} ${n(y)} Q ${n(x)} ${n(y + depth)} ${n(x + width)} ${n(y)}`,
    true,
  );
}

function cheeks(pen, x, y, spread, r, audience, level) {
  if (audience === "adults" && level < 4) return "";
  if (level < 2) return "";
  return pen.circle("cheek", x - spread, y, r) + pen.circle("cheek", x + spread, y, r);
}

function bow(pen, x, y, scale) {
  return (
    pen.ellipse("accent", x - 16 * scale, y, 14 * scale, 8 * scale, 24) +
    pen.ellipse("accent", x + 16 * scale, y, 14 * scale, 8 * scale, -24) +
    pen.circle("accent", x, y, 5.5 * scale)
  );
}

function flower(pen, x, y, r, petals = 6) {
  let s = pen.path("none", `M ${n(x)} ${n(y)} L ${n(x)} ${n(y + r * 2.4)}`, true);
  s += pen.ellipse("leaf", x - r * 0.15, y + r * 1.35, r * 0.55, r * 0.24, -38);
  s += pen.ellipse("leaf", x + r * 0.2, y + r * 1.7, r * 0.5, r * 0.22, 32);
  for (let i = 0; i < petals; i += 1) {
    const angle = (i / petals) * Math.PI * 2;
    s += pen.ellipse(
      "accent",
      x + Math.cos(angle) * r * 0.62,
      y + Math.sin(angle) * r * 0.62,
      r * 0.46,
      r * 0.24,
      (angle * 180) / Math.PI,
    );
  }
  s += pen.circle("cream", x, y, r * 0.28);
  return s;
}

function starPoints(cx, cy, outer, inner, points) {
  const pts = [];
  for (let i = 0; i < points * 2; i += 1) {
    const radius = i % 2 === 0 ? outer : inner;
    const angle = -Math.PI / 2 + (i * Math.PI) / points;
    pts.push([cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius]);
  }
  return pts;
}

function cloud(pen, x, y, scale) {
  return (
    pen.circle("cream", x, y, 16 * scale) +
    pen.circle("cream", x + 18 * scale, y + 3 * scale, 12 * scale) +
    pen.circle("cream", x - 16 * scale, y + 4 * scale, 11 * scale)
  );
}

function drawCat(pen, rng, level, audience) {
  const bodyW = vary(rng, 72, 6);
  let s = pen.path("none", `M 198 196 C ${n(246 + vary(rng, 0, 8))} 214, ${n(258)} 146, 214 118`, true);
  s += pen.ellipse("fur", 150, 208, bodyW, 58, 0);
  s += pen.ellipse("fur", 108, 264, 24, 13, 0);
  s += pen.ellipse("fur", 192, 264, 24, 13, 0);
  s += pen.poly("fur", [
    [112, 92],
    [84, 26],
    [148, 70],
  ]);
  s += pen.poly("fur", [
    [188, 92],
    [216, 26],
    [152, 70],
  ]);
  s += pen.circle("fur", 150, 116, 54);
  if (level >= 2) {
    s += pen.poly("cheek", [
      [114, 86],
      [96, 40],
      [140, 74],
    ]);
    s += pen.poly("cheek", [
      [186, 86],
      [204, 40],
      [160, 74],
    ]);
  }
  s += eyes(pen, 128, 110, 172, 9);
  s += pen.poly("accent", [
    [150, 124],
    [142, 134],
    [158, 134],
  ]);
  s += pen.path("none", "M 150 134 L 150 144", true);
  s += smile(pen, 150, 146, 16, 12);
  s += pen.path("none", "M 104 128 H 68", true);
  s += pen.path("none", "M 106 140 H 66", true);
  s += pen.path("none", "M 196 128 H 232", true);
  s += pen.path("none", "M 194 140 H 234", true);
  s += cheeks(pen, 150, 128, 46, 7, audience, level);
  if (level >= 3) {
    s += pen.ellipse("cream", 150, 214, 32, 26, 0);
    s += pen.circle("spot", 118, 198, 8);
    s += pen.circle("spot", 178, 188, 6);
    s += pen.circle("spot", 156, 176, 4.5);
  }
  if (level >= 4) s += bow(pen, 150, 164, 0.9);
  if (level >= 2) s += flower(pen, 42, 250, 14);
  return s;
}

function drawDog(pen, rng, level, audience) {
  let s = pen.path("none", `M 206 200 C ${n(250)} 188, ${n(246)} 140, 214 150`, true);
  s += pen.ellipse("fur", 148, 214, vary(rng, 70, 5), 56, 0);
  s += pen.ellipse("fur", 108, 266, 22, 12, 0);
  s += pen.ellipse("fur", 186, 266, 22, 12, 0);
  s += pen.ellipse("fur", 108, 78, 18, 34, -18);
  s += pen.ellipse("fur", 192, 78, 18, 34, 18);
  s += pen.circle("fur", 150, 118, 52);
  s += pen.ellipse("fur", 150, 146, 28, 20, 0);
  s += eyes(pen, 130, 108, 170, 8);
  s += pen.ellipse("ink", 150, 142, 7, 5, 0);
  s += smile(pen, 150, 156, 14, 8);
  s += cheeks(pen, 150, 128, 42, 6, audience, level);
  if (level >= 2) s += pen.ellipse("cream", 150, 222, 30, 24, 0);
  if (level >= 3) {
    s += pen.circle("spot", 112, 200, 9);
    s += pen.circle("spot", 186, 196, 6);
    s += pen.path("none", "M 124 86 Q 150 70 176 86", true);
  }
  if (level >= 4) s += bow(pen, 150, 176, 0.85);
  if (level >= 2) s += flower(pen, 250, 248, 13, 5);
  return s;
}

function drawBunny(pen, rng, level, audience) {
  const ear = vary(rng, 78, 6);
  let s = pen.ellipse("fur", 150, 214, 64, 52, 0);
  s += pen.circle("cream", 196, 230, 16);
  s += pen.ellipse("fur", 118, 268, 20, 11, 0);
  s += pen.ellipse("fur", 182, 268, 20, 11, 0);
  s += pen.ellipse("fur", 116, 78, 16, ear / 2, -6);
  s += pen.ellipse("fur", 184, 78, 16, ear / 2, 6);
  s += pen.circle("fur", 150, 128, 50);
  if (level >= 2) {
    s += pen.ellipse("cheek", 116, 82, 8, ear / 2 - 16, -6);
    s += pen.ellipse("cheek", 184, 82, 8, ear / 2 - 16, 6);
  }
  s += eyes(pen, 130, 122, 170, 8);
  s += pen.ellipse("accent", 150, 140, 6, 4.5, 0);
  s += smile(pen, 150, 150, 12, 8);
  s += pen.path("none", "M 150 145 L 150 156", true);
  s += cheeks(pen, 150, 138, 38, 6, audience, level);
  if (level >= 3) s += pen.ellipse("cream", 150, 220, 28, 22, 0);
  if (level >= 4) s += bow(pen, 150, 172, 0.8);
  if (level >= 2) s += flower(pen, 46, 246, 15);
  return s;
}

function drawOwl(pen, rng, level, audience) {
  let s = pen.ellipse("wood", 150, 286, 92, 12, 0);
  s += pen.rect("wood", 118, 268, 64, 18, 4);
  s += pen.ellipse("fur", 150, 168, vary(rng, 78, 4), 92, 0);
  s += pen.ellipse("fur", 86, 176, 28, 46, -16);
  s += pen.ellipse("fur", 214, 176, 28, 46, 16);
  s += pen.poly("fur", [
    [104, 78],
    [92, 36],
    [128, 70],
  ]);
  s += pen.poly("fur", [
    [196, 78],
    [208, 36],
    [172, 70],
  ]);
  s += pen.circle("cream", 120, 150, 26);
  s += pen.circle("cream", 180, 150, 26);
  s += pen.circle("ink", 124, 152, 8);
  s += pen.circle("ink", 184, 152, 8);
  s += pen.poly("accent", [
    [150, 162],
    [140, 178],
    [160, 178],
  ]);
  if (level >= 2) {
    s += pen.ellipse("cream", 150, 214, 36, 42, 0);
    for (let y = 188; y <= 240; y += 16) {
      s += pen.path("none", `M 128 ${y} L 150 ${y + 8} L 172 ${y}`, true);
    }
  }
  if (level >= 3) {
    s += pen.circle("spot", 150, 118, 5);
    s += pen.path("none", "M 70 176 Q 86 150 104 170", true);
    s += pen.path("none", "M 230 176 Q 214 150 196 170", true);
  }
  if (level >= 4) {
    s += pen.circle("spot", 96, 150, 6);
    s += pen.circle("spot", 204, 150, 6);
  }
  s += cheeks(pen, 150, 186, 0, 0, audience, 1);
  if (level >= 2) s += flower(pen, 250, 270, 12, 5);
  return s;
}

function drawBear(pen, rng, level, audience) {
  let s = pen.ellipse("fur", 150, 214, vary(rng, 82, 5), 62, 0);
  s += pen.ellipse("fur", 104, 272, 26, 14, 0);
  s += pen.ellipse("fur", 196, 272, 26, 14, 0);
  s += pen.circle("fur", 108, 78, 22);
  s += pen.circle("fur", 192, 78, 22);
  s += pen.circle("fur", 150, 118, 58);
  if (level >= 2) {
    s += pen.circle("cheek", 108, 78, 11);
    s += pen.circle("cheek", 192, 78, 11);
  }
  s += pen.ellipse("cream", 150, 140, 26, 18, 0);
  s += eyes(pen, 126, 108, 174, 7.5);
  s += pen.ellipse("ink", 150, 136, 8, 6, 0);
  s += smile(pen, 150, 150, 12, 7);
  s += cheeks(pen, 150, 132, 40, 6.5, audience, level);
  if (level >= 3) s += pen.ellipse("cream", 150, 224, 36, 28, 0);
  if (level >= 4) {
    s += pen.rect("accent", 116, 176, 68, 16, 8);
    s += pen.circle("cream", 150, 184, 5);
  }
  return s;
}

function drawButterfly(pen, rng, level) {
  const wing = vary(rng, 70, 8);
  let s = "";
  s += pen.ellipse("accent", 92, 118, wing, 58, -28);
  s += pen.ellipse("accent", 208, 118, wing, 58, 28);
  s += pen.ellipse("accent", 98, 196, 58, 46, 24);
  s += pen.ellipse("accent", 202, 196, 58, 46, -24);
  if (level >= 2) {
    s += pen.circle("cream", 92, 112, 16);
    s += pen.circle("cream", 208, 112, 16);
    s += pen.circle("spot", 96, 196, 12);
    s += pen.circle("spot", 204, 196, 12);
  }
  if (level >= 3) {
    s += pen.circle("cream", 70, 140, 8);
    s += pen.circle("cream", 230, 140, 8);
    s += pen.circle("spot", 118, 150, 6);
    s += pen.circle("spot", 182, 150, 6);
  }
  if (level >= 4) {
    s += pen.circle("ink", 92, 112, 4);
    s += pen.circle("ink", 208, 112, 4);
    s += pen.path("none", "M 78 96 Q 92 70 110 88", true);
    s += pen.path("none", "M 222 96 Q 208 70 190 88", true);
  }
  s += pen.ellipse("fur", 150, 150, 12, 62, 0);
  s += pen.circle("fur", 150, 78, 14);
  s += pen.path("none", "M 144 68 Q 132 40 138 28", true);
  s += pen.path("none", "M 156 68 Q 168 40 162 28", true);
  s += pen.circle("ink", 138, 26, 2.4);
  s += pen.circle("ink", 162, 26, 2.4);
  return s;
}

function drawTree(pen, rng, level) {
  let s = pen.rect("wood", 132, 176, 36, 110, 6);
  s += pen.circle("leaf", 150, 150, vary(rng, 70, 6));
  s += pen.circle("leaf", 102, 168, 48);
  s += pen.circle("leaf", 198, 164, 50);
  if (level >= 2) s += pen.circle("leaf", 150, 102, 40);
  if (level >= 3) {
    s += pen.circle("spot", 124, 140, 10);
    s += pen.circle("spot", 176, 128, 8);
    s += pen.circle("spot", 150, 176, 9);
    s += pen.path("none", "M 150 176 L 150 250", true);
  }
  if (level >= 4) {
    s += flower(pen, 70, 250, 14);
    s += flower(pen, 230, 246, 12, 5);
  } else if (level >= 2) {
    s += flower(pen, 78, 258, 12, 5);
  }
  return s;
}

function drawMountains(pen, rng, level) {
  let s = pen.circle("accent", vary(rng, 214, 20), 78, 28);
  if (level >= 2) {
    for (let i = 0; i < 8; i += 1) {
      const angle = (i / 8) * Math.PI * 2;
      const x1 = 214 + Math.cos(angle) * 40;
      const y1 = 78 + Math.sin(angle) * 40;
      const x2 = 214 + Math.cos(angle) * 52;
      const y2 = 78 + Math.sin(angle) * 52;
      s += pen.path("none", `M ${n(x1)} ${n(y1)} L ${n(x2)} ${n(y2)}`, true);
    }
  }
  s += pen.poly("ground", [
    [20, 250],
    [110, 110],
    [190, 250],
  ]);
  s += pen.poly("fur", [
    [120, 250],
    [210, 78],
    [292, 250],
  ]);
  if (level >= 2) {
    s += pen.poly("cream", [
      [196, 118],
      [210, 78],
      [226, 122],
    ]);
  }
  if (level >= 3) {
    s += pen.poly("leaf", [
      [48, 250],
      [62, 214],
      [76, 250],
    ]);
    s += pen.poly("leaf", [
      [78, 250],
      [96, 200],
      [114, 250],
    ]);
  }
  if (level >= 4) s += cloud(pen, 70, 70, 1.1);
  return s;
}

function drawMushroom(pen, rng, level) {
  const cap = vary(rng, 92, 8);
  let s = pen.rect("cream", 128, 168, 44, 96, 16);
  s += pen.ellipse("accent", 150, 150, cap, 62, 0);
  s += pen.ellipse("cream", 150, 168, cap - 18, 28, 0);
  if (level >= 2) {
    s += pen.circle("cream", 112, 132, 12);
    s += pen.circle("cream", 186, 128, 14);
    s += pen.circle("cream", 150, 112, 10);
  }
  if (level >= 3) {
    s += pen.circle("spot", 128, 150, 7);
    s += pen.path("none", "M 138 190 Q 150 210 162 190", true);
    s += flower(pen, 62, 250, 14);
  }
  if (level >= 4) {
    s += flower(pen, 236, 246, 12, 5);
    s += pen.circle("cream", 168, 146, 6);
  }
  return s;
}

function drawCactus(pen, rng, level) {
  let s = pen.rect("ground", 40, 286, 220, 16, 8);
  s += pen.rect("leaf", 118, 70, 64, 210, 30);
  s += pen.rect("leaf", 48, 120, 46, 110, 22);
  s += pen.rect("leaf", 206, 140, 46, 100, 22);
  if (level >= 2) {
    for (let y = 100; y <= 240; y += 28) {
      s += pen.path("none", `M 132 ${y} L 122 ${y - 8}`, true);
      s += pen.path("none", `M 168 ${y + 6} L 180 ${y - 2}`, true);
    }
  }
  if (level >= 3) s += flower(pen, 150, 62, 16);
  if (level >= 4) {
    s += pen.circle("accent", 70, 112, 8);
    s += pen.circle("accent", 230, 132, 8);
  }
  return s;
}

function drawFish(pen, rng, level) {
  const body = vary(rng, 78, 6);
  let s = pen.poly("water", [
    [214, 150],
    [278, 104],
    [286, 150],
    [278, 196],
  ]);
  s += pen.ellipse("water", 140, 150, body, 52, 0);
  s += pen.poly("water", [
    [150, 98],
    [186, 70],
    [176, 118],
  ]);
  s += pen.ellipse("water", 120, 188, 22, 12, -20);
  s += pen.circle("cream", 92, 140, 9);
  s += pen.circle("ink", 94, 141, 3.2);
  s += smile(pen, 78, 156, 10, 6);
  if (level >= 2) {
    s += pen.circle("cream", 40, 80, 6);
    s += pen.circle("cream", 62, 48, 4);
    s += pen.circle("cream", 250, 60, 5);
  }
  if (level >= 3) {
    s += pen.path("none", "M 120 150 Q 140 132 160 150 Q 180 168 200 150", true);
    s += pen.circle("spot", 150, 132, 7);
    s += pen.circle("spot", 176, 156, 5);
  }
  if (level >= 4) {
    s += pen.path("none", "M 20 230 Q 80 210 140 232 Q 200 252 280 226", true);
    s += pen.path("none", "M 20 248 Q 90 228 160 250 Q 220 268 290 244", true);
  }
  return s;
}

function drawWhale(pen, rng, level) {
  let s = pen.ellipse("water", 146, 168, vary(rng, 100, 6), 62, -8);
  s += pen.poly("water", [
    [230, 150],
    [286, 118],
    [268, 156],
    [286, 186],
    [228, 176],
  ]);
  s += pen.ellipse("water", 70, 150, 28, 16, -30);
  s += pen.circle("cream", 78, 148, 7);
  s += pen.circle("ink", 80, 149, 2.6);
  s += smile(pen, 64, 162, 12, 6);
  if (level >= 2) {
    s += pen.path("none", "M 120 86 C 110 50, 150 40, 142 78", true);
    s += pen.circle("cream", 118, 42, 8);
    s += pen.circle("cream", 136, 28, 5);
  }
  if (level >= 3) {
    for (let x = 110; x <= 190; x += 22) {
      s += pen.path("none", `M ${x} 190 Q ${x + 10} 204 ${x + 18} 190`, true);
    }
  }
  if (level >= 4) {
    s += pen.path("none", "M 16 250 Q 90 230 160 252 Q 230 272 292 246", true);
  }
  return s;
}

function drawOctopus(pen, rng, level) {
  let s = "";
  for (let i = 0; i < 8; i += 1) {
    const x = 48 + i * 28;
    const bend = (i - 3.5) * 16 + vary(rng, 0, 6);
    s += pen.path(
      "none",
      `M ${n(x)} 168 C ${n(x + bend)} 210, ${n(x - bend * 0.6)} 250, ${n(x + bend * 0.4)} 292`,
      true,
    );
    if (level >= 3 && i % 2 === 0) {
      s += pen.circle("cream", x + bend * 0.2, 230, 4);
      s += pen.circle("cream", x, 260, 3.5);
    }
  }
  s += pen.ellipse("water", 150, 132, vary(rng, 78, 5), 62, 0);
  s += eyes(pen, 124, 128, 176, 10);
  s += smile(pen, 150, 152, 16, 10);
  if (level >= 2) s += cheeks(pen, 150, 146, 40, 6, "children", 2);
  if (level >= 4) {
    s += pen.circle("spot", 150, 96, 8);
    s += pen.circle("spot", 112, 112, 5);
    s += pen.circle("spot", 188, 110, 5);
  }
  return s;
}

function drawBoat(pen, rng, level) {
  let s = pen.path("none", "M 10 236 Q 80 214 150 236 Q 220 258 290 230", true);
  if (level >= 3) s += pen.path("none", "M 10 254 Q 90 236 160 256 Q 230 274 292 248", true);
  s += pen.poly("wood", [
    [78, 196],
    [214, 196],
    [196, 236],
    [96, 236],
  ]);
  s += pen.path("none", "M 146 196 L 146 70", true);
  s += pen.poly("cream", [
    [146, 78],
    [210, 150],
    [146, 150],
  ]);
  if (level >= 2) {
    s += pen.poly("spot", [
      [146, 86],
      [92, 156],
      [146, 156],
    ]);
  }
  s += pen.poly("accent", [
    [146, 62],
    [170, 78],
    [146, 78],
  ]);
  s += pen.circle("accent", vary(rng, 52, 8), 64, 22);
  if (level >= 4) s += cloud(pen, 230, 64, 1);
  return s;
}

function drawRocket(pen, rng, level) {
  let s = pen.poly("accent", [
    [150, 250],
    [118, 286],
    [150, 268],
    [182, 286],
  ]);
  s += pen.poly("wood", [
    [118, 150],
    [92, 210],
    [124, 196],
  ]);
  s += pen.poly("wood", [
    [182, 150],
    [208, 210],
    [176, 196],
  ]);
  s += pen.rect("cream", 112, 96, 76, 130, 16);
  s += pen.poly("accent", [
    [112, 110],
    [150, 36],
    [188, 110],
  ]);
  s += pen.circle("sky", 150, 148, vary(rng, 16, 2));
  if (level >= 2) s += pen.circle("cream", 150, 148, 8);
  if (level >= 3) {
    s += pen.circle("spot", 150, 186, 5);
    s += pen.path("none", "M 124 118 H 176", true);
  }
  if (level >= 4) {
    s += pen.circle("accent", 46, 70, 3);
    s += pen.circle("accent", 70, 46, 2.5);
    s += pen.circle("accent", 240, 58, 3);
    s += pen.circle("accent", 220, 36, 2);
  }
  return s;
}

function arc(cx, cy, rx, ry, start, end) {
  const x1 = cx + rx * Math.cos(start);
  const y1 = cy + ry * Math.sin(start);
  const x2 = cx + rx * Math.cos(end);
  const y2 = cy + ry * Math.sin(end);
  const large = end - start > Math.PI ? 1 : 0;
  return `M ${n(x1)} ${n(y1)} A ${n(rx)} ${n(ry)} 0 ${large} 1 ${n(x2)} ${n(y2)}`;
}

function drawPlanet(pen, rng, level) {
  const tilt = -18;
  let s = pen.wrap(
    `rotate(${tilt} 150 160)`,
    pen.ellipse("metal", 150, 160, 120, 28, 0),
  );
  s += pen.circle("water", 150, 156, vary(rng, 70, 4));
  if (level >= 2) {
    s += pen.circle("cream", 124, 140, 12);
    s += pen.circle("cream", 168, 170, 16);
    s += pen.circle("cream", 150, 118, 7);
  }
  if (level >= 3) {
    s += pen.wrap(`rotate(${tilt} 150 160)`, pen.path("none", arc(150, 160, 120, 28, 0.15, Math.PI - 0.15), true));
  }
  if (level >= 4) {
    s += pen.circle("accent", 64, 64, 4);
    s += pen.circle("accent", 240, 48, 3);
    s += pen.circle("accent", 220, 90, 2.4);
    s += pen.poly("accent", starPoints(48, 100, 10, 4, 5), true);
  }
  return s;
}

function drawAstronaut(pen, rng, level) {
  let s = pen.rect("metal", 176, 118, 36, 52, 8);
  s += pen.rect("cream", 112, 132, 76, 86, 22);
  s += pen.rect("cream", 118, 214, 26, 58, 10);
  s += pen.rect("cream", 156, 214, 26, 58, 10);
  s += pen.ellipse("metal", 124, 276, 18, 10, 0);
  s += pen.ellipse("metal", 176, 276, 18, 10, 0);
  s += pen.rect("cream", 86, 150, 28, 18, 8);
  s += pen.rect("cream", 186, 150, 22, 16, 8);
  s += pen.circle("cream", 150, 108, vary(rng, 40, 2));
  s += pen.ellipse("sky", 150, 112, 24, 18, 0);
  if (level >= 2) {
    s += pen.circle("spot", 150, 168, 8);
    s += pen.rect("metal", 132, 196, 36, 10, 4);
  }
  if (level >= 3) s += pen.path("none", "M 150 68 L 150 48", true) + pen.circle("accent", 150, 42, 5);
  if (level >= 4) {
    s += pen.circle("accent", 48, 56, 3);
    s += pen.poly("accent", starPoints(240, 64, 12, 5, 5), true);
    s += pen.circle("accent", 70, 90, 2);
  }
  return s;
}

function drawCar(pen, rng, level) {
  let s = pen.rect("accent", 48, 150, 204, 62, 18);
  s += pen.rect("sky", 96, 104, 108, 52, 16);
  s += pen.circle("ink", 92, 214, 28);
  s += pen.circle("ink", 208, 214, 28);
  s += pen.circle("metal", 92, 214, 12);
  s += pen.circle("metal", 208, 214, 12);
  if (level >= 2) {
    s += pen.rect("cream", 108, 114, 36, 32, 6);
    s += pen.rect("cream", 156, 114, 36, 32, 6);
    s += pen.circle("accent", 232, 174, 6);
  }
  if (level >= 3) s += pen.path("none", "M 70 168 H 230", true);
  if (level >= 4) s += cloud(pen, vary(rng, 60, 10), 62, 0.9);
  return s;
}

function drawTrain(pen, rng, level) {
  let s = cloud(pen, 70, vary(rng, 58, 8), 0.8);
  if (level >= 3) s += cloud(pen, 40, 40, 0.55);
  s += pen.rect("accent", 150, 86, 28, 36, 4);
  s += pen.rect("wood", 118, 118, 150, 78, 12);
  s += pen.rect("accent", 36, 146, 92, 70, 10);
  s += pen.rect("sky", 52, 160, 36, 28, 4);
  s += pen.circle("ink", 78, 230, 24);
  s += pen.circle("ink", 156, 230, 24);
  s += pen.circle("ink", 214, 230, 24);
  s += pen.circle("metal", 78, 230, 8);
  s += pen.circle("metal", 156, 230, 8);
  s += pen.circle("metal", 214, 230, 8);
  if (level >= 2) s += pen.circle("cream", 168, 150, 14);
  if (level >= 4) s += pen.path("none", "M 36 196 H 268", true);
  return s;
}

function drawBalloon(pen, rng, level) {
  const rx = vary(rng, 70, 6);
  let s = pen.ellipse("accent", 150, 118, rx, 86, 0);
  if (level >= 2) {
    s += pen.path("none", "M 104 150 Q 150 176 196 150", true);
    s += pen.path("none", "M 116 118 H 184", true);
  }
  if (level >= 3) {
    s += pen.path("none", "M 150 40 L 150 190", true);
    s += pen.circle("cream", 120, 100, 10);
    s += pen.circle("cream", 176, 108, 8);
  }
  s += pen.path("none", "M 124 190 L 118 228", true);
  s += pen.path("none", "M 176 190 L 182 228", true);
  s += pen.rect("wood", 112, 226, 76, 36, 4);
  if (level >= 4) s += cloud(pen, 52, 70, 0.8) + cloud(pen, 240, 90, 0.7);
  return s;
}

function drawBloom(pen, rng, level) {
  const petals = level >= 4 ? 10 : level >= 3 ? 8 : 6;
  let s = pen.path("none", "M 150 168 L 150 286", true);
  s += pen.ellipse("leaf", 118, 220, 36, 16, -40);
  s += pen.ellipse("leaf", 186, 236, 34, 15, 36);
  const radius = vary(rng, 58, 6);
  for (let i = 0; i < petals; i += 1) {
    const angle = (i / petals) * Math.PI * 2;
    s += pen.ellipse(
      "accent",
      150 + Math.cos(angle) * radius,
      120 + Math.sin(angle) * radius,
      34,
      18,
      (angle * 180) / Math.PI,
    );
  }
  s += pen.circle("cream", 150, 120, level >= 3 ? 22 : 18);
  if (level >= 3) {
    s += pen.circle("spot", 150, 120, 8);
  }
  if (level >= 4) s += flower(pen, 64, 250, 16) + flower(pen, 236, 246, 12, 5);
  return s;
}

function drawCan(pen, rng, level) {
  let s = pen.ellipse("metal", 118, 168, vary(rng, 58, 4), 46, 0);
  s += pen.rect("metal", 70, 150, 96, 90, 8);
  s += pen.ellipse("metal", 118, 240, 58, 16, 0);
  s += pen.path("none", "M 168 120 C 230 110, 250 150, 210 168", true);
  s += pen.ellipse("metal", 214, 112, 22, 14, -20);
  if (level >= 2) {
    for (let i = 0; i < 5; i += 1) {
      s += pen.circle("sky", 202 + i * 6, 104 + (i % 2) * 6, 2.2);
    }
  }
  s += pen.path("none", "M 78 150 C 40 150, 36 210, 78 214", true);
  if (level >= 3) s += flower(pen, 230, 230, 18);
  if (level >= 4) s += pen.path("none", "M 86 176 H 150", true) + pen.path("none", "M 86 196 H 150", true);
  return s;
}

function drawSunflower(pen, rng, level) {
  let s = pen.path("none", "M 150 170 L 150 292", true);
  s += pen.ellipse("leaf", 112, 214, 40, 16, -36);
  s += pen.ellipse("leaf", 190, 236, 38, 15, 34);
  const petals = level >= 3 ? 16 : 12;
  const radius = vary(rng, 64, 4);
  for (let i = 0; i < petals; i += 1) {
    const angle = (i / petals) * Math.PI * 2;
    s += pen.ellipse(
      "accent",
      150 + Math.cos(angle) * radius,
      112 + Math.sin(angle) * radius * 0.92,
      26,
      12,
      (angle * 180) / Math.PI,
    );
  }
  s += pen.circle("wood", 150, 112, 36);
  if (level >= 2) {
    for (let i = 0; i < 8; i += 1) {
      const angle = (i / 8) * Math.PI * 2;
      s += pen.circle("spot", 150 + Math.cos(angle) * 16, 112 + Math.sin(angle) * 16, 3.2);
    }
  }
  if (level >= 4) s += pen.circle("ink", 150, 112, 5);
  return s;
}

function drawBee(pen, rng, level) {
  let s = flower(pen, 210, 168, vary(rng, 28, 3), level >= 3 ? 8 : 6);
  s += pen.ellipse("cream", 92, 150, 26, 16, -16);
  s += pen.ellipse("cream", 96, 186, 22, 14, 18);
  s += pen.ellipse("accent", 118, 168, 36, 28, 0);
  s += pen.circle("fur", 78, 150, 20);
  if (level >= 2) {
    s += pen.path("none", "M 92 168 H 146", true);
    s += pen.path("none", "M 96 184 H 142", true);
    s += pen.path("none", "M 70 136 Q 58 112 74 104", true);
    s += pen.circle("ink", 74, 100, 2.5);
  }
  s += eyes(pen, 70, 146, 86, 3.2);
  s += smile(pen, 76, 158, 6, 4);
  if (level >= 4) s += pen.path("none", "M 118 196 Q 130 214 118 228", true);
  return s;
}

function drawCupcake(pen, rng, level) {
  let s = pen.poly("wood", [
    [92, 168],
    [208, 168],
    [190, 250],
    [110, 250],
  ]);
  for (let x = 110; x <= 190; x += 16) {
    s += pen.path("none", `M ${x} 168 L ${x - 4} 250`, true);
  }
  s += pen.ellipse("accent", 150, 150, vary(rng, 70, 4), 42, 0);
  s += pen.circle("accent", 150, 118, 16);
  if (level >= 2) s += pen.circle("cream", 176, 132, 10);
  if (level >= 3) {
    s += pen.path("none", "M 110 150 Q 130 136 150 150 Q 170 164 196 146", true);
    s += pen.rect("leaf", 146, 86, 8, 22, 2);
  }
  if (level >= 4) {
    s += pen.path("none", "M 120 142 L 132 154", true);
    s += pen.path("none", "M 168 140 L 180 150", true);
  }
  return s;
}

function drawIce(pen, rng, level) {
  let s = pen.poly("wood", [
    [118, 168],
    [182, 168],
    [156, 286],
    [144, 286],
  ]);
  if (level >= 2) {
    s += pen.path("none", "M 128 190 L 172 214", true);
    s += pen.path("none", "M 126 214 L 174 238", true);
    s += pen.path("none", "M 136 238 L 166 262", true);
  }
  s += pen.circle("accent", 150, 132, vary(rng, 48, 3));
  s += pen.circle("cheek", 150, 86, 40);
  if (level >= 3) s += pen.circle("cream", 168, 74, 10);
  if (level >= 4) s += pen.rect("leaf", 146, 36, 8, 20, 2) + pen.circle("accent", 150, 34, 8);
  return s;
}

function drawApple(pen, rng, level) {
  let s = pen.circle("accent", 150, 168, vary(rng, 78, 5));
  s += pen.path("none", "M 150 96 C 150 70, 176 64, 182 86", true);
  s += pen.ellipse("leaf", 176, 78, 22, 10, 30);
  if (level >= 2) s += pen.path("none", "M 150 100 L 150 168", true);
  if (level >= 3) s += pen.ellipse("cream", 116, 146, 14, 22, -24);
  if (level >= 4) s += flower(pen, 64, 240, 16);
  return s;
}

function drawTeapot(pen, rng, level) {
  let s = pen.ellipse("cream", 146, 176, vary(rng, 70, 4), 52, 0);
  s += pen.rect("cream", 96, 150, 100, 70, 10);
  s += pen.ellipse("metal", 146, 148, 54, 14, 0);
  s += pen.ellipse("cream", 146, 132, 28, 12, 0);
  s += pen.circle("accent", 146, 118, 8);
  s += pen.poly("cream", [
    [196, 160],
    [250, 140],
    [258, 156],
    [206, 186],
  ]);
  s += pen.path("none", "M 96 166 C 48 160, 46 214, 100 214", true);
  if (level >= 2) s += pen.ellipse("sky", 146, 186, 16, 12, 0);
  if (level >= 3) s += flower(pen, 250, 210, 8, 5);
  if (level >= 4) s += pen.path("none", "M 112 176 H 180", true);
  return s;
}

function ring(pen, cx, cy, radius, count, drawOne, rot = 0) {
  let s = "";
  for (let i = 0; i < count; i += 1) {
    const angle = rot + (i / count) * Math.PI * 2;
    const x = cx + Math.cos(angle) * radius;
    const y = cy + Math.sin(angle) * radius;
    s += drawOne(x, y, (angle * 180) / Math.PI + 90);
  }
  return s;
}

export function drawMandala(pen, rng, level) {
  const cx = 150;
  const cy = 150;
  const rings = 2 + level;
  let s = pen.circle("cream", cx, cy, 10 + rng() * 4);
  for (let i = 0; i < rings; i += 1) {
    const radius = 28 + i * (22 + level);
    const count = 6 + ((rng() * 4) | 0) + (i % 3);
    const kind = rng();
    s += ring(pen, cx, cy, radius, count, (x, y, rot) => {
      if (kind < 0.34) return pen.ellipse("accent", x, y, 7 + i, 16 + i * 1.4, rot);
      if (kind < 0.67) {
        return pen.poly("spot", [
          [x, y - (12 + i)],
          [x + 7 + i * 0.4, y],
          [x, y + (12 + i)],
          [x - (7 + i * 0.4), y],
        ]);
      }
      return pen.circle("cream", x, y, 5 + i * 0.8);
    }, rng() * 0.4);
    s += pen.circle("none", cx, cy, radius);
  }
  if (level >= 3) s += pen.poly("accent", starPoints(cx, cy, 24 + level * 4, 10, 6), true);
  return s;
}

function drawRosette(pen, rng, level) {
  const cx = 150;
  const cy = 150;
  let s = pen.circle("none", cx, cy, 132);
  s += pen.circle("none", cx, cy, 108);
  const petals = level >= 4 ? 18 : 12;
  s += ring(pen, cx, cy, 78, petals, (x, y, rot) => pen.ellipse("accent", x, y, 16, 36, rot), rng());
  s += pen.circle("cream", cx, cy, 36);
  s += pen.poly("spot", starPoints(cx, cy, 28, 12, level >= 3 ? 8 : 6), true);
  if (level >= 2) {
    s += ring(pen, cx, cy, 118, 16, (x, y) => pen.circle("cream", x, y, 5));
  }
  return s;
}

function drawMedallion(pen, rng, level) {
  const cx = 150;
  const cy = 150;
  let s = pen.rect("none", 18, 18, 264, 264, 8);
  if (level >= 2) s += pen.rect("none", 32, 32, 236, 236, 6);
  s += pen.poly("none", [
    [150, 28],
    [272, 150],
    [150, 272],
    [28, 150],
  ]);
  s += pen.circle("none", cx, cy, 78);
  s += pen.poly("accent", starPoints(cx, cy, 64, 28, level >= 4 ? 8 : 6), true);
  s += pen.circle("cream", cx, cy, 18 + rng() * 4);
  if (level >= 3) {
    s += pen.circle("spot", 36, 36, 8);
    s += pen.circle("spot", 264, 36, 8);
    s += pen.circle("spot", 36, 264, 8);
    s += pen.circle("spot", 264, 264, 8);
  }
  return s;
}

function squishFace(pen, cx, cy, spread) {
  const r = Math.max(6, spread * 0.42);
  return (
    eyes(pen, cx - spread, cy, cx + spread, r) +
    smile(pen, cx, cy + r * 1.9, spread * 0.7, r) +
    pen.circle("cheek", cx - spread * 1.45, cy + r * 0.7, r * 0.4) +
    pen.circle("cheek", cx + spread * 1.45, cy + r * 0.7, r * 0.4)
  );
}

function drawSquishChick(pen, rng) {
  let s = pen.ellipse("fur", 150, 176, vary(rng, 96, 6), 84, 0);
  s += pen.ellipse("fur", 72, 196, 24, 14, -18);
  s += pen.ellipse("fur", 228, 196, 24, 14, 18);
  s += pen.ellipse("fur", 116, 256, 18, 10, 0);
  s += pen.ellipse("fur", 184, 256, 18, 10, 0);
  s += squishFace(pen, 150, 142, 16);
  s += pen.ellipse("accent", 150, 168, 16, 11, 0);
  return s;
}

function drawSquishFrog(pen, rng, level) {
  let s = pen.ellipse("leaf", 150, 198, vary(rng, 104, 6), 70, 0);
  s += pen.ellipse("leaf", 64, 214, 30, 16, -22);
  s += pen.ellipse("leaf", 236, 214, 30, 16, 22);
  s += pen.circle("leaf", 104, 112, 30);
  s += pen.circle("leaf", 196, 112, 30);
  s += eyes(pen, 104, 110, 196, 12);
  s += smile(pen, 150, 168, 22, 10);
  if (level >= 2) {
    s += pen.circle("spot", 116, 204, 8);
    s += pen.circle("spot", 150, 218, 7);
    s += pen.circle("spot", 184, 202, 8);
  }
  return s;
}

function drawSquishAxolotl(pen, rng, level) {
  let s = pen.ellipse("fur", 168, 188, vary(rng, 86, 5), 58, -6);
  s += pen.ellipse("fur", 78, 176, 32, 18, 18);
  s += pen.ellipse("fur", 128, 238, 16, 10, 0);
  s += pen.ellipse("fur", 206, 240, 16, 10, 0);
  s += pen.circle("fur", 204, 146, 50);
  s += pen.ellipse("accent", 158, 112, 18, 8, -28);
  s += pen.ellipse("accent", 168, 96, 16, 7, -8);
  s += pen.ellipse("accent", 250, 112, 18, 8, 28);
  s += pen.ellipse("accent", 240, 96, 16, 7, 8);
  if (level >= 2) {
    s += pen.ellipse("accent", 154, 132, 14, 6, -48);
    s += pen.ellipse("accent", 254, 132, 14, 6, 48);
  }
  s += squishFace(pen, 204, 148, 14);
  return s;
}

function drawSquishCow(pen, rng, level) {
  let s = pen.ellipse("fur", 150, 210, vary(rng, 90, 5), 62, 0);
  s += pen.ellipse("fur", 104, 268, 22, 12, 0);
  s += pen.ellipse("fur", 196, 268, 22, 12, 0);
  s += pen.ellipse("fur", 86, 132, 22, 14, -18);
  s += pen.ellipse("fur", 214, 132, 22, 14, 18);
  s += pen.circle("fur", 150, 128, 64);
  s += pen.ellipse("cream", 112, 70, 10, 18, -22);
  s += pen.ellipse("cream", 188, 70, 10, 18, 22);
  s += pen.circle("fur", 116, 84, 16);
  s += pen.circle("fur", 150, 72, 18);
  s += pen.circle("fur", 184, 84, 16);
  s += squishFace(pen, 150, 122, 16);
  s += pen.ellipse("cream", 150, 158, 28, 16, 0);
  s += pen.ellipse("ink", 150, 158, 6, 4, 0);
  if (level >= 3) {
    s += pen.circle("spot", 126, 214, 8);
    s += pen.circle("spot", 172, 226, 6);
  }
  return s;
}

function drawSquishPeach(pen, rng) {
  let s = pen.circle("accent", 150, 176, vary(rng, 96, 5));
  s += pen.path("none", `M ${n(150)} ${n(86)} Q ${n(162)} ${n(150)} ${n(150)} ${n(250)}`, true);
  s += pen.ellipse("leaf", 168, 78, 28, 12, 36);
  s += pen.path("none", `M ${n(150)} ${n(96)} L ${n(150)} ${n(62)}`, true);
  s += squishFace(pen, 150, 186, 18);
  return s;
}

function drawSquishToast(pen, rng, level) {
  let s = pen.rect("wood", 62, 78, 176, 188, 36);
  s += pen.rect("accent", 112, 98, 76, 36, 10);
  s += squishFace(pen, 150, 196, 16);
  return s;
}

function drawSquishDumpling(pen, rng, level) {
  let s = pen.circle("cream", 150, 178, vary(rng, 92, 5));
  s += pen.path("none", `M ${n(78)} ${n(150)} Q ${n(150)} ${n(108)} ${n(222)} ${n(150)}`, true);
  s += pen.path("none", `M ${n(108)} ${n(132)} L ${n(118)} ${n(150)}`, true);
  s += pen.path("none", `M ${n(150)} ${n(118)} L ${n(150)} ${n(146)}`, true);
  s += pen.path("none", `M ${n(192)} ${n(132)} L ${n(182)} ${n(150)}`, true);
  s += squishFace(pen, 150, 196, 16);
  return s;
}

function drawSquishCat(pen, rng, level) {
  let s = pen.circle("fur", 150, 176, vary(rng, 88, 5));
  s += pen.poly("fur", [
    [96, 108],
    [78, 48],
    [128, 92],
  ]);
  s += pen.poly("fur", [
    [204, 108],
    [222, 48],
    [172, 92],
  ]);
  s += pen.path("none", `M ${n(214)} ${n(200)} Q ${n(268)} ${n(168)} ${n(250)} ${n(112)}`, true);
  s += squishFace(pen, 150, 176, 16);
  s += pen.poly("accent", [
    [150, 188],
    [142, 198],
    [158, 198],
  ]);
  if (level >= 2) {
    s += pen.path("none", `M ${n(96)} ${n(186)} H ${n(58)}`, true);
    s += pen.path("none", `M ${n(204)} ${n(186)} H ${n(242)}`, true);
  }
  return s;
}

function drawXmasTree(pen) {
  let s = pen.rect("wood", 134, 250, 32, 46, 4);
  s += pen.poly("leaf", [
    [150, 28],
    [214, 118],
    [86, 118],
  ]);
  s += pen.poly("leaf", [
    [150, 96],
    [236, 196],
    [64, 196],
  ]);
  s += pen.poly("leaf", [
    [150, 164],
    [252, 268],
    [48, 268],
  ]);
  s += pen.poly("accent", starPoints(150, 22, 14, 6, 5));
  s += pen.circle("accent", 150, 108, 7);
  s += pen.circle("cream", 112, 168, 7);
  s += pen.circle("spot", 188, 176, 7);
  s += pen.circle("accent", 150, 228, 8);
  return s;
}

function drawSnowman(pen) {
  let s = pen.circle("cream", 150, 236, 52);
  s += pen.circle("cream", 150, 156, 40);
  s += pen.circle("cream", 150, 92, 30);
  s += pen.rect("accent", 124, 48, 52, 14, 3);
  s += pen.rect("accent", 132, 22, 36, 28, 3);
  s += pen.ellipse("accent", 96, 150, 34, 10, 16);
  s += pen.ellipse("accent", 204, 150, 34, 10, -16);
  s += eyes(pen, 138, 86, 162, 5);
  s += pen.poly("accent", [
    [150, 96],
    [146, 108],
    [158, 108],
  ]);
  s += pen.circle("ink", 150, 156, 5);
  s += pen.circle("ink", 150, 178, 5);
  s += pen.circle("ink", 150, 220, 5);
  return s;
}

function drawGift(pen) {
  let s = pen.rect("accent", 68, 118, 164, 150, 8);
  s += pen.rect("spot", 58, 84, 184, 40, 6);
  s += pen.rect("cream", 138, 84, 24, 184, 0);
  s += pen.rect("cream", 68, 176, 164, 18, 0);
  s += pen.ellipse("cream", 122, 78, 26, 14, 20);
  s += pen.ellipse("cream", 178, 78, 26, 14, -20);
  s += pen.circle("cream", 150, 84, 10);
  return s;
}

function drawStocking(pen) {
  let s = pen.path(
    "accent",
    `M ${n(96)} ${n(52)} H ${n(188)} V ${n(176)} Q ${n(196)} ${n(248)} ${n(140)} ${n(258)} Q ${n(72)} ${n(246)} ${n(84)} ${n(186)} L ${n(96)} ${n(52)} Z`,
  );
  s += pen.rect("cream", 88, 36, 108, 36, 6);
  s += pen.circle("spot", 132, 140, 9);
  s += pen.circle("cream", 158, 176, 8);
  return s;
}

function drawBauble(pen, rng, level) {
  let s = pen.path("none", `M ${n(150)} ${n(24)} L ${n(150)} ${n(46)}`, true);
  s += pen.rect("metal", 134, 42, 32, 22, 4);
  s += pen.circle("accent", 150, 168, vary(rng, 96, 4));
  if (level >= 2) s += pen.circle("spot", 150, 168, 48);
  s += pen.path("none", `M ${n(96)} ${n(130)} Q ${n(124)} ${n(108)} ${n(150)} ${n(126)}`, true);
  return s;
}

function drawReindeer(pen) {
  let s = pen.ellipse("fur", 150, 214, 74, 48, 0);
  s += pen.circle("fur", 150, 138, 44);
  s += pen.ellipse("fur", 108, 150, 12, 8, -36);
  s += pen.ellipse("fur", 192, 150, 12, 8, 36);
  s += pen.ellipse("wood", 116, 70, 7, 36, -8);
  s += pen.ellipse("wood", 184, 70, 7, 36, 8);
  s += pen.ellipse("wood", 98, 52, 18, 5, -16);
  s += pen.ellipse("wood", 202, 52, 18, 5, 16);
  s += pen.ellipse("wood", 104, 88, 14, 5, 20);
  s += pen.ellipse("wood", 196, 88, 14, 5, -20);
  s += squishFace(pen, 150, 132, 12);
  s += pen.ellipse("accent", 150, 154, 14, 8, 0);
  return s;
}

function drawWreath(pen, rng, level) {
  let s = pen.circle("leaf", 150, 156, 108);
  s += pen.circle("cream", 150, 156, 68);
  s += pen.ellipse("accent", 116, 286, 34, 16, 22);
  s += pen.ellipse("accent", 184, 286, 34, 16, -22);
  s += pen.circle("accent", 150, 278, 12);
  if (level >= 2) {
    s += pen.circle("spot", 150, 64, 8);
    s += pen.circle("accent", 78, 140, 7);
    s += pen.circle("cream", 222, 148, 7);
  }
  return s;
}

function drawCane(pen) {
  return (
    pen.path(
      "accent",
      `M ${n(168)} ${n(48)} Q ${n(168)} ${n(24)} ${n(140)} ${n(24)} Q ${n(100)} ${n(24)} ${n(100)} ${n(78)} L ${n(100)} ${n(286)} L ${n(142)} ${n(286)} L ${n(142)} ${n(86)} Q ${n(142)} ${n(62)} ${n(158)} ${n(62)} Q ${n(186)} ${n(62)} ${n(186)} ${n(92)} L ${n(186)} ${n(48)} Z`,
    ) +
    pen.path("none", `M ${n(104)} ${n(120)} L ${n(142)} ${n(148)}`, true) +
    pen.path("none", `M ${n(104)} ${n(176)} L ${n(142)} ${n(204)}`, true) +
    pen.path("none", `M ${n(104)} ${n(232)} L ${n(142)} ${n(260)}`, true)
  );
}

function drawDiya(pen) {
  let s = pen.ellipse("wood", 146, 196, 96, 40, 0);
  s += pen.ellipse("cream", 146, 184, 64, 20, 0);
  s += pen.circle("wood", 236, 188, 16);
  s += pen.ellipse("accent", 146, 128, 16, 30, 0);
  s += pen.ellipse("spot", 146, 114, 8, 14, 0);
  return s;
}

function drawLantern(pen) {
  let s = pen.rect("wood", 122, 46, 56, 16, 4);
  s += pen.ellipse("accent", 150, 148, 68, 78, 0);
  s += pen.rect("wood", 120, 214, 60, 16, 4);
  s += pen.path("none", `M ${n(150)} ${n(230)} L ${n(150)} ${n(262)}`, true);
  s += pen.circle("accent", 150, 272, 8);
  s += pen.path("none", `M ${n(108)} ${n(120)} Q ${n(150)} ${n(142)} ${n(192)} ${n(120)}`, true);
  s += pen.path("none", `M ${n(104)} ${n(156)} Q ${n(150)} ${n(178)} ${n(196)} ${n(156)}`, true);
  s += pen.path("none", `M ${n(108)} ${n(196)} Q ${n(150)} ${n(176)} ${n(192)} ${n(196)}`, true);
  return s;
}

function drawFan(pen) {
  let s = "";
  const ribs = 8;
  for (let i = 0; i < ribs; i += 1) {
    const a0 = Math.PI + (i / ribs) * Math.PI;
    const a1 = Math.PI + ((i + 1) / ribs) * Math.PI;
    const r = 118;
    s += pen.poly(i % 2 === 0 ? "accent" : "cream", [
      [150, 228],
      [150 + Math.cos(a0) * r, 228 + Math.sin(a0) * r],
      [150 + Math.cos(a1) * r, 228 + Math.sin(a1) * r],
    ]);
  }
  s += pen.circle("wood", 150, 228, 12);
  return s;
}

function drawDrum(pen) {
  let s = pen.path(
    "wood",
    `M ${n(72)} ${n(78)} L ${n(112)} ${n(150)} L ${n(96)} ${n(236)} L ${n(204)} ${n(236)} L ${n(188)} ${n(150)} L ${n(228)} ${n(78)} Z`,
  );
  s += pen.ellipse("cream", 150, 78, 78, 18, 0);
  s += pen.ellipse("accent", 150, 236, 56, 16, 0);
  s += pen.path("none", `M ${n(108)} ${n(168)} L ${n(192)} ${n(168)}`, true);
  return s;
}

function drawPinata(pen) {
  let s = pen.poly("accent", starPoints(150, 148, 96, 46, 5));
  for (let i = 0; i < 10; i += 1) {
    const angle = (i / 10) * Math.PI * 2 - Math.PI / 2;
    s += pen.ellipse(
      "spot",
      150 + Math.cos(angle) * 86,
      148 + Math.sin(angle) * 86,
      7,
      16,
      (angle * 180) / Math.PI + 90,
    );
  }
  return s;
}

function drawTile(pen) {
  let s = pen.rect("none", 36, 36, 228, 228, 6);
  s += pen.poly("accent", starPoints(150, 150, 96, 38, 8), true);
  s += pen.circle("cream", 150, 150, 26);
  return s;
}

function drawCrane(pen) {
  let s = pen.ellipse("cream", 118, 186, 62, 32, -6);
  s += pen.path(
    "cream",
    `M ${n(160)} ${n(170)} L ${n(188)} ${n(86)} L ${n(206)} ${n(92)} L ${n(176)} ${n(176)} Z`,
  );
  s += pen.circle("cream", 196, 78, 16);
  s += pen.poly("accent", [
    [208, 74],
    [258, 70],
    [208, 88],
  ]);
  s += pen.ellipse("spot", 96, 168, 48, 16, -18);
  s += pen.circle("ink", 200, 74, 3);
  s += pen.path("none", `M ${n(90)} ${n(208)} L ${n(78)} ${n(268)}`, true);
  s += pen.path("none", `M ${n(122)} ${n(212)} L ${n(116)} ${n(272)}`, true);
  return s;
}

function drawScarfFriend(pen) {
  let s = pen.ellipse("accent", 150, 236, 78, 62, 0);
  s += pen.ellipse("accent", 86, 196, 26, 48, 8);
  s += pen.ellipse("accent", 214, 196, 26, 48, -8);
  s += pen.circle("accent", 150, 118, 64);
  s += pen.circle("fur", 150, 124, 40);
  s += squishFace(pen, 150, 126, 12);
  return s;
}

function drawWrapFriend(pen) {
  let s = pen.ellipse("spot", 150, 228, 80, 68, 0);
  s += pen.path(
    "accent",
    `M ${n(96)} ${n(168)} Q ${n(150)} ${n(132)} ${n(214)} ${n(188)} L ${n(196)} ${n(250)} Q ${n(150)} ${n(220)} ${n(108)} ${n(246)} Z`,
  );
  s += pen.circle("fur", 150, 108, 40);
  s += pen.circle("wood", 150, 74, 16);
  s += squishFace(pen, 150, 110, 12);
  return s;
}

function drawBraidsFriend(pen) {
  let s = pen.ellipse("leaf", 150, 228, 76, 62, 0);
  s += pen.circle("fur", 150, 118, 40);
  s += pen.ellipse("wood", 112, 150, 10, 28, 12);
  s += pen.ellipse("wood", 188, 150, 10, 28, -12);
  s += pen.circle("wood", 108, 178, 7);
  s += pen.circle("wood", 192, 178, 7);
  s += squishFace(pen, 150, 118, 12);
  return s;
}

function drawMenorah(pen) {
  const arms = [50, 78, 106, 128, 172, 198, 226, 250];
  let s = pen.rect("wood", 36, 252, 228, 16, 5);
  s += pen.rect("wood", 141, 168, 18, 84, 3);
  s += pen.rect("wood", 42, 228, 216, 12, 4);
  for (const x of arms) {
    s += pen.rect("cream", x, 176, 12, 52, 2);
    s += pen.ellipse("accent", x + 6, 166, 6, 10, 0);
  }
  s += pen.rect("cream", 144, 124, 12, 52, 2);
  s += pen.ellipse("accent", 150, 112, 7, 12, 0);
  return s;
}

function drawDreidel(pen) {
  let s = pen.rect("wood", 140, 28, 20, 40, 4);
  s += pen.poly("accent", [
    [62, 92],
    [238, 92],
    [206, 196],
    [94, 196],
  ]);
  s += pen.poly("wood", [
    [94, 196],
    [206, 196],
    [150, 268],
  ]);
  s += pen.rect("cream", 118, 118, 64, 52, 4);
  return s;
}

function drawSufganiyah(pen) {
  let s = pen.circle("accent", 150, 164, 96);
  s += pen.circle("cream", 150, 164, 26);
  s += pen.ellipse("spot", 150, 164, 16, 10, 0);
  return s;
}

function drawHoneyApple(pen) {
  let s = pen.circle("accent", 104, 156, 64);
  s += pen.path("none", `M ${n(104)} ${n(96)} L ${n(104)} ${n(68)}`, true);
  s += pen.ellipse("leaf", 126, 74, 22, 10, 28);
  s += pen.ellipse("wood", 214, 214, 62, 30, 0);
  s += pen.ellipse("spot", 214, 202, 40, 14, 0);
  return s;
}

function drawShofar(pen) {
  return pen.path(
    "wood",
    `M ${n(46)} ${n(210)} Q ${n(100)} ${n(220)} ${n(146)} ${n(156)} Q ${n(198)} ${n(86)} ${n(252)} ${n(62)} L ${n(266)} ${n(96)} Q ${n(206)} ${n(124)} ${n(160)} ${n(184)} Q ${n(108)} ${n(246)} ${n(46)} ${n(240)} Z`,
  );
}

function drawHamantaschen(pen) {
  let s = pen.poly("accent", [
    [150, 36],
    [268, 260],
    [32, 260],
  ]);
  s += pen.poly("spot", [
    [150, 128],
    [198, 220],
    [102, 220],
  ]);
  return s;
}

function drawChallah(pen) {
  let s = pen.ellipse("wood", 150, 176, 112, 52, 0);
  s += pen.path("none", `M ${n(48)} ${n(158)} Q ${n(150)} ${n(128)} ${n(252)} ${n(158)}`, true);
  s += pen.path("none", `M ${n(48)} ${n(186)} Q ${n(150)} ${n(154)} ${n(252)} ${n(186)}`, true);
  s += pen.path("none", `M ${n(64)} ${n(146)} Q ${n(150)} ${n(206)} ${n(236)} ${n(146)}`, true);
  return s;
}

function drawShabbatCandles(pen) {
  let s = pen.ellipse("metal", 96, 250, 38, 14, 0);
  s += pen.ellipse("metal", 204, 250, 38, 14, 0);
  s += pen.rect("metal", 84, 220, 24, 32, 4);
  s += pen.rect("metal", 192, 220, 24, 32, 4);
  s += pen.rect("cream", 88, 108, 16, 116, 3);
  s += pen.rect("cream", 196, 108, 16, 116, 3);
  s += pen.ellipse("accent", 96, 94, 8, 16, 0);
  s += pen.ellipse("accent", 204, 94, 8, 16, 0);
  return s;
}

function drawMatzah(pen) {
  let s = pen.rect("wood", 36, 64, 228, 188, 10);
  for (let row = 0; row < 4; row += 1) {
    for (let col = 0; col < 5; col += 1) {
      s += pen.circle("spot", 68 + col * 42, 98 + row * 40, 5);
    }
  }
  return s;
}

function drawKinara(pen) {
  const sides = [46, 82, 118, 182, 218, 254];
  let s = pen.rect("wood", 34, 246, 232, 18, 5);
  s += pen.rect("wood", 46, 226, 208, 12, 3);
  for (const x of sides) {
    s += pen.rect("cream", x, 148, 14, 80, 2);
    s += pen.ellipse("accent", x + 7, 136, 6, 12, 0);
  }
  s += pen.rect("ink", 143, 112, 14, 116, 2);
  s += pen.ellipse("accent", 150, 100, 7, 12, 0);
  return s;
}

function drawUnityCup(pen) {
  let s = pen.path(
    "metal",
    `M ${n(86)} ${n(92)} L ${n(112)} ${n(156)} L ${n(128)} ${n(214)} L ${n(172)} ${n(214)} L ${n(188)} ${n(156)} L ${n(214)} ${n(92)} Z`,
  );
  s += pen.ellipse("metal", 150, 92, 66, 18, 0);
  s += pen.rect("wood", 140, 214, 20, 22, 2);
  s += pen.ellipse("wood", 150, 246, 52, 16, 0);
  return s;
}

function drawCorn(pen) {
  let s = pen.ellipse("leaf", 108, 168, 26, 96, -16);
  s += pen.ellipse("leaf", 192, 168, 26, 96, 16);
  s += pen.ellipse("spot", 150, 156, 46, 102, 0);
  for (let row = 0; row < 5; row += 1) {
    s += pen.circle("cream", 136, 92 + row * 32, 6);
    s += pen.circle("cream", 164, 92 + row * 32, 6);
  }
  return s;
}

function drawMkeka(pen) {
  let s = pen.rect("wood", 28, 86, 244, 156, 6);
  for (let i = 0; i < 6; i += 1) {
    s += pen.rect(i % 2 === 0 ? "accent" : "leaf", 42 + i * 36, 100, 24, 128, 0);
  }
  return s;
}

function drawFreedomStar(pen) {
  return pen.poly("accent", starPoints(150, 160, 112, 48, 5));
}

function drawDove(pen) {
  let s = pen.ellipse("cream", 124, 176, 68, 32, -6);
  s += pen.circle("cream", 188, 142, 20);
  s += pen.poly("accent", [
    [204, 138],
    [256, 132],
    [204, 152],
  ]);
  s += pen.ellipse("spot", 96, 158, 52, 16, -18);
  s += pen.ellipse("spot", 146, 198, 36, 12, 14);
  s += pen.circle("ink", 194, 138, 3);
  return s;
}

function drawLatke(pen) {
  let s = pen.ellipse("wood", 150, 214, 102, 28, 0);
  s += pen.ellipse("accent", 150, 184, 94, 26, 0);
  s += pen.ellipse("wood", 150, 156, 86, 24, 0);
  s += pen.ellipse("cream", 150, 138, 24, 12, 0);
  return s;
}

function drawGelt(pen) {
  let s = pen.circle("spot", 112, 188, 58);
  s += pen.circle("accent", 112, 188, 40);
  s += pen.circle("spot", 196, 140, 50);
  s += pen.circle("accent", 196, 140, 34);
  s += pen.poly("cream", starPoints(196, 140, 14, 6, 6));
  return s;
}

function drawOilJar(pen) {
  let s = pen.path(
    "wood",
    `M ${n(118)} ${n(108)} H ${n(182)} L ${n(198)} ${n(156)} Q ${n(214)} ${n(220)} ${n(150)} ${n(252)} Q ${n(86)} ${n(220)} ${n(102)} ${n(156)} Z`,
  );
  s += pen.rect("cream", 122, 78, 56, 32, 6);
  s += pen.ellipse("accent", 150, 70, 8, 10, 0);
  return s;
}

const REGISTRY = {
  animals: [
    { id: "cat", label: "Sitting cat", w: 300, h: 320, draw: drawCat },
    { id: "dog", label: "Floppy-eared dog", w: 300, h: 320, draw: drawDog },
    { id: "bunny", label: "Round bunny", w: 300, h: 320, draw: drawBunny },
    { id: "owl", label: "Owl on a branch", w: 300, h: 320, draw: drawOwl },
    { id: "bear", label: "Round bear", w: 300, h: 320, draw: drawBear },
    { id: "butterfly", label: "Butterfly", w: 300, h: 320, draw: drawButterfly },
  ],
  nature: [
    { id: "tree", label: "Round tree", w: 300, h: 320, draw: drawTree },
    { id: "mountains", label: "Two mountains", w: 300, h: 320, draw: drawMountains },
    { id: "mushroom", label: "Spotted mushroom", w: 300, h: 320, draw: drawMushroom },
    { id: "cactus", label: "Potted-free cactus", w: 300, h: 320, draw: drawCactus },
  ],
  ocean: [
    { id: "fish", label: "Sideways fish", w: 300, h: 320, draw: drawFish },
    { id: "whale", label: "Small whale", w: 300, h: 320, draw: drawWhale },
    { id: "octopus", label: "Eight-arm octopus", w: 300, h: 320, draw: drawOctopus },
    { id: "boat", label: "Sailboat", w: 300, h: 320, draw: drawBoat },
  ],
  space: [
    { id: "rocket", label: "Simple rocket", w: 300, h: 320, draw: drawRocket },
    { id: "planet", label: "Ringed planet", w: 300, h: 320, draw: drawPlanet },
    { id: "astronaut", label: "Generic astronaut", w: 300, h: 320, draw: drawAstronaut },
  ],
  vehicles: [
    { id: "car", label: "Round car", w: 300, h: 320, draw: drawCar },
    { id: "train", label: "Steam train", w: 300, h: 320, draw: drawTrain },
    { id: "balloon", label: "Hot-air balloon", w: 300, h: 320, draw: drawBalloon },
  ],
  garden: [
    { id: "bloom", label: "Garden bloom", w: 300, h: 320, draw: drawBloom },
    { id: "can", label: "Watering can", w: 300, h: 320, draw: drawCan },
    { id: "sunflower", label: "Sunflower", w: 300, h: 320, draw: drawSunflower },
    { id: "bee", label: "Bee on a flower", w: 300, h: 320, draw: drawBee },
  ],
  treats: [
    { id: "cupcake", label: "Cupcake", w: 300, h: 320, draw: drawCupcake },
    { id: "ice", label: "Two-scoop cone", w: 300, h: 320, draw: drawIce },
    { id: "apple", label: "Apple", w: 300, h: 320, draw: drawApple },
    { id: "teapot", label: "Teapot", w: 300, h: 320, draw: drawTeapot },
  ],
  patterns: [
    { id: "mandala", label: "Circle mandala", w: 300, h: 300, draw: drawMandala },
    { id: "rosette", label: "Petal rosette", w: 300, h: 300, draw: drawRosette },
    { id: "medallion", label: "Star medallion", w: 300, h: 300, draw: drawMedallion },
  ],
  squish: [
    { id: "chick", label: "Chubby chick", w: 300, h: 320, draw: drawSquishChick },
    { id: "frog", label: "Chubby frog", w: 300, h: 320, draw: drawSquishFrog },
    { id: "axolotl", label: "Chubby axolotl", w: 300, h: 320, draw: drawSquishAxolotl },
    { id: "cow", label: "Chubby cow", w: 300, h: 320, draw: drawSquishCow },
    { id: "peach", label: "Peach pal", w: 300, h: 320, draw: drawSquishPeach },
    { id: "toast", label: "Toast pal", w: 300, h: 320, draw: drawSquishToast },
    { id: "dumpling", label: "Dumpling pal", w: 300, h: 320, draw: drawSquishDumpling },
    { id: "blobcat", label: "Round cat", w: 300, h: 320, draw: drawSquishCat },
  ],
  christmas: [
    { id: "tree", label: "Christmas tree", w: 300, h: 320, draw: drawXmasTree },
    { id: "snowman", label: "Snowman", w: 300, h: 320, draw: drawSnowman },
    { id: "gift", label: "Gift", w: 300, h: 320, draw: drawGift },
    { id: "stocking", label: "Stocking", w: 300, h: 320, draw: drawStocking },
    { id: "bauble", label: "Round ornament", w: 300, h: 320, draw: drawBauble },
    { id: "reindeer", label: "Reindeer", w: 300, h: 320, draw: drawReindeer },
    { id: "wreath", label: "Wreath", w: 300, h: 320, draw: drawWreath },
    { id: "cane", label: "Candy cane", w: 300, h: 320, draw: drawCane },
  ],
  world: [
    { id: "diya", label: "Oil lamp", w: 300, h: 320, draw: drawDiya },
    { id: "lantern", label: "Round lantern", w: 300, h: 320, draw: drawLantern },
    { id: "fan", label: "Folding fan", w: 300, h: 320, draw: drawFan },
    { id: "drum", label: "Goblet drum", w: 300, h: 320, draw: drawDrum },
    { id: "pinata", label: "Star piñata", w: 300, h: 320, draw: drawPinata },
    { id: "tile", label: "Star tile", w: 300, h: 320, draw: drawTile },
    { id: "crane", label: "Crane", w: 300, h: 320, draw: drawCrane },
    { id: "scarf", label: "Friend in a headscarf", w: 300, h: 320, draw: drawScarfFriend },
    { id: "wrap", label: "Friend in a wrap", w: 300, h: 320, draw: drawWrapFriend },
    { id: "braids", label: "Friend with braids", w: 300, h: 320, draw: drawBraidsFriend },
    { id: "menorah", label: "Menorah", w: 300, h: 320, draw: drawMenorah },
  ],
  jewish: [
    { id: "menorah", label: "Menorah", w: 300, h: 320, draw: drawMenorah },
    { id: "dreidel", label: "Dreidel", w: 300, h: 320, draw: drawDreidel },
    { id: "sufganiyah", label: "Sufganiyah", w: 300, h: 320, draw: drawSufganiyah },
    { id: "honey", label: "Apples and honey", w: 300, h: 320, draw: drawHoneyApple },
    { id: "shofar", label: "Shofar", w: 300, h: 320, draw: drawShofar },
    { id: "hamantasch", label: "Hamantaschen", w: 300, h: 320, draw: drawHamantaschen },
    { id: "challah", label: "Challah", w: 300, h: 320, draw: drawChallah },
    { id: "candles", label: "Shabbat candles", w: 300, h: 320, draw: drawShabbatCandles },
    { id: "matzah", label: "Matzah", w: 300, h: 320, draw: drawMatzah },
  ],
  hanukkah: [
    { id: "menorah", label: "Menorah", w: 300, h: 320, draw: drawMenorah },
    { id: "dreidel", label: "Dreidel", w: 300, h: 320, draw: drawDreidel },
    { id: "sufganiyah", label: "Sufganiyah", w: 300, h: 320, draw: drawSufganiyah },
    { id: "latke", label: "Latke", w: 300, h: 320, draw: drawLatke },
    { id: "gelt", label: "Gelt", w: 300, h: 320, draw: drawGelt },
    { id: "oil", label: "Oil jar", w: 300, h: 320, draw: drawOilJar },
  ],
  heritage: [
    { id: "kinara", label: "Kinara", w: 300, h: 320, draw: drawKinara },
    { id: "cup", label: "Unity cup", w: 300, h: 320, draw: drawUnityCup },
    { id: "corn", label: "Ear of corn", w: 300, h: 320, draw: drawCorn },
    { id: "mkeka", label: "Woven mat", w: 300, h: 320, draw: drawMkeka },
    { id: "zawadi", label: "Gift", w: 300, h: 320, draw: drawGift },
    { id: "star", label: "Freedom star", w: 300, h: 320, draw: drawFreedomStar },
    { id: "dove", label: "Peace dove", w: 300, h: 320, draw: drawDove },
  ],
};

export function motifCatalog() {
  return REGISTRY;
}

export function drawMotif(pen, rng, theme, level, audience) {
  const list = REGISTRY[theme] || REGISTRY.animals;
  const motif = list[Math.floor(rng() * list.length)];
  const markup = motif.draw(pen, rng, level, audience);
  return { label: motif.label, markup, w: motif.w, h: motif.h };
}

export function drawOrnament(pen, rng, level) {
  return drawMandala(pen, rng, Math.max(2, level));
}
