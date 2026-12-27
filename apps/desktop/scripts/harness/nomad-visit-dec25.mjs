// NOMAD IN ONE VISIT, WITH NO RELOAD (Fable, Dec 25, 11:45 am: "our checks load the page fresh for each place. A writer does not"). Its land, its stars and its walk are painted after the page is there, the goal is drawn at a pause, and the whole
// look is loaded only when it is chosen: each must stand the second time as it stood the first. 1366 and 2560.
//   V1  by night, twice round (a Page, a Board, her Notes, the Shelf, the Page again ...): at each place the land is laid, it is painted, and every word reads against the pixels behind it (4.5; a star is behind none)
//   V2  the same by day, after the room changed under her
//   V3  another look and back, twice: nothing of Nomad stays in the other look, the window does not grow by it, and all of it is there again
//   V4  her goal reached twice in one sitting: it lights both times, once each, and is gone after
//   V6  a goal reached in another look, after Nomad was here, draws nothing of Nomad's and the window does not grow
//   V5  the one floating sign is there each time she comes, on a Page and on a Board, and no corner handle or strip (Nick, Dec 26, 6:02 pm; it was her two menus' tabs and a Board's squares)
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1', WS_FLOURISH: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const { rooms } = await import('../frames/nomad-land-frames.mjs');
const { readWords, under } = await import('../word-meter.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify;
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got).slice(0, 1400)}`}`); };
const PLACES = [['a Page', '#/page/zp'], ['a Board', '#/page/zb'], ['her Notes', '#/page/nn-notes'], ['the Shelf', '#/shelf-board']];
const SEE = `(() => { const d = document.documentElement, c = document.querySelector('.nomad-land-back'); let painted = 0; if (c && c.width > 10) { const g = c.getContext('2d'); for (let i = 1; i < 12; i += 1) for (let k = 1; k < 8; k += 1) if (g.getImageData(Math.floor(c.width * i / 12), Math.floor(c.height * k / 8), 1, 1).data[3] > 200) painted += 1; }
  const vis = (q) => [...document.querySelectorAll(q)].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 2 && r.height > 2 && getComputedStyle(e).visibility !== 'hidden'; }).length;
  return { theme: d.getAttribute('data-theme'), land: d.hasAttribute('data-nomad-land'), laid: d.getAttribute('data-nomad-laid'), painted, canvases: document.querySelectorAll('.nomad-land-back').length, shown: c ? getComputedStyle(c).display !== 'none' && getComputedStyle(c.parentElement).display !== 'none' : false, longer: Math.max(document.documentElement.scrollHeight, document.body.scrollHeight) - innerHeight, wider: Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) - innerWidth, grips: vis('.wz-sliver-grip, .wz-tutor-grip'), squares: vis('[data-board-edge]'), one: vis('[data-nomad-one-sign]'), hash: location.hash }; })()`;
