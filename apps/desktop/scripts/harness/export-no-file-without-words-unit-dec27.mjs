// NO FILE WITHOUT HER WORDS (EXPORT, L130; Fable, Dec 27, 4:49 am: "one guard for good ... Before a file leaves, by any way out, the words counted in it are held against the words ticked in What Goes Out: if a
// ticked Section with words gave none to the file, the window says so in Before You Export, by its name, and does not write the file quietly. And a check that walks every preset by every way out and finds a
// word of each of its Sections in each file").
// Every preset is made as the app makes it (applyPreset), each Section given words of its own, and every way out is asked for its file, which is read here by this check's own reader.
//   NW1  every preset of prose: Word, PDF, Web Page, Markdown, Plain Text, the e-book and the two Copies each hold a word of every Section she wrote in
//   NW2  As a Submission, where it is offered: Word and PDF hold a word of every Section a manuscript takes; a Section it leaves out is named by the guard
//   NW3  every screenplay and play preset: its PDF, Fountain and FDX hold a word of every Section they take
//   NW4  the guard names none where every Section is there (no false alarm, in any file of the walk)
//   NW5  a Section whose words are in no file is named, by its name, for every kind of file, and a Dedication in a submission
//   NW6  the walk walked: every preset, and its files
//   NW7  no false alarm where a file draws a list's numbers or letters, or a note's mark, for itself
//   NW8  a manuscript's own word count counts what goes, not what it leaves behind (Fable, Dec 27, 5:50: 43 where 30 go)
// Run: node scripts/harness/export-no-file-without-words-unit-dec27.mjs   (from apps/desktop; browserless)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url)), DESKTOP = path.resolve(here, '..', '..'), require = createRequire(path.join(DESKTOP, 'package.json'));
const { build } = createRequire(require.resolve('vite'))('esbuild');
const SRC = path.join(DESKTOP, 'src');

