// Engine tests: validation, rendering, links, languages, schema agreement.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validate, LIMITS, REQUIRED, MAX_HABITS, MAX_GOALS, MAX_STEPS } from '../skills/planner-md/scripts/lib/validate.mjs';
import { buildPlanner, renderPlanner, renderPreview } from '../skills/planner-md/scripts/lib/render.mjs';
import { langDir, textDir, esc, charCount } from '../skills/planner-md/scripts/lib/text.mjs';
import { PAPERS, PAPER_IDS } from '../skills/planner-md/scripts/lib/papers.mjs';
import { THEMES, THEME_IDS } from '../skills/planner-md/scripts/themes/index.mjs';
import { WEEK_START_IDS } from '../skills/planner-md/scripts/lib/dates.mjs';
import { LABEL_KEYS, labelsFor } from '../skills/planner-md/scripts/lib/labels.mjs';
import { NOTE_STYLES, WEEK_LAYOUTS } from '../skills/planner-md/scripts/lib/plan.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const examples = fs.readdirSync(path.join(root, 'examples')).filter((f) => f.endsWith('.json'));
const load = (f) => JSON.parse(fs.readFileSync(path.join(root, 'examples', f), 'utf8'));
const base = { title: 'Spring', start: '2027-03-01', weeks: 2 };
const errorsOf = (doc) => validate(doc).errors.join('\n');
const build = (doc, opts = {}) => buildPlanner(doc, { webfonts: false, ...opts });

test('there are at least five examples, and every example is valid', () => {
  assert.ok(examples.length >= 5);
  for (const f of examples) assert.deepEqual(validate(load(f)).errors, [], f);
});

test('the examples cover every theme and the main page types', () => {
  const docs = examples.map(load);
  assert.deepEqual([...new Set(docs.map((d) => d.theme))].sort(), [...THEME_IDS].sort());
  assert.ok(docs.some((d) => d.pages.week === 'vertical') && docs.some((d) => d.pages.week === 'horizontal'));
  assert.ok(docs.some((d) => d.pages.day), 'a day page example');
  assert.ok(docs.some((d) => d.pages.habits) && docs.some((d) => d.pages.goals));
  assert.ok(docs.some((d) => d.binder) && docs.some((d) => d.booklet));
  assert.ok(new Set(docs.map((d) => d.paper)).size >= 3, 'three paper sizes');
});

test('validate: required fields, unknown fields, enums, limits', () => {
  assert.deepEqual(validate(base), { errors: [], warnings: [] });
  assert.match(errorsOf({ start: '2027-03-01', weeks: 1 }), /"title" is required/);
  assert.match(errorsOf({ ...base, colour: 'red' }), /unknown field "colour"/);
  assert.match(errorsOf({ ...base, title: 'x'.repeat(81) }), /81 characters; the limit is 80/);
  assert.match(errorsOf({ ...base, theme: 'neon' }), /"theme" is "neon"/);
  assert.match(errorsOf({ ...base, paper: 'a3' }), /"paper" is "a3"/);
  assert.match(errorsOf({ ...base, lang: 'english!' }), /"lang"/);
  assert.match(errorsOf({ ...base, weekStart: 'friday' }), /"weekStart" is "friday"/);
  assert.match(errorsOf({ ...base, binder: 'yes' }), /"binder" must be true or false/);
  assert.match(errorsOf([]), /one JSON object/);
  assert.match(errorsOf(null), /one JSON object/);
});

test('validate: the date range', () => {
  assert.match(errorsOf({ title: 'T' }), /say what the planner covers/);
  assert.match(errorsOf({ title: 'T', start: '2027-03-01' }), /needs one of "end", "weeks" or "months"/);
  assert.match(errorsOf({ title: 'T', start: '2027-02-30', weeks: 1 }), /real date/);
  assert.match(errorsOf({ title: 'T', start: '2027-03-10', end: '2027-03-01' }), /"end" is before "start"/);
  assert.match(errorsOf({ title: 'T', start: '2027-03-01', end: '2027-03-09', weeks: 2 }), /only one of/);
  assert.match(errorsOf({ title: 'T', year: 2027, start: '2027-03-01' }), /use "year" alone/);
  assert.match(errorsOf({ title: 'T', start: '2027-01-01', end: '2028-06-01' }), /limit is 366/);
  assert.match(errorsOf({ title: 'T', start: '2027-01-01', weeks: 60 }), /"weeks"/);
  assert.deepEqual(validate({ title: 'T', year: 2027, pages: { week: 'horizontal' } }).errors, []);
  assert.deepEqual(validate({ title: 'T', start: '2028-02-29', end: '2028-02-29' }).errors, []);
});

