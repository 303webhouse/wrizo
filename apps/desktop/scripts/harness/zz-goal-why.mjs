// AT HER GOAL, ON NOMAD'S NEW LAND (Nick, Nov 28; Fable's redraw brief, order 7: "it lights once in orange, then fades"; nomad/goalMoment.tsx, SkyLayer.tsx). Behind the switch (?land=1). 2560 by 1250, 1366 by 768.
//   O1  by night, at the pause after she reaches it, the figure joins in the sky beside her Page, in her act orange; not while she types
//   O2  no line and no star of it stands behind her words, on the rail or past the window's edge; and it is gone in five seconds
//   O3  by day a line runs once along the marks she has walked, every one of them, and is gone too
//   O4  with both side menus open on a laptop it is drawn over neither of them, nor over her words
//   O5  turned off in Themes, nothing lights
//   O6  the goal is still kept on her Page, as it was before the land was drawn again
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1', WS_FLOURISH: '1' });
import fs from 'node:fs';
import path from 'node:path';
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify, FRAMES = process.env.WS_FRAMES || '';
if (FRAMES) fs.mkdirSync(FRAMES, { recursive: true });
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got).slice(0, 900)}`}`); };
const say = (n) => Array.from({ length: n }, (_, i) => ['the', 'lamp', 'turned', 'over', 'the', 'water', 'and', 'the', 'wall'][i % 9] + (i % 60 === 59 ? '.\n\n' : '')).join(' ').replace(/\n\n /g, '\n\n').trim();
const SEE = `(() => { const g = document.querySelector('.nomad-goal'); if (!g) return null; const box = (s) => { const r = document.querySelector(s)?.getBoundingClientRect(); return r && r.width ? r : null; }, words = box('.forward-only-editor'), pts = [...g.querySelectorAll('line')].flatMap((l) => ['1', '2'].map((k) => [Number(l.getAttribute('x' + k)), Number(l.getAttribute('y' + k))])), stop = [words && [words.left - 4, words.right + 4, 0, innerHeight], ...['.wz-reorg-rail', ".wz-sliver-panel[data-open='true'] .wz-drawer-slide", ".wz-tutor-panel[data-open='true'] .wz-drawer-slide"].map(box).filter(Boolean).map((r) => [r.left, r.right, r.top, r.bottom])].filter(Boolean);
  const act = (() => { const i = document.createElement('i'); i.style.color = 'var(--nomad-act)'; document.body.appendChild(i); const c = getComputedStyle(i).color; i.remove(); return c; })(), l = g.querySelector('line');
  return { kind: g.dataset.goalMoment, lines: g.querySelectorAll('line').length, stars: g.querySelectorAll('.nomad-goal-star').length, bad: pts.filter(([x, y]) => x < 0 || x > innerWidth || y < 0 || y > innerHeight || (g.dataset.goalMoment === 'figure' && stop.some(([a, b, c, d]) => x > a && x < b && y > c && y < d))).length, orange: !!l && getComputedStyle(l).stroke === act, hers: Number(document.querySelector('.nomad-land-back')?.dataset.hers), writing: document.documentElement.getAttribute('data-wz-writing') }; })()`;
