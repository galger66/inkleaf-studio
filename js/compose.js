/**
 * Page assembly and print geometry.
 *
 * Coordinate system: 100 user units = 1 inch of TRIM.
 * Artwork is placed inside a safe inset (`marginIn`). That inset is a starting
 * point you choose here. It is not KDP's gutter table. KDP's minimum inside
 * margin grows with page count and can be larger than 0.5 in.
 *
 * Bleed is not drawn into the SVG. The exporter, if asked, centers this trim
 * sheet on a larger PDF page. See export.js.
 */

import { trimById } from "./catalog.js";
import { n, xmlEscape } from "./format.js";
import { drawMotif, drawOrnament } from "./motifs.js";
import { mulberry32, mixSeed } from "./rng.js";
import { createPen, detailLevel, strokeWidth } from "./pen.js";

const SERIF = "Liberation Serif, Georgia, Times New Roman, serif";
const SANS = "Liberation Sans, Segoe UI, Helvetica, Arial, sans-serif";

export function pageUnits(settings) {
  const trim = trimById(settings.trim);
  return {
    trim,
    w: trim.w * 100,
    h: trim.h * 100,
    m: Number(settings.marginIn) * 100,
  };
}

function svgDocument(w, h, title, body) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n(w)} ${n(h)}" width="${n(w)}" height="${n(h)}" role="img">
<title>${xmlEscape(title)}</title>
<rect width="100%" height="100%" fill="#ffffff"/>
${body}
</svg>`;
}

function place(markup, box, bw, bh) {
  const scale = Math.min(box.w / bw, box.h / bh);
  const x = box.x + (box.w - bw * scale) / 2;
  const y = box.y + (box.h - bh * scale) / 2;
  return { scale, markup: `<g transform="translate(${n(x)} ${n(y)}) scale(${n(scale)})">${markup}</g>` };
}

function hill(pen, x, y, w, pageH) {
  const d = `M ${n(x)} ${n(y + 20)} Q ${n(x + w * 0.28)} ${n(y - 36)} ${n(x + w * 0.52)} ${n(y + 8)} Q ${n(x + w * 0.78)} ${n(y + 34)} ${n(x + w)} ${n(y - 8)} L ${n(x + w)} ${n(pageH)} L ${n(x)} ${n(pageH)} Z`;
  return pen.path("ground", d, false);
}

function sun(pen, x, y, r, level) {
  let s = "";
  if (level >= 2) {
    for (let i = 0; i < 10; i += 1) {
      const angle = (i / 10) * Math.PI * 2;
      s += pen.path(
        "none",
        `M ${n(x + Math.cos(angle) * (r + 6))} ${n(y + Math.sin(angle) * (r + 6))} L ${n(x + Math.cos(angle) * (r + 18))} ${n(y + Math.sin(angle) * (r + 18))}`,
        true,
      );
    }
  }
  s += pen.circle("accent", x, y, r);
  return s;
}

function stars(pen, rng, box, count) {
  let s = "";
  for (let i = 0; i < count; i += 1) {
    const x = box.x + rng() * box.w;
    const y = box.y + rng() * box.h * 0.72;
    const r = 3 + rng() * 5;
    const pts = [];
    for (let k = 0; k < 8; k += 1) {
      const radius = k % 2 === 0 ? r : r * 0.42;
      const angle = -Math.PI / 2 + (k * Math.PI) / 4;
      pts.push([x + Math.cos(angle) * radius, y + Math.sin(angle) * radius]);
    }
    s += pen.poly("accent", pts, true);
  }
  return s;
}

function frame(pen, x, y, w, h, level) {
  let s = pen.rect("none", x, y, w, h, 0);
  if (level >= 4) s += pen.rect("none", x + 10, y + 10, w - 20, h - 20, 0);
  return s;
}

function pageNumber(w, h, m, number) {
  if (!number) return "";
  const y = h - Math.max(14, m * 0.42);
  return `<text x="${n(w / 2)}" y="${n(y)}" text-anchor="middle" font-family="${SANS}" font-size="15" fill="#1a1814" stroke="none">${number}</text>`;
}

function backdrop(pen, rng, theme, level, look, w, h, m) {
  if (theme === "patterns" || theme === "squish" || theme === "christmas" || theme === "world" || theme === "jewish" || theme === "heritage" || theme === "hanukkah") return "";
  let s = "";
  if (look === "flat") s += pen.rect(theme === "space" ? "sky" : "cream", 0, 0, w, h, 0);
  if (theme === "space") {
    s += stars(pen, rng, { x: m, y: m, w: w - m * 2, h: h - m * 2 }, 6 + level * 3);
    return s;
  }
  if (theme === "ocean") {
    const y = h - m - 10;
    s += pen.path("none", `M ${n(m)} ${n(y)} Q ${n(w * 0.35)} ${n(y - 18)} ${n(w * 0.5)} ${n(y)} T ${n(w - m)} ${n(y)}`, true);
    if (level >= 3) {
      s += pen.path("none", `M ${n(m)} ${n(y + 16)} Q ${n(w * 0.4)} ${n(y + 2)} ${n(w * 0.62)} ${n(y + 16)} T ${n(w - m)} ${n(y + 12)}`, true);
    }
    return s;
  }
  const sunLeft = rng() > 0.5;
  s += sun(pen, sunLeft ? m + 56 : w - m - 56, m + 52, 26, level);
  if (level >= 2) {
    s += pen.circle("cream", w * 0.38, m + 36, 16);
    s += pen.circle("cream", w * 0.38 + 20, m + 40, 12);
    s += pen.circle("cream", w * 0.62, m + 48, 14);
    s += pen.circle("cream", w * 0.62 + 16, m + 52, 10);
  }
  const groundY = h - m - (h - m * 2) * 0.14;
  s += hill(pen, 0, groundY, w, h);
  return s;
}

export function renderColoring(settings, page) {
  const { w, h, m } = pageUnits(settings);
  const level = detailLevel(settings.difficulty, settings.style);
  const sw = strokeWidth(settings.difficulty, settings.style);
  const hollow = settings.style === "double" && settings.look !== "flat";
  const kit = createPen(settings.look, settings.audience, hollow);
  const scenePen = kit.sw(sw);
  // Backdrop and subject use different salts so each can be redrawn alone.
  const sceneRng = mulberry32(mixSeed(page.seed, 0x51));
  let body = backdrop(scenePen, sceneRng, page.theme, level, settings.look, w, h, m);

  const contentW = w - m * 2;
  const contentH = h - m * 2;
  const fit = page.theme === "patterns" || page.theme === "squish" || page.theme === "christmas" || page.theme === "world" || page.theme === "jewish" || page.theme === "heritage" || page.theme === "hanukkah"
    ? { x: m + contentW * 0.03, y: m + contentH * 0.03, w: contentW * 0.94, h: contentH * 0.94 }
    : { x: m + contentW * 0.05, y: m + contentH * 0.02, w: contentW * 0.9, h: contentH * 0.9 };
  const guessW = 300;
  const guessH = page.theme === "patterns" ? 300 : 320;
  const guess = Math.min(fit.w / guessW, fit.h / guessH);
  // Divide by scale so a stroked shape keeps the same print thickness after it is scaled up.
  const motif = drawMotif(
    kit.sw(sw / Math.max(guess, 0.15)),
    mulberry32(mixSeed(page.seed, 0x93)),
    page.theme,
    level,
    settings.audience,
  );
  body += place(motif.markup, fit, motif.w, motif.h).markup;

  const showFrame = page.theme === "patterns" || level >= 3 || settings.audience === "adults";
  if (showFrame && !hollow) {
    body += frame(scenePen, m * 0.55, m * 0.55, w - m * 1.1, h - m * 1.1, level);
  }
  if (hollow) {
    const gap = sw * 1.15;
    body = `<g>${shift(body, -gap / 2, 0)}${shift(body, gap / 2, 0)}</g>`;
  }
  if (settings.showNumbers && page.pageNumber) body += pageNumber(w, h, m, page.pageNumber);
  return { label: motif.label, svg: svgDocument(w, h, motif.label, body) };
}

function shift(markup, x, y) {
  return `<g transform="translate(${n(x)} ${n(y)})">${markup}</g>`;
}

function wrapLines(text, maxChars) {
  const words = String(text || "").trim().split(/\s+/).filter(Boolean);
  if (!words.length) return ["Untitled coloring book"];
  const lines = [];
  let current = "";
  for (const word of words) {
    const next = current ? `${current} ${word}` : word;
    if (next.length > maxChars && current) {
      lines.push(current);
      current = word;
    } else {
      current = next;
    }
  }
  if (current) lines.push(current);
  return lines.slice(0, 5);
}

function textBlock(lines, x, y, size, anchor, family, fill) {
  return lines
    .map((line, index) => {
      const yy = y + index * size * 1.18;
      return `<text x="${n(x)}" y="${n(yy)}" text-anchor="${anchor}" font-family="${family}" font-size="${n(size)}" fill="${fill}" stroke="none">${xmlEscape(line)}</text>`;
    })
    .join("");
}

export function renderTitle(settings, pageNumberValue) {
  const { w, h, m } = pageUnits(settings);
  const level = detailLevel(settings.difficulty, settings.style);
  const sw = strokeWidth(settings.difficulty, "classic");
  const kit = createPen("line", settings.audience, false);
  const pen = kit.sw(sw);
  const rng = mulberry32(0x51e1a << 0);
  const box = Math.min(w, h) * 0.34;
  const placed = place(drawOrnament(kit.sw(sw / (box / 300)), rng, Math.min(3, level)), {
    x: (w - box) / 2,
    y: h * 0.62,
    w: box,
    h: box,
  }, 300, 300);

  const titleSize = Math.min(54, w / 12);
  const lines = wrapLines(settings.title, Math.max(12, Math.floor((w - m * 2) / (titleSize * 0.52))));
  let body = textBlock(lines, w / 2, h * 0.28, titleSize, "middle", SERIF, "#1a1814");
  const after = h * 0.28 + lines.length * titleSize * 1.18;
  if (settings.subtitle) {
    body += textBlock(wrapLines(settings.subtitle, 36), w / 2, after + 16, 20, "middle", SANS, "#1a1814");
  }
  body += textBlock(
    wrapLines(settings.author || "Your Name", 32),
    w / 2,
    after + (settings.subtitle ? 58 : 36),
    18,
    "middle",
    SANS,
    "#1a1814",
  );
  body += pen.path("none", `M ${n(w * 0.32)} ${n(after + (settings.subtitle ? 92 : 70))} H ${n(w * 0.68)}`, true);
  body += placed.markup;
  if (settings.showNumbers && pageNumberValue) body += pageNumber(w, h, m, pageNumberValue);
  return { label: "Title page", svg: svgDocument(w, h, "Title page", body) };
}

export function renderBelongs(settings, pageNumberValue) {
  const { w, h, m } = pageUnits(settings);
  const sw = strokeWidth(settings.difficulty, "classic");
  const kit = createPen(settings.look === "flat" ? "flat" : "line", settings.audience, false);
  const pen = kit.sw(sw);
  const box = Math.min(w * 0.42, 280);
  const ornament = place(
    drawOrnament(kit.sw(sw / (box / 300)), mulberry32(0xbe110), 2),
    { x: (w - box) / 2, y: h * 0.58, w: box, h: box },
    300,
    300,
  );
  let body = textBlock(["This book belongs to"], w / 2, h * 0.28, Math.min(36, w / 16), "middle", SERIF, "#1a1814");
  const lineY = h * 0.4;
  body += pen.path("none", `M ${n(m + 20)} ${n(lineY)} H ${n(w - m - 20)}`, true);
  body += `<text x="${n(w / 2)}" y="${n(lineY + 36)}" text-anchor="middle" font-family="${SANS}" font-size="16" fill="#1a1814" stroke="none">Write a name on the line after you print.</text>`;
  body += ornament.markup;
  if (settings.showNumbers && pageNumberValue) body += pageNumber(w, h, m, pageNumberValue);
  return { label: "Belongs-to page", svg: svgDocument(w, h, "This book belongs to", body) };
}

export function renderCover(settings, samplePage) {
  const { w, h } = pageUnits(settings);
  const sw = strokeWidth(settings.difficulty, "classic");
  const kit = createPen("line", settings.audience, false);
  const level = detailLevel(settings.difficulty, settings.style);
  const artBox = Math.min(w, h) * 0.42;
  const theme = samplePage?.theme || "patterns";
  const guess = Math.min(artBox / 300, artBox / (theme === "patterns" ? 300 : 320));
  const motif = samplePage
    ? drawMotif(
        kit.sw(sw / Math.max(guess, 0.15)),
        mulberry32(mixSeed(samplePage.seed, 0x93)),
        samplePage.theme,
        Math.min(level, 3),
        settings.audience,
      )
    : {
        markup: drawOrnament(kit.sw(sw / Math.max(guess, 0.15)), mulberry32(0x0a11), 3),
        w: 300,
        h: 300,
        label: "Ornament",
      };
  const placed = place(motif.markup, {
    x: (w - artBox) / 2,
    y: h * 0.46,
    w: artBox,
    h: artBox,
  }, motif.w, motif.h);

  const titleSize = Math.min(48, w / 11);
  const lines = wrapLines(settings.title, Math.max(10, Math.floor((w - 80) / (titleSize * 0.5))));
  let body = `<rect width="100%" height="100%" fill="#3e5160"/>`;
  body += `<rect x="22" y="22" width="${n(w - 44)}" height="${n(h - 44)}" fill="none" stroke="#f3efe8" stroke-width="3"/>`;
  body += textBlock(["COLORING BOOK"], w / 2, h * 0.12, 16, "middle", SANS, "#f3efe8");
  body += textBlock(lines, w / 2, h * 0.2, titleSize, "middle", SERIF, "#f3efe8");
  const authorY = h * 0.2 + lines.length * titleSize * 1.15 + 10;
  body += textBlock([settings.author || "Your Name"], w / 2, authorY, 16, "middle", SANS, "#f3efe8");
  body += `<rect x="${n((w - artBox) / 2 - 8)}" y="${n(h * 0.46 - 8)}" width="${n(artBox + 16)}" height="${n(artBox + 16)}" rx="12" fill="#fffdf8"/>`;
  body += placed.markup;
  return {
    label: "Front cover concept",
    svg: `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n(w)} ${n(h)}" width="${n(w)}" height="${n(h)}" role="img">
<title>Front cover concept, not a KDP wrap</title>
${body}
</svg>`,
  };
}

export function interiorSpecs(settings) {
  const specs = [];
  if (settings.includeTitle) specs.push({ kind: "title" });
  if (settings.includeBelongs) specs.push({ kind: "belongs" });
  for (const item of settings.items) {
    specs.push({ kind: "coloring", seed: item.seed, theme: item.theme, id: item.id });
  }
  return specs.map((spec, index) => ({ ...spec, pageNumber: index + 1, pageCount: specs.length }));
}

export function renderSpec(settings, spec) {
  if (spec.kind === "title") return renderTitle(settings, spec.pageNumber);
  if (spec.kind === "belongs") return renderBelongs(settings, spec.pageNumber);
  return renderColoring(settings, spec);
}
