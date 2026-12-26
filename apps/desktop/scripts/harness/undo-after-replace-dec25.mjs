// CTRL + Z AFTER A REPLACE (Fable, Dec 25). Replace All, then Ctrl + Z in her words, put her Page there twice, once with the old word and once with the new, and saved it so: her Undo took every arrival for ONE change, the span from the first
// difference to the last (store/undoRebase.ts). And a merge of a page too long for its table was one change of the whole page, so both whole versions were kept (store/textMerge.ts).
//   Without a browser:
//   U1  a thousand seeded cases: her older state takes each of the other side's changes in its own place, and nothing is there twice
//   U2  a page of 1,500 paragraphs, hers in the middle, theirs at the top and at the end: each stands once, and the merge does not say it kept both
//   In the app, Machina and Arbor, a book of three Sections:
//   R1  Replace All, Esc, Ctrl + Z: the old word is back in every Section, once, and the Page is as long as it was
//   R2  Ctrl + Y does it again, in every Section
//   R3  what she types after it is taken back first, then the replace
//   R4  and before the replace: her own earlier typing, one step at a time, nothing doubled
//   R5  another Section changed since: the replace stays, her Page's own Undo answers, nothing doubled
//   R6  a screenplay: the same
//   R7  Rename Everywhere: Ctrl + Z gives the name back in every Section and on their Card
// Run: node scripts/harness/undo-after-replace-dec25.mjs (from apps/desktop; Actions or the box).
import { createRequire } from 'node:module';
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_FLOURISH: '1', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got).slice(0, 700)}`}`); };
const times = (t, w) => (String(t ?? '').match(new RegExp(w, 'gi')) ?? []).length;

try {
  const require = createRequire(import.meta.url), esbuild = createRequire(require.resolve('vite'))('esbuild');
  const built = esbuild.buildSync({ stdin: { contents: "export * from './src/store/textMerge'; export { throughArrival } from './src/store/undoRebase';", resolveDir: process.cwd(), loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'node' });
  const { mergeText, throughArrival } = await import('data:text/javascript;base64,' + Buffer.from(built.outputFiles[0].text).toString('base64'));
  let seed = 11; const rnd = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff), ri = (n) => Math.floor(rnd() * n);
  let id = 0; const word = () => `w${++id}`, flat = (s) => s.replace(/ +/g, ' ').replace(/ ?\n ?/g, '\n').trim();
  const wrong = [];
  for (let r = 0; r < 1000; r += 1) {
    id = 0;
    const base = Array.from({ length: 1 + ri(12) }, () => Array.from({ length: 3 + ri(14) }, () => (rnd() < 0.15 ? 'harbor' : word())));
    const cells = base.flatMap((w, i) => w.map((_, k) => [i, k])), mine = [], theirs = [];
    for (let c = 0; c < cells.length; c += 1) { if (rnd() >= 0.22) continue; const [i, k] = cells[c], op = ri(3); (rnd() < 0.5 ? mine : theirs).push([i, k, op === 0 ? null : op === 1 ? [word()] : [base[i][k], word(), word()]]); c += 2; }
    if (rnd() < 0.5) for (const [i, k] of cells) if (base[i][k] === 'harbor' && ![...mine, ...theirs].some((e) => e[0] === i && Math.abs(e[1] - k) < 2)) theirs.push([i, k, ['haven']]);
    const text = (sets) => { const q = base.map((w) => [...w]); for (const s of sets) for (const [i, k, v] of s) q[i][k] = v; return q.map((w) => w.filter((x) => x !== null).flat().join(' ')).join('\n\n'); };
    const got = throughArrival(text([]), text([theirs]))(text([mine])), want = text([mine, theirs]);
    if (flat(got) !== flat(want)) wrong.push({ want: want.slice(0, 160), got: got.slice(0, 160) });
  }
  ok('U1 a thousand cases: each change in its own place, nothing there twice', wrong.length === 0, { wrong: wrong.length, first: wrong[0] });
  const L = Array.from({ length: 1500 }, (_, i) => `Paragraph ${i + 1}. The harbor was empty before the bell.`), b = L.join('\n\n');
  const t = [...L.slice(0, 2), 'THEIRS AT THE TOP', ...L.slice(2, -2), 'THEIRS AT THE END', ...L.slice(-2)].join('\n\n'), m = L.map((x, i) => (i === 750 ? `${x} And hers.` : x)).join('\n\n');
  const g = mergeText(b, m, t), all = throughArrival(b, b.replaceAll('harbor', 'old haven'))(m);
  ok('U2 a page of 1,500 paragraphs: hers in the middle, theirs at both ends, each once', !g.kept && g.text.length === b.length + ' And hers.'.length + 'THEIRS AT THE TOP\n\n'.length + 'THEIRS AT THE END\n\n'.length && times(g.text, 'And hers') === 1 && times(all, 'harbor') === 0 && times(all, 'old haven') === 1500 && times(all, 'And hers') === 1, { kept: g.kept, more: g.text.length - b.length });
} catch (e) { fails += 1; console.log(`HARNESS ERROR ${e && e.stack ? e.stack : e}`); }

