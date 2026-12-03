// Render a planner document to one self-contained HTML file.
// Every page is a fixed-size box in millimetres, so what you see is what prints.
// The file also works on screen: month, week and day pages link to each other.

import { esc, langDir } from './text.mjs';
import { labelsFor } from './labels.mjs';
import { BINDER_MARGIN, BOOKLET_PAPERS, BOOKLET_SHEET, DEFAULT_PAPER, PAPERS, PAPER_IDS, holePositions } from './papers.mjs';
import { buildPlan, eventMap, imposeBooklet, printedPageCount } from './plan.mjs';
import { cover, dayPage, goalPage, habitsPage, makeContext, month, notesPage, weekPage } from './pages.mjs';
import { THEMES, THEME_IDS, DEFAULT_THEME } from '../themes/index.mjs';

const BASE_CSS = `
*{box-sizing:border-box;margin:0;padding:0}
html{-webkit-print-color-adjust:exact;print-color-adjust:exact;-webkit-text-size-adjust:100%;scroll-behavior:smooth}
body{background:#cfd0cc;font-family:system-ui,-apple-system,"Segoe UI",sans-serif}
a{color:inherit}
ol,ul{list-style:none}
.toc{position:sticky;top:0;z-index:9;display:flex;gap:6px;flex-wrap:wrap;align-items:center;padding:9px 14px;background:rgba(18,20,26,.94);color:#fff;font:500 13px/1 system-ui,-apple-system,"Segoe UI",sans-serif}
.toc b,.toc .toc-title{font-weight:700;margin-inline-end:8px;letter-spacing:.02em;background:none;padding-inline-start:0}
.toc a{color:#fff;text-decoration:none;padding:6px 11px;border-radius:99px;background:rgba(255,255,255,.14)}
.toc a:hover{background:rgba(255,255,255,.28)}
.toc a:focus-visible{outline:2px solid #ffe566;outline-offset:2px}
.sheets{display:flex;flex-direction:column;align-items:center;gap:28px;padding:28px 12px 56px}
.sheet{position:relative;display:flex;flex:none;box-shadow:0 1px 2px rgba(0,0,0,.1),0 12px 32px rgba(0,0,0,.16)}
.sheet .page{box-shadow:none}
.fold{position:absolute;left:50%;top:0;bottom:0;width:.2mm;background:linear-gradient(#8a8a8a 0 4mm,transparent 4mm calc(100% - 4mm),#8a8a8a calc(100% - 4mm))}
.blank-page{flex:none;background:#fff}
.page{--u:calc(var(--k)*1mm);position:relative;flex:none;width:var(--w);height:var(--h);overflow:hidden;background-color:var(--paper);color:var(--ink);
  font-family:var(--f-body);font-size:calc(var(--k)*8.4pt);line-height:1.3;overflow-wrap:anywhere;
  box-shadow:0 1px 2px rgba(0,0,0,.1),0 12px 32px rgba(0,0,0,.16)}
.inner{position:absolute;inset:0;display:flex;flex-direction:column;--out:calc(var(--u)*10);padding:calc(var(--u)*11) var(--out) calc(var(--u)*7)}
.binder[data-side=r] .inner{padding-inline-start:${BINDER_MARGIN}mm}
.binder[data-side=v] .inner{padding-inline-end:${BINDER_MARGIN}mm}
.holes{position:absolute;top:0;bottom:0;width:0}
.binder[data-side=r] .holes{inset-inline-start:8.5mm}
.binder[data-side=v] .holes{inset-inline-end:8.5mm}
.hole{position:absolute;left:0;width:4mm;height:4mm;margin:-2mm 0 0 -2mm;border:.2mm solid #a9a9a9;border-radius:50%}
.body{flex:1 1 0;min-height:0;display:flex;flex-direction:column;gap:calc(var(--u)*4);margin-top:calc(var(--u)*4)}
.hd{flex:none;position:relative;display:flex;align-items:flex-end;gap:calc(var(--u)*3)}
.hd-orn{display:none}
.hd-main{flex:1;min-width:0}
.hd-title{font-family:var(--f-display);font-size:2.6em;line-height:1.02;padding-bottom:.14em;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.hd-title.long{font-size:1.7em}
.hd-title .num{font-variant-numeric:lining-nums}
.hd-sub{margin-top:.35em;font-size:.95em;color:var(--soft)}
.hd-day{font-family:var(--f-display);font-size:4.6em;line-height:.9;font-weight:inherit}
.cd{margin-top:.4em;font-size:.82em;color:var(--accent);font-weight:600}
.crumb{flex:none;display:flex;gap:calc(var(--u)*1.5);align-items:center;font-size:.8em;color:var(--soft);align-self:flex-start}
.crumb a{max-width:16em;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;text-decoration:none;padding:.15em .5em;border:.15mm solid var(--rule);border-radius:99px;line-height:1.2}
.crumb a:hover{color:var(--ink);border-color:var(--ink)}
.ft{flex:none;display:flex;justify-content:space-between;gap:1em;margin-top:calc(var(--u)*3);font-size:.7em;color:var(--soft);letter-spacing:.06em}
.page[data-side=v] .ft{flex-direction:row-reverse}
.ft .t{overflow:hidden;white-space:nowrap;text-overflow:ellipsis;min-width:0}
h3{font-family:var(--f-label);font-size:.68em;font-weight:600;letter-spacing:.16em;text-transform:uppercase;color:var(--soft);margin-bottom:.55em;flex:none}
.fill{flex:1 1 0;min-height:0}
section{display:flex;flex-direction:column;min-height:0;min-width:0}
.chk,.hab{display:block;flex:none;width:calc(var(--u)*3);height:calc(var(--u)*3);border:calc(var(--u)*.2) solid var(--ink)}
.lab{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;font-size:.64em;line-height:1.15;color:var(--soft);text-align:start}
.lab.hol{color:var(--accent);font-weight:600}
.page .out>*{opacity:.36}

.mgrid{flex:1 1 0;min-height:0;display:grid;grid-template-columns:calc(var(--u)*6) repeat(7,minmax(0,1fr));grid-template-rows:auto repeat(var(--rows),minmax(0,1fr))}
.mh{padding:.45em 0;font-family:var(--f-label);font-size:.66em;letter-spacing:.14em;text-transform:uppercase;text-align:center;color:var(--soft)}
.mwk{display:flex;align-items:flex-start;justify-content:center;padding-top:calc(var(--u)*1.2);font-size:.62em;color:var(--soft);text-decoration:none}
.md{display:flex;flex-direction:column;gap:.18em;min-width:0;min-height:0;overflow:hidden;padding:calc(var(--u)*1) calc(var(--u)*1.2);text-decoration:none;color:inherit}
.md .n{font-family:var(--f-display);font-size:1.25em;line-height:1;font-weight:inherit}
.md.hol .n{color:var(--accent)}
.mfoot{flex:none;height:calc(var(--u)*34);display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:calc(var(--u)*7)}
.mkey ul{font-size:.76em;line-height:1.35;overflow:hidden}
.mkey li b{display:inline-block;min-width:1.6em;font-variant-numeric:tabular-nums}
.mkey li.hol b{color:var(--accent)}
.mkey li span{color:var(--soft)}

.wk-h{flex:1 1 0;min-height:0;display:flex;flex-direction:column}
.wrow{flex:1 1 0;min-height:0;display:grid;grid-template-columns:calc(var(--u)*25) minmax(0,1fr);overflow:hidden;text-decoration:none;color:inherit}
.wrow.wknd{flex-grow:.74}
.wd{display:flex;flex-direction:column;justify-content:center;gap:.1em;padding:0 calc(var(--u)*2);min-width:0}
.wdl{display:flex;align-items:baseline;gap:.5em}
.wd .n{font-family:var(--f-display);font-size:2.1em;line-height:1;font-weight:inherit}
.wdn{font-family:var(--f-label);font-size:.72em;letter-spacing:.1em;text-transform:uppercase;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:var(--soft)}
.wm{font-size:.7em;color:var(--soft)}
.wcell{display:flex;flex-direction:column;align-items:flex-end;gap:.15em;padding:calc(var(--u)*1.4) calc(var(--u)*2);min-width:0;overflow:hidden}
.wrow.hol .n{color:var(--accent)}
.wk-v{flex:1 1 0;min-height:0;display:flex}
.wcol{flex:1 1 0;min-width:0;min-height:0;display:flex;flex-direction:column;overflow:hidden;text-decoration:none;color:inherit}
.wpair{flex:1 1 0;min-width:0;display:flex;flex-direction:column}
.wch{flex:none;display:flex;flex-direction:column;gap:.15em;padding:calc(var(--u)*1.6) calc(var(--u)*1.6) calc(var(--u)*1.2);min-height:calc(var(--u)*17)}
.wch .n{font-family:var(--f-display);font-size:1.9em;line-height:1;font-weight:inherit}
.wcol.sub .wch{min-height:calc(var(--u)*13)}
.wcol.sub .wch .n{font-size:1.4em}
.wcol.hol .n{color:var(--accent)}
.wcb{flex:1 1 0;min-height:0}
.wfoot{flex:none;height:calc(var(--u)*30);display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.25fr);gap:calc(var(--u)*7)}
.rows,.wprio ol,.dprio ol,.dtodo ul,.gsteps ul,.dsched ol{flex:1 1 0;min-height:0;display:flex;flex-direction:column}
.wprio li,.dprio li,.dtodo li,.gsteps li,.dsched li{flex:1 1 0;min-height:0;display:flex;align-items:center;gap:.7em}
.li-fill,.ln{flex:1;align-self:stretch;border-bottom:calc(var(--u)*.14) solid var(--rule);min-width:0}
.dprio li b,.dsched li b{font-family:var(--f-label);font-size:.78em;width:1.7em;color:var(--soft);font-weight:600;flex:none}
.dsched li b{align-self:flex-start;padding-top:.35em}
.txt{font-size:.95em;line-height:1.35;overflow:hidden}
.gsteps .txt{flex:1;align-self:stretch;display:flex;align-items:flex-end;border-bottom:calc(var(--u)*.14) solid var(--rule);padding-bottom:.15em}

.dev{flex:none;display:flex;flex-wrap:wrap;gap:.4em calc(var(--u)*3);font-size:.85em}
.dev li{color:var(--soft)}
.dev li.hol{color:var(--accent);font-weight:600}
.dgrid{flex:1 1 0;min-height:0;display:grid;grid-template-columns:minmax(0,.9fr) minmax(0,1.1fr);gap:calc(var(--u)*7)}
.dside{display:flex;flex-direction:column;gap:calc(var(--u)*5);min-height:0}
.dprio{flex:.62 1 0}
.dtodo{flex:1.5 1 0}
.dnotes{flex:1 1 0}
.dtodo .ln,.dprio .ln{align-self:stretch}

.hgrid{flex:1 1 0;min-height:0;display:grid;grid-template-columns:calc(var(--u)*14) repeat(var(--cols),minmax(0,1fr));grid-template-rows:calc(var(--u)*34) repeat(var(--days),minmax(0,1fr))}
.hn{display:flex;align-items:flex-end;justify-content:center;padding-bottom:calc(var(--u)*1.5);min-width:0;min-height:0;overflow:hidden}
.hn>span{writing-mode:vertical-rl;transform:rotate(180deg);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-height:100%;font-family:var(--f-label);font-size:.78em;letter-spacing:.04em}
.hday{display:flex;align-items:center;justify-content:flex-end;gap:.6em;padding-inline:calc(var(--u)*1.5);font-size:.74em;line-height:1;color:var(--soft);min-height:0;overflow:hidden}
.hday b{font-family:var(--f-display);font-size:1.15em;color:var(--ink);font-weight:inherit}
.hc{display:flex;align-items:center;justify-content:center;min-height:0;overflow:hidden}
.hab{width:calc(var(--u)*2.9);height:calc(var(--u)*2.9)}

.gwhy{flex:none;height:calc(var(--u)*22)}
.gwhy .txt{font-size:1.05em}
.gsteps{flex:1.5 1 0}
.gprog{flex:none}
.gprog ol{display:grid;grid-template-columns:repeat(10,minmax(0,1fr));gap:calc(var(--u)*1.2)}
.gprog li{display:flex;flex-direction:column;align-items:center;gap:.35em;font-size:.66em;color:var(--soft)}
.gprog .chk{width:100%;height:calc(var(--u)*4.5)}
.gnotes{flex:1 1 0}

.nbody{flex:1 1 0;min-height:0}
.pn-dot{background-image:radial-gradient(circle,var(--dot) calc(var(--u)*.17),transparent calc(var(--u)*.22));background-size:calc(var(--u)*5) calc(var(--u)*5);background-position:calc(var(--u)*2.5) calc(var(--u)*2.5)}
.pn-lines{background-image:linear-gradient(to top,var(--rule) calc(var(--u)*.14),transparent calc(var(--u)*.14));background-size:100% calc(var(--u)*7.5);background-position:left bottom}
.pn-grid{background-image:linear-gradient(var(--rule) calc(var(--u)*.12),transparent calc(var(--u)*.12)),linear-gradient(90deg,var(--rule) calc(var(--u)*.12),transparent calc(var(--u)*.12));background-size:calc(var(--u)*5) calc(var(--u)*5)}

.cover{position:relative;flex:1;display:flex;flex-direction:column;min-height:0}
.cover>*{position:relative;z-index:1}
.cover>.orn{position:absolute;z-index:0}
.cv-range{font-family:var(--f-label);font-size:.8em;letter-spacing:.18em;text-transform:uppercase;color:var(--soft)}
.cv-title{margin-top:auto;font-family:var(--f-display);font-size:4.4em;line-height:1;padding-bottom:.14em;display:-webkit-box;-webkit-line-clamp:4;-webkit-box-orient:vertical;overflow:hidden}
.cv-sub{margin-top:.8em;font-size:1.15em;color:var(--soft);max-width:28em}
.cv-year{margin-top:calc(var(--u)*10);font-family:var(--f-label);font-size:1em;letter-spacing:.24em}

.preview-row{display:flex;flex-wrap:wrap;gap:36px 56px;justify-content:center;padding:32px 20px 56px}
.preview{display:flex;flex-direction:column;gap:12px;align-items:center}
.preview .strip{display:flex;gap:18px;align-items:flex-start}
.preview .page{zoom:.46}
.preview figcaption{font:500 15px/1.3 system-ui,-apple-system,"Segoe UI",sans-serif;color:#26282c}
.preview figcaption span{color:#5f6368;font-weight:400}
@media(max-width:760px){.sheets .page,.sheets .sheet{zoom:.6}}
@media print{
  html,body{background:none}
  .toc{display:none}
  .sheets{display:block;padding:0}
  .page,.sheet{box-shadow:none;break-after:page;page-break-after:always}
  .sheets>:last-child{break-after:auto;page-break-after:auto}
  .sheets .page,.sheets .sheet{zoom:1}
}`;

