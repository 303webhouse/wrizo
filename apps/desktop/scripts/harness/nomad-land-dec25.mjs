// NOMAD'S LAND, SKY, STARS AND WALK, BEHIND THE SWITCH (Fable's patch and order of Dec 25, 5:30 am; nomad/dunes.ts, nomad/duneRoom.ts, styles/nomad-dunes.css; NOMAD's checks). The hour is set by the check. 2560 by 1250, 1366 by 768.
//   (G1 reads the land with the light that lies on it under her words: on a laptop since Dec 27, her Page being wider there; styles/nomad-land-rooms.css)
//   G1  the land is laid in its room, at every hour read, and her words stand 7 to 1 or better on it, from the Page's top to 84 percent of the window (one pixel in a thousand may be a star or a grain)
//   G2  what her words bring: stars by night and marks by day, the more the farther she is into her goal (Dec 26; until then: stars = 1,000 x (1 - e^(-words / 100,000)), marks by the walk's own law)
//   G2b opened straight onto a Page she has written, the stars or the marks come by themselves, within eight seconds
//   G2c she has turned them off (Themes): none come, on a Page she has written
//   G3  nothing is painted while she types; at her pause the new stars come, and only then
//   G4  the switch off: no canvas, no picture asked for, no mark on the page's root, no length for the Page to run to
//   G5  the pictures do not come: the ground's own colors stand, her words thin out at the foot, and she can write
//   G7  a room picked while she is still writing: her ink changes at once, and the old picture is not seen under it; the new one is painted when she stops
//   G6  another look: the switch changes nothing there
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1', WS_FLOURISH: '1' });   // WS_FLOURISH: her own choice of stars decides, not the old checks' pin (store/flourish.ts)
import fs from 'node:fs';
import path from 'node:path';
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify, FRAMES = process.env.WS_FRAMES || '';
if (FRAMES) fs.mkdirSync(FRAMES, { recursive: true });
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got).slice(0, 900)}`}`); };
const say = (n) => Array.from({ length: n }, (_, i) => (i % 9 ? 'salt' : 'harbor') + (i % 60 === 59 ? '.\n\n' : '')).join(' ').replace(/\n\n /g, '\n\n').trim();
// PARKED, NOT DELETED (Nick, Dec 26, 6:02 pm: another sky and another walk; the old line verbatim): const MANY = 12000, FEW = 40;
const MANY = 12100, FEW = 40;   // forty-eight goals and a hundred words of the next
// the page's clock: today, at the minute the check names
const CLOCK = `(() => { const at = Number(localStorage.getItem('zz-minute') ?? NaN); if (!Number.isFinite(at)) return; const R = Date, n = new R(), off = new R(n.getFullYear(), n.getMonth(), n.getDate(), Math.floor(at / 60), at % 60).getTime() - n.getTime(); window.Date = class extends R { constructor(...a) { if (a.length) super(...a); else super(R.now() + off); } static now() { return R.now() + off; } }; })()`;
// every pen stroke on any canvas, counted from the first
const PENS = `(() => { window.__pens = 0; for (const k of ['drawImage', 'putImageData', 'fillRect', 'getImageData']) { const was = CanvasRenderingContext2D.prototype[k]; CanvasRenderingContext2D.prototype[k] = function (...a) { window.__pens += 1; return was.apply(this, a); }; } })()`;
const READ = `(() => { const c = document.querySelector('.nomad-land-back'), pg = document.querySelector('.mode-page'), ed = document.querySelector('.forward-only-editor'); if (!c || !pg || !ed) return null; const p = pg.getBoundingClientRect(), e = ed.getBoundingClientRect(), k = c.width / innerWidth;
  const lin = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }, L = (r, g, b) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b), ink = getComputedStyle(ed).color.match(/[\\d.]+/g).slice(0, 3).map(Number), li = L(...ink);
  // the light under her words, as painted: its stops across the Page's scroller (none: nothing is added)
  const ms = document.querySelector('.mode-page .mode-scroll'), mb = ms?.getBoundingClientRect(), stops = ms ? [...getComputedStyle(ms).backgroundImage.matchAll(/rgba?\\(([^)]+)\\)\\s*([\\d.]+)?%?/g)].map((m) => ({ c: m[1].split(/[,\\s\\/]+/).map(Number), at: m[2] === undefined ? null : Number(m[2]) / 100 })) : []; if (stops.length) { stops[0].at ??= 0; stops[stops.length - 1].at ??= 1; }
  const lit = (px) => { if (stops.length < 2 || !mb) return [0, 0, 0, 0]; const t = (px / k - mb.left) / mb.width; for (let n = 1; n < stops.length; n += 1) { const p = stops[n - 1], q = stops[n]; if (t >= p.at && t <= q.at) { const u = (t - p.at) / (q.at - p.at || 1), a = (p.c[3] ?? 1) + ((q.c[3] ?? 1) - (p.c[3] ?? 1)) * u; return [q.c[0], q.c[1], q.c[2], a]; } } return [0, 0, 0, 0]; };
  const x = Math.round(e.left * k), w = Math.round(e.width * k), y = Math.round((p.top + 40) * k), h = Math.round(innerHeight * 0.84 * k) - y, d = c.getContext('2d', { willReadFrequently: true }).getImageData(x, y, w, h).data, out = [], row = [];
  for (let j = 0; j < h; j += 2) for (let i = 0; i < w; i += 2) { const o = (j * w + i) * 4, g = (row[i] ??= lit(x + i)), mix = (n) => d[o + n] + (g[n] - d[o + n]) * g[3], lb = L(mix(0), mix(1), mix(2)); out.push((Math.max(li, lb) + 0.05) / (Math.min(li, lb) + 0.05)); }
  out.sort((a, b) => a - b); return { worst: Math.round(out[Math.floor(out.length / 1000)] * 100) / 100, middle: Math.round(out[out.length >> 1] * 100) / 100, ink, hers: Number(c.dataset.hers), out: Number(document.querySelector('.nomad-heaven')?.dataset.out ?? 0), marks: Number(document.querySelector('.nomad-prints')?.dataset.marks ?? 0), told: c.dataset.told ?? null, errs: window.__errs, laid: document.documentElement.getAttribute('data-nomad-laid') }; })()`;
