# Inkleaf Studio

Live site: https://galger66.github.io/inkleaf-studio/

A beginner-friendly coloring-book workshop that runs entirely in the browser. It draws original cartoon line art, lets you arrange a short book, and downloads files you can review before an Amazon KDP upload.

This repository is a static site. GitHub Pages can host it. There is no database, no login, and no API key.

## Assumptions

- The public site is [galger66/inkleaf-studio](https://github.com/galger66/inkleaf-studio), served by GitHub Pages from the `main` branch.
- “Original” here means procedural drawings built from simple shapes in this code: animals, plants, vehicles, and patterns. It does not mean a lawyer has cleared them, and it does not mean Amazon will accept the file.
- Trim sizes in the app are common print sizes, not a live copy of KDP’s catalog. You must check the current KDP page for your marketplace and book type.
- The interior PDF is a practical RGB image PDF at about 300 pixels per inch. It is not PDF/X.
- The cover download is a **front-cover concept** only. It is not a KDP full wrap (back + spine + bleed).
- Page count in the app is 4–40 coloring pages per export so the browser stays responsive. KDP’s minimum and maximum are different and depend on options you select there.
- English interface. Project files stay on your computer.

## Architecture

| Piece | Role |
| --- | --- |
| `index.html`, `css/studio.css`, `js/app.js` | The pages you see. |
| `js/motifs.js` | Original geometric drawings. No image model. |
| `js/compose.js` | Fits drawings onto a trim size with a safe inset and optional page numbers. |
| `js/export.js` | SVG, PNG, a stored ZIP, and a raster PDF. |
| Browser `localStorage` | Remembers the current book on this computer only. |

Nothing is sent to a server when you build or download. An optional future AI feature would need a **private server** that holds the API key. Do not put that key in this public site. GitHub Pages cannot keep secrets.

## Project files

```text
index.html          Site
css/studio.css      Layout and visual design
js/app.js           Controls, preview, downloads
js/catalog.js       Themes, trims, examples
js/compose.js       Page layout
js/motifs.js        Drawings
js/pen.js           SVG line and flat-color styles
js/export.js        PDF, PNG, ZIP
js/format.js        Text helpers
js/rng.js           Repeatable random numbers
favicon.svg         Tab icon
.nojekyll           Tells GitHub Pages not to ignore files
README.md           This guide
```

## Create the GitHub repository

These steps use the website, not the command line. You need a GitHub account. The username in this guide is `galger66`. If that is not the account you are logged into, the Pages address will use your actual username instead.

1. Sign in at [https://github.com](https://github.com).
2. Click your profile picture, then **Your repositories**, then **New**. Or open [https://github.com/new](https://github.com/new).
3. Owner: `galger66`. Repository name: `inkleaf-coloring-studio`. Public. You can skip the README, because this project already has one.
4. Create the repository.
5. On the empty repo page, choose **uploading an existing file** (or **Add file → Upload files**).
6. Upload the files **inside** this folder, not the folder itself. `index.html` must sit at the top of the repository, next to `css` and `js`.
7. Commit the upload. The default branch should be `main`.

### Turn on GitHub Pages

1. Open the repository **Settings**.
2. In the left sidebar, open **Pages**.
3. Under **Build and deployment**, set **Source** to **Deploy from a branch**.
4. Branch: `main`. Folder: `/ (root)`. Save.
5. Wait a minute or two. Refresh the Pages settings until GitHub shows a site address.

The address should look like:

`https://galger66.github.io/inkleaf-coloring-studio/`

If the repository is named `galger66.github.io` instead, the address is `https://galger66.github.io/` and there is no project name at the end.

### Test the live site

1. Open the Pages address.
2. You should see **Inkleaf**, a book form, and a sample page.
3. Click **Build book**. Thumbnails should appear.
4. Click **This page SVG** and confirm a file downloads.
5. Click **Download interior PDF** and open the PDF. The page count should match the “interior pages” line in the studio.
6. Refresh the browser. The same book should still be there.
7. On a phone, or a narrow browser window, the form should stack above the preview and the page should not scroll sideways.

If the site 404s, check that `index.html` is in the repository root and that Pages is deploying `main` / root. The first deploy can take a few minutes.

## Use the generator

1. Pick an example, or set audience, theme, difficulty, line style, and trim yourself.
2. Set the title, subtitle, and author. They appear on the title page and the cover concept.
3. Choose how many coloring pages to create (4–40) and press **Build book**.
4. Click a thumbnail to preview it. **New variation** redraws that page. **Move earlier** / **Move later** reorder coloring pages. **Remove** deletes one. Title and “belongs to” pages stay at the front while their checkboxes are on.
5. **Line art for coloring** is the right choice for a coloring interior. **Flat cartoon color** is a separate look if you want colored pages instead.
6. Download:
   - **Interior PDF** — the file you will check in KDP’s previewer.
   - **SVG zip** — one vector file per interior page, trim size, no bleed.
   - **This page SVG / PNG** — a single page. PNGs are 300 pixels per inch.
   - **Cover concept PNG / SVG** — front only.
7. **Save project file** writes a JSON file. **Load project file** brings those seeds back, so the drawings match. Do this before you clear the browser.

Changing difficulty, line style, trim, or inset updates the preview immediately. Changing the theme applies to pages you build or redraw after that. It does not rewrite older pages until you redraw them.

### Bleed, margins, and page size

- The on-screen sheet is the **trim** (the finished page size).
- **Safe inset** keeps drawings away from the trim edge. The default is 0.5 in. KDP’s inside margin often has to be larger when the book is long. Look up the current margin table and raise the inset if you need to. This app does not add a separate gutter.
- **Add 0.125 in bleed** changes only the PDF. Each PDF page grows by 0.125 inches on every side, and the trim artwork is centered in blank paper. KDP has commonly documented 0.125 in of bleed. Confirm that number. The SVG files do not include bleed.
- Page numbers, if enabled, sit in the bottom inset.

### KDP, without promises

1. In KDP, start the paperback and write down the trim, bleed, ink, paper, and page-count limits they show you. Coloring books are usually black-and-white interiors, but you choose that in KDP.
2. Match the trim here. Rebuild if you change size or inset.
3. The interior page count includes the title page and the name page if you turned them on. That count is what a cover calculator needs.
4. Upload the interior PDF to KDP’s previewer. If they flag page size, margins, color, or resolution, believe the previewer and fix the book.
5. Build the **wrap cover** from KDP’s cover template for that page count and paper. Do not upload the Inkleaf cover concept as the wrap.
6. Order a proof if you can.

Acceptance and sales are not guaranteed.

## Testing checklist

- [ ] Sample book appears on first visit.
- [ ] Children’s animal example and adult pattern example both build.
- [ ] Preview, new variation, reorder, and remove all work.
- [ ] Title page shows your title. Name page shows a blank line.
- [ ] Interior PDF opens and the page count matches the studio.
- [ ] With bleed on, the PDF page is larger than the trim (0.25 in extra width and height). With bleed off, it matches the trim.
- [ ] SVG zip opens and contains one SVG per interior page.
- [ ] Cover concept is a front cover only, and the page says so.
- [ ] Save and load project restore the same variation numbers.
- [ ] Narrow window: no sideways scrolling, buttons are easy to tap.
- [ ] You personally looked at every page you plan to sell.

## Realistic next improvements

- More subjects, and a way to pin a favorite animal so it is not only random.
- A lossless PDF path you can proof in Acrobat, or export of PDF/X if you add a desktop tool.
- Separate gutter (inside) and outside margins.
- Combining several exports into one longer book.
- A private backend later, if you truly want optional AI pages, with the key kept off GitHub.

## License

The code in this repository is released under the MIT License.

Copyright (c) 2026 galger66

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the “Software”), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED “AS IS”, WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

You are responsible for the book you upload. Running this generator does not, by itself, register a copyright or promise that a page is lawful to sell in your country.
