// NOMAD'S PAGE WITHOUT PAPER, BEHIND THE SWITCH (NOMAD; Fable's redraw brief and orders of Dec 25, 5:01 am; nomad/newLand.ts, styles/nomad-land.css, store/caretInView.ts). 2560 by 1250, 1366 by 768.
//   L1  the switch off: Nomad as it was. Its sheet, the old ground and the path are drawn, and nothing of the new
//   L2  the switch on (nothing in the address): in Draft, Free Write and Revise the Page has no fill, no line and no shadow, and two corners at its top (Revise's pages: nomad-land-pages-dec25.mjs)
//   L3  the old ground is not drawn: no horizon bar, ember, ridge or galaxy band; no path by day; no crosshair star and no footprint
//   L3b no star is a door there: the Page's two handles stand, and each opens its menu
//   L4  by night the land stands in front of the Page's foot: a line of her words that has scrolled under the crest is under it, one above is not; it takes no pointer; the count stands on it, and an open menu over it. By day nothing does
//   L5  her cursor is kept above 84 percent of the window's height: when a long Page opens, when Enter puts it there, and when a typed line wraps
//   L6  what she finished is still counted and kept: a goal reached with the switch on is in her record
//   L8  at the head of her Page the first line stands whole; once there are words over the edge the top two lines thin out
//   L7  her words go down behind the crest: by night they run on under it (the frame they stand in ends some 20 px over the window's foot; the crest's lowest place is 78 over it) and nothing thins them there; by day the last two lines thin out, above the count
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
import fs from 'node:fs';
import path from 'node:path';
const { withHarness } = await import('../runtime-verify.mjs');
const { oldSign } = await import('../menu-at.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify, FRAMES = process.env.WS_FRAMES || '';
if (FRAMES) fs.mkdirSync(FRAMES, { recursive: true });
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got).slice(0, 800)}`}`); };
const PARA = 'Nobody argued with Mar, the Counter about a hull. Jory Oake had learned that at nine, and again at nineteen, and he did not say anything now about the twelfth.';
const LONG = Array.from({ length: 26 }, (_, i) => `${i + 1}. ${PARA}`).join('\n\n'), SHORT = 'The water had been in the kitchen before it was in the street.\n\nIt was the first night she did not walk the wall.';
const SEE = `(() => { const p = document.querySelector('.mode-page'), s = getComputedStyle(p), clear = (c) => c === 'transparent' || c.endsWith(', 0)'), draw = (q) => [...document.querySelectorAll(q)].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).display !== 'none'; }).length;
  return { on: document.documentElement.hasAttribute('data-nomad-land'), fill: !clear(s.backgroundColor), images: (s.backgroundImage.match(/linear-gradient/g) || []).length, line: ['Top', 'Right', 'Bottom', 'Left'].some((d) => parseFloat(s['border' + d + 'Width']) > 0 && !clear(s['border' + d + 'Color'])), shadow: s.boxShadow !== 'none',
    old: { bar: draw('.nomad-horizon'), ember: draw('.nomad-ember'), land: draw('svg.nomad-land'), path: draw('.nomad-paths line'), sky: draw('.nomad-sky circle, .nomad-sky path, .nomad-sky ellipse') }, stars: draw('.nomad-door'), handles: draw('.wz-sliver-grip') + draw('.wz-tutor-grip') }; })()`;
