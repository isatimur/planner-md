// Build the website assets from the real engine. Never hand-draw a sample.
//   site/examples/<example>.html          every example, in its own theme and paper
//   site/examples/theme-<theme>.html      the showcase example in every theme
//   site/shots/<theme>-<page>.jpg         cover, month, week and habit pages per theme
//   site/shots/feature-<name>.jpg         day, horizontal week, binder and booklet
//   site/sitemap.xml                      the home page plus every example page
// Run: npm run site            (shots need Playwright; skip them with --no-shots)
import { readdirSync, readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildPlanner } from '../skills/planner-md/scripts/lib/render.mjs';
import { validate } from '../skills/planner-md/scripts/lib/validate.mjs';
import { THEME_IDS } from '../skills/planner-md/scripts/themes/index.mjs';

const SITE_URL = 'https://isatimur.github.io/planner-md/';
const SHOWCASE = 'student-term-2027';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const site = path.join(root, 'site');
const exDir = path.join(site, 'examples');
const shotDir = path.join(site, 'shots');
rmSync(exDir, { recursive: true, force: true });
rmSync(shotDir, { recursive: true, force: true });
for (const d of [exDir, shotDir]) mkdirSync(d, { recursive: true });

const load = (name) => {
  const doc = JSON.parse(readFileSync(path.join(root, 'examples', `${name}.json`), 'utf8'));
  const { errors } = validate(doc);
  if (errors.length) throw new Error(`${name}: ${errors.join('; ')}`);
  return doc;
};
const examples = readdirSync(path.join(root, 'examples')).filter((f) => f.endsWith('.json')).map((f) => path.basename(f, '.json')).sort();
if (!examples.includes(SHOWCASE)) throw new Error(`examples/${SHOWCASE}.json is the showcase and must exist`);

const pages = [];
const write = (file, html) => {
  writeFileSync(path.join(exDir, file), html);
  pages.push(file);
};
for (const name of examples) write(`${name}.html`, buildPlanner(load(name)).html);
for (const theme of THEME_IDS) write(`theme-${theme}.html`, buildPlanner(load(SHOWCASE), { theme, paper: 'a5', booklet: false, binder: false }).html);
console.log(`rendered ${pages.length} pages into site/examples/`);

const today = new Date().toISOString().slice(0, 10);
const urls = [`  <url><loc>${SITE_URL}</loc><lastmod>${today}</lastmod></url>`].concat(pages.map((p) => `  <url><loc>${SITE_URL}examples/${p}</loc></url>`));
writeFileSync(
  path.join(site, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`,
);
console.log(`wrote site/sitemap.xml: ${urls.length} URLs`);

if (!process.argv.includes('--no-shots')) {
  const { loadPlaywright, openCard } = await import('./load-playwright.mjs');
  const { chromium } = loadPlaywright();
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1500, height: 1300 }, deviceScaleFactor: 1.3 });
  const shoot = async (htmlFile, selector, target) => {
    await openCard(page, path.join(exDir, htmlFile));
    await page.addStyleTag({ content: '.toc{display:none!important}' });
    const fit = await page.evaluate(() => document.documentElement.dataset.fit);
    if (fit !== 'ok') throw new Error(`${htmlFile}: content is clipped (data-fit=${fit})`);
    const el = await page.$(selector);
    if (!el) throw new Error(`${htmlFile}: nothing matches ${selector}`);
    await el.screenshot({ path: path.join(shotDir, target), type: 'jpeg', quality: 80 });
    console.log(`shot site/shots/${target}`);
  };
  for (const theme of THEME_IDS) {
    for (const type of ['cover', 'month', 'week', 'habits']) await shoot(`theme-${theme}.html`, `.page[data-type="${type}"]`, `${theme}-${type}.jpg`);
  }
  await shoot('weekly-work-planner.html', '.page[data-type="day"]', 'feature-day.jpg');
  await shoot('habit-reset.html', '.page[data-type="week"]', 'feature-week-horizontal.jpg');
  await shoot('wedding-countdown.html', '.page[data-type="week"][data-side="r"]', 'feature-binder.jpg');
  // The third sheet side holds pages 22 and 3 of the 24: a real imposed spread, not a blank pad.
  await shoot('student-term-2027.html', '.sheets > .sheet:nth-child(3)', 'feature-booklet.jpg');
  await browser.close();
}