test('validate: pages, hours, lists, countdown and labels', () => {
  assert.match(errorsOf({ ...base, pages: { week: 'diagonal' } }), /pages.week/);
  assert.match(errorsOf({ ...base, pages: { day: 'sometimes' } }), /pages.day/);
  assert.match(errorsOf({ ...base, pages: { poster: true } }), /unknown field "poster"/);
  assert.match(errorsOf({ ...base, pages: { notes: { style: 'dots', count: 1 } } }), /pages.notes.style/);
  assert.match(errorsOf({ ...base, pages: { notes: 99 } }), /pages.notes/);
  assert.match(errorsOf({ ...base, pages: { cover: false, month: false, week: false } }), /no pages to make/);
  assert.match(errorsOf({ ...base, dayStart: 12, dayEnd: 9 }), /"dayEnd" must be later/);
  assert.match(errorsOf({ ...base, dayStart: 0, dayEnd: 24 }), /at most 16 hours/);
  assert.match(errorsOf({ ...base, habits: Array(MAX_HABITS + 1).fill('x') }), /limit is 10/);
  assert.match(errorsOf({ ...base, habits: ['x'.repeat(25)] }), /habits\[0\]/);
  assert.match(errorsOf({ ...base, goals: Array(MAX_GOALS + 1).fill({ title: 'x' }) }), /limit is 12/);
  assert.match(errorsOf({ ...base, goals: [{ why: 'x' }] }), /goals\[0\].title is required/);
  assert.match(errorsOf({ ...base, goals: [{ title: 'x', steps: Array(MAX_STEPS + 1).fill('s') }] }), /steps/);
  assert.match(errorsOf({ ...base, goals: [{ title: 'x', due: '2027-99-01' }] }), /goals\[0\].due/);
  assert.match(errorsOf({ ...base, holidays: [{ date: 'x', name: 'N' }] }), /holidays\[0\].date/);
  assert.match(errorsOf({ ...base, holidays: [{ date: '2027-03-01', name: '' }] }), /holidays\[0\].name/);
  assert.match(errorsOf({ ...base, events: [{ date: '2027-03-05', end: '2027-03-01', name: 'N' }] }), /before its date/);
  assert.match(errorsOf({ ...base, events: [{ date: '2027-03-05', name: 'N', colour: 'red' }] }), /unknown field "colour"/);
  assert.match(errorsOf({ ...base, countdown: { date: '2027-03-05' } }), /countdown.label/);
  assert.match(errorsOf({ ...base, labels: { shout: 'HEY' } }), /unknown word "shout"/);
  assert.match(errorsOf({ ...base, labels: { notes: '' } }), /labels.notes/);
});

test('validate: warnings tell the user what will not print', () => {
  const w = (doc) => validate({ ...base, ...doc }).warnings.join('\n');
  assert.match(w({ pages: { habits: true } }), /six blank columns/);
  assert.match(w({ habits: ['Water'] }), /no tracker will print/);
  assert.match(w({ goals: [{ title: 'G' }] }), /no goal pages will print/);
  assert.match(w({ countdown: { date: '2020-01-01', label: 'x' } }), /before the planner starts/);
  assert.match(w({ paper: 'a5', booklet: true, pages: { notes: 1 } }), /multiple of 4 pages; 5 pages get 3 blank pages/);
  assert.match(validate({ title: 'T', year: 2027, pages: { day: true } }).warnings.join(), /thick stack/);
});

test('validate: a booklet needs a half sheet and no binder', () => {
  assert.match(errorsOf({ ...base, booklet: true, paper: 'a4' }), /"booklet" needs "paper"/);
  assert.match(errorsOf({ ...base, booklet: true, binder: true }), /cannot both be on/);
  assert.deepEqual(validate({ ...base, booklet: true, paper: 'half-letter' }).errors, []);
});

test('the page cap stops runaway documents', () => {
  const r = validate({ title: 'T', year: 2027, pages: { day: true, habits: true, notes: 40 } });
  assert.match(r.errors.join(), /limit is 450/);
});

