// THE VEIL BEHIND A WINDOW (VISUAL-B; Fable, Dec 27, 3:33 am: one word for the big windows and one for the small, by look and by tone, read by every window;
// by day .20 and .14 of the look's own ink, by night .45 and .30 of black; Nomad has none; styles/73-veil.css). STRONGER IN EVERY THEME, AND IN NOMAD TOO, since Dec 31 (Nick, 1:53 am: "the background should be faded or blurred out in a way that
// draws attention to the pop-out but doesn't slow down the app"): by day .42 and .36 of the look's own ink, by night .62 and .54 of near black; a flat fade, never a blur.
//   V1  every window of the list reads its word, in each look and room (the list is here)
//   V2  what had no veil has none still: a panel beside the Page and the Card's letter layer; and no window's layer blurs what lies behind it
//   V3  the windows she opens (New, Search, Export, a new note) wear it on the screen
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs'); const { pressFindKey } = await import('../find-door.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify;
let count = 0, fails = 0; const EXPECTED = 3, ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got).slice(0, 1500)}`}`); };
// THE LIST. A new window adds its class here and in 73-veil.css.
const BIG = ['wz-new-over', 'wz-find-scrim', 'wz-export-over', 'wz-index-over', 'wz-faces-over', 'wz-later-over'];
const SMALL = ['wz-note-veil', 'wz-delete-scrim', 'wz-pfs-scrim', 'wz-newboard-scrim', 'wz-pfs-scrim wz-pe-scrim', 'wz-refs-veil', 'help-backdrop', 'sprint-modal-backdrop', 'board-sheet', 'board-sheet wz-place-window', 'wz-tutor-disclosure-backdrop', 'hb1-ceremony-backdrop', 'deck-wizard-backdrop', 'deck-wizard-backdrop deck-wizard-backdrop--presets', 'wz-you-veil', 'board-popup-backdrop'];
const NONE = ['board-popup-backdrop wz-pc-beside', 'board-popup-backdrop wz-letter-layer'];
// [look, the room she picked, big, small]
// SUPERSEDED (Nick, Dec 31, 1:53 am; the two strengths and Nomad's own). The old lines, verbatim:
//> const day = (rgb) => [[...rgb, 0.2], [...rgb, 0.14]], night = [[0, 0, 0, 0.45], [0, 0, 0, 0.3]];
//> const ROOMS = [['plateau', 'light', ...day([36, 26, 16])], ['plateau', 'dark', ...night], ['machina', 'light', ...day([35, 41, 47])], ['machina', 'dark', ...night], ['flux', 'dark', ...night]];
const day = (rgb) => [[...rgb, 0.42], [...rgb, 0.36]], night = [[3, 5, 7, 0.62], [3, 5, 7, 0.54]];
const ROOMS = [['plateau', 'light', ...day([36, 24, 12])], ['plateau', 'dark', ...night], ['machina', 'light', ...day([20, 24, 28])], ['machina', 'dark', ...night], ['flux', 'dark', ...night], ['nomad', 'light', ...day([48, 28, 12])], ['nomad', 'dark', [8, 3, 4, 0.62], [8, 3, 4, 0.54]]];
try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    await app.cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
    const press = async (q, wait = 1100) => { const p = await ev(`(() => { for (const e of ${q.startsWith('[...') ? q : `document.querySelectorAll(${J(q)})`}) { e.scrollIntoView?.({ block: 'nearest' }); const r = e.getBoundingClientRect(); if (r.width < 3) continue; const x = r.left + r.width / 2, y = r.top + r.height / 2, h = document.elementFromPoint(x, y); if (h && (e.contains(h) || h.contains(e))) return [Math.round(x), Math.round(y)]; } return null; })()`); if (!p) return false; await app.mouseMove(p[0] - 16, p[1] + 9); await sleep(60); await app.mouseMove(...p); await sleep(110); await app.mouseDown(...p); await sleep(80); await app.mouseUp(...p); await sleep(wait); return true; };
    const said = (word, q = 'button') => `[...document.querySelectorAll(${J(q)})].filter((e) => (e.getAttribute('aria-label') || e.title || e.textContent).replace(/\\s+/g, ' ').trim().startsWith(${J(word)}))`;
    const fresh = async (look, room) => {
      await app.emulateDpr(1, 1366, 768); await app.goto('/');
      await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','9');${look === 'nomad' ? " localStorage.setItem('wrizo-nomad','1'); localStorage.setItem('wrizo-nomad-doors-named','1');" : ''} localStorage.setItem('wrizo-theme',${J(look)}); null`);
      await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'seams', timeout: 30000 });
      await ev(`(() => { const W = window, p = W.wrizoCreateProject('The Salt Road', 'creative'); W.wrizoCreateJournalPage({ id: 'zp', text: 'The tide left the causeway an hour late.', createdAt: '2026-04-06T00:00:00.000Z', source: 'page', origin: 'project', projectId: p.id }); localStorage.setItem('wrizo-mode-page-zp', 'drafting'); W.wrizoFlushNow(); return null; })()`);
      await ev("location.hash = '#/page/zp'; null"); await app.waitFor("!!document.querySelector('.forward-only-editor, .mode-page')", { label: 'page', timeout: 20000 });
      await ev(`document.documentElement.setAttribute('data-room', ${J(room)}); null`); await sleep(1500);
    };
    const probe = (classes) => ev(`(() => ${J(classes)}.map((c) => { const d = document.createElement('div'); d.className = c; document.body.appendChild(d); const m = (getComputedStyle(d).backgroundColor.match(/[\\d.]+/g) || []).map(Number); d.remove(); return [c, m.length === 3 ? [...m, 1] : m]; }))()`);
    const blurs = (classes) => ev(`(() => ${J(classes)}.map((c) => { const d = document.createElement('div'); d.className = c; document.body.appendChild(d); const g = getComputedStyle(d).backdropFilter; d.remove(); return [c, g || 'none']; }))()`);
    const same = (a, b) => a.length === 4 && a.every((v, i) => Math.abs(v - b[i]) < 0.006);
    const wrong = [], kept = [], worn = [];
    for (const [look, room, big, small] of ROOMS) {
      await fresh(look, room);
      for (const [c, got] of await probe(BIG)) if (!same(got, big)) wrong.push([look, room, c, got]);
      for (const [c, got] of await probe(SMALL)) if (!same(got, small)) wrong.push([look, room, c, got]);
      for (const [c, got] of await probe(NONE)) if (got[3] !== 0) kept.push([look, room, c, got]);
      for (const [c, glass] of await blurs([...BIG, ...SMALL])) if (glass !== 'none') kept.push([look, room, c, glass]);
    }
    // SUPERSEDED (as above: Nomad is one of the rooms now, and what is asked of every room is that no layer blurs). The old lines, verbatim:
    //> for (const room of ['light', 'dark']) {
    //> await fresh('nomad', room);
    //> const land = await ev("document.documentElement.hasAttribute('data-nomad-land')");
    //> for (const [c, got] of await probe(['wz-new-over', 'wz-find-scrim', 'wz-export-over', 'wz-note-veil', 'wz-faces-over'])) if (!land || got[3] !== 0) kept.push(['nomad', room, c, got, land]);
    //> }
    for (const [look, room, big, small] of [ROOMS[0], ROOMS[3]]) {
      const OPEN = [
        ['New', async () => { await press('.wz-reorg-rail [data-category="reorg-docs"]'); await press('.wz-one-new', 1500); }, '.wz-new-over', big],
        // (Search has no sign on the rail since Dec 30: opened as she would, by Ctrl + K. It was: await press(said('Search'), 1500);)
        ['Search', async () => { await pressFindKey(app); await sleep(1500); }, '.wz-find-scrim', big],
        ['Export', async () => { await press('[data-mode-key="publish"]', 2200); await press(said('Opens the Export'), 2800); }, '.wz-export-over', big],
        ['a new note', async () => { await press(said('Notes', '.wz-reorg-rail button'), 1200); await press(said('New Note'), 1200); }, '.wz-note-veil', small],
      ];
      for (const [name, open, layer, want] of OPEN) {
        await fresh(look, room); await open(); await sleep(400);
        const got = await ev(`(() => { const l = document.querySelector(${J(layer)}); if (!l) return null; const m = (getComputedStyle(l).backgroundColor.match(/[\\d.]+/g) || []).map(Number); return m.length === 3 ? [...m, 1] : m; })()`);
        worn.push([look, room, name, got, !!got && same(got, want)]);
      }
    }
    ok('V1 every window of the list reads its word, by look and by room: .42 and .36 of the look\'s own ink by day, .62 and .54 of near black by night, Nomad\'s its own dark brown', wrong.length === 0, wrong.slice(0, 20));
    ok('V2 what had no veil has none: a panel beside the Page and the Card\'s letter layer; and no window\'s layer blurs what lies behind it', kept.length === 0, kept.slice(0, 12));
    ok('V3 the windows she opens wear it on the screen: New, Search, Export, a new note', worn.length === 8 && worn.every((w) => w[4]), worn);
  });
} catch (e) { ok('the run ended', false, String((e && e.stack) || e).slice(0, 600)); }
console.log(`VEIL-DEC27 VERIFY: ${fails || count !== EXPECTED ? 'FAIL' : 'PASS'} - ${count - fails} of ${count}, ${EXPECTED} expected`);
process.exitCode = fails || count !== EXPECTED ? 1 : 0;
