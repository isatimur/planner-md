// Page markup. One function per page type; each returns the inside of a page.
// Every user string passes through esc(). Links use ids built from dates only.

import { addDays, diffDays, isWeekend, iso, lastOfMonth, monthKey, names, weekNumber } from './dates.mjs';import { fill } from './labels.mjs';
import { esc } from './text.mjs';

export const MAX_HABIT_COLUMNS = 10;
const BLANK_HABITS = 6;
const PRIORITY_ROWS = 3;

const lines = (n, cls = 'ln') => Array.from({ length: n }, () => `<i class="${cls}"></i>`).join('');

/** Everything a page needs to know about the document. Built once per render. */
export function makeContext(doc, plan, events, labels) {
  const lang = doc.lang || 'en';
  const ids = new Set(plan.pages.map((p) => p.id));
  const siblings = new Map();
  const byType = {};
  for (const p of plan.pages) (byType[p.type] ||= []).push(p);
  for (const list of Object.values(byType)) list.forEach((p, i) => siblings.set(p.id, { prev: list[i - 1]?.id, next: list[i + 1]?.id }));
  const hasWeek = Boolean(plan.options.week);
  const hasDay = Boolean(plan.options.day);
  return {
    doc, plan, lang, ids, siblings, events, L: labels, N: names(lang), hasWeek, hasDay,
    countdown: doc.countdown ? { date: new Date(`${doc.countdown.date}T00:00:00Z`), label: doc.countdown.label } : null,
    dayStart: doc.dayStart ?? 7,
    dayEnd: doc.dayEnd ?? 21,
    habits: (doc.habits || []).slice(0, MAX_HABIT_COLUMNS),
  };
}

const link = (ctx, id, text, cls = '') => (ctx.ids.has(id) ? `<a${cls ? ` class="${cls}"` : ''} href="#${id}">${text}</a>` : '');

/** Small navigation links at the top of a page: up, previous, next. */
function crumbs(ctx, page, upId, upText) {
  const sib = ctx.siblings.get(page.id) || {};
  const parts = [
    upId ? link(ctx, upId, `&uarr; ${esc(upText)}`, 'up') : '',
    sib.prev ? link(ctx, sib.prev, '&lsaquo;', 'prev') : '',
    sib.next ? link(ctx, sib.next, '&rsaquo;', 'next') : '',
  ].filter(Boolean);
  return parts.length ? `<nav class="crumb" aria-label="Page links">${parts.join('')}</nav>` : '';
}

/** "12 days to Wedding" for a date, or '' when the date has passed. */
function countdownText(ctx, date) {
  if (!ctx.countdown) return '';
  const n = diffDays(date, ctx.countdown.date);
  if (n < 0) return '';
  const label = ctx.countdown.label;
  const t = n === 0 ? ctx.L.countdownToday : n === 1 ? ctx.L.countdownOne : ctx.L.countdown;
  return `<p class="cd" dir="auto">${esc(fill(t, { n, label }))}</p>`;
}

const evOf = (ctx, d) => ctx.events.get(iso(d)) || [];
const evLabels = (ctx, d, max = 3) =>
  evOf(ctx, d).slice(0, max).map((e) => `<span class="lab ${e.kind}" dir="auto">${esc(e.name)}</span>`).join('');
const isHoliday = (ctx, d) => evOf(ctx, d).some((e) => e.kind === 'hol');

function header(title, sub, crumb, extra = '') {
  return `<header class="hd"><i class="hd-orn"></i><div class="hd-main"><h2 class="hd-title" dir="auto">${title}</h2>${sub ? `<p class="hd-sub" dir="auto">${sub}</p>` : ''}${extra}</div>${crumb}</header>`;
}

function weekdayHeads(ctx, weekStart) {
  const base = new Date(Date.UTC(2023, 0, 1 + weekStart)); // 1 Jan 2023 is a Sunday
  return Array.from({ length: 7 }, (_, i) => ctx.N.weekday(addDays(base, i), 'short'));
}

// ---------------------------------------------------------------- cover

