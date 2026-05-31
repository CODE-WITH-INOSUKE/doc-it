!ICON=icon.svg
# Sidebar & Navigation

The sidebar is built automatically from the file and folder structure inside
`docs/`.

## How pages are ordered

Within a directory, files are sorted alphabetically. `index.md` always comes
first.

```text
docs/
  index.md                1st (Home)
  getting-started.md      2nd
  deployment.md           3rd
  guide/
    configuration.md      1st in Guide section
    theming.md            2nd in Guide section
```

## Collapsible sections

Subdirectories become collapsible sections. Click a section header to expand
or collapse its children. The state is saved per section in `localStorage`.

## Active page highlighting

The currently viewed page is highlighted with the link colour. This updates
automatically when navigating.

## Mobile behaviour

On screens narrower than 768px:

- The sidebar is hidden off-screen
- A hamburger button :three: appears in the header
- Click it to slide the sidebar in
- Click the backdrop or the :x: button to close

## Prev / Next navigation

At the bottom of every page, Previous and Next links let you walk through the
pages in order. The order follows the same sorting as the sidebar:

- `index.md` is always first
- Files are alphabetically ordered within each section
- Directory sections are ordered by their folder name

Links are hidden when there is only one page.
