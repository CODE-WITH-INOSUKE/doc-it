!ICON=icon.svg
# Quickstart

Get your documentation site up and running in minutes.

## Clone the repo

```bash
git clone https://github.com/CODE-WITH-INOSUKE/doc-it.git
cd doc-it
```

## Install dependencies

```bash
npm install
```

## Write docs

Place markdown files in the `docs/` folder:

```
docs/
  index.md          Homepage
  getting-started.md
  guide/
    configuration.md
    theming.md
  components/
    tabs.md
    mermaid.md
  hosting/
    vercel.md
    netlify.md
```

Subdirectories become collapsible sidebar sections. `index.md` is the homepage.

## Build

```bash
npm run build
```

Output goes to `dist/`.

## Preview locally

```bash
npx serve dist
```

Open `http://localhost:3000` in your browser.

## Deploy

Upload the `dist/` folder to any static host:

| Host | Notes |
|------|-------|
| GitHub Pages | Use the included GitHub Actions workflow |
| Cloudflare Pages | Set build command to `npm run build`, output to `dist` |
| Vercel | Auto-detected — no config needed |
| Netlify | Set build command to `npm run build`, publish to `dist` |
| Any static server | Upload `dist/` to S3, R2, or your favourite CDN |

## Customise

Edit `docs.json` to change the site title, logo, and favicon:

```json
{
  "title": "My Docs",
  "logo": "./logo.svg",
  "favicon": "./favicon.svg"
}
```

## Next steps

- See the **Guide** section for configuration, theming, and search setup
- See the **Components** section for tabs, steps, mermaid, and more
- See the **Hosting** section for detailed deployment guides