export function cover(ctx) {
  const { doc, plan, N } = ctx;
  const years = [...new Set([plan.range.start.getUTCFullYear(), plan.range.end.getUTCFullYear()])];
  return `<div class="cover"><i class="orn o1"></i><i class="orn o2"></i><i class="orn o3"></i>
<p class="cv-range" dir="auto">${esc(N.range(plan.range.start, plan.range.end))}</p>
<h1 class="cv-title" dir="auto"><span>${esc(doc.title)}</span></h1>
${doc.subtitle ? `<p class="cv-sub" dir="auto">${esc(doc.subtitle)}</p>` : ''}
<p class="cv-year">${esc(years.join(' / '))}</p>
</div>`;
}

// ---------------------------------------------------------------- month

export function month(ctx, page) {
  const { plan, L, N } = ctx;
  const m = page.month;
  const last = lastOfMonth(m);
  const gridStart = addDays(m, -((m.getUTCDay() - page.weekStart + 7) % 7));
  const rows = Math.ceil((diffDays(gridStart, last) + 1) / 7);
  const heads = weekdayHeads(ctx, page.weekStart);
  const cells = [];
  for (let r = 0; r < rows; r++) {
    const rowStart = addDays(gridStart, r * 7);
    cells.push(link(ctx, `w-${iso(rowStart)}`, String(weekNumber(rowStart)), 'mwk') || `<span class="mwk">${weekNumber(rowStart)}</span>`);
    for (let i = 0; i < 7; i++) {
      const d = addDays(rowStart, i);
      if (d.getUTCMonth() !== m.getUTCMonth()) {
        cells.push('<span class="md pad"></span>');
        continue;
      }
      const inRange = d >= plan.range.start && d <= plan.range.end;
      const cls = ['md', isWeekend(d) ? 'wknd' : '', isHoliday(ctx, d) ? 'hol' : '', inRange ? '' : 'out'].filter(Boolean).join(' ');
      const inner = `<b class="n">${d.getUTCDate()}</b>${evLabels(ctx, d, 2)}`;
      const target = ctx.hasDay && inRange ? `d-${iso(d)}` : `w-${iso(rowStart)}`;
      cells.push(inRange && ctx.ids.has(target) ? `<a class="${cls}" href="#${target}">${inner}</a>` : `<div class="${cls}">${inner}</div>`);
    }
  }
  const key = [];
  for (let d = m; d <= last; d = addDays(d, 1)) {
    if (d < plan.range.start || d > plan.range.end) continue;
    for (const e of evOf(ctx, d)) key.push(`<li class="${e.kind}"><b>${d.getUTCDate()}</b> <span dir="auto">${esc(e.name)}</span></li>`);
  }
  const body = `<div class="mgrid" style="--rows:${rows}"><span class="mh mwk"></span>${heads.map((h) => `<span class="mh">${esc(h)}</span>`).join('')}${cells.join('')}</div>
<div class="mfoot"><section class="mkey"><h3>${esc(L.dates)}</h3><ul>${key.slice(0, 7).join('')}</ul></section><section class="mnotes"><h3>${esc(L.notes)}</h3><div class="pat fill"></div></section></div>`;
  const prevNext = crumbs(ctx, page, ctx.ids.has('cover') ? 'cover' : '', ctx.doc.title);
  return header(esc(N.month(m)), esc(String(m.getUTCFullYear())), prevNext) + `<div class="body" data-clip>${body}</div>`;
}

// ----------------------------------------------------------------- week

function weekHeader(ctx, page) {
  const { week } = page;
  const first = week.days[0];
  const last = week.days[week.days.length - 1];
  const num = weekNumber(week.start);
  const up = `m-${monthKey(first)}`;
  const title = `${esc(ctx.L.week)} <span class="num">${num}</span>`;
  return header(title, esc(ctx.N.range(first, last)), crumbs(ctx, page, up, ctx.L.month), countdownText(ctx, first));
}

function weekFoot(ctx) {
  const prio = Array.from({ length: PRIORITY_ROWS }, () => '<li><i class="chk"></i><i class="ln"></i></li>').join('');
  return `<div class="wfoot"><section class="wprio"><h3>${esc(ctx.L.priorities)}</h3><ol>${prio}</ol></section><section class="wnotes"><h3>${esc(ctx.L.notes)}</h3><div class="pat fill"></div></section></div>`;
}

function dayTarget(ctx, d) {
  return ctx.hasDay ? `d-${iso(d)}` : '';
}

