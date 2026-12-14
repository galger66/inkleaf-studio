/**
 * Inkleaf Studio UI. All generation stays in the browser.
 * Project files are JSON in localStorage and in downloads — there is no account.
 */

import { DIFFICULTIES, EXAMPLES, MARGINS, PAGE_MAX, PAGE_MIN, STYLES, THEMES, TRIMS } from "./catalog.js";
import { interiorSpecs, renderSpec } from "./compose.js";
import {
  bookSlug,
  coverPngBlob,
  coverSvg,
  interiorPdfBlob,
  pagePngBlob,
  saveBlob,
  zipStored,
} from "./export.js";

const KEY = "inkleaf-project-v1";

const state = loadState();

const app = document.querySelector("#app");
app.innerHTML = shell();
const ui = mapUi(app);
bind();
if (!state.items.length) state.items = makeItems(state.pageCount, state.theme);
paint();

function defaults() {
  return {
    title: "Soft Pals Coloring Book",
    subtitle: "Chubby animals and snacks",
    author: "Your Name",
    audience: "children",
    theme: "squish",
    difficulty: "easy",
    style: "bold",
    trim: "letter",
    pageCount: 12,
    marginIn: "0.5",
    bleed: false,
    includeTitle: true,
    includeBelongs: true,
    showNumbers: true,
    look: "line",
    items: [],
    selected: 0,
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return defaults();
    return sanitize(JSON.parse(raw));
  } catch {
    return defaults();
  }
}

function sanitize(data) {
  const base = defaults();
  if (!data || typeof data !== "object") return base;
  const next = { ...base, ...data };
  next.audience = next.audience === "adults" ? "adults" : "children";
  next.theme = THEMES.some((item) => item.id === next.theme) ? next.theme : base.theme;
  next.difficulty = DIFFICULTIES.some((item) => item.id === next.difficulty) ? next.difficulty : base.difficulty;
  next.style = STYLES.some((item) => item.id === next.style) ? next.style : base.style;
  next.trim = TRIMS.some((item) => item.id === next.trim) ? next.trim : base.trim;
  next.look = next.look === "flat" ? "flat" : "line";
  next.marginIn = MARGINS.some((item) => item.id === String(next.marginIn)) ? String(next.marginIn) : "0.5";
  next.pageCount = clampCount(next.pageCount);
  next.items = Array.isArray(next.items)
    ? next.items
        .filter((item) => item && Number.isFinite(item.seed) && THEMES.some((theme) => theme.id === item.theme))
        .slice(0, PAGE_MAX)
        .map((item) => ({
          id: String(item.id || `p${item.seed.toString(36)}`),
          seed: item.seed >>> 0,
          theme: item.theme,
        }))
    : [];
  next.selected = Number.isFinite(next.selected) ? next.selected : 0;
  next.includeTitle = Boolean(next.includeTitle);
  next.includeBelongs = Boolean(next.includeBelongs);
  next.showNumbers = Boolean(next.showNumbers);
  next.bleed = Boolean(next.bleed);
  next.title = String(next.title || base.title).slice(0, 80);
  next.subtitle = String(next.subtitle || "").slice(0, 100);
  next.author = String(next.author || base.author).slice(0, 60);
  return next;
}

function persist() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    setStatus("This browser would not store the project. Download a project file to keep it.", "error");
  }
}

function clampCount(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) return 8;
  return Math.max(PAGE_MIN, Math.min(PAGE_MAX, Math.round(number)));
}

function newSeed() {
  const buf = new Uint32Array(1);
  crypto.getRandomValues(buf);
  return buf[0];
}

function makeItems(count, theme) {
  const items = [];
  for (let i = 0; i < count; i += 1) {
    const seed = newSeed();
    items.push({ id: `p${seed.toString(36)}`, seed, theme });
  }
  return items;
}

function settings() {
  return {
    title: state.title.trim() || "Untitled coloring book",
    subtitle: state.subtitle.trim(),
    author: state.author.trim() || "Your Name",
    audience: state.audience,
    theme: state.theme,
    difficulty: state.difficulty,
    style: state.style,
    trim: state.trim,
    marginIn: Number(state.marginIn),
    bleed: state.bleed,
    includeTitle: state.includeTitle,
    includeBelongs: state.includeBelongs,
    showNumbers: state.showNumbers,
    look: state.look,
    items: state.items,
  };
}

