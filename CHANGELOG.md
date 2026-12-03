# Changelog

All notable changes to this project are listed here.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project uses [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.1.0] - 2026-12-03

First release.

### Added

- Agent skill `planner-md` for Claude Code, Cursor, Codex and other agents. The skill asks for missing details, writes a JSON file, validates it, shows theme previews and renders the planner.
- Zero-dependency Node CLI (Node 20 or newer) with the commands `validate`, `render`, `preview`, `pdf` and `themes`.
- Pages: cover, month, week (vertical and horizontal), day, habit tracker, goals and notes (dot, lines, grid).
- Date ranges by year, end date, weeks or months, with ISO week numbers, Monday, Sunday or Saturday week starts, locale month and weekday names, holidays (yearly or one-off), events and a countdown.
- Papers: A4, A5, US Letter and half-letter. Ring-binder punch margin with guide rings. Saddle-stitch booklet imposition for A5 on A4 and half-letter on Letter.
- Clickable HTML: month, week and day pages link to each other, with a contents bar on screen.
- Five themes: `washi`, `dotgrid`, `academic`, `linen` and `bold`.
- Printed words in English, German, French, Spanish, Portuguese, Russian, Japanese and Arabic, and a `labels` override.
- Right-to-left pages for Arabic, Hebrew, Persian and Urdu. All user text is escaped.
- Website on GitHub Pages, built from real engine output.

[Unreleased]: https://github.com/isatimur/planner-md/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/isatimur/planner-md/releases/tag/v0.1.0
