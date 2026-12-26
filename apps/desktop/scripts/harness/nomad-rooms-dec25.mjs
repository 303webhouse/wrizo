// EVERY WORD CAN BE READ IN NOMAD'S ROOMS WITH NO PAGE (NOMAD, Dec 25; styles/nomad-land-rooms.css, nomad/duneRoom.ts). The old land was dark and even; this one has stars by night and a dune's shade by day, and in her Notes a word stood
// at 1.47 to 1. Each word is read against the pixels behind it (scripts/word-meter.mjs): 4.5 or better, 3 for one that is off. Nomad as a writer gets it, night and day, 1366 and 2560.
//   R1  her Notes: every word, and a note stands on a pane of its own
//   R2  a Board, its strips, its zoom and its views
//   R3  the Shelf, Trash, a tag's notes and Import a Draft
//   R5  a Page beside Workshop, where the count stands further left, over the shade of a dune
//   R4  the two old pages an old link still opens: Projects and New Project
//   R6  the foot of a Page with a goal, in Draft and in Free Write: the count, its bar and Dictate read, and none lies on another
// A person's own screen is not read here: it waits for the land Nick picks (Fable, Dec 25, 7:19 am).
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1', WS_FLOURISH: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const { at, rooms } = await import('../frames/nomad-land-frames.mjs');
const { readWords, under } = await import('../word-meter.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify;
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got).slice(0, 1100)}`}`); };
// [line, room, address, words it must show at least]
const ROOMS = [['R1', 'her Notes', '#/page/nn-notes', 40], ['R2', 'a Board', '#/page/zb', 20], ['R3', 'the Shelf', '#/shelf-board', 12], ['R3', 'Trash', '#/trash', 6], ['R3', "a tag's notes", '#/tags/ch3', 10], ['R3', 'Import a Draft', '#/import', 10], ['R4', 'the old Projects page', '#/drawers', 10], ['R4', 'the old New Project page', '#/project/new', 20], ['R5', 'a Page beside Workshop', '#/page/zp', 14, '[data-mode-key=workshop]']];
try {
  await withHarness(async (app) => {
    for (const [W, H] of [[2560, 1250], [1366, 768]]) {
      await app.emulateDpr(1, W, H); await rooms(app);
      for (const [line, name, hash, least, press] of ROOMS) {
        const got = [];
        for (const tone of ['dark', 'light']) {
          try {
            await at(app, hash, tone); if (press) { await app.evalJs(`document.querySelector('${press}')?.click(); null`); await sleep(1700); } await app.evalJs("(() => { const b = document.querySelector('[data-notes-reach=\"all\"]'); if (b && b.getAttribute('aria-pressed') !== 'true') b.click(); return true; })()"); await app.mouseMove(Math.round(W / 2), 6); await sleep(900);
            const w = await readWords(app), look = await app.evalJs("({ theme: document.documentElement.getAttribute('data-theme'), land: document.documentElement.hasAttribute('data-nomad-land'), laid: document.documentElement.getAttribute('data-nomad-laid') })");
            const pane = line !== 'R1' || await app.evalJs("[...document.querySelectorAll('[data-note-card]')].length > 8 && [...document.querySelectorAll('[data-note-card]')].every((e) => { const c = getComputedStyle(e).backgroundColor, m = c.match(/[\\d.]+/g).map(Number), a = m.length > 3 ? m[3] : 1; return a >= 0.8; })");
            const read = Array.isArray(w); got.push({ tone, look, words: read ? w.length : w, low: read ? under(w).slice(0, 6).map((q) => [q.word, q.cls, q.y, q.most]) : null, pane });
          } catch (e) { got.push({ tone, threw: String(e).slice(0, 200) }); }
        }
        ok(`[${W}] ${line} every word reads: ${name}, night and day`, got.length === 2 && got.every((g) => g.look?.theme === 'nomad' && g.look.land && g.look.laid === (g.tone === 'dark' ? 'night' : 'day') && g.words >= least && g.low?.length === 0 && g.pane), got);
      }
    }
    // R6: every new writer has a goal of 250 words; the rooms above had none
    for (const [W, H] of [[2560, 1250], [1366, 768]]) {
      await app.emulateDpr(1, W, H); await rooms(app); await app.evalJs("localStorage.setItem('wrizo-writing-goal-lines', JSON.stringify({ n: 5000, unit: 'words' })); window.wrizoCreateJournalPage({ id: 'zfw', text: 'It was the first night.', createdAt: '2026-04-08T00:00:00.000Z', source: 'page', origin: 'loose' }); localStorage.setItem('wrizo-mode-page-zfw', 'journal'); localStorage.setItem('wrizo-mode-page-zp', 'drafting'); window.wrizoFlushNow(); null");
      for (const [name, hash] of [['Draft', '#/page/zp'], ['Free Write', '#/page/zfw']]) { const got = [];
        for (const tone of ['dark', 'light']) { try { await at(app, hash, tone); await app.mouseMove(Math.round(W / 2), 40); await sleep(60); await app.mouseMove(Math.round(W / 2) - 40, 20); await sleep(1200);
          const w = await readWords(app), foot = await app.evalJs("(() => { const b = (q) => { const e = document.querySelector(q); if (!e) return null; const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 && +getComputedStyle(e).opacity > 0.05 ? { l: r.left, t: r.top, r: r.right, b: r.bottom } : null; }; return { count: b('.plain-tracker'), dictate: b('.wz-dictate') }; })()");
          const on = (a, b) => !!a && !!b && a.l < b.r && a.r > b.l && a.t < b.b && a.b > b.t; got.push({ tone, words: Array.isArray(w) ? w.length : w, low: Array.isArray(w) ? under(w).slice(0, 6).map((q) => [q.word, q.cls, q.y, q.most]) : null, foot, over: on(foot.count, foot.dictate) }); } catch (e) { got.push({ tone, threw: String(e).slice(0, 160) }); } }
        ok(`[${W}] R6 the foot of a Page with a goal, in ${name}: the count${name === 'Free Write' ? ' and Dictate read, neither on the other' : ' reads'}, night and day`, got.length === 2 && got.every((g) => !!g.foot?.count && (name !== 'Free Write' || !!g.foot.dictate) && !g.over && g.low?.length === 0), got); }
    }
  });
} catch (e) { ok('the run ended', false, String(e).slice(0, 300)); }
console.log(`NOMAD-ROOMS-DEC25 VERIFY: ${fails ? 'FAIL' : 'PASS'} - ${count - fails} of ${count}`);
process.exitCode = fails ? 1 : 0;
