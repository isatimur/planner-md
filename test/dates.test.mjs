// Calendar maths: real dates, ISO weeks, ranges, week starts and locale names.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseDate, iso, isoWeek, weekNumber, startOfWeek, resolveRange, names, diffDays, WEEK_STARTS } from '../skills/planner-md/scripts/lib/dates.mjs';
import { buildPlan, eventMap } from '../skills/planner-md/scripts/lib/plan.mjs';

const d = (s) => parseDate(s);

test('parseDate accepts real dates only', () => {
  assert.equal(iso(d('2028-02-29')), '2028-02-29');
  assert.equal(d('2027-02-29'), null, '2027 is not a leap year');
  assert.equal(d('2027-13-01'), null);
  assert.equal(d('2027-4-1'), null);
  assert.equal(d('tomorrow'), null);
  assert.equal(d(undefined), null);
});

test('ISO week numbers match the standard, including year edges', () => {
  const cases = [
    ['2027-01-01', 2026, 53], // Friday: still the last week of 2026
    ['2027-01-03', 2026, 53],
    ['2027-01-04', 2027, 1],
    ['2026-12-28', 2026, 53],
    ['2024-12-30', 2025, 1], // Monday that belongs to week 1 of 2025
    ['2021-01-03', 2020, 53],
    ['2020-12-31', 2020, 53],
    ['2026-01-01', 2026, 1],
    ['2027-12-31', 2027, 52],
    ['2028-01-02', 2027, 52],
    ['2028-01-03', 2028, 1],
    ['2027-06-15', 2027, 24],
  ];
  for (const [date, year, week] of cases) assert.deepEqual(isoWeek(d(date)), { year, week }, date);
});

test('the printed week number follows the week, whichever day it starts on', () => {
  // Monday week: the ISO week itself.
  assert.equal(weekNumber(d('2027-01-04')), 1);
  // Sunday week 3 Jan to 9 Jan holds Monday 4 Jan, so it is week 1 as well.
  assert.equal(weekNumber(d('2027-01-03')), 1);
  // Saturday week 2 Jan to 8 Jan holds Monday 4 Jan too.
  assert.equal(weekNumber(d('2027-01-02')), 1);
  assert.equal(weekNumber(d('2026-12-27')), 53);
});

test('startOfWeek honours the week start', () => {
  const wed = d('2027-01-06');
  assert.equal(iso(startOfWeek(wed, WEEK_STARTS.monday)), '2027-01-04');
  assert.equal(iso(startOfWeek(wed, WEEK_STARTS.sunday)), '2027-01-03');
  assert.equal(iso(startOfWeek(wed, WEEK_STARTS.saturday)), '2027-01-02');
  assert.equal(iso(startOfWeek(d('2027-01-04'), WEEK_STARTS.monday)), '2027-01-04');
});

test('resolveRange: year, end, weeks and months', () => {
  const r = (doc) => { const x = resolveRange(doc); return x && `${iso(x.start)}..${iso(x.end)}`; };
  assert.equal(r({ year: 2027 }), '2027-01-01..2027-12-31');
  assert.equal(r({ start: '2027-02-01', end: '2027-02-10' }), '2027-02-01..2027-02-10');
  assert.equal(r({ start: '2027-02-01', weeks: 2 }), '2027-02-01..2027-02-14');
  assert.equal(r({ start: '2027-02-01', months: 1 }), '2027-02-01..2027-02-28');
  assert.equal(r({ start: '2028-02-01', months: 1 }), '2028-02-01..2028-02-29');
  assert.equal(r({ start: '2027-01-31', months: 2 }), '2027-01-31..2027-03-30');
  assert.equal(r({ start: '2027-11-15', months: 3 }), '2027-11-15..2028-02-14');
  assert.equal(r({ start: '2027-02-01' }), null);
});

