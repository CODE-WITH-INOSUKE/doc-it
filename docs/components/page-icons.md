!ICON=icon.svg
# Page Icons

Add a per-page icon to the sidebar by placing a `!ICON` directive as the
**very first line** of any `.md` file.

## Syntax

```markdown
!ICON=path/to/icon.svg
# Page Title
```

The icon path can be:

- A local file path relative to the project root
- A URL to an external image

## Example

Several pages in this documentation use page icons. Look at the sidebar —
you will see the Docs Maker logo icon next to each page link.

### Getting Started page

The file `docs/getting-started.md` starts with:

```markdown
!ICON=icon.svg
# Getting Started
```

## Supported formats

| Format | Notes |
|--------|-------|
| SVG | Best choice — scales to any size |
| PNG | Works, but may not align perfectly at 16x16 |
| JPEG | Not recommended for small sizes |

## How it works

At build time:

1. The first line of each `.md` file is checked for `!ICON=...`
2. The icon path is stored in `docs-manifest.json` for that page entry
3. The `!ICON=` line is stripped from the content — it does not appear on the
   page or in search results
4. The `!DOWNLOAD` prefix is removed from the path

At render time:

1. The sidebar renders each page link normally
2. If a page has an `icon` field in the manifest, an `<img>` tag is added
   before the link label
3. Icons are displayed at 16x16 pixels with a slight border radius

## Tips

- Use a consistent set of icons for a polished look
- Small, simple SVGs work best at 16x16px
- Icons from the same set (e.g., [Feather](https://feathericons.com/),
  [Lucide](https://lucide.dev/)) give a cohesive appearance
- The icon file must exist in the project; it is **not** copied to `dist/`
  automatically — place it where the manifest path can resolve it
