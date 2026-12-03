// Booklet imposition: saddle-stitch page order, blank padding, and the real HTML.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { imposeBooklet, printedPageCount } from '../skills/planner-md/scripts/lib/plan.mjs';
import { buildPlanner } from '../skills/planner-md/scripts/lib/render.mjs';
import { holePositions, PAPERS } from '../skills/planner-md/scripts/lib/papers.mjs';

test('an 8-page booklet prints as 8|1, 2|7, 6|3, 4|5', () => {
  const sheets = imposeBooklet(8);
  assert.deepEqual(sheets, [
    { front: [8, 1], back: [2, 7] },
    { front: [6, 3], back: [4, 5] },
  ]);
});

test('a 4-page booklet is one sheet: 4|1 on the front, 2|3 on the back', () => {
  assert.deepEqual(imposeBooklet(4), [{ front: [4, 1], back: [2, 3] }]);
});

test('a 12-page booklet has three sheets', () => {
  assert.deepEqual(imposeBooklet(12), [
    { front: [12, 1], back: [2, 11] },
    { front: [10, 3], back: [4, 9] },
    { front: [8, 5], back: [6, 7] },
  ]);
});

test('page counts that are not a multiple of 4 get blank pages at the end', () => {
  const sheets = imposeBooklet(5);
  assert.equal(sheets.length, 2);
  // Pages 6, 7 and 8 do not exist: they print blank (null).
  assert.deepEqual(sheets[0], { front: [null, 1], back: [2, null] });
  assert.deepEqual(sheets[1], { front: [null, 3], back: [4, 5] });
  assert.deepEqual(imposeBooklet(1), [{ front: [null, 1], back: [null, null] }]);
});

test('every page appears exactly once, and the fold keeps the pages in order', () => {
  for (const count of [1, 2, 3, 4, 5, 7, 8, 9, 16, 23, 24, 37, 100]) {
    const n = Math.ceil(count / 4) * 4;
    const seen = [];
    for (const { front, back } of imposeBooklet(count)) {
      seen.push(...front, ...back);
      const [fl, fr] = front;
      const [bl, br] = back;
      // Turn the leaf over: the page behind the right-hand page comes next, the one behind the left-hand page comes before.
      if (fr !== null && bl !== null) assert.equal(bl, fr + 1);
      if (fl !== null && br !== null) assert.equal(br, fl - 1);
      // Outer pages of a sheet side pair up to n + 1 when both exist.
      if (fl !== null && fr !== null) assert.equal(fl + fr, n + 1);
    }
    const real = seen.filter((p) => p !== null).sort((a, b) => a - b);
    assert.deepEqual(real, Array.from({ length: count }, (_, i) => i + 1), `${count} pages`);
    assert.equal(seen.length, n, `${count} pages fill ${n} slots`);
  }
});

test('front sides pair n-2s with 2s+1: the textbook order', () => {
  const n = 16;
  const sheets = imposeBooklet(n);
  sheets.forEach((s, i) => {
    assert.deepEqual(s.front, [n - 2 * i, 2 * i + 1]);
    assert.deepEqual(s.back, [2 * i + 2, n - 2 * i - 1]);
  });
});

test('printed page count: sheet sides for a booklet, pages otherwise', () => {
  assert.equal(printedPageCount(23, false), 23);
  assert.equal(printedPageCount(23, true), 12);
  assert.equal(printedPageCount(8, true), 4);
});

const DOC = { title: 'Booklet', start: '2027-01-04', end: '2027-01-17', pages: { cover: true, month: true, week: 'horizontal', notes: 4 } };

test('the booklet HTML lists sheets in imposition order, with blanks where pages are missing', () => {
  const built = buildPlanner({ ...DOC, paper: 'a5', booklet: true }, { webfonts: false });
  assert.equal(built.pages, 8, 'cover, month, 2 weeks, 4 notes');
  assert.equal(built.sheets, 2);
  assert.equal(built.printed, 4);
  const slots = [...built.html.matchAll(/data-n="(\d+)"|class="blank-page"/g)].map((m) => (m[1] ? Number(m[1]) : null));
  assert.deepEqual(slots, [8, 1, 2, 7, 6, 3, 4, 5]);
  assert.match(built.html, /@page\{size:296mm 210mm;margin:0\}/, 'two A5 pages make a 296 x 210 sheet');
  assert.equal((built.html.match(/class="sheet"/g) || []).length, 4, 'four sheet sides');
  assert.equal((built.html.match(/class="fold"/g) || []).length, 4);
});

test('a short booklet prints blanks', () => {
  const built = buildPlanner({ ...DOC, pages: { ...DOC.pages, notes: 1 }, paper: 'a5', booklet: true }, { webfonts: false });
  assert.equal(built.pages, 5);
  const slots = [...built.html.matchAll(/data-n="(\d+)"|class="blank-page"/g)].map((m) => (m[1] ? Number(m[1]) : null));
  assert.deepEqual(slots, [null, 1, 2, null, null, 3, 4, 5]);
});

test('half-letter booklets print on US Letter landscape', () => {
  const built = buildPlanner({ ...DOC, paper: 'half-letter', booklet: true }, { webfonts: false });
  assert.match(built.html, /@page\{size:279.4mm 215.9mm;margin:0\}/);
  assert.equal(built.sheetName, 'US Letter landscape');
});

test('a booklet needs a half sheet and no binder', () => {
  assert.throws(() => buildPlanner({ ...DOC, booklet: true }, { paper: 'a4', webfonts: false }), /needs paper a5 or half-letter/);
  assert.throws(() => buildPlanner({ ...DOC, booklet: true, binder: true }, { paper: 'a5', webfonts: false }), /cannot have a binder margin/);
});

test('binder pages keep a punch margin on the binding side and print guide rings', () => {
  for (const [id, holes] of [['a4', 4], ['a5', 6], ['letter', 3], ['half-letter', 6]]) {
    const { html } = buildPlanner({ ...DOC, paper: id, binder: true }, { webfonts: false });
    assert.equal((html.match(/class="hole"/g) || []).length, holes * 8, `${id}: ${holes} rings on each of 8 pages`);
    assert.match(html, /class="page theme-washi pg-cover binder" id="cover" data-side="r"/);
    assert.match(html, /data-side="v"/, 'even pages put the margin on the other side');
    const ys = holePositions(PAPERS[id]);
    assert.equal(ys.length, holes);
    assert.ok(Math.abs(ys[0] - (PAPERS[id].h - ys.at(-1))) < 0.02, `${id}: rings sit symmetrically on the page`);
  }
  const plain = buildPlanner(DOC, { webfonts: false }).html;
  assert.doesNotMatch(plain, /class="hole"/);
  assert.doesNotMatch(plain, /pg-cover binder/);
});
