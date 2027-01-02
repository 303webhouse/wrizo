// nomad-arriving-dec23.mjs - SHE COMES INTO THE WORLD ROOM (Fable, Dec 23, 9:22 pm; studio/world/arriving.ts for every theme, Nomad's wind in nomad-world.css). At 1366 x 768, by the rail's own door, a coast kept on the Map:
//   A1  in Nomad the arrival comes once: it waits for the land's first picture, goes, and is gone within 1.3 s of going; nothing of it is left (no mark, no moving thing in the room)
//   A2  from the first frame, waiting or going, her people, a place on the Map and the way back can be pressed: nothing lies over them; and the names on the Map are seen while it waits
//   A3  her first key ends it at once; so does a press, and that press does what it says (a Card opens)
//   A4  never with reduced motion, never with Minimal
//   A5  never beside a Page
//   A6  a map with no land: the arrival goes at once, the wind alone, and the names come after
//   A7  the wind moves: the land's picture is uncovered from the left (a mask in motion), and the room has no scroll bar for it
//   A8  in Machina (Dec 23, 11:30 pm) it plays at once, land or no land: three sheets land askew and straighten, the line is drawn after them; her people can be pressed meanwhile, nothing scrolls, and nothing is left
//   A9  in Arbor (Dec 24) a folded board opens to the right and folds down, and her map is its inside; the names she has already seen stay over it. As in every theme: her people and the way back answer meanwhile, nothing scrolls, nothing is left
//   A10 in Flux the sheet rises from the table while its land is still being drawn, then a line of light goes down it
//       and in Arbor the map's own paper does not lie on the table before the board has opened (seen in a picture, Dec 24)
// Verdict: `NOMAD-ARRIVING VERIFY: PASS|FAIL`. Run on Actions (harness.yml).
import { withHarness } from '../runtime-verify.mjs';

