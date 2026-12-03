// Prove the print layout: render every example in every theme on every paper,
// print each to PDF in Chromium, and require the expected page count, the right
// sheet size, and no clipped content. A booklet prints as sheet sides, two
// pages to a side, so its PDF has a quarter of the pages and twice the width.
// Run: npm run print-check [-- outDir]   (needs Playwright, see load-playwright.mjs)
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadPlaywright, openCard, countPdfPages } from './load-playwright.mjs';
import { buildPlanner } from '../skills/planner-md/scripts/lib/render.mjs';
import { validate } from '../skills/planner-md/scripts/lib/validate.mjs';
import { BOOKLET_PAPERS, PAPERS, PAPER_IDS } from '../skills/planner-md/scripts/lib/papers.mjs';
import { THEME_IDS } from '../skills/planner-md/scripts/themes/index.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = process.argv[2] || path.join(root, '.cache', 'print-check');
mkdirSync(outDir, { recursive: true });

const MM_TO_PT = 72 / 25.4;

/** The first MediaBox in a PDF, in points: [width, height]. */
function mediaBox(buf) {
  const m = buf.toString('latin1').match(/\/MediaBox\s*\[\s*([\d.]+)\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)\s*\]/);
  return m ? [Number(m[3]) - Number(m[1]), Number(m[4]) - Number(m[2])] : [0, 0];
}

const examples = readdirSync(path.join(root, 'examples')).filter((f) => f.endsWith('.json')).sort();
if (!examples.length) throw new Error('no examples/*.json to check');

const { chromium } = loadPlaywright();
const browser = await chromium.launch();
const page = await browser.newPage();
let failures = 0;
let total = 0;
for (const file of examples) {
  const doc = JSON.parse(readFileSync(path.join(root, 'examples', file), 'utf8'));
  const { errors } = validate(doc);
  if (errors.length) throw new Error(`${file}: ${errors.join('; ')}`);
  for (const theme of THEME_IDS) {
    for (const paper of PAPER_IDS) {
      const name = `${path.basename(file, '.json')}-${theme}-${paper}`;
      const booklet = Boolean(doc.booklet) && BOOKLET_PAPERS.includes(paper);
      const built = buildPlanner(doc, { theme, paper, booklet, binder: booklet ? false : Boolean(doc.binder) });
      const html = path.join(outDir, `${name}.html`);
      writeFileSync(html, built.html);
      await openCard(page, html);
      await page.emulateMedia({ media: 'print' });
      const fit = await page.evaluate(() => document.documentElement.dataset.fit);
      const pdf = await page.pdf({ path: path.join(outDir, `${name}.pdf`), preferCSSPageSize: true, printBackground: true });
      await page.emulateMedia({ media: 'screen' });
      const pages = countPdfPages(pdf);
      const [w, h] = mediaBox(pdf);
      const wantW = PAPERS[paper].w * (booklet ? 2 : 1) * MM_TO_PT;
      const wantH = PAPERS[paper].h * MM_TO_PT;
      const sizeOk = Math.abs(w - wantW) < 1.5 && Math.abs(h - wantH) < 1.5;
      const ok = pages === built.printed && fit === 'ok' && sizeOk;
      total++;
      if (!ok) failures++;
      console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}: ${pages}/${built.printed} page${built.printed === 1 ? '' : 's'}${booklet ? ' (booklet sheets)' : ''}, ${Math.round(w / MM_TO_PT)}x${Math.round(h / MM_TO_PT)} mm, fit=${fit}`);
    }
  }
}
await browser.close();
console.log(failures ? `${failures} of ${total} layouts failed` : `all ${total} layouts print with the expected pages, sheet size and no clipping (PDFs in ${path.relative(root, outDir) || outDir})`);
process.exit(failures ? 1 : 0);