const starsLaw = (w) => Math.floor(1000 * (1 - Math.exp(-w / 100000)));
try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    await app.cdp('Page.addScriptToEvaluateOnNewDocument', { source: `${CLOCK};${PENS};window.__errs = []; addEventListener('error', (e) => window.__errs.push(String(e.message).slice(0, 160))); addEventListener('unhandledrejection', (e) => window.__errs.push(String(e.reason).slice(0, 160)));` });
    const start = async (W, H, theme = 'nomad') => { await app.emulateDpr(1, W, H); await app.goto('/'); await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-nomad','1'); localStorage.setItem('wrizo-nomad-doors-named','1'); localStorage.setItem('wrizo-theme','${theme}'); null`);
      await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 30000 }).catch(() => {});
      await ev(`(() => { const W = window; [['nl-few', ${J(say(FEW))}], ['nl-many', ${J(say(MANY))}]].forEach(([id, text], i) => W.wrizoCreateJournalPage({ id, text, createdAt: '2026-04-0' + (i + 1) + 'T00:00:00.000Z', source: 'page', origin: 'loose', shelved: true })); W.wrizoFlushNow(); return true; })()`); };
    const go = async (id, { land = true, room = 'dark', minute = 1260, wait = true } = {}) => { await ev(`localStorage.setItem('zz-minute', '${minute}'); localStorage.setItem('wrizo-mode-page-${id}', 'drafting'); history.replaceState(null, '', '/?reorg=1${land ? '' : '&land=0'}#/page/${id}'); null`); await app.reload(); await app.waitFor("!document.querySelector('.wz-splash') && !!document.querySelector('.forward-only-editor')", { label: id, timeout: 25000 }).catch(() => {}); await sleep(1800); await ev(`document.documentElement.setAttribute('data-room', '${room}'); null`); if (land && wait && await ev("!!document.querySelector('.nomad-land-back')")) await app.waitFor(`document.documentElement.getAttribute('data-nomad-laid') === '${room === 'dark' ? 'night' : 'day'}'`, { label: 'the land', timeout: 30000 }).catch(() => {}); await sleep(1800); };
    const shot = async (n) => { if (FRAMES) fs.writeFileSync(path.join(FRAMES, `${n}.png`), Buffer.from(await app.screenshot(), 'base64')); };

    for (const [W, H] of [[2560, 1250], [1366, 768]]) {
      const tag = `[${W}]`;
      try {
        await start(W, H); const hours = [];
        for (const [room, minute] of [['dark', 1140], ['dark', 1260], ['dark', 1439], ['dark', 150], ['dark', 260], ['dark', 325], ['dark', 720], ['light', 330], ['light', 400], ['light', 720], ['light', 1050], ['light', 1135]]) {
          await go('nl-few', { room, minute }); const r = await ev(READ); hours.push([room, minute, r?.laid, r?.worst, r?.middle]); await shot(`${W}-${room}-${String(minute).padStart(4, '0')}`);
        }
        console.log(`READ ${tag} hours ${J(hours)}`);
        ok(`${tag} G1 her words stand 7 to 1 or better at every hour, in both rooms`, hours.length === 12 && hours.every(([room, , laid, worst]) => laid === (room === 'dark' ? 'night' : 'day') && worst >= 7), hours);

        // PARKED, NOT DELETED (Nick, Dec 26, 6:02 pm: another sky and another walk; the old line verbatim)
        //> const comes = async (enough) => { const t = Date.now(); let r = null; while (Date.now() - t < 8000) { r = await ev(READ); if (r && enough(r.hers)) break; await sleep(250); } return { hers: r?.hers, ms: Date.now() - t, told: r?.told, errs: r?.errs, laid: r?.laid }; };
        const comes = async (enough) => { const t = Date.now(); let r = null; while (Date.now() - t < 8000) { r = await ev(READ); if (r && enough(r)) break; await sleep(250); } return { out: r?.out, marks: r?.marks, ms: Date.now() - t, errs: r?.errs, laid: r?.laid }; };
        //> await go('nl-many', { room: 'dark' }); const nightMany = await comes((n) => n >= starsLaw(MANY)); await shot(`${W}-many-night`); await go('nl-few', { room: 'dark' }); await sleep(1500); const nightFew = await ev(READ);
        await go('nl-many', { room: 'dark' }); const nightMany = await comes((r) => r.out > 12); await shot(`${W}-many-night`); await go('nl-few', { room: 'dark' }); await sleep(1500); const nightFew = await ev(READ);
        //> await go('nl-many', { room: 'light', minute: 720 }); const dayMany = await comes((n) => n > 20); await shot(`${W}-many-day`); await go('nl-few', { room: 'light', minute: 720 }); await sleep(1500); const dayFew = await ev(READ);
        await go('nl-many', { room: 'light', minute: 720 }); const dayMany = await comes((r) => r.marks > 60); await shot(`${W}-many-day`); await go('nl-few', { room: 'light', minute: 720 }); await sleep(1500); const dayFew = await ev(READ);
        console.log(`READ ${tag} hers ${J({ nightMany, dayMany })}`);
        //> ok(`${tag} G2, G2b her words bring out stars by night and marks by day, by the law, on a Page opened straight onto`, nightMany.hers === starsLaw(MANY) && nightFew.hers === starsLaw(FEW) && dayMany.hers > 20 && dayFew.hers < 3, { night: [nightMany, starsLaw(MANY), nightFew.hers], day: [dayMany, dayFew.hers] });
        // SUCCESSOR (Fable, Dec 31): a goal in lines counts the lines she sees (L132), and these words end elsewhere in it; and a constellation is five to nine stars (Nick, Dec 30, 10:48 pm), so a small sky holds fewer. As it stood, verbatim:
        //> ok(`${tag} G2, G2b her words bring out stars by night and marks by day on a Page opened straight onto, and fewer words fewer`, nightMany.out > 12 && nightFew.out > 0 && nightFew.out < nightMany.out && dayMany.marks > 60 && dayFew.marks > 0 && dayFew.marks < dayMany.marks && nightMany.errs.length === 0, { night: [nightMany, nightFew.out], day: [dayMany, dayFew.marks] });
        ok(`${tag} G2, G2b [successor] her words bring out stars by night and marks by day on a Page opened straight onto, and fewer words fewer`, nightMany.out > 3 && nightFew.out > 0 && nightFew.out < nightMany.out && dayMany.marks > 40 && dayFew.marks > 0 && dayFew.marks < dayMany.marks && nightMany.errs.length === 0, { night: [nightMany, nightFew.out], day: [dayMany, dayFew.marks] });

        await ev("localStorage.setItem('wrizo-reorg-prefs', JSON.stringify({ ...JSON.parse(localStorage.getItem('wrizo-reorg-prefs') || '{}'), flourishOff: { nomad: true, at: '2026-04-01T00:00:00.000Z' } })); null"); await go('nl-many', { room: 'dark' }); await sleep(2500); const none = await ev(READ);
        await ev("(() => { const p = JSON.parse(localStorage.getItem('wrizo-reorg-prefs') || '{}'); delete p.flourishOff; localStorage.setItem('wrizo-reorg-prefs', JSON.stringify(p)); return true; })()");
        //> ok(`${tag} G2c turned off, no star of hers comes`, none.hers === 0 && /not shown/.test(none.told || ''), { hers: none.hers, told: none.told });
        ok(`${tag} G2c turned off, no star of hers comes`, none.hers === 0 && none.out === 0, { hers: none.hers, out: none.out });

        await go('nl-few', { room: 'dark' });
        await ev("(() => { const e = document.querySelector('.forward-only-editor'); e.focus(); const s = getSelection(); s.selectAllChildren(e); s.collapseToEnd(); return true; })()"); await app.cdp('Input.insertText', { text: ' ' + say(900) }); await sleep(120);
        const before = await ev('window.__pens'), held = [];
        //> for (let i = 0; i < 90; i += 1) { const ch = 'the lamp turned '[i % 16]; await app.cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: ch, text: ch }); await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: ch }); await sleep(35); if (i % 30 === 29) held.push(await ev("[window.__pens, Number(document.querySelector('.nomad-land-back').dataset.hers)]")); }
        for (let i = 0; i < 90; i += 1) { const ch = 'the lamp turned '[i % 16]; await app.cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: ch, text: ch }); await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: ch }); await sleep(35); if (i % 30 === 29) held.push(await ev("[window.__pens, Number(document.querySelector('.nomad-heaven').dataset.out)]")); }
        //> await sleep(9000); const after = await ev("[window.__pens, Number(document.querySelector('.nomad-land-back').dataset.hers)]");
        await sleep(3000); await app.waitFor(`Number(document.querySelector('.nomad-heaven')?.dataset.out ?? 0) > ${nightFew.out} && !document.querySelector('.nomad-lines')`, { label: 'the new stars', timeout: 25000 }).catch(() => {}); const few = nightFew.out, after = await ev("[window.__pens, Number(document.querySelector('.nomad-heaven').dataset.out)]");
        //> ok(`${tag} G3 nothing is painted while she types; the new stars come at her pause`, held.length === 3 && held.every((v) => v[0] === before && v[1] === starsLaw(FEW)) && after[0] > before && after[1] >= starsLaw(FEW + 900), { before, held, after, told: await ev("[document.querySelector('.nomad-land-back').dataset.told, window.__errs, document.documentElement.getAttribute('data-wz-writing'), location.hash]") });
        ok(`${tag} G3 nothing is painted while she types; the new stars come at her pause`, held.length === 3 && held.every((v) => v[0] === before && v[1] === few) && after[0] > before && after[1] > few, { before, held, after, few });

        await go('nl-few', { room: 'dark' }); await ev("(() => { const e = document.querySelector('.forward-only-editor'); e.focus(); const s = getSelection(); s.selectAllChildren(e); s.collapseToEnd(); return true; })()"); await app.cdp('Input.insertText', { text: ' and' });
        for (const ch of ' on it went') { await app.cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: ch, text: ch }); await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: ch }); await sleep(30); }
        await ev("document.documentElement.setAttribute('data-room', 'light'); null"); await sleep(300); const amid = await ev("({ writing: document.documentElement.getAttribute('data-wz-writing') === 'true', laid: document.documentElement.getAttribute('data-nomad-laid'), seen: getComputedStyle(document.querySelector('.nomad-land-back')).visibility !== 'hidden' })");
        await app.mouseMove(300, 300); await app.mouseMove(340, 330); await app.waitFor("document.documentElement.getAttribute('data-nomad-laid') === 'day'", { label: 'the day', timeout: 20000 }).catch(() => {}); await sleep(400); const then = await ev("({ laid: document.documentElement.getAttribute('data-nomad-laid'), seen: getComputedStyle(document.querySelector('.nomad-land-back')).visibility !== 'hidden' })");
        ok(`${tag} G7 a room picked mid-sentence never leaves her new ink on the old picture`, (amid.laid === 'day' || !amid.seen) && then.laid === 'day' && then.seen, { amid, then });

        const OFF = "({ canvas: document.querySelectorAll('.nomad-land-back').length, asked: performance.getEntriesByType('resource').filter((r) => r.name.includes('/nomad/land/')).length, root: ['data-nomad-land', 'data-nomad-laid'].filter((a) => document.documentElement.hasAttribute(a)), run: document.querySelector('.desk-frame-stage--prose')?.style.getPropertyValue('--wz-page-run') ?? null, paper: !/, 0\\)$|transparent/.test(getComputedStyle(document.querySelector('.mode-page')).backgroundColor), theme: document.documentElement.getAttribute('data-theme') })";
        await go('nl-few', { land: false, room: 'dark' }); const off = await ev(OFF); await shot(`${W}-off-night`); await go('nl-few', { land: false, room: 'light', minute: 720 }); const offDay = await ev(OFF); await shot(`${W}-off-day`);
        ok(`${tag} G4 the switch off: nothing of the land is there, and nothing is asked for`, [off, offDay].every((o) => o.theme === 'nomad' && o.canvas === 0 && o.asked === 0 && o.root.length === 0 && !o.run && o.paper), { off, offDay });

        await app.cdp('Network.enable'); await app.cdp('Network.setCacheDisabled', { cacheDisabled: true }); await app.cdp('Network.setBlockedURLs', { urls: ['*/brand/nomad/land/*'] });
        await go('nl-few', { room: 'dark', wait: false }); await sleep(2500);
        const bare = await ev("(() => { const g = document.getElementById('nomad-room'), sc = document.querySelector('.mode-scroll'), n = document.querySelector('.forward-only-editor').textContent.length; return { laid: document.documentElement.getAttribute('data-nomad-laid'), ground: getComputedStyle(g).backgroundImage.includes('gradient'), thins: getComputedStyle(sc).maskImage.includes('calc(100%'), n }; })()"); await shot(`${W}-no-pictures`);
        await ev("(() => { const e = document.querySelector('.forward-only-editor'); e.focus(); const s = getSelection(); s.selectAllChildren(e); s.collapseToEnd(); return true; })()"); await app.cdp('Input.insertText', { text: ' and on' }); await sleep(500); const wrote = await ev("document.querySelector('.forward-only-editor').textContent.length");
        await app.cdp('Network.setBlockedURLs', { urls: [] }); await app.cdp('Network.setCacheDisabled', { cacheDisabled: false });
        ok(`${tag} G5 with no pictures the ground's own colors stand and she can write`, bare.laid === null && bare.ground && bare.thins && wrote === bare.n + 7, { bare, wrote });

        await start(W, H, 'machina'); await go('nl-few', { room: 'dark', wait: false }); const other = await ev(OFF);
        const seen = await ev("(() => { const c = document.querySelector('.nomad-land-back'); return !!c && c.getClientRects().length > 0 && getComputedStyle(c).visibility !== 'hidden' && !!document.getElementById('nomad-room') && getComputedStyle(document.getElementById('nomad-room')).display !== 'none'; })()");
        ok(`${tag} G6 in Machina the switch changes nothing`, other.theme === 'machina' && other.paper && !seen, { other, seen });
      } catch (e) { ok(`${tag} ran to its end`, false, String(e).slice(0, 300)); }
    }
  });
} catch (e) { ok('the run ended', false, String(e).slice(0, 300)); }
console.log(`NOMAD-LAND-DEC25 VERIFY: ${fails ? 'FAIL' : 'PASS'} - ${count - fails} of ${count}`);
process.exitCode = fails ? 1 : 0;