function specs() {
  return interiorSpecs(settings());
}

function shell() {
  return `
    <header class="wrap site-header">
      <div>
        <p class="eyebrow">Print studio</p>
        <h1>Inkleaf</h1>
      </div>
      <nav class="header-links" aria-label="Page">
        <a href="#studio">Studio</a>
        <a href="#guide">KDP notes</a>
      </nav>
    </header>
    <main class="wrap" id="studio">
      <p class="banner">These drawings are original procedural cartoons and patterns made in your browser. They are not AI images, and they are not famous characters. You still need to review every page for originality, rights, and print quality before you sell it.</p>
      <div class="layout">
        <form class="panel" id="book-form">
          <h2>Book setup</h2>
          <ol class="steps">
            <li>Choose the reader, theme, and trim.</li>
            <li>Build the pages, then redraw or reorder any of them.</li>
            <li>Download the interior PDF and a front-cover concept.</li>
            <li>Check both files against the current KDP rules before upload.</li>
          </ol>
          <div class="field">
            <span>Holiday and friends books</span>
            <div class="book-list">
              ${["christmas", "world-friends", "jewish-holidays", "heritage-holidays"]
                .map((id) => EXAMPLES.find((item) => item.id === id))
                .filter(Boolean)
                .map((ex) => `<button class="secondary" type="button" data-example="${ex.id}">${ex.label}</button>`)
                .join("")}
            </div>
          </div>
          <label class="field"><span>Example</span>
            <select id="example" name="example">
              <option value="">Choose a starting point</option>
              ${EXAMPLES.map((ex) => `<option value="${ex.id}">${ex.label}</option>`).join("")}
            </select>
          </label>
          <div class="row">
            <button class="secondary grow" type="button" id="apply-example">Use this example</button>
          </div>
          <label class="field"><span>Book title</span>
            <input id="title" name="title" type="text" maxlength="80" required>
          </label>
          <label class="field"><span>Subtitle</span>
            <input id="subtitle" name="subtitle" type="text" maxlength="100">
          </label>
          <label class="field"><span>Author or publisher name</span>
            <input id="author" name="author" type="text" maxlength="60">
          </label>
          <fieldset class="field">
            <legend class="hint">Who is this book for?</legend>
            <div class="segmented">
              <label><input type="radio" name="audience" value="children"> Children</label>
              <label><input type="radio" name="audience" value="adults"> Adults</label>
            </div>
          </fieldset>
          <label class="field"><span>Theme</span>
            <select id="theme" name="theme">${THEMES.map(opt).join("")}</select>
            <small class="hint" id="theme-hint"></small>
          </label>
          <label class="field"><span>Difficulty</span>
            <select id="difficulty" name="difficulty">${DIFFICULTIES.map(opt).join("")}</select>
            <small class="hint" id="difficulty-hint"></small>
          </label>
          <label class="field"><span>Line style</span>
            <select id="style" name="style">${STYLES.map(opt).join("")}</select>
            <small class="hint" id="style-hint"></small>
          </label>
          <label class="field"><span>Artwork</span>
            <select id="look" name="look">
              <option value="line">Line art for coloring</option>
              <option value="flat">Flat cartoon color</option>
            </select>
            <small class="hint">The interior download uses this choice. Coloring books should stay on line art.</small>
          </label>
          <label class="field"><span>Trim size to verify with KDP</span>
            <select id="trim" name="trim">${TRIMS.map((item) => `<option value="${item.id}">${item.label}</option>`).join("")}</select>
            <small class="hint" id="trim-hint"></small>
          </label>
          <label class="field"><span>Coloring pages</span>
            <input id="pageCount" name="pageCount" type="number" min="${PAGE_MIN}" max="${PAGE_MAX}" step="1">
            <small class="hint">Between ${PAGE_MIN} and ${PAGE_MAX} coloring pages per export, plus any title pages. KDP’s minimum and maximum depend on ink and paper — use the number KDP shows you.</small>
          </label>
          <label class="field"><span>Safe inset from trim</span>
            <select id="marginIn" name="marginIn">${MARGINS.map(opt).join("")}</select>
            <small class="hint">Art stays inside this inset. KDP’s gutter often must be larger on long books. This is not their margin table.</small>
          </label>
          <div class="checks">
            <label class="check"><input id="includeTitle" type="checkbox"> <span>Include a title page</span></label>
            <label class="check"><input id="includeBelongs" type="checkbox"> <span>Include a “this book belongs to” page</span></label>
            <label class="check"><input id="showNumbers" type="checkbox"> <span>Print page numbers</span></label>
            <label class="check"><input id="bleed" type="checkbox"> <span>Add 0.125 in bleed on the PDF only</span></label>
          </div>
          <p class="hint">Bleed adds blank paper outside the trim. KDP has commonly used 0.125 in. Confirm the current bleed before you rely on it. The on-screen sheet is the trim, not the bleed page.</p>
          <div class="row">
            <button class="primary grow" type="button" id="build">Build book</button>
            <button class="secondary grow" type="button" id="redraw-all">Redraw all</button>
          </div>
          <div class="row">
            <button class="quiet grow" type="button" id="save-project">Save project file</button>
            <button class="quiet grow" type="button" id="load-project">Load project file</button>
            <input id="project-file" type="file" accept="application/json,.json" hidden>
          </div>
          <div class="row">
            <button class="quiet grow" type="button" id="reset">Start over</button>
          </div>
        </form>
        <section class="stage" aria-live="polite">
          <div class="stage-head">
            <div>
              <h2 id="page-label">Page</h2>
              <p class="meta" id="page-meta"></p>
            </div>
            <p class="meta" id="count-meta"></p>
          </div>
          <div class="sheet" id="sheet"></div>
          <div class="strip" id="strip" role="list"></div>
          <div class="row" id="page-actions">
            <button class="secondary grow" type="button" id="earlier">Move earlier</button>
            <button class="secondary grow" type="button" id="later">Move later</button>
            <button class="secondary grow" type="button" id="redraw-one">New variation</button>
            <button class="quiet grow" type="button" id="remove">Remove</button>
          </div>
          <div class="row">
            <button class="primary grow" type="button" id="pdf">Download interior PDF</button>
            <button class="secondary grow" type="button" id="zip">Download SVG zip</button>
          </div>
          <div class="row">
            <button class="secondary grow" type="button" id="svg-one">This page SVG</button>
            <button class="secondary grow" type="button" id="png-one">This page PNG</button>
          </div>
          <div class="row">
            <button class="secondary grow" type="button" id="cover-png">Cover concept PNG</button>
            <button class="quiet grow" type="button" id="cover-svg">Cover concept SVG</button>
          </div>
          <p class="hint">The cover file is a front cover only. A KDP full wrap also needs a back, spine, and bleed sized from their calculator.</p>
          <p class="status" id="status" role="status"></p>
        </section>
      </div>
      ${guideHtml()}
    </main>
  `;
}

