// CLI tests: run the real entry point as a user would and check exit codes and files.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { VERSION } from '../skills/planner-md/scripts/planner-md.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CLI = path.join(root, 'cli', 'planner-md.mjs');
const ENGINE = path.join(root, 'skills', 'planner-md', 'scripts', 'planner-md.mjs');
const exampleName = (part) => path.join(root, 'examples', fs.readdirSync(path.join(root, 'examples')).find((f) => f.includes(part)));
const example = exampleName('habit');
const booklet = exampleName('student');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'planner-md-cli-'));
const run = (args, bin = CLI) => spawnSync(process.execPath, [bin, ...args], { encoding: 'utf8', cwd: tmp });
const write = (name, value) => {
  const p = path.join(tmp, name);
  fs.writeFileSync(p, typeof value === 'string' ? value : JSON.stringify(value));
  return p;
};

test('help and version', () => {
  const r = run(['help']);
  assert.equal(r.status, 0);
  assert.match(r.stdout, /Usage:/);
  assert.match(r.stdout, /--booklet/);
  assert.equal(run([]).status, 0);
  assert.equal(run(['--version']).stdout.trim(), VERSION);
});

test('the wrapper and the engine inside the skill give the same result', () => {
  assert.equal(run(['themes'], ENGINE).stdout, run(['themes']).stdout);
  const list = JSON.parse(run(['themes', '--json']).stdout);
  assert.equal(list.length, 5);
  assert.ok(list.every((t) => t.id && t.label && t.mood));
});

test('validate: ok exits 0; a bad file exits 1 and lists every problem', () => {
  const ok = run(['validate', example]);
  assert.equal(ok.status, 0, ok.stderr);
  assert.match(ok.stdout, /is valid/);
  const bad = run(['validate', write('bad.json', { title: '', start: '2027-02-30', weeks: 1, theme: 'neon', extra: 1 })]);
  assert.equal(bad.status, 1);
  assert.match(bad.stderr, /4 problems/);
  assert.match(bad.stderr, /how|use|real date|required/);
  const broken = run(['validate', write('broken.json', '{ "title": ')]);
  assert.equal(broken.status, 1);
  assert.match(broken.stderr, /not valid JSON/);
  assert.match(run(['validate', 'missing.json']).stderr, /no such file/);
  const bom = run(['validate', write('bom.json', String.fromCharCode(0xfeff) + '{"title":"T","start":"2027-03-01","weeks":1}')]);
  assert.equal(bom.status, 0, bom.stderr);
});

test('validate prints warnings and still passes', () => {
  const r = run(['validate', write('warn.json', { title: 'T', start: '2027-03-01', weeks: 1, habits: ['Water'] })]);
  assert.equal(r.status, 0);
  assert.match(r.stderr, /warning: "habits" is set but pages.habits is off/);
});

test('render writes the HTML file; theme, paper and binder flags apply', () => {
  const out = path.join(tmp, 'out', 'planner.html');
  const r = run(['render', example, '--theme', 'bold', '--paper', 'letter', '--binder', '--out', out]);
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /theme bold, paper US Letter/);
  assert.match(r.stdout, /10 pages/);
  const html = fs.readFileSync(out, 'utf8');
  assert.match(html, /class="page theme-bold pg-cover binder"/);
  assert.match(html, /@page\{size:215.9mm 279.4mm/);
});

test('render: --booklet imposes pages; --no-booklet turns the JSON setting off', () => {
  const out = path.join(tmp, 'booklet.html');
  const r = run(['render', booklet, '--out', out]);
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /23 pages as a booklet: 6 sheets of A4 landscape, 12 printed sides/);
  assert.match(fs.readFileSync(out, 'utf8'), /@page\{size:296mm 210mm/);
  const flat = path.join(tmp, 'flat.html');
  const f = run(['render', booklet, '--no-booklet', '--paper', 'a4', '--out', flat]);
  assert.equal(f.status, 0, f.stderr);
  assert.match(f.stdout, /23 pages, theme academic, paper A4/);
  const on = run(['render', example, '--booklet', '--out', path.join(tmp, 'x.html')]);
  assert.equal(on.status, 0, on.stderr);
  assert.match(on.stdout, /booklet/);
});

test('render: a booklet on A4 or with a binder is a usage error that says how to fix it', () => {
  const a4 = run(['render', example, '--booklet', '--paper', 'a4']);
  assert.equal(a4.status, 2);
  assert.match(a4.stderr, /needs paper a5 or half-letter/);
  const both = run(['render', example, '--booklet', '--binder']);
  assert.equal(both.status, 2);
  assert.match(both.stderr, /cannot have a binder margin/);
});

test('render defaults the output next to the input file', () => {
  const input = write('plan.json', { title: 'T', start: '2027-03-01', weeks: 1 });
  assert.equal(run(['render', input]).status, 0);
  assert.ok(fs.existsSync(path.join(tmp, 'plan.html')));
  assert.ok(fs.existsSync(input), 'keeps the input');
});

test('preview renders the chosen themes', () => {
  const out = path.join(tmp, 'prev.html');
  const r = run(['preview', example, '--themes', 'washi,bold,linen', '--out', out]);
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /3 theme previews/);
  assert.equal((fs.readFileSync(out, 'utf8').match(/<figure/g) || []).length, 3);
});

test('usage errors exit 2', () => {
  assert.equal(run(['bogus']).status, 2);
  assert.equal(run(['render']).status, 2);
  assert.equal(run(['render', example, '--theme', 'neon']).status, 2);
  assert.equal(run(['render', example, '--paper']).status, 2);
  assert.equal(run(['preview', example, '--themes', 'washi,neon']).status, 2);
  assert.equal(run(['pdf']).status, 2);
});

test('pdf of a missing file exits 1 with a clear message', () => {
  const r = run(['pdf', 'nope.html']);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /no such file/);
});
