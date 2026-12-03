// Every piece of user text must reach the page escaped. Two layers:
//   1. known attack strings in every text field, theme and paper;
//   2. a seeded property test with random hostile text (replay with the seed).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildPlanner, renderPreview } from '../skills/planner-md/scripts/lib/render.mjs';
import { validate } from '../skills/planner-md/scripts/lib/validate.mjs';
import { THEME_IDS } from '../skills/planner-md/scripts/themes/index.mjs';
import { PAPER_IDS } from '../skills/planner-md/scripts/lib/papers.mjs';

const ATTACKS = [
  '<script>alert(1)</script>',
  '<img src=x onerror=alert(1)>',
  '"><svg onload=alert(1)>',
  "'><iframe src=javascript:alert(1)>",
  '</title><script>alert(1)</script>',
  '</style><script>alert(1)</script>',
  '<b onmouseover=alert(1)>bold</b>',
  '&lt;script&gt; already escaped &amp; stays text',
];

/** A document that fills every text field with `text`. */
function docWith(field, text) {
  const doc = {
    title: 'T',
    start: '2027-03-01',
    weeks: 2,
    pages: { cover: true, month: true, week: 'vertical', day: true, habits: true, goals: true, notes: 1 },
    habits: ['H'],
    goals: [{ title: 'G', why: 'W', steps: ['S'] }],
    holidays: [{ date: '2027-03-02', name: 'N' }],
    events: [{ date: '2027-03-03', name: 'E' }],
    countdown: { date: '2027-03-20', label: 'L' },
    labels: {},
  };
  switch (field) {
    case 'title': doc.title = text; break;
    case 'subtitle': doc.subtitle = text; break;
    case 'habit': doc.habits = [text]; break;
    case 'goal.title': doc.goals = [{ title: text }]; break;
    case 'goal.why': doc.goals = [{ title: 'G', why: text }]; break;
    case 'goal.step': doc.goals = [{ title: 'G', steps: [text] }]; break;
    case 'holiday': doc.holidays = [{ date: '2027-03-02', name: text }]; break;
    case 'event': doc.events = [{ date: '2027-03-03', name: text }]; break;
    case 'countdown': doc.countdown = { date: '2027-03-20', label: text }; break;
    case 'label.notes': doc.labels = { notes: text }; break;
    case 'label.week': doc.labels = { week: text }; break;
    case 'label.countdown': doc.labels = { countdown: text, countdownOne: text, countdownToday: text }; break;
    case 'lang': doc.lang = text; break;
    default: throw new Error(field);
  }
  return doc;
}
const FIELDS = ['title', 'subtitle', 'habit', 'goal.title', 'goal.why', 'goal.step', 'holiday', 'event', 'countdown', 'label.notes', 'label.week', 'label.countdown', 'lang'];