try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js), shot = async (n) => { if (FRAMES) fs.writeFileSync(path.join(FRAMES, `${n}.png`), Buffer.from(await app.screenshot(), 'base64')); };
    const start = async (W, H, goal, words) => { await app.emulateDpr(1, W, H); await app.goto('/'); await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-nomad','1'); localStorage.setItem('wrizo-nomad-doors-named','1'); localStorage.setItem('wrizo-theme','nomad'); localStorage.setItem('wrizo-writing-goal-lines', ${J(J({ n: goal, unit: 'words' }))}); null`);
      await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 30000 }).catch(() => {});
      await ev(`(() => { const W = window, p = W.wrizoCreateProject('The Salt Road', 'creative'); W.wrizoCreateJournalPage({ id: 'ng', text: ${J(say(words))}, createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'project', projectId: p.id }); W.wrizoFlushNow(); return true; })()`); };
    const go = async (room) => { await ev("localStorage.setItem('wrizo-mode-page-ng', 'drafting'); history.replaceState(null, '', '/?reorg=1&land=1#/page/ng'); null"); await app.reload(); await app.waitFor("!document.querySelector('.wz-splash') && !!document.querySelector('.forward-only-editor')", { label: 'the page', timeout: 25000 }).catch(() => {}); await sleep(1500); await ev(`document.documentElement.setAttribute('data-room', '${room}'); null`); await app.waitFor(`document.documentElement.getAttribute('data-nomad-laid') === '${room === 'dark' ? 'night' : 'day'}'`, { label: 'the land', timeout: 20000 }).catch(() => {}); await sleep(3200); };
    // she writes past her goal, then rests: what is seen while she types, at her pause, and after
    const reach = async (more, name) => {
      await ev("(() => { const e = document.querySelector('.forward-only-editor'); e.focus(); const s = getSelection(); s.selectAllChildren(e); s.collapseToEnd(); return true; })()"); await app.cdp('Input.insertText', { text: ' ' + say(more) });
      const amid = []; for (const ch of ' and on it went') { await app.cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: ch, text: ch }); await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: ch }); await sleep(40); amid.push(await ev("!!document.querySelector('.nomad-goal')")); }
      let lit = null; const t = Date.now(); while (!lit && Date.now() - t < 9000) { lit = await ev(SEE); if (!lit) await sleep(80); } const ms = Date.now() - t; await sleep(500); if (lit) await shot(name); await sleep(4600); return { amid: amid.some(Boolean), lit, ms, after: await ev("!!document.querySelector('.nomad-goal')") };
    };
    // WHY did the goal stay dark at 1366 once? Arm A: nothing ever turned off, six times. Arm B: turned off just before, six times. Each says what the app holds and what was drawn. A test branch's file, never to be joined.
    const OFF = "localStorage.setItem('wrizo-reorg-prefs', JSON.stringify({ ...JSON.parse(localStorage.getItem('wrizo-reorg-prefs') || '{}'), flourishOff: { nomad: true, at: '2026-04-01T00:00:00.000Z' } })); null";
    const HOLDS = "(() => { let p = {}; try { p = JSON.parse(localStorage.getItem('wrizo-reorg-prefs') || '{}'); } catch { p = { bad: true }; } return { off: p.flourishOff ?? null, df: p.distractionFree ?? null, names: Object.keys(p), left: !!document.querySelector(\".wz-sliver-panel[data-open='true']\"), right: !!document.querySelector(\".wz-tutor-panel[data-open='true']\"), told: document.querySelector('.nomad-land-back')?.dataset.told ?? null, hers: document.querySelector('.nomad-land-back')?.dataset.hers ?? null, laid: document.documentElement.getAttribute('data-nomad-laid') }; })()";
    const tell = (o) => console.log('WHY ' + J(o));
    for (const [arm, dirty] of [['A clean', false], ['B after off', true], ['C clean again', false]]) for (let n = 0; n < (arm[0] === 'C' ? 3 : 6); n += 1) {
      const room = n % 2 ? 'light' : 'dark';
      try {
        if (dirty) { await start(1366, 768, 100, 60); await ev(OFF); await go('dark'); }
        await start(1366, 768, 100, room === 'light' ? 2060 : 60); const born = await ev(HOLDS); await go(room); const before = await ev(HOLDS); const r = await reach(60, `why-${arm[0]}${n}`); const after = await ev(HOLDS);
        const kept = await ev("(() => { window.wrizoFlushNow?.(); const e = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === 'ng'); return e?.pageSettings?.nomadSky ? 1 : 0; })()");
        tell({ arm, n, room, lit: r.lit?.kind ?? null, amid: r.amid, ms: r.ms, kept, born: born.off, before, after: after.off }); ok(`${arm} ${n} ${room} lit`, !!r.lit);
      } catch (e) { tell({ arm, n, room, threw: String(e).slice(0, 200) }); ok(`${arm} ${n} ran`, false); }
    }
    // and with menus open: is anything drawn at all? (O4 passed with nothing drawn, too)
    for (const which of ['left', 'right', 'both']) { await start(1366, 768, 100, 60); await go('dark'); if (which !== 'right') { await ev("document.getElementById('wz-sliver-tab-text')?.click(); null"); await sleep(1100); } if (which !== 'left') { await ev("document.getElementById('wz-tutor-tab-plan')?.click(); null"); await sleep(1100); }
      const before = await ev(HOLDS), r = await reach(60, `why-menu-${which}`); tell({ menus: which, left: before.left, right: before.right, lit: r.lit }); }
  });
} catch (e) { ok('the run ended', false, String(e).slice(0, 300)); }
console.log(`NOMAD-GOAL-DEC25 VERIFY: ${fails ? 'FAIL' : 'PASS'} - ${count - fails} of ${count}`);
process.exitCode = fails ? 1 : 0;
