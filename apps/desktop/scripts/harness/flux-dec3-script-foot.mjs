// FLUX BEHIND EVERY PAGE (Nick, Dec 3, on live L37; Fable, Dec 3, 5:15 pm): the grid ground behind a screenplay and a prose Page never written on; a
// screenplay's foot, the page she is on out of the script's pages and one "+"; Minimal removes it all. At 1366 and 1920.
//
// GROUND    a screenplay wears the grid ground
// FOOT      one foot under it: "PG n/m" and nothing else, n the sheet her caret is on, m counted across the script's Sections
// CARET     a real click on a line of the next sheet moves n
// FIRST     the first Section counts the sheets of the Sections after it
//           (the foot's lane takes no pointer, so "nothing is painted over it" is read with the pointer lent to it for that one read)
// PLUS      one "+" she can see and press: its box opens beside the sheets, never over them, and Esc closes it
// MINIMAL   with Minimal on: no ground, no foot, no "+", and the sheets stand exactly where they stood
// NEVER     a prose Page never written on wears the ground, with no foot and no "+"
// KEY       her first letter brings the foot, and the ground is the same node (never drawn again); the "+" fades as she types, with the rest of the
//           chrome, and is there to press once her pointer reaches a side edge
// ARBOR     another theme's screenplay gets none of the three
// THEME     every page opened wore the theme it had set
//
// Run (repo root; a box turn, or the Actions harness):  node apps/desktop/scripts/harness/flux-dec3-script-foot.mjs
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_FLOURISH: '1', WS_PLACE: '1' });
const fs = await import('node:fs');
const path = await import('node:path');
const { withHarness } = await import('../runtime-verify.mjs');

const SHOTS = process.env.WS_SHOTS || '';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (s) => JSON.stringify(s);
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
// Every page this file opens, as [the theme it set, the theme the page wears] (Fable, Dec 3).
const worn = [];

const PROBE = `(() => {
  const R = (e) => { if (!e) return null; const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height }; };
  const seen = (e) => { if (!e) return false; for (let n = e; n && n.nodeType === 1; n = n.parentElement) { const s = getComputedStyle(n); if (s.display === 'none' || s.visibility === 'hidden' || Number(s.opacity) < 0.05) return false; } const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 && r.bottom > 0 && r.top < innerHeight; };
  const hit = (e) => { if (!e) return false; const r = e.getBoundingClientRect(); const at = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!at && (at === e || e.contains(at)); };
  // plain text in a lane that takes no pointer: lend it the pointer for one read, so that a hit means nothing is painted over it
  const bare = (e) => { if (!e) return false; const was = e.style.pointerEvents; e.style.pointerEvents = 'auto'; const h = hit(e); e.style.pointerEvents = was; return h; };
  const all = (s) => [...document.querySelectorAll(s)];
  const g = document.querySelector('[data-flux3-room-ground]');
  const feet = all('[data-flux3-foot]').filter(seen), pluses = all('[data-flux3-plus]').filter(seen);
  const sheets = document.querySelector('.desk-frame-stage .script-sequence');
  const box = document.querySelector('[data-flux3-plus-box]');
  const sheet = document.activeElement && document.activeElement.closest('.script-sheet');
  return {
    grounds: all('[data-flux3-room-ground]').length, drawn: !!g && g.style.backgroundImage.startsWith('url('), sameGround: !!g && g.__mark === 1,
    feet: feet.length, foot: R(feet[0]), text: feet[0] ? feet[0].textContent.replace(/\\s+/g, ' ').trim() : null, footBare: bare(feet[0]),
    pluses: pluses.length, plus: R(pluses[0]), plusHit: hit(pluses[0]),
    sheets: R(sheets), column: R(document.querySelector('.desk-frame-stage .mode-pagecol')), caretSheet: sheet ? Number(sheet.getAttribute('data-page-index')) : null,
    box: box ? R(box) : null, jacked: !!document.querySelector('.flux3-cor-rails'),
  };
})()`;

