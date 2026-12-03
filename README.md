# planner-md

[![CI](https://github.com/isatimur/planner-md/actions/workflows/ci.yml/badge.svg)](https://github.com/isatimur/planner-md/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Release](https://img.shields.io/github/v/release/isatimur/planner-md)](https://github.com/isatimur/planner-md/releases)
[![Website](https://img.shields.io/badge/site-isatimur.github.io-17181b)](https://isatimur.github.io/planner-md/)

Turn a short JSON file into a printable planner, from one week to a whole year.

![A month page in the dot grid theme, a week page in the washi theme and a habit tracker in the bold theme](site/shots/dotgrid-month.jpg)

planner-md is an agent skill for Claude Code, Cursor, Codex and other coding agents, with a zero-dependency Node CLI. Website: https://isatimur.github.io/planner-md/

## What it does

- Makes cover, month, week, day, habit tracker, goal and notes pages from a date range.
- Gets the calendar right: real weeks, ISO week numbers, month and weekday names in your language, your holidays and events.
- Prints on A4, A5, US Letter or half-letter. Adds a ring-binder punch margin, or orders the pages for a folded booklet.
- Opens as clickable HTML: month leads to week, week to day.
- Ships five themes, each with its own type and grid: washi, dotgrid, academic, linen and bold.
- Escapes all user text, and sets right-to-left pages for Arabic, Hebrew, Persian and Urdu.
- Runs on Node 20 or newer with no dependencies. Playwright is optional, for PDF export.

## Install

Claude Code:

```text
/plugin marketplace add isatimur/planner-md
/plugin install planner-md@planner-md
```

Cursor, Codex and other agents ([skills.sh](https://skills.sh)):

```bash
npx skills add isatimur/planner-md
```

Command line (Node 20 or newer):

```bash
npx github:isatimur/planner-md render planner.json --out planner.html
```

## Ask your agent

> Make me a February habit reset: six habits, a month page, horizontal weeks and a goal page. A5, dot grid.

The skill will:

1. Ask for the details it does not have yet.
2. Write a small JSON file next to your notes.
3. Validate it and fix every problem it finds.
4. Show a month, a week and a day in every theme, so you can pick one.
5. Render the planner and open it for you to print.

The skill never invents dates or holidays.

## Themes

| | |
| --- | --- |
| ![Washi: indigo hairlines and a red stripe](site/shots/washi-week.jpg) **washi**: Japanese stationery | ![Dot grid: dotted page and rounded cells](site/shots/dotgrid-week.jpg) **dotgrid**: bullet-journal spread |
| ![Academic: Garamond small capitals and ruled cells](site/shots/academic-week.jpg) **academic**: university term diary | ![Linen: gold frame on woven paper](site/shots/linen-week.jpg) **linen**: luxe desk diary |
| ![Bold: black blocks and lime numerals](site/shots/bold-week.jpg) **bold**: loud productivity | |

More in [skills/planner-md/references/themes.md](skills/planner-md/references/themes.md).

## Use the CLI

From a clone, run `node cli/planner-md.mjs <command>`.

```text
planner-md validate <planner.json>
planner-md render   <planner.json> [--theme washi|dotgrid|academic|linen|bold] [--paper a4|a5|letter|half-letter] [--binder] [--booklet] [--out planner.html]
planner-md preview  <planner.json> [--themes a,b,c] [--out previews.html]
planner-md pdf      <planner.html> [--out planner.pdf]    # only when Playwright is installed
planner-md themes
```

A booklet prints two pages per sheet in saddle-stitch order (8|1, 2|7, 6|3, 4|5 for eight pages). Print it double-sided, flip on the short edge, then fold and staple.

The input format is in [skills/planner-md/references/schema.md](skills/planner-md/references/schema.md) and [schema/planner-md.schema.json](schema/planner-md.schema.json). The five examples in [examples/](examples/) are fictional.

## Develop

```bash
npm test             # engine, calendar, booklet, XSS and CLI tests (node --test, no dependencies)
npm run check        # manifests, versions, layout, site links, npm pack contents
npm run print-check  # every example x theme x paper prints to the right pages and sheet size (needs Playwright)
npm run site         # rebuild site/examples, site/shots and the sitemap (needs Playwright)
npm run og           # rebuild og.png, the favicons and the plugin icon (needs Playwright)
npm run shots        # screenshot the site at 1440, 768 and 390 px (needs Playwright)
```

Set `PLAYWRIGHT_PATH` if Playwright is installed where Node cannot find it. See [CONTRIBUTING.md](CONTRIBUTING.md).

## More agent skills

[presentation-md](https://github.com/isatimur/presentation-md) (slide decks), [menu-md](https://github.com/isatimur/menu-md) (menus), [invoice-md](https://github.com/isatimur/invoice-md) (invoices) and [certificate-md](https://github.com/isatimur/certificate-md) (certificates).

## License

MIT. See [LICENSE](LICENSE). Report security problems in private, as [SECURITY.md](SECURITY.md) explains.