function weekRows(ctx, page) {
  const { week } = page;
  const rows = [];
  for (let i = 0; i < 7; i++) {
    const d = addDays(week.start, i);
    const inRange = week.days.some((x) => x.getTime() === d.getTime());
    const cls = ['wrow', isWeekend(d) ? 'wknd' : '', isHoliday(ctx, d) ? 'hol' : '', inRange ? '' : 'out'].filter(Boolean).join(' ');
    const inner = `<div class="wd"><span class="wdn">${esc(ctx.N.weekday(d, 'long'))}</span><span class="wdl"><b class="n">${d.getUTCDate()}</b><span class="wm">${esc(ctx.N.month(d, 'short'))}</span></span></div><div class="wcell pat">${evLabels(ctx, d, 2)}</div>`;
    const target = inRange ? dayTarget(ctx, d) : '';
    rows.push(target && ctx.ids.has(target) ? `<a class="${cls}" href="#${target}">${inner}</a>` : `<div class="${cls}">${inner}</div>`);
  }
  return rows.join('');
}

function weekColumns(ctx, page) {
  const { week } = page;
  const col = (i, sub = false) => {
    const d = addDays(week.start, i);
    const inRange = week.days.some((x) => x.getTime() === d.getTime());
    const cls = ['wcol', sub ? 'sub' : '', isWeekend(d) ? 'wknd' : '', isHoliday(ctx, d) ? 'hol' : '', inRange ? '' : 'out'].filter(Boolean).join(' ');
    const head = `<div class="wch"><span class="wdn">${esc(ctx.N.weekday(d, 'short'))}</span><b class="n">${d.getUTCDate()}</b>${evLabels(ctx, d, 2)}</div>`;
    const inner = `${head}<div class="wcb pat"></div>`;
    const target = inRange ? dayTarget(ctx, d) : '';
    return target && ctx.ids.has(target) ? `<a class="${cls}" href="#${target}">${inner}</a>` : `<div class="${cls}">${inner}</div>`;
  };
  const wd = (i) => addDays(week.start, i).getUTCDay();
  const out = [];
  for (let i = 0; i < 7; i++) {
    // Pair Saturday and Sunday in one column when they sit side by side.
    if (wd(i) === 6 && i < 6 && wd(i + 1) === 0) {
      out.push(`<div class="wpair">${col(i, true)}${col(i + 1, true)}</div>`);
      i++;
    } else out.push(col(i));
  }
  return out.join('');
}

export function weekPage(ctx, page) {
  const inner = page.layout === 'vertical' ? `<div class="wk-v">${weekColumns(ctx, page)}</div>` : `<div class="wk-h">${weekRows(ctx, page)}</div>`;
  return weekHeader(ctx, page) + `<div class="body" data-clip>${inner}${weekFoot(ctx)}</div>`;
}

// ------------------------------------------------------------------ day

export function dayPage(ctx, page) {
  const { date, week } = page;
  const { L, N } = ctx;
  const up = ctx.ids.has(`w-${iso(week.start)}`) ? `w-${iso(week.start)}` : `m-${monthKey(date)}`;
  const upText = ctx.ids.has(`w-${iso(week.start)}`) ? L.week : L.month;
  const ev = evOf(ctx, date).map((e) => `<li class="${e.kind}" dir="auto">${esc(e.name)}</li>`).join('');
  const hours = [];
  for (let h = ctx.dayStart; h < ctx.dayEnd; h++) hours.push(`<li><b>${String(h).padStart(2, '0')}</b><i class="ln"></i></li>`);
  const todo = Array.from({ length: 7 }, () => '<li><i class="chk"></i><i class="ln"></i></li>').join('');
  const prio = Array.from({ length: PRIORITY_ROWS }, (_, i) => `<li><b>${i + 1}</b><i class="ln"></i></li>`).join('');
  const sub = `${esc(N.weekday(date, 'long'))} <span class="wk">· ${esc(L.week)} ${weekNumber(week.start)}</span>`;
  const head = `<header class="hd"><i class="hd-orn"></i><b class="hd-day">${date.getUTCDate()}</b><div class="hd-main"><h2 class="hd-title" dir="auto">${esc(N.monthYear(date))}</h2><p class="hd-sub">${sub}</p>${countdownText(ctx, date)}</div>${crumbs(ctx, page, up, upText)}</header>`;
  const body = `${ev ? `<ul class="dev">${ev}</ul>` : ''}<div class="dgrid"><section class="dsched"><h3>${esc(L.schedule)}</h3><ol>${hours.join('')}</ol></section>
<div class="dside"><section class="dprio"><h3>${esc(L.priorities)}</h3><ol>${prio}</ol></section><section class="dtodo"><h3>${esc(L.todo)}</h3><ul>${todo}</ul></section><section class="dnotes"><h3>${esc(L.notes)}</h3><div class="pat fill"></div></section></div></div>`;
  return head + `<div class="body" data-clip>${body}</div>`;
}

