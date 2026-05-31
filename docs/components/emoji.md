!ICON=icon.svg
# Emoji

Use GitHub-style emoji shortcodes anywhere in your markdown. 250+ emoji are
supported.

## Syntax

```markdown
:rocket: :smile: :fire: :heart: :+1: :sparkles:
```

:rocket: :smile: :fire: :heart: :+1: :sparkles:

## Common emoji

| Shortcode | Result |
|-----------|--------|
| `:smile:` | :smile: |
| `:rocket:` | :rocket: |
| `:fire:` | :fire: |
| `:heart:` | :heart: |
| `:+1:` | :+1: |
| `:sparkles:` | :sparkles: |
| `:warning:` | :warning: |
| `:book:` | :book: |
| `:100:` | :100: |
| `:tada:` | :tada: |
| `:star:` | :star: |
| `:zap:` | :zap: |
| `:bulb:` | :bulb: |
| `:gem:` | :gem: |
| `:rocket:` | :rocket: |
| `:robot:` | :robot: |

## Using emoji

Emoji shortcodes work in:

+++ Headings
```markdown
## Results :rocket:
```
+++ Paragraphs
```markdown
This is great :heart: and amazing :sparkles:!
```
+++ Tables
```markdown
| Item | Status |
|------|--------|
| Build | :white_check_mark: |
| Deploy | :rocket: |
```
+++ Tabs and Steps
Emoji work inside all Docs Maker custom components.
+++

## Unknown shortcodes

If a shortcode is not recognised, it is left as-is:

```
:happy:  →  :happy:
:docs:   →  :docs:
```

## How it works

A line-by-line regex replaces `:shortcode:` patterns with their Unicode emoji
equivalents before the markdown is passed to `marked`. This means:

- Emoji work in headings, paragraphs, lists, and tables
- Emoji inside fenced code blocks are NOT replaced (code is left unchanged)
- The replacement happens client-side, so there is no build-time dependency