try { await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const S = () => ev(PROBE);
  const snap = async (name) => { if (SHOTS) fs.writeFileSync(path.join(SHOTS, `${name}.png`), Buffer.from(await app.screenshot(), 'base64')); };
  const clickAt = async (p) => { await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); };
  const centre = (sel) => ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.left + Math.min(40, r.width / 2)), y: Math.round(r.top + r.height / 2) }; })()`);
  const esc = async () => { for (const type of ['keyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }); };

  await app.emulateDpr(1, 1920, 1080);
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); localStorage.setItem('wrizo-theme','flux'); null");
  await app.reload();
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams' });
  // two screenplay Sections of forty action lines each: two sheets apiece, four in the script
  await ev(`(() => { const W = window; const d = W.wrizoCreateDrawer('Fiction'); const reel = W.wrizoCreateProject('The Reel'); W.wrizoSetProjectDrawer(reel.id, d.id);
    const script = (tag) => ({ v: 1, scenes: [{ id: tag + '-h', heading: { id: tag + '-h', t: 'scene', text: 'INT. MILL - DAY' }, body: Array.from({ length: 40 }, (_, i) => ({ id: tag + '-a' + i, t: 'action', text: 'The wheel turns once more, line ' + (i + 1) + '.' })) }] });
    ['sc-1', 'sc-2'].forEach((id, i) => W.wrizoCreateJournalPage({ id, text: '', pageType: 'script', script: script(id), createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'project', projectId: reel.id, orderIndex: i }));
    W.wrizoFlushNow(); return true; })()`);
  await sleep(400);

  const open = async (hash, { theme = 'flux', minimal = false, w = 1920, h = 1080 } = {}) => {
    await app.emulateDpr(1, w, h);
    await ev("location.hash = '#/'"); await sleep(400);
    await ev(`(() => { window.wrizoPrefs.set('distractionFree', { on: ${minimal} }); localStorage.setItem('wrizo-theme', ${J(theme)}); return true; })()`);
    await sleep(300);
    await ev(`history.replaceState(null, '', ${J('/' + hash)}); null`);
    await app.reload();
    await app.waitFor("!!document.querySelector('.desk-frame-stage')", { label: 'the page ' + hash, timeout: 20000 }).catch(() => {});
    await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }).catch(() => {});
    worn.push([theme, await ev("document.documentElement.getAttribute('data-theme')")]);
    await app.mouseMove(8, 8);
    await sleep(2200);
    return S();
  };

  for (const [w, h] of [[1920, 1080], [1366, 768]]) {
    const s = await open('#/page/sc-2', { w, h });
    await snap(`script-${w}`);
    ok(`GROUND [${w}] a screenplay wears the grid ground`, s.grounds === 1 && s.drawn, { grounds: s.grounds, drawn: s.drawn });

    // her caret on a line of this Section's first sheet, by a real click
    const here = await centre('.script-sheet[data-page-index="0"] .script-el[data-doc-index="1"]');
    if (here) await clickAt(here);
    await sleep(900);
    const one = await S();
    ok(`FOOT [${w}] one foot under it, "PG n/m" and nothing else, n her sheet and m the whole script's`, one.feet === 1 && one.caretSheet === 0 && /^pg 3\/4$/i.test(one.text || '') && !!one.foot && one.foot.b <= h + 0.5 && one.footBare, { feet: one.feet, text: one.text, caretSheet: one.caretSheet, foot: one.foot, bare: one.footBare });

    await ev("document.querySelector('.script-sheet[data-page-index=\"1\"] .script-el[data-doc-index]')?.scrollIntoView({ block: 'center' }); null");
    await sleep(500);
    const next = await centre('.script-sheet[data-page-index="1"] .script-el[data-doc-index]');
    if (next) await clickAt(next);
    await sleep(900);
    const two = await S();
    ok(`CARET [${w}] a real click on a line of the next sheet moves n`, two.caretSheet === 1 && /^pg 4\/4$/i.test(two.text || ''), { text: two.text, caretSheet: two.caretSheet, at: next });

    const first = await open('#/page/sc-1', { w, h });
    ok(`FIRST [${w}] the first Section counts the sheets of the Sections after it`, /^pg [12]\/4$/i.test(first.text || ''), first.text);

    const p = await open('#/page/sc-2', { w, h });
    if (p.plus) await clickAt({ x: Math.round((p.plus.l + p.plus.r) / 2), y: Math.round((p.plus.t + p.plus.b) / 2) });
    await sleep(900);
    const boxed = await S();
    await snap(`script-box-${w}`);
    await esc(); await sleep(900);
    const shut = await S();
    ok(`PLUS [${w}] one + she can see and press: its box opens beside the sheets, never over them, and Esc closes it`, p.pluses === 1 && p.plusHit && !!boxed.box && boxed.box.l >= boxed.sheets.r - 0.5 && boxed.box.r <= w + 0.5 && !shut.box,
      { pluses: p.pluses, hit: p.plusHit, box: boxed.box, sheets: boxed.sheets, shut: shut.box });

    const quiet = await open('#/page/sc-2', { w, h, minimal: true });
    ok(`MINIMAL [${w}] with Minimal on: no ground, no foot, no +, and the sheets stand where they stood`, quiet.grounds === 0 && quiet.feet === 0 && quiet.pluses === 0 && !!quiet.sheets && J([quiet.sheets, quiet.column]) === J([p.sheets, p.column]),
      { grounds: quiet.grounds, feet: quiet.feet, pluses: quiet.pluses, was: p.sheets, now: quiet.sheets });

    // a prose Page with no row yet: it opens in Free Write (the corridor), and Esc brings her to Draft
    let n = await open('#/page/new', { w, h });
    if (n.jacked) { await esc(); await sleep(1500); n = await S(); }
    await snap(`never-${w}`);
    ok(`NEVER [${w}] a prose Page never written on wears the ground, with no foot and no +`, !n.jacked && n.grounds === 1 && n.drawn && n.feet === 0 && n.pluses === 0, { jacked: n.jacked, grounds: n.grounds, drawn: n.drawn, feet: n.feet, pluses: n.pluses });
    await ev("(() => { const g = document.querySelector('[data-flux3-room-ground]'); if (g) g.__mark = 1; const e = document.querySelector('.forward-only-editor'); if (e) e.focus(); return true; })()");
    await app.type('river');
    await sleep(2200);
    const born = await S();
    await app.mouseMove(2, Math.round(h / 2));   // her reach for the chrome: the pointer resting at a side edge
    await sleep(1500);
    const woke = await S();
    ok(`KEY [${w}] her first letter brings the foot and the same ground node; its + is there to press when she reaches for it`, born.feet === 1 && born.grounds === 1 && born.sameGround && woke.pluses === 1 && woke.plusHit && woke.sameGround,
      { feet: born.feet, grounds: born.grounds, same: born.sameGround, text: born.text, pluses: woke.pluses, hit: woke.plusHit });
  }

  const arbor = await open('#/page/sc-2', { theme: 'plateau' });
  ok('ARBOR another theme\'s screenplay gets none of the three', arbor.grounds === 0 && arbor.feet === 0 && arbor.pluses === 0 && !!arbor.sheets, { grounds: arbor.grounds, feet: arbor.feet, pluses: arbor.pluses });
}); } catch (e) { console.log('HARNESS ERROR', (e && e.stack) || e); checks.push({ name: 'HARNESS', pass: false, detail: String((e && e.message) || e) }); }

ok('THEME every page this file opened wore the theme it had set', worn.length > 0 && worn.every(([set, wears]) => set === wears), { opened: worn.length, wrong: worn.filter(([set, wears]) => set !== wears).slice(0, 4) });
for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  ${c.detail.slice(0, 700)}`}`);
const EXPECTED = 18;   // eight at each of two widths, Arbor, and THEME
const pass = checks.length === EXPECTED && checks.every((c) => c.pass);
console.log(pass ? `\nFLUX-DEC3-SCRIPT-FOOT VERIFY: PASS (${checks.length} checks)` : `\nFLUX-DEC3-SCRIPT-FOOT VERIFY: FAIL - ${checks.filter((c) => !c.pass).length}/${checks.length} failed${checks.length === EXPECTED ? '' : ` (expected ${EXPECTED} checks)`}`);
process.exit(pass ? 0 : 1);