// --------------------------------------------------------------- habits

export function habitsPage(ctx, page) {
  const { L, N, plan } = ctx;
  const m = page.month;
  const cols = ctx.habits.length || BLANK_HABITS;
  const days = lastOfMonth(m).getUTCDate();
  const heads = ctx.habits.length
    ? ctx.habits.map((h) => `<span class="hn"><span dir="auto">${esc(h)}</span></span>`)
    : Array.from({ length: cols }, () => '<span class="hn blank"><span></span></span>');
  const rows = [];
  for (let n = 1; n <= days; n++) {
    const d = new Date(Date.UTC(m.getUTCFullYear(), m.getUTCMonth(), n));
    const inRange = d >= plan.range.start && d <= plan.range.end;
    const cls = ['hday', isWeekend(d) ? 'wknd' : '', inRange ? '' : 'out'].filter(Boolean).join(' ');
    rows.push(`<span class="${cls}"><b>${n}</b><span>${esc(N.weekday(d, 'narrow'))}</span></span>${Array.from({ length: cols }, () => `<span class="hc ${cls.replace('hday', '')}"><i class="hab"></i></span>`).join('')}`);
  }
  const grid = `<div class="hgrid" style="--cols:${cols};--days:${days}"><span class="hcorner"></span>${heads.join('')}${rows.join('')}</div>`;
  const up = ctx.ids.has(`m-${monthKey(m)}`) ? `m-${monthKey(m)}` : '';
  return header(esc(N.month(m)), `${esc(L.habits)} · ${m.getUTCFullYear()}`, crumbs(ctx, page, up, L.month)) + `<div class="body" data-clip>${grid}</div>`;
}

// ---------------------------------------------------------------- goals

export function goalPage(ctx, page) {
  const { L, N } = ctx;
  const g = page.goal;
  const steps = (g.steps || []).slice(0, 8);
  const rows = Math.max(7, steps.length);
  const stepRows = Array.from({ length: rows }, (_, i) => `<li><i class="chk"></i>${steps[i] ? `<span class="txt" dir="auto">${esc(steps[i])}</span>` : '<i class="ln"></i>'}</li>`).join('');
  const due = g.due ? `${esc(L.due)} ${esc(N.long(new Date(`${g.due}T00:00:00Z`)))}` : '';
  const prog = Array.from({ length: 10 }, (_, i) => `<li><i class="chk"></i><span>${(i + 1) * 10}</span></li>`).join('');
  const why = g.why ? `<p class="txt" dir="auto">${esc(g.why)}</p>` : '<div class="pat fill"></div>';
  const body = `<section class="gwhy"><h3>${esc(L.why)}</h3>${why}</section>
<section class="gsteps"><h3>${esc(L.steps)}</h3><ul>${stepRows}</ul></section>
<section class="gprog"><h3>${esc(L.progress)}</h3><ol>${prog}</ol></section>
<section class="gnotes"><h3>${esc(L.notes)}</h3><div class="pat fill"></div></section>`;
  return header(esc(g.title || L.goal), due, crumbs(ctx, page, ctx.ids.has('cover') ? 'cover' : '', ctx.doc.title)) + `<div class="body" data-clip>${body}</div>`;
}

// ---------------------------------------------------------------- notes

export function notesPage(ctx, page) {
  const { L } = ctx;
  return header(esc(L.notes), `${page.index + 1}`, crumbs(ctx, page, '', '')) + `<div class="body" data-clip><div class="nbody pn-${page.style}"></div></div>`;
}
