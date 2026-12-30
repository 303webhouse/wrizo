// WHAT THE RECEIVER LOOKS FOR FIRST, BROWSERLESS (PRESETS-B; Fable, Dec 27, 4:05 am, out of the walk "every preset, out of the door", and 3:45 am on the apostrophes).
//   R1  the Sections each receiver looks for stand in their presets, first where they are read first
//   R2  each has its question; Press Release's last one says to end with ###
//   R3  what is hers stays out of the file (The Meeting, Addresses, the Header, FAQ's "Question N" ...); "For Immediate Release" prints
//   R4  a Headline's first words are its heading in Profile, Explainer, Investigation and Column too, and so is a FAQ question typed into its Section
//   R5  no name of ours that can reach her file holds a straight apostrophe, and a Page made before, with the straight ones, is still asked its questions
// VERIFY: the verdict line at the foot (RECEIVERS-UNIT-DEC27 VERIFY). Run: node scripts/harness/receivers-unit-dec27.mjs   (from apps/desktop)
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const DESKTOP = join(dirname(fileURLToPath(import.meta.url)), '..', '..'), SRC = join(DESKTOP, 'src');
const { build } = createRequire(createRequire(join(DESKTOP, 'package.json')).resolve('vite'))('esbuild');
const J = JSON.stringify;
const mem = new Map();
globalThis.localStorage ??= { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => void mem.set(k, String(v)), removeItem: (k) => void mem.delete(k), clear: () => mem.clear(), key: () => null, length: 0 };
globalThis.sessionStorage ??= globalThis.localStorage;
const results = [];
const ok = (name, pass, detail) => results.push({ name, pass: !!pass, detail });

const FIRST = {
  'meeting-minutes': ['The Meeting', 'Attendees'], 'cover-letter': ['Addresses', 'Why This Role'], 'decision-memo': ['Header', 'Decision Needed'], newsletter: ['Name and Date', 'Opening'],
  'grant-application': ['The Request', 'Summary'], recipe: ['About It', 'Yield and Time', 'Ingredients'], profile: ['Headline', 'The Scene'], explainer: ['Headline', 'The Question'],
  investigation: ['Headline', 'The Finding'], column: ['Headline', 'The Hook'], 'press-release': ['For Immediate Release', 'Headline'], 'book-review': ['The Book', 'What It Tries to Do'],
};
const HERS = { 'meeting-minutes': ['the meeting'], 'cover-letter': ['addresses'], 'decision-memo': ['header'], newsletter: ['name and date'], 'grant-application': ['the request'], recipe: ['yield and time'], profile: ['headline'], explainer: ['headline'], investigation: ['headline'], column: ['headline'], faq: ['question 1', 'question 5'] };

try {
  const r = await build({ stdin: { contents: "export { PRESETS, presetParts, sourcesName } from './reorg/docKinds'; export { SECTION_ASKS, askOf, herNames, isHeadline, presetOfNames } from './reorg/sectionAsks'; export { PRESET_TYPE } from './reorg/pageTypes';", resolveDir: SRC, loader: 'ts' },
    bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent', jsx: 'automatic', nodePaths: [join(DESKTOP, 'node_modules')], loader: { '.css': 'empty', '.png': 'empty', '.svg': 'empty' } });
  const T = await import('data:text/javascript;base64,' + Buffer.from(r.outputFiles[0].text).toString('base64'));
  const preset = (id) => T.PRESETS.find((p) => p.id === id);
  const names = (id) => T.presetParts(preset(id), 'none');
  const type = (id) => T.PRESET_TYPE[id] ?? null;

  const r1 = Object.entries(FIRST).filter(([id, w]) => J(names(id).slice(0, w.length)) !== J(w)).map(([id]) => `${id}: ${names(id).slice(0, 3).join(' | ')}`);
  ok('R1 the Sections each receiver looks for stand in their presets, first where they are read first', !r1.length, r1);

  const asks = (id, n) => T.askOf(names(id), type(id), n);
  const NEW = { 'meeting-minutes': 'The Meeting', 'cover-letter': 'Addresses', 'decision-memo': 'Header', newsletter: 'Name and Date', 'grant-application': 'The Request', recipe: 'Yield and Time', profile: 'Headline', explainer: 'Headline', investigation: 'Headline', column: 'Headline', 'press-release': 'For Immediate Release', 'book-review': 'The Book' };
  const r2 = Object.entries(NEW).filter(([id, n]) => !asks(id, n)).map(([id, n]) => `${id}: ${n}`);
  const last = asks('press-release', 'Contact');
  ok('R2 each has its question; Press Release\'s last one says to end with ###', !r2.length && /###/.test(last ?? '') && /yield|feed/i.test(asks('recipe', 'Yield and Time') ?? '') && /author/i.test(asks('book-review', 'The Book') ?? ''), { r2, last });

  const hers = (id) => T.herNames(names(id), type(id));
  const r3 = Object.entries(HERS).filter(([id, w]) => w.some((n) => !hers(id).has(n))).map(([id]) => `${id}: ${[...hers(id)].join(', ')}`);
  ok('R3 what is hers stays out of the file; "For Immediate Release" prints', !r3.length && !hers('press-release').has('for immediate release') && !hers('explainer').has('the question'), { r3, pr: [...hers('press-release')] });

  const head = (id, n) => T.isHeadline(names(id), type(id), n);
  const r4 = ['profile', 'explainer', 'investigation', 'column'].filter((id) => !head(id, 'Headline'));
  ok('R4 a Headline\'s first words are its heading in the four, and a FAQ question typed into its Section', !r4.length && head('faq', 'Question 3') && !head('faq', 'Question 3 and more') && !T.isHeadline(['Question 1', 'Why', 'Because'], null, 'Question 1'), { r4 });

  const every = T.PRESETS.flatMap((p) => [...p.parts, ...Object.values(p.variants ?? {}).flat(), ...(p.play?.plain ?? [])].filter((n) => n !== '{sources}').map((n) => [p.id, n]));
  const words = ['apa', 'mla', 'chicago', 'ap', 'none'].map((s) => T.sourcesName(s)).filter(Boolean);
  const straight = [...every.filter(([, n]) => /["']/.test(n)).map(([id, n]) => `${id}: ${n}`), ...words.filter((w) => /["']/.test(w))];
  const old = T.askOf(['The Problem', "Who It's For", "What We'll Build", "What We Won't", "How We'll Know It Worked", 'Open Questions'], 'work', "Who It's For");
  ok(`R5 no name of ours that can reach her file holds a straight apostrophe (${every.length} read), and a Page with the straight ones is still asked`, every.length > 300 && !straight.length && !!old, { straight: straight.slice(0, 8), old });
} catch (e) { ok('the preset book loads', false, String(e?.stack || e).slice(0, 700)); }

let failed = 0;
for (const x of results) { if (!x.pass) failed += 1; console.log(`${x.pass ? 'PASS' : 'FAIL'}  ${x.name}${x.pass ? '' : `  -- ${J(x.detail).slice(0, 1400)}`}`); }
console.log(`RECEIVERS-UNIT-DEC27 VERIFY: ${failed || results.length < 5 ? `FAIL - ${failed}/${results.length} failed` : `PASS (${results.length} checks)`}`);
process.exit(failed || results.length < 5 ? 1 : 0);
