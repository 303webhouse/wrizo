// SHE TYPES A TABLE WITHOUT WAITING (INK; walk 5, Dec 26: "Crates" was kept as "ates"). Real keys, one after another, with no pause between a Tab or an Enter and her next letter.
//   TY1  the head row, box to box by Tab: every word whole
//   TY2  Tab past the last box of a row, then past the last box of the table (a new row is made): every word whole, none in the box before
//   TY3  Enter goes down a row and the word typed there is whole
//   TY4  Shift and Tab goes back, and what she types there takes the old word's place
// Run: node scripts/harness/figures-cell-typing-dec26.mjs (from apps/desktop, after the web build)
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const { menuAt } = await import('../menu-at.mjs');
const J = JSON.stringify, sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [], EXPECTED = 4;
const ok = (name, pass, got) => { checks.push(pass); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass ? '' : `  -- ${J(got).slice(0, 900)}`}`); };

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const until = (cond, label, timeout = 30000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
  const press = async (sel, wait = 900) => { const p = await ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; const r = e.getBoundingClientRect(); return r.width ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()`); if (!p) return false; await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(wait); return true; };
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); null");
  await app.reload();
  await until("typeof window.wrizoCreateProject === 'function'", 'the seams');
  await ev(`(() => { const W = window, p = W.wrizoCreateProject('Salt Road'); W.wrizoPatchProject(p.id, { docSettings: { menuType: 'paper' } });
    W.wrizoCreateJournalPage({ id: 'ty', text: 'What the boat carried is below.\\n\\n', projectId: p.id, origin: 'project', source: 'page', orderIndex: 0, createdAt: '2026-04-01T00:00:00.000Z' });
    localStorage.setItem('wrizo-mode-page-ty', 'drafting'); W.wrizoFlushNow(); return null; })()`);
  await ev("location.hash = '#/page/ty'; null");
  await until("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", 'the page', 60000);
  await sleep(1200);
  await ev("(() => { const ed = document.querySelector('.forward-only-editor'); ed.focus(); const r = document.createRange(); r.selectNodeContents(ed); r.collapse(false); const s = getSelection(); s.removeAllRanges(); s.addRange(r); return true; })()");
  await menuAt(app, 'left', 'figures');
  await until("!!document.querySelector('[data-figure-make=table]')", 'the makes');
  await press('[data-figure-make="table"]', 1500);
  const inCell = await until("document.activeElement?.hasAttribute('data-figure-cell-in')", 'the first box', 8000);
  const table = async () => {
    await sleep(2800);
    const text = await ev("JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((e) => e.id === 'ty')?.text ?? ''");
    return text.split('\n').filter((l) => l.startsWith('|') && !/^\|(\s*-+\s*\|)+$/.test(l)).map((l) => l.slice(1, -1).split('|').map((c) => c.trim()));
  };
  const cols = (await table())[0]?.length ?? 0;
  const HEAD = ['Cargo', 'Crates', 'Weight', 'Owner', 'Berth'].slice(0, cols);
  for (let c = 0; c < cols; c += 1) { await app.typeKeys(HEAD[c]); if (c < cols - 1) await app.key('Tab'); }
  let t = await table();
  ok('TY1: the head row, box to box by Tab: every word whole', inCell && cols >= 2 && J(t[0]) === J(HEAD), { inCell, cols, t });

  // on from the last head box into the body, row after row, one row past the last there is
  const rows = t.length - 1, WANT = [];
  for (let r = 0; r <= rows; r += 1) {
    WANT.push(Array.from({ length: cols }, (_, c) => `Salt${r}${c}`));
    for (let c = 0; c < cols; c += 1) { await app.key('Tab'); await app.typeKeys(WANT[r][c]); }
  }
  t = await table();
  ok('TY2: on through the body and past the last box: every word whole, in its own box', J(t.slice(1)) === J(WANT), { rows, t, WANT });

  await app.key('Enter'); await app.typeKeys('Wine');
  t = await table();
  ok('TY3: Enter goes down a row, and the word typed there is whole', t.length === rows + 3 && t[t.length - 1].includes('Wine'), t);

  const before = t[t.length - 1].indexOf('Wine');
  await app.key('Tab', { shift: true }); await app.typeKeys('Oil');
  t = await table();
  const at = before > 0 ? [t.length - 1, before - 1] : [t.length - 2, cols - 1];
  ok('TY4: Shift and Tab goes back, and what she types takes the old word\'s place', t[at[0]]?.[at[1]] === 'Oil' && t.flat().filter((w) => w === 'Wine').length === 1, { at, t });
});
let fails = checks.filter((c) => !c).length + (checks.length === EXPECTED ? 0 : 1);
console.log(fails ? `\nFIGURES-CELL-TYPING VERIFY: FAIL - ${fails}/${EXPECTED} failed` : `\nFIGURES-CELL-TYPING VERIFY: PASS (${checks.length} checks)`);
process.exit(fails ? 1 : 0);
