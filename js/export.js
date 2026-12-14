/**
 * Downloads: SVG, PNG, stored ZIP, and a raster interior PDF.
 *
 * Print layout (do not "tidy" these numbers without re-reading this comment):
 * - SVG pages are the TRIM size. 100 SVG units = 1 inch. See compose.js.
 * - If `bleed` is on, the PDF media box is the trim plus BLEED_IN (0.125 in)
 *   on every edge. The trim artwork is centered. The extra ring is blank white.
 *   0.125 in is the bleed amount KDP has commonly documented. Confirm the
 *   current value before you upload. This file does not draw crop marks.
 * - Rasterization is 300 pixels per inch, the figure KDP commonly recommends
 *   for interior images. Confirm their current rule for your book.
 * - The PDF stores each page as a flattened RGB image (FlateDecode, or JPEG
 *   if the browser cannot deflate). It is NOT PDF/X. Fonts are not embedded
 *   because the text has already been painted into the picture.
 * - A KDP wrap cover is NOT produced here. Cover export is a front-cover
 *   concept image at the trim aspect only.
 */

import { renderCover, renderSpec } from "./compose.js";
import { trimById } from "./catalog.js";
import { slugify } from "./format.js";

const DPI = 300;
const BLEED_IN = 0.125;

export function saveBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2500);
}

export function svgForRaster(svg, pxW, pxH) {
  return svg.replace(/width="[^"]*"\s+height="[^"]*"/, `width="${pxW}" height="${pxH}"`);
}

function loadSvg(svg, pxW, pxH) {
  return new Promise((resolve, reject) => {
    const blob = new Blob([svgForRaster(svg, pxW, pxH)], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const image = new Image();
    image.onload = () => {
      URL.revokeObjectURL(url);
      resolve(image);
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("The browser could not draw this page. Try downloading SVG instead."));
    };
    image.src = url;
  });
}

async function rasterCanvas(svg, pxW, pxH, offsetX, offsetY, destW, destH) {
  const image = await loadSvg(svg, destW, destH);
  const canvas = document.createElement("canvas");
  canvas.width = pxW;
  canvas.height = pxH;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, pxW, pxH);
  ctx.drawImage(image, offsetX, offsetY, destW, destH);
  return canvas;
}

function pixelBox(settings) {
  const trim = trimById(settings.trim);
  const bleed = settings.bleed ? BLEED_IN : 0;
  const pageW = trim.w + bleed * 2;
  const pageH = trim.h + bleed * 2;
  return {
    pxW: Math.round(pageW * DPI),
    pxH: Math.round(pageH * DPI),
    destW: Math.round(trim.w * DPI),
    destH: Math.round(trim.h * DPI),
    ox: Math.round(bleed * DPI),
    oy: Math.round(bleed * DPI),
    ptW: pageW * 72,
    ptH: pageH * 72,
  };
}

export async function pagePngBlob(svg, settings) {
  const box = pixelBox({ ...settings, bleed: false });
  const canvas = await rasterCanvas(svg, box.destW, box.destH, 0, 0, box.destW, box.destH);
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
  if (!blob) throw new Error("Could not build a PNG in this browser.");
  return blob;
}

async function deflateBytes(rgb) {
  if (typeof CompressionStream !== "function") return null;
  const stream = new Blob([rgb]).stream().pipeThrough(new CompressionStream("deflate"));
  const buffer = await new Response(stream).arrayBuffer();
  return new Uint8Array(buffer);
}

async function canvasToImage(canvas) {
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  const { width, height } = canvas;
  try {
    const raw = ctx.getImageData(0, 0, width, height);
    const rgb = new Uint8Array(width * height * 3);
    for (let i = 0, j = 0; i < raw.data.length; i += 4) {
      rgb[j++] = raw.data[i];
      rgb[j++] = raw.data[i + 1];
      rgb[j++] = raw.data[i + 2];
    }
    const deflated = await deflateBytes(rgb);
    if (deflated) {
      return { data: deflated, filter: "FlateDecode", w: width, h: height };
    }
  } catch {
    // Fall through to JPEG. Some browsers refuse huge ImageData reads.
  }
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.92));
  if (!blob) throw new Error("Could not encode a page for the PDF.");
  return {
    data: new Uint8Array(await blob.arrayBuffer()),
    filter: "DCTDecode",
    w: width,
    h: height,
  };
}

function concat(parts) {
  let length = 0;
  for (const part of parts) length += part.length;
  const out = new Uint8Array(length);
  let offset = 0;
  for (const part of parts) {
    out.set(part, offset);
    offset += part.length;
  }
  return out;
}

const text = (value) => new TextEncoder().encode(value);

/**
 * One RGB image per page. Image samples are top-row-first, matching canvas.
 * The cm matrix maps that image onto the full media box. If a viewer shows
 * pages upside down, flip the vertical scale here — do not change the raster.
 */