try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    for (const [W, H] of [[1366, 768], [2560, 1250]]) {
      const tag = `[${W}]`;
      try {
        await app.emulateDpr(1, W, H); await rooms(app); await ev("localStorage.setItem('wrizo-mode-page-zp', 'drafting'); localStorage.setItem('wrizo-writing-goal-lines', JSON.stringify({ n: 40, unit: 'words' })); null");
        await ev(`(() => { const W = window; W.wrizoCreateJournalPage({ id: 'zg', text: 'It was the first night.', createdAt: '2026-04-08T00:00:00.000Z', source: 'page', origin: 'loose' }); localStorage.setItem('wrizo-mode-page-zg', 'drafting'); W.wrizoFlushNow(); return true; })()`);
        // the one load of the visit
        await ev("history.replaceState(null, '', '/?reorg=1#/page/zp'); null"); await app.reload(); await app.waitFor("!document.querySelector('.wz-splash') && !!document.querySelector('.forward-only-editor')", { label: 'the page', timeout: 25000 }).catch(() => {}); await sleep(1500);
        const born = await ev('(() => { window.__visit = Math.random(); return window.__visit; })()');
        const room = async (r) => { await ev(`document.documentElement.setAttribute('data-room', '${r}'); null`); await app.waitFor(`document.documentElement.getAttribute('data-nomad-laid') === '${r === 'dark' ? 'night' : 'day'}'`, { label: 'the land', timeout: 20000 }).catch(() => {}); await sleep(900); };
        const to = async (hash) => { await ev(`location.hash = ${J(hash.slice(1))}; null`); await sleep(1200); await ev("(() => { const b = document.querySelector('[data-notes-reach=\"all\"]'); if (b && b.getAttribute('aria-pressed') !== 'true') b.click(); return true; })()"); await app.mouseMove(Math.round(W / 2), 6); await sleep(2600); };
        const round = async (want) => { const got = []; for (const turn of [1, 2]) for (const [name, hash] of PLACES) { await to(hash); const s = await ev(SEE), w = await readWords(app), low = Array.isArray(w) ? under(w).slice(0, 4).map((q) => [q.word, q.cls, q.y, q.most]) : ['unread', w]; got.push({ turn, name, s, words: Array.isArray(w) ? w.length : 0, low }); }
          return { got, bad: got.filter((g) => g.s.theme !== 'nomad' || !g.s.land || g.s.laid !== want || g.s.painted < 60 || !g.s.shown || g.s.canvases !== 1 || g.words < 6 || g.low.length > 0) }; };
        await room('dark'); const night = await round('night');
        ok(`${tag} V1 by night, twice round without a reload: the land laid and painted at every place, every word read`, night.got.length === 8 && night.bad.length === 0, night.bad);
        await room('light'); const day = await round('day');
        ok(`${tag} V2 by day the same`, day.got.length === 8 && day.bad.length === 0, day.bad);
        const doors = [...night.got, ...day.got].filter((g) => ['a Page', 'a Board'].includes(g.name) && (g.s.one !== 1 || g.s.grips !== 0 || g.s.squares !== 0));
        ok(`${tag} V5 [successor] the one floating sign is there each of the four times, on the Page and on a Board, with no handle and no strip`, doors.length === 0, doors.map((g) => [g.turn, g.name, g.s.one, g.s.grips, g.s.squares]));

        const turns = []; for (const other of ['machina', 'flux']) { await to('#/page/zp'); await ev(`window.wrizoTheme.set('${other}'); null`); await sleep(2600); const away = await ev(SEE); await ev("window.wrizoTheme.set('nomad'); null"); await sleep(1500); await app.waitFor("document.documentElement.getAttribute('data-theme') === 'nomad' && !!document.documentElement.getAttribute('data-nomad-laid')", { label: 'Nomad again', timeout: 20000 }).catch(() => {}); await sleep(2600); const back = await ev(SEE), w = await readWords(app); turns.push({ other, away: { theme: away.theme, shown: away.shown, longer: away.longer, wider: away.wider }, back: { theme: back.theme, land: back.land, painted: back.painted, shown: back.shown, one: back.one, grips: back.grips, canvases: back.canvases }, low: Array.isArray(w) ? under(w).slice(0, 4).map((q) => [q.word, q.cls, q.most]) : ['unread'] }); }
        ok(`${tag} V3 another look and back, twice: nothing of the land in the other look, all of it again after`, turns.every((t) => t.away.theme === t.other && !t.away.shown && t.away.longer <= 1 && t.away.wider <= 1 && t.back.theme === 'nomad' && t.back.land && t.back.painted >= 60 && t.back.shown && t.back.one === 1 && t.back.grips === 0 && t.back.canvases === 1 && t.low.length === 0), turns);

        await room('dark'); await to('#/page/zg'); const lit = [];
        // PARKED, NOT DELETED (Nick, Dec 26, 6:02 pm: another sky and another walk; the old line verbatim)
        //> for (let n = 0; n < 2; n += 1) { await ev("(() => { const e = document.querySelector('.forward-only-editor'); e.focus(); const s = getSelection(); s.selectAllChildren(e); s.collapseToEnd(); return true; })()"); await app.cdp('Input.insertText', { text: ' ' + Array.from({ length: 42 }, (_, i) => ['the', 'lamp', 'turned', 'over', 'the', 'water'][i % 6]).join(' ') });
        for (let n = 0; n < 2; n += 1) { await ev("(() => { const e = document.querySelector('.forward-only-editor'); e.focus(); const s = getSelection(); s.selectAllChildren(e); s.collapseToEnd(); return true; })()"); await app.cdp('Input.insertText', { text: ' ' + Array.from({ length: 255 }, (_, i) => ['the', 'lamp', 'turned', 'over', 'the', 'water'][i % 6]).join(' ') });
          //> let on = false, times = 0, was = false; const t = Date.now(); while (Date.now() - t < 10000) { const now = await ev("!!document.querySelector('.nomad-goal')"); if (now && !was) times += 1; was = now; on = on || now; await sleep(90); } lit.push({ on, times, after: was }); }
          let on = false, times = 0, was = false; const t = Date.now(); while (Date.now() - t < 13000) { const now = await ev("!!document.querySelector('.nomad-lines[data-kind=\"goal\"]')"); if (now && !was) times += 1; was = now; on = on || now; await sleep(90); } lit.push({ on, times, after: was }); }
        ok(`${tag} V4 her goal reached twice in one sitting lights twice, once each, and is gone`, lit.every((l) => l.on && l.times === 1 && !l.after), lit);
        // V6: a goal reached in another look, after Nomad was here
        await ev("window.wrizoTheme.set('machina'); null"); await sleep(2600); await ev("(() => { const e = document.querySelector('.forward-only-editor'); e.focus(); const s = getSelection(); s.selectAllChildren(e); s.collapseToEnd(); return true; })()"); await app.cdp('Input.insertText', { text: ' ' + Array.from({ length: 42 }, (_, i) => ['the', 'lamp', 'turned', 'over', 'the', 'water'][i % 6]).join(' ') });
        // PARKED, NOT DELETED (Nick, Dec 26, 6:02 pm: another sky and another walk; the old line verbatim)
        //> let seen = 0, grew = 0; const t6 = Date.now(); while (Date.now() - t6 < 8000) { const n = await ev("(() => { const g = document.querySelector('.nomad-goal, .nomad-sky'); const r = g?.getBoundingClientRect(); return { on: !!r && r.width > 0 && r.height > 0, longer: Math.max(document.documentElement.scrollHeight, document.body.scrollHeight) - innerHeight }; })()"); if (n.on) seen += 1; grew = Math.max(grew, n.longer); await sleep(120); }
        let seen = 0, grew = 0; const t6 = Date.now(); while (Date.now() - t6 < 8000) { const n = await ev("(() => { const g = document.querySelector('.nomad-heaven, .nomad-lines, .nomad-trace, .nomad-sky'); const r = g?.getBoundingClientRect(); return { on: !!r && r.width > 0 && r.height > 0, longer: Math.max(document.documentElement.scrollHeight, document.body.scrollHeight) - innerHeight }; })()"); if (n.on) seen += 1; grew = Math.max(grew, n.longer); await sleep(120); }
        ok(`${tag} V6 a goal reached in another look draws nothing of Nomad and the window does not grow`, seen === 0 && grew <= 1, { seen, grew });
        ok(`${tag} V0 it was one visit: the page was never loaded again`, (await ev('window.__visit ?? null')) === born, born);
      } catch (e) { ok(`${tag} ran to its end`, false, String(e).slice(0, 300)); }
    }
  });
} catch (e) { ok('the run ended', false, String(e).slice(0, 300)); }
console.log(`NOMAD-VISIT-DEC25 VERIFY: ${fails ? 'FAIL' : 'PASS'} - ${count - fails} of ${count}`);
process.exitCode = fails ? 1 : 0;
