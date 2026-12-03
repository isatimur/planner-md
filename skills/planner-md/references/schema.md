# Planner JSON

One planner is one JSON object. The JSON Schema is in [../schema.json](../schema.json). Any field not listed here is an error.

## The basics

| Field | Required | Type | What it holds |
| --- | --- | --- | --- |
| `title` | yes | text, 80 characters | The planner name. On the cover and in every footer. |
| `subtitle` | no | text, 100 characters | A line under the title on the cover. |
| `lang` | no | language tag | Default `en`. Sets month and weekday names and the printed words. `ar`, `he`, `fa`, `ur` read right to left. |
| `theme` | no | `washi`, `dotgrid`, `academic`, `linen`, `bold` | Default `washi`. See [themes.md](themes.md). |
| `paper` | no | `a4`, `a5`, `letter`, `half-letter` | Default `a5`. Portrait. |
| `binder` | no | true or false | A 15 mm punch margin on the binding side, and guide rings. |
| `booklet` | no | true or false | Saddle-stitch page order. Needs `a5` or `half-letter`. Not with `binder`. |
| `weekStart` | no | `monday`, `sunday`, `saturday` | Default `monday`. |

## The date range

Give one of these:

- `"year": 2027`: 1 January to 31 December.
- `"start"` with `"end"`: both `YYYY-MM-DD`.
- `"start"` with `"weeks": 12`: that many weeks from the start day.
- `"start"` with `"months": 1`: up to the day before the same date next month.

The range is at most 366 days. Weeks and months that stick out past the range keep their full grid; days outside the range print faded.

## The pages

`pages` chooses what to print. Defaults: cover, month and horizontal week pages.

| Field | Values | What it makes |
| --- | --- | --- |
| `cover` | true, false | A cover with the title and the dates. |
| `month` | true, false | A month overview with ISO week numbers, a list of dates and a notes box. |
| `week` | `"horizontal"`, `"vertical"`, false | Horizontal: seven rows. Vertical: columns, with Saturday and Sunday sharing one when they sit side by side. Each has priorities and notes. |
| `day` | true, `"weekdays"`, false | One page a day: schedule, three priorities, to-do list, notes. |
| `habits` | true, false | A habit tracker for each month. |
| `goals` | true, false | One page for each entry in `goals`. |
| `notes` | a number, or `{ "style": "dot", "count": 2 }` | Notes pages at the end. Styles: `dot`, `lines`, `grid`. Default style follows the theme. |

Page order: cover, goals, then for each month its month page, habit tracker, and each week followed by its days, then the notes pages.

A planner makes at most 450 pages. A booklet pads to a multiple of four with blank pages at the end.

## Lists

| Field | Shape |
| --- | --- |
| `habits` | Up to 10 names, 24 characters each. One column each. Empty: six blank columns. |
| `goals` | Up to 12 objects: `title` (60), `why` (240), `due` (a date), `steps` (up to 8, 80 characters each). |
| `holidays` | `{ "date", "name", "yearly" }`. Shown in the accent colour. `yearly` repeats it every year. |
| `events` | `{ "date", "name", "end" }`. `end` makes it span days. |
| `countdown` | `{ "date", "label" }`. Week and day pages show "N days to label" until the date. |
| `dayStart`, `dayEnd` | The schedule hours on day pages. Default 7 and 21. At most 16 hours. |
| `labels` | Replace any printed word: `week`, `month`, `notes`, `priorities`, `schedule`, `todo`, `habits`, `goals`, `goal`, `why`, `steps`, `progress`, `dates`, `due`, `focus`, `countdown`, `countdownOne`, `countdownToday`. Built in for `en`, `de`, `fr`, `es`, `pt`, `ru`, `ja`, `ar`. |

Names are limited to 40 characters. All text is escaped; HTML in a name shows as text.

## Example

```json
{
  "title": "Spring term 2027",
  "theme": "academic",
  "paper": "a5",
  "booklet": true,
  "lang": "en-GB",
  "start": "2027-01-11",
  "end": "2027-03-26",
  "pages": { "month": true, "week": "vertical", "habits": true, "goals": true, "notes": { "style": "grid", "count": 3 } },
  "habits": ["Read 30 min", "Revise notes"],
  "goals": [{ "title": "Finish the research essay", "due": "2027-02-12", "steps": ["Outline", "First draft"] }],
  "holidays": [{ "date": "2027-03-26", "name": "Good Friday" }],
  "events": [{ "date": "2027-03-04", "name": "Midterm test" }],
  "countdown": { "date": "2027-03-04", "label": "the midterm" }
}
```

Five full examples are in the repository's `examples/` folder.
