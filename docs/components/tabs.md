!ICON=icon.svg
# Tabs

Create tabbed content using `+++` blocks. Each `+++ Title` starts a new tab.
The group is closed with a final `+++` on its own line.

## Syntax

```markdown
+++ Tab One
Content with **markdown** support
+++ Tab Two
More content here
+++ Tab Three
Another tab `:fire:`
+++
```

## Example

+++ npm
```bash
npm install marked
```
+++ pnpm
```bash
pnpm add marked
```
+++ Yarn
```bash
yarn add marked
```
+++

### Rendered output

The tabs render as a horizontal bar of clickable buttons. The first tab is
active by default. Clicking a tab switches the visible content panel.

## Nesting

You can use any markdown inside a tab panel, including code blocks, lists,
tables, images, and even other Docs Maker components:

+++ With a list
- Item one
- Item two
  - Nested item
+++ With a table
| Key | Value |
|-----|-------|
| Name | Docs Maker |
| Type | :rocket: |
+++

## Tips

- Tab titles should be kept short for the best layout
- The closing `+++` is required to end the tab group
- Content inside each tab is rendered through `marked`, so all markdown
  features are available