test('limits count characters, not UTF-16 units', () => {
  assert.deepEqual(errorsOf({ ...base, subtitle: '🌱'.repeat(100) }), '');
  assert.match(errorsOf({ ...base, subtitle: '🌱'.repeat(101) }), /subtitle/);
  assert.equal(charCount('🌱🌱'), 2);
});

test('the skill copy of the schema matches schema/, and both match the engine', () => {
  const a = fs.readFileSync(path.join(root, 'schema/planner-md.schema.json'), 'utf8');
  const b = fs.readFileSync(path.join(root, 'skills/planner-md/schema.json'), 'utf8');
  assert.equal(b, a, 'copy schema/planner-md.schema.json to skills/planner-md/schema.json');
  const s = JSON.parse(a);
  const p = s.properties;
  assert.deepEqual(p.theme.enum, THEME_IDS);
  assert.deepEqual(p.paper.enum, PAPER_IDS);
  assert.deepEqual(p.weekStart.enum, WEEK_START_IDS);
  assert.deepEqual(p.pages.properties.week.enum, [false, ...WEEK_LAYOUTS]);
  assert.deepEqual(p.pages.properties.notes.oneOf[1].properties.style.enum, NOTE_STYLES);
  assert.deepEqual(s.required, REQUIRED);
  for (const [k, max] of Object.entries(LIMITS)) assert.equal(p[k].maxLength, max, k);
  assert.equal(p.habits.maxItems, MAX_HABITS);
  assert.equal(p.goals.maxItems, MAX_GOALS);
  assert.equal(p.goals.items.properties.steps.maxItems, MAX_STEPS);
  const documented = p.labels.description;
  for (const k of LABEL_KEYS) assert.ok(documented.includes(k), `schema describes label ${k}`);
  assert.deepEqual(Object.keys(p).filter((k) => k !== '$schema').sort(), validateFieldNames().sort());
});

function validateFieldNames() {
  // Every top-level field the validator accepts, read by probing it.
  const fields = ['title', 'subtitle', 'lang', 'theme', 'paper', 'binder', 'booklet', 'weekStart', 'year', 'start', 'end', 'weeks', 'months', 'pages', 'dayStart', 'dayEnd', 'habits', 'goals', 'holidays', 'events', 'countdown', 'labels'];
  for (const f of fields) assert.doesNotMatch(errorsOf({ ...base, [f]: base[f] ?? undefined }), new RegExp(`unknown field "${f}"`), f);
  return fields;
}

