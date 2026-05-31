!ICON=icon.svg
# Advanced

## Deployment

### Vercel

`vercel.json` is included in the project root:

```json
{
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "framework": null
}
```

Connect your repository on [vercel.com](https://vercel.com) — it works with no
additional configuration.

### Netlify

`netlify.toml` is included:

```toml
[build]
  command = "npm run build"
  publish = "dist"
```

Connect your repository on [netlify.com](https://netlify.com).

### Cloudflare Pages

Connect your repository and set:

| Setting | Value |
|---------|-------|
| Build command | `npm run build` |
| Build output | `dist` |

### Any static host

Upload the entire `dist/` folder to any web server, CDN, or object storage
(S3, GCS, R2). No server-side processing is needed.

## Customising the source

The three files in `src/` are:

| File | Purpose |
|------|---------|
| `index.html` | HTML shell — sidebar, header, search overlay, scripts |
| `style.css` | All CSS — layout, themes, responsive breakpoints |
| `app.js` | All client logic — navigation, search, rendering |

### Adding a new theme

1. In `src/style.css`, add a `[data-theme="name"]` block with all 13 CSS
   custom properties
2. In `src/index.html`, add an `<option>` to the theme `<select>`
3. In `src/app.js`, map the theme to a `highlight.js` stylesheet under
   `themes`

### Modifying the layout

The HTML shell is a standard three-column layout:

```
[sidebar] [main content] [toc sidebar]
```

- The sidebar is fixed on desktop, sliding on mobile
- The main content area is fluid
- The TOC sidebar is hidden below 1200px

## App structure

The entire client app is a single object `app` with methods organised by
concern:

- **Data loading**: `loadManifest`, `loadSearchIndex`
- **Rendering**: `renderSidebar`, `renderBrand`, `renderTOC`, `renderPageNav`
- **UI setup**: `setupUI`, `setupSearch`, `setupSidebarSearch`,
  `setupBackToTop`, `setupAnchorScrolling`
- **Navigation**: `navigate`, `loadPage`, `loadPageFromURL`
- **Custom components**: `processCustomBlocks`, `processTabs`,
  `processSteps`, `processDownloads`, `processMermaidBlocks`
- **Theme**: `setupTheme`, `updateHighlightTheme`

All files are vanilla JS with no framework dependencies. You can edit any
part without needing a build toolchain (beyond the existing `build.js`).
