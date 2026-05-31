!ICON=icon.svg
# Configuration

The `docs.json` file at the project root controls the site title, logo, and
favicon.

## Example

```json
{
  "title": "My Docs",
  "logo": "./icon.svg",
  "favicon": "./icon.svg"
}
```

## Fields

| Field | Default | Description |
|-------|---------|-------------|
| `title` | `"Docs"` | Site title shown in the browser tab and sidebar brand |
| `logo` | `null` | Path to an image file for the sidebar brand (SVG, PNG, etc.) |
| `favicon` | `null` | Path to a favicon file. Falls back to `logo` if not set |

### Logo

The logo appears at the top of the sidebar, next to the site title. It is
copied to `dist/` during the build by its filename.

```json
{
  "logo": "./images/brand.svg"
}
```

Remote URLs work too:

```json
{
  "logo": "https://example.com/logo.svg"
}
```

### Favicon

The favicon is injected into the `<link rel="icon">` tag. If omitted, the
logo is used instead. Supported formats: SVG, PNG, ICO.

```json
{
  "favicon": "./images/favicon.svg"
}
```

### How the build handles assets

When you run `npm run build`:

1. Local `logo` and `favicon` files are copied to `dist/` by their basename
   (`dist/icon.svg`, `dist/favicon.svg`)
2. Remote URLs are passed through unchanged
3. The manifest stores the final path for the client to use