function opt(item) {
  return `<option value="${item.id}">${item.label}</option>`;
}

function guideHtml() {
  return `
    <section class="guide" id="guide">
      <p class="eyebrow">Before you upload</p>
      <h2>Preparing files for Amazon KDP</h2>
      <p>Inkleaf does not connect to Amazon and cannot submit a book. Nothing here guarantees that KDP will accept a file or that a book will sell. Trim size, bleed, margins, resolution, page count, and cover size have to match the specifications KDP shows for the exact paperback you are creating. Those numbers change, and they depend on marketplace, ink, paper, and page count.</p>
      <h3>What you can download</h3>
      <ul>
        <li><strong>Interior PDF.</strong> One picture per page at the trim you picked. If bleed is on, each page is larger by 0.125 in per edge and the drawing sits in the middle with a blank border. Pictures are RGB, about 300 pixels per inch, flattened into the PDF. This is a practical starting file, not a certified PDF/X.</li>
        <li><strong>SVG zip and single-page SVG.</strong> Vector line art at the trim size, with no bleed added. Useful if you want to place pages in your own layout tool.</li>
        <li><strong>PNG pages.</strong> 300 pixels per inch, trim size, no bleed. Sharper than the JPEG fallback inside some PDFs, if you rebuild the PDF yourself.</li>
        <li><strong>Title page.</strong> Included in the interior when that box is checked. It uses the title, subtitle, and author from the form.</li>
        <li><strong>Cover concept.</strong> A front-cover picture at the trim shape. It is not a KDP wrap. The wrap must include the back cover, the spine, and bleed, using the template from KDP’s cover calculator for your page count and paper.</li>
      </ul>
      <h3>A careful upload sequence</h3>
      <ol>
        <li>In KDP, start a paperback and write down the trim, bleed choice, ink (black and white is usual for a coloring book), paper, and page count they require.</li>
        <li>Match the trim in Inkleaf. If their gutter minimum is larger than the safe inset you used, increase the inset and build again.</li>
        <li>Count every PDF page, including the title and name page. That count is what the cover calculator needs. KDP has a minimum and a maximum that depend on the options you picked. Many paperbacks cannot be very short. Use the number on your KDP page, not a number from memory.</li>
        <li>Download the interior PDF. Open it and look at every page: clipped lines, tiny details, or page numbers in the wrong place.</li>
        <li>Upload the interior to KDP’s previewer. If they flag color, fonts, transparency, margins, or page size, fix the book. Do not assume the previewer is wrong.</li>
        <li>Build the wrap cover in KDP’s calculator or in a design tool, at the exact pixel or inch size they give you. Do not upload the Inkleaf cover concept as the wrap.</li>
        <li>Order a proof if you can. Screen preview is not the same as printed paper.</li>
      </ol>
      <h3>Originality</h3>
      <p>The generator draws simple geometry: circles, petals, animals, vehicles, and mandalas. It does not copy a named character, a logo, or a living illustrator’s style, and it does not call an image model. Similar-looking cats and flowers can still exist in other books. Look through the pages yourself before you publish. You are the publisher of record.</p>
      <h3>Optional later idea: AI pages</h3>
      <p>This GitHub Pages site cannot hide an API key. Anyone can read the JavaScript. If you later want real AI images, put the key on a private server you control. The browser would send a request to that server, and the server would call the image provider. Do not paste a key into this project. AI output would also need its own rights review, and it would no longer be the procedural art described above.</p>
      <h3>Saving work</h3>
      <p>The studio keeps the current book in this browser. Use “Save project file” before you clear the browser. Loading that JSON restores the same seeds, so the same drawings come back. It does not upload anything.</p>
    </section>
  `;
}