function buildPdf(images) {
  const chunks = [];
  let offset = 0;
  const offsets = [0];

  function push(bytes) {
    chunks.push(bytes);
    offset += bytes.length;
  }
  function pushStr(value) {
    push(text(value));
  }

  pushStr("%PDF-1.4\n%\xFF\xFF\xFF\xFF\n");

  const kids = images.map((_, index) => `${3 + index * 3} 0 R`).join(" ");
  const catalog = "1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n";
  const pages = `2 0 obj\n<< /Type /Pages /Kids [${kids}] /Count ${images.length} >>\nendobj\n`;

  const bodyObjects = [catalog, pages];
  images.forEach((image, index) => {
    const pageId = 3 + index * 3;
    const contentId = pageId + 1;
    const imageId = pageId + 2;
    const content = `q\n${image.ptW.toFixed(2)} 0 0 ${image.ptH.toFixed(2)} 0 0 cm\n/Im0 Do\nQ\n`;
    bodyObjects.push(
      `${pageId} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${image.ptW.toFixed(2)} ${image.ptH.toFixed(2)}] /Contents ${contentId} 0 R /Resources << /XObject << /Im0 ${imageId} 0 R >> >> >>\nendobj\n`,
    );
    bodyObjects.push(
      `${contentId} 0 obj\n<< /Length ${content.length} >>\nstream\n${content}endstream\nendobj\n`,
    );
    bodyObjects.push({
      header: `${imageId} 0 obj\n<< /Type /XObject /Subtype /Image /Width ${image.w} /Height ${image.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /${image.filter} /Length ${image.data.length} >>\nstream\n`,
      data: image.data,
      footer: "\nendstream\nendobj\n",
    });
  });

  // Object 0 plus one offset per body object. Numbering is 1-based in the file
  // and matches the order of bodyObjects.
  const xrefOffsets = [0];
  for (const obj of bodyObjects) {
    xrefOffsets.push(offset);
    if (typeof obj === "string") pushStr(obj);
    else {
      pushStr(obj.header);
      push(obj.data);
      pushStr(obj.footer);
    }
  }

  const xrefAt = offset;
  const size = xrefOffsets.length;
  let xref = `xref\n0 ${size}\n`;
  xref += "0000000000 65535 f \n";
  for (let i = 1; i < xrefOffsets.length; i += 1) {
    xref += `${String(xrefOffsets[i]).padStart(10, "0")} 00000 n \n`;
  }
  xref += `trailer\n<< /Size ${size} /Root 1 0 R >>\nstartxref\n${xrefAt}\n%%EOF`;
  pushStr(xref);
  return new Blob([concat(chunks)], { type: "application/pdf" });
}

export async function interiorPdfBlob(settings, onProgress) {
  const specs = settings.specs;
  if (!specs.length) throw new Error("There are no pages to export.");
  const box = pixelBox(settings);
  const images = [];
  for (let i = 0; i < specs.length; i += 1) {
    if (onProgress) onProgress(i + 1, specs.length);
    const rendered = renderSpec(settings, specs[i]);
    const canvas = await rasterCanvas(rendered.svg, box.pxW, box.pxH, box.ox, box.oy, box.destW, box.destH);
    const image = await canvasToImage(canvas);
    images.push({ ...image, ptW: box.ptW, ptH: box.ptH });
    await new Promise((resolve) => setTimeout(resolve, 0));
  }
  return buildPdf(images);
}

function crc32(bytes) {
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i += 1) {
    c ^= bytes[i];
    for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  }
  return (c ^ 0xffffffff) >>> 0;
}

function u16(value) {
  const bytes = new Uint8Array(2);
  new DataView(bytes.buffer).setUint16(0, value, true);
  return bytes;
}
function u32(value) {
  const bytes = new Uint8Array(4);
  new DataView(bytes.buffer).setUint32(0, value >>> 0, true);
  return bytes;
}

/** ZIP method 0 (store). Fine for SVG text, and it needs no compression library. */
export function zipStored(files) {
  const encoder = new TextEncoder();
  const locals = [];
  const centrals = [];
  let offset = 0;
  for (const file of files) {
    const name = encoder.encode(file.name);
    const data = typeof file.data === "string" ? encoder.encode(file.data) : file.data;
    const crc = crc32(data);
    const local = concat([
      u32(0x04034b50),
      u16(20),
      u16(0),
      u16(0),
      u16(0),
      u16(0),
      u32(crc),
      u32(data.length),
      u32(data.length),
      u16(name.length),
      u16(0),
      name,
      data,
    ]);
    const central = concat([
      u32(0x02014b50),
      u16(20),
      u16(20),
      u16(0),
      u16(0),
      u16(0),
      u16(0),
      u32(crc),
      u32(data.length),
      u32(data.length),
      u16(name.length),
      u16(0),
      u16(0),
      u16(0),
      u16(0),
      u32(0),
      u32(offset),
      name,
    ]);
    locals.push(local);
    centrals.push(central);
    offset += local.length;
  }
  const centralStart = offset;
  const centralBlob = concat(centrals);
  const eocd = concat([
    u32(0x06054b50),
    u16(0),
    u16(0),
    u16(files.length),
    u16(files.length),
    u32(centralBlob.length),
    u32(centralStart),
    u16(0),
  ]);
  return new Blob([concat(locals), centralBlob, eocd], { type: "application/zip" });
}

export function coverSvg(settings) {
  const sample = settings.items[0] || null;
  return renderCover(settings, sample);
}

export async function coverPngBlob(settings) {
  const cover = coverSvg(settings);
  const box = pixelBox({ ...settings, bleed: false });
  const canvas = await rasterCanvas(cover.svg, box.destW, box.destH, 0, 0, box.destW, box.destH);
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
  if (!blob) throw new Error("Could not build the cover image.");
  return blob;
}

export function bookSlug(settings) {
  return slugify(settings.title);
}