// Mark the document when anything is clipped: data-fit="ok" or "overflow".
const FIT_SCRIPT = `(function(){function fit(){var bad=0;document.querySelectorAll('[data-clip]').forEach(function(e){if(e.scrollHeight>e.clientHeight+1||e.scrollWidth>e.clientWidth+1)bad++;});document.documentElement.setAttribute('data-fit',bad?'overflow':'ok');}
fit();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fit);addEventListener('load',fit);addEventListener('beforeprint',fit);})();`;

function pickTheme(id) {
  const theme = THEMES[id];
  if (!theme) throw new Error(`unknown theme "${id}"; use one of: ${THEME_IDS.join(', ')}`);
  return theme;
}

function pickPaper(id) {
  const paper = PAPERS[id];
  if (!paper) throw new Error(`unknown paper "${id}"; use one of: ${PAPER_IDS.join(', ')}`);
  return paper;
}

function fontLink(themes) {
  const families = [...new Set(themes.flatMap((t) => t.fonts || []))];
  if (!families.length) return '';
  return `<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?${families.map((f) => `family=${f}`).join('&amp;')}&amp;display=swap">`;
}

const BUILDERS = { month, week: weekPage, day: dayPage, habits: habitsPage, goal: goalPage, notes: notesPage };

/** One page as a <section>. The first page is on the right, as in a bound book. */
function pageHtml(ctx, page, { theme, paper, binder }) {
  const k = (paper.w / 148).toFixed(4);
  const side = page.number % 2 === 1 ? 'r' : 'v';
  const isCover = page.type === 'cover';
  const inner = isCover ? cover(ctx) : BUILDERS[page.type](ctx, page);
  const foot = isCover
    ? ''
    : `<footer class="ft"><span class="t" dir="auto">${esc(ctx.doc.title)}</span><span class="pg">${page.number}</span></footer>`;
  const holes = binder
    ? `<div class="holes" aria-hidden="true">${holePositions(paper).map((y) => `<i class="hole" style="top:${y}mm"></i>`).join('')}</div>`
    : '';
  const cls = ['page', `theme-${theme.id}`, `pg-${page.type}`, binder ? 'binder' : ''].filter(Boolean).join(' ');
  const idAttr = ctx.ids.has(page.id) ? ` id="${page.id}"` : '';
  return `<section class="${cls}"${idAttr} data-side="${side}" data-type="${page.type}" data-n="${page.number}" style="--w:${paper.w}mm;--h:${paper.h}mm;--k:${k}"><div class="inner"${isCover ? '' : ' data-clip'}>${inner}${foot}</div>${holes}</section>`;
}