function mapUi(root) {
  const ids = [
    "example", "title", "subtitle", "author", "theme", "difficulty", "style", "look", "trim",
    "pageCount", "marginIn", "includeTitle", "includeBelongs", "showNumbers", "bleed",
    "theme-hint", "difficulty-hint", "style-hint", "trim-hint", "page-label", "page-meta",
    "count-meta", "sheet", "strip", "status",
  ];
  const map = {};
  for (const id of ids) map[id] = root.querySelector(`#${CSS.escape(id)}`);
  map.audience = [...root.querySelectorAll('input[name="audience"]')];
  return map;
}

function bind() {
  ui.example.parentElement.parentElement;
  on("#apply-example", applyExample);
  for (const button of app.querySelectorAll("[data-example]")) {
    button.addEventListener("click", () => applyExample(button.dataset.example));
  }
  on("#build", buildBook);
  on("#redraw-all", redrawAll);
  on("#save-project", saveProject);
  on("#load-project", () => document.querySelector("#project-file").click());
  document.querySelector("#project-file").addEventListener("change", loadProject);
  on("#reset", resetProject);
  on("#earlier", () => move(-1));
  on("#later", () => move(1));
  on("#redraw-one", redrawOne);
  on("#remove", removeOne);
  on("#pdf", downloadPdf);
  on("#zip", downloadZip);
  on("#svg-one", downloadSvg);
  on("#png-one", downloadPng);
  on("#cover-png", downloadCoverPng);
  on("#cover-svg", downloadCoverSvg);

  for (const id of ["title", "subtitle", "author"]) {
    ui[id].addEventListener("input", () => {
      state[id] = ui[id].value;
      persist();
      paint({ form: false });
    });
  }
  for (const id of ["theme", "difficulty", "style", "look", "trim", "marginIn"]) {
    ui[id].addEventListener("change", () => {
      state[id] = ui[id].value;
      if (id === "pageCount") state.pageCount = clampCount(ui.pageCount.value);
      persist();
      paint({ form: false });
    });
  }
  ui.pageCount.addEventListener("change", () => {
    state.pageCount = clampCount(ui.pageCount.value);
    ui.pageCount.value = String(state.pageCount);
    persist();
  });
  for (const box of ["includeTitle", "includeBelongs", "showNumbers", "bleed"]) {
    ui[box].addEventListener("change", () => {
      state[box] = ui[box].checked;
      persist();
      paint({ form: false });
    });
  }
  for (const input of ui.audience) {
    input.addEventListener("change", () => {
      if (!input.checked) return;
      state.audience = input.value;
      persist();
      paint({ form: false });
    });
  }
}

