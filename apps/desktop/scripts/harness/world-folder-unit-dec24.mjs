// HER WORLD AS A FOLDER OF NOTES, ITS NOTES (EXPORT; next-wave-brief-dec24.md section 4). The real modules, no browser: what the folder keeps and what stays out, a note a Card with her lines as front matter
// and her joins as [[links]], two Cards of one name told apart, a changed note read back. Run (from apps/desktop): node scripts/harness/world-folder-unit-dec24.mjs
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const require = createRequire(import.meta.url);
const ts = require('typescript');
const SRC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'src');
const J = (v) => JSON.stringify(v);
const EXPECTED = 9;
const checks = [];
const ok = (name, pass, detail) => { checks.push(!!pass); console.log((pass ? 'PASS ' : 'FAIL ') + name + (pass || detail === undefined ? '' : ' | ' + J(detail).slice(0, 900))); };
const stubs = { core: { cache: { journalEntries: [] } }, systemBoards: { getSystemKind: () => null } };
const cache = new Map();
function load(file) {
  if (cache.has(file)) return cache.get(file).exports;
  const out = ts.transpileModule(fs.readFileSync(file, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  const m = { exports: {} }; cache.set(file, m);
  new Function('require', 'module', 'exports', out)((p) => {
    const base = p.split('/').pop();
    if (stubs[base]) return stubs[base];
    if (!p.startsWith('.')) return require(p);
    const at = path.resolve(path.dirname(file), p);
    return load([`${at}.ts`, `${at}.tsx`, path.join(at, 'index.ts')].find((f) => fs.existsSync(f)));
  }, m, m.exports);
  return m.exports;
}
const WF = path.join(SRC, 'store', 'worldFolder.ts');
if (!fs.existsSync(WF)) { console.log('FAIL F0: there is no store/worldFolder.ts'); console.log('VERDICT: FAIL (1 of 1 failed)'); process.exit(1); }
const lib = load(WF);
const words = { event: 'Event', when: 'When', timeline: 'Timeline', field: 'Field', connected: 'Connected To', chart: 'Family Chart' };
const card = (id, text, extra = {}) => ({ id, kind: 'text', x: 0.1, y: 0.1, w: 0.2, h: 0.1, z: 1, text, ...extra });
const def = (id, name, fields) => ({ id: `kind-${id}`, kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, cardKindDef: { id, name, fields } });
const f = (id, name, type = 'text', to) => ({ id, name, type, ...(to ? { to } : {}) });
const link = (a, b) => ({ id: `c-${a}-${b}`, kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 9, connA: a, connB: b });
const person = def('person', 'Person', [f('alsocalled', 'Also Called'), f('parent', 'Parent', 'link', 'person'), f('born', 'Born'), f('portrait', 'Portrait', 'link'), f('bio', 'Biography', 'link', 'page'), f('saw', 'Saw', 'link', 'person')]);
const boards = [
  { id: 'ppl', name: 'People', boxes: [person,
    card('maren', 'Maren Vell\nHarbourmaster of Varn.', { cardKind: 'person', fields: { alsocalled: 'Mare, The Keel', born: '389', portrait: { e: 'ppl', b: 'photo' }, bio: { e: 'pg1' }, saw: { e: 'ppl', b: 'said' } } }),
    card('jory', 'Jory Vell', { cardKind: 'person', fields: { parent: { e: 'ppl', b: 'maren' } } }),
    card('photo', '', { file: 'file:pm' }), card('said', 'Tutor words', { talk: true }), card('gone', 'Gone', { deletedAt: 'x' }), card('empty', ''), link('jory', 'maren'), link('jory', 'said')] },
  { id: 'rules', name: 'Rules', boxes: [card('t', 'Tithe #law\n\nSalt is owed. #salt', { textMarks: [{ start: 20, end: 24, b: true }] }), card('m2', 'Maren Vell\nThe other one.')], strokes: [{ points: [{ x: 0.1, y: 0.1 }], tip: 'pen' }] },
  { id: 'map', name: 'The Salt Road', boxes: [{ id: 'mm', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, boardKind: 'map', land: { held: 'land', at: '2026' } }, def('studio-place', 'Place', [f('size', 'Size')]), card('cold', 'THE COLD SEA #scale', { x: 0.5, y: 0.3 }), card('varn', 'Varn #harbour', { cardKind: 'studio-place', x: 0.4, y: 0.2 })] },
  { id: 'plan', name: 'Plan', boxes: [{ id: 'pm', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, boardKind: 'plan' }, card('a', 'Act one')] },
];
// a line drawn across two Boards is kept beside them, not on them
const input = { boards, words, links: [['ppl/jory', 'rules/t'], ['ppl/jory', 'plan/a']], alsoWord: 'Also Called', title: 'Salt Road', pageName: (id) => (id === 'pg1' ? 'Maren, a Life' : null) };
const world = lib.keptWorld(input);
const by = (id) => world.boards.find((b) => b.id === id);
const ids = (id) => by(id).boxes.map((b) => b.id);
ok('F1: the folder keeps the Boards that may go, in her order, with their Cards, joins, kinds, photos and drawing; not the Plan, the Tutor\'s Card, the Trash or an empty Card',
  J(world.boards.map((b) => b.id)) === J(['ppl', 'rules', 'map']) && J(ids('ppl')) === J(['kind-person', 'maren', 'jory', 'photo', 'c-jory-maren']) && J(ids('map')) === J(['mm', 'kind-studio-place', 'cold', 'varn']) && by('rules').strokes.length === 1, [world.boards.map((b) => [b.id, b.boxes.map((x) => x.id)])]);
const maren = by('ppl').boxes[1], tithe = by('rules').boxes[0];
ok('F2: her #tags are left out and her marks stay on their words; a Map\'s #scale stays, as it draws the Card on the land; a link to the Tutor\'s Card goes, a link to a Page stays',
  tithe.text === 'Tithe\n\nSalt is owed.' && tithe.text.slice(tithe.textMarks[0].start, tithe.textMarks[0].end) === 'owed' && by('map').boxes[2].text === 'THE COLD SEA #scale' && by('map').boxes[3].text === 'Varn'
  && J(Object.keys(maren.fields)) === J(['alsocalled', 'born', 'portrait', 'bio']), [tithe, by('map').boxes.slice(2), maren.fields]);
const needed = lib.picturesNeeded(world);
const paths = new Map(needed.map((p) => [p.ref, `Pictures/${p.stem}.png`]));
const { notes, sidecar } = lib.worldNotes(input, world, paths);
const at = (p) => notes.find((n) => n.path === p)?.text ?? null;
ok('F3: a note a Card, in a folder a Board; two of one name are told apart by their folder', J(notes.map((n) => n.path)) === J(['The Salt Road/Varn.md', 'The Salt Road/THE COLD SEA.md', 'People/Maren Vell.md', 'People/Jory Vell.md', 'Rules/Tithe.md', 'Rules/Maren Vell.md']) && J(needed) === J([{ ref: 'file:pm', stem: 'Maren Vell' }]), [notes.map((n) => n.path), needed]);
ok('F4: her lines are front matter, "Also Called" as aliases, links by name; her joins and pictures are [[links]]',
  at('People/Maren Vell.md') === '---\naliases:\n  - "Mare"\n  - "The Keel"\nBorn: "389"\nBiography: "Maren, a Life"\n---\n\n![[Pictures/Maren Vell.png]]\n\nHarbourmaster of Varn.\n\nConnected To: [[Jory Vell]]\n'
  && at('People/Jory Vell.md') === '---\nParent: "[[People/Maren Vell]]"\n---\n\nConnected To: [[People/Maren Vell]], [[Tithe]]\n' && J(world.links) === J([['ppl/jory', 'rules/t']]) && at('Rules/Tithe.md') === 'Salt is **owed**.\n\nConnected To: [[Jory Vell]]\n' && sidecar.notes.length === 6 && lib.readSidecar(JSON.stringify(sidecar))?.boards.length === 3 && lib.readSidecar('{"wrizo":"x"}') === null,
  [at('People/Maren Vell.md'), at('People/Jory Vell.md'), at('Rules/Tithe.md')]);
const back = lib.noteWords('---\nBorn: "390"\n---\n\n![[Pictures/x.png]]\n\nSalt is **owed** at *midwinter*, 2 \\^ 3.\n\nConnected To: [[Maren]]\n', 'Connected To');
ok('F5: a note changed outside comes back as her words, with its bold and italic, without the front matter, picture or joins',
  back.text === 'Salt is owed at midwinter, 2 ^ 3.' && J(back.textMarks) === J([{ start: 8, end: 12, b: true }, { start: 16, end: 25, i: true }]) && lib.hashOf('a\r\nb') === lib.hashOf('a\nb') && lib.hashOf('a') !== lib.hashOf('b'), back);

// a person kept from the Silhouettes tray (store/keptPerson.ts): in her own note, and in no other file (Nick, Dec 24, 1:54 pm)
const sil = { e: '', sil: { v: 1, face: 'plain', hair: 'locs', beard: 'none', hat: 'none', build: 'tall', clothes: 'cloak', item: 'none', colours: { set: 'Harbor Fog', skin: '#BB895D', hair: '#1A1A1A' } } };
const kept = lib.keptWorld({ ...input, boards: [{ id: 'ppl', name: 'People', boxes: [person, card('dob', 'Dob\nFerryman.', { cardKind: 'person', fields: { born: '402', portrait: sil } })] }], links: [] });
// PARKED (EXPORT, Dec 24; Nick's yes of 1:54 pm: the folder of notes may carry a Silhouette she kept, in that person's note). The line as it stood, and it read with another input's boards, so it saw no Card:
//> ok('F6: a person kept from the Silhouettes tray stays in Wrizo: no part, set or color of it is in the notes or in _wrizo.json, and the rest of the Card goes',
//>   J(kept.boards[0].boxes.find((b) => b.id === 'dob').fields) === J({ born: '402' }) && !/"sil"|Harbor Fog|BB895D|locs/.test(JSON.stringify(file)) && file.notes[0].text.startsWith('---\nBorn: "402"\n---'), [kept.boards[0].boxes, file.notes]);
const own = { ...input, links: [], boards: [{ id: 'ppl', name: 'People', boxes: [person, card('dob', 'Dob\nFerryman.', { cardKind: 'person', fields: { born: '402', portrait: sil } }), card('nan', 'Nan', { cardKind: 'person', fields: { born: '390' } })] }] };
const gone = lib.keptWorld(own);
const file = lib.worldNotes(own, gone, new Map());
const dob = file.notes.find((n) => n.path === 'People/Dob.md')?.text ?? '';
ok('F6: a person kept from the Silhouettes tray goes out in her own note, among its properties: the seven names, the colors\' names and whether it is mirrored; no other note and not _wrizo.json holds any of it',
  dob === '---\nBorn: "402"\nSilhouette:\n  - "face: plain"\n  - "hair: locs"\n  - "beard: none"\n  - "hat: none"\n  - "build: tall"\n  - "clothes: cloak"\n  - "item: none"\n  - "colors: Harbor Fog"\n  - "skin: #BB895D"\n  - "hair color: #1A1A1A"\n  - "mirrored: no"\n---\n\nFerryman.\n'
  && !/"sil"|Harbor Fog|BB895D|locs/.test(JSON.stringify([file.sidecar, file.notes.filter((n) => n.path !== 'People/Dob.md')])) && J(gone.boards[0].boxes.find((b) => b.id === 'dob').fields) === J({ born: '402' }), [dob, file.sidecar]);
// read back, as it was kept: in color, in black and mirrored, and as another app may rewrite the list
const black = { e: '', sil: { v: 1, face: 'plain', hair: 'none', beard: 'none', hat: 'none', build: 'tall', clothes: 'cloak', item: 'none', flip: true } };
const blackNote = lib.worldNotes({ ...own, boards: [{ id: 'ppl', name: 'People', boxes: [person, card('dob', 'Dob', { cardKind: 'person', fields: { portrait: black } })] }] }, lib.keptWorld({ ...own, boards: [{ id: 'ppl', name: 'People', boxes: [person, card('dob', 'Dob', { cardKind: 'person', fields: { portrait: black } })] }] }), new Map()).notes[0].text;
const rewritten = dob.replace(/  - "([^"]*)"/g, (m, s) => (s.startsWith('face') ? `  - ${s}` : `  - '${s}'`)).replace(/\n/g, '\r\n');
ok('F7: the note\'s properties give back the same Silhouette, in color or black, mirrored or not, and as another app may rewrite the list; a line of hers, or a list short a part, gives none',
  J(lib.silhouetteOf?.(dob)) === J(sil) && J(lib.silhouetteOf?.(blackNote)) === J(black) && J(lib.silhouetteOf?.(rewritten)) === J(sil) && lib.silhouetteOf?.('---\nSilhouette: "tall"\n---\n') === null && lib.silhouetteOf?.(dob.replace('  - "item: none"\n', '')) === null,
  [lib.silhouetteOf?.(dob), lib.silhouetteOf?.(blackNote), lib.silhouetteOf?.(rewritten)]);
const hers = def('person', 'Person', [f('looks', 'Silhouette'), f('portrait', 'Portrait', 'link')]);
const both = { ...own, boards: [{ id: 'ppl', name: 'People', boxes: [hers, card('dob', 'Dob', { cardKind: 'person', fields: { looks: 'tall and thin', portrait: sil } })] }] };
const twice = lib.worldNotes(both, lib.keptWorld(both), new Map()).notes[0].text;
ok('F8: her own line named Silhouette stays hers, and the kept one stands beside it as "Silhouette (kept)", which reads back',
  twice.includes('\nSilhouette: "tall and thin"\nSilhouette (kept):\n  - "face: plain"') && J(lib.silhouetteOf?.(twice)) === J(sil), [twice]);
const faces = lib.keptFaces?.(own, gone) ?? [];
const shown = lib.worldNotes(own, gone, new Map(), new Map(faces.map((x) => [x.card, `Pictures/${x.name} (Silhouette).png`])));
ok('F9: its picture stands in her note, and _wrizo.json does not list it among her pictures',
  J(faces.map((x) => [x.card, x.name])) === J([['ppl/dob', 'Dob']]) && shown.notes.find((n) => n.path === 'People/Dob.md')?.text.includes('\n---\n\n![[Pictures/Dob (Silhouette).png]]\n\nFerryman.') && !J(shown.sidecar.pictures).includes('Silhouette'), [faces, shown.notes]);

const failed = checks.filter((c) => !c).length;
console.log(`VERDICT: ${failed || checks.length !== EXPECTED ? 'FAIL' : 'PASS'} (${checks.length - failed}/${checks.length}, expected ${EXPECTED})`);
process.exit(failed || checks.length !== EXPECTED ? 1 : 0);
