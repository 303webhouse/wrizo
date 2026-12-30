// THE TITLE, THE FIRST ROW OF WHOLE DOCUMENT (EXPORT, L130; Fable, Dec 27, 4:05: "Today a Page's name stands at the top of the file only where she has named the Page, nobody is told, and nothing in the
// window changes it"). Left, Center or None; its size and "by <her author>" under it; a Section called Headline or Title (and a Resume's first, her name, 4:31) goes out as the title, and the Page's name
// is then not printed a second time.
//   TI1  her name heads the file as today; Center centres it; None leaves it out - in Word, the PDF and the Web Page
//   TI2  the title's size, in all three
//   TI3  Under the Title: "by <author>" at the title's side; none by default; none in Markdown
//   TI4  a loose Page: the same row works on its name
//   TI5  a News Story: her headline goes as the title, once; the Page's name and the word "Headline" are not printed; the row and the line work on it
//   TI6  a Resume: her name once, at the top
//   TI7  what the window knows: an unnamed Page, a named one, a headline, a Title Page, a loose named one
//   TI8  which kinds are asked "This Page Has No Title"
//   TI9  the count lays the title's room as the file has it
// Run: node scripts/harness/export-title-unit-dec27.mjs   (from apps/desktop; browserless)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url)), DESKTOP = path.resolve(here, '..', '..'), require = createRequire(path.join(DESKTOP, 'package.json'));
const { build } = createRequire(require.resolve('vite'))('esbuild');
const SRC = path.join(DESKTOP, 'src');

