!ICON=icon.svg
# Getting Started

## Installation

```bash
git clone <your-repo>
cd docs-maker
npm install
```

## Writing docs

Place `.md` files in the `docs/` folder. Each file becomes a page. The sidebar
is built automatically from the directory structure.

```markdown
# Page Title

**Bold**, *italic*, `code`, [links](https://example.com)

- Lists
- Work
- Naturally

| Feature | Status |
|---------|--------|
| Tables  | :+1:   |
```

### Naming

| File | Sidebar label |
|------|---------------|
| `docs/index.md` | Home |
| `docs/foo.md` | Foo |
| `docs/guide/bar.md` | Section **Guide** :arrow_right: Bar |
| `docs/my-long-page.md` | My Long Page |

Underscores and hyphens in filenames become spaces. The first letter of each
word is capitalised.

## Building

```bash
npm run build
```

The build script:

1. Reads `docs.json` for title, logo, and favicon
2. Scans `docs/` recursively and builds a manifest
3. Generates a full-text search index
4. Copies `src/` assets and all `.md` files to `dist/`

Output goes to the `dist/` folder.

## Local preview

```bash
npx serve dist
```

## Deploying

+++ Vercel
Connect your repo on [vercel.com](https://vercel.com). `vercel.json` is
included — it sets the build command and output directory automatically.
+++ Netlify
Connect your repo on [netlify.com](https://netlify.com). `netlify.toml` is
included with the correct settings.
+++ Cloudflare Pages
Connect your repo, set **Build command** to `npm run build` and **Build output**
to `dist`.
+++ Any static host
Upload the contents of `dist/` to any static file server or CDN.
+++

---

> **:bulb:** Run `npm run build` after every change to `.md` files, `docs.json`,
> or files in `src/`.
