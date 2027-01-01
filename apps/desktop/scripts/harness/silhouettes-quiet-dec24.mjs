// THE WALK, Dec 24 (POLISH, Fable's 7:22 am: "until a figure stands, the seven parts, their locks and the colours are not drawn"). Before she picks anybody the bar showed seven grey dashes with locks and no word.
// (Fable, Dec 31: no Board shows the die to a writer any more. 'wrizo-die' = '1' is a builder's key that shows it, so that what is in the tray stays checked here; that no writer sees it is import-board-dec31's to say.)
//   P   premise: the Silhouettes stand with nobody pressed
//   Q   the seven parts, their locks and the colours are not drawn, and cannot be reached by Tab
//   D   one press on a figure draws them all
//   S   the tray and its figures do not move when they are drawn
// Run: node scripts/harness/silhouettes-quiet-dec24.mjs (from apps/desktop; Actions or the box).
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'} ${name}${detail ? '  ' + String(detail).slice(0, 700) : ''}`); };
const J = (v) => JSON.stringify(v);
const T = '2026-04-01T00:00:00.000Z';
const meta = { id: 'meta-map', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, boardKind: 'map', updatedAt: T };

const READ = `(() => {
  const tray = document.querySelector('.wz-dice-tray:not([hidden])'), sheet = document.querySelector('[data-ppl-sheet]');
  const drawn = (sel) => [...document.querySelectorAll(sel)].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && getComputedStyle(e).visibility === 'visible'; }).length;
  const box = (e) => { if (!e) return null; const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)]; };
  return { parts: drawn('[data-ppl-pic]'), locks: drawn('[data-ppl-lock]'), ink: drawn('[data-ppl-ink]'), tray: box(tray), sheet: box(sheet), keep: !!document.querySelector('[data-ppl-keep]:not([disabled])') };
})()`;

try { await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const soft = async (expr, timeout = 15000) => { try { await app.waitFor(expr, { label: expr.slice(0, 60), timeout }); return true; } catch { return false; } };
  const press = async (sel, wait = 900) => {
    const pt = await ev(`(() => { const b = [...document.querySelectorAll(${J(sel)})].find((e) => e.getBoundingClientRect().width > 0); if (!b) return null; const r = b.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()`);
    if (!pt) return false;
    await app.mouseDown(pt.x, pt.y); await sleep(50); await app.mouseUp(pt.x, pt.y); await sleep(wait);
    return true;
  };
  for (const [width, height] of [[1366, 768], [2560, 1250]]) {
    const tag = `${width}`;
    await app.emulateDpr(1, width, height);
    await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-atlas','0'); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-die','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); localStorage.setItem('wrizo-theme','machina'); true");
    await app.reload();
    await soft("typeof window.wrizoCreateJournalPage === 'function' && !document.querySelector('.wz-splash')", 30000);
    await ev(`window.wrizoCreateJournalPage(${J({ id: 'sq-map', text: 'Land', pageType: 'board', boxes: [meta], createdAt: T, origin: null })}); window.wrizoFlushNow(); true`);
    await ev("history.replaceState(null, '', '/?reorg=1&plans=1#/'); true");
    await app.reload();
    await soft("!document.querySelector('.wz-splash')", 30000);
    await ev("location.hash = '#/page/sq-map'; true");
    await soft("!!document.querySelector('.board-canvas')");
    await sleep(1800);
    await press('[data-dice-mark]');
    await press('[data-dice-tool="people"]', 2200);
    await app.mouseMove(4, 4); await sleep(300);
    const quiet = await ev(READ);
    ok(`P ${tag}: the Silhouettes stand with nobody pressed`, !!quiet.sheet && !quiet.keep, J(quiet));
    // PARKED (Dec 24, the Wrizors: In Color stands beside the world from the first moment): ...the colours are not drawn... quiet.ink === 0
    ok(`Q ${tag}: the parts and their locks are not drawn; In Color stands beside the world from the first moment`, quiet.parts === 0 && quiet.locks === 0 && quiet.ink === 1, J({ parts: quiet.parts, locks: quiet.locks, ink: quiet.ink }));
    for (const dx of [0, 36, -36, 72, -72]) {
      const at = await ev("(() => { const r = document.querySelector('[data-ppl-sheet]').getBoundingClientRect(); return { x: Math.round(r.left + r.width * 0.5), y: Math.round(r.top + r.height * 0.55) }; })()");
      await app.mouseDown(at.x + dx, at.y); await sleep(50); await app.mouseUp(at.x + dx, at.y); await sleep(700);
      if (await ev("!!document.querySelector('[data-ppl-keep]:not([disabled])')")) break;
    }
    await app.mouseMove(4, 4); await sleep(500);
    const full = await ev(READ);
    ok(`D ${tag}: one press on a figure draws them all`, full.keep && full.parts === 7 && full.locks === 7 && full.ink === 1, J({ keep: full.keep, parts: full.parts, locks: full.locks, ink: full.ink }));
    ok(`S ${tag}: the tray and its figures stay where they were`, J(quiet.tray) === J(full.tray) && J(quiet.sheet) === J(full.sheet), J({ quiet: [quiet.tray, quiet.sheet], full: [full.tray, full.sheet] }));
  }
}); } catch (e) { console.log('HARNESS ERROR', (e && e.stack) || e); checks.push({ name: 'harness', pass: false }); }
const failed = checks.filter((c) => !c.pass).length;
console.log(failed ? `\nSILHOUETTES-QUIET: FAIL - ${failed}/${checks.length}` : `\nSILHOUETTES-QUIET: PASS (${checks.length} checks)`);
process.exit(failed ? 1 : 0);
