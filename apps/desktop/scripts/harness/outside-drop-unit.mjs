// WHAT COMES IN FROM OUTSIDE (MOBILE-B; Fable, Dec 24, 1:06 am: "a link dropped or pasted on a Board or into Sources becomes a Card (its address, and its title if the drop carries one; the app fetches nothing); a
// picture as today, and into Sources too; words from outside are refused there as on a Page, with the wall's own one line. A PDF or any other file: one kind line, never silence"). Browserless: the real
// store/outsideDrop.ts bundled with esbuild.
//   D1  a dragged link is a link, with the title the drag carries
//   D2  a pasted address on its own line is a link; an address inside other words is words
//   D3  only web addresses are links
//   D4  words from outside are words (to be refused); a drag or paste of Wrizo's own kinds is left alone
//   D5  a picture file is a picture, even when the drag also carries its address; a PDF or other file is said to be one that can't be kept; mixed gives both
//   D6  nothing is read from a title but its letters: tags and entities come out as text, and a long title is cut
//
// Run:  node apps/desktop/scripts/harness/outside-drop-unit.mjs
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const DESKTOP = path.resolve(here, '..', '..');
const SRC = path.join(DESKTOP, 'src');
const require = createRequire(path.join(DESKTOP, 'package.json'));
const { build } = createRequire(require.resolve('vite'))('esbuild');

const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${String(detail).slice(0, 900)}]` : ''}`); };
const J = (v) => JSON.stringify(v);
const WANT = 6;
if (!fs.existsSync(path.join(SRC, 'store', 'outsideDrop.ts'))) {
  console.log('FAIL  src/store/outsideDrop.ts does not exist yet\n\nOUTSIDE-DROP-UNIT VERIFY: FAIL - 1/1 failed');
  process.exit(1);
}
const res = await build({ stdin: { contents: "export * from './store/outsideDrop';", resolveDir: SRC, loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent' });
const m = await import('data:text/javascript;base64,' + Buffer.from(res.outputFiles[0].text).toString('base64'));

const data = (kinds, files = []) => ({ types: [...Object.keys(kinds), ...(files.length ? ['Files'] : [])], getData: (t) => kinds[t] ?? '', files });
const file = (name, type) => ({ name, type, size: 10 });
const run = (label, fn) => { try { const [pass, detail] = fn(); ok(label, pass, detail); } catch (e) { ok(label, false, `threw: ${e && e.message}`); } };
const URL1 = 'https://example.org/tides?year=2026';

run('D1: a dragged link is a link, with the title the drag carries', () => {
  const chrome = m.readOutside(data({ 'text/uri-list': URL1, 'text/plain': URL1, 'text/html': `<a href="${URL1}">The Tide Tables</a>` }));
  const moz = m.readOutside(data({ 'text/x-moz-url': `${URL1}\nThe Tide Tables`, 'text/uri-list': URL1 }));
  const bare = m.readOutside(data({ 'text/uri-list': `# a comment\r\n${URL1}\r\n` }));
  return [J(chrome.link) === J({ url: URL1, title: 'The Tide Tables' }) && J(moz.link) === J({ url: URL1, title: 'The Tide Tables' }) && J(bare.link) === J({ url: URL1, title: '' }) && !chrome.words && chrome.pictures.length === 0, J([chrome, moz, bare])];
});
run('D2: a pasted address on its own is a link; an address among words is words', () => {
  const lone = m.readOutside(data({ 'text/plain': `  ${URL1}\n` }));
  const among = m.readOutside(data({ 'text/plain': `See ${URL1} for the tides.` }));
  const two = m.readOutside(data({ 'text/plain': `${URL1}\nhttps://example.org/two` }));
  return [lone.link?.url === URL1 && !lone.words && among.link === null && among.words && two.link === null && two.words, J([lone, among, two])];
});
run('D3: only web addresses are links', () => {
  const out = ['javascript:alert(1)', 'data:text/html,x', 'file:///C:/x.txt', 'ftp://example.org/x', 'mailto:a@example.org'].map((u) => m.readOutside(data({ 'text/uri-list': u })).link);
  return [out.every((l) => l === null) && m.readOutside(data({ 'text/plain': 'HTTP://EXAMPLE.ORG/A' })).link?.url === 'HTTP://EXAMPLE.ORG/A', J(out)];
});
run('D4: words from outside are words; Wrizo\'s own drags and pastes are left alone', () => {
  const words = m.readOutside(data({ 'text/plain': 'The harbour was shut.', 'text/html': '<p>The harbour was shut.</p>' }));
  const own = [data({ 'text/x-wrizo-field': 'born', 'text/plain': 'x' }), data({ 'application/x-wrizo-row': 'a' }), data({ 'application/x-wrizo+json': '{}', 'text/plain': 'mine' })].map((d) => m.readOutside(d));
  return [words.words && words.link === null && own.every((o) => o === null) && m.readOutside(data({})) === null, J([words, own])];
});
run('D5: a picture file is a picture even with its address beside it; another file can\'t be kept; mixed gives both', () => {
  const pic = m.readOutside(data({ 'text/uri-list': URL1, 'text/html': `<img src="${URL1}">` }, [file('quay.jpg', 'image/jpeg')]));
  const pdf = m.readOutside(data({}, [file('ledger.pdf', 'application/pdf')]));
  const mixed = m.readOutside(data({}, [file('a.png', 'image/png'), file('b.docx', '')]));
  return [pic.pictures.length === 1 && pic.link === null && !pic.words && !pic.other && pdf.other && pdf.pictures.length === 0 && mixed.pictures.length === 1 && mixed.other, J([pic.pictures.length, pic.link, pdf.other, mixed.pictures.length, mixed.other])];
});
run('D6: a title is only its letters, and a long one is cut', () => {
  const t = m.readOutside(data({ 'text/uri-list': URL1, 'text/html': `<a href="${URL1}"><b>Tides</b> &amp; <script>x()</script>Times</a>` })).link.title;
  const long = m.readOutside(data({ 'text/x-moz-url': `${URL1}\n${'word '.repeat(100)}` })).link.title;
  return [t === 'Tides & Times' && long.length <= 200 && long.startsWith('word word'), J([t, long.length])];
});

const failed = checks.filter((c) => !c.pass).length + (checks.length === WANT ? 0 : 1);
console.log(`\nOUTSIDE-DROP-UNIT VERIFY: ${failed ? `FAIL - ${failed}/${checks.length} failed` : `PASS (${checks.length} checks)`}`);
process.exit(failed ? 1 : 0);
