// THE WHOLE DOCUMENT, FORMATTED IN THE EXPORT WINDOW (EXPORT; Nick, Dec 25, 10:12 pm: "the User should always have the ability in the Export window to format the entire merged document however they want."
// Fable's contract, 10:16 pm: each part of the PubDoc may carry `face`, `size`, `page`, `ownPage`, `bare` (as today) and `justify`, `firstLine`, `nameAt`; absent, the file is as today, to the letter; what she
// picks wins over a style guide). The window and reorg/docFormat.ts are Fable's; this check hands the writers parts dressed as `formatted(doc, format)` hands them, `picked` saying which of face, size and line
// spacing she chose.
//   WD1  Word, nothing picked: Times New Roman 12 in the file's own defaults, nothing justified, nothing indented (the file is as it was)
//   WD2  Word, her face and size: every run of her words, names, notes and the page number in that face and size; her own stretch of another face goes with the rest; headings no smaller than the words
//   WD3  Word, justified: her paragraphs justified, each of her lines its own paragraph (no line break inside a justified one), headings and the MLA heading block not
//   WD4  Word, first lines in: each of her lines a paragraph, half an inch in, no room between them; the Section's name not indented
//   WD5  Word, room between, even under MLA: no first line in and room between her paragraphs; the heading block and the Works Cited as before
//   WD6  Word, Section names centred (or at the left, even under APA)
//   WD7  Word, no names and each Section on its own page
//   WD8  Word: a formatted file comes back as the same Sections and the same words
//   WD9  Word with her changes shown: her face, size and guide stay
// Run: node scripts/harness/export-whole-document-dec25.mjs  (from apps/desktop; browserless: needs no box turn)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url)), DESKTOP = path.resolve(here, '..', '..'), require = createRequire(path.join(DESKTOP, 'package.json'));
const { build } = createRequire(require.resolve('vite'))('esbuild');
const SRC = path.join(DESKTOP, 'src');

