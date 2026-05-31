!ICON=icon.svg
# Theming

Docs Maker ships with 14 built-in themes. Select one from the dropdown in the
header — your choice is saved in `localStorage`.

## Available themes

| Theme | HLJS syntax style |
|-------|-------------------|
| Light | GitHub |
| Dark | GitHub Dark |
| Sepia | GitHub |
| Solarized | Solarized Light |
| Nord | Nord |
| Dracula | Dracula |
| Monokai | Monokai |
| One Dark | Atom One Dark |
| One Light | Atom One Light |
| Gruvbox | Gruvbox Dark |
| A11Y Dark | A11Y Dark |
| AMOLED Dark | GitHub Dark |
| GitHub Light | GitHub |
| GitHub Dark | GitHub Dark |

## How themes work

Each theme is a `[data-theme="..."]` CSS block in `style.css` that sets
custom properties for colours:

```css
[data-theme="nord"] {
  --bg: #2e3440;
  --text: #d8dee9;
  --text-muted: #81a1c1;
  --sidebar-bg: #2e3440;
  --code-bg: #3b4252;
  --link: #88c0d0;
  --link-hover: #8fbcbb;
  --border: #434c5e;
  --search-bg: #3b4252;
  --search-hover: #434c5e;
  --copy-btn-bg: #3b4252;
  --nav-btn-bg: #3b4252;
  --overlay: rgba(0, 0, 0, 0.7);
}
```

The syntax highlighting stylesheet is swapped separately by changing the
`<link id="hljs-theme">` href to the corresponding `highlight.js` CSS file.

### Variable reference

| Variable | Purpose |
|----------|---------|
| `--bg` | Page background |
| `--text` | Body text colour |
| `--text-muted` | Muted/secondary text |
| `--sidebar-bg` | Sidebar background |
| `--code-bg` | Code block background |
| `--link` | Link colour |
| `--link-hover` | Link hover colour |
| `--border` | Borders and dividers |
| `--search-bg` | Search input background |
| `--search-hover` | Hover state for search items |
| `--copy-btn-bg` | Copy code button background |
| `--nav-btn-bg` | Prev/next button background |
| `--overlay` | Sidebar backdrop overlay |

## Adding a custom theme

1. Add a `[data-theme="my-theme"]` block in `src/style.css` with all 13
   variables
2. Add a `<option value="my-theme">My Theme</option>` to the `<select>` in
   `src/index.html`
3. Map a `highlight.js` stylesheet in `src/app.js` under the `themes` object:

```js
themes: {
  'my-theme': 'github-dark.min.css',
}
```

Rebuild with `npm run build`.
