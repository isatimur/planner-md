// Turn a planner document into an ordered list of pages, and impose a booklet.
// Page order: cover, goals, then for each month: the month, its habit tracker,
// each week, and the days of each week. Notes pages come last.

import { WEEK_STARTS, addDays, firstOfMonth, isWeekend, iso, monthKey, parseDate, resolveRange, startOfWeek } from './dates.mjs';

export const WEEK_LAYOUTS = ['vertical', 'horizontal'];
export const NOTE_STYLES = ['dot', 'lines', 'grid'];
export const DEFAULT_PAGES = { cover: true, month: true, week: 'horizontal', day: false, habits: false, goals: false, notes: 0 };

/** The page options with defaults filled in. Notes become { style, count }. */
export function pageOptions(doc, defaultNotesStyle = 'lines') {
  const raw = { ...DEFAULT_PAGES, ...(doc.pages || {}) };
  const notes = typeof raw.notes === 'number' ? { count: raw.notes } : raw.notes || { count: 0 };
  return {
    cover: raw.cover !== false,
    month: raw.month !== false,
    week: raw.week === false ? false : raw.week === true ? 'horizontal' : raw.week,
    day: raw.day === true ? 'all' : raw.day === 'weekdays' ? 'weekdays' : false,
    habits: raw.habits === true,
    goals: raw.goals === true,
    notes: { style: notes.style || defaultNotesStyle, count: notes.count || 0 },
  };
}

/** Holidays and events by date: Map of "YYYY-MM-DD" to [{ name, kind }]. */
export function eventMap(doc, range) {
  const map = new Map();
  const put = (key, name, kind) => {
    if (!map.has(key)) map.set(key, []);
    map.get(key).push({ name, kind });
  };
  const years = [];
  for (let y = range.start.getUTCFullYear() - 1; y <= range.end.getUTCFullYear() + 1; y++) years.push(y);
  for (const h of doc.holidays || []) {
    if (h.yearly) for (const y of years) put(`${y}${h.date.slice(4)}`, h.name, 'hol');
    else put(h.date, h.name, 'hol');
  }
  for (const e of doc.events || []) {
    const from = parseDate(e.date);
    const to = e.end ? parseDate(e.end) : from;
    for (let d = from; d <= to; d = addDays(d, 1)) put(iso(d), e.name, 'ev');
  }
  return map;
}

/** The weeks that touch the range, each with the days that fall inside it. */
function weeksOf(range, weekStart) {
  const weeks = [];
  for (let s = startOfWeek(range.start, weekStart); s <= range.end; s = addDays(s, 7)) {
    const days = [];
    for (let i = 0; i < 7; i++) {
      const d = addDays(s, i);
      if (d >= range.start && d <= range.end) days.push(d);
    }
    weeks.push({ start: s, days });
  }
  return weeks;
}

/** Build the page list. Each page is { type, id, ...data }. */
export function buildPlan(doc, { defaultNotesStyle } = {}) {
  const range = resolveRange(doc);
  if (!range) throw new Error('the document needs "start" with "end", "weeks" or "months", or a "year"');
  const weekStart = WEEK_STARTS[doc.weekStart || 'monday'];
  const opts = pageOptions(doc, defaultNotesStyle);
  const pages = [];
  const push = (page) => pages.push(page);

  if (opts.cover) push({ type: 'cover', id: 'cover' });
  if (opts.goals) {
    const goals = doc.goals?.length ? doc.goals : [{}];
    goals.forEach((goal, i) => push({ type: 'goal', id: `g-${i + 1}`, goal, index: i }));
  }

  const weeks = weeksOf(range, weekStart);
  const months = [];
  for (let m = firstOfMonth(range.start); m <= range.end; m = new Date(Date.UTC(m.getUTCFullYear(), m.getUTCMonth() + 1, 1))) months.push(m);

  for (const m of months) {
    const key = monthKey(m);
    if (opts.month) push({ type: 'month', id: `m-${key}`, month: m, weekStart });
    if (opts.habits) push({ type: 'habits', id: `h-${key}`, month: m });
    if (!opts.week && !opts.day) continue;
    for (const week of weeks) {
      const anchor = week.days[0];
      if (monthKey(anchor) !== key) continue;
      if (opts.week) push({ type: 'week', id: `w-${iso(week.start)}`, week, layout: opts.week });
      if (opts.day) {
        for (const d of week.days) {
          if (opts.day === 'weekdays' && isWeekend(d)) continue;
          push({ type: 'day', id: `d-${iso(d)}`, date: d, week });
        }
      }
    }
  }
  for (let i = 0; i < opts.notes.count; i++) push({ type: 'notes', id: `n-${i + 1}`, style: opts.notes.style, index: i });

  pages.forEach((p, i) => { p.number = i + 1; });
  return { range, weekStart, options: opts, pages, weeks, months };
}

/**
 * Saddle-stitch imposition. `count` pages, padded to a multiple of four, are
 * printed on sheets, two pages per side. Returns sheets of { front, back },
 * each side as [left, right] with 1-based page numbers (null is a blank).
 * Fold the stack in half and the pages read in order.
 */
export function imposeBooklet(count) {
  const n = Math.ceil(count / 4) * 4;
  const slot = (p) => (p <= count ? p : null);
  const sheets = [];
  for (let s = 0; s < n / 4; s++) {
    sheets.push({
      front: [slot(n - 2 * s), slot(2 * s + 1)],
      back: [slot(2 * s + 2), slot(n - 2 * s - 1)],
    });
  }
  return sheets;
}

/** How many printed pages a plan makes: sheet sides in a booklet, else pages. */
export const printedPageCount = (pageCount, booklet) => (booklet ? Math.ceil(pageCount / 4) * 2 : pageCount);
