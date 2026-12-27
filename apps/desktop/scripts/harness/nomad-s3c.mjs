// nomad-s3c.mjs - BROWSERLESS checks for NOMAD S3c: the sky's switches and two mends (Fable, Dec 3, 5:25 am: "The footprint crossing the word count and the scrollbar at rest: mend both in S3c"). No browser, no
// box turn; what is drawn is checked in scripts/harness/nomad-s3c-live.mjs. Here:
//   W1     the rows' words are in the one lexicon (canonical, the id list, the c13 additions)
//   R1-R4  Nomad's rows in the Themes panel: "Stars and walk" (her flourish), the calm test switch (this sitting only), "Look up"; the shared panel loads nothing heavy of Nomad's for the other themes
//   F1     turning Nomad's stars off does not write the old progress style, which Flux's drawing reads; Arbor and Flux write it as before
//   C1-C2  "Look up" lifts the calm in either mode, and a pointer moving over the page does not cut the reveal short; her writing does
//   K1     a footprint is never pressed onto the word count
//   B1-B2  the page's scrollbar shows only while she scrolls, hovers on it or drags it, and never while she writes
//   D1     the doors step aside for the rail's pop-out panels (Themes among them), at once, as they do for the Front and Back menus
//   MUT    mutants each turn their own line red.
// Run: node apps/desktop/scripts/harness/nomad-s3c.mjs  ->  "NOMAD-S3C VERIFY: PASS (n checks)" or "NOMAD-S3C VERIFY: FAIL (x of n)".
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const here = path.dirname(fileURLToPath(import.meta.url));
const DESKTOP = path.resolve(here, '..', '..');
const SRC = path.join(DESKTOP, 'src');
const results = [];
const ok = (name, pass, detail = '') => { results.push({ name, pass: !!pass }); console.log(`${pass ? 'ok  ' : 'FAIL'} ${name}${detail ? ' :: ' + detail : ''}`); };
const read = (p) => { try { return fs.readFileSync(path.join(SRC, p), 'utf8').replace(/\r\n?/g, '\n'); } catch { return null; } };
const require = createRequire(path.join(DESKTOP, 'package.json'));
const { transform } = createRequire(require.resolve('vite'))('esbuild');
const strip = (s) => (s ?? '').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"])\/\/.*$/gm, '$1');
const run = async (src, context = {}) => { const out = await transform(src, { loader: 'ts', format: 'cjs' }); const box = { module: { exports: {} }, ...context }; vm.createContext(box); vm.runInContext(out.code, box); return box.module.exports; };
const SCOPE = ":root[data-nomad][data-theme='nomad']";
function parseRules(text) { const out = []; const s = (text ?? '').replace(/\/\*[\s\S]*?\*\//g, ''); const walk = (t, media) => { let i = 0; while (i < t.length) { const open = t.indexOf('{', i); if (open < 0) break; const head = t.slice(i, open).trim(); let depth = 1, j = open + 1; while (j < t.length && depth) { if (t[j] === '{') depth++; else if (t[j] === '}') depth--; j++; } const body = t.slice(open + 1, j - 1); if (head.startsWith('@media')) walk(body, head); else if (!head.startsWith('@')) out.push({ sel: head, body, media }); i = j; } }; walk(s, null); return out; }

// ================= W, R: THE WORDS AND THE ROWS =================
const WORDS = ['themesSky', 'themesSkyHint', 'themesCalm', 'themesCalmHint', 'themesCalmPointer', 'themesCalmGoal', 'themesLastGoal', 'themesLastGoalHint', 'themesLookUp'];
const canon = read('store/lexicon/canonical/settings.ts') ?? '', terms = read('store/lexicon/terms.ts') ?? '';
let added = ''; try { added = fs.readFileSync(path.resolve(DESKTOP, '..', '..', 'docs', 'cleanup', 'c13-10c-new.txt'), 'utf8'); } catch { /* no list: W1 is red */ }
const missing = WORDS.filter((w) => !new RegExp(`\\b${w}: '`).test(canon) || !terms.includes(`'${w}'`) || !new RegExp(`\\b${w}\\b`).test(added));
ok('W1 every new word is canonical, in the id list and in the c13 additions', missing.length === 0, missing.join(' '));

const panel = read('components/settings/ThemeCustomize.tsx') ?? '';
const nomadRows = /function NomadRows[\s\S]*?\n}\n/.exec(panel)?.[0] ?? '';
ok('R1 "Stars and walk" is her flourish for Nomad, greyed while Distraction Free is on', /id="sky"/.test(nomadRows) && /useFlourishChosen\('nomad'\)/.test(nomadRows) && /setFlourishOff\('nomad', !v\)/.test(nomadRows) && /id="sky"[^>]*off=\{quiet\}/.test(nomadRows));
ok('R2 the calm test switch: both behaviours, nothing saved', /data-tc-row="calm"/.test(nomadRows) && /setCalmMode\(/.test(panel) && /data-pick="pointer"/.test(nomadRows) && /data-pick="goal"/.test(nomadRows) && !/setPref\(|localStorage/.test(strip(nomadRows)));
ok('R3 "Look up" asks the sky to play her last finished goal again, and waits for one to exist', /data-tc-row="lookUp"/.test(nomadRows) && /askLookUp\(\)/.test(nomadRows) && /useFinishedGoals\(\)/.test(nomadRows) && /disabled=\{[^}]*finished/.test(nomadRows));
const imported = [...panel.matchAll(/from '\.\.\/\.\.\/nomad\/(\w+)'/g)].map((m) => m[1]).sort();
const bare = (name) => [...(read(`nomad/${name}.ts`) ?? "from 'missing'").matchAll(/from '([^']+)'/g)].map((m) => m[1]).filter((s) => s !== 'react');
// PARKED, NOT DELETED (NOMAD, Dec 25: the new land's one switch is read there too; nomad/newLand.ts imports nothing at all), verbatim:
//> ok('R4 the shared panel takes only the two small bridges (calm, lookUp), and they import nothing but React', imported.join(',') === 'calm,lookUp' && bare('calm').length === 0 && bare('lookUp').length === 0, imported.join(',') || 'no nomad import');
// PARKED, NOT DELETED (NOMAD, Dec 26: Transition's switch stands in the same panel, and switched off it turns the light back; nomad/turn.ts is a fourth small bridge, held to the three files it takes): the old line verbatim
//> ok('R4b [successor] the shared panel takes only the two small bridges (calm, lookUp) and the new land\'s switch, and they import nothing but React', imported.join(',') === 'calm,lookUp,newLand' && ['calm', 'lookUp', 'newLand'].every((n) => bare(n).length === 0), imported.join(',') || 'no nomad import');
const turns = [...(read('nomad/turn.ts') ?? '').matchAll(/^import .* from '([^']+)'/gm)].map((m) => m[1]).sort().join();
ok('R4b [successor of the successor] the shared panel takes only the three small bridges (calm, lookUp, turn) and the new land\'s switch; calm, lookUp and newLand import nothing but React, turn only the saved choice, the last key and that switch', imported.join(',') === 'calm,lookUp,newLand,turn' && ['calm', 'lookUp', 'newLand'].every((n) => bare(n).length === 0) && turns === '../store/lastKey,../store/themeCustom,./newLand', `${imported.join(',') || 'no nomad import'} :: turn takes ${turns}`);

// ================= F: THE OLD PROGRESS STYLE =================
const flourish = read('store/flourish.ts') ?? '';
const writes = async (src, theme) => {
  const said = [];
  const body = /export function setFlourishOff\([\s\S]*?\n}\n/.exec(src)?.[0];
  if (!body) return null;
  const m = await run(body, { setWritingSettings: (v) => said.push(v.progressStyle), flourishPinned: () => false, getPref: () => undefined, setPref: () => {}, FLOURISH_FACT: 'flourishOff' });
  m.setFlourishOff(theme, true);
  return said;
};
const [wn, wp, wf, wm] = [await writes(flourish, 'nomad'), await writes(flourish, 'plateau'), await writes(flourish, 'flux'), await writes(flourish, 'machina')];
ok('F1 Nomad\'s stars off leaves the old progress style alone (Flux reads it); Arbor and Flux write it as before, Machina does not', wn?.length === 0 && wp?.join() === 'bar' && wf?.join() === 'bar' && wm?.length === 0, JSON.stringify({ nomad: wn, plateau: wp, flux: wf, machina: wm }));
ok('MUT1 the old condition turns F1 red', (await writes(flourish.replace("theme === 'plateau' || theme === 'flux'", "theme !== 'machina'"), 'nomad'))?.length === 1);

// ================= C: THE CALM AND THE REVEAL =================
const calmSrc = read('nomad/calm.ts') ?? '';
const lifts = async (src) => {
  let move = null, timers = [], lifted = false;
  const ground = { closest: () => null };
  const m = await run(src, {
    document: { documentElement: { toggleAttribute: (_n, on) => { lifted = on; } }, addEventListener: (_t, fn) => { move = fn; }, querySelector: () => ({}) },
    window: { setTimeout: (fn) => { timers.push(fn); return timers.length; }, clearTimeout: (id) => { if (id) timers[id - 1] = null; } },
  });
  if (!m.reveal) return null;
  m.initCalm();
  const over = () => move({ pointerType: 'mouse', target: { closest: () => ground } });
  const out = {};
  m.setCalmMode('goal'); m.reveal(); out.goal = lifted;
  m.setCalmMode('pointer'); m.reveal(); over(); out.heldOverPage = lifted;
  m.settle(); out.wrote = lifted;
  m.reveal(); timers.filter(Boolean).forEach((fn) => fn()); out.ended = lifted;
  return out;
};
const seen = await lifts(calmSrc);
ok('C1 a reveal lifts the calm in either mode, and a pointer over the page does not cut it short', seen?.goal === true && seen?.heldOverPage === true, JSON.stringify(seen));
ok('C2 her writing ends a reveal at once, and it ends by itself', seen?.wrote === false && seen?.ended === false, JSON.stringify(seen));
const loose = await lifts(calmSrc.replace('if (held || ', 'if ('));
ok('MUT2 a pointer that cuts the reveal turns C1 red', loose !== null && loose.heldOverPage === false);

// ================= K: THE FOOTPRINT AND THE WORD COUNT =================
const walkSrc = read('nomad/walk.ts') ?? '';
const w = await run(walkSrc);
const box = [{ left: 284, top: 679, right: 391, bottom: 691 }];
const sky = read('nomad/SkyLayer.tsx') ?? '';
ok('K1 a footprint is never pressed onto the word count: the readout\'s own boxes are measured at her pause, and the marks on them are left out',
  !!w.clearOf && w.clearOf(340, 685, box) === false && w.clearOf(397, 685, box) === false && w.clearOf(340, 710, box) === true && w.clearOf(600, 685, box) === true && w.clearOf(340, 685, []) === true
  && /\.desk-frame-instrument/.test(sky) && /clearOf\(/.test(sky));

// ================= B: THE SCROLLBAR =================
const mount = read('nomad/mount.tsx') ?? '';
const css = read('styles/nomad-v1.css') ?? '';
const rules = parseRules(css).filter((r) => !r.media && r.sel.includes(SCOPE) && /--wz-sb-thumb/.test(r.body));
const rest = rules.findIndex((r) => /\.mode-scroll$/.test(r.sel) && !/data-wz-writing/.test(r.sel) && /--wz-sb-thumb\s*:\s*transparent/.test(r.body));
const on = rules.findIndex((r) => /\.mode-scroll\[data-arbor2-sb='on'\]$/.test(r.sel) && /color-mix/.test(r.body));
const writing = rules.findIndex((r) => /data-wz-writing='true'/.test(r.sel) && /\.mode-scroll$/.test(r.sel) && /transparent/.test(r.body));
ok('B1 the scrollbar rests unseen and shows while she scrolls, hovers on it or drags it (the app\'s one reveal, started for Nomad)', rest >= 0 && on > rest && /mountScrollReveal\(\)/.test(mount), JSON.stringify({ rest, on }));
ok('B2 it never shows while she writes: that rule weighs the same as the "on" rule, so it stands after it', writing > on && on >= 0, JSON.stringify({ on, writing }));

// ================= D: THE DOORS AND THE PANELS =================
const doorsSrc = read('nomad/DoorsLayer.tsx') ?? '';
const aside = (src) => { const s = strip(src); return s.includes("shown('.wz-cascade-panel')") && s.includes("document.addEventListener('wz-rail-popout'") && s.includes("document.removeEventListener('wz-rail-popout'"); };
ok('D1 the doors step aside for the rail\'s pop-out panels, at once (the app says when one changes)', aside(doorsSrc));
ok('MUT3 doors that know only the Front and Back menus turn D1 red', !aside(doorsSrc.replace("shown('.wz-cascade-panel')", 'null')));

// ================= P: HOW THE ROWS LOOK =================
const nomadRules = parseRules(css).filter((r) => r.sel.includes(SCOPE));
ok('P1 a choice in a panel row is Nomad\'s orange underline and no box, and its words stay on one line', nomadRules.some((r) => /::after$/.test(r.sel) && r.sel.includes(".wz-tc-seg button[aria-pressed='true']") && /var\(--brass\)/.test(r.body))
  && nomadRules.some((r) => r.sel.includes(".wz-tc-seg button[aria-pressed='true']") && !/::after/.test(r.sel) && /box-shadow\s*:\s*none/.test(r.body))
  && nomadRules.some((r) => /\.wz-tc-seg button$/.test(r.sel) && /white-space\s*:\s*nowrap/.test(r.body)));

const failed = results.filter((r) => !r.pass);
console.log(failed.length ? `NOMAD-S3C VERIFY: FAIL (${failed.length} of ${results.length})` : `NOMAD-S3C VERIFY: PASS (${results.length} checks)`);
process.exit(failed.length ? 1 : 0);