function on(selector, fn) {
  document.querySelector(selector).addEventListener("click", fn);
}

function fillForm() {
  ui.title.value = state.title;
  ui.subtitle.value = state.subtitle;
  ui.author.value = state.author;
  ui.theme.value = state.theme;
  ui.difficulty.value = state.difficulty;
  ui.style.value = state.style;
  ui.look.value = state.look;
  ui.trim.value = state.trim;
  ui.pageCount.value = String(state.pageCount);
  ui.marginIn.value = state.marginIn;
  ui.includeTitle.checked = state.includeTitle;
  ui.includeBelongs.checked = state.includeBelongs;
  ui.showNumbers.checked = state.showNumbers;
  ui.bleed.checked = state.bleed;
  for (const input of ui.audience) input.checked = input.value === state.audience;
  ui["theme-hint"].textContent = THEMES.find((item) => item.id === state.theme)?.hint || "";
  ui["difficulty-hint"].textContent = DIFFICULTIES.find((item) => item.id === state.difficulty)?.hint || "";
  ui["style-hint"].textContent = STYLES.find((item) => item.id === state.style)?.hint || "";
  ui["trim-hint"].textContent = TRIMS.find((item) => item.id === state.trim)?.note || "";
}

function updateHints() {
  ui["theme-hint"].textContent = THEMES.find((item) => item.id === state.theme)?.hint || "";
  ui["difficulty-hint"].textContent = DIFFICULTIES.find((item) => item.id === state.difficulty)?.hint || "";
  ui["style-hint"].textContent = STYLES.find((item) => item.id === state.style)?.hint || "";
  ui["trim-hint"].textContent = TRIMS.find((item) => item.id === state.trim)?.note || "";
}

function paint(options = { form: true }) {
  if (options.form !== false) fillForm();
  else updateHints();
  const list = specs();
  if (state.selected >= list.length) state.selected = Math.max(0, list.length - 1);
  const spec = list[state.selected];
  ui["count-meta"].textContent = list.length
    ? `${state.items.length} coloring pages · ${list.length} interior pages`
    : "No pages yet";
  if (!spec) {
    ui["page-label"].textContent = "No pages";
    ui["page-meta"].textContent = "Build a book to preview pages.";
    ui.sheet.innerHTML = `<div class="empty">Nothing to show yet.</div>`;
    ui.strip.replaceChildren();
    return;
  }
  const rendered = renderSpec(settings(), spec);
  ui["page-label"].textContent = rendered.label;
  ui["page-meta"].textContent = `Interior page ${spec.pageNumber} of ${spec.pageCount}${spec.kind === "coloring" ? ` · variation ${spec.seed}` : ""}`;
  ui.sheet.innerHTML = rendered.svg;
  const strip = document.createDocumentFragment();
  list.forEach((item, index) => {
    const thumb = renderSpec(settings(), item);
    const button = document.createElement("button");
    button.type = "button";
    button.className = "thumb";
    button.setAttribute("role", "listitem");
    button.setAttribute("aria-current", index === state.selected ? "true" : "false");
    button.setAttribute("aria-label", `${thumb.label}, page ${item.pageNumber}`);
    button.innerHTML = `${thumb.svg}<small>${item.pageNumber}</small>`;
    button.addEventListener("click", () => {
      state.selected = index;
      persist();
      paint({ form: false });
    });
    strip.appendChild(button);
  });
  ui.strip.replaceChildren(strip);
  const coloring = spec.kind === "coloring";
  document.querySelector("#earlier").disabled = !coloring || coloringIndex(spec) <= 0;
  document.querySelector("#later").disabled = !coloring || coloringIndex(spec) >= state.items.length - 1;
  document.querySelector("#redraw-one").disabled = !coloring;
  document.querySelector("#remove").disabled = !coloring;
}

