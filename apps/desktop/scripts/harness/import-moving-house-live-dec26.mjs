// EXPORT: MOVING HOUSE, THROUGH HER OWN DOOR (Fable, Dec 26, 10:16 pm: "how long does it take, what does the app say"). The files of helpers/moving-house.mjs are written to
// disk and chosen through the screens' own inputs: Import a Draft for the drafts, scripts, e-books and the Scrivener project, Import a Folder of Notes for the notes. For each:
// how long until the screen shows what it would make, and every line it says. Then the Word novel is made, and her first two chapters are looked at on the Page.
// Checks: M1 to M14 each file is offered (not refused) with her chapters; M15 a long novel of each kind is read soon; M16 the made Page shows her breaks and her verse, and no
// backslash; M17 nothing is asked of another host; M18 where the screen says a blank line comes in as three stars, the three stand on one line. Frames of the screens go with the run. Run: node scripts/harness/import-moving-house-live-dec26.mjs (from apps/desktop,
// after pnpm build:web).
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import * as H from './helpers/moving-house.mjs';

Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const require = createRequire(import.meta.url);
const ts = require('typescript');
const HERE = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.resolve(HERE, '..', '..', 'src');
const J = (v) => JSON.stringify(v);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const NAMES = ['M1', 'M2', 'M3', 'M4', 'M5', 'M6', 'M7', 'M8', 'M9', 'M10', 'M11', 'M12', 'M13', 'M14', 'M15', 'M16', 'M17', 'M18'];
const checks = new Map();
const ok = (name, pass, detail = '') => { checks.set(name, !!pass); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass ? '' : '  :: ' + (typeof detail === 'string' ? detail : J(detail)).slice(0, 900)}`); };
const FRAMES = process.env.WS_FRAMES || (process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : '');
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'wz-house-'));

// (the app's own e-book is made by the app's own writer)
const cache = new Map();
function load(file) {
  if (cache.has(file)) return cache.get(file).exports;
  const out = ts.transpileModule(fs.readFileSync(file, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, esModuleInterop: true } }).outputText;
  const m = { exports: {} }; cache.set(file, m);
  new Function('require', 'module', 'exports', out)((p) => { if (!p.startsWith('.')) return require(p); const at = path.resolve(path.dirname(file), p); return load([`${at}.ts`, path.join(at, 'index.ts')].find((f) => fs.existsSync(f)) ?? at); }, m, m.exports);
  return m.exports;
}
const { epubFile } = load(path.join(SRC, 'store', 'epubFile.ts'));

const put = (name, bytes) => { const f = path.join(TMP, name); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, bytes); return f; };
const FILES = [
  ['M1', 'word', put('The Salt Road.docx', H.word()), H.CHAPTERS],
  ['M2', 'plain', put('salt road final.docx', H.plain()), ['CHAPTER ONE', 'CHAPTER TWO', 'THE LIGHTHOUSE', '4']],
  ['M3', 'edited', put('salt road - edited.docx', H.edited()), [H.CHAPTERS[0]]],
  ['M4', 'gdocs', put('gdocs/The Salt Road.docx', H.gdocs()), H.CHAPTERS.slice(0, 2)],
  ['M5', 'gdocsWeb', put('TheSaltRoad.zip', H.gdocsWeb()), H.CHAPTERS.slice(0, 2)],
  ['M6', 'scriv', put('Harbor Lights.zip', H.scriv()), null],
  ['M7', 'fdx', put('The Salt Road.fdx', H.fdx()), null],
  ['M8', 'fountain', put('The Salt Road.fountain', H.fountain()), ['Act One', 'Act Two']],
  ['M9', 'rtf', put('saltroad.rtf', H.rtf()), ['Chapter One', 'Chapter Two']],
  ['M10', 'txt', put('saltroad.txt', H.txtBlank()), ['CHAPTER 1', 'CHAPTER 2']],
  ['M11', 'txtIndent', put('saltroad2.txt', H.txtIndent()), ['CHAPTER 1', 'CHAPTER 2']],
  ['M13', 'epub', put('The Salt Road.epub', H.epub()), H.CHAPTERS],
  ['M14', 'epubOwn', put('The Salt Road (Wrizo).epub', H.epubOwn(epubFile)), H.CHAPTERS.slice(0, 2)],
];
const NOTES = path.join(TMP, 'Salt Road Notes');
for (const n of H.notes()) put(path.join('Salt Road Notes', n.path), n.path.endsWith('.png') ? H.PNG : n.text);

// long novels, 30 chapters of about 4,000 words, in the three kinds a whole book mostly comes as
const SENTENCE = `${H.WORDS.one} ${H.WORDS.afterBreak} ${H.WORDS.two} ${H.WORDS.three}`;
const paragraphs = (k) => Array.from({ length: 50 }, (_, i) => `${SENTENCE} (${k}.${i})`);
const longDocx = () => {
  const xml = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const p = (s, style = '') => `<w:p>${style ? `<w:pPr><w:pStyle w:val="${style}"/></w:pPr>` : ''}<w:r><w:t xml:space="preserve">${xml(s)}</w:t></w:r></w:p>`;
  const body = Array.from({ length: 30 }, (_, k) => p(`Chapter ${k + 1}`, 'Heading1') + paragraphs(k).map((s) => p(s)).join('')).join('');
  const enc = (s) => new TextEncoder().encode(s);
  return zipOfMap([['_rels/.rels', enc('<?xml version="1.0"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>')],
    ['word/document.xml', enc(`<?xml version="1.0"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${body}</w:body></w:document>`)]]);
};
const longTxt = () => {
  const wrap = (s) => { const out = []; let line = ''; for (const w of s.split(' ')) { if (line && line.length + 1 + w.length > 68) { out.push(line); line = w; } else line = line ? `${line} ${w}` : w; } out.push(line); return out; };
  return new TextEncoder().encode(Array.from({ length: 30 }, (_, k) => [`CHAPTER ${k + 1}`, '', ...paragraphs(k).flatMap((s) => [...wrap(s), ''])].join('\r\n')).join('\r\n'));
};
const longEpub = () => epubFile({ seed: 'long', title: 'Long', author: '', images: [], chapters: Array.from({ length: 30 }, (_, k) => ({ body: `<h1>Chapter ${k + 1}</h1>${paragraphs(k).map((s) => `<p>${s}</p>`).join('')}`, toc: `Chapter ${k + 1}`, level: 0 })) }, new Date('2026-12-26T00:00:00Z'));
const { zipStore } = load(path.join(SRC, 'store', 'zipStore.ts'));
function zipOfMap(entries) { return zipStore(entries.map(([name, data]) => ({ name, data }))); }
const LONG = [['docx', put('long/Long.docx', longDocx())], ['txt', put('long/Long.txt', longTxt())], ['epub', put('long/Long.epub', longEpub())]];

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const until = (cond, label, timeout = 20000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
  const at = (sel) => ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return r.width ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()`);
  const press = async (sel, wait = 600) => { let p = null; for (let i = 0; i < 20 && !p; i += 1) { p = await at(sel); if (!p) await sleep(200); } if (!p) { console.log(`absent: ${sel}`); return false; } await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(wait); return true; };
  const frame = async (name) => { if (!FRAMES) return; const shot = await app.cdp('Page.captureScreenshot', { format: 'png' }); const data = shot.data ?? shot.result?.data; fs.mkdirSync(FRAMES, { recursive: true }); fs.writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from(data, 'base64')); };
  const give = async (selector, file) => {
    const doc = await app.cdp('DOM.getDocument', { depth: -1 });
    const node = await app.cdp('DOM.querySelector', { nodeId: doc.root?.nodeId ?? doc.result.root.nodeId, selector });
    const nodeId = node.nodeId ?? node.result?.nodeId;
    if (!nodeId) return false;
    await app.cdp('DOM.setFileInputFiles', { nodeId, files: [file] });
    return true;
  };
  const texts = (root) => ev(`(() => { const w = document.querySelector(${J(root)}); if (!w) return null; const t = (s) => [...w.querySelectorAll(s)].map((e) => e.textContent.replace(/\\s+/g, ' ').trim());
    return { yours: t('[data-file-yours] li, [data-scriv-yours] li'), behind: t('[data-file-behind] li'), tracked: t('[data-file-tracked]')[0] ?? null, spaced: t('[data-file-spaced]')[0] ?? null, refused: t('[data-file-refused]')[0] ?? null,
      sections: [...w.querySelectorAll('[data-file-sections] li')].map((l) => l.querySelector('span')?.textContent ?? l.textContent), go: t('[data-file-go]')[0] ?? null, all: w.querySelector('.wz-folder-body')?.innerText.replace(/\\s+/g, ' ').slice(0, 900) ?? '' }; })()`);

  await app.emulateDpr(1, 2560, 1250);
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme','machina'); window.__was = 1; null");
  await app.reload();
  await until("!window.__was && typeof window.wrizoCreateJournalPage === 'function' && !!localStorage.getItem('wz.owner')", 'a new document, signed in', 45000);
  await ev("const real = window.fetch.bind(window); window.__asked = []; window.fetch = (u, o) => { const url = String(u && u.url ? u.url : u); window.__asked.push(url); return url.includes('/api/file') ? Promise.reject(new TypeError('offline')) : real(u, o); }; null");
  const project = await ev(`(() => { const W = window; const p = W.wrizoCreateProject('Moving House'); W.wrizoCreateJournalPage({ id: 'old1', text: 'An older page.', projectId: p.id, origin: 'project', source: 'page', pageType: 'manuscript', createdAt: '2026-05-01T00:00:00.000Z' }); W.wrizoFlushNow(); return p.id; })()`);
  const door = async () => { await ev("location.hash = '#/'; null"); await sleep(300); await ev(`location.hash = '#/project/${project}/import'; null`); await until("!!document.querySelector('[data-import-open]')", 'the screen', 15000); await sleep(400); };

  let made = null;
  const stars = [];   // (M18: where the three stars of the screen's sentence begin and end)
  for (const [id, label, file, want] of FILES) {
    await door();
    const t0 = Date.now();
    const given = await give('[data-import-file-input]', file);
    const up = given && await until("!!document.querySelector('[data-file-go], [data-file-refused]')", label, 30000);
    const ms = Date.now() - t0;
    await sleep(500);
    const plan = up ? await texts(label === 'scriv' ? '[data-import-scriv]' : '[data-import-file]') : null;
    console.log(`## ${label} ${ms}ms ${J(plan)}`);
    const at = up ? await ev("(() => { const t = document.querySelector('[data-file-spaced]')?.firstChild; if (!t) return null; const s = t.textContent, top = (i) => { const r = document.createRange(); r.setStart(t, i); r.setEnd(t, i + 1); return Math.round(r.getBoundingClientRect().top); }; return [top(s.indexOf('*')), top(s.lastIndexOf('*'))]; })()") : null;
    if (at) stars.push([label, ...at]);
    await frame(`house-${label}-2560`);
    const chapters = !want || (plan && want.every((n) => plan.sections.includes(n)));
    ok(id, up && plan && !plan.refused && plan.go && chapters, { ms, plan });
    if (label === 'word' && plan?.go) {
      await press('[data-file-go]', 300);
      made = await until("!!document.querySelector('[data-file-done]')", 'made', 40000);
      await sleep(600);
    }
    if (await ev("!!document.querySelector('[data-file-close]')")) await press('[data-file-close]', 600);
  }

  // the folder of notes, by its own screen
  await ev("location.hash = '#/import-notes'; null");
  await until("!!document.querySelector('[data-folder-input]')", 'the notes screen', 15000);
  const t0 = Date.now();
  const gave = await give('[data-folder-input]', NOTES);
  const up = gave && await until("!!document.querySelector('[data-folder-go], [data-folder-says]')", 'notes plan', 30000);
  const ms = Date.now() - t0;
  await sleep(500);
  const notes = await ev("(() => { const w = document.querySelector('[data-folder-import] .wz-folder-body'); return w ? w.innerText.replace(/\\s+/g, ' ').slice(0, 900) : null; })()");
  console.log(`## notes ${ms}ms ${J(notes)}`);
  await frame('house-notes-2560');
  ok('M12', up && !!(await ev("!!document.querySelector('[data-folder-go]')")), { ms, notes });
  if (await ev("!!document.querySelector('[data-folder-close]')")) await press('[data-folder-close]', 600);

  // long novels
  const long = [];
  for (const [label, file] of LONG) {
    await door();
    const t = Date.now();
    const given = await give('[data-import-file-input]', file);
    const shown = given && await until("!!document.querySelector('[data-file-go], [data-file-refused]')", `long ${label}`, 90000);
    const took = Date.now() - t;
    const plan = shown ? await texts('[data-import-file]') : null;
    console.log(`## long ${label} ${took}ms ${J({ yours: plan?.yours, sections: plan?.sections.length, refused: plan?.refused })}`);
    long.push([label, took, !!plan?.go && plan.sections.length >= 30]);
    if (await ev("!!document.querySelector('[data-file-close]')")) await press('[data-file-close]', 600);
  }
  ok('M15', long.every(([, took, right]) => right && took < 15000), long);

  // her first two chapters on the Page, as made
  const rows = await ev(`(() => { window.wrizoFlushNow(); return JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').filter((e) => !e.deletedAt).map((e) => ({ id: e.id, text: e.text ?? '' })); })()`);
  const one = rows.find((e) => e.text.includes(H.WORDS.italic[0])), two = rows.find((e) => e.text.includes(H.WORDS.two));
  const look = async (row, name) => {
    if (!row) return null;
    await ev(`localStorage.setItem('wrizo-mode-page-${row.id}', 'drafting'); location.hash = '#/page/${row.id}'; null`);
    await until("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", 'the made page', 30000);
    await sleep(1500);
    await frame(name);
    return ev("document.querySelector('.forward-only-editor').innerText");
  };
  const first = await look(one, 'house-page-one-2560'), second = await look(two, 'house-page-two-2560');
  const stanza = H.WORDS.poem[0].join('\n');
  // (the page's marks for a set-in or a centred line stand in its text, hidden from her eye: they are taken off before the lines are compared)
  const words = (t) => t.replace(/\u00a0/g, ' ').split('\n').map((l) => l.replace(/^(?:>[|<>]? ?)+/, '')).join('\n');
  // PARKED (EXPORT, Dec 26: it compared the Page's text with its hidden marks still in it, and so never matched a set-in stanza). As it stood:
  //> ok('M16', made && first && second && !/\\/.test(first + second) && /\* \* \*/.test(first) && second.replace(/ /g, ' ').includes(stanza), { made, first: first?.slice(0, 600), second: second?.slice(-600) });
  ok('M16', made && first && second && !/\\/.test(first + second) && /\* \* \*/.test(first) && words(second).includes(stanza), { made, first: first?.slice(0, 600), second: second?.slice(-600) });
  const asked = await ev('window.__asked');
  const own = await ev('location.origin');
  ok('M17', asked.every((u) => u.startsWith('/') || u.startsWith(own) || u.startsWith('data:') || u.startsWith('blob:')), asked.filter((u) => !u.startsWith('/') && !u.startsWith(own)).slice(0, 8));
  ok('M18', stars.length > 0 && stars.every(([, first, last]) => first === last), stars);
});

const passed = NAMES.filter((n) => checks.get(n)).length;
// (Fable, Dec 25: the shape the suite reads, scripts/verdict-shapes.mjs)
console.log(`IMPORT-MOVING-HOUSE-LIVE VERIFY: ${passed === NAMES.length ? `PASS (${passed} checks)` : `FAIL - ${NAMES.length - passed}/${NAMES.length} failed`}`);
process.exit(passed === NAMES.length ? 0 : 1);