let count = 0, fails = 0;
const EXPECTED = 9;
const ok = (name, pass, detail) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || detail === undefined ? '' : `  [${JSON.stringify(detail).slice(0, 1600)}]`}`); };
const done = () => { console.log(fails || count !== EXPECTED ? `\nEXPORT-TITLE-UNIT-DEC27 VERIFY: FAIL - ${fails} failed of ${count} (${EXPECTED} expected)` : `\nEXPORT-TITLE-UNIT-DEC27 VERIFY: PASS (${count} checks)`); process.exit(fails || count !== EXPECTED ? 1 : 0); };
const fontFile = (spec) => path.join(DESKTOP, 'node_modules', spec.replace(/\?url$/, ''));

const load = async (lines) => {
  const res = await build({
    stdin: { contents: lines.join('\n'), resolveDir: SRC, loader: 'ts' },
    bundle: true, write: false, format: 'cjs', platform: 'node', logLevel: 'silent', loader: { '.css': 'empty', '.png': 'empty', '.svg': 'empty', '.woff': 'empty' }, jsx: 'automatic', nodePaths: [path.join(DESKTOP, 'node_modules')], define: { 'import.meta.env': '{"DEV":false,"PROD":true,"BASE_URL":"/"}' },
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
const unxml = (s) => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&');
/** A Word file's paragraphs with words: their words, side, size in points (a run's own), the app's marks. */
const paras = (f) => (unzip(f.word, /^word\/document\.xml$/)[0] ?? '').split('</w:p>').map((p) => ({
  text: unxml(Array.from(p.matchAll(/<w:t(?: [^>]*)?>([^<]*)<\/w:t>/g), (m) => m[1]).join('')),
  jc: /<w:jc w:val="(\w+)"\/>/.exec(p)?.[1] ?? 'left', sz: Array.from(p.matchAll(/<w:sz w:val="(\d+)"\/>/g), (m) => Number(m[1]) / 2), marks: Array.from(p.matchAll(/w:name="_Wz([A-Za-z0-9]+)_/g), (m) => m[1]),
})).filter((x) => x.text.trim());
/** A PDF's lines, from the top of its first sheet: words, where they start, how large. */
const lines = (f) => { const out = []; for (const r of f.sheets[0]?.runs ?? []) { const l = out.find((x) => Math.abs(x.y - r.y) < 0.5); if (l) { l.text += r.text; l.x = Math.min(l.x, r.x); } else out.push({ y: r.y, x: r.x, text: r.text, size: r.size ?? 12 }); } return out.sort((a, b) => b.y - a.y); };
const h1s = (html) => Array.from(html.matchAll(/<h([1-6])([^>]*)>([\s\S]*?)<\/h\1>/g), (m) => ({ level: Number(m[1]), attrs: m[2], text: m[3].replace(/<[^>]+>/g, '') }));
const body = (html) => html.replace(/<head>[\s\S]*?<\/head>/, '').replace(/<[^>]+>/g, ' ');
const times = (s, what) => s.split(what).length - 1;

try {
  const S = await load([
    "export * from './store/persistence';",
    "export { PRESETS } from './reorg/docKinds';",
    "export { applyPreset, typeOfPreset } from './reorg/docKindActs';",
    "export { readPublication, downloadWord, downloadProsePdf, downloadPublication, downloadEpub } from './reorg/publishing';",
    "export { formatted, formattedRun } from './reorg/docFormat';",
    "export { docRun } from './store/pageMeasure';",
    "export { framesOf } from './components/usePageBreaks';",
  ]);
  const F = await load(["export { titleKind, askForTitle } from './reorg/titleFacts';"]).catch(() => ({}));

  const map = new Map();
  globalThis.localStorage = { getItem: (k) => (map.has(k) ? map.get(k) : null), setItem: (k, v) => { map.set(k, String(v)); }, removeItem: (k) => { map.delete(k); }, clear: () => map.clear(), key: (i) => [...map.keys()][i] ?? null, get length() { return map.size; } };
  globalThis.sessionStorage = globalThis.localStorage;
  const el = () => ({ style: {}, setAttribute() {}, appendChild() {}, remove() {}, getBoundingClientRect: () => ({ height: 115, width: 0 }), getContext: () => ({ font: '', measureText: (t) => ({ width: String(t).length * 7 }) }) });
  globalThis.window = { addEventListener() {}, removeEventListener() {}, dispatchEvent() {}, setTimeout, clearTimeout, matchMedia: () => ({ matches: false, addEventListener() {} }) };
  globalThis.document = { visibilityState: 'visible', addEventListener() {}, removeEventListener() {}, querySelectorAll: () => [], querySelector: () => null, createElement: el, body: { appendChild() {}, removeChild() {} }, documentElement: { getAttribute: () => 'reorg-dark', setAttribute() {} } };
  globalThis.location = { protocol: 'https:', origin: 'https://app.test', href: 'https://app.test/#/', search: '' };
  Object.defineProperty(globalThis, 'navigator', { value: { userAgent: 'Mozilla/5.0 Chrome/128', onLine: true }, configurable: true, writable: true });
  globalThis.DOMParser = class { parseFromString(x) { return { body: { src: x.replace(/^<!DOCTYPE html><body>/, ''), querySelectorAll: () => [] } }; } };
  globalThis.XMLSerializer = class { serializeToString(b) { return `<body>${b.src}</body>`; } };
  globalThis.fetch = async (file) => ({ ok: true, arrayBuffer: async () => { const b = fs.readFileSync(file); return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength); } });

  const patch = (id, set) => { const e = S.getJournalEntry(id); S.saveJournalEntry({ ...e, ...set, pageSettings: { ...e.pageSettings, ...(set.pageSettings ?? {}) } }); };
  /** A made Doc of these Sections (name, words), titled as given. */
  const docOf = (title, sections, preset) => {
    const doc = S.createBinder(title);
    const first = S.createBinderPage(doc.id, 'manuscript');
    if (preset) {
      const type = S.typeOfPreset(preset);
      if (type) patch(first.id, { pageSettings: { menuType: type } });
      const got = S.applyPreset(first.id, preset);
      if (!got.ok) throw new Error(`${preset}: ${got.reason}`);
    }
    const pages = () => S.getBinderPages(doc.id).slice().sort((a, b) => (a.orderIndex ?? 0) - (b.orderIndex ?? 0));
    sections.forEach(([name, text], i) => {
      const at = preset ? pages().find((p) => (p.pageSettings?.name ?? '') === name) : i ? S.createBinderPage(doc.id, 'manuscript') : first;
      if (!at) throw new Error(`no Section ${name}`);
      patch(at.id, { text, ...(preset ? {} : { orderIndex: i, pageSettings: { name } }) });
    });
    return { doc, id: pages()[0].id };
  };
  const loose = (name, text) => { const e = S.createJournalPage({ text, origin: null, source: null }); patch(e.id, { pageSettings: { name } }); return e.id; };
  const capture = async (ask) => { let got = null; await ask((f) => { got = f; return false; }); return got; };
  /** The files of a Page as set: Word, PDF, Web Page, Markdown. */
  const files = async (id, format = {}) => {
    const pub = S.formatted(S.readPublication(id), format);
    return {
      word: await capture((l) => S.downloadWord(pub, null, null, null, 'f', null, undefined, l)),
      pdf: await capture((l) => S.downloadProsePdf(pub, null, null, null, 'f', null, l)),
      web: await capture((l) => S.downloadPublication(pub, 'html', null, null, null, 'f', l)),
      md: await capture((l) => S.downloadPublication(pub, 'md', null, null, null, 'f', l)),
    };
  };
  const seen = (f) => ({ word: paras(f.word).map((p) => [p.text, p.jc, p.sz.join(), p.marks.join()]), pdf: lines(f.pdf).slice(0, 5).map((l) => [l.text, Math.round(l.x), l.size]), web: h1s(f.web.page).slice(0, 3) });

  const essay = docOf('The Long Way', [['One', 'The ferry was late again.'], ['Two', 'We walked the breakwater instead.']]);
  const at0 = await files(essay.id);
  const atC = await files(essay.id, { titleAt: 'center' });
  const atN = await files(essay.id, { titleAt: 'none' });
  const top = (f) => ({ w: paras(f.word)[0], p: lines(f.pdf)[0], h: h1s(f.web.page)[0] });
  const t0 = top(at0), tC = top(atC);
  ok('TI1 her name heads the file at the left as today; Center centres it; None leaves it out - Word, PDF, Web Page',
    t0.w.text === 'The Long Way' && t0.w.jc === 'left' && t0.p.text === 'The Long Way' && Math.round(t0.p.x) === 72 && t0.h.text === 'The Long Way' && !/center/.test(t0.h.attrs)
      && tC.w.text === 'The Long Way' && tC.w.jc === 'center' && tC.p.text === 'The Long Way' && tC.p.x > 150 && tC.h.text === 'The Long Way' && /text-align:\s*center/.test(tC.h.attrs)
      && !paras(atN.word).some((p) => p.text === 'The Long Way') && !lines(atN.pdf).some((l) => l.text === 'The Long Way') && !body(atN.web.page).includes('The Long Way') && paras(atN.word).some((p) => p.text.includes('ferry')) && lines(atN.pdf).some((l) => l.text.includes('breakwater')),
    { at0: seen(at0), atC: seen(atC), atN: seen(atN) });

  const at22 = await files(essay.id, { titleSize: 22 });
  const t22 = top(at22);
  ok('TI2 the title\'s size in Word, the PDF and the Web Page', t22.w.text === 'The Long Way' && t22.w.sz.length > 0 && t22.w.sz.every((n) => n === 22) && t22.p.size === 22 && /font-size:\s*22pt/.test(t22.h.attrs) && t0.p.size !== 22, seen(at22));

  const byL = await files(essay.id, { byline: true, by: 'Ada Marsh' });
  const byC = await files(essay.id, { titleAt: 'center', byline: true, by: 'Ada Marsh' });
  const under = (f) => ({ w: paras(f.word)[1], p: lines(f.pdf)[1], h: /<\/h1>\s*<p([^>]*)>by Ada Marsh<\/p>/.exec(f.web.page)?.[1] });
  const uL = under(byL), uC = under(byC);
  ok('TI3 Under the Title: "by Ada Marsh" at the title\'s side; none by default; none in Markdown',
    uL.w?.text === 'by Ada Marsh' && uL.w.jc === 'left' && uL.p?.text === 'by Ada Marsh' && Math.round(uL.p.x) === 72 && uL.h !== undefined
      && uC.w?.text === 'by Ada Marsh' && uC.w.jc === 'center' && uC.p?.text === 'by Ada Marsh' && uC.p.x > 150 && /center/.test(uC.h ?? '')
      && !paras(at0.word).some((p) => p.text.startsWith('by ')) && !byL.md.words.includes('by Ada Marsh'),
    { byL: seen(byL), byC: seen(byC), web: [uL.h, uC.h] });

  const lp = loose('Winter Notes', 'Snow on the slipway since noon.');
  const l0 = await files(lp), lC = await files(lp, { titleAt: 'center', byline: true, by: 'Ada Marsh' }), lN = await files(lp, { titleAt: 'none' });
  const lc = top(lC);
  ok('TI4 a loose Page: Center, None and the by-line work on its name',
    top(l0).w.text === 'Winter Notes' && top(l0).w.jc === 'left' && lc.w.text === 'Winter Notes' && lc.w.jc === 'center' && lc.p.text === 'Winter Notes' && lc.p.x > 150 && /center/.test(lc.h.attrs)
      && paras(lC.word)[1].text === 'by Ada Marsh' && lines(lC.pdf)[1].text === 'by Ada Marsh'
      && !paras(lN.word).some((p) => p.text === 'Winter Notes') && !lines(lN.pdf).some((l) => l.text === 'Winter Notes') && !body(lN.web.page).includes('Winter Notes') && paras(lN.word).some((p) => p.text.includes('slipway')),
    { l0: seen(l0), lC: seen(lC), lN: seen(lN) });

  const news = docOf('Harbor Story', [['Headline', 'Boats Return at Dawn'], ['Lede', 'Three crews came home on Tuesday.']], 'news-story');
  const n0 = await files(news.id), nC = await files(news.id, { titleAt: 'center', titleSize: 22, names: 'left', byline: true, by: 'Ada Marsh' });
  const newsPub = S.readPublication(news.id);
  const book = await capture((l) => S.downloadEpub(newsPub, null, null, null, 'f', 'Harbor Story', {}, l));
  const toc = unzip(book.book, /^EPUB\/nav\.xhtml$/)[0] ?? '';
  const nt = top(nC), head0 = paras(n0.word)[0];
  ok('TI5 a News Story: her headline goes as the title, once; the Page\'s name and "Headline" are not printed; the row works on it',
    head0.text === 'Boats Return at Dawn' && !paras(n0.word).some((p) => /Harbor Story|^Headline$/.test(p.text)) && lines(n0.pdf)[0].text === 'Boats Return at Dawn' && !lines(n0.pdf).some((l) => /Harbor Story|^Headline$/.test(l.text))
      && h1s(n0.web.page)[0]?.text === 'Boats Return at Dawn' && !body(n0.web.page).includes('Harbor Story') && /^# Boats Return at Dawn$/m.test(n0.md.words) && !/Harbor Story|Headline/.test(n0.md.words)
      && nt.w.text === 'Boats Return at Dawn' && nt.w.jc === 'center' && nt.w.sz.every((n) => n === 22) && nt.w.sz.length > 0 && nt.p.text === 'Boats Return at Dawn' && nt.p.x > 150 && nt.p.size === 22
      && nt.h.text === 'Boats Return at Dawn' && /center/.test(nt.h.attrs) && /22pt/.test(nt.h.attrs) && paras(nC.word)[1].text === 'by Ada Marsh' && lines(nC.pdf)[1].text === 'by Ada Marsh' && !paras(nC.word).some((p) => p.text === 'Headline')
      && toc.includes('Boats Return at Dawn') && !/>\s*Headline\s*</.test(toc),
    { n0: seen(n0), nC: seen(nC), md: n0.md.words, toc: toc.replace(/<head>[\s\S]*?<\/head>/, '').slice(0, 500) });

  const cv = docOf('Ada Marsh', [['Name and Contact', 'Ada Marsh\nada@quay.test'], ['Experience', 'Harbor master, nine winters.']], 'resume');
  const r0 = await files(cv.id);
  const inWord = paras(r0.word).map((p) => p.text).join('\n'), inPdf = lines(r0.pdf).map((l) => l.text).join('\n');
  ok('TI6 a Resume: her name once, at the top', times(inWord, 'Ada Marsh') === 1 && paras(r0.word)[0].text === 'Ada Marsh' && times(inPdf, 'Ada Marsh') === 1 && lines(r0.pdf)[0].text === 'Ada Marsh' && times(r0.md.words, 'Ada Marsh') === 1, { r0: seen(r0), md: r0.md.words });

  const kind = (id) => F.titleKind?.(S.readPublication(id), null);
  const bare = docOf('Untitled', [['', 'A page with no name yet.']]);
  const titlePage = docOf('Field Guide', [['Title Page', '>> \n\n>< Field Guide to Quays\n>< by\n>< Ada Marsh'], ['One', 'Stone first.']]);
  patch(titlePage.id, { pageSettings: { template: 'title' } });
  const kinds = { bare: kind(bare.id), essay: kind(essay.id), news: kind(news.id), titlePage: kind(titlePage.id), loose: kind(lp) };
  ok('TI7 what the window knows: unnamed, named, a headline, a Title Page, a loose named Page', JSON.stringify(kinds) === JSON.stringify({ bare: 'unnamed', essay: 'doc', news: 'headline', titlePage: 'covered', loose: 'page' }), kinds);

  const asks = F.askForTitle ? {
    essay: F.askForTitle('unnamed', { preset: null, type: null, guide: false }), poem: F.askForTitle('unnamed', { preset: null, type: 'poem', guide: false }), letter: F.askForTitle('unnamed', { preset: null, type: 'letter', guide: false }),
    speech: F.askForTitle('unnamed', { preset: 'speech', type: 'everyday', guide: false }), vows: F.askForTitle('unnamed', { preset: 'wedding-vows', type: 'everyday', guide: false }), mla: F.askForTitle('unnamed', { preset: null, type: null, guide: true }),
    named: F.askForTitle('doc', { preset: null, type: null, guide: false }),
  } : null;
  ok('TI8 "This Page Has No Title" is asked of an unnamed Page, not of a Poem, a Letter, a Speech, Vows or a paper', JSON.stringify(asks) === JSON.stringify({ essay: true, poem: false, letter: false, speech: false, vows: false, mla: false, named: false }), asks);

  const run = S.docRun(essay.id), texts = run.parts.map((p) => p.text);
  const lead = (format) => S.framesOf(run.title, S.formattedRun(run.parts, format, 0), texts)[0].lead;
  const leads = { as: lead({}), none: lead({ titleAt: 'none' }), big: lead({ titleSize: 30 }), by: lead({ byline: true, by: 'Ada Marsh' }) };
  const nrun = S.docRun(news.id);
  const nlead = S.framesOf(nrun.title, nrun.parts, nrun.parts.map((p) => p.text))[0].lead;
  ok('TI9 the count lays the title\'s room: none with None, more when larger or with a by-line; a headline takes the title\'s place', leads.none < leads.as && leads.big > leads.as && leads.by > leads.as && nlead === 0 && nrun.parts[0].text.startsWith('# '), { leads, nlead, first: nrun.parts[0].text.slice(0, 40) });
} catch (e) {
  console.log(`FAIL  the check itself threw: ${String(e && e.stack || e).slice(0, 900)}`); fails += 1;
}
done();
