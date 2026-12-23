// MARKS, TIP 0, IN THE REAL APP (INK, Dec 23; companion to marks-tip0-dec23.mjs, which checks the same sources apart from the app). Nothing here is drawn: tip 0 shows nothing. Through the app's own seams (window.wrizoParts, wrizoCreateBinder, wrizoPatchEntry; never raw storage) and
// the REAL persistence, read back from storage after a reload:
//   L1  a split gives each Section the marks its words kept: the tail Section holds only the marks below the cut, the source only those above, a delete stamp stays above, a mark across the cut is two, and nothing is inherited that the words did not take
//   L2  a join puts the lower Section's marks on the upper's (a clashing id is made, none dropped); the emptied Section is a tombstone and still holds its own (a Restore brings them back)
//   L3  Undo of a split puts the marks back together; Undo of a join takes them apart where the words stand (a mark made since the join goes with its words)
//   L4  a writer that REBUILDS its settings (the seam writes `pageSettings` with no `marks` in it) cannot drop a mark: saveJournalEntry's guard hands them back (the other writers all spread; the unit's census lists them)
//   L5  a Section that never had a mark gets no `marks` key from a split or a join (absent, never an empty list, never `pageSettings: undefined`)
// Run: on Actions (harness.yml, files=marks-tip0-live-dec23.mjs). Machina and ?reorg=1 are not needed: this layer has no screen.
import { withHarness } from '../runtime-verify.mjs';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
const J = (v) => JSON.stringify(v);
const T = (k) => `2026-12-23T10:00:${String(k).padStart(2, '0')}.000Z`;

const TEXT = 'Alpha beta gamma.\nDelta epsilon zeta.';
const side = (i, q) => ({ pre: TEXT.slice(Math.max(0, i - 24), i), post: TEXT.slice(i + q.length, i + q.length + 24) });
const mk = (id, q, c, at) => { const i = TEXT.indexOf(q); return { id, q, ...side(i, q), c, at, h: i }; };
const MARKS = [mk('top', 'beta', 1, T(1)), mk('low', 'epsilon', 2, T(1)), mk('across', 'gamma.\nDelta', 3, T(1)), { id: 'dead', at: T(2), gone: true }];

