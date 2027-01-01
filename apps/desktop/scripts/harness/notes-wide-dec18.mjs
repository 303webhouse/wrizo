// INK, Dec 18 (Fable's 11:35 pm order, item 2): THE NOTES HOME, A TAG'S VIEW AND THE NOTES POP-OUT ON A WIDE WINDOW. At 2560 x 1250 the home and the tag view drew one column ~1100 px wide with the rest bare, and the pop-out kept a 300 px strip beside ~2200 px of free ground (my frames, Dec 17, 11:15 pm). Layout only: the column grows with the window (cards 300-380 px, six to a row at 2560) and the pop-out takes a wider strip where there is room; the type is not touched. 1366 is unchanged and checked here too. The page never moves when the pop-out opens (page is primary).
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${JSON.stringify(got)}`}`); };

const THEMES = [
  { id: 'plateau', name: 'arbor' },
  { id: 'machina', name: 'machina' },
  { id: 'flux', name: 'flux' },
  { id: 'nomad', name: 'nomad' },
];
const AT = '2026-04-01T00:00:00.000Z';
const ago = (hours) => new Date(Date.now() - hours * 3600 * 1000).toISOString();
const note = (id, y, text, madeAt) => ({ id, kind: 'text', text, x: 0.05, y, w: 0.3, h: 0.08, z: 1, madeAt, updatedAt: madeAt, fromPage: 'w-ch1' });
const NOTES = [
  note('w-a', 0.0, "Odren's coat: salt dried white on the shoulders. #ch3 #odren", ago(1)),
  note('w-b', 0.1, 'What if the Warden was a diver from Corrow, once? #idea #warden', ago(3)),
  note('w-c', 0.2, 'Bell tower scene needs the night tide. #ch3', ago(27)),
  note('w-d', 0.3, 'Ilse cannot swim. Nobody in Corrow knows. #ilse #idea', ago(30)),
  note('w-e', 0.4, 'Tolling is slow strokes for the dead. Check. #research', ago(24 * 6)),
  note('w-f', 0.5, 'Book Two opens in drought: the sea never came back. #book2', ago(24 * 9)),
  note('w-g', 0.6, 'Names for Guild captains: Hask, Brey, Tamar, Quill. #names', ago(24 * 12)),
  note('w-h', 0.7, 'Ask Rae about the pacing of the bargain scene. #todo', ago(24 * 40)),
];
const card = (id, text, x, y) => ({ id, kind: 'text', text, x, y, w: 0.26, h: 0.19, z: 0 });
const CARDS = [
  card('t-a', 'The bell rings at low water. #mara', 0.04, 0.09),
  card('t-b', 'Mara crosses before dawn. #mara #act-two', 0.37, 0.09),
  card('t-c', 'A card with no tag, for comparison.', 0.70, 0.09),
];
const PANEL = '.wz-cascade-panel[data-category="journal"]';

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const open = async (hash, wait) => {
      await ev(`history.replaceState(null, '', '/?reorg=1#${hash}'); null`);
      await app.reload();
      await app.waitFor(`!document.querySelector('.wz-splash') && ${wait}`, { label: hash, timeout: 20000 }).catch(() => {});
      await sleep(1500);
    };
    // what a grid of Cards is: how many tracks it draws, how wide each is, and whether the column and the page fit
    const GRID = `(() => { const g = document.querySelector('.wz-tagview-grid'); const col = document.querySelector('.wz-tagview'); const tr = g ? getComputedStyle(g).gridTemplateColumns.split(' ').map(parseFloat).filter((n) => n > 0) : []; const c = document.querySelector('.wz-tagview-card'); return { tracks: tr.length, trackW: tr[0] || 0, colW: col ? Math.round(col.getBoundingClientRect().width) : 0, cardW: c ? Math.round(c.getBoundingClientRect().width) : 0, fits: document.documentElement.scrollWidth <= window.innerWidth }; })()`;
    for (const wide of [true, false]) {
      await app.emulateDpr(1, wide ? 2560 : 1366, wide ? 1250 : 768);
      const W = wide ? '2560' : '1366';
      for (const theme of THEMES) {
        await app.goto('/');
        await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme','${theme.id}'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-version','5'); localStorage.setItem('wrizo-notes-journal-told','1'); null`);
        await app.reload();
        await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'seams', timeout: 20000 }).catch(() => {});
        await ev(`(() => { const Wn = window; const d = Wn.wrizoCreateDrawer('Salt Crown'); const p = Wn.wrizoCreateProject('Tidebreak'); Wn.wrizoSetProjectDrawer(p.id, d.id);
          Wn.wrizoCreateJournalPage({ id: 'w-ch1', text: 'Chapter 1 · Low Water', projectId: p.id, source: 'page', origin: 'project', pageType: 'chapter' });
          Wn.wrizoCreateJournalPage({ id: 'w-notes', text: 'Notes', source: 'page', origin: 'system', pageType: 'board', boxes: [{ id: 'w-meta', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, systemKind: 'notes', journalMoved: '2026-01-01T00:00:00.000Z' }, ...${J(NOTES)}] });
          Wn.wrizoApplyRemoteBoard(${J({ id: 't-board', text: 'The Crossing', pageType: 'board', projectId: null, source: 'page', origin: 'loose', createdAt: AT, updatedAt: AT, boxes: CARDS })});
          Wn.wrizoFlushNow(); return true; })()`);
        // the Notes home
        await open('/page/w-ch1', "!!document.querySelector('[data-reorg-rail]')");
        await ev(`location.hash = '#/page/w-notes'; null`);
        await app.waitFor("!!document.querySelector('[data-notes-home]')", { label: 'the home', timeout: 20000 }).catch(() => {});
        await sleep(1200);
        const home = await ev(`(() => { const g = ${GRID}; const cards = [...document.querySelectorAll('[data-notes-home] [data-note-card]')]; const top = cards[0]?.getBoundingClientRect().top; g.shown = cards.length; g.firstRow = cards.filter((c) => Math.abs(c.getBoundingClientRect().top - top) < 4).length; return g; })()`);
        // (Nomad's own line, below: its Notes home is picture 08a's, four across at both sizes, from Dec 22; the tag's view stays with the others)
        // SUCCESSOR (FIX, Jan 1: L137 gives Notes a room of her own (Nick, Dec 31): a column of 1560 at most, a blank note that waits first, four to a row). The old lines:
        //> if (theme.id === 'nomad') ok(`[nomad, ${W}] the Notes home is four across, in a column that fills the window, and nothing runs off the page [08a successor]`, home.shown === 8 && home.tracks === 4 && home.firstRow === 4 && home.colW >= (wide ? 1900 : 1180) && home.fits, home);
        if (theme.id === 'nomad') ok(`[nomad, ${W}] the Notes home is four across (the blank note and three of hers), in a column of 1560 px or less, and nothing runs off the page`, home.shown === 8 && home.tracks === 4 && home.firstRow === 3 && home.colW <= 1560 && home.fits, home);
        // SUCCESSOR (FIX, Jan 1: L137 gives Notes a room of her own (Nick, Dec 31): a column of 1560 at most, a blank note that waits first, four to a row). The old lines:
        //> else ok(wide
        //> ? `[${theme.name}, ${W}] the Notes home draws six Cards to a row, each 300-380 px, in a column that fills the window, and nothing runs off the page`
        //> : `[${theme.name}, ${W}] the Notes home is as it was at 1366: four Cards to a row, about 265 px each, in a column of 1180 px or less`,
        //> wide ? home.shown === 8 && home.tracks === 6 && home.firstRow === 6 && home.cardW >= 300 && home.cardW <= 380 && home.colW >= 1900 && home.fits
        //> : home.shown === 8 && home.tracks === 4 && home.cardW >= 255 && home.cardW <= 275 && home.colW <= 1180 && home.fits, home);
        else ok(`[${theme.name}, ${W}] the Notes home is four to a row (the blank note and three of hers), each ${wide ? '300-380' : '255-300'} px, in a column of 1560 px or less, and nothing runs off the page`,
          home.shown === 8 && home.tracks === 4 && home.firstRow === 3 && home.cardW >= (wide ? 300 : 255) && home.cardW <= (wide ? 380 : 300) && home.colW <= 1560 && home.fits, home);
        // a tag's own view
        await open('/tags/mara', "!!document.querySelector('.wz-tagview-grid')");
        const tag = await ev(GRID);
        ok(wide
          ? `[${theme.name}, ${W}] a tag's view has the same six-track grid, Cards 300-380 px`
          : `[${theme.name}, ${W}] a tag's view is as it was at 1366: four tracks, about 265 px`,
          wide ? tag.tracks === 6 && tag.trackW >= 300 && tag.trackW <= 380 && tag.colW >= 1900 && tag.fits
               : tag.tracks === 4 && tag.trackW >= 255 && tag.trackW <= 275 && tag.colW <= 1180 && tag.fits, tag);
        // the pop-out: wider where there is room, never over the page, and the page does not move for it
        await open('/page/w-ch1', "!!document.querySelector('[data-reorg-rail]')");
        const pageBox = `(() => { const r = document.querySelector('.mode-page, .forward-only-editor')?.getBoundingClientRect(); return r ? [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)] : null; })()`;
        const before = await ev(pageBox);
        await ev(`document.querySelector('[data-reorg-rail] [data-category="journal"]')?.click(); null`);
        await app.waitFor(`!!document.querySelector('${PANEL}')`, { label: 'the pop-out', timeout: 8000 }).catch(() => {});
        await sleep(1500);
        //> (FIX, Dec 26, Nick's yes: at a middle size a list of the rail lies over the Page's margin, in every look. As it stood:) const pop = await ev(`(() => { const p = document.querySelector('${PANEL}'); const r = p?.getBoundingClientRect(); const s = document.querySelector('.mode-page, .forward-only-editor')?.getBoundingClientRect(); return { w: r ? Math.round(r.width) : 0, right: r ? Math.round(r.right) : 0, pageLeft: s ? Math.round(s.left) : 0 }; })()`);
        const pop = await ev(`(() => { const p = document.querySelector('${PANEL}'); const r = p?.getBoundingClientRect(); const s = document.querySelector('.mode-page, .forward-only-editor')?.getBoundingClientRect(); const words = document.querySelector('.mode-page .forward-only-editor')?.getBoundingClientRect(); return { w: r ? Math.round(r.width) : 0, right: r ? Math.round(r.right) : 0, pageLeft: s ? Math.round(s.left) : 0, wordsLeft: words ? Math.round(words.left) : 0 }; })()`);
        const after = await ev(pageBox);
        ok(wide
          ? `[${theme.name}, ${W}] the Notes pop-out is a 400 px strip, ends before the page begins, and the page's rect is the same open and closed (there is room, so the page gives no ground)`
          //> (the same. As it stood:) : `[${theme.name}, ${W}] the Notes pop-out is the 300 px strip it was and ends before the page begins (the page may give way from the rail's side, as the rule allows)`,
          : `[${theme.name}, ${W}] the Notes pop-out is the 300 px strip it was and ends before her words begin (at a middle size it lies over the Page's margin; the Page may give way from the rail's side)`,
          wide ? pop.w >= 390 && pop.w <= 410 && pop.right <= pop.pageLeft && !!before && J(before) === J(after)
               //> (the same. As it stood:) : pop.w >= 280 && pop.w <= 300 && pop.right <= pop.pageLeft, { pop, before, after });
               : pop.w >= 280 && pop.w <= 300 && pop.right <= pop.wordsLeft, { pop, before, after });
      }
    }
    await app.emulateDpr(1, 2560, 1250);
  });
} catch (e) {
  fails += 1;
  console.log(`HARNESS ERROR ${e && e.stack ? e.stack : e}`);
}
const EXPECTED = THEMES.length * 3 * 2;
const pass = count === EXPECTED && fails === 0;
console.log(pass ? `\nNOTES-WIDE-DEC18 VERIFY: PASS (${count} checks)` : `\nNOTES-WIDE-DEC18 VERIFY: FAIL - ${fails}/${count} failed${count === EXPECTED ? '' : ` (expected ${EXPECTED} checks)`}`);
process.exit(pass ? 0 : 1);
