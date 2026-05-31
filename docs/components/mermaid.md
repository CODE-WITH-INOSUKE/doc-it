!ICON=icon.svg
# Mermaid Diagrams

Render diagrams using [Mermaid](https://mermaid.js.org/) with fenced code
blocks tagged as `mermaid`.

## Syntax

    ```mermaid
    graph TD
        A[Start] --> B[Build]
        B --> C[Deploy]
    ```

## Example diagrams

+++ Flowchart
```mermaid
graph TD
    A[Write docs] --> B{Run build}
    B -->|Success| C[Deploy :rocket:]
    B -->|Error| D[Fix issues]
    D --> B
```
+++ Sequence diagram
```mermaid
sequenceDiagram
    User->>Browser: Open page
    Browser->>Server: Fetch docs-manifest.json
    Server-->>Browser: Manifest data
    Browser->>Server: Fetch markdown file
    Server-->>Browser: Rendered content
```
+++ Pie chart
```mermaid
pie title Documentation effort
    "Writing" : 40
    "Editing" : 25
    "Reviewing" : 20
    "Deploying" : 15
```
+++ Class diagram
```mermaid
classDiagram
    class DocsApp {
        +loadPage()
        +renderSidebar()
        +setupSearch()
    }
    class BuildScript {
        +scanDir()
        +generateSearchIndex()
    }
    DocsApp --> BuildScript
```
+++

## Supported diagram types

| Type | Tag |
|------|-----|
| Flowchart | `graph` / `flowchart` |
| Sequence diagram | `sequenceDiagram` |
| Class diagram | `classDiagram` |
| State diagram | `stateDiagram` |
| Entity relationship | `erDiagram` |
| User journey | `journey` |
| Gantt | `gantt` |
| Pie chart | `pie` |
| Requirement | `requirementDiagram` |

## How it works

At page render time:

1. ` ```mermaid ` blocks are detected and converted to `<div class="mermaid">`
   elements before markdown parsing
2. Mermaid is loaded from CDN (`mermaid@11`)
3. After `marked` and `highlight.js` finish, `mermaid.run()` renders each
   diagram

Diagrams are centred with a subtle dark background and horizontal scroll for
wide charts.

## Tips

- Keep diagrams simple for the best readability
- Use `graph TD` for top-down flowcharts, `graph LR` for left-right layouts
- Mermaid diagrams work inside Tabs and Steps too