let count = 0, fails = 0;
const ok = (name, pass, detail) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || detail === undefined ? '' : `  [${JSON.stringify(detail).slice(0, 900)}]`}`); };
const done = () => { console.log(fails ? `\nEXPORT-WHOLE-DOCUMENT-DEC25 VERIFY: FAIL - ${fails}/${count} failed` : `\nEXPORT-WHOLE-DOCUMENT-DEC25 VERIFY: PASS (${count} checks)`); process.exit(fails ? 1 : 0); };

const fontFile = (spec) => path.join(DESKTOP, 'node_modules', spec.replace(/\?url$/, ''));
try {
  const res = await build({
    stdin: {
      contents: [
        "export * from './store/persistence';",
        "export { readPublication, publicationPrint } from './reorg/publishing';",
        "export { proseDocx } from './store/proseDocx';",
        "export { trackedDoc } from './store/trackedDoc';",
        "export { readDocx } from './store/importFile/docx';",
        "export { planImport } from './store/importFile/plan';",
        "export { makeFile } from './store/importFile/make';",
        "export { applyStyleGuide } from './reorg/docKindActs';",
      ].join('\n'),
      resolveDir: SRC, loader: 'ts',
    },
    bundle: true, write: false, format: 'cjs', platform: 'node', logLevel: 'silent', loader: { '.css': 'empty' },
    plugins: [{ name: 'files', setup(b) {
      b.onResolve({ filter: /\?worker/ }, (a) => ({ path: a.path, namespace: 'worker' })); b.onLoad({ filter: /.*/, namespace: 'worker' }, () => ({ contents: 'module.exports = class {};', loader: 'js' }));
      b.onResolve({ filter: /\?url$/ }, (a) => ({ path: a.path, namespace: 'url' })); b.onLoad({ filter: /.*/, namespace: 'url' }, (a) => ({ contents: `module.exports = ${JSON.stringify(fontFile(a.path))};`, loader: 'js' }));
      b.onResolve({ filter: /^@fontsource.*\.css$/ }, (a) => ({ path: a.path, namespace: 'css' })); b.onLoad({ filter: /.*/, namespace: 'css' }, () => ({ contents: '', loader: 'js' }));
    } }],
  });

  const map = new Map();
  globalThis.localStorage = {
    getItem: (k) => (map.has(k) ? map.get(k) : null), setItem: (k, v) => { map.set(k, String(v)); }, removeItem: (k) => { map.delete(k); }, clear: () => map.clear(),
    key: (i) => [...map.keys()][i] ?? null, get length() { return map.size; },
  };
  globalThis.window = { addEventListener() {}, removeEventListener() {}, dispatchEvent() {}, setTimeout, clearTimeout };
  globalThis.document = { visibilityState: 'visible', addEventListener() {}, removeEventListener() {}, querySelectorAll: () => [], querySelector: () => null, documentElement: { getAttribute: () => null } };
  globalThis.location = { protocol: 'https:', origin: 'https://app.test', href: 'https://app.test/#/', search: '' };
  Object.defineProperty(globalThis, 'navigator', { value: { userAgent: 'Mozilla/5.0 Chrome/128', onLine: true }, configurable: true, writable: true });
  globalThis.fetch = async (file) => ({ ok: true, arrayBuffer: async () => { const b = fs.readFileSync(file); return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength); } });
  const m = { exports: {} };
  new Function('require', 'module', 'exports', res.outputFiles[0].text)(require, m, m.exports);
  const S = m.exports;
  const { parseXml } = await import('../mini-xml.mjs');

  const P1 = 'Lighthouse keepers in the nineteenth century were paid badly and watched closely, yet many of them stayed for decades at their posts, and some of them raised whole families there.';
  const P2 = 'The record shows that the work gave a household, a fuel allowance, and a standing in the town that wages alone did not, which mattered more in a small harbour than in a city.';
  const P3 = 'Few left of their [own]{.font-arial} accord.[^1]';
  const NOTE = '[^1]: The service records give the reasons for each discharge.';
  const BODY = `${P1}\n${P2}\n\n## A Smaller Matter\n${P3}\n\n${NOTE}`;
  const BLOCK = ['Ada Student', 'Professor Reyes', 'HIST 210', '25 December 2026'].join('\n');
  const LIST = 'Bell, Ada. *The Keeper at Night*. Harbor Press, 1998.';
  const make = (guide, sections, title = 'Keeping the Light') => {
    const doc = S.createBinder(title);
    const ids = sections.map((s, i) => {
      const page = S.createBinderPage(doc.id, 'manuscript');
      const e = S.getJournalEntry(page.id);
      S.saveJournalEntry({ ...e, text: s.text, orderIndex: i, pageSettings: { ...e.pageSettings, name: s.name, ...(s.template ? { template: s.template } : {}), ...(s.settings ?? {}) } });
      return page.id;
    });
    if (guide) S.applyStyleGuide(ids[0], guide);
    return { doc, ids };
  };
  const plain = () => make(null, [{ name: 'Introduction', text: BODY }, { name: 'Keepers', text: `${P2}\n${P1}` }]);
  const mla = () => make('mla', [{ name: 'Heading Block', text: BLOCK }, { name: 'Introduction', text: BODY }, { name: 'Works Cited', text: LIST, template: 'bibliography' }]);
  const apa = () => make('apa', [{ name: 'Introduction', text: `${P1}\n${P2}` }]);
  // what reorg/docFormat.ts formatted(doc, format) hands the writers: every part alike, `picked` saying which of face, size and line spacing she chose
  const dressed = (pub, f) => ({ ...pub, parts: pub.parts.map((p) => ({ ...p, ...f,
    ...(f.page ? { page: { ...p.page, ...f.page } } : {}),
    ...(f.face || f.size || f.page?.lineSpacing ? { picked: { ...(f.face ? { face: true } : {}), ...(f.size ? { size: true } : {}), ...(f.page?.lineSpacing ? { lineSpacing: true } : {}) } } : {}),
  })) });

  const partOf = (bytes, want) => {
    const b = Buffer.from(bytes);
    for (let at = 0; at + 30 < b.length && b.readUInt32LE(at) === 0x04034b50;) {
      const size = b.readUInt32LE(at + 18), name = b.readUInt16LE(at + 26), extra = b.readUInt16LE(at + 28), from = at + 30 + name + extra;
      if (b.toString('utf8', at + 30, at + 30 + name) === want) return b.toString('utf8', from, from + size);
      at = from + size;
    }
    return '';
  };
  const parasOf = (xml) => (xml.match(/<w:p>.*?<\/w:p>|<w:p\s.*?<\/w:p>|<w:p\/>/gs) ?? []).map((p) => ({
    text: p.replace(/<w:br\/>/g, '\n').replace(/<[^>]+>/g, ''), br: /<w:br\/>/.test(p), center: /<w:jc w:val="center"\/>/.test(p), both: /<w:jc w:val="both"\/>/.test(p), style: /<w:pStyle w:val="(\w+)"/.exec(p)?.[1] ?? '',
    indent: /<w:ind [^>]*w:firstLine="720"/.test(p), close: /<w:spacing [^>]*w:after="0"/.test(p), hang: /<w:ind [^>]*w:hanging="720"/.test(p), breaks: /<w:pageBreakBefore\/>/.test(p),
    runs: (p.match(/<w:r>.*?<\/w:r>/gs) ?? []).filter((r) => /<w:t[ >]/.test(r)).map((r) => ({ text: r.replace(/<[^>]+>/g, ''), font: /w:ascii="([^"]+)"/.exec(r)?.[1], sz: /<w:sz w:val="(\d+)"/.exec(r)?.[1] })),
  }));
  const word = (pub) => {
    const bytes = S.proseDocx(pub.title, pub.parts, null);
    return { bytes, paras: parasOf(partOf(bytes, 'word/document.xml')), styles: partOf(bytes, 'word/styles.xml'), notes: parasOf(partOf(bytes, 'word/footnotes.xml')), heads: [1, 2, 3].map((n) => partOf(bytes, `word/header${n}.xml`)).filter(Boolean) };
  };
  const para = (w, text) => w.paras.find((p) => p.text.trim() === text) ?? w.paras.find((p) => p.text.includes(text));
  const docDefault = (w) => /<w:rPrDefault>.*?<\/w:rPrDefault>/s.exec(w.styles)?.[0] ?? '';
  const styleSz = (w, id) => Number(new RegExp(`w:styleId="${id}".*?<w:sz w:val="(\\d+)"`, 's').exec(w.styles)?.[1] ?? 0);

  const p = plain(), pub = S.readPublication(p.ids[0]);
  const w0 = word(pub);
  ok('WD1 Word, nothing picked: Times New Roman 12 in the file\'s defaults, nothing justified, nothing indented', /Times New Roman/.test(docDefault(w0)) && /<w:sz w:val="24"/.test(docDefault(w0)) && !w0.paras.some((x) => x.both || x.indent) && !!para(w0, P1)?.br, { d: docDefault(w0).slice(0, 200), p: para(w0, P1) });

  const w2 = word(dressed(pub, { face: 'Lora', size: 14 }));
  const runs = [...w2.paras, ...w2.notes].flatMap((x) => x.runs);
  const inHeading = (x) => w2.paras.some((q) => q.style.startsWith('Heading') && q.runs.includes(x));
  ok('WD2 Word, her face and size: the file\'s defaults are hers', /w:ascii="Lora"/.test(docDefault(w2)) && /<w:sz w:val="28"/.test(docDefault(w2)), docDefault(w2).slice(0, 220));
  ok('WD2b every run of her words and notes in her face; her own stretch of Arial with the rest', runs.length > 4 && runs.every((r) => r.font === 'Lora' || r.font === undefined) && runs.some((r) => r.text === 'own') && runs.find((r) => r.text === 'own').font === 'Lora', runs.filter((r) => r.font && r.font !== 'Lora'));
  ok('WD2c her words at 14 pt, and no heading smaller', w2.paras.filter((x) => !x.style.startsWith('Heading')).flatMap((x) => x.runs).every((r) => r.sz === '28' || r.sz === undefined) && w2.paras.filter((x) => x.style.startsWith('Heading')).every((x) => x.runs.every((r) => Number(r.sz ?? styleSz(w2, x.style)) >= 28)), w2.paras.filter((x) => x.style.startsWith('Heading')).map((x) => [x.text, x.style, x.runs.map((r) => r.sz)]));

  const w3 = word(dressed(pub, { justify: true }));
  const bodies = [P1, P2].map((x) => para(w3, x));
  ok('WD3 Word, justified: her paragraphs justified, each of her lines its own (no line break inside one), headings not', bodies.every((x) => x && x.both && !x.br && x.text.trim() === (x.text.includes('Lighthouse') ? P1 : P2)) && w3.paras.filter((x) => x.style.startsWith('Heading')).every((x) => !x.both), bodies.concat(w3.paras.filter((x) => x.style.startsWith('Heading'))));
  const m3 = word(dressed(S.readPublication(mla().ids[0]), { justify: true }));
  ok('WD3b under MLA: the heading block not justified, her paragraphs justified', !para(m3, 'Professor Reyes')?.both && !!para(m3, P1)?.both, [para(m3, 'Professor Reyes'), para(m3, P1)]);

  const w4 = word(dressed(pub, { firstLine: true }));
  const [a4, b4] = [P1, P2].map((x) => para(w4, x));
  ok('WD4 Word, first lines in: each line a paragraph half an inch in, no room between; the Section\'s last keeps its room', !!a4 && !!b4 && a4.indent && b4.indent && a4.close && !para(w4, P2)?.br && !para(w4, 'Introduction')?.indent, [a4, b4, para(w4, 'Introduction')]);
  ok('WD4b the last paragraph of a Section keeps its room before the next name', !w4.paras[w4.paras.findIndex((x) => x.text.includes('accord')) ]?.close, w4.paras.map((x) => [x.text.slice(0, 20), x.close]));

  const mPub = S.readPublication(mla().ids[0]);
  const w5 = word(dressed(mPub, { firstLine: false }));
  const [a5, b5] = [P1, P2].map((x) => para(w5, x));
  ok('WD5 Word, room between, even under MLA: no first line in, room between her paragraphs', !!a5 && !!b5 && !a5.indent && !b5.indent && !a5.close && a5.text.trim() === P1 && b5.text.trim() === P2, [a5, b5]);
  ok('WD5b the heading block and the Works Cited as before', !!para(w5, 'Professor Reyes')?.close && !!para(w5, 'Keeper at Night')?.hang && !!para(w5, 'Keeper at Night')?.close, [para(w5, 'Professor Reyes'), para(w5, 'Keeper at Night')]);

  const w6 = word(dressed(pub, { nameAt: 'center' }));
  ok('WD6 Word, Section names centred', !!para(w6, 'Introduction')?.center && !!para(w6, 'Keepers')?.center && !para(w6, 'A Smaller Matter')?.center, [para(w6, 'Introduction'), para(w6, 'Keepers')]);
  const apub = S.readPublication(apa().ids[0]);
  const a0 = word(apub), a1 = word(dressed(apub, { nameAt: 'left' }));
  ok('WD6b names at the left, even under APA (which centres them)', !!para(a0, 'Introduction')?.center && !para(a1, 'Introduction')?.center, [para(a0, 'Introduction'), para(a1, 'Introduction')]);

  const w7 = word(dressed(pub, { bare: true, ownPage: true }));
  ok('WD7 Word, no names, each Section on its own page', !w7.paras.some((x) => x.text.trim() === 'Introduction' || x.text.trim() === 'Keepers') && !!w7.paras.find((x) => x.text.startsWith(P2) && x.breaks) && w7.paras.filter((x) => x.breaks).length === 1, w7.paras.map((x) => [x.text.slice(0, 24), x.breaks]));

  const w8 = word(dressed(pub, { justify: true, firstLine: true, face: 'Lora', size: 14 }));
  const read = await S.readDocx(new Uint8Array(w8.bytes), { parse: parseXml });
  const into = S.createBinder('Where it comes back');
  const plan = S.planImport(read, 'some-other-name.docx');
  const got = await S.makeFile(plan, into.id, 'manuscript', async () => {});
  const back = got.entryIds.map((id) => S.getJournalEntry(id));
  const words = (t) => String(t ?? '').replace(/\[\^\w+\]:?/g, '').replace(/\{\.[^}]*\}|\[|\]|#+ |\*/g, '').replace(/\n{2,}/g, '\n').trim();
  ok('WD8 a formatted Word file comes back as the same Sections and the same words', JSON.stringify(back.map((e) => e.pageSettings?.name ?? null)) === JSON.stringify(['Introduction', 'Keepers']) && words(back[0]?.text).startsWith(`${P1}\n${P2}`) && words(back[1]?.text) === `${P2}\n${P1}`, back.map((e) => e.text));
  // her words as Track Changes kept them, one sentence fewer
  const shown = { parts: dressed(pub, { face: 'Lora' }).parts.map((q) => ({ ...q, md: q.md.replace(P3.slice(0, 20), ''), src: (q.src ?? q.md).replace(P3.slice(0, 20), '') })), merge: S.trackedDoc };
  const w9 = S.proseDocx(pub.title, dressed(pub, { face: 'Lora' }).parts, null, null, null, [], undefined, null, shown);
  ok('WD9 with her changes shown, her face stays in the file\'s defaults', /<w:ins |<w:del /.test(partOf(w9, 'word/document.xml')) && /w:ascii="Lora"/.test(/<w:rPrDefault>.*?<\/w:rPrDefault>/s.exec(partOf(w9, 'word/styles.xml'))?.[0] ?? ''), partOf(w9, 'word/styles.xml').slice(0, 300));
  done();
} catch (e) {
  ok('the check ran to its end', false, String((e && e.stack) || e));
  done();
}
