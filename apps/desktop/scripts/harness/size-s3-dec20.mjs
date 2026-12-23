// POLISH, S3 (Fable, Dec 20, 7:33 am: "S3: GO"): THE SIZE TABLES FOR CARDS IN ROWS AND THE NOTES HOME. A Card's words, its padding, the gap between Cards, the Cards' least width (so the columns: four at 1366, six at 2560), a note's words, its "from" line and date, the count and the switch, and the New Note box,
// in Machina, Arbor and Flux at 1366, 1680, 1920 and 2560 (the screens of the Notes home and a tag's view: `.wz-tagview-grid`). Every expected number is the table's two ends and the window's width (t = (W - 1366) / 1194, a straight line, rounded to the row's step), with the floor of what the screen drew at 1366 before
// S3 (max(today, the table)): Card words 13, padding 10/12, gap 14, least width 260, "from" 11.5, count 12.5, New Note box 460 wide and words 15. Nomad's column is NOMAD's: its Card words and gap must stay what they are.
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${JSON.stringify(got)}`}`); };

const T = (W) => Math.max(0, Math.min(1, (W - 1366) / (2560 - 1366)));
const V = (W, lo, hi, step) => Math.round((lo + (hi - lo) * T(W)) / step) * step;
const WIDTHS = [[1366, 768], [1680, 900], [1920, 1080], [2560, 1250]];
// the table's rows by theme: [lo at 1366, hi at 2560, step]; Arbor's words run one pixel above Machina's and Flux's at 2560 (Dec 18, 12:06 pm, decision 3)
const ROWS = (arbor) => ({
  words: [13, arbor ? 18 : 17, 0.5], from: [11, arbor ? 14 : 13, 0.5], count: [12, arbor ? 16 : 15, 0.5], newWords: [13, arbor ? 18 : 17, 0.5],
});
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
try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const open = async (hash, wait) => {
      await ev(`history.replaceState(null, '', '/?reorg=1#${hash}'); null`);
      await app.reload();
      await app.waitFor(`!document.querySelector('.wz-splash') && ${wait}`, { label: hash, timeout: 20000 }).catch(() => {});
      await sleep(1500);
    };
    // what the screen draws for Cards in rows and the Notes home, read off the real elements
    const READ = `(() => { const g = document.querySelector('.wz-tagview-grid'); const c = document.querySelector('.wz-tagview-card'); const tx = c && c.querySelector('.board-text'); const cs = c && getComputedStyle(c); const gs = g && getComputedStyle(g);
      const tr = g ? gs.gridTemplateColumns.split(' ').map(parseFloat).filter((n) => n > 0) : [];
      const from = document.querySelector('.wz-noteshome-from'); const count = document.querySelector('.wz-tagview-count'); const reach = document.querySelector('.wz-noteshome-reach button');
      const fs = (e) => (e ? parseFloat(getComputedStyle(e).fontSize) : null);
      return { tracks: tr.length, trackW: tr[0] || 0, gap: gs ? parseFloat(gs.columnGap) : null, padL: cs ? parseFloat(cs.paddingLeft) : null, padT: cs ? parseFloat(cs.paddingTop) : null, words: fs(tx), from: fs(from), count: fs(count), reach: fs(reach), fits: document.documentElement.scrollWidth <= window.innerWidth }; })()`;
    for (const [W, H] of WIDTHS) {
      await app.emulateDpr(1, W, H);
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
        await open('/page/w-ch1', "!!document.querySelector('[data-reorg-rail]')");
        await ev(`location.hash = '#/page/w-notes'; null`);
        await app.waitFor("!!document.querySelector('[data-notes-home]')", { label: 'the home', timeout: 20000 }).catch(() => {});
        await sleep(1200);
        const home = await ev(READ);
        const at = `[${theme.name}, ${W}]`;
        if (theme.id === 'nomad') {
          if (W === 2560) {
            // PARKED, NOT DELETED (NOMAD, Dec 22, N3b: Nomad's Notes home is picture 08a's now, four notes across and its own sizes; Fable, Dec 22, 7:19 pm: "right". nomad-notes-home reads it whole). The former, verbatim:
            //>ok(`${at} Nomad's Cards are as they were (words 13, gap 14): the column is NOMAD's`, home.words === 13 && home.gap === 14, home);
            //>ok(`${at} Nomad's Notes home keeps its 11.5 px "from" line`, home.from === 11.5, home);
            ok(`${at} Nomad's Notes home has its own sizes [08a successor]: words 16, its "from" line 13`, home.words === 16 && home.from === 13, home);
            ok(`${at} Nomad's Notes home is four across and fits [08a successor]`, home.tracks === 4 && home.fits, home);
          }
          continue;
        }
        const R = ROWS(theme.id === 'plateau');
        const tok = (r) => V(W, r[0], r[1], r[2]);
        ok(`${at} a Card's words follow the table (${Math.max(13, tok(R.words))} px)`, home.words === Math.max(13, tok(R.words)), home);
        ok(`${at} a Card's padding follows the table (${Math.max(12, V(W, 14, 20, 1))} px a side, ${Math.max(10, V(W, 14, 20, 1))} top)`, home.padL === Math.max(12, V(W, 14, 20, 1)) && home.padT === Math.max(10, V(W, 14, 20, 1)), home);
        ok(`${at} the gap between Cards follows the table (${Math.max(14, V(W, 16, 24, 1))} px)`, home.gap === Math.max(14, V(W, 16, 24, 1)), home);
        const least = Math.max(260, V(W, 264, 360, 1));
        ok(`${at} the Cards are at least the table's least width (${least} px) and the columns fit: ${W === 1366 ? 'four' : W === 2560 ? 'six' : 'as many as fit'}`, home.trackW >= least - 1 && (W === 1366 ? home.tracks === 4 : W === 2560 ? home.tracks === 6 : home.tracks >= 4) && home.fits, home);
        ok(`${at} the "from" line and the date follow the table (${Math.max(11.5, tok(R.from))} px)`, home.from === Math.max(11.5, tok(R.from)), home);
        ok(`${at} the count follows the table (${Math.max(12.5, tok(R.count))} px)`, home.count === Math.max(12.5, tok(R.count)), home);
        ok(`${at} the Project / Everything switch follows the table's count row (${Math.max(11.5, tok(R.count))} px)`, home.reach === Math.max(11.5, tok(R.count)), home);
        // the New Note box, opened from the home's own button
        await ev(`(() => { const b = document.querySelector('[data-notes-add]'); if (b) b.click(); return !!b; })()`);
        await sleep(700);
        const nb = await ev(`(() => { const b = document.querySelector('.wz-note-box'); const f = document.querySelector('.wz-note-field'); return { w: b ? Math.round(b.getBoundingClientRect().width) : null, words: f ? parseFloat(getComputedStyle(f).fontSize) : null }; })()`);
        ok(`${at} the New Note box is the table's width (${Math.max(460, V(W, 560, 760, 1))} px) and its words the table's (${Math.max(15, tok(R.newWords))} px)`, nb.w === Math.min(Math.max(460, V(W, 560, 760, 1)), W - 32) && nb.words === Math.max(15, tok(R.newWords)), nb);
        // a tag's own view: the same grid
        await open('/tags/mara', "!!document.querySelector('.wz-tagview-grid')");
        const tag = await ev(READ);
        ok(`${at} a tag's view draws the same grid: Cards at least ${least} px, ${W === 1366 ? 'four' : W === 2560 ? 'six' : 'as many as fit'} to a row, words ${Math.max(13, tok(R.words))} px`, tag.trackW >= least - 1 && (W === 1366 ? tag.tracks === 4 : W === 2560 ? tag.tracks === 6 : tag.tracks >= 4) && tag.words === Math.max(13, tok(R.words)) && tag.fits, tag);
      }
    }
  });
} catch (e) { console.log('HARNESS ERROR', e && e.stack || e); fails += 1; }
const EXPECTED = 3 * 4 * 9 + 2;
const pass = count === EXPECTED && fails === 0;
console.log(pass ? `\nSIZE-S3-DEC20 VERIFY: PASS (${count} checks)` : `\nSIZE-S3-DEC20 VERIFY: FAIL - ${fails}/${count} failed${count === EXPECTED ? '' : ` (expected ${EXPECTED} checks, ran ${count})`}`);
process.exit(pass ? 0 : 1);