function coloringIndex(spec) {
  return state.items.findIndex((item) => item.id === spec.id);
}

function applyExample(eventOrId) {
  const id = typeof eventOrId === "string" ? eventOrId : ui.example.value;
  const example = EXAMPLES.find((item) => item.id === id);
  if (!example) {
    setStatus("Choose an example first.", "error");
    return;
  }
  state.title = example.title;
  state.subtitle = example.subtitle;
  state.audience = example.audience;
  state.theme = example.theme;
  state.difficulty = example.difficulty;
  state.style = example.style;
  state.pageCount = example.pages;
  state.includeBelongs = example.includeBelongs;
  state.look = "line";
  state.items = makeItems(example.pages, example.theme);
  state.selected = 0;
  ui.example.value = example.id;
  persist();
  paint();
  setStatus(`Built “${example.label}”. Review the pages, then download when they look right.`);
}

function buildBook() {
  readForm();
  if (state.items.length && !window.confirm("Replace the current pages with a new book?")) return;
  state.pageCount = clampCount(ui.pageCount.value);
  state.items = makeItems(state.pageCount, state.theme);
  state.selected = 0;
  persist();
  paint();
  setStatus(`Built ${state.items.length} coloring pages.`);
}

function redrawAll() {
  readForm();
  if (!state.items.length) {
    buildBook();
    return;
  }
  state.items = state.items.map((item) => {
    const seed = newSeed();
    return { id: `p${seed.toString(36)}`, seed, theme: state.theme };
  });
  persist();
  paint({ form: false });
  setStatus("Drew a new variation of every coloring page.");
}

function readForm() {
  state.title = ui.title.value;
  state.subtitle = ui.subtitle.value;
  state.author = ui.author.value;
  state.theme = ui.theme.value;
  state.difficulty = ui.difficulty.value;
  state.style = ui.style.value;
  state.look = ui.look.value;
  state.trim = ui.trim.value;
  state.marginIn = ui.marginIn.value;
  state.pageCount = clampCount(ui.pageCount.value);
  state.includeTitle = ui.includeTitle.checked;
  state.includeBelongs = ui.includeBelongs.checked;
  state.showNumbers = ui.showNumbers.checked;
  state.bleed = ui.bleed.checked;
  state.audience = ui.audience.find((input) => input.checked)?.value || "children";
}

function move(delta) {
  const list = specs();
  const spec = list[state.selected];
  if (!spec || spec.kind !== "coloring") return;
  const index = coloringIndex(spec);
  const next = index + delta;
  if (next < 0 || next >= state.items.length) return;
  const [item] = state.items.splice(index, 1);
  state.items.splice(next, 0, item);
  const lead = (state.includeTitle ? 1 : 0) + (state.includeBelongs ? 1 : 0);
  state.selected = lead + next;
  persist();
  paint({ form: false });
}

function redrawOne() {
  const spec = specs()[state.selected];
  if (!spec || spec.kind !== "coloring") return;
  const item = state.items[coloringIndex(spec)];
  const seed = newSeed();
  item.seed = seed;
  item.id = `p${seed.toString(36)}`;
  item.theme = state.theme;
  persist();
  paint({ form: false });
  setStatus("Drew a new variation of this page.");
}

function removeOne() {
  const spec = specs()[state.selected];
  if (!spec || spec.kind !== "coloring") return;
  state.items.splice(coloringIndex(spec), 1);
  persist();
  paint({ form: false });
  setStatus(state.items.length ? "Removed that page." : "No coloring pages left. Build a book to continue.");
}

function currentRendered() {
  const list = specs();
  const spec = list[state.selected];
  if (!spec) return null;
  return { spec, rendered: renderSpec(settings(), spec) };
}