/** The only <script> in a page is the fit script; no tag carries an on* handler or an injected element. */
function assertSafe(html, label) {
  assert.equal((html.match(/<script\b/gi) || []).length, 1, `${label}: one script only`);
  assert.equal((html.match(/<style\b/gi) || []).length, 1, `${label}: one style only`);
  // Look at attribute names only: drop quoted values, which hold escaped text.
  for (const [tag] of html.matchAll(/<[a-z][^>]*>/gi)) {
    const bare = tag.replace(/"[^"]*"/g, '""');
    assert.doesNotMatch(bare, /\son[a-z]+\s*=/i, `${label}: event handler attribute in ${tag.slice(0, 80)}`);
    // Read the attributes left to right, so a quoted value is one token and not a nested attribute.
    for (const [, name, value] of tag.matchAll(/\s([a-z-:]+)\s*=\s*("[^"]*"|[^\s>]*)/gi)) {
      if (/^(href|src|action|formaction)$/i.test(name)) assert.doesNotMatch(value.replace(/^"/, '').trim(), /^javascript:/i, `${label}: javascript: URL in ${tag.slice(0, 80)}`);
    }
  }
  assert.doesNotMatch(html, /<(img|svg|iframe|object|embed|link\s+rel="import")\b/i, `${label}: injected tag`);
}

test('attack strings in every text field, theme and paper are escaped', () => {
  for (const attack of ATTACKS) {
    for (const field of FIELDS) {
      const doc = docWith(field, attack);
      for (const theme of THEME_IDS) {
        const paper = PAPER_IDS[(THEME_IDS.indexOf(theme) + FIELDS.indexOf(field)) % PAPER_IDS.length];
        assertSafe(buildPlanner(doc, { theme, paper, webfonts: false }).html, `${field}/${theme}/${paper}: ${attack}`);
      }
    }
  }
});

test('attack text is visible as text, not dropped', () => {
  const html = buildPlanner(docWith('event', ATTACKS[1]), { webfonts: false }).html;
  assert.match(html, /&lt;img src=x onerror=alert\(1\)&gt;/);
  const title = buildPlanner(docWith('title', ATTACKS[4]), { webfonts: false }).html;
  assert.match(title, /<title>&lt;\/title&gt;&lt;script&gt;alert\(1\)&lt;\/script&gt;<\/title>/);
});

test('the lang attribute cannot break out of its quotes', () => {
  const html = buildPlanner({ title: 'T', start: '2027-03-01', weeks: 1, lang: 'en" onload="alert(1)' }, { webfonts: false }).html;
  assert.match(html, /lang="en&quot; onload=&quot;alert\(1\)"/);
  assertSafe(html, 'lang');
  assert.match(validate({ title: 'T', start: '2027-03-01', weeks: 1, lang: 'en" onload="alert(1)' }).errors.join(), /"lang"/);
});

test('dates cannot carry markup: only real calendar dates reach an id or a link', () => {
  const r = validate({ title: 'T', start: '2027-03-01"><script>', weeks: 1 });
  assert.match(r.errors.join(), /real date/);
  const g = validate({ title: 'T', start: '2027-03-01', weeks: 1, events: [{ date: '"><img src=x>', name: 'E' }] });
  assert.match(g.errors.join(), /events\[0\].date/);
});

test('preview escapes too', () => {
  const doc = docWith('title', ATTACKS[0]);
  doc.subtitle = ATTACKS[1];
  doc.events = [{ date: '2027-03-03', name: ATTACKS[2] }];
  assertSafe(renderPreview(doc, { webfonts: false }), 'preview');
});

// mulberry32: small, fast, deterministic.
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const PIECES = ['<', '>', '"', "'", '&', '/', '=', 'script', 'onerror', ' ', '\n', 'مرحبا', 'שלום', '種', '🌱', 'é', 'x', String.fromCharCode(0x202e), String.fromCharCode(0)];

test('property: random hostile text never injects markup', () => {
  const SEED = 20261203;
  const CASES = 120;
  const r = rng(SEED);
  const text = (max) => Array.from({ length: 1 + Math.floor(r() * max) }, () => PIECES[Math.floor(r() * PIECES.length)]).join('');
  for (let i = 0; i < CASES; i++) {
    const doc = {
      title: text(10), subtitle: text(10),
      start: '2027-03-01', weeks: 1,
      pages: { cover: true, month: true, week: i % 2 ? 'vertical' : 'horizontal', day: true, habits: true, goals: true, notes: 1 },
      habits: [text(5), text(5)],
      goals: [{ title: text(5), why: text(12), steps: [text(5)] }],
      holidays: [{ date: '2027-03-02', name: text(6) }],
      events: [{ date: '2027-03-04', name: text(6) }],
      countdown: { date: '2027-03-10', label: text(5) },
      labels: { notes: text(4), priorities: text(4), schedule: text(4) },
    };
    const theme = THEME_IDS[i % THEME_IDS.length];
    try {
      assertSafe(buildPlanner(doc, { theme, webfonts: false }).html, `case ${i}`);
    } catch (e) {
      e.message += `\n(seed ${SEED}, case ${i}, doc ${JSON.stringify(doc)})`;
      throw e;
    }
  }
});