test('render: every theme and paper gives the right sheet size and page count', () => {
  const doc = { title: 'Spring', start: '2027-03-01', weeks: 2, pages: { cover: true, month: true, week: 'vertical', day: 'weekdays', habits: true, goals: true, notes: 1 }, goals: [{ title: 'G' }] };
  for (const theme of THEME_IDS) {
    for (const paper of PAPER_IDS) {
      const { html, pages } = build(doc, { theme, paper });
      const p = PAPERS[paper];
      assert.match(html, new RegExp(`@page\\{size:${p.w}mm ${p.h}mm;margin:0\\}`));
      assert.equal((html.match(/<section class="page /g) || []).length, pages);
      assert.equal(pages, 1 + 1 + 1 + 1 + 2 + 10 + 1, 'cover, goal, month, habits, 2 weeks, 10 days, 1 notes');
      assert.match(html, new RegExp(`class="page theme-${theme} `));
      assert.match(html, /data-fit="pending"/);
    }
  }
});

test('render: options override the document; bad names throw', () => {
  const doc = { ...base, theme: 'bold', paper: 'a4' };
  assert.match(build(doc).html, /theme-bold/);
  assert.match(build(doc, { theme: 'linen', paper: 'letter' }).html, /theme-linen/);
  assert.match(build(doc, { paper: 'letter' }).html, /@page\{size:215.9mm 279.4mm/);
  assert.throws(() => build(base, { theme: 'neon' }), /unknown theme/);
  assert.throws(() => build(base, { paper: 'a3' }), /unknown paper/);
  assert.doesNotMatch(build(base).html, /fonts\.googleapis/);
  assert.match(renderPlanner(base), /fonts\.googleapis/);
});

test('render: month pages have the right rows, week numbers and day numbers', () => {
  const { html } = build({ title: 'T', start: '2027-02-01', months: 1, pages: { cover: false, month: true, week: false } });
  assert.match(html, /--rows:4/, 'February 2027 fills exactly four Monday weeks');
  assert.equal((html.match(/class="md[ "]/g) || []).length, 28);
  assert.match(html, /<span class="mwk">5<\/span>/, 'week 5 starts on 1 February');
  const jan = build({ title: 'T', start: '2027-01-01', months: 1, pages: { cover: false, month: true, week: false } }).html;
  assert.match(jan, /--rows:5/);
  assert.match(jan, /<span class="mwk">53<\/span>/, '1 January 2027 sits in ISO week 53');
  const sunday = build({ title: 'T', start: '2027-02-01', months: 1, weekStart: 'sunday', pages: { cover: false, month: true, week: false } }).html;
  assert.match(sunday, /--rows:5/);
  assert.match(sunday, /<span class="mh">Sun<\/span><span class="mh">Mon<\/span>/);
  const mon = build({ title: 'T', start: '2027-02-01', months: 1, pages: { cover: false, month: true, week: false } }).html;
  assert.match(mon, /<span class="mh">Mon<\/span><span class="mh">Tue<\/span>/);
});

test('render: week layouts differ, and the weekend column pairs Saturday and Sunday', () => {
  const doc = { title: 'T', start: '2027-05-03', weeks: 1, pages: { cover: false, month: false } };
  const h = build({ ...doc, pages: { ...doc.pages, week: 'horizontal' } }).html;
  const v = build({ ...doc, pages: { ...doc.pages, week: 'vertical' } }).html;
  assert.match(h, /class="wk-h"/);
  assert.equal((h.match(/class="wrow/g) || []).length, 7);
  assert.match(v, /class="wk-v"/);
  assert.equal((v.match(/class="wpair"/g) || []).length, 1);
  assert.equal((v.match(/class="wcol/g) || []).length, 7);
  const sun = build({ ...doc, weekStart: 'sunday', pages: { ...doc.pages, week: 'vertical' } }).html;
  assert.equal((sun.match(/class="wpair"/g) || []).length, 0, 'with Sunday first, the two weekend days are apart');
});

test('render: holidays and events show on month, week and day pages; holidays use the accent class', () => {
  const doc = {
    title: 'T', start: '2027-05-03', weeks: 1,
    holidays: [{ date: '2027-05-03', name: 'Bank holiday' }],
    events: [{ date: '2027-05-05', name: 'Design sync' }],
    pages: { cover: false, month: true, week: 'horizontal', day: true },
  };
  const { html } = build(doc);
  assert.ok((html.match(/Bank holiday/g) || []).length >= 4, 'month cell, month key, week row and day banner');
  assert.match(html, /<span class="lab hol" dir="auto">Bank holiday<\/span>/);
  assert.match(html, /<span class="lab ev" dir="auto">Design sync<\/span>/);
  assert.match(html, /<li class="hol" dir="auto">Bank holiday<\/li>/);
});

test('render: links go month -> week -> day and every link has a target', () => {
  const doc = { title: 'T', start: '2027-05-03', weeks: 3, pages: { cover: true, month: true, week: 'horizontal', day: 'weekdays', goals: true, habits: true, notes: 1 }, goals: [{ title: 'G' }] };
  const { html } = build(doc);
  const ids = new Set([...html.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]));
  const hrefs = [...html.matchAll(/href="#([^"]+)"/g)].map((m) => m[1]);
  assert.ok(hrefs.length > 40, `${hrefs.length} links`);
  for (const h of hrefs) assert.ok(ids.has(h), `#${h} has a page`);
  assert.equal(ids.size, (html.match(/<section class="page /g) || []).length, 'every page has a unique id');
  assert.match(html, /<a class="md[^"]*" href="#d-2027-05-04">/, 'a month cell links to its day page');
  assert.match(html, /<a class="wrow[^"]*" href="#d-2027-05-03">/, 'a week row links to its day page');
  assert.match(html, /<a class="up" href="#w-2027-05-03">/, 'a day page links up to its week');
  assert.match(html, /<a class="up" href="#m-2027-05">/, 'a week page links up to its month');
  const noDay = build({ ...doc, pages: { ...doc.pages, day: false } }).html;
  assert.match(noDay, /<a class="md[^"]*" href="#w-2027-05-03">/, 'without day pages a month cell links to its week');
  assert.match(html, /<nav class="toc"/);
});

test('render: the contents bar and the first page links', () => {
  const { html } = build({ title: 'Term', start: '2027-01-04', months: 3, pages: { cover: true, month: true } });
  assert.match(html, /<nav class="toc" aria-label="Contents"><a class="toc-title" href="#cover"/);
  for (const id of ['m-2027-01', 'm-2027-02', 'm-2027-03']) assert.match(html, new RegExp(`<a href="#${id}"`));
});

test('render: countdown text on week and day pages, in the document language', () => {
  const doc = { title: 'T', start: '2027-05-03', weeks: 2, countdown: { date: '2027-05-12', label: 'the release' }, pages: { cover: false, month: false, week: 'horizontal', day: true } };
  const { html } = build(doc);
  assert.match(html, /9 days to the release/);
  assert.match(html, /1 day to the release/, 'the day before');
  assert.match(html, /the release is today/);
  assert.match(build({ ...doc, lang: 'de' }).html, /Noch 9 Tage bis the release/);
  const past = build({ ...doc, countdown: { date: '2027-05-01', label: 'x' } }).html;
  assert.doesNotMatch(past, /class="cd"/);
});

test('render: habit tracker uses the habit names, or six blank columns', () => {
  const doc = { title: 'T', start: '2027-02-01', months: 1, pages: { cover: false, month: false, week: false, habits: true }, habits: ['Water', 'Walk'] };
  const named = build(doc).html;
  assert.match(named, /--cols:2;--days:28/);
  assert.match(named, /<span dir="auto">Water<\/span>/);
  assert.equal((named.match(/class="hab"/g) || []).length, 2 * 28);
  const blank = build({ ...doc, habits: undefined }).html;
  assert.match(blank, /--cols:6;--days:28/);
});

test('render: goal pages use the goal, pad the steps, and show the due date', () => {
  const doc = { title: 'T', start: '2027-02-01', months: 1, pages: { cover: false, month: false, week: false, goals: true }, goals: [{ title: 'Run', why: 'Health', due: '2027-02-28', steps: ['Buy shoes'] }, { title: 'Read' }] };
  const { html, pages } = build(doc);
  assert.equal(pages, 2);
  assert.match(html, /Run<\/h2>/);
  assert.match(html, /<span class="txt" dir="auto">Buy shoes<\/span>/);
  assert.match(html, /Due Sunday, February 28, 2027/);
  assert.equal((html.match(/class="gprog"/g) || []).length, 2);
});

test('render: notes pages use the chosen style; each theme has a default', () => {
  for (const style of NOTE_STYLES) {
    const { html } = build({ title: 'T', start: '2027-02-01', weeks: 1, pages: { cover: false, month: false, week: false, notes: { style, count: 2 } } });
    assert.equal((html.match(new RegExp(`class="nbody pn-${style}"`, 'g')) || []).length, 2);
  }
  const themed = (theme) => build({ title: 'T', start: '2027-02-01', weeks: 1, pages: { cover: false, month: false, week: false, notes: 1 } }, { theme }).html;
  assert.match(themed('dotgrid'), /pn-dot/);
  assert.match(themed('bold'), /pn-grid/);
  assert.match(themed('academic'), /pn-lines/);
});

test('render: day pages show the hours you set', () => {
  const { html } = build({ title: 'T', start: '2027-02-01', weeks: 1, dayStart: 9, dayEnd: 12, pages: { cover: false, month: false, week: false, day: true } });
  const hours = [...html.matchAll(/<li><b>(\d\d)<\/b>/g)].map((m) => m[1]);
  assert.deepEqual(hours.slice(0, 3), ['09', '10', '11']);
  assert.equal(hours.length, 3 * 7);
});

test('render: pages alternate right and left, starting on the right', () => {
  const { html } = build({ title: 'T', start: '2027-02-01', weeks: 3, pages: { cover: true, month: true, week: 'horizontal' } });
  const sides = [...html.matchAll(/data-side="(r|v)" data-type="[a-z]+" data-n="(\d+)"/g)].map((m) => [Number(m[2]), m[1]]);
  assert.ok(sides.length >= 4);
  for (const [n, side] of sides) assert.equal(side, n % 2 === 1 ? 'r' : 'v', `page ${n}`);
});

test('preview: one month, one week and one day per theme, side by side, with no repeated ids', () => {
  const html = renderPreview(load(examples.find((f) => f.includes('wedding'))), { webfonts: false });
  assert.equal((html.match(/<figure class="preview">/g) || []).length, THEME_IDS.length);
  assert.equal((html.match(/<section class="page /g) || []).length, THEME_IDS.length * 3);
  for (const id of THEME_IDS) assert.match(html, new RegExp(`${id} <span>· ${esc(THEMES[id].label)}`));
  assert.doesNotMatch(html, / id="/);
  assert.doesNotMatch(html, /href="#/);
  assert.equal((renderPreview(base, { themes: ['bold'], webfonts: false }).match(/<figure/g) || []).length, 1);
});

test('right-to-left and non-Latin text', () => {
  assert.equal(textDir('مرحبا'), 'rtl');
  assert.equal(textDir('שלום'), 'rtl');
  assert.equal(textDir('123 hello'), 'ltr');
  assert.equal(textDir('123'), 'auto');
  assert.equal(langDir('ar'), 'rtl');
  assert.equal(langDir('fa-IR'), 'rtl');
  assert.equal(langDir('pt-BR'), 'ltr');
  const ar = {
    title: 'مخطط الدراسة', subtitle: 'الفصل الربيعي', lang: 'ar', start: '2027-03-01', weeks: 2,
    events: [{ date: '2027-03-03', name: 'اختبار' }], habits: ['القراءة'],
    pages: { cover: true, month: true, week: 'horizontal', habits: true },
  };
  assert.deepEqual(validate(ar).errors, []);
  const html = build(ar).html;
  assert.match(html, /<html lang="ar" dir="rtl"/);
  assert.match(html, /<h1 class="cv-title" dir="auto"><span>مخطط الدراسة<\/span><\/h1>/);
  assert.match(html, /الأسبوع/, 'printed words follow the language');
  assert.match(html, /\p{Script=Arabic}+<\/h2>/u, 'the month name is Arabic');
  assert.match(html, /اختبار/);
  const jp = build({ title: '学期プランナー', lang: 'ja', start: '2027-04-05', weeks: 1, pages: { cover: true, month: true, week: 'vertical', day: true } }).html;
  assert.match(jp, /<html lang="ja" dir="ltr"/);
  assert.match(jp, /月曜日/);
  assert.match(jp, /やること/);
  const ru = build({ title: 'Учебный план', lang: 'ru', start: '2027-04-05', weeks: 1 }).html;
  assert.match(ru, /Неделя/);
  assert.match(ru, /апрель/);
});

test('labels: a document can rename any printed word', () => {
  assert.equal(labelsFor('en').notes, 'Notes');
  assert.equal(labelsFor('de').notes, 'Notizen');
  assert.equal(labelsFor('xx').notes, 'Notes', 'unknown languages use English');
  assert.equal(labelsFor('en', { notes: 'Jottings' }).notes, 'Jottings');
  const { html } = build({ ...base, labels: { week: 'Wk', notes: 'Jottings' } });
  assert.match(html, /Wk <span class="num">/);
  assert.match(html, /<h3>Jottings<\/h3>/);
});

test('every theme has an id, label, mood, fonts, a notes style and scoped CSS', () => {
  for (const [id, t] of Object.entries(THEMES)) {
    assert.equal(t.id, id);
    for (const k of ['label', 'mood', 'css']) assert.equal(typeof t[k], 'string', `${id}.${k}`);
    assert.ok(Array.isArray(t.fonts) && t.fonts.length >= 2, `${id} pairs two fonts`);
    assert.ok(NOTE_STYLES.includes(t.notes), `${id}.notes`);
    for (const rule of t.css.split('}').map((r) => r.trim()).filter(Boolean)) {
      assert.match(rule, new RegExp(`^\\.theme-${id}`), `${id}: scope every rule to .theme-${id}: ${rule.slice(0, 60)}`);
    }
  }
});

test('the five themes use five different type pairings and colours', () => {
  const fonts = Object.values(THEMES).map((t) => t.fonts.join('|'));
  assert.equal(new Set(fonts).size, THEME_IDS.length);
  const papers = Object.values(THEMES).map((t) => t.css.match(/--paper:(#[0-9a-f]{3,6})/i)?.[1]);
  const accents = Object.values(THEMES).map((t) => t.css.match(/--accent:(#[0-9a-f]{3,6})/i)?.[1]);
  assert.equal(new Set(accents).size, THEME_IDS.length);
  assert.ok(papers.every(Boolean) && accents.every(Boolean));
});
