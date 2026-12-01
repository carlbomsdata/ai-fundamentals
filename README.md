# Claude Fundamentals

Illustrated guides to the building blocks of Claude. Each guide describes one building block: what it is, how it is built, how it works step by step and how you use it in Claude Code, in the Claude apps and in the API.

**Read the guides: <https://carlbomsdata.github.io/claude-fundamentals/>**

| Guide | Describes |
|---|---|
| [MCP](https://carlbomsdata.github.io/claude-fundamentals/mcp.html) | The Model Context Protocol gives Claude access to systems outside Claude: files, databases and services. |
| [Skills](https://carlbomsdata.github.io/claude-fundamentals/skills.html) | A skill teaches Claude how a certain kind of work is done: instructions, scripts and templates in a folder. |
| [Plan](https://carlbomsdata.github.io/claude-fundamentals/plan.html) | In plan mode Claude explores and writes a plan. You approve the plan before any code is written. |

![A skill gives Claude instructions; an MCP server gives Claude tools and data](img/compare.svg)

## Contents of the repository

| Path | Contents |
|---|---|
| `index.html` | The start page. |
| `mcp.html` | The guide to MCP. |
| `skills.html` | The guide to skills. |
| `plan.html` | The guide to plan mode. |
| `style.css` | The style sheet shared by all pages. |
| `img/` | The figures as SVG. They are generated; do not edit them by hand. |
| `tools/figures.js` | The script that draws the figures. |

The site is plain HTML and CSS. It has no build step and no dependencies. GitHub Pages serves it from the root of the `main` branch.

## Change a figure

All figures are drawn by one script, so they share colours, fonts and line widths. Change the figure in `tools/figures.js` and run:

```
node tools/figures.js
```

The script writes every figure to `img/`. It needs Node.js. Add `--png <folder>` to also write PNG copies for review (needs `rsvg-convert`).

## Add a guide

1. Copy `skills.html` to a new file and replace the content. Keep the order: cover, contents, About this guide, Terms, numbered chapters, Read more.
2. Add the figures to `tools/figures.js`.
3. Add the guide to the navigation in every page and to the cards in `index.html`.

Figures and tables are numbered by the style sheet. Write the caption without a number.

## Sources

The guides describe the MCP specification, revision 2026-07-28, and the documentation for Claude Code, the Claude apps and the Claude API as of December 2026. Each guide ends with links to the sources. The products change; check the linked documentation before you rely on a detail.