function longTitles(html) {
  return html.replace(/<h2 class="hd-title" dir="auto">([^<]*)(?:<span class="num">[^<]*<\/span>)?/g, (m, t) => (t.length > 22 ? m.replace('class="hd-title"', 'class="hd-title long"') : m));
}

function tocHtml(plan, ctx) {
  let items = plan.pages.filter((p) => p.type === 'month').map((p) => [p.id, ctx.N.month(p.month, 'short')]);
  if (!items.length) items = plan.pages.filter((p) => p.type === 'week').slice(0, 14).map((p) => [p.id, `${ctx.L.week} ${p.number}`]);
  const first = (type, text) => {
    const p = plan.pages.find((x) => x.type === type);
    return p ? [[p.id, text]] : [];
  };
  const all = [...first('goal', ctx.L.goals), ...items, ...first('notes', ctx.L.notes)];
  if (all.length < 2) return '';
  const cover = plan.pages.find((p) => p.type === 'cover');
  const title = cover ? `<a class="toc-title" href="#cover" dir="auto">${esc(ctx.doc.title)}</a>` : `<b dir="auto">${esc(ctx.doc.title)}</b>`;
  return `<nav class="toc" aria-label="Contents">${title}${all.map(([id, t]) => `<a href="#${id}" dir="auto">${esc(t)}</a>`).join('')}</nav>`;
}