let count = 0, fails = 0;
const EXPECTED = 8;
const ok = (name, pass, detail) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || detail === undefined ? '' : `  [${JSON.stringify(detail).slice(0, 1200)}]`}`); };
const done = () => { console.log(fails || count !== EXPECTED ? `\nEXPORT-NO-FILE-WITHOUT-WORDS-UNIT-DEC27 VERIFY: FAIL - ${fails} failed of ${count} (${EXPECTED} expected)` : `\nEXPORT-NO-FILE-WITHOUT-WORDS-UNIT-DEC27 VERIFY: PASS (${count} checks)`); process.exit(fails || count !== EXPECTED ? 1 : 0); };
const fontFile = (spec) => path.join(DESKTOP, 'node_modules', spec.replace(/\?url$/, ''));

const load = async (lines) => {
  const res = await build({
    stdin: { contents: lines.join('\n'), resolveDir: SRC, loader: 'ts' },
    bundle: true, write: false, format: 'cjs', platform: 'node', logLevel: 'silent', loader: { '.css': 'empty', '.png': 'empty', '.svg': 'empty', '.woff': 'empty' }, jsx: 'automatic', nodePaths: [path.join(DESKTOP, 'node_modules')],
    plugins: [{ name: 'files', setup(b) {
      b.onResolve({ filter: /\?worker/ }, (a) => ({ path: a.path, namespace: 'worker' })); b.onLoad({ filter: /.*/, namespace: 'worker' }, () => ({ contents: 'module.exports = class {};', loader: 'js' }));
      b.onResolve({ filter: /\?url$/ }, (a) => ({ path: a.path, namespace: 'url' })); b.onLoad({ filter: /.*/, namespace: 'url' }, (a) => ({ contents: `module.exports = ${JSON.stringify(fontFile(a.path))};`, loader: 'js' }));
      b.onResolve({ filter: /^@fontsource.*\.css$/ }, (a) => ({ path: a.path, namespace: 'css' })); b.onLoad({ filter: /.*/, namespace: 'css' }, () => ({ contents: '', loader: 'js' }));
    } }],
  });
  const m = { exports: {} };
  new Function('require', 'module', 'exports', res.outputFiles[0].text)(require, m, m.exports);
  return m.exports;
};

// ---- this check's own reading of a file
const unzip = (bytes, want) => {
  const b = Buffer.from(bytes), out = [];
  for (let at = 0; at + 30 <= b.length && b.readUInt32LE(at) === 0x04034b50;) {
    const size = b.readUInt32LE(at + 18), name = b.readUInt16LE(at + 26), extra = b.readUInt16LE(at + 28), from = at + 30 + name + extra;
    if (want.test(b.toString('utf8', at + 30, at + 30 + name))) out.push(b.toString('utf8', from, from + size));
    at = from + size;
  }
  return out;
};
const read = (f) => !f ? '' : 'words' in f ? f.words : 'page' in f ? f.page.replace(/<[^>]*>/g, ' ') : 'sheets' in f ? f.sheets.map((s) => s.runs.map((r) => r.text).join(' ')).join(' ')
  : 'word' in f ? unzip(f.word, /^word\/document\.xml$/).map((x) => Array.from(x.matchAll(/<w:t(?: [^>]*)?>([^<]*)<\/w:t>/g), (m) => m[1]).join('')).join(' ')
    : unzip(f.book, /^EPUB\/(?!nav\.)[^/]+\.xhtml$/).map((x) => x.replace(/<head>[\s\S]*?<\/head>/, '').replace(/<[^>]*>/g, ' ')).join(' ');
const squash = (s) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '');

try {
  const S = await load([
    "export * from './store/persistence';",
    "export { PRESETS } from './reorg/docKinds';",
    "export { PRESET_TYPE } from './reorg/pageTypes';",
    "export { applyPreset, typeOfPreset } from './reorg/docKindActs';",
    "export { readPublication, downloadWord, downloadProsePdf, downloadPublication, downloadEpub, copyPublication } from './reorg/publishing';",
    "export { downloadSubmission, submissionFacts, submissionParts } from './reorg/submissionOut';",
    "export * as Out from './reorg/submissionOut';",
    "export { scriptPdf, playFront } from './store/scriptPdf';",
    "export { scriptFile } from './store/scriptExport';",
    "export { newElement } from './store/scriptDoc';",
    "export { serializeScriptDoc } from './store/scriptText';",
    "export { createEmptyScriptDoc } from './store/scriptDoc';",
  ]);
  // the guard itself (reorg/leftOut.ts): read apart, so that a tree without it still walks its files
  const G = await load(["export { leftOut, heldOf } from './reorg/leftOut';"]).catch(() => ({}));

  const map = new Map();
  globalThis.localStorage = { getItem: (k) => (map.has(k) ? map.get(k) : null), setItem: (k, v) => { map.set(k, String(v)); }, removeItem: (k) => { map.delete(k); }, clear: () => map.clear(), key: (i) => [...map.keys()][i] ?? null, get length() { return map.size; } };
  globalThis.sessionStorage = globalThis.localStorage;
  const el = () => ({ style: {}, setAttribute() {}, appendChild() {}, remove() {}, getBoundingClientRect: () => ({ height: 115, width: 0 }), getContext: () => ({ font: '', measureText: (t) => ({ width: [...t].length * 10 }) }) });
  globalThis.window = { addEventListener() {}, removeEventListener() {}, dispatchEvent() {}, setTimeout, clearTimeout, matchMedia: () => ({ matches: false, addEventListener() {} }) };
  globalThis.document = { visibilityState: 'visible', addEventListener() {}, removeEventListener() {}, querySelectorAll: () => [], querySelector: () => null, createElement: el, body: { appendChild() {}, removeChild() {} }, documentElement: { getAttribute: () => null, style: {} }, fonts: { load: async () => [], ready: Promise.resolve() } };
  globalThis.location = { protocol: 'https:', origin: 'https://app.test', href: 'https://app.test/#/', search: '' };
  Object.defineProperty(globalThis, 'navigator', { value: { userAgent: 'Mozilla/5.0 Chrome/128', onLine: true }, configurable: true, writable: true });
  globalThis.DOMParser = class { parseFromString(x) { return { body: { src: x.replace(/^<!DOCTYPE html><body>/, ''), querySelectorAll: () => [] } }; } };
  globalThis.XMLSerializer = class { serializeToString(b) { return `<body>${b.src}</body>`; } };
  globalThis.fetch = async (file) => ({ ok: true, arrayBuffer: async () => { const b = fs.readFileSync(file); return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength); } });

  // words no other Section holds, so that finding one finds its Section
  const words = (p, s) => ['a', 'b', 'c', 'd', 'e'].map((c) => `q${p}z${s}${c}`);
  const mark = (p, s) => `q${p}z${s}c`;
  const titleFields = (p, s) => ['>> ', '', `>< ${words(p, s).slice(0, 2).join(' ')}`, '>< by', `>< ${words(p, s).slice(2).join(' ')}`].join('\n');
  const made = [], problems = [];
  const make = (preset, p) => {
    const screen = preset.kind === 'screenplay';
    const doc = S.createBinder(`Walk ${p}`, screen ? 'screenplay' : undefined);
    const first = S.createBinderPage(doc.id, screen ? 'script' : 'manuscript');
    const type = screen ? null : S.typeOfPreset(preset.id);
    if (type) { const e = S.getJournalEntry(first.id); S.saveJournalEntry({ ...e, pageSettings: { ...e.pageSettings, menuType: type } }); }
    const got = S.applyPreset(first.id, preset.id);
    if (!got.ok) { problems.push(`${preset.id}: ${got.reason}`); return null; }
    const pages = S.getBinderPages(doc.id).slice().sort((a, b) => (a.orderIndex ?? 0) - (b.orderIndex ?? 0));
    const sections = [];
    pages.forEach((page, s) => {
      const e = S.getJournalEntry(page.id), tpl = e.pageSettings?.template, name = e.pageSettings?.name ?? '';
      if (e.pageType === 'script') {
        const script = e.script ?? S.createEmptyScriptDoc();
        script.scenes[0].body.push(S.newElement('action', words(p, s).join(' ')));
        S.saveJournalEntry({ ...e, script, text: S.serializeScriptDoc(script) });
        sections.push({ id: page.id, name, s, script: true });
      } else if (tpl === 'title') {
        S.saveJournalEntry({ ...e, text: titleFields(p, s) });
        sections.push({ id: page.id, name, s, title: true });
      } else if (tpl === 'toc' || tpl === 'index' || e.pageSettings?.builds) {
        // (it builds itself: no words of hers)
      } else {
        S.saveJournalEntry({ ...e, text: `${words(p, s).join(' ')}.` });
        sections.push({ id: page.id, name, s });
      }
    });
    return { preset, p, doc, first: first.id, sections };
  };
  S.PRESETS.forEach((preset, p) => { const m = make(preset, p); if (m) made.push(m); });

  const missingIn = (m, f, list) => { const all = squash(read(f)); return list.filter((x) => !all.includes(mark(m.p, x.s))).map((x) => `${x.name || '(unnamed)'}`); };
  const heldOf = (pub) => G.heldOf?.(pub.parts, '(untitled)') ?? [];
  const capture = async (ask) => { let got = null; await ask((f) => { got = f; return false; }); return got; };

  const walked = { prose: 0, submission: 0, screen: 0, files: 0 };
  const nw1 = [], nw2 = [], nw3 = [], nw4 = [];
  let ghost = null;
  for (const m of made.filter((x) => x.preset.kind !== 'screenplay')) {
    const pub = S.readPublication(m.first);
    walked.prose += 1;
    const ways = {
      Word: (l) => S.downloadWord(pub, null, null, null, 'f', null, undefined, l),
      PDF: (l) => S.downloadProsePdf(pub, null, null, null, 'f', null, l),
      Web: (l) => S.downloadPublication(pub, 'html', null, null, null, 'f', l),
      Markdown: (l) => S.downloadPublication(pub, 'md', null, null, null, 'f', l),
      Text: (l) => S.downloadPublication(pub, 'txt', null, null, null, 'f', l),
      EBook: (l) => S.downloadEpub(pub, null, null, null, 'f', `Walk ${m.p}`, {}, l),
      CopyText: (l) => S.copyPublication(pub, 'text', null, null, null, l),
      CopyFormatted: (l) => S.copyPublication(pub, 'formatted', null, null, null, l),
    };
    for (const [way, ask] of Object.entries(ways)) {
      const f = await capture(ask).catch((e) => { problems.push(`${m.preset.id} ${way}: ${String(e).slice(0, 120)}`); return null; });
      if (!f) { nw1.push(`${m.preset.id} ${way}: no file`); continue; }
      walked.files += 1;
      // (a Title Page's words are its file's title, where its writer says one; an e-book sets it as its own page)
      const gone = missingIn(m, f, m.sections);
      if (gone.length) nw1.push(`${m.preset.id} ${way}: ${gone.join(', ')}`);
      const named = (G.leftOut?.(heldOf(pub), f) ?? []).map((h) => h.name);
      if (named.length && !gone.length) nw4.push(`${m.preset.id} ${way}: ${named.join(', ')}`);
      ghost ??= {};
      ghost[way] ??= f;
    }
    const facts = S.submissionFacts(m.first, pub, null);
    if (facts.offered) {
      walked.submission += 1;
      const ask = { face: 'times', name: 'A Keeper', contact: '1 Quay', typed: '' };
      const taken = new Set(S.submissionParts(pub, null).map((x) => x.id));
      for (const way of ['docx', 'pdf']) {
        const f = await capture((l) => S.downloadSubmission(pub, null, facts, ask, way, 'f', l)).catch((e) => { problems.push(`${m.preset.id} submission ${way}: ${String(e).slice(0, 120)}`); return null; });
        if (!f) { nw2.push(`${m.preset.id} ${way}: no file`); continue; }
        walked.files += 1;
        ghost[`Submission ${way}`] ??= f;
        const gone = missingIn(m, f, m.sections.filter((x) => taken.has(x.id)));
        if (gone.length) nw2.push(`${m.preset.id} ${way}: ${gone.join(', ')}`);
        const left = missingIn(m, f, m.sections.filter((x) => !taken.has(x.id)));
        const named = (G.leftOut?.(heldOf(pub), f) ?? []).map((h) => h.name);
        if (named.length !== left.length) nw2.push(`${m.preset.id} ${way}: left ${left.join(', ') || 'none'}, named ${named.join(', ') || 'none'}`);
      }
    }
  }
  for (const m of made.filter((x) => x.preset.kind === 'screenplay')) {
    walked.screen += 1;
    const front = new Set(S.playFront(m.doc.id).map((e) => e.id));
    const pdf = await S.scriptPdf(m.first, 'script');
    const files = { PDF: 'missing' in pdf ? null : { sheets: pdf.pages.map((runs) => ({ runs })) }, Fountain: { words: S.scriptFile(m.first, 'fountain').content }, FDX: { page: S.scriptFile(m.first, 'fdx').content } };
    for (const [way, f] of Object.entries(files)) {
      if (!f) { nw3.push(`${m.preset.id} ${way}: no file`); continue; }
      walked.files += 1;
      // (a play's Characters and Setting go with its whole PDF; the other two files are the script's and its Title Page)
      const taken = m.sections.filter((x) => x.script || x.title || (way === 'PDF' && front.has(x.id)));
      const gone = missingIn(m, f, taken);
      if (gone.length) nw3.push(`${m.preset.id} ${way}: ${gone.join(', ')}`);
    }
  }
  ok('NW1 every preset of prose, by eight ways out, holds a word of each Section she wrote in', !nw1.length && walked.prose > 0, nw1);
  ok('NW2 as a Submission: a word of every Section a manuscript takes, and one it leaves out is named', !nw2.length && walked.submission > 0, nw2);
  ok('NW3 every screenplay and play preset: a word of each Section its files take', !nw3.length && walked.screen > 0, nw3);
  ok('NW4 the guard names none where every Section is there', !!G.leftOut && !nw4.length, G.leftOut ? nw4 : 'no guard (reorg/leftOut.ts)');

  // a Section whose words are nowhere, held up to each kind of file the walk made, and a novel's Dedication in a submission
  const nowhere = { id: 'ghost', name: 'The Ghost', text: 'zqv jmx vkw qpr ylt' };
  const kinds = Object.entries(ghost ?? {}).map(([way, f]) => [way, (G.leftOut?.([nowhere], f) ?? []).map((h) => h.name).join()]);
  const novel = S.PRESETS.find((x) => x.id === 'novel');
  const nm = make(novel, 900);
  const ded = S.createBinderPage(nm.doc.id, 'manuscript');
  { const e = S.getJournalEntry(ded.id); S.saveJournalEntry({ ...e, text: 'For the keeper of the lamp, who waited.', orderIndex: 0.5, pageSettings: { ...e.pageSettings, name: 'Dedication', menuType: 'story' } }); }
  const npub = S.readPublication(nm.first);
  const sub = await capture((l) => S.downloadSubmission(npub, null, S.submissionFacts(nm.first, npub, null), { face: 'times', name: 'A Keeper', contact: '', typed: '' }, 'docx', 'f', l));
  // (Fable, Dec 27, 5:43: what the manuscript leaves behind by its own rule is not held: it is said, and only what it takes is held to account)
  const behind = S.Out.staysBehind ?? (() => false);
  const dedicated = sub ? (G.leftOut?.(heldOf({ parts: npub.parts.filter((p) => !behind(p)) }), sub) ?? []).map((h) => h.name) : null;
  const stayed = heldOf({ parts: npub.parts.filter(behind) }).map((h) => h.name);
  ok('NW5 a Section whose words are in no file is named, for every kind of file; a submission holds none of what its own rule leaves behind, and says it', kinds.length >= 9 && kinds.every(([, n]) => n === 'The Ghost') && JSON.stringify(dedicated) === '[]' && JSON.stringify(stayed) === JSON.stringify(['Front Matter', 'Dedication']), { kinds: kinds.filter(([, n]) => n !== 'The Ghost'), count: kinds.length, dedicated, stayed });
  // (Fable, Dec 27: her Front Matter's words stood in the manuscript's count though they stay behind)
  const counted = S.submissionFacts(nm.first, npub, null).words, taken = S.submissionParts(npub, null).reduce((n, x) => n + x.words, 0), every = npub.parts.reduce((n, x) => n + x.words, 0);
  ok('NW8 the manuscript\'s own word count counts what goes: not the Front Matter or the Dedication it leaves behind', counted === taken && taken > 0 && taken < every, { counted, taken, every });
  const lists = S.createBinder('Lists');
  [['Numbers', '1. Milk\n2. Eggs\n3. Bread'], ['Letters', 'a) Oats\nb) Rye\nc) Flax'], ['Note', 'The light came.[^1]\n\n[^1]: Old.'], ['Boxes', '[ ] Rope\n[x] Oars']].forEach(([name, text], i) => {
    const page = S.createBinderPage(lists.id, 'manuscript'), e = S.getJournalEntry(page.id);
    S.saveJournalEntry({ ...e, text, orderIndex: i + 1, pageSettings: { ...e.pageSettings, name } });
  });
  const lpub = S.readPublication(S.getBinderPages(lists.id)[0].id), nw7 = [];
  const lways = { Word: (l) => S.downloadWord(lpub, null, null, null, 'f', null, undefined, l), PDF: (l) => S.downloadProsePdf(lpub, null, null, null, 'f', null, l), Markdown: (l) => S.downloadPublication(lpub, 'md', null, null, null, 'f', l), Web: (l) => S.downloadPublication(lpub, 'html', null, null, null, 'f', l), EBook: (l) => S.downloadEpub(lpub, null, null, null, 'f', 'Lists', {}, l) };
  for (const [way, ask] of Object.entries(lways)) { const f = await capture(ask); const named = f ? (G.leftOut?.(heldOf(lpub), f) ?? null) : null; if (!named || named.length) nw7.push(`${way}: ${named ? named.map((h) => h.name).join(', ') : 'no file or no guard'}`); }
  ok('NW7 no false alarm where a file draws a list\'s numbers or letters, or a note\'s mark, for itself', !nw7.length && lpub.parts.length === 4, { nw7, parts: lpub.parts.length });
  ok('NW6 the walk walked: every preset, and its files', made.length === S.PRESETS.length && walked.screen >= 7 && walked.prose >= 60 && walked.files >= 500 && !problems.length, { presets: S.PRESETS.length, made: made.length, ...walked, problems: problems.slice(0, 8) });
  console.log(`WALKED: ${JSON.stringify(walked)}`);
} catch (e) {
  fails += 1; console.log(`FAIL  the unit ran  [${String(e && e.stack || e).slice(0, 1200)}]`);
}
done();