Object.assign(process.env, { WS_REORG: '1', WS_PLACE: '1', WS_FLOURISH: '1', WS_ANON: '1' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify, AT = '2026-04-01T00:00:00.000Z';
const checks = [], ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
const card = (id, text, x, y, extra = {}) => ({ id, kind: 'text', x, y, w: 0.16, h: 0.06, z: 1, text, updatedAt: AT, ...extra });
const def = (id, name, fields = []) => ({ id: `kind-${id}`, kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: AT, cardKindDef: { id, name, fields } });
const META = { id: 'meta-map', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, boardKind: 'map', updatedAt: AT };

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const soft = async (e, timeout = 20000) => { try { await app.waitFor(e, { label: e.slice(0, 60), timeout }); return true; } catch { return false; } };
  // what the room says, moment by moment, written down in the page itself so that nothing between is missed
  await app.cdp('Page.addScriptToEvaluateOnNewDocument', { source: `window.__said = []; window.__first = null; new MutationObserver(() => { const w = document.querySelector('.wz-world'), now = w ? (w.getAttribute('data-arriving') || 'none') + (w.hasAttribute('data-waited') ? '+waited' : '') : 'out', l = window.__said; if (!l.length || l[l.length - 1][0] !== now) l.push([now, Math.round(performance.now())]);
    if (w && !window.__first && w.querySelector('[data-world-card="maren"]')) window.__first = window.__reach(); }).observe(document, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-arriving', 'data-waited'] });
    window.__reach = () => { const hit = (s) => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); if (r.width < 1) return null; const h = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return h === e || e.contains(h); }; const n = document.querySelector('[data-split-box="varn"]'); return { say: document.querySelector('.wz-world')?.getAttribute('data-arriving') || 'none', row: hit('[data-world-card="maren"]'), back: hit('[data-world-pages]'), place: hit('[data-split-box="varn"]'), name: n ? Number(getComputedStyle(n).opacity) : null }; };` });
  const boot = async (theme, land, prefs = '') => {
    await app.emulateDpr(1, 1366, 768); await app.goto('/');
    await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-atlas','0'); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version', '5'); localStorage.setItem('wrizo-nomad', '1'); localStorage.setItem('wrizo-nomad-doors-named', '1'); localStorage.setItem('wrizo-theme', '${theme}'); history.replaceState(null, '', '/?reorg=1#/'); null`);
    await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 20000 }); await soft("!document.querySelector('.wz-splash')");
    await ev(`(() => { const d = window.wrizoCreateDrawer('The Salt Road'), set = window.wrizoCreateProject('Chapters', 'creative'); window.wrizoSetProjectDrawer(set.id, d.id); const make = (id, text, boxes) => window.wrizoCreateJournalPage({ id, text, ...(boxes ? { pageType: 'board', boxes } : {}), createdAt: ${J(AT)}, source: 'page', origin: 'project', projectId: set.id });
      make('na-page', 'The harbour book.'); make('na-cast', 'People', ${J([def('person', 'Person', [{ id: 'alsocalled', name: 'Also Called', type: 'text' }]), card('maren', 'Maren Oake\nHarbourmaster.', 0.05, 0.05, { cardKind: 'person' })])}); make('na-map', 'Map', ${J([META, card('varn', 'Varn', 0.5, 0.16)])}); window.wrizoFlushNow(); return true; })()`); await sleep(300);
    if (land) { await ev("location.hash = '#/page/na-map'; null"); await soft("typeof window.wrizoKeepLand === 'function' && !!document.querySelector('.board-canvas [data-box-id=\"varn\"]')"); await sleep(600); await ev("window.wrizoKeepLand('coast', 5)"); await sleep(1300); await ev("window.wrizoFlushNow(); null"); }
    if (prefs) { await ev(prefs); await sleep(500); }
    await ev("location.hash = '#/page/na-page'; null"); await sleep(600); await app.reload(); await soft("!!document.querySelector('[data-world-door]') && !document.querySelector('.wz-splash')"); await ev("document.documentElement.setAttribute('data-room', 'dark'); null"); await sleep(1400);
  };
  const enter = () => ev("(() => { window.__said = []; window.__first = null; document.querySelector('.nomad-here')?.click(); const d = document.querySelector('[data-world-door]'); d?.click(); return !!d; })()");
  const settled = () => soft("!!document.querySelector('.wz-world') && !document.querySelector('.wz-world').hasAttribute('data-arriving') && window.__said.length > 1", 12000);
  const said = () => ev('window.__said'), left = () => ev("({ mark: document.querySelector('.wz-world').hasAttribute('data-arriving') || document.querySelector('.wz-world').hasAttribute('data-waited'), moving: document.getAnimations().filter((a) => /^(nomad-(uncover|wind|name)|machina-(lay|draw)|arbor-(swing|fold|inside|piece)|flux-(rise|scan|lit|name))/.test(a.animationName || '')).length })");
  const words = (l) => l.map((x) => x[0]), took = (l) => { const i = l.findIndex((x) => x[0].startsWith('go')); return i < 0 || !l[i + 1] ? null : l[i + 1][1] - l[i][1]; };

  await boot('nomad', true);
  await enter(); const wait = await soft("document.querySelector('.wz-world')?.getAttribute('data-arriving') === 'wait'", 4000); const seenWait = await ev('window.__reach()');
  await soft("(document.querySelector('.wz-world')?.getAttribute('data-arriving') || '') === 'go'", 6000);
  const mid = await ev("(() => { const p = document.querySelector('[data-map-look]'), w = document.querySelector('.wz-world'); if (!p) return null; const s = getComputedStyle(p); return { mask: /gradient/.test(s.maskImage || s.webkitMaskImage || ''), names: document.getAnimations().map((a) => a.animationName).filter(Boolean), over: w.scrollWidth - w.clientWidth, page: document.documentElement.scrollWidth - innerWidth, reach: window.__reach() }; })()");
  const at1 = await ev("getComputedStyle(document.querySelector('[data-map-look]')).maskPosition"); await sleep(220); const at2 = await ev("getComputedStyle(document.querySelector('[data-map-look]')).maskPosition");
  await settled(); const corner = await ev("(() => { const e = document.querySelector('.nomad-here[data-word] .nomad-here-word'); return e && Number(getComputedStyle(e).opacity) > .9 ? e.textContent.trim() : null; })()");
  const l1 = await said(), after1 = await left(), first = await ev('window.__first'); await sleep(1500); const again = await said();
  ok('A1 it waits for the land, goes once, and leaves nothing behind; the corner says World by then', wait && corner === 'World' && words(l1).filter((x) => x !== 'out').join() === 'wait,go+waited,none' && took(l1) >= 700 && took(l1) <= 1300 && !after1.mark && after1.moving === 0 && again.length === l1.length, J({ said: l1, took: took(l1), after: after1, corner }));
  ok('A2 everything can be pressed from the first frame, and her names are there while it waits', [first, seenWait, mid && mid.reach].every((r) => r && r.row && r.back) && seenWait.place && seenWait.name === 1 && mid.reach.place && mid.reach.name === 1, J({ first, seenWait, going: mid && mid.reach }));
  const px = (s) => parseFloat(String(s).split(' ')[0]);
  ok('A7 the wind uncovers the land from the left, and the room does not scroll for it', !!mid && mid.mask && mid.names.includes('nomad-uncover') && mid.names.includes('nomad-wind') && px(at2) < px(at1) && mid.over <= 0 && mid.page <= 0, J({ mid: mid && { ...mid, reach: undefined }, at1, at2 }));

  // her first key, then her first press
  await ev("location.hash = '#/page/na-page'; null"); await sleep(1200); await enter(); await soft("document.querySelector('.wz-world')?.hasAttribute('data-arriving')", 5000); await app.key('Shift'); await sleep(60); const keyed = [await ev("document.querySelector('.wz-world').hasAttribute('data-arriving')"), await said()];
  await sleep(500); await ev("location.hash = '#/page/na-page'; null"); await sleep(1200); await enter(); await soft("document.querySelector('.wz-world')?.hasAttribute('data-arriving') && !!document.querySelector('[data-world-card=\"maren\"]')", 5000);
  const m = await ev("(() => { const r = document.querySelector('[data-world-card=\"maren\"]').getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()"); await app.mouseMove(m.x, m.y); await app.mouseDown(m.x, m.y); await sleep(40); await app.mouseUp(m.x, m.y); await sleep(500);
  const pressed = [await ev("document.querySelector('.wz-world').hasAttribute('data-arriving')"), await ev("!!document.querySelector('.board-popup-backdrop.wz-pc-beside')")];
  ok('A3 her first key ends it, and her first press ends it and does what it says', keyed[0] === false && keyed[1].some((x) => x[0] !== 'none' && x[0] !== 'out') && pressed[0] === false && pressed[1], J({ keyed, pressed }));

  // beside a Page
  await ev("location.hash = '#/page/na-page'; null"); await sleep(1200); await enter(); await settled(); await ev("window.__said = []; document.querySelector('[data-world-split=\"all\"]')?.click(); null"); await soft("!!document.querySelector('.wz-split-world .wz-world')", 9000); await sleep(3200); const beside = [await ev("!!document.querySelector('.wz-split-world .wz-world')"), await said()];
  ok('A5 never beside a Page', beside[0] && beside[1].every((x) => x[0] === 'none' || x[0] === 'out'), J(beside));

  // still: reduced motion, then Minimal
  await app.cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] }); await ev("location.hash = '#/page/na-page'; null"); await sleep(1200); await enter(); await soft("!!document.querySelector('.wz-world [data-map-look]')"); await sleep(600); const calm = await said();
  await app.cdp('Emulation.setEmulatedMedia', { features: [] });
  await boot('nomad', true); const quiet = await ev("(() => { window.__wrizoFlourishPin = false; window.wrizoPrefs.set('distractionFree', { on: true }); return window.wrizoPrefs.pref('distractionFree')?.on === true; })()");
  await sleep(300); await enter(); await soft("!!document.querySelector('.wz-world [data-map-look]')"); await sleep(600); const minimal = await said();
  ok('A4 never with reduced motion, never with Minimal', calm.length > 0 && calm.every((x) => x[0] === 'none' || x[0] === 'out') && quiet && minimal.length > 0 && minimal.every((x) => x[0] === 'none' || x[0] === 'out'), J({ calm, quiet, minimal }));

  await boot('nomad', false); await enter(); await settled(); const bare = await said();
  ok('A6 with no land it goes at once and the names come after', words(bare).filter((x) => x !== 'out').join() === 'go,none' && took(bare) >= 700 && took(bare) <= 1300, J({ said: bare, took: took(bare) }));
// PARKED, NOT DELETED (Machina's arrival is drawn: Fable, Dec 23, 10:36 pm). As it stood, verbatim:
  //>await boot('machina', true); await enter(); await settled(); const mach = await said(), mm = await left();
  //>ok('A8 in Machina the mark comes and goes and nothing moves', words(mach).some((x) => x.startsWith('go')) && words(mach).at(-1) === 'none' && mm.moving === 0, J({ said: mach, left: mm }));
  await boot('machina', true);
  // every moving thing is written down as it starts, in the page
  await ev("(() => { window.__moves = []; document.addEventListener('animationstart', (e) => { if (/^machina-/.test(e.animationName)) { const r = e.target.getBoundingClientRect(); window.__moves.push([e.animationName, String(e.target.className).split(' ')[0], document.documentElement.scrollWidth - innerWidth]); } }, true); return null; })()");
  await enter(); await soft("document.querySelector('.wz-world')?.getAttribute('data-arriving') === 'go' && !!document.querySelector('[data-world-card=\"maren\"]')", 5000); const midM = await ev('window.__reach()'); await settled(); const mach = await said(), mm = await left(), moves = await ev('window.__moves');
  // SUCCESSOR (FIX, Jan 1: at the middle width the World's head stands in the map's corner, so no line is drawn across the room (L137; Fable, Jan 1, 11:39)). The old line:
  //> ok('A8 in Machina three sheets are laid, then the line is drawn; nothing waits, nothing is left', words(mach).filter((x) => x !== 'out').join() === 'go,none' && took(mach) >= 700 && took(mach) <= 1300 && mm.moving === 0 && !mm.mark && midM.row && midM.back && ['machina-lay-map', 'machina-draw-line'].every((n) => moves.some((m) => m[0] === n)) && moves.some((m) => /machina-lay-(left|right)/.test(m[0])) && moves.every((m) => m[2] <= 0), J({ said: mach, took: took(mach), moves, going: midM, left: mm }));
  ok('A8 in Machina the sheets are laid and, at this width, no line is drawn; nothing waits, nothing is left', words(mach).filter((x) => x !== 'out').join() === 'go,none' && took(mach) >= 700 && took(mach) <= 1300 && mm.moving === 0 && !mm.mark && midM.row && midM.back && moves.some((m) => m[0] === 'machina-lay-map') && !moves.some((m) => m[0] === 'machina-draw-line') && moves.some((m) => /machina-lay-(left|right)/.test(m[0])) && moves.every((m) => m[2] <= 0), J({ said: mach, took: took(mach), moves, going: midM, left: mm }));
  for (const [n, theme, want, first] of [['A9 in Arbor the board opens to the right, folds down, and is her map', 'plateau', ['arbor-swing', 'arbor-fold', 'arbor-inside'], null], ['A10 in Flux the sheet rises while its land is drawn, and the light goes down it', 'flux', ['flux-rise', 'flux-lit', 'flux-scan'], 'flux-rise']]) {
    // a machine that is busy may take longer than WAIT_MS over the land, and the arrival is rightly let go: then she comes in again, twice at most (Fable's run, Dec 24, 1:06 am). The line says how often
    let on, paper, all, rest, went, waited, tries = 0;
    do {
    tries += 1; await boot(theme, true);
    await ev("(() => { window.__moves = []; document.addEventListener('animationstart', (e) => { if (/^(arbor-(swing|fold|inside|piece)|flux-(rise|scan|lit|name))$/.test(e.animationName)) window.__moves.push([e.animationName, document.querySelector('.wz-world')?.getAttribute('data-arriving') || 'none', document.documentElement.scrollWidth - innerWidth, document.documentElement.scrollHeight - innerHeight]); }, true); return null; })()");
    await enter(); await soft("document.querySelector('.wz-world')?.getAttribute('data-arriving') === 'go' && !!document.querySelector('[data-world-card=\"maren\"]')", 9000); on = await ev('window.__reach()'); paper = await ev("(() => { const w = document.querySelector('.wz-world'); return [w?.getAttribute('data-arriving'), getComputedStyle(document.querySelector('.wz-world .wz-split-board-canvas')).backgroundColor]; })()"); await settled(); all = await said(); rest = await left(); went = await ev('window.__moves'); waited = words(all).includes('go+waited');
    } while (tries < 3 && !words(all).some((x) => x.startsWith('go')));
    const look = await ev("(() => { const e = document.querySelector('.wz-world [data-map-look]'), s = e && getComputedStyle(e); return s ? [e.dataset.mapLook, s.clipPath, s.filter, s.opacity] : null; })()");
    ok(n, words(all).at(-1) === 'none' && took(all) >= 700 && took(all) <= 1300 && want.every((w) => went.some((m) => m[0] === w)) && (!first || !words(all).includes('wait') || went.find((m) => m[0] === first)[1] === 'wait') && went.every((m) => m[2] <= 0 && m[3] <= 0) && on.row && on.back && (!waited || on.name === 1) && !rest.mark && rest.moving === 0 && (theme !== 'plateau' || (paper[0] === 'go' && paper[1] === 'rgba(0, 0, 0, 0)')) && look && look[1] === 'none' && look[2] === 'none' && look[3] === '1', J({ tries, said: all, took: took(all), went, going: on, paper, left: rest, look }));
  }
  // A11 the new map (studio/atlas; Fable, Dec 31): its own land says when it stands, and then the wind uncovers it (Nomad) or the line of light goes down it (Flux). A1 to A10 are asked of today's drawing.
  // It needs a browser that can draw it; where the land takes longer than the room waits (2.5 s, a machine with no graphics chip) the room goes on without an arrival, as it always has
  const gl = await ev("(() => { const g = document.createElement('canvas').getContext('webgl2'); return !!g; })()"), seen = [];
  if (gl) for (const [theme, name] of [['nomad', 'nomad-uncover'], ['flux', 'flux-lit']]) {
    await boot(theme, true, "localStorage.removeItem('wrizo-atlas'); null");
    await ev("(() => { window.__went = null; const go = () => { const w = document.querySelector('.wz-world[data-arriving=\"go\"]'), c = w?.querySelector('[data-atlas][data-stands] > canvas'); if (c && !window.__went) window.__went = [getComputedStyle(c).animationName, /gradient/.test(getComputedStyle(c).maskImage || '')]; }; new MutationObserver(go).observe(document, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-arriving'] }); })(); null");
    await enter(); await soft("window.__said.length > 2 && window.__said.at(-1)[0] === 'none'", 40000); const l = await said(), went = await ev('window.__went'), late = l.length > 2 && l.at(-1)[1] - l.at(-2)[1] >= 2400 && words(l).at(-2) === 'wait';
    // SUCCESSOR (CHAT 1, Dec 31, at L134; the old line, verbatim):
    //> seen.push({ theme, said: l, went, late, right: words(l).filter((x) => x !== 'out').join() === 'wait,go+waited,none' && went?.[0] === name && (theme !== 'nomad' || went[1]) || late });
    seen.push({ theme, said: l, went, late, right: (words(l).filter((x) => x !== 'out').join() === 'wait,go+waited,none' || (words(l).filter((x) => x !== 'out').join() === 'wait,go,none' && (l.find((x) => x[0] === 'go')?.[1] ?? 1e9) - (l.find((x) => x[0] === 'wait')?.[1] ?? 0) <= 270)) /* CHAT 1, Dec 31: a land standing within 250 ms is rightly not marked waited */ && went?.[0] === name && (theme !== 'nomad' || went[1]) || late });
  }
  ok(gl ? 'A11 with the new map the arrival waits for its land to stand, and goes once' : 'A11 (this browser cannot draw the new map: not asked)', !gl || (seen.length === 2 && seen.every((x) => x.right)), J(seen));
});

for (const c of checks) console.log(`${c.pass ? 'ok  ' : 'FAIL'} ${c.name}  ${c.detail}`);
const failed = checks.filter((c) => !c.pass).length + (checks.length === 11 ? 0 : 1);
console.log(failed ? `NOMAD-ARRIVING VERIFY: FAIL (${failed} of ${checks.length})` : `NOMAD-ARRIVING VERIFY: PASS (${checks.length} checks)`);
process.exitCode = failed ? 1 : 0;
