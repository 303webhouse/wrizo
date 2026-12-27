// FACES, WHAT ITS CHOICES SHOW (INK; Fable, Dec 27, 12:59 and 1:02 am); no browser.
//   TL1  somebody who laughs has their eyes shut: with Eyes, Eye Color or Mouth open every tile shows them at rest, and picking one puts them at rest
//   TL2  what they have on is pictured on them (a second press takes it off)
//   TL3  the worlds are the kit's own: a world a row names is offered, and no list in the app has to name it first
//   TL4  Clothes, and Trousers and Skirts, are pictured without a coat over them; the pick keeps her coat (Fable, Dec 27, 3:13 am)
//   TL5  in Clothes and Coats the hands are empty; the pick keeps what they held (3:45 am)
// Run: node scripts/harness/faces-tiles-dec27.mjs (from apps/desktop). Browserless.
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(here, '..', '..'), SRC = path.join(ROOT, 'src');
const esbuild = createRequire(createRequire(path.join(ROOT, 'package.json')).resolve('vite'))('esbuild');
const built = await esbuild.build({ stdin: { contents: "import './people/cast.js'; export * from './studio/faces/walk'; export { WEAR } from './people/figure.js'; export { WORLDS } from './people/cast.js';", resolveDir: SRC, loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'neutral', logLevel: 'silent' });
const F = await import('data:text/javascript;base64,' + Buffer.from(built.outputFiles[0].text).toString('base64'));
const checks = [], EXPECTED = 5;
const ok = (name, pass, got) => { checks.push(pass); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass ? '' : `  -- ${JSON.stringify(got).slice(0, 700)}`}`); };
const part = (id) => F.FACE_PARTS.find((p) => p.id === id);
const laughing = { ...F.someone(4321, {}), mood: 'laugh' };
const rest = ['eyes', 'iris', 'mouth'].flatMap((id) => F.choicesFor(laughing, part(id)).filter((c) => (c.shows ?? c.who).mood || c.who.mood || !c.rest).map((c) => `${id}:${c.key}`));
ok('TL1: with Eyes, Eye Color or Mouth open, everybody is pictured at rest, and a pick puts them at rest', rest.length === 0 && F.choicesFor(laughing, part('nose')).every((c) => (c.shows ?? {}).mood === 'laugh' && !c.rest), rest.slice(0, 6));
const hatted = { ...laughing, mood: null, extras: ['hat'] };
const on = F.choicesFor(hatted, part('hats')).find((c) => c.on);
ok('TL2: what they have on is pictured on them', !!on && (on.shows?.extras ?? []).includes(on.key) && !(on.who.extras ?? []).includes(on.key), { key: on?.key, shows: on?.shows?.extras, who: on?.who.extras });
const worldsNow = () => (typeof F.worlds === 'function' ? F.worlds() : F.WORLDS);
const before = [...worldsNow()];
// SUPERSEDED (Fable, Dec 27, 2:43 am: the worlds come from the kit's WORLDS, each with its name; a row alone no longer makes one). The former lines, verbatim:
//> F.WEAR.top.push({ id: 'x-one', name: 'One', world: 'court' }, { id: 'x-two', name: 'Two', world: 'court' });
//> const after = [...worldsNow()];
//> ok('TL3: the worlds are the kit\'s own: one a row names is offered, after those that were', !before.includes('court') && after.includes('court') && JSON.stringify(after.filter((w) => w !== 'court')) === JSON.stringify(before), { before, after });
// SUPERSEDED (the kit has a world called drawing now). The former lines, verbatim:
//> F.WORLDS.drawing = 'The Drawing Room';
//> ok('TL3: the worlds are the kit\'s own: one the kit names is offered, after those that were', !before.includes('drawing') && after.includes('drawing') && JSON.stringify(after.filter((w) => w !== 'drawing')) === JSON.stringify(before), { before, after });
F.WORLDS['x-later'] = 'A Later World';
const after = [...worldsNow()];
ok('TL3: the worlds are the kit\'s own: one the kit names is offered, after those that were', !before.includes('x-later') && after.includes('x-later') && JSON.stringify(after.filter((w) => w !== 'x-later')) === JSON.stringify(before), { before, after });
const coated = { ...F.someone(4321, {}), mood: null, coat: 'trench', top: 'jumper', bottom: 'jeans' };
const under = ['top', 'bottom'].flatMap((id) => F.choicesFor(coated, F.WHOLE_PARTS.find((p) => p.id === id)).filter((c) => c.shows.coat !== null || c.who.coat !== 'trench').map((c) => `${id}:${c.key}`));
ok('TL4: Clothes, and Trousers and Skirts, are pictured without the coat over them, and a pick keeps it; Shoes are pictured with it', under.length === 0 && F.choicesFor(coated, F.WHOLE_PARTS.find((p) => p.id === 'shoes')).some((c) => c.shows.coat === 'trench'), under.slice(0, 6));
const holding = { ...coated, held: 'teacup' };
const hands = ['top', 'coat'].flatMap((id) => F.choicesFor(holding, F.WHOLE_PARTS.find((p) => p.id === id)).filter((c) => c.shows.held !== null || c.who.held !== 'teacup').map((c) => `${id}:${c.key}`));
ok('TL5: in Clothes and Coats the hands are empty, and a pick keeps what they held; Shoes are pictured with it', hands.length === 0 && F.choicesFor(holding, F.WHOLE_PARTS.find((p) => p.id === 'shoes')).some((c) => c.shows.held === 'teacup'), hands.slice(0, 6));
const fails = checks.filter((c) => !c).length + (checks.length === EXPECTED ? 0 : 1);
console.log(fails ? `\nFACES-TILES VERIFY: FAIL - ${fails}/${EXPECTED} failed` : `\nFACES-TILES VERIFY: PASS (${checks.length} checks)`);
process.exit(fails ? 1 : 0);