test('daylight saving does not shift days', () => {
  // The UK clocks change on 28 March 2027. Day counts stay whole.
  assert.equal(diffDays(d('2027-03-27'), d('2027-03-29')), 2);
  const plan = buildPlan({ title: 'T', start: '2027-03-22', end: '2027-04-04', pages: { week: 'horizontal', month: false, cover: false } });
  assert.deepEqual(plan.pages.map((p) => p.id), ['w-2027-03-22', 'w-2027-03-29']);
});

test('locale month and weekday names come from Intl', () => {
  const day = d('2027-01-04'); // a Monday
  assert.equal(names('en').weekday(day), 'Monday');
  assert.equal(names('de').weekday(day), 'Montag');
  assert.equal(names('fr').month(day), 'janvier');
  assert.equal(names('es').month(d('2027-03-01')), 'marzo');
  assert.equal(names('pt-BR').weekday(day, 'short').toLowerCase().startsWith('seg'), true);
  assert.match(names('ja').weekday(day), /月曜日/);
  assert.match(names('ar').month(day), /\p{Script=Arabic}/u);
  assert.equal(names('xx-invalid-tag-!!').month(day), 'January', 'bad tags fall back to English');
});

test('the plan: pages in order, weeks inside the range, partial weeks kept', () => {
  const doc = { title: 'T', start: '2027-01-27', end: '2027-02-10', pages: { cover: true, month: true, week: 'horizontal', day: false, goals: false, habits: true, notes: 1 } };
  const plan = buildPlan(doc);
  assert.deepEqual(
    plan.pages.map((p) => p.id),
    ['cover', 'm-2027-01', 'h-2027-01', 'w-2027-01-25', 'm-2027-02', 'h-2027-02', 'w-2027-02-01', 'w-2027-02-08', 'n-1'],
  );
  assert.deepEqual(plan.pages.map((p) => p.number), [1, 2, 3, 4, 5, 6, 7, 8, 9]);
  const firstWeek = plan.pages.find((p) => p.id === 'w-2027-01-25');
  assert.equal(iso(firstWeek.week.days[0]), '2027-01-27', 'days before the start are left out');
  const lastWeek = plan.pages.find((p) => p.id === 'w-2027-02-08');
  assert.equal(iso(lastWeek.week.days.at(-1)), '2027-02-10');
});

test('the plan: day pages follow their week; weekdays skips the weekend', () => {
  const doc = { title: 'T', start: '2027-05-03', weeks: 1, pages: { cover: false, month: false, week: 'vertical', day: 'weekdays' } };
  const ids = buildPlan(doc).pages.map((p) => p.id);
  assert.deepEqual(ids, ['w-2027-05-03', 'd-2027-05-03', 'd-2027-05-04', 'd-2027-05-05', 'd-2027-05-06', 'd-2027-05-07']);
  const all = buildPlan({ ...doc, pages: { ...doc.pages, day: true } }).pages.filter((p) => p.type === 'day');
  assert.equal(all.length, 7);
});

test('a whole year has 53 weekly pages and 12 months with a Monday start', () => {
  const plan = buildPlan({ title: 'T', year: 2027, pages: { cover: false, month: true, week: 'horizontal' } });
  assert.equal(plan.pages.filter((p) => p.type === 'month').length, 12);
  assert.equal(plan.pages.filter((p) => p.type === 'week').length, 53);
});

test('holidays repeat yearly; events span days', () => {
  const doc = {
    title: 'T', start: '2027-12-20', end: '2028-01-05',
    holidays: [{ date: '2020-12-25', name: 'Christmas', yearly: true }, { date: '2028-01-01', name: 'New Year' }],
    events: [{ date: '2027-12-28', end: '2027-12-30', name: 'Trip' }],
  };
  const range = { start: d(doc.start), end: d(doc.end) };
  const map = eventMap(doc, range);
  assert.deepEqual(map.get('2027-12-25'), [{ name: 'Christmas', kind: 'hol' }]);
  assert.equal(map.get('2028-01-01').length, 1);
  assert.equal(map.get('2027-12-29')[0].name, 'Trip');
  assert.equal(map.get('2027-12-31'), undefined);
});