function documentHtml({ doc, themes, paper, body, webfonts, pageCss, toc = '' }) {
  const lang = doc.lang || 'en';
  return `<!doctype html>
<html lang="${esc(lang)}" dir="${langDir(lang)}" data-fit="pending">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(doc.title)}</title>
${webfonts ? fontLink(themes) : ''}
<style>
@page{size:${pageCss};margin:0}
${BASE_CSS}
${themes.map((t) => t.css).join('\n')}
</style>
</head>
<body>
${toc}
${body}
<script>${FIT_SCRIPT}</script>
</body>
</html>
`;
}

/**
 * Build a planner. Options override the document: theme, paper, binder, booklet.
 * Returns { html, pages, printed, sheets } where printed is the PDF page count.
 */
export function buildPlanner(doc, { theme, paper, binder, booklet, webfonts = true } = {}) {
  const t = pickTheme(theme || doc.theme || DEFAULT_THEME);
  const paperId = paper || doc.paper || DEFAULT_PAPER;
  const p = pickPaper(paperId);
  const wantBinder = binder ?? Boolean(doc.binder);
  const wantBooklet = booklet ?? Boolean(doc.booklet);
  if (wantBooklet && wantBinder) throw new Error('a booklet cannot have a binder margin; turn one of them off');
  if (wantBooklet && !BOOKLET_PAPERS.includes(paperId)) {
    throw new Error(`a booklet needs paper ${BOOKLET_PAPERS.join(' or ')}; "${paperId}" is not a half sheet`);
  }
  const plan = buildPlan(doc, { defaultNotesStyle: t.notes });
  const ctx = makeContext(doc, plan, eventMap(doc, plan.range), labelsFor(doc.lang, doc.labels));
  const html = (page) => longTitles(pageHtml(ctx, page, { theme: t, paper: p, binder: wantBinder }));
  let body;
  let pageCss = `${p.w}mm ${p.h}mm`;
  let sheets = 0;
  if (wantBooklet) {
    const byNumber = new Map(plan.pages.map((pg) => [pg.number, pg]));
    const blank = `<div class="blank-page" style="width:${p.w}mm;height:${p.h}mm"></div>`;
    const slot = (n) => (n ? html(byNumber.get(n)) : blank);
    const side = (pair) => `<div class="sheet" style="width:${p.w * 2}mm;height:${p.h}mm">${slot(pair[0])}${slot(pair[1])}<i class="fold"></i></div>`;
    const imposed = imposeBooklet(plan.pages.length);
    sheets = imposed.length;
    body = `<main class="sheets">${imposed.map((s) => side(s.front) + side(s.back)).join('\n')}</main>`;
    pageCss = `${p.w * 2}mm ${p.h}mm`;
  } else {
    body = `<main class="sheets">${plan.pages.map(html).join('\n')}</main>`;
  }
  return {
    html: documentHtml({ doc, themes: [t], paper: p, body, webfonts, pageCss, toc: tocHtml(plan, ctx) }),
    pages: plan.pages.length,
    printed: printedPageCount(plan.pages.length, wantBooklet),
    sheets,
    plan,
    sheetName: wantBooklet ? BOOKLET_SHEET[paperId] : '',
  };
}

