# Docs Maker

A zero-config, client-side documentation site generator. Write markdown in
`docs/`, run one command, and deploy the `dist/` folder anywhere.

:rocket: &nbsp; :sparkles: &nbsp; :book:

## Quick start

```bash
npm install
# Write your .md files in docs/
npm run build
npx serve dist
```

>>> Write markdown
Place `.md` files in the `docs/` folder. `index.md` becomes the homepage.
>>> Run the build
`npm run build` generates the `dist/` folder with everything you need.
>>> Deploy anywhere
Upload `dist/` to Vercel, Netlify, Cloudflare Pages, or any static host.

## Features at a glance

+++ Markdown
Full GFM support via `marked`: headings, lists, tables, code blocks, blockquotes,
task lists, strikethrough, and more.
+++ Emoji
Use GitHub-style shortcodes like `:rocket:`, `:smile:`, `:fire:` anywhere in
your content — 250+ supported.
+++ Tabs
Create tabbed content with `+++ Title` blocks. Each tab gets its own markdown
content.
+++ Steps
Numbered step-by-step guides using `>>>` blocks with automatic numbering.
+++ Mermaid
Render flowcharts, sequence diagrams, and more with ` ```mermaid ` code blocks.
+++ Page icons
Add a per-page icon in the sidebar with `!ICON=path/to/icon.svg` as the first
line of any `.md` file.
+++ File download
Insert download buttons with `!DOWNLOAD path/to/file.zip`.
+++ Themes
14 built-in themes (Light, Dark, Sepia, Solarized, Nord, Dracula, Monokai,
One Dark, One Light, Gruvbox, A11Y Dark, AMOLED Dark, GitHub Light, GitHub Dark).
+++ Search
Full-text search overlay with keyboard navigation. Sidebar filter for quick
page lookup.
+++ Table of Contents
Auto-generated TOC from h2/h3 headings with scrollspy tracking.
+++ Copy code
Hover any code block to reveal a "Copy" button — one click copies the content.
+++ Prev / Next
Automatic Previous and Next navigation at the bottom of every page.
+++ Mobile responsive
Collapsible sidebar via hamburger menu. Works on all screen sizes.
+++

## Project structure

```
your-project/
  docs.json            Site configuration
  docs/                Your markdown source files
    index.md           Homepage
    getting-started.md
    guide/             Sidebar section "Guide"
    components/        Sidebar section "Components"
  src/                 App source
    index.html
    style.css
    app.js
  build.js             Build script
  dist/                Generated output (deploy this)
```

---

> **:memo:** `index.md` becomes the homepage. Subdirectories create collapsible
> sidebar sections. Run `npm run build` after any change.
