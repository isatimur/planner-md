// Validate a planner document. Zero dependencies: this mirrors
// schema/planner-md.schema.json, and test/engine.test.mjs keeps the two in step.

import { THEME_IDS } from '../themes/index.mjs';
import { BOOKLET_PAPERS, PAPER_IDS } from './papers.mjs';
import { LABEL_KEYS } from './labels.mjs';
import { MAX_DAYS, WEEK_START_IDS, diffDays, parseDate, resolveRange } from './dates.mjs';
import { NOTE_STYLES, WEEK_LAYOUTS, buildPlan } from './plan.mjs';
import { charCount } from './text.mjs';

export const LIMITS = { title: 80, subtitle: 100 };
export const REQUIRED = ['title'];
export const MAX_PAGES = 450;
export const MAX_HABITS = 10;
export const MAX_GOALS = 12;
export const MAX_STEPS = 8;
export const MAX_NOTE_PAGES = 40;
export const MAX_LIST = 400;
const FIELDS = [
  '$schema', 'title', 'subtitle', 'lang', 'theme', 'paper', 'binder', 'booklet', 'weekStart',
  'year', 'start', 'end', 'weeks', 'months', 'pages', 'dayStart', 'dayEnd', 'habits', 'goals',
  'holidays', 'events', 'countdown', 'labels',
];
const PAGE_FIELDS = ['cover', 'month', 'week', 'day', 'habits', 'goals', 'notes'];
const LANG = /^[A-Za-z]{2,3}(-[A-Za-z0-9]{2,8})*$/;
const isObject = (v) => v && typeof v === 'object' && !Array.isArray(v);

