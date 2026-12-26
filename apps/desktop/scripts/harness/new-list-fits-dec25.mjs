// A TILE'S LIST STANDS WHOLE IN THE NEW WINDOW (PRESETS-B; VISUAL-B's walk, Dec 25; Fable, 5:31 pm: "the list opens upward where there is no room under it"). At 1366 the Board's kinds were cut at the
// window's foot, "World" half under it. Every tile's list is inside the window now and its last row can be pressed. CHECK FIRST. Real presses; an empty account.
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const path = await import('node:path');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify;
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${JSON.stringify(got).slice(0, 400)}`}`); };

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    await app.emulateDpr(1, 1366, 768);
    const until = async (js, ms = 12000) => { try { await app.waitFor(js, { label: js.slice(0, 60), timeout: ms }); return true; } catch { return false; } };
    for (const [theme, name] of [['machina', 'machina'], ['plateau', 'arbor'], ['flux', 'flux']]) for (const [W, H] of [[1366, 768], [1280, 640], [2560, 1250]]) {
      const tag = `[${name} ${W}x${H}]`;
      await app.emulateDpr(1, W, H);
      await app.goto('/');
      await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme', ${J(theme)}); true`);
      await app.reload();
      await until("typeof window.wrizoCreateJournalPage === 'function'", 25000);
      const id = await ev(`(() => { const p = window.wrizoCreateJournalPage({ text: 'Salt on his coat.', origin: 'loose' }); window.wrizoFlushNow(); return p.id; })()`);
      await ev(`location.hash = '#/page/${id}'; true`);
      await until("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", 25000);
      await sleep(600);
      await ev(`document.querySelector('[data-reorg-rail] [data-category="reorg-docs"]')?.click(); true`);
      await until("!!document.querySelector('[data-onelist] [data-new=\"window\"]')");
      await ev(`document.querySelector('[data-onelist] [data-new="window"]').click(); true`);
      await until("!!document.querySelector('[data-new-window] [data-new-more]')");
      await sleep(400);
      const tiles = await ev("[...document.querySelectorAll('[data-new-more]')].map((b) => b.dataset.newMore)");
      const bad = [];
      for (const tile of tiles) {
        await ev(`document.querySelector('[data-new-more="${tile}"]').click(); true`);
        await until(`!!document.querySelector('[data-new-list="${tile}"]')`, 4000);
        await sleep(250);
        const got = await ev(`(() => { const list = document.querySelector('[data-new-list="${tile}"]'), win = list.closest('.wz-new'); const l = list.getBoundingClientRect(), w = win.getBoundingClientRect(); list.scrollTop = list.scrollHeight; const rows = [...list.querySelectorAll('li > button:first-child')]; const last = rows[rows.length - 1].getBoundingClientRect(); const hit = document.elementFromPoint(last.left + last.width / 2, last.top + last.height / 2);
          return { list: [Math.round(l.top), Math.round(l.bottom)], win: [Math.round(w.top), Math.round(w.bottom)], inside: l.top >= w.top - 1 && l.bottom <= w.bottom + 1 && l.bottom <= innerHeight + 1, reach: !!hit && rows[rows.length - 1].contains(hit), tall: Math.round(l.height) }; })()`);
        if (!got.inside || !got.reach || got.tall < 100) bad.push({ tile, ...got });
        await ev(`document.querySelector('[data-new-more="${tile}"]').click(); true`);
        await sleep(200);
      }
      ok(`${tag} every tile's list (${tiles.length}) stands inside the window and its last row can be pressed`, tiles.length >= 4 && bad.length === 0, bad);
    }
  }, process.env.WR_DIST ? { dist: path.resolve(process.env.WR_DIST) } : undefined);
} catch (e) { fails += 1; console.log('FAIL  the run: ' + (e?.stack || e)); }
console.log(`VERIFY: ${fails || !count ? 'FAIL' : 'PASS'} (${count - fails}/${count})`);
process.exitCode = fails || !count ? 1 : 0;
