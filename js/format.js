/** Small shared formatters. No DOM. */

const ESCAPE = {
  "&": "&" + "amp;",
  "<": "&" + "lt;",
  ">": "&" + "gt;",
  '"': "&" + "quot;",
  "'": "&" + "apos;",
};

export function n(v) {
  if (!Number.isFinite(v)) return "0";
  return (Math.round(v * 10) / 10).toFixed(1);
}

export function xmlEscape(value) {
  return String(value ?? "").replace(/[&<>"']/g, (ch) => ESCAPE[ch]);
}

export function slugify(value) {
  const slug = String(value ?? "")
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return slug || "coloring-book";
}