/** The HTML of one print-ready planner. */
export function renderPlanner(doc, options = {}) {
  return buildPlanner(doc, options).html;
}

/** One month, one week and one day in each theme, side by side, for the user to pick one. */
export function renderPreview(doc, { themes = THEME_IDS, paper, binder = false, webfonts = true } = {}) {
  const list = themes.map(pickTheme);
  const paperId = paper || doc.paper || DEFAULT_PAPER;
  const p = pickPaper(paperId);
  const figures = list.map((t) => {
    const plan = buildPlan(doc, { defaultNotesStyle: t.notes });
    const ctx = makeContext(doc, plan, eventMap(doc, plan.range), labelsFor(doc.lang, doc.labels));
    ctx.ids = new Set(); // no links: the same ids would repeat in every figure
    const dayPlan = buildPlan({ ...doc, pages: { ...(doc.pages || {}), cover: false, month: true, week: doc.pages?.week || 'horizontal', day: true } }, { defaultNotesStyle: t.notes });
    const pick = ['month', 'week', 'day'].map((type) => dayPlan.pages.find((pg) => pg.type === type)).filter(Boolean);
    const strip = pick.map((pg, i) => pageHtml(ctx, { ...pg, number: i + 1 }, { theme: t, paper: p, binder }).replace(/ id="[^"]*"/, '')).join('');
    return `<figure class="preview"><div class="strip">${strip}</div><figcaption>${esc(t.id)} <span>· ${esc(t.label)}</span></figcaption></figure>`;
  });
  const body = `<main class="preview-row">${figures.join('\n')}</main>`;
  return documentHtml({ doc, themes: list, paper: p, body, webfonts, pageCss: `${p.w}mm ${p.h}mm` });
}