function downloadSvg() {
  const current = currentRendered();
  if (!current) return setStatus("Build a book first.", "error");
  saveBlob(new Blob([current.rendered.svg], { type: "image/svg+xml" }), `${bookSlug(settings())}-page-${current.spec.pageNumber}.svg`);
  setStatus("Downloaded this page as SVG.");
}

async function downloadPng() {
  const current = currentRendered();
  if (!current) return setStatus("Build a book first.", "error");
  await runExport(async () => {
    const blob = await pagePngBlob(current.rendered.svg, settings());
    saveBlob(blob, `${bookSlug(settings())}-page-${current.spec.pageNumber}.png`);
  }, "Downloaded a 300 PPI PNG of this page.");
}

async function downloadPdf() {
  const list = specs();
  if (!state.items.length) return setStatus("Add at least one coloring page.", "error");
  await runExport(async () => {
    const blob = await interiorPdfBlob({ ...settings(), specs: list }, (index, total) => {
      setStatus(`Drawing PDF page ${index} of ${total}. Keep this tab open.`);
    });
    saveBlob(blob, `${bookSlug(settings())}-interior.pdf`);
  }, "Downloaded the interior PDF. Open it and compare the page size with KDP before you upload.");
}

async function downloadZip() {
  const list = specs();
  if (!list.length) return setStatus("Nothing to zip yet.", "error");
  await runExport(async () => {
    const slug = bookSlug(settings());
    const files = list.map((spec) => {
      const rendered = renderSpec(settings(), spec);
      const name = spec.kind === "coloring"
        ? `${slug}-${String(spec.pageNumber).padStart(2, "0")}-${rendered.label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.svg`
        : `${slug}-${String(spec.pageNumber).padStart(2, "0")}-${spec.kind}.svg`;
      return { name, data: rendered.svg };
    });
    files.push({
      name: "READ-ME.txt",
      data: "SVG pages are trim size with no bleed. The interior PDF is a separate download. A KDP wrap cover is not included. Review every page before you publish.\n",
    });
    saveBlob(zipStored(files), `${slug}-pages.zip`);
  }, "Downloaded a zip of SVG pages.");
}

async function downloadCoverPng() {
  await runExport(async () => {
    const blob = await coverPngBlob(settings());
    saveBlob(blob, `${bookSlug(settings())}-cover-concept.png`);
  }, "Downloaded a front-cover concept. It is not a KDP full wrap.");
}

function downloadCoverSvg() {
  const cover = coverSvg(settings());
  saveBlob(new Blob([cover.svg], { type: "image/svg+xml" }), `${bookSlug(settings())}-cover-concept.svg`);
  setStatus("Downloaded the cover concept as SVG. It is not a KDP full wrap.");
}

function saveProject() {
  readForm();
  const payload = { version: 1, ...state };
  saveBlob(new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" }), `${bookSlug(settings())}-project.json`);
  setStatus("Saved a project file. Keep it with your book files.");
}

async function loadProject(event) {
  const file = event.target.files?.[0];
  event.target.value = "";
  if (!file) return;
  try {
    const data = JSON.parse(await file.text());
    if (data.version !== 1) throw new Error("This file is not an Inkleaf project.");
    const next = sanitize(data);
    Object.assign(state, next);
    persist();
    paint();
    setStatus("Loaded the project. The same seeds should redraw the same pages.");
  } catch (error) {
    setStatus(error.message || "Could not read that project file.", "error");
  }
}

function resetProject() {
  if (!window.confirm("Clear this book from the browser and start over?")) return;
  const fresh = defaults();
  Object.assign(state, fresh);
  state.items = makeItems(state.pageCount, state.theme);
  try { localStorage.removeItem(KEY); } catch { /* ignore */ }
  persist();
  paint();
  setStatus("Started a new sample book.");
}

async function runExport(fn, done) {
  const buttons = [...document.querySelectorAll("button")];
  buttons.forEach((button) => { button.disabled = true; });
  try {
    await fn();
    setStatus(done);
  } catch (error) {
    setStatus(error.message || "Export failed. Try SVG pages instead.", "error");
  } finally {
    buttons.forEach((button) => { button.disabled = false; });
    paint({ form: false });
  }
}

function setStatus(message, kind) {
  ui.status.textContent = message;
  if (kind) ui.status.dataset.kind = kind;
  else delete ui.status.dataset.kind;
}
