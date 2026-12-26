// THE EXPORT WINDOW ON AN ORDINARY LAPTOP (EXPORT; Fable, Dec 26, 7:13 am: "From today "small" means 1366 x 625 and 1280 x 590 as well as 1366 x 768. If a window or a
// menu of yours has something at its foot, look at it there once"). A look, not for merging.
//   SM1..  each window at each size: it stands inside the screen; Export and the file's name are seen and pressable with no scrolling; each column's last control is
//          reachable by scrolling it
// Run: node scripts/harness/export-window-small-dec26.mjs (from apps/desktop, after pnpm build:web; or Actions)
import fs from 'node:fs';
import path from 'node:path';

Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const J = (v) => JSON.stringify(v);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let count = 0, fails = 0;
const ok = (name, pass, detail = '') => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass ? '' : `  [${J(detail).slice(0, 900)}]`}`); };
const FRAMES = process.env.WS_FRAMES || (process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : '');
const stroke = (points) => ({ points: points.map(([x, y], i) => ({ x, y, p: 0.5, t: i * 8 })), color: '#2b2a27', width: 2.4 });
const BOARD = ['The boat at the quay', 'Varn comes down the steps', 'The tide turns', 'Close on the rope', 'The lantern goes out'].flatMap((w, k) => {
  const i = k + 1, x = 0.05 + (k % 2) * 0.35, y = 0.05 + Math.floor(k / 2) * 0.22;
  return [{ id: `s${i}`, kind: 'ink', sheet: 'frame', x, y, w: 0.3, h: 0.169, z: i, groupId: `g${i}`, seq: i, strokes: [stroke([[0.1, 0.2], [0.5, 0.2], [0.9, 0.2]])] }, { id: `n${i}`, kind: 'text', x, y: y + 0.175, w: 0.3, h: 0.08, z: 20 + i, groupId: `g${i}`, text: w }];
});
const TEXT = (c) => Array.from({ length: 4 }, (_, i) => `Chapter ${c}, paragraph ${i + 1}. The ferry was late again, and nobody on the quay would say why the tide had turned so early that week.`).join('\n\n');

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const until = (cond, label, timeout = 30000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
    const frame = async (name) => { if (!FRAMES) return; const shot = await app.cdp('Page.captureScreenshot', { format: 'png' }); const data = shot.data ?? shot.result?.data; fs.mkdirSync(FRAMES, { recursive: true }); fs.writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from(data, 'base64')); };
    const press = async (sel, wait = 800) => { const hit = await ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return false; e.scrollIntoView({ block: 'nearest' }); e.click(); return true; })()`); await sleep(wait); return hit; };

    await app.emulateDpr(1, 1366, 625);
    await app.goto('/'); await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null");
    await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 45000 });
    await ev(`(() => { const W = window, d = W.wrizoCreateDrawer('The Keeper'), p = W.wrizoCreateBinder('The Long Watch', 'essay', d.id, 'academic'), b = W.wrizoCreateBinder('Pictures', 'book', d.id);
      ${J([1, 2, 3].map((c) => [`c${c}`, `Chapter ${c}`, TEXT(c)]))}.forEach(([id, name, text], i) => { W.wrizoCreateJournalPage({ id, text, createdAt: '2026-12-26T00:00:0' + i + '.000Z', origin: 'project', source: 'page', projectId: p.id, orderIndex: i, pageType: 'manuscript' }); W.wrizoPatchEntry(id, { pageSettings: { name } }); });
      const els = [{ id: 'h1', t: 'scene', text: 'ext. corrow quay - dawn' }, ...Array.from({ length: 20 }, (_, i) => ({ id: 'a' + i, t: 'action', text: 'Filler line ' + i + ' holds the first act open on the quay.' }))];
      W.wrizoCreateJournalPage({ id: 'sc', text: els.map((e) => e.text).join('\\n\\n'), source: 'page', origin: 'loose', pageType: 'script', createdAt: '2026-04-01T00:00:01.000Z' });
      W.wrizoPatchEntry('sc', { script: { v: 1, scenes: [{ id: 'h1', heading: els[0], body: els.slice(1) }] } });
      W.wrizoCreateJournalPage({ id: 'bd', pageType: 'board', text: 'Storyboard', boxes: ${J(BOARD)}, source: 'page', origin: 'project', projectId: b.id, createdAt: '2026-04-01T00:00:02.000Z' });
      return W.wrizoFlushNow(); })()`);
    await ev("window.wrizoTheme.set('machina'); window.machina2Clock?.('23:00'); null");
    await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'a new document', timeout: 45000 });

    const W = '[data-export-window]';
    const goto = async (id, ready) => { await ev(`localStorage.setItem('wrizo-mode-page-${id}', 'drafting'); location.hash = '#/page/${id}'; null`); const got = await until(`location.hash.includes(${J(id)}) && !!document.querySelector(${J(ready)}) && !document.querySelector('.wz-splash')`, id, 60000); await sleep(1500); return got; };
    const open = async () => { if (!(await ev(`!!document.querySelector('${W}')`))) { await app.keyCombo('e', { shift: true }); await sleep(900); } return until(`!!document.querySelector('${W} [data-export-go]')`, 'the window', 15000); };
    const close = async () => { for (const t of ['keyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type: t, key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }); await until(`!document.querySelector('${W}')`, 'closed', 5000); };
    const HIT = `(e) => { if (!e) return null; const b = e.getBoundingClientRect(); if (!b.width || !b.height) return false; const t = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2); return !!t && (e === t || e.contains(t) || t.closest('label') === e.closest('label') && !!e.closest('label')); }`;
    const probe = () => ev(`(() => { const hit = ${HIT}; const w = document.querySelector('${W}'); if (!w) return null; const r = (e) => { if (!e) return null; const b = e.getBoundingClientRect(); return { x: Math.round(b.left), y: Math.round(b.top), r: Math.round(b.right), b: Math.round(b.bottom) }; };
      const go = w.querySelector('[data-export-go]'), name = w.querySelector('[data-export-name]');
      return { vw: innerWidth, vh: innerHeight, win: r(w), go: r(go), goHit: hit(go), name: r(name), nameHit: hit(name), cols: [...w.querySelectorAll('.wz-export-cols > section')].map((c) => [c.clientHeight, c.scrollHeight]) }; })()`);
    const ends = () => ev(`(() => { const hit = ${HIT}; const w = document.querySelector('${W}'); if (!w) return null; return [...w.querySelectorAll('.wz-export-cols > section')].map((c) => {
      const all = [...c.querySelectorAll('button, input, [role="switch"], [role="radio"]')].filter((e) => e.getBoundingClientRect().height); const last = all[all.length - 1]; if (!last) return { what: null, ok: true };
      c.scrollTop = c.scrollHeight; last.scrollIntoView({ block: 'nearest' }); const got = hit(last), what = (last.getAttribute('aria-label') || last.textContent || last.tagName).trim().slice(0, 30); c.scrollTop = 0; return { what, ok: got === true }; }); })()`);
    const look = async (label, name) => {
      await sleep(1200);
      await frame(name);
      const p = await probe(), e = await ends();
      const inside = !!p && p.win.x >= 0 && p.win.y >= 0 && p.win.r <= p.vw && p.win.b <= p.vh;
      ok(label, inside && p.goHit === true && p.go.b <= p.vh && p.nameHit === true && Array.isArray(e) && e.every((c) => c.ok), { p, e });
      console.log(`      ${label}: ${J({ win: p?.win, go: p?.go, cols: p?.cols, ends: e })}`);
    };

    const sizes = [[1366, 625], [1280, 590]];
    let n = 0;
    for (const [wide, tall] of sizes) {
      await app.emulateDpr(1, wide, tall);
      await goto('c1', '.forward-only-editor');
      await open(); await press(`${W} [data-export-way="pdf"] .wz-export-pick`, 1500);
      await look(`SM${(n += 1)} This Page, ${wide} x ${tall}`, `small-page-${wide}x${tall}`);
      await press(`${W} [data-export-scope-pick="project"]`, 2000);
      await look(`SM${(n += 1)} This Project, ${wide} x ${tall}`, `small-project-${wide}x${tall}`);
      await close();
      await goto('sc', '.script-sequence');
      await open();
      await look(`SM${(n += 1)} the screenplay's window, ${wide} x ${tall}`, `small-script-${wide}x${tall}`);
      await close();
      await goto('bd', '.board-sheet-canvas');
      await open();
      await look(`SM${(n += 1)} a Board's window, ${wide} x ${tall}`, `small-board-${wide}x${tall}`);
      await close();
    }
    for (const room of ['arbor', 'flux', 'nomad']) {
      await ev(`window.wrizoTheme.set(${J(room === 'arbor' ? 'plateau' : room)}); window.machina2Clock?.('23:00'); null`); await sleep(1500);
      await goto('c1', '.forward-only-editor');
      await open(); await press(`${W} [data-export-way="pdf"] .wz-export-pick`, 1500);
      await look(`SM${(n += 1)} This Page in ${room}, 1280 x 590`, `small-page-${room}-1280x590`);
      await close();
    }
  });
} catch (e) { ok('the run ended', false, String((e && e.stack) || e).slice(0, 600)); }
console.log(`EXPORT-WINDOW-SMALL-DEC26 VERIFY: ${fails || count !== 11 ? 'FAIL' : 'PASS'} - ${count - fails} of ${count}`);
process.exitCode = fails || count !== 11 ? 1 : 0;