const PROSE = (i) => `Chapter ${i}\n\nOdile Marsh came to the harbor. The harbor was empty.\n\nThe harbor bell rang for Odile Marsh.`;
const LINES = Array.from({ length: 5 }, (_, i) => [['scene', `INT. HARBOR OFFICE ${i + 1} - NIGHT`], ['action', 'Rain on the harbor.'], ['character', 'ODILE'], ['dialogue', 'Nobody came by the harbor road.']]).flat();
const scenes = [];
LINES.forEach(([t, text], k) => { const el = { id: `ur-${k}`, t, text }; if (t === 'scene') scenes.push({ id: el.id, heading: el, body: [] }); else scenes[scenes.length - 1].body.push(el); });
const SCRIPT = LINES.map(([t, text], k) => (k ? (t === 'dialogue' ? '\n' : '\n\n') : '') + text).join('');

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const soft = async (expr, timeout = 8000) => { try { await app.waitFor(expr, { label: expr.slice(0, 60), timeout }); return true; } catch { return false; } };
    const press = async (x, y) => { await app.mouseMove(x, y); await sleep(40); await app.mouseDown(x, y); await sleep(40); await app.mouseUp(x, y); };
    const stored = async (id) => ev(`(() => { window.wrizoFlushNow(); const r = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === ${J(id)}); return r ? { text: r.text, boxes: JSON.stringify(r.boxes ?? '') } : null; })()`);
    const book = async () => Promise.all(['ur0', 'ur1', 'ur2'].map(async (id) => { const r = await stored(id); return [times(r?.text, 'harbor'), times(r?.text, 'haven'), (r?.text ?? '').length]; }));
    const shown = () => ev("(document.querySelector('.forward-only-editor')?.innerText ?? '').replace(/\\u200b/g, '')");
    const key = async (k, n = 1) => { for (let i = 0; i < n; i += 1) { await app.keyCombo(k); await sleep(550); } await sleep(500); };
    const replace = async (q, w) => {
      await app.keyCombo('h'); await soft("document.activeElement?.matches?.('[data-search-q]')", 4000); await app.typeKeys(q); await sleep(500);
      await ev("(() => { const i = document.querySelector('[data-replace-with]'); i.focus(); i.select(); return true; })()"); await app.typeKeys(w); await sleep(300);
      await ev("document.querySelector('[data-replace-all]').click(); true"); await sleep(900); await app.key('Escape'); await sleep(800);
    };
    for (const [theme, name] of [['machina', 'Machina'], ['plateau', 'Arbor']]) {
      const tag = `[${name}]`;
      await app.emulateDpr(1, 1366, 768);
      await ev("location.hash = '#/'; true"); await sleep(300);
      await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version', '9'); localStorage.setItem('wrizo-intake', '0'); localStorage.setItem('wrizo-theme', ${J(theme)}); true`);
      await app.reload();
      await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 20000 });
      await ev(`(() => { const W = window, now = '2026-04-02T00:00:00.000Z', s = W.wrizoCreateProject('The Harbor', 'creative');
        ${J([PROSE(1), PROSE(2), PROSE(3)])}.forEach((text, i) => { W.wrizoCreateJournalPage({ id: 'ur' + i, text, createdAt: now, source: 'page', origin: 'project', projectId: s.id, orderIndex: i, pageType: 'manuscript' }); W.wrizoPatchEntry('ur' + i, { pageSettings: { menuType: 'story' } }); localStorage.setItem('wrizo-mode-page-ur' + i, 'drafting'); });
        W.wrizoCreateJournalPage({ id: 'ur-people', text: 'People', pageType: 'board', createdAt: now, source: 'page', origin: 'project', projectId: s.id, boxes: [{ id: 'urp', kind: 'text', x: .05, y: .05, w: .2, h: .1, z: 1, seq: 0, text: 'Odile Marsh\\nKeeps the gate.', updatedAt: now, cardKind: 'person' }] });
        const q = W.wrizoCreateProject('Low Water', 'creative'); W.wrizoCreateJournalPage({ id: 'ur-script', text: ${J(SCRIPT)}, pageType: 'script', createdAt: now, source: 'page', origin: 'project', projectId: q.id, orderIndex: 0 });
        W.wrizoPatchEntry('ur-script', { script: ${J({ v: 1, scenes })}, pageSettings: { name: 'Act One' } }); localStorage.setItem('wrizo-mode-page-ur-script', 'drafting'); W.wrizoFlushNow(); return true; })()`);
      const go = async (id, ready) => { await ev(`location.hash = '#/page/${id}'; true`); await soft(ready, 20000); await soft("!document.querySelector('.wz-splash')"); await sleep(1600); };
      const end = async () => { await ev("(() => { const ed = document.querySelector('.forward-only-editor'); ed.focus({ preventScroll: true }); const r = document.createRange(); r.selectNodeContents(ed); r.collapse(false); const g = getSelection(); g.removeAllRanges(); g.addRange(r); return true; })()"); await sleep(150); };
      await go('ur1', "!!document.querySelector('.forward-only-editor')");
      const kept = async (id, w) => { for (let i = 0; i < 40; i += 1) { if ((await stored(id))?.text.includes(w)) return; await sleep(150); } };   // her page saves itself at a pause
      await end(); await app.typeKeys(' Mine.'); await kept('ur1', 'Mine.');
      const was = await book(), wasShown = (await shown()).length;
      await replace('harbor', 'haven'); const done = await book();
      await key('z'); await sleep(900); const back = await book(), s1 = await shown();
      ok(`${tag} R1 Replace All, Esc, Ctrl + Z: every Section has its word back, once`, done.every((x) => x[0] === 0 && x[1] === 3) && J(back) === J(was) && s1.length === wasShown && times(s1, 'haven') === 0, { was, done, back, shown: s1.length, wasShown });
      await key('y'); await sleep(900); const again = await book();
      ok(`${tag} R2 Ctrl + Y does it again in every Section`, J(again) === J(done), { again, done });
      await end(); await app.typeKeys(' After.'); await kept('ur1', 'After.');
      await key('z', 2); const t1 = await shown(), b1 = await book(); await key('z'); await sleep(900); const b2 = await book();
      ok(`${tag} R3 what she typed after it goes first, then the replace`, !/After/.test(t1) && b1.every((x) => x[1] === 3) && J(b2) === J(was), { t1: t1.slice(-40), b1, b2 });
      await key('z', 3); await sleep(900); const t4 = await shown(), b4 = await book();
      ok(`${tag} R4 then her own earlier typing, and nothing is doubled`, !/Mine/.test(t4) && times(t4, 'harbor') === 3 && times(t4, 'haven') === 0 && b4[1][2] <= was[1][2], { t4: t4.slice(-60), b4 });
      await end(); await app.typeKeys(' Mine.'); await kept('ur1', 'Mine.'); await replace('harbor', 'haven');
      await ev(`(() => { const r = JSON.parse(localStorage.getItem('writer-studio-journal-entries')).find((x) => x.id === 'ur2'); window.wrizoPatchEntry('ur2', { text: r.text + ' Written since.' }); window.wrizoFlushNow(); return true; })()`); await sleep(500);
      await key('z'); await sleep(900); const t5 = await shown(), b5 = await book();
      ok(`${tag} R5 another Section changed since: the replace stays, her Page's own Undo answers, nothing doubled`, times(t5, 'haven') === 3 && times(t5, 'harbor') === 0 && b5[2][1] === 3 && t5.length <= wasShown, { t5: t5.slice(-60), b5 });

      await go('ur-script', "!!document.querySelector('.script-el')");
      const on = await ev("(() => { const r = document.querySelector('.script-el[data-type=\"action\"]').getBoundingClientRect(); return [r.left + 60, r.top + r.height / 2]; })()"); await press(on[0], on[1]); await sleep(400); await app.key('End'); await app.typeKeys(' Mine.'); await sleep(2600);
      const sc = async () => { const r = await stored('ur-script'); return [times(r?.text, 'harbor'), times(r?.text, 'haven'), (r?.text ?? '').length]; };
      const c0 = await sc(); await replace('harbor', 'haven'); const c1 = await sc(); await key('z'); await sleep(900); const c2 = await sc(); await key('y'); await sleep(900); const c3 = await sc();
      ok(`${tag} R6 a screenplay: Ctrl + Z takes the replace back, Ctrl + Y does it again`, c0[0] === 15 && c1[0] === 0 && c1[1] === 15 && J(c2) === J(c0) && J(c3) === J(c1), { c0, c1, c2, c3 });

      await go('ur0', "!!document.querySelector('.forward-only-editor')");
      const who = async () => { const [a, b, c, d] = await Promise.all(['ur0', 'ur1', 'ur2', 'ur-people'].map(stored)); return [times(a.text, 'Odile Marsh'), times(b.text, 'Odile Marsh'), times(c.text, 'Odile Marsh'), times(d.boxes, 'Odile Marsh'), times(d.boxes, 'Ines Vaut')]; };
      const w0 = await who();
      await ev("document.getElementById('wz-sliver-tab-names')?.click(); true"); await soft("[...document.querySelectorAll('.wz-sliver-panel button')].some((b) => /Rename Everywhere/.test(b.innerText))", 6000);
      await ev("[...document.querySelectorAll('.wz-sliver-panel button')].find((b) => /Rename Everywhere/.test(b.innerText))?.click(); true"); await sleep(500);
      await ev("[...document.querySelectorAll('.wz-sliver-panel button')].filter((b) => /^Odile Marsh$/.test(b.innerText.trim())).pop()?.click(); true"); await sleep(500);
      await ev("(() => { const i = [...document.querySelectorAll('.wz-sliver-panel input')].filter((x) => x.getClientRects().length).pop(); i.focus(); i.select(); return true; })()"); await app.typeKeys('Ines Vaut'); await sleep(200); await app.key('Enter'); await sleep(1300);
      const w1 = await who(); await end(); await key('z'); await sleep(900); const w2 = await who();
      ok(`${tag} R7 Rename Everywhere: Ctrl + Z gives the name back in every Section and on their Card`, w0[0] === 2 && w0[3] === 1 && w1.slice(0, 4).every((n) => n === 0) && w1[4] === 1 && J(w2) === J(w0), { w0, w1, w2 });
    }
  });
} catch (e) {
  fails += 1;
  console.log(`HARNESS ERROR ${e && e.stack ? e.stack : e}`);
}
const EXPECTED = 16;
const pass = count === EXPECTED && fails === 0;
console.log(pass ? `\nUNDO-AFTER-REPLACE-DEC25 VERIFY: PASS (${count} checks)` : `\nUNDO-AFTER-REPLACE-DEC25 VERIFY: FAIL - ${fails}/${count} failed${count === EXPECTED ? '' : ` (expected ${EXPECTED} checks)`}`);
process.exit(pass ? 0 : 1);
