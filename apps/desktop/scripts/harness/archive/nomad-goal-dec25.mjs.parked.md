# Parked whole: nomad-goal-dec25.mjs (NOMAD, Dec 26, 2026)

RETIRED, NOT DELETED. Every line of it asked after the goal's moment as it was drawn until Dec 26 (nomad/goalMoment.tsx): a small figure joined in her act orange beside her Page, a line in stretches of ten along the walk. That file is gone; by Nick's words of Dec 26, 6:02 pm, the constellation she has been watching shows itself in brass, and a brass line runs along the whole walk.
What holds now is `nomad-sky-dec26.mjs` (its O1 is S3 and S10, O2 is S3b and S4, O4 is S9, O5 is S11, O6 is S3b) and `nomad-steps-dec26.mjs` (O3 is E3 and E4) [successor]. The file as it stood, VERBATIM:

```js
// AT HER GOAL, ON NOMAD'S NEW LAND (Nick, Nov 28; Fable's redraw brief, order 7: "it lights once in orange, then fades"; nomad/goalMoment.tsx, SkyLayer.tsx). On for everyone from L121; the old look is ?land=0. 2560 by 1250, 1366 by 768.
//   O1  by night, at the pause after she reaches it, the figure joins in the sky beside her Page, in her act orange; not while she types
//   O2  no line and no star of it stands behind her words, on the rail or past the window's edge; and it is gone in five seconds
//   O3  by day a line runs once along the marks she has walked, every one of them, and is gone too
//   O4  with a side menu open it still lights, clear of the menu and of her words: either one on a laptop (there the second shuts the first), both at once on a large screen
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
const SEE = `(() => { const g = document.querySelector('.nomad-goal'); if (!g) return null; const box = (s) => { const r = document.querySelector(s)?.getBoundingClientRect(); return r && r.width ? r : null; }, words = box('.forward-only-editor'), pts = [...[...g.querySelectorAll('line')].flatMap((l) => ['1', '2'].map((k) => [Number(l.getAttribute('x' + k)), Number(l.getAttribute('y' + k))])), ...[...g.querySelectorAll('polyline')].flatMap((l) => l.getAttribute('points').split(' ').map((q) => q.split(',').map(Number)))], stop = [words && [words.left - 4, words.right + 4, 0, innerHeight], ...['.wz-reorg-rail', ".wz-sliver-panel[data-open='true'] .wz-drawer-slide", ".wz-tutor-panel[data-open='true'] .wz-drawer-slide"].map(box).filter(Boolean).map((r) => [r.left, r.right, r.top, r.bottom])].filter(Boolean);
  const act = (() => { const i = document.createElement('i'); i.style.color = 'var(--nomad-act)'; document.body.appendChild(i); const c = getComputedStyle(i).color; i.remove(); return c; })(), l = g.querySelector('line, polyline'), hue = (l ? getComputedStyle(l).stroke : '').match(/[\\d.]+/g)?.map(Number) ?? [];
  return { kind: g.dataset.goalMoment, lines: g.querySelectorAll('line').length, stars: g.querySelectorAll('.nomad-goal-star').length, bad: pts.filter(([x, y]) => x < 0 || x > innerWidth || y < 0 || y > innerHeight || (g.dataset.goalMoment === 'figure' && stop.some(([a, b, c, d]) => x > a && x < b && y > c && y < d))).length, marks: Number(g.dataset.marks || 0), runs: g.querySelectorAll('polyline').length, orange: !!l && (g.dataset.goalMoment === 'figure' ? getComputedStyle(l).stroke === act : hue.length >= 3 && hue[0] > hue[1] * 1.4 && hue[1] > hue[2]), hers: Number(document.querySelector('.nomad-land-back')?.dataset.hers), writing: document.documentElement.getAttribute('data-wz-writing') }; })()`;
try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js), shot = async (n) => { if (FRAMES) fs.writeFileSync(path.join(FRAMES, `${n}.png`), Buffer.from(await app.screenshot(), 'base64')); };
    const start = async (W, H, goal, words) => { await app.emulateDpr(1, W, H); await app.goto('/'); await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-nomad','1'); localStorage.setItem('wrizo-nomad-doors-named','1'); localStorage.setItem('wrizo-theme','nomad'); localStorage.setItem('wrizo-writing-goal-lines', ${J(J({ n: goal, unit: 'words' }))}); Storage.prototype.setItem = () => {}; null`);   // the page being left writes nothing more: it holds what an earlier part chose (the stars off) and puts it back when its first sync ends
      await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 30000 }).catch(() => {});
      await ev(`(() => { const W = window, p = W.wrizoCreateProject('The Salt Road', 'creative'); W.wrizoCreateJournalPage({ id: 'ng', text: ${J(say(words))}, createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'project', projectId: p.id }); W.wrizoFlushNow(); return true; })()`); };
    const go = async (room) => { await ev("localStorage.setItem('wrizo-mode-page-ng', 'drafting'); history.replaceState(null, '', '/?reorg=1#/page/ng'); null"); await app.reload(); await app.waitFor("!document.querySelector('.wz-splash') && !!document.querySelector('.forward-only-editor')", { label: 'the page', timeout: 25000 }).catch(() => {}); await sleep(1500); await ev(`document.documentElement.setAttribute('data-room', '${room}'); null`); await app.waitFor(`document.documentElement.getAttribute('data-nomad-laid') === '${room === 'dark' ? 'night' : 'day'}'`, { label: 'the land', timeout: 20000 }).catch(() => {}); await sleep(3200); };
    // she writes past her goal, then rests: what is seen while she types, at her pause, and after
    const reach = async (more, name) => {
      await ev("(() => { const e = document.querySelector('.forward-only-editor'); e.focus(); const s = getSelection(); s.selectAllChildren(e); s.collapseToEnd(); return true; })()"); await app.cdp('Input.insertText', { text: ' ' + say(more) });
      const amid = []; for (const ch of ' and on it went') { await app.cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: ch, text: ch }); await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: ch }); await sleep(40); amid.push(await ev("!!document.querySelector('.nomad-goal')")); }
      let lit = null; const t = Date.now(); while (!lit && Date.now() - t < 9000) { lit = await ev(SEE); if (!lit) await sleep(80); } const ms = Date.now() - t; await sleep(500); if (lit) await shot(name); await sleep(4600); return { amid: amid.some(Boolean), lit, ms, after: await ev("!!document.querySelector('.nomad-goal')") };
    };
    for (const [W, H] of [[2560, 1250], [1366, 768]]) {
      const tag = `[${W}]`;
      try {
        await start(W, H, 100, 60); await go('dark'); const n = await reach(60, `${W}-goal-night`);
        ok(`${tag} O1 at her pause the figure joins in the sky, in orange, and not while she types`, !n.amid && n.lit?.kind === 'figure' && n.lit.lines >= 3 && n.lit.stars >= 4 && n.lit.orange, n);
        ok(`${tag} O2 it stands behind no word, on no rail, within the window, and is gone in five seconds`, n.lit?.bad === 0 && !n.after, n);
        const kept = await ev("(() => { window.wrizoFlushNow?.(); const e = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === 'ng'); return e?.pageSettings?.nomadSky ?? null; })()");
        ok(`${tag} O6 the goal is kept on her Page`, !!kept && J(kept).includes('ng'), kept);
        await start(W, H, 100, 2060); await go('light'); const d = await reach(60, `${W}-goal-day`);
        // PARKED (Fable, Dec 25, evening: her walk is a hundred marks and more, so the line runs in stretches of ten; its orange is a little lighter by day than her act color): ok(`${tag} O3 by day a line runs along every mark she has walked, once`, !d.amid && d.lit?.kind === 'walk' && d.lit.lines >= 10 && Math.abs(d.lit.lines + 1 - d.lit.hers) <= 1 && d.lit.orange && d.lit.bad === 0 && !d.after, d);
        ok(`${tag} O3 by day a line runs along every mark she has walked, once`, !d.amid && d.lit?.kind === 'walk' && d.lit.marks >= 10 && Math.abs(d.lit.marks - d.lit.hers) <= 1 && d.lit.runs >= 1 && d.lit.orange && d.lit.bad === 0 && !d.after, d);
        for (const which of W < 1600 ? ['left', 'right'] : ['both']) { await start(W, H, 100, 60); await go('dark'); if (which !== 'right') { await ev("document.getElementById('wz-sliver-tab-text')?.click(); null"); await sleep(1100); } if (which !== 'left') { await ev("document.getElementById('wz-tutor-tab-plan')?.click(); null"); await sleep(1100); }
          const open = await ev("[\".wz-sliver-panel[data-open='true']\", \".wz-tutor-panel[data-open='true']\"].map((q) => !!document.querySelector(q))"), stood = open[0] === (which !== 'right') && open[1] === (which !== 'left'), m = await reach(60, `${W}-goal-menu-${which}`);
          ok(`${tag} O4 with ${which === 'both' ? 'both menus' : `the ${which} menu`} open it still lights, over no menu and not over her words`, stood && !m.amid && m.lit?.kind === 'figure' && m.lit.bad === 0 && !m.after, { open, m }); }
        await start(W, H, 100, 60); await ev("localStorage.setItem('wrizo-reorg-prefs', JSON.stringify({ ...JSON.parse(localStorage.getItem('wrizo-reorg-prefs') || '{}'), flourishOff: { nomad: true, at: '2026-04-01T00:00:00.000Z' } })); null"); await go('dark'); const o = await reach(60, `${W}-goal-off`);
        ok(`${tag} O5 turned off, nothing lights`, !o.amid && o.lit === null, o);
      } catch (e) { ok(`${tag} ran to its end`, false, String(e).slice(0, 300)); }
    }
  });
} catch (e) { ok('the run ended', false, String(e).slice(0, 300)); }
console.log(`NOMAD-GOAL-DEC25 VERIFY: ${fails ? 'FAIL' : 'PASS'} - ${count - fails} of ${count}`);
process.exitCode = fails ? 1 : 0;
```
