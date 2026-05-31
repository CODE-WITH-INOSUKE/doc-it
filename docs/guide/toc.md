!ICON=icon.svg
# Table of Contents

Pages with `h2` or `h3` headings get an auto-generated "On this page" sidebar
on the right.

## How it works

The TOC extracts every `<h2>` and `<h3>` from the rendered page content and
builds a nested-style link list:

- `h2` links are flush left
- `h3` links are indented

## Scrollspy tracking

As you scroll, the current heading is highlighted in the TOC. The active link
updates in real time, making it easy to track your position in the document.

## Responsive behaviour

The TOC sidebar is hidden on screens narrower than 1200px to avoid crowding
the content area.

## Anchor links

Every heading (h1 through h6) automatically gets:

1. A unique `id` attribute based on its text content
2. A `#` anchor link that appears on hover

Click the `#` to copy the heading's URL to the address bar, or right-click to
copy the link. Smooth scrolling is used for same-page navigation.

## Back to top

A floating :arrow_up: button appears in the bottom-right corner after scrolling
down 400px. Click it to smoothly scroll back to the top of the page.
