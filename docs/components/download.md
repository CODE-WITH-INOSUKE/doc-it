!ICON=icon.svg
# File Download

Insert download buttons with the `!DOWNLOAD` directive.

## Syntax

```markdown
!DOWNLOAD path/to/file.ext
!DOWNLOAD path/to/file.ext Button Label
```

The first argument is the file path or URL. Any remaining text on the line
becomes the button label.

## Examples

!DOWNLOAD ./icon.svg icon.svg

!DOWNLOAD https://github.com/anomalyco/opencode/archive/refs/heads/main.zip

### With custom label

```markdown
!DOWNLOAD https://example.com/report.pdf Download Report (PDF)
```

!DOWNLOAD https://example.com/report.pdf Download Report (PDF)

## How it works

The `!DOWNLOAD` directive renders a styled `<a>` tag with a `download`
attribute and a :package: icon. The link opens the file when clicked.

- Relative paths are resolved from the `dist/` root
- Absolute URLs work as well
- The `download` attribute tells the browser to download the file rather than
  navigate to it

## Tips

- Place a download button on its own line
- The path or URL must be the first argument
- If no label is provided, the filename is extracted from the path
