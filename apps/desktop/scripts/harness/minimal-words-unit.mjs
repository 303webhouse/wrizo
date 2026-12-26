// "DISTRACTION FREE" READS "MINIMAL" (Nick, Dec 3, 4:59 pm; Fable's order to FIX): every place she can read the old name says the new one, and nothing saved changes.
// Browser-free: it reads the app's sources with their comments taken out (the code keeps its own names - distractionFree, data-distraction-free - which she never reads).
//   MW1  no words in the app read "Distraction Free", in any case, with a space or a hyphen
//   MW2  no words call anything "distractions" (the flourishes are not distractions)
//   MW3  the switch, its "on" line, its box and the notice that names it say Minimal, in the canonical words and in every theme's own
//   MW4  CONTROL: the saved fact keeps its name (users.prefs.distractionFree), and the sweep did read the files it claims to
// Run: node scripts/harness/minimal-words-unit.mjs (from apps/desktop; Actions)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SRC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'src');
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'} ${name}${pass || !detail ? '' : '  ' + String(detail).slice(0, 900)}`); };

const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
const files = walk(SRC).filter((f) => /\.(ts|tsx|css|html)$/.test(f));
const rel = (f) => path.relative(SRC, f).split(path.sep).join('/');
// the source without its comments: blocks first (JSX's too), then a line comment that starts a line or follows a space
const bare = (text) => text.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, '')).split(/\r?\n/).map((line) => line.replace(/(^|\s)\/\/.*$/, '$1')).join('\n');
const hits = (re) => files.flatMap((f) => bare(fs.readFileSync(f, 'utf8')).split('\n').flatMap((line, i) => (re.test(line.replace(/data-distraction-free/g, '')) ? [`${rel(f)}:${i + 1} ${line.trim().slice(0, 110)}`] : [])));

// PARKED (TRUST, Dec 25; Fable, 8:41 am: "distraction free" in reorg/find/findTools.ts is a word SHE may type into Find to reach Minimal; no screen shows it), the old lines verbatim:
//>const old = hits(/distraction[ -]free/i);
//>ok('MW1 no words in the app read "Distraction Free"', old.length === 0, `${old.length}: ${old.join(' | ')}`);
// SUCCESSOR: a tool's search words are left out BY NAME (that file, that word, inside a tool's own list of everyday words) and nothing else is.
const SEARCH_WORD = { file: 'reorg/find/findTools.ts', word: 'distraction free' };
const unsought = (line) => (line.startsWith(`${SEARCH_WORD.file}:`) && /^\S+:\d+ tool\(/.test(line) ? !/distraction[ -]free/i.test(line.replace(/\[[^\]]*\], '[a-z]+', \[[^\]]*\]/, (m) => m.replace(`'${SEARCH_WORD.word}', `, '').replace(`, '${SEARCH_WORD.word}'`, ''))) : false);
const whole = (re) => files.flatMap((f) => bare(fs.readFileSync(f, 'utf8')).split('\n').flatMap((line, i) => (re.test(line.replace(/data-distraction-free/g, '')) ? [`${rel(f)}:${i + 1} ${line.trim()}`] : [])));
const old = whole(/distraction[ -]free/i).filter((l) => !unsought(l));
ok('MW1 no words in the app read "Distraction Free"', old.length === 0, `${old.length}: ${old.map((l) => l.slice(0, 140)).join(' | ')}`);
// its mutant: the same words on a screen are still caught, in that file's own words too
const onScreen = ["store/lexicon/canonical/chrome.ts:1 sessionQuiet: 'Distraction Free',", `${SEARCH_WORD.file}:1 tool('minimal', 'distraction free', ['stripSettings'], 'look', ['quiet'], {}),`, `${SEARCH_WORD.file}:2 const HEAD = 'Distraction Free';`];
ok('MW1 (mutant): the words on a screen are still caught, there as anywhere', onScreen.filter((l) => !unsought(l)).length === onScreen.length, onScreen.filter((l) => unsought(l)).join(' | '));
const called = hits(/\bdistractions\b/i);
ok('MW2 no words call anything "distractions"', called.length === 0, called.join(' | '));

// every value each key is given, in the canonical words and in the themes' own
const lexicon = files.filter((f) => rel(f).startsWith('store/lexicon/') && f.endsWith('.ts')).map((f) => [rel(f), bare(fs.readFileSync(f, 'utf8'))]);
const values = (key) => lexicon.flatMap(([file, text]) => [...text.matchAll(new RegExp(`\\b${key}:\\s*(?:\\{\\s*f:\\s*)?'((?:[^'\\\\]|\\\\.)*)'`, 'g'))].map((m) => [file, m[1]]));
const WANT = {
  sessionQuiet: (v) => v === 'Minimal',
  sessionQuietOn: (v) => v === 'Minimal is on.',
  themesDfAbout: (v) => v === 'What Minimal turns off',
  themesDfHead: (v) => v === 'Minimal turns off',
  modeNoticeQuiet: (v) => /^Or turn on Minimal in the (theme|Skin) menu\.$/.test(v),
};
const wrong = Object.entries(WANT).flatMap(([key, good]) => { const got = values(key); return got.length && got.every(([, v]) => good(v)) ? [] : [`${key}: ${got.map(([f, v]) => `${f}='${v}'`).join(', ') || 'not found'}`]; });
ok('MW3 the switch, its "on" line, its box and the notice say Minimal, everywhere they are given', wrong.length === 0, wrong.join(' | '));

const flourish = fs.readFileSync(path.join(SRC, 'store', 'flourish.ts'), 'utf8');
ok('MW4 CONTROL: the saved fact keeps its name, and the sweep read the app', /DISTRACTION_FACT = 'distractionFree'/.test(flourish) && files.length > 200 && lexicon.length > 3, `files ${files.length}, lexicon ${lexicon.length}`);

const bad = checks.filter((c) => !c.pass).length;
if (process.env.HARNESS_PARKED === '1') console.log('\nMINIMAL-WORDS-UNIT PARKED: PASS (0 records) - a new file; it parks nothing of its own');
console.log(bad ? `\nMINIMAL-WORDS-UNIT VERIFY: FAIL - ${bad}/${checks.length} failed` : `\nMINIMAL-WORDS-UNIT VERIFY: PASS (${checks.length} checks)`);
process.exit(bad ? 1 : 0);
