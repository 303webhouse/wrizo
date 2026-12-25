// THE JOINED MENUS WEAR NOMAD'S FILLS, NOT OUTLINES (NOMAD; Fable, Dec 25, 4:48 am; styles/nomad-walk.css). Nomad, by night and by day, 2560.
//   Q1  right-click on chosen words: its small marks are fills with no line round them, and their words or signs read at 4.5 to 1 or better
//   Q2  its first line, which holds the keyboard when the menu opens, is filled and wears no ring; so is the next by the arrow
//   Q3  Find or Do's typing field wears no ring and no box while she types in it
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
import fs from 'node:fs';
import path from 'node:path';
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify, FRAMES = process.env.WS_FRAMES || '';
if (FRAMES) fs.mkdirSync(FRAMES, { recursive: true });
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got).slice(0, 700)}`}`); };
const LOOK = `window.qm = (e) => { const s = getComputedStyle(e), clear = (c) => c === 'transparent' || c.endsWith(', 0)') || c.endsWith('/ 0)'); const L = (c) => { const v = c.match(/[0-9.]+/g).slice(0, 3).map(Number), k = c.startsWith('color(') ? 1 : 255; return v.map((x) => x / k).map((x) => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)).reduce((a, x, i) => a + x * [0.2126, 0.7152, 0.0722][i], 0); };
  let g = e, bg = null; for (; g && !bg; g = g.parentElement) { const c = getComputedStyle(g).backgroundColor; if (!clear(c)) bg = c; } const a = L(s.color), b = L(bg || 'rgb(0, 0, 0)');
  return { ring: s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) > 0, line: ['Top', 'Right', 'Bottom', 'Left'].some((d) => parseFloat(s['border' + d + 'Width']) > 0 && s['border' + d + 'Style'] !== 'none' && !clear(s['border' + d + 'Color'])), fill: !clear(s.backgroundColor), shadow: s.boxShadow !== 'none', reads: Math.round((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05) * 10) / 10 }; }; true`;
try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    await app.emulateDpr(1, 2560, 1250); await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-nomad','1'); localStorage.setItem('wrizo-nomad-doors-named','1'); localStorage.setItem('wrizo-theme','nomad'); null");
    await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 30000 }).catch(() => {});
    await ev("(() => { const W = window, p = W.wrizoCreateProject('The Salt Road', 'creative'); W.wrizoCreateJournalPage({ id: 'qm-1', text: 'The water had been in the kitchen before it was in the street. Maren Oake stood on the third stair.', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'project', projectId: p.id }); localStorage.setItem('wrizo-mode-page-qm-1', 'drafting'); W.wrizoFlushNow(); return true; })()");
    await ev("history.replaceState(null, '', '/?reorg=1#/page/qm-1'); null"); await app.reload(); await app.waitFor("!document.querySelector('.wz-splash') && !!document.querySelector('.forward-only-editor')", { label: 'the Page', timeout: 25000 }).catch(() => {}); await sleep(2200); await ev(LOOK);
    for (const [room, name] of [['dark', 'night'], ['light', 'day']]) {
      await ev(`document.documentElement.setAttribute('data-room', '${room}'); null`); await sleep(1200);
      const at = await ev("(() => { const ed = document.querySelector('.forward-only-editor'), w = document.createTreeWalker(ed, NodeFilter.SHOW_TEXT), n = w.nextNode(), r = document.createRange(); r.setStart(n, 4); r.setEnd(n, 9); const b = r.getBoundingClientRect(); return { x: Math.round(b.left + b.width / 2), y: Math.round(b.top + b.height / 2) }; })()");
      await app.doubleClick(at.x, at.y); await sleep(500);
      for (const type of ['mousePressed', 'mouseReleased']) await app.cdp('Input.dispatchMouseEvent', { type, x: at.x, y: at.y, button: 'right', clickCount: 1 }); await sleep(900);
      const m = await ev("({ open: !!document.querySelector('.wz-ctx'), picks: [...document.querySelectorAll('.wz-ctx .wz-ctx-pick:not(.reorg-part-swatch)')].map(qm), first: (() => { const e = document.activeElement; return e && e.closest('.wz-ctx') ? { cls: e.className, ...qm(e) } : null; })() })");
      if (FRAMES) fs.writeFileSync(path.join(FRAMES, `quiet-ctx-${name}.png`), Buffer.from(await app.screenshot(), 'base64'));
      await app.cdp('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: 'ArrowDown', code: 'ArrowDown', windowsVirtualKeyCode: 40 }); await sleep(250); const next = await ev("(() => { const e = document.activeElement; return e && e.closest('.wz-ctx') ? { cls: e.className, ...qm(e) } : null; })()");
      ok(`[${name}] Q1 right-click's marks are fills with no line, and read`, m.open && m.picks.length >= 3 && m.picks.every((p) => !p.line && !p.ring && p.fill && p.reads >= 4.5), m.picks);
      ok(`[${name}] Q2 the line she stands on is filled and wears no ring`, !!m.first && m.first.fill && !m.first.ring && !m.first.line && !!next && next.fill && !next.ring && !next.line, { first: m.first, next });
      await app.key('Escape'); await sleep(500);
      await app.keyCombo('k'); await sleep(900); for (const ch of 'foot') { await app.cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: ch, text: ch }); await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: ch }); } await sleep(500);
      const f = await ev("(() => { const e = document.querySelector('.wz-find-field input'); return e ? { at: document.activeElement === e, says: e.value, ...qm(e) } : null; })()");
      if (FRAMES) fs.writeFileSync(path.join(FRAMES, `quiet-find-${name}.png`), Buffer.from(await app.screenshot(), 'base64'));
      ok(`[${name}] Q3 Find or Do's field wears no ring and no box while she types`, !!f && f.at && f.says === 'foot' && !f.ring && !f.line && !f.shadow, f);
      await app.key('Escape'); await sleep(300); await app.key('Escape'); await sleep(500);
    }
  });
} catch (e) { ok('the run ended', false, String(e).slice(0, 300)); }
console.log(`NOMAD-QUIET-MARKS-DEC25 VERIFY: ${fails ? 'FAIL' : 'PASS'} - ${count - fails} of ${count}`);
process.exitCode = fails ? 1 : 0;
