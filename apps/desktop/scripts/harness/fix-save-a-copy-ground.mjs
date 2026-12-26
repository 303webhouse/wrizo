// SAVE A COPY, THE GROUND (FIX; Nick's yes, Dec 26): what is saved, the list, delete, delete for good, and that nothing else reads a copy. One device, signed
// out; two devices and the server are fix-save-a-copy-two-devices-pg-ci.mjs. The drawing comes after; these go through window.wrizoCopies (store/savedCopies.ts).
//   G1  a save holds every Section, in order, and the list reads newest first with its count of words
//   G2  typed on and reloaded, the copy still holds the old words letter for letter: the ink, the script and the highlights with them
//   G3  never her Tutor thread, her links, her Board or her beat
//   G4  words typed a moment before the press are in it
//   G5  delete empties the row; Undo brings it back as it was
//   G6  one Section deleted for good leaves the copies; in the Trash and back they are there; every Section deleted for good empties them, and no word of
//       the copy is left in the device's database
//   G7  a loose Page that grows a second Section keeps its copies with no write; its first Section deleted for good, they stay with the other
//   G8  Download Everything alone carries them: they are in it, and nothing else in the app reads a copy (the source says so)
import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = JSON.stringify;
const checks = [];
const ok = (name, pass, detail = '') => { checks.push(!!pass); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || !detail ? '' : '  ' + String(detail).slice(0, 900)}`); };

// G8, from the source: who reads a saved copy
const SRC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'src');
const walk = (d) => readdirSync(d).flatMap((n) => { const p = path.join(d, n); return statSync(p).isDirectory() ? walk(p) : /\.tsx?$/.test(n) ? [p] : []; });
const readers = walk(SRC).filter((f) => /from '[^']*(persistence\/copies|\/savedCopies|\.\/copies)'/.test(readFileSync(f, 'utf8'))).map((f) => path.relative(SRC, f).replace(/\\/g, '/')).sort();
ok('G8: a saved copy is read by her own fold and view, the download, the delete for good, the sync and the device\'s own word count, and by nothing else', J(readers) === J(['reorg/copies/CopyView.tsx', 'reorg/copies/SavedCopies.tsx', 'store/accountExport.ts', 'store/deviceWords.ts', 'store/persistence/purge.ts', 'store/persistence/syncApply.ts', 'store/savedCopies.ts']), J(readers));

try { await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  await app.goto('/');
  await ev("localStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); true");
  await app.reload();
  await app.waitFor("!!window.wrizoCreateJournalPage", { label: 'the app up', timeout: 20000 });
  await sleep(600);
  const has = await ev('!!window.wrizoCopies');
  ok('premise: the ground is here (window.wrizoCopies)', has);
  if (!has) return;
  const copies = (act, ...args) => ev(`window.wrizoCopies.${act}(${args.map((a) => J(a)).join(',')})`);
  // every row the device's database holds, of every collection, as one string; and the drafts rows alone
  const stored = async () => { await ev('window.wrizoFlushNow(); true'); await sleep(400); return ev(`(async () => { const db = await new Promise((r) => { const o = indexedDB.open('wrizo-store-v1'); o.onsuccess = () => r(o.result); }); const all = {}; for (const n of db.objectStoreNames) all[n] = await new Promise((r) => { const q = db.transaction(n).objectStore(n).getAll(); q.onsuccess = () => r(q.result); }); db.close(); return { where: [...Object.entries(all).filter(([, v]) => JSON.stringify(v).includes('obsidian')).map(([k]) => k), ...Object.entries(localStorage).filter(([, v]) => String(v).includes('obsidian')).map(([k]) => 'local:' + k)], drafts: all.drafts || [], everything: JSON.stringify(all) + JSON.stringify(Object.entries(localStorage)) }; })()`); };

  const WHEN = (i) => `2026-12-0${i}T10:00:00.000Z`;
  const P = await ev("window.wrizoCreateProject('The Tide Book').id");
  const S1 = 'sc-one', S2 = 'sc-two', S3 = 'sc-three';
  const ONE = 'The first section, as she sent it. quixotry\nA second line of it.';
  const TWO = 'The second section has her ink on it.';
  const SCRIPT = { v: 1, scenes: [{ id: 'h1', heading: { id: 'h1', t: 'scene', text: 'INT. BOATHOUSE - NIGHT' }, body: [{ id: 'b1', t: 'action', text: 'Hesper counts the oars.' }] }] };
  const STROKES = [{ points: [{ x: 0.1, y: 0.1 }, { x: 0.4, y: 0.2 }] }];
  const MARKS = [{ id: 'm1', q: 'as she sent it', pre: 'The first section, ', post: '. quixotry', c: 2, note: 'keep this', at: WHEN(1) }];
  await ev(`window.wrizoCreateJournalPage(${J({ id: S1, text: ONE, createdAt: WHEN(1), origin: 'project' })}); window.wrizoCreateJournalPage(${J({ id: S2, text: TWO, createdAt: WHEN(2), origin: 'project', strokes: STROKES })}); window.wrizoCreateJournalPage(${J({ id: S3, text: '', createdAt: WHEN(3), origin: 'project' })}); true`);
  await ev(`window.wrizoPatchEntry(${J(S1)}, ${J({ projectId: P, pageSettings: { name: 'Part One', marks: MARKS }, planBoardId: 'a-board', beatId: 'a-beat', tutor: { messages: [{ id: 't', role: 'writer', text: 'a private question' }] } })}); window.wrizoPatchEntry(${J(S2)}, ${J({ projectId: P, pageSettings: { name: 'Part Two' } })}); window.wrizoPatchEntry(${J(S3)}, ${J({ projectId: P, pageType: 'script', script: SCRIPT, pageSettings: { name: 'The scene' } })}); true`);

  const first = await copies('save', S1, '  The draft I sent to Hesper  ');
  const list1 = await copies('list', S3);
  const kept = await copies('sections', first);
  const words = (ONE + ' ' + TWO).split(/\s+/).filter(Boolean).length;
  ok('G1: a save holds every Section, in order, and the list (asked from any of them) has its name and count', !!first && first.startsWith('copy-') && list1.length === 1 && list1[0].name === 'The draft I sent to Hesper' && J(kept.map((s) => s.id)) === J([S1, S2, S3]) && list1[0].words >= words, J({ first, list1, ids: kept.map((s) => s.id), words }));
  const c1 = kept[0] || {};
  ok('G3: the copy holds her settings and highlights, never her Tutor thread, her links, her Board or her beat', !!c1.pageSettings && !c1.tutor && !c1.planBoardId && !c1.beatId && !c1.pageLinks && !J(kept).includes('a private question'), J(c1));

  await ev(`window.wrizoPatchEntry(${J(S1)}, ${J({ text: 'All new words now.', pageSettings: { name: 'Part One' } })}); window.wrizoPatchEntry(${J(S2)}, ${J({ strokes: [] })}); true`);
  await app.reload();
  await app.waitFor('!!window.wrizoCopies', { label: 'up again', timeout: 20000 });
  await sleep(600);
  const after = await copies('sections', first);
  ok('G2: typed on and reloaded, the copy holds the old words letter for letter, with the ink, the script and the highlights', after[0]?.text === ONE && after[1]?.text === TWO && J(after[1]?.strokes) === J(STROKES) && J(after[2]?.script) === J(SCRIPT) && J(after[0]?.pageSettings?.marks) === J(MARKS), J(after.map((s) => ({ text: s.text, strokes: s.strokes, script: s.script, marks: s.pageSettings?.marks }))));

  await sleep(20);
  const second = await copies('save', S2);
  const list2 = await copies('list', S1);
  ok('G1: two copies read newest first; an unnamed one has no name', list2.length === 2 && list2[0].id === second && list2[0].name === '' && list2[1].id === first, J(list2));

  // G4: typed in the editor, saved before the autosave's two seconds are up
  const L0 = 'sc-typed';
  await ev(`window.wrizoCreateJournalPage(${J({ id: L0, text: 'Before. ', origin: 'loose' })}); true`);
  await ev(`location.hash = '#/page/${L0}'; true`);
  await app.waitFor("!!document.querySelector('.forward-only-editor')", { label: 'the page', timeout: 20000 });
  await sleep(900);
  await ev("document.querySelector('.forward-only-editor').focus(); true");
  await app.typeKeys('quickly typed');
  await sleep(60);
  const typed = await copies('save', L0, 'typed');
  const got = (await copies('sections', typed))[0]?.text || '';
  ok('G4: words typed a moment before the press are in the copy', got.includes('quickly typed'), J(got));
  await ev("location.hash = '#/'; true"); await sleep(500);

  const was = await copies('list', S1);
  const held = await copies('delete', first);
  const gone = await copies('list', S1);
  const row = (await stored()).drafts.find((d) => d.id === first);
  await copies('undo', first, held);
  const back = await copies('list', S1);
  ok('G5: delete takes it from the list and empties its row', gone.length === 1 && !!row && row.text === '' && typeof held === 'string', J({ gone, row: row && row.text.slice(0, 40) }));
  ok('G5: Undo brings it back as it was', J(back) === J(was) && (await copies('sections', first))[0]?.text === ONE, J({ was, back }));

  const purge = (id) => ev(`window.wrizoPatchEntry(${J(id)}, { deletedAt: new Date().toISOString() }); window.wrizoPurgeEntry(${J(id)})`);
  const did = await purge(S2);
  ok('G6: one Section deleted for good leaves the copies, every Section in them', did === true && (await copies('list', S1)).length === 2 && (await copies('sections', first)).length === 3, J({ did }));
  await ev(`for (const id of ${J([S1, S3])}) window.wrizoPatchEntry(id, { deletedAt: new Date().toISOString() }); true`);
  const inTrash = (await copies('list', S1)).length;
  await ev(`for (const id of ${J([S1, S3])}) window.wrizoRestoreEntry(id); true`);
  ok('G6: the Page in the Trash and back: its copies are there', (await copies('list', S1)).length === 2 && inTrash === 0, J({ inTrash, after: await copies('list', S1) }));
  ok('premise: the word is in a copy and nowhere else in her Pages', (await stored()).everything.includes('quixotry') && !(await ev(`(async () => JSON.stringify(window.wrizoCopies.sections(${J(second)}).map((s) => s.text)))()`)).includes('quixotry'));
  await purge(S1);
  await purge(S3);
  const end = await stored();
  ok('G6: every Section deleted for good empties the copies, and no word of them is left in the device\'s database', end.drafts.filter((d) => [first, second].includes(d.id)).every((d) => d.text === '') && !end.everything.includes('quixotry'), J(end.drafts.map((d) => [d.id, d.text.length])));

  // G9 (Fable, Dec 26): Track Changes' kept words do not ride in a copy. On, saved, off: none of those older words is anywhere
  const T = 'sc-track';
  await ev(`window.wrizoCreateJournalPage(${J({ id: T, text: 'The words as they stand now.', origin: 'loose' })}); window.wrizoPatchEntry(${J(T)}, ${J({ pageSettings: { name: 'Tracked', track: { at: '2026-12-01', words: 'older wording obsidian' } } })}); true`);
  const onCopy = await copies('save', T, 'while tracking');
  await ev(`window.wrizoPatchEntry(${J(T)}, ${J({ pageSettings: { name: 'Tracked', track: {} } })}); true`);   // the switch turned off, as it writes it
  const tracked = await stored();
  ok('G9: Track Changes\' kept words do not ride in a saved copy: on, saved, off, and none of the older words is anywhere', !!onCopy && !tracked.everything.includes('obsidian') && (await copies('sections', onCopy))[0]?.text === 'The words as they stand now.' && (await copies('sections', onCopy))[0]?.pageSettings?.name === 'Tracked', J({ where: tracked.where, settings: (await copies('sections', onCopy))[0]?.pageSettings }));
  await copies('delete', onCopy);

  // G7: a loose Page that grows
  const L = 'sc-loose', M = 'sc-mate';
  await ev(`window.wrizoCreateJournalPage(${J({ id: L, text: 'Alone for now. zyzzyva', createdAt: WHEN(4), origin: 'loose' })}); true`);
  const lone = await copies('save', L, 'alone');
  const rowBefore = (await stored()).drafts.find((d) => d.id === lone)?.text;
  const Q = await ev("window.wrizoCreateProject('Grown').id");
  await ev(`window.wrizoCreateJournalPage(${J({ id: M, text: 'The second part.', createdAt: WHEN(5), origin: 'project' })}); window.wrizoPatchEntry(${J(L)}, ${J({ projectId: Q, origin: 'project' })}); window.wrizoPatchEntry(${J(M)}, ${J({ projectId: Q })}); true`);
  ok('G7: a loose Page that grows a second Section shows its copy from either, with no write to it', (await copies('list', M)).map((c) => c.id).join() === lone && (await copies('list', L)).length === 1 && (await stored()).drafts.find((d) => d.id === lone)?.text === rowBefore);
  await purge(L);
  ok('G7: its first Section deleted for good, the copy stays with the other', (await copies('list', M)).map((c) => c.id).join() === lone && (await copies('sections', lone))[0]?.text.includes('zyzzyva'), J(await copies('list', M)));
  const carried = await copies('download');
  ok('G8: Download Everything has every live copy, under its Page\'s name, and no emptied one', carried.some((c) => c.page === 'Grown' && c.name === 'alone' && c.parts.join().includes('zyzzyva')) && carried.length === 2, J(carried.map((c) => [c.page, c.name])));
  await purge(M);
  const last = await stored();
  ok('G6: the loose Page\'s last Section deleted for good empties its copy', last.drafts.find((d) => d.id === lone)?.text === '' && !last.everything.includes('zyzzyva'), J(last.drafts.map((d) => [d.id, d.text.length])));
}, {}); } catch (e) { ok('the run finished', false, e && e.stack); }

const fails = checks.filter((c) => !c).length;
console.log(`\nFIX-SAVE-A-COPY-GROUND VERIFY: ${fails ? 'FAIL' : 'PASS'} (${checks.length - fails}/${checks.length})`);
process.exit(fails ? 1 : 0);