try { await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  await app.emulateDpr(1, 1400, 900);
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4')");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk', timeout: 15000 });
  await app.waitFor("typeof window.wrizoParts === 'object' && typeof window.wrizoCreateBinder === 'function' && typeof window.wrizoPatchEntry === 'function'", { label: 'the seams', timeout: 15000 });

  const reloadBack = async () => { await ev('window.wrizoFlushNow()'); await app.reload(); await app.waitFor("typeof window.wrizoParts === 'object'", { label: 'the seams again', timeout: 15000 }); await sleep(400); };
  const P = (call) => ev(`(() => { const p = window.wrizoParts; return ${call}; })()`);
  const stored = (id) => ev(`(() => { try { const rows = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]'); const r = rows.find((x) => x.id === ${J(id)}); return r ? { text: r.text, ps: r.pageSettings ?? null, deleted: !!r.deletedAt } : null; } catch { return null; } })()`);
  // there is no read seam for an entry: read what the app flushed to storage, change it here, write it back through wrizoPatchEntry (the app's own writer)
  const patchPs = async (id, fn) => { await ev('window.wrizoFlushNow()'); const row = await stored(id); const ps = fn({ ...((row && row.ps) || {}) }); await ev(`window.wrizoPatchEntry(${J(id)}, { pageSettings: ${J(ps)} })`); };
  const ids = (row) => ((row && row.ps && row.ps.marks) || []).map((m) => m.id).sort().join();
  const liveIds = (row) => ((row && row.ps && row.ps.marks) || []).filter((m) => !m.gone).map((m) => m.id).sort().join();
  const has = (row) => !!(row && row.ps && 'marks' in row.ps);

  const drawer = await ev("(() => { const d = window.wrizoCreateDrawer ? window.wrizoCreateDrawer('Marks drawer') : null; return d && d.id ? d.id : null; })()");
  const doc = await ev(`window.wrizoCreateBinder('The Doc', 'book', ${J(drawer)}).id`);
  const a = await P(`p.newPart(${J(doc)})`), b = await P(`p.newPart(${J(doc)})`), plain = await P(`p.newPart(${J(doc)})`);
  await ev(`window.wrizoPatchEntry(${J(a)}, { text: ${J(TEXT)} })`);
  await patchPs(a, (ps) => ({ ...ps, marks: MARKS }));
  await ev(`window.wrizoPatchEntry(${J(b)}, { text: 'Beta Section words.' })`);
  await ev(`window.wrizoPatchEntry(${J(plain)}, { text: 'No marks on this Section at all.' })`);
  await reloadBack();
  const seeded = await stored(a);
  ok('L0 the seed is what the test thinks it is: four entries in the stored marks, the words as written', !!seeded && seeded.text === TEXT && ids(seeded) === 'across,dead,low,top', J(seeded));

  // L1 a split, read back after a reload
  const cut = TEXT.indexOf('\n') + 1;
  const sp = await P(`p.splitPart(${J(a)}, ${cut})`);
  await reloadBack();
  const head = await stored(a), tail = sp.ok ? await stored(sp.tailId) : null;
  ok('L1 a split gives each Section the marks its words kept: above `top`, the stamp, half of `across` and a stamp for `low` (it left: a list that merely lacks an id is brought back by the stored copy); below `low` and the other half; the tail inherited nothing else', sp.ok && liveIds(head) === 'across,top' && ids(head) === 'across,dead,low,top' && ids(tail) === 'across~2,low', J({ head: ids(head), tail: ids(tail) }));
  ok('L1 each reads from its own start: the tail\'s hint is the words below, the head\'s is untouched', !!tail && tail.ps.marks.find((m) => m.id === 'low').h === tail.text.indexOf('epsilon') && head.ps.marks.find((m) => m.id === 'top').h === head.text.indexOf('beta'), J({ low: tail && tail.ps.marks.find((m) => m.id === 'low'), top: head && head.ps.marks.find((m) => m.id === 'top') }));

  // L3 Undo of a split
  if (sp.ok) {
    const madeBelow = { id: 'since', q: 'zeta', pre: 'Delta epsilon ', post: '.', c: 1, at: T(5), h: 'Delta epsilon '.length };
    await patchPs(sp.tailId, (ps) => ({ ...ps, marks: [...(ps.marks || []), madeBelow] }));
    const undone = await P(`p.undoSplit(${J(sp.token)})`);
    await reloadBack();
    const whole = await stored(a);
    ok('L3 Undo of a split puts the marks back together, and a mark made below since the split is not lost', undone === true && whole.text === TEXT && ids(whole).split(',').includes('since') && ['top', 'low'].every((x) => liveIds(whole).split(',').includes(x)) && ids(whole).split(',').includes('dead') && !ids(whole).split(',').some((x) => x.endsWith('~j')), J({ undone, ids: ids(whole) }));
  }

  // L2 a join: a second Section with a clashing id
  const bRow = await stored(b);
  void bRow;
  await patchPs(b, (ps) => ({ ...ps, marks: [{ id: 'top', q: 'Beta', pre: '', post: ' Section', c: 2, at: T(6), h: 0 }, { id: 'bonly', q: 'words', pre: 'Beta Section ', post: '.', c: 1, at: T(6), h: 13 }] }));
  const doc2 = (await P(`p.partsOfDoc(${J(doc)})`)).map((x) => x.id);
  const upperId = doc2[doc2.indexOf(b) - 1];
  const before = await stored(upperId);
  const jn = await P(`p.joinPart(${J(b)})`);
  await reloadBack();
  const after = await stored(upperId), gone = await stored(b);
  const afterIds = ids(after).split(',');
  ok('L2 a join puts the lower Section\'s marks on the upper\'s: its `bonly` is there, its clashing `top` was given a made id, and not one mark was dropped', jn.ok && afterIds.includes('bonly') && afterIds.includes('top') && afterIds.includes('top~j') && afterIds.length === ids(before).split(',').length + 2, J({ before: ids(before), after: ids(after) }));
  ok('L2 the emptied Section is a tombstone that still holds its own marks (a Restore brings them back)', !!gone && gone.deleted === true && ids(gone) === 'bonly,top', J(gone));

  // L3 Undo of a join: a mark made since goes where its words stand
  if (jn.ok) {
    await ev('window.wrizoFlushNow()');
    const lowText = (await stored(upperId)).text;
    const madeSince = { id: 'late', q: 'words', pre: 'Beta Section ', post: '.', c: 3, at: T(8), h: lowText.length - 'words.'.length };
    await patchPs(upperId, (ps) => ({ ...ps, marks: [...(ps.marks || []), madeSince] }));
    const uj = await P(`p.undoJoin(${J(jn.token)})`);
    await reloadBack();
    const up = await stored(upperId), low = await stored(b);
    ok('L3 Undo of a join takes the marks apart where the words stand: the one made since the join goes below with its words, the upper keeps its own', uj === true && liveIds(low).split(',').includes('late') && liveIds(low).split(',').includes('bonly') && !liveIds(up).split(',').includes('late') && !liveIds(up).split(',').includes('bonly') && liveIds(up).split(',').includes('top'), J({ uj, up: liveIds(up), low: liveIds(low) }));
  }

  // L4 a writer that rebuilds its settings cannot drop a mark
  await ev(`window.wrizoPatchEntry(${J(upperId)}, { pageSettings: { margins: 'narrow' } })`);
  await reloadBack();
  const rebuilt = await stored(upperId);
  ok('L4 a writer that rebuilds its settings with no `marks` in them: the marks are still stored, and its own change is too', !!rebuilt && rebuilt.ps.margins === 'narrow' && ids(rebuilt).split(',').includes('top'), J(rebuilt && rebuilt.ps));

  // L5 a Section that never had a mark
  const sp2 = await P(`p.splitPart(${J(plain)}, 10)`);
  await reloadBack();
  const p1 = await stored(plain), p2 = sp2.ok ? await stored(sp2.tailId) : null;
  const jn2 = sp2.ok ? await P(`p.joinPart(${J(sp2.tailId)})`) : null;
  await reloadBack();
  const p3 = await stored(plain);
  ok('L5 a Section that never had a mark gets no `marks` key from a split or a join (absent, never an empty list)', sp2.ok && !!jn2 && jn2.ok && !has(p1) && !has(p2) && !has(p3), J({ p1: p1 && p1.ps, p2: p2 && p2.ps, p3: p3 && p3.ps }));
}); } catch (e) { console.log('HARNESS ERROR', (e && e.stack) || e); checks.push({ name: 'HARNESS', pass: false, detail: String((e && e.message) || e) }); }

let bad = 0;
for (const c of checks) { console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : '  -- ' + c.detail}`); if (!c.pass) bad += 1; }
console.log(bad ? `\nMARKS-TIP0-LIVE-DEC23 VERIFY: FAIL - ${bad}/${checks.length} failed` : `\nMARKS-TIP0-LIVE-DEC23 VERIFY: PASS (${checks.length} checks)`);
process.exit(bad ? 1 : 0);