/** Check a document. Returns { errors, warnings }; errors block rendering. */
export function validate(doc) {
  const errors = [];
  const warnings = [];
  if (!isObject(doc)) return { errors: ['the file must hold one JSON object'], warnings };
  const err = (m) => errors.push(m);

  for (const key of Object.keys(doc)) {
    if (!FIELDS.includes(key)) err(`unknown field "${key}" (allowed: ${FIELDS.slice(1).join(', ')})`);
  }
  for (const key of REQUIRED) {
    if (typeof doc[key] !== 'string' || doc[key].trim() === '') err(`"${key}" is required and must be non-empty text`);
  }
  for (const key of ['$schema', 'subtitle', 'theme', 'paper', 'lang', 'weekStart', 'start', 'end']) {
    if (doc[key] !== undefined && typeof doc[key] !== 'string') err(`"${key}" must be text`);
  }
  for (const [key, max] of Object.entries(LIMITS)) {
    if (typeof doc[key] === 'string' && charCount(doc[key]) > max) err(`"${key}" has ${charCount(doc[key])} characters; the limit is ${max}`);
  }
  if (typeof doc.theme === 'string' && !THEME_IDS.includes(doc.theme)) err(`"theme" is "${doc.theme}"; use one of: ${THEME_IDS.join(', ')}`);
  if (typeof doc.paper === 'string' && !PAPER_IDS.includes(doc.paper)) err(`"paper" is "${doc.paper}"; use one of: ${PAPER_IDS.join(', ')}`);
  if (typeof doc.lang === 'string' && !LANG.test(doc.lang)) err(`"lang" is "${doc.lang}"; use a language tag such as "en", "pt-BR" or "ar"`);
  if (typeof doc.weekStart === 'string' && !WEEK_START_IDS.includes(doc.weekStart)) err(`"weekStart" is "${doc.weekStart}"; use one of: ${WEEK_START_IDS.join(', ')}`);
  for (const key of ['binder', 'booklet']) {
    if (doc[key] !== undefined && typeof doc[key] !== 'boolean') err(`"${key}" must be true or false`);
  }
  if (doc.booklet && doc.binder) err('"booklet" and "binder" cannot both be on: a booklet is folded, not punched');
  if (doc.booklet && doc.paper !== undefined && !BOOKLET_PAPERS.includes(doc.paper)) {
    err(`"booklet" needs "paper" set to ${BOOKLET_PAPERS.map((p) => `"${p}"`).join(' or ')}: two half sheets print side by side on one sheet`);
  }

  // The date range.
  for (const key of ['start', 'end']) {
    if (typeof doc[key] === 'string' && !parseDate(doc[key])) err(`"${key}" is "${doc[key]}"; use a real date as YYYY-MM-DD`);
  }
  if (doc.year !== undefined && (!Number.isInteger(doc.year) || doc.year < 1900 || doc.year > 2200)) err('"year" must be a whole number from 1900 to 2200');
  if (doc.weeks !== undefined && (!Number.isInteger(doc.weeks) || doc.weeks < 1 || doc.weeks > 52)) err('"weeks" must be a whole number from 1 to 52');
  if (doc.months !== undefined && (!Number.isInteger(doc.months) || doc.months < 1 || doc.months > 12)) err('"months" must be a whole number from 1 to 12');
  const ways = ['year', 'end', 'weeks', 'months'].filter((k) => doc[k] !== undefined);
  if (doc.year !== undefined && doc.start !== undefined) err('use "year" alone, or "start" with "end", "weeks" or "months"');
  else if (doc.year === undefined && doc.start === undefined) err('say what the planner covers: "start" with "end", "weeks" or "months", or just a "year"');
  else if (doc.year === undefined && ways.length === 0) err('"start" needs one of "end", "weeks" or "months"');
  else if (ways.length > 1 && doc.year === undefined) err(`give only one of "end", "weeks" and "months" (found ${ways.join(', ')})`);
  const range = errors.length ? null : resolveRange(doc);
  if (range) {
    const days = diffDays(range.start, range.end) + 1;
    if (days < 1) err('"end" is before "start"');
    else if (days > MAX_DAYS) err(`the range covers ${days} days; the limit is ${MAX_DAYS} (one year)`);
  }

  // Pages.
  if (doc.pages !== undefined) {
    if (!isObject(doc.pages)) err('"pages" must be an object');
    else {
      const p = doc.pages;
      for (const key of Object.keys(p)) if (!PAGE_FIELDS.includes(key)) err(`pages: unknown field "${key}" (allowed: ${PAGE_FIELDS.join(', ')})`);
      for (const key of ['cover', 'month', 'habits', 'goals']) if (p[key] !== undefined && typeof p[key] !== 'boolean') err(`pages.${key} must be true or false`);
      if (p.week !== undefined && p.week !== false && !WEEK_LAYOUTS.includes(p.week)) err(`pages.week must be false, "vertical" or "horizontal"`);
      if (p.day !== undefined && p.day !== false && p.day !== true && p.day !== 'weekdays') err('pages.day must be true, false or "weekdays"');
      if (p.notes !== undefined) {
        const n = p.notes;
        if (Number.isInteger(n)) {
          if (n < 0 || n > MAX_NOTE_PAGES) err(`pages.notes must be from 0 to ${MAX_NOTE_PAGES}`);
        } else if (isObject(n)) {
          for (const key of Object.keys(n)) if (!['style', 'count'].includes(key)) err(`pages.notes: unknown field "${key}" (allowed: style, count)`);
          if (n.style !== undefined && !NOTE_STYLES.includes(n.style)) err(`pages.notes.style must be one of: ${NOTE_STYLES.join(', ')}`);
          if (!Number.isInteger(n.count) || n.count < 0 || n.count > MAX_NOTE_PAGES) err(`pages.notes.count must be a whole number from 0 to ${MAX_NOTE_PAGES}`);
        } else err('pages.notes must be a number of pages, or an object with "style" and "count"');
      }
    }
  }
  for (const key of ['dayStart', 'dayEnd']) {
    if (doc[key] !== undefined && (!Number.isInteger(doc[key]) || doc[key] < 0 || doc[key] > 24)) err(`"${key}" must be a whole hour from 0 to 24`);
  }
  if (Number.isInteger(doc.dayStart) || Number.isInteger(doc.dayEnd)) {
    const s = doc.dayStart ?? 7;
    const e = doc.dayEnd ?? 21;
    if (e <= s) err('"dayEnd" must be later than "dayStart"');
    else if (e - s > 16) err('the day schedule can hold at most 16 hours; lower "dayEnd" or raise "dayStart"');
  }

  // Lists.
  if (doc.habits !== undefined) {
    if (!Array.isArray(doc.habits)) err('"habits" must be a list of names');
    else {
      if (doc.habits.length > MAX_HABITS) err(`"habits" has ${doc.habits.length} names; the limit is ${MAX_HABITS}`);
      doc.habits.forEach((h, i) => {
        if (typeof h !== 'string' || h.trim() === '') err(`habits[${i}] must be non-empty text`);
        else if (charCount(h) > 24) err(`habits[${i}] has ${charCount(h)} characters; the limit is 24`);
      });
    }
  }
  if (doc.goals !== undefined) {
    if (!Array.isArray(doc.goals)) err('"goals" must be a list');
    else {
      if (doc.goals.length > MAX_GOALS) err(`"goals" has ${doc.goals.length} goals; the limit is ${MAX_GOALS}`);
      doc.goals.forEach((g, i) => {
        const at = `goals[${i}]`;
        if (!isObject(g)) return err(`${at} must be an object`);
        for (const key of Object.keys(g)) if (!['title', 'why', 'due', 'steps'].includes(key)) err(`${at}: unknown field "${key}" (allowed: title, why, due, steps)`);
        if (typeof g.title !== 'string' || g.title.trim() === '') err(`${at}.title is required and must be non-empty text`);
        else if (charCount(g.title) > 60) err(`${at}.title has ${charCount(g.title)} characters; the limit is 60`);
        if (g.why !== undefined && (typeof g.why !== 'string' || charCount(g.why) > 240)) err(`${at}.why must be text of at most 240 characters`);
        if (g.due !== undefined && (typeof g.due !== 'string' || !parseDate(g.due))) err(`${at}.due must be a real date as YYYY-MM-DD`);
        if (g.steps !== undefined) {
          if (!Array.isArray(g.steps) || g.steps.length > MAX_STEPS) err(`${at}.steps must be a list of at most ${MAX_STEPS} steps`);
          else g.steps.forEach((s, j) => { if (typeof s !== 'string' || s.trim() === '' || charCount(s) > 80) err(`${at}.steps[${j}] must be text of 1 to 80 characters`); });
        }
      });
    }
  }
  const entries = (key, extra) => {
    const list = doc[key];
    if (list === undefined) return;
    if (!Array.isArray(list)) return err(`"${key}" must be a list`);
    if (list.length > MAX_LIST) err(`"${key}" has ${list.length} entries; the limit is ${MAX_LIST}`);
    list.forEach((e, i) => {
      const at = `${key}[${i}]`;
      if (!isObject(e)) return err(`${at} must be an object`);
      for (const k of Object.keys(e)) if (!['date', 'name', ...extra].includes(k)) err(`${at}: unknown field "${k}" (allowed: date, name, ${extra.join(', ')})`);
      if (typeof e.date !== 'string' || !parseDate(e.date)) err(`${at}.date must be a real date as YYYY-MM-DD`);
      if (typeof e.name !== 'string' || e.name.trim() === '') err(`${at}.name is required and must be non-empty text`);
      else if (charCount(e.name) > 40) err(`${at}.name has ${charCount(e.name)} characters; the limit is 40`);
      for (const k of extra) {
        if (k === 'yearly' && e.yearly !== undefined && typeof e.yearly !== 'boolean') err(`${at}.yearly must be true or false`);
        if (k === 'end' && e.end !== undefined) {
          if (typeof e.end !== 'string' || !parseDate(e.end)) err(`${at}.end must be a real date as YYYY-MM-DD`);
          else if (parseDate(e.date) && parseDate(e.end) < parseDate(e.date)) err(`${at}.end is before its date`);
          else if (parseDate(e.date) && diffDays(parseDate(e.date), parseDate(e.end)) > 60) err(`${at} lasts more than 60 days`);
        }
      }
    });
  };
  entries('holidays', ['yearly']);
  entries('events', ['end']);
  if (doc.countdown !== undefined) {
    const c = doc.countdown;
    if (!isObject(c)) err('"countdown" must be an object with "date" and "label"');
    else {
      for (const key of Object.keys(c)) if (!['date', 'label'].includes(key)) err(`countdown: unknown field "${key}" (allowed: date, label)`);
      if (typeof c.date !== 'string' || !parseDate(c.date)) err('countdown.date must be a real date as YYYY-MM-DD');
      if (typeof c.label !== 'string' || c.label.trim() === '') err('countdown.label is required and must be non-empty text');
      else if (charCount(c.label) > 40) err(`countdown.label has ${charCount(c.label)} characters; the limit is 40`);
    }
  }
  if (doc.labels !== undefined) {
    if (!isObject(doc.labels)) err('"labels" must be an object');
    else {
      for (const [k, v] of Object.entries(doc.labels)) {
        if (!LABEL_KEYS.includes(k)) err(`labels: unknown word "${k}" (allowed: ${LABEL_KEYS.join(', ')})`);
        else if (typeof v !== 'string' || v.trim() === '' || charCount(v) > 40) err(`labels.${k} must be text of 1 to 40 characters`);
      }
    }
  }

  if (!errors.length) {
    const plan = buildPlan(doc);
    if (plan.pages.length > MAX_PAGES) err(`this makes ${plan.pages.length} pages; the limit is ${MAX_PAGES}. Shorten the range or drop the day pages.`);
    else if (plan.pages.length === 0) err('no pages to make: turn on at least one of cover, month, week, day, habits, goals or notes');
    if (plan.pages.length > 160) warnings.push(`this makes ${plan.pages.length} pages. That is a thick stack to print; consider weekly pages without day pages.`);
    if (doc.countdown && parseDate(doc.countdown.date) && parseDate(doc.countdown.date) < plan.range.start) warnings.push('the countdown date is before the planner starts, so no page shows it');
    const habitsOn = doc.pages?.habits === true;
    if (habitsOn && !doc.habits?.length) warnings.push('pages.habits is on but "habits" is empty; the tracker will print six blank columns');
    if (doc.habits?.length && !habitsOn) warnings.push('"habits" is set but pages.habits is off; no tracker will print');
    if (doc.goals?.length && doc.pages?.goals !== true) warnings.push('"goals" is set but pages.goals is off; no goal pages will print');
    if (doc.pages?.day && doc.pages.week === undefined && doc.pages.month === undefined) warnings.push('day pages without week or month pages have nothing to link back to');
    if (doc.booklet && plan.pages.length % 4 !== 0) warnings.push(`the booklet needs a multiple of 4 pages; ${plan.pages.length} pages get ${(4 - (plan.pages.length % 4)) % 4} blank page${(4 - (plan.pages.length % 4)) % 4 === 1 ? '' : 's'} at the end`);
  }
  return { errors, warnings };
}
