// Calendar maths in UTC, so daylight saving never moves a day.
// Dates travel as "YYYY-MM-DD" text and as Date objects at 00:00 UTC.

export const DAY = 86400000;
export const WEEK_STARTS = { monday: 1, sunday: 0, saturday: 6 };
export const WEEK_START_IDS = Object.keys(WEEK_STARTS);
export const MAX_DAYS = 366;

const ISO = /^(\d{4})-(\d{2})-(\d{2})$/;

/** Parse "YYYY-MM-DD". Returns null for text that is not a real calendar date. */
export function parseDate(text) {
  const m = ISO.exec(String(text ?? ''));
  if (!m) return null;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const date = new Date(Date.UTC(y, mo - 1, d));
  return date.getUTCFullYear() === y && date.getUTCMonth() === mo - 1 && date.getUTCDate() === d ? date : null;
}

export const iso = (d) => d.toISOString().slice(0, 10);
export const addDays = (d, n) => new Date(d.getTime() + n * DAY);
export const diffDays = (a, b) => Math.round((b.getTime() - a.getTime()) / DAY);
export const monthKey = (d) => iso(d).slice(0, 7);
export const firstOfMonth = (d) => new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1));
export const lastOfMonth = (d) => new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0));
/** True on Saturday and Sunday. */
export const isWeekend = (d) => d.getUTCDay() === 0 || d.getUTCDay() === 6;

/** The first day of the week that holds `d`. `weekStart` is 0 (Sunday) to 6. */
export function startOfWeek(d, weekStart) {
  return addDays(d, -((d.getUTCDay() - weekStart + 7) % 7));
}

/** ISO 8601 week of a date: { year, week }. Week 1 holds the first Thursday. */
export function isoWeek(d) {
  const t = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
  t.setUTCDate(t.getUTCDate() + 4 - (t.getUTCDay() || 7));
  const year = t.getUTCFullYear();
  const week = Math.ceil(((t.getTime() - Date.UTC(year, 0, 1)) / DAY + 1) / 7);
  return { year, week };
}

/** The week number printed for a week: the ISO week of its fourth day. */
export const weekNumber = (weekStartDate) => isoWeek(addDays(weekStartDate, 3)).week;

/**
 * The first and last day a document covers. Give "year", or "start" with one
 * of "end", "weeks" or "months". Returns null when the fields do not say.
 */
export function resolveRange(doc) {
  if (Number.isInteger(doc.year) && doc.start === undefined) {
    return { start: new Date(Date.UTC(doc.year, 0, 1)), end: new Date(Date.UTC(doc.year, 11, 31)) };
  }
  const start = parseDate(doc.start);
  if (!start) return null;
  if (doc.end !== undefined) {
    const end = parseDate(doc.end);
    return end ? { start, end } : null;
  }
  if (Number.isInteger(doc.weeks)) return { start, end: addDays(start, doc.weeks * 7 - 1) };
  if (Number.isInteger(doc.months)) {
    const next = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + doc.months, start.getUTCDate()));
    return { start, end: addDays(next, -1) };
  }
  return null;
}

const cache = new Map();
function formatter(lang, options) {
  const key = `${lang}|${JSON.stringify(options)}`;
  if (!cache.has(key)) {
    let f;
    try {
      f = new Intl.DateTimeFormat(lang, { ...options, timeZone: 'UTC' });
    } catch {
      f = new Intl.DateTimeFormat('en', { ...options, timeZone: 'UTC' });
    }
    cache.set(key, f);
  }
  return cache.get(key);
}

/** Locale names: weekday long/short/narrow, month long/short, year. */
export function names(lang) {
  return {
    weekday: (d, style = 'long') => formatter(lang, { weekday: style }).format(d),
    month: (d, style = 'long') => formatter(lang, { month: style }).format(d),
    monthYear: (d) => formatter(lang, { month: 'long', year: 'numeric' }).format(d),
    long: (d) => formatter(lang, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(d),
    range: (a, b) => formatter(lang, { day: 'numeric', month: 'short', year: 'numeric' }).formatRange(a, b),
  };
}