try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const start = async (W, H) => { await app.emulateDpr(1, W, H); await app.goto('/'); await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-nomad','1'); localStorage.setItem('wrizo-nomad-doors-named','1'); localStorage.setItem('wrizo-theme','nomad'); null");
      await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 30000 }).catch(() => {});
      await ev(`(() => { const W = window, p = W.wrizoCreateProject('The Salt Road', 'creative'); [['np-s', ${J(SHORT)}], ['np-l', ${J(LONG)}]].forEach(([id, text], i) => W.wrizoCreateJournalPage({ id, text, createdAt: '2026-04-0' + (i + 1) + 'T00:00:00.000Z', source: 'page', origin: 'project', projectId: p.id })); W.wrizoFlushNow(); return true; })()`); };
    const go = async (id, mode, land, room = 'dark') => { await ev(`localStorage.setItem('wrizo-mode-page-${id}', '${mode}'); history.replaceState(null, '', '/?reorg=1${land ? '' : '&land=0'}#/page/${id}'); null`); await app.reload(); await app.waitFor("!document.querySelector('.wz-splash') && !!document.querySelector('.mode-page')", { label: id, timeout: 25000 }).catch(() => {}); await sleep(2300); await ev(`document.documentElement.setAttribute('data-room', '${room === 'dark' ? 'dark' : 'light'}'); null`); await app.waitFor(`!${land} || !document.querySelector('.nomad-land-back') || document.documentElement.getAttribute('data-nomad-laid') === '${room === 'dark' ? 'night' : 'day'}'`, { label: 'the land', timeout: 20000 }).catch(() => {}); await sleep(900); };
    const shot = async (n) => { if (FRAMES) fs.writeFileSync(path.join(FRAMES, `${n}.png`), Buffer.from(await app.screenshot(), 'base64')); };
    const caret = () => ev("(() => { const s = getSelection(); if (!s.rangeCount) return null; const q = s.getRangeAt(0).getClientRects(); let b = 0; for (const r of q) b = Math.max(b, r.bottom); if (!b) { const n = s.anchorNode, e = (n.nodeType === 1 ? n : n.parentElement).closest('.wz-row'); if (e) b = e.getBoundingClientRect().bottom; } return b ? Math.round(b / innerHeight * 1000) / 10 : null; })()");
    for (const [W, H] of [[2560, 1250], [1366, 768]]) {
      const tag = `[${W}]`;
      try {
        await start(W, H);
        await go('np-s', 'drafting', false, 'light'); const off = await ev(SEE);
        ok(`${tag} L1 the switch off: the sheet, the old ground and the path stand, nothing of the new`, !off.on && off.fill && off.old.bar === 1 && off.old.land === 1 && off.old.path > 0, off);
        const seen = {};
        for (const [mode, id] of [['drafting', 'np-s'], ['journal', 'np-s'], ['revise', 'np-s']]) { await go(id, mode, true, 'dark'); seen[mode] = await ev(SEE); if (mode !== 'revise') await shot(`${W}-${mode}-night`); if (mode === 'journal') { await sleep(2000); await shot(`${W}-journal-night-later`); } }
        const bare = (v) => v.on && !v.fill && !v.line && !v.shadow && v.images === 4;
        ok(`${tag} L2 no fill, no line, no shadow and two corners in Draft, Free Write and Revise`, bare(seen.drafting) && bare(seen.journal) && bare(seen.revise), seen);
        await go('np-s', 'drafting', true, 'light'); const day = await ev(SEE); await shot(`${W}-drafting-day`);
        const gone = (v) => Object.values(v.old).every((n) => n === 0);
        ok(`${tag} L3 the old ground, the path, the crosshair stars and the footprints are not drawn`, gone(seen.drafting) && gone(day), [seen.drafting.old, day.old]);
        // PARKED, NOT DELETED (Nick, Dec 26, 6:02 pm: one floating sign in place of the two handles; nomad-one-sign-dec26.mjs reads it whole). They stood as
        //> const opens = []; for (const [g, p] of [['.wz-sliver-grip', '.wz-sliver-panel'], ['.wz-tutor-grip', '.wz-tutor-panel']]) { const at = await ev(`(() => { const r = document.querySelector('${g}').getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()`); await app.mouseMove(at.x, at.y); await sleep(60); await app.mouseDown(at.x, at.y); await app.mouseUp(at.x, at.y); await sleep(1100); opens.push(await ev(`document.querySelector('${p}').getAttribute('data-open') === 'true'`)); if (g === '.wz-tutor-grip') await shot(`${W}-menu-day`); await app.key('Escape'); await sleep(600); }
        //> ok(`${tag} L3b no star is a door: the two handles stand and open the menus`, off.stars > 0 && seen.drafting.stars === 0 && day.stars === 0 && seen.drafting.handles === 2 && day.handles === 2 && opens.every(Boolean), { stars: [off.stars, seen.drafting.stars, day.stars], handles: [seen.drafting.handles, day.handles], opens });
        const opens = []; for (const [g, p] of [['.wz-sliver-grip', '.wz-sliver-panel'], ['.wz-tutor-grip', '.wz-tutor-panel']]) { await oldSign(app, g); opens.push(await ev(`document.querySelector('${p}').getAttribute('data-open') === 'true'`)); }
        const one = await ev("document.querySelectorAll('[data-nomad-one-sign]').length");
        ok(`${tag} L3b [successor] no star is a door and no handle stands: the one floating sign opens both menus`, off.stars > 0 && seen.drafting.stars === 0 && day.stars === 0 && seen.drafting.handles === 0 && day.handles === 0 && one === 1 && opens.every(Boolean), { stars: [off.stars, seen.drafting.stars, day.stars], handles: [seen.drafting.handles, day.handles], one, opens });

        await go('np-l', 'drafting', true, 'dark');
        const crest = await ev(`(() => { const st = document.querySelector('.desk-frame-stage--prose'), a = getComputedStyle(st, '::after'), sc = document.querySelector('.mode-scroll'); sc.scrollTop = 200; const r = sc.getBoundingClientRect(), x = Math.round(r.left + r.width / 2), at = (y) => document.elementsFromPoint(x, y).some((e) => sc.contains(e)); const c = document.querySelector('.desk-frame-rhizome-anchor'); return { drawn: a.content !== 'none' && /night-\\d+\\.webp/.test(a.backgroundImage), z: Number(a.zIndex), pointer: a.pointerEvents, foot: Math.round(r.bottom), H: innerHeight, words: [at(Math.round(innerHeight * 0.5)), at(innerHeight - 34)], count: Number(getComputedStyle(c).zIndex), menu: Number(getComputedStyle(document.querySelector('.desk-frame-sliver-anchor')).zIndex) }; })()`); await sleep(400); await shot(`${W}-long-night`);
        await ev("document.documentElement.setAttribute('data-room', 'light'); null"); await sleep(900); const byDay = await ev("getComputedStyle(document.querySelector('.desk-frame-stage--prose'), '::after').content"); await ev("document.documentElement.setAttribute('data-room', 'dark'); null"); await sleep(900);
        ok(`${tag} L4 by night the land stands before the Page's foot, takes no pointer, under the count and the menus; by day it does not`, crest.drawn && crest.pointer === 'none' && crest.foot > crest.H * 0.9 && crest.words.every(Boolean) && crest.count > crest.z && crest.menu > crest.z && byDay === 'none', { crest, byDay });

        const FOOT = "(() => { const sc = document.querySelector('.mode-scroll'), r = sc.getBoundingClientRect(), k = r.width / sc.offsetWidth, m = getComputedStyle(sc).maskImage, c = document.querySelector('.desk-frame-rhizome-anchor .desk-frame-instrument')?.getBoundingClientRect(); sc.scrollTop = 200; const at = document.elementsFromPoint(Math.round(r.left + r.width * 0.4), innerHeight - 34), ends = [...m.matchAll(/calc\\(100% - ([\\d.]+)px\\)/g)].map((q) => parseFloat(q[1]) * k); return { H: innerHeight, foot: Math.round(r.bottom), low: at.some((e) => sc.contains(e)), thins: ends.length, clear: ends.length ? Math.round(Math.min(...ends)) : 0, count: c ? Math.round(innerHeight - c.top) : null, wide: document.documentElement.scrollHeight <= innerHeight + 1 }; })()";
        await go('np-l', 'drafting', true, 'dark'); const nightFoot = await ev(FOOT); await shot(`${W}-foot-night`); await go('np-l', 'drafting', true, 'light'); const dayFoot = await ev(FOOT); await shot(`${W}-foot-day`);
        // SUPERSEDED (NOMAD, Dec 30; Nick, 6:49 am: the night's horizon lower, "more space for the page text"; nomad/dunes.ts NIGHT_LOW, store/caretInView.ts), verbatim:
        //> ok(`${tag} L7 her words run to the window's foot: behind the crest by night, thinned out above the count by day`, Math.abs(nightFoot.foot - nightFoot.H) <= 2 && nightFoot.low && nightFoot.thins === 0 && nightFoot.count > 14 && nightFoot.count <= 52 && Math.abs(dayFoot.foot - dayFoot.H) <= 2 && dayFoot.thins === 2 && dayFoot.clear >= dayFoot.count && nightFoot.wide && dayFoot.wide, { nightFoot, dayFoot });
        ok(`${tag} L7 her words run to the window's foot: thinned out above the count, by night too since the land stands lower`, Math.abs(nightFoot.foot - nightFoot.H) <= 2 && nightFoot.low && nightFoot.thins === 2 && nightFoot.clear >= nightFoot.count && nightFoot.count > 14 && nightFoot.count <= 52 && Math.abs(dayFoot.foot - dayFoot.H) <= 2 && dayFoot.thins === 2 && dayFoot.clear >= dayFoot.count && nightFoot.wide && dayFoot.wide, { nightFoot, dayFoot });

        const THIN = (y) => `(async () => { const sc = document.querySelector('.mode-scroll'); sc.scrollTop = ${y}; await new Promise((r) => setTimeout(r, 300)); return parseFloat(getComputedStyle(sc).getPropertyValue('--nomad-thin')); })()`;
        const thin = [await ev(THIN(0)), await ev(THIN(240)), await ev(THIN(0))]; await shot(`${W}-head-day`);
        ok(`${tag} L8 the first line stands whole at the head of her Page, and thins out only once she has scrolled`, thin[0] === 0 && Math.abs(thin[1] - 34) < 0.6 && thin[2] === 0, thin);

        await go('np-l', 'drafting', true, 'dark'); const opened = await caret();
        await ev("(() => { const e = document.querySelector('.forward-only-editor'); e.focus({ preventScroll: true }); return true; })()"); await sleep(200);
        for (let i = 0; i < 3; i += 1) { await app.key('Enter'); await sleep(120); } await sleep(500); const entered = await caret();
        for (const ch of 'and the boats were in, all but the one, and nobody would look at her until she had finished, and then the lamp turned and turned again over the water and the wall') { await app.cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: ch, text: ch }); await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: ch }); await sleep(12); } await sleep(700); const typed = await caret(); await shot(`${W}-cursor`);
        // SUPERSEDED (NOMAD, Dec 30; Nick, 6:49 am: the night's horizon lower, "more space for the page text"; nomad/dunes.ts NIGHT_LOW, store/caretInView.ts), verbatim:
        //> ok(`${tag} L5 her cursor stays above 84 percent: opened, after Enter, and after a typed line wraps`, [opened, entered, typed].every((v) => typeof v === 'number' && v <= 84.2 && v > 20), { opened, entered, typed });
        ok(`${tag} L5 her cursor stays above the count, by night down to 92 percent: opened, after Enter, and after a typed line wraps`, [opened, entered, typed].every((v) => typeof v === 'number' && v <= 92.2 && v > 20), { opened, entered, typed });
      } catch (e) { ok(`${tag} ran to its end`, false, String(e).slice(0, 300)); }
    }
    // a goal of twenty words, reached with the switch on
    await start(2560, 1250); await ev("(() => { try { window.wrizoSetWritingGoal?.({ type: 'words', target: 20 }); } catch {} return true; })()"); await go('np-s', 'drafting', true, 'dark');
    await ev("(() => { const e = document.querySelector('.forward-only-editor'); e.focus(); const s = getSelection(); s.selectAllChildren(e); s.collapseToEnd(); return true; })()"); await app.cdp('Input.insertText', { text: ' ' + Array.from({ length: 470 }, (_, i) => (i % 9 ? 'salt' : 'harbor')).join(' ') }); await sleep(6500);
    const kept = await ev("(() => { window.wrizoFlushNow?.(); const e = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === 'np-s'); return e?.pageSettings?.nomadSky ?? null; })()");
    ok('L6 a finished figure is still counted and kept with the switch on', !!kept && J(kept).includes('np-s'), kept);
  });
} catch (e) { ok('the run ended', false, String(e).slice(0, 300)); }
console.log(`NOMAD-NO-PAPER-DEC25 VERIFY: ${fails ? 'FAIL' : 'PASS'} - ${count - fails} of ${count}`);
process.exitCode = fails ? 1 : 0;
