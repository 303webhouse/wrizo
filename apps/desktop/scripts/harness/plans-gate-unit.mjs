// PLANS IS ASKED THROUGH ONE GATE THAT TAKES A THEME (Fable, Dec 17, 1:51 pm). Browserless: it reads the source. Which themes are in the table is one line in store/plansGate.ts; no reader names a theme.
//   TABLE    plansGate.ts exports plansOn(theme): the device's switch, and the theme in THEMES
//   READS    each of the ten readers asks plansOn
//   NAMED    no file in src pairs the switch with a theme's name by hand
//   OFFERED  the two tables' rows (Session Notes, Tabletop Campaign) are offered through plansOn
//   MUT      each rule, given the old line back, goes red
// Run:  node apps/desktop/scripts/harness/plans-gate-unit.mjs
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { srcText } from '../global-css.mjs';

const src = new URL('../../src/', import.meta.url);
// the Board's source is read as the join of its parts (srcText), as every Board reader does (c13-10g)
const rd = (p) => srcText(fileURLToPath(src), p).replace(/\r\n/g, '\n');
const files = fs.readdirSync(src, { recursive: true }).map((p) => String(p).replace(/\\/g, '/')).filter((p) => /\.tsx?$/.test(p));
const all = Object.fromEntries(files.map((p) => [p, rd(p)]));
const code = (t) => t.split('\n').filter((l) => !/^\s*(\/\/|\*|\/\*)/.test(l)).join('\n');

const checks = [];
const ok = (name, pass, detail = '') => { checks.push(!!pass); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${detail}]` : ''}`); };

const READERS = ['components/BoardEditor.tsx', 'reorg/backMenu/AnalyzeProject.tsx', 'reorg/backMenu/BackPlan.tsx', 'reorg/boardKinds/useBoardKinds.ts', 'reorg/panels/DocsPanel.tsx', 'reorg/panels/ProjectsPanel.tsx',
  'reorg/projects/projectTypesGate.ts', 'reorg/room/roomDoor.ts', 'reorg/story/storyGate.ts', 'store/planShowing.ts'];
const tableOk = (t) => /export const plansOn = \(theme: string\): boolean => PLANS_GATE && THEMES\.includes\(theme\);/.test(t) && /const THEMES: readonly string\[\] = \[[^\]]*'machina'[^\]]*\];/.test(t);
const readsOk = (t) => !!t && /\bplansOn\(/.test(code(t)) && /import \{[^}]*\bplansOn\b[^}]*\} from '[^']*plansGate';/.test(t);
const named = (map) => Object.entries(map).filter(([p, t]) => p !== 'store/plansGate.ts' && /PLANS_GATE\s*&&\s*(theme|getTheme\(\))\s*[!=]==/.test(code(t))).map(([p]) => p);
const offeredOk = (story, types) => /setPresetHere\('session-notes', \(\) => plansOn\(getTheme\(\)\)\);/.test(story) && /setExtraTypesHere\(\(\) => plansOn\(getTheme\(\)\)\);/.test(types);

const gate = all['store/plansGate.ts'] ?? '';
const story = all['reorg/story/storyGate.ts'] ?? '', types = all['reorg/projects/projectTypesGate.ts'] ?? '';
ok('TABLE plansGate.ts exports plansOn(theme): the switch, and the theme in THEMES', tableOk(gate));
const bad = READERS.filter((p) => !readsOk(all[p]));
ok(`READS each of the ${READERS.length} readers asks plansOn`, bad.length === 0, bad.join(', '));
const hand = named(all);
ok('NAMED no file in src pairs the switch with a theme by hand', hand.length === 0, hand.join(', '));
ok('OFFERED Session Notes and Tabletop Campaign are offered through plansOn', offeredOk(story, types));

ok('MUT a plansOn that forgets the switch goes red', !tableOk(gate.replace('PLANS_GATE && THEMES.includes(theme)', 'THEMES.includes(theme)')));
ok('MUT a reader put back on its old line goes red', !readsOk((all['reorg/room/roomDoor.ts'] ?? '').replace(/plansOn\(theme\)/g, "PLANS_GATE && theme === 'machina'")));
ok('MUT a new file that names a theme by hand goes red', named({ ...all, 'reorg/new.ts': "export const on = PLANS_GATE && theme === 'machina';" }).includes('reorg/new.ts'));
ok('MUT a table row offered by a theme name goes red', !offeredOk(story, types.replace('plansOn(getTheme())', "getTheme() === 'machina'")));

const failed = checks.filter((c) => !c).length;
console.log(failed === 0 && checks.length === 8 ? `\nPLANS-GATE-UNIT: PASS (${checks.length} checks)` : `\nPLANS-GATE-UNIT: FAIL - ${failed}/${checks.length} failed`);
process.exit(failed === 0 && checks.length === 8 ? 0 : 1);
