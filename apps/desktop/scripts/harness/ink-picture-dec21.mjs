// THE INK TAB'S COLOUR ROW, I3: A SWATCH FROM A PICTURE (Nick, Dec 21, "a nice feature"; Fable 3:35 and 3:48 pm: both doors, "the picture stays on her device; only the colour is kept"). Red first.
//   D1  in the "New Swatch" window (the hex field), beside Use and Keep, a worded button "From a Picture..." in the same button style, on screen; Mine's two doors stay two (Fable, Dec 21, 5:49 pm)
//   D2  a picture she chooses opens the window: the picture on a canvas (not bigger than it was), and its colours as suggestions: three bands (red, blue, gold) give exactly those three
//   D3  pressing a suggestion KEEPS it in Mine (the Shelf here), says so in a line, and the window stays open; pressing it again says it is already kept and keeps nothing more
//   D4  a click on the picture takes the colour there (the gold band) and keeps it
//   D5  only the colour is kept: the swatch is {id, hex, at} and nothing else, no file was added to her files, no picture bytes are in the stored data
//   D6  the window is over the page, not part of it: the page's rect is the same open as shut, the same words are there after, and Done and Escape each close it
//   D7  a file that is not a picture says so in one line and opens nothing
//   D8  at 24 swatches the door is off, as New Swatch is
//   D9  the other door: a Photo Card's right-click on a Board offers "Make a swatch from this picture" (a card with no picture does not); it opens the same window on the card's own picture, and a press keeps the colour in the Board's home
//   D10 (Fable, Dec 22, 9:25 am) a Photo Card whose picture cannot be had (no address for it) opens the window in its failed state, with its one line, not nothing
//   D11 Done and Escape give focus back to where she was, as HelpPop does
//   D12 the window is 720 wide from 1920 up, and draws a picture at up to 640 on its long side; under 1920 as it was (420 wide, 480)
//   D9 words (same day): the Card's menu says "Make a Swatch...", and the window's title "Swatch from a Picture"
// THE REAL APP, a real mouse. Run: node scripts/harness/ink-picture-dec21.mjs   (from apps/desktop; dist-web built)
import fs from 'node:fs';
process.env.WS_REORG = '1';
process.env.WS_ARBOR2 = 'default';
process.env.WS_MACHINA2 = 'default';
process.env.WS_FLUX3 = 'default';
const { withHarness } = await import('../runtime-verify.mjs');
const THEMES = ['machina', 'flux', 'plateau'];
const PAGE = fs.readFileSync(new URL('./visual-ink/page.js', import.meta.url), 'utf8');
const PAGE3 = fs.readFileSync(new URL('./visual-ink/page-1a3.js', import.meta.url), 'utf8');
const checks = [];
let theme = '';
const ok = (called, pass, detail = '') => mark(`[${theme}] ${called}`, pass, detail);
const mark = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${typeof detail === 'string' ? detail : JSON.stringify(detail)}]` : ''}`); };
// a missing control is a RED check, not a crash: a page exception reads as null and the verdict line still prints
const run = (app, js) => app.evalJs(`(async () => { ${js} })()`).catch((e) => { console.log('  (page: ' + String(e.message).slice(0, 90) + ')'); return null; });
const WORDS = 'The coat stayed on the seat.';

await withHarness(async (app) => {
  for (theme of THEMES) {
    await app.goto('/');
    await app.evalJs("localStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1')");
    await app.reload();
    await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk before fixture' });
    await app.emulateDpr(1, 1366, 768);
    await app.evalJs(PAGE);
    await app.evalJs(PAGE3);
    const worn = await run(app, `window.wrizoTheme && window.wrizoTheme.set(${JSON.stringify(theme)}); await window.__vi.sleep(300); return document.documentElement.getAttribute('data-theme');`);
    ok('T the page wears the theme asked for', worn === theme, { worn });

    // two Projects, one with 24 swatches (D), made through the app's seams, then the Desk
    const made = (await run(app, `
      const p1 = window.wrizoCreateProject('Tidebreak'), p2 = window.wrizoCreateProject('Saltmarsh'), p3 = window.wrizoCreateProject('Full House');
      const many = Array.from({ length: 24 }, (_, i) => ({ id: 'f' + i, hex: '#' + (0x200000 + i * 4099).toString(16).toUpperCase().padStart(6, '0'), at: '2026-12-21T09:00:' + String(i).padStart(2, '0') + '.000Z' }));
      window.wrizoPatchProject(p3.id, { docSettings: { swatches: many } });
      return { p1: p1.id, p2: p2.id, p3: p3.id };`)) ?? {};
    const stored = () => run(app, `
      window.wrizoFlushNow && window.wrizoFlushNow(); await window.__vi.sleep(150);
      const projects = JSON.parse(localStorage.getItem('writer-studio-projects') || '[]');
      const entries = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]');
      const shelf = entries.find((e) => e.pageType === 'board' && (e.boxes || []).some((b) => b.kind === 'board-meta' && b.systemKind === 'shelf'));
      const meta = shelf && shelf.boxes.find((b) => b.kind === 'board-meta');
      const of = (id) => { const p = projects.find((x) => x.id === id); return (p && p.docSettings && p.docSettings.swatches) || []; };
      return { shelf: (meta && meta.inkSwatches) || [], p1: of(${JSON.stringify(made.p1)}), p2: of(${JSON.stringify(made.p2)}), p3: of(${JSON.stringify(made.p3)}) };`);
    const liveHexes = (list) => list.filter((s) => !s.gone).map((s) => s.hex).sort();
    const open = async (home) => {
      await run(app, `await window.__vi3.buildPage(${JSON.stringify(theme)}, ${JSON.stringify(WORDS)}, ${JSON.stringify(home)}); await window.__vi.sleep(900); await window.__vi3.inkOnPaper(); await window.__vi.sleep(500);
        const door = document.querySelector('.wz-ink-studio'); if (door && door.getAttribute('aria-expanded') !== 'true') { door.click(); await window.__vi.sleep(300); }
        const row = document.querySelector('[data-ink-row="colour"]'); if (row && row.getAttribute('aria-expanded') !== 'true') { row.click(); await window.__vi.sleep(400); }`);
    };
    const view = () => run(app, `const q = (s) => [...document.querySelectorAll(s)]; return {
      palette: q('[data-ink-chips="palette"] [data-chip]').length, greys: q('[data-ink-chips="greys"] [data-chip]').length,
      mine: q('[data-ink-chips="mine"] [data-chip]').map((e) => e.getAttribute('data-chip')), add: (() => { const b = document.querySelector('[data-mine-add]'); return b ? { off: b.disabled } : null; })(),
      full: (document.querySelector('[data-mine-full]') || {}).textContent || null, customOpen: !!document.querySelector('[data-colour-custom]'), keep: !!document.querySelector('[data-colour-keep]') };`);
    const press = (sel) => run(app, `const e = document.querySelector(${JSON.stringify(sel)}); if (!e) return false; e.click(); await window.__vi.sleep(450); return true;`);
    const J = JSON.stringify;

    // a picture made here: three bands, red | blue | gold, 90 x 30, as a PNG file and as the bytes a Photo Card's address would give
    const PNG = `const c = document.createElement('canvas'); c.width = 90; c.height = 30; const x = c.getContext('2d');
      x.fillStyle = '#D83A34'; x.fillRect(0, 0, 30, 30); x.fillStyle = '#2D7FD3'; x.fillRect(30, 0, 30, 30); x.fillStyle = '#F2C230'; x.fillRect(60, 0, 30, 30);
      const blob = await new Promise((r) => c.toBlob(r, 'image/png'));`;
    const choose = (kind) => run(app, `${PNG}
      const file = ${kind === 'text' ? "new File(['hello'], 'note.txt', { type: 'text/plain' })" : "new File([blob], 'bands.png', { type: 'image/png' })"};
      const input = document.querySelector('[data-mine-picture-file]'); if (!input) return false;
      const dt = new DataTransfer(); dt.items.add(file); input.files = dt.files; input.dispatchEvent(new Event('change', { bubbles: true }));
      await window.__vi.sleep(1200); return true;`);
    const win = () => run(app, `const w = document.querySelector('[data-picture-swatch]'); if (!w) return null; const cv = w.querySelector('[data-picture-canvas]'); const b = cv.getBoundingClientRect();
      return { title: ((w.querySelector('.board-sheet-title') || {}).textContent || '').trim(), canvas: { w: cv.width, h: cv.height }, shown: { l: b.left, t: b.top, w: b.width, h: b.height }, suggest: [...w.querySelectorAll('[data-picture-suggest]')].map((e) => e.getAttribute('data-picture-suggest')).sort(), line: (w.querySelector('[data-picture-line]') || {}).textContent || '' };`);
    const pageRect = () => run(app, `const e = document.querySelector('.forward-only-editor'); if (!e) return null; const b = e.getBoundingClientRect(); return [b.left, b.top, b.width, b.height].map(Math.round).join(',') + '|' + e.innerText.trim();`);

    await open(null);
    await press('[data-mine-add]');
    const d1 = await run(app, `const q = (s) => document.querySelector(s); const r = (e) => { if (!e) return null; const b = e.getBoundingClientRect(); return { l: Math.round(b.left), t: Math.round(b.top), w: Math.round(b.width), h: Math.round(b.height) }; };
      const p = q('[data-mine-picture]'), grp = q('[data-colour-custom-row]'), a = q('[data-colour-keep]'), bring = q('[data-mine-bring]'), doors = [...document.querySelectorAll('[data-mine-doors] button')].length;
      return { text: p && p.textContent.trim(), cls: p && p.className, doors, same: !!p && !!a && p.className === a.className, inGroup: !!(p && grp && grp.contains(p)), rp: r(p), rg: r(grp), ra: r(a), rb: r(bring), off: !!(p && p.disabled) };`) ?? {};
    // PARKED (Fable, Dec 24, L117: Three Colors' die is the third door beside New Swatch). As it stood:
    //>ok('D1: in the New Swatch window, beside Use and Keep, a worded button "From a Picture..." in the same style, on and on screen; Mine still has its two doors', d1.text === 'From a Picture…' && d1.same && d1.inGroup && d1.doors === 2 && d1.off === false && !!d1.rp && !!d1.rg && d1.rp.l >= d1.rg.l - 1 && d1.rp.l + d1.rp.w <= d1.rg.l + d1.rg.w + 2, d1);
    // SUCCESSOR (Fable, Jan 1, 2027: no "a" in the app's menus; Nick, 12:05 am). The old line, verbatim:
    //> ok('D1: in the New Swatch window, beside Use and Keep, a worded button "From a Picture..." in the same style, on and on screen; Mine has its three doors', d1.text === 'From a Picture…' && d1.same && d1.inGroup && d1.doors === 3 && d1.off === false && !!d1.rp && !!d1.rg && d1.rp.l >= d1.rg.l - 1 && d1.rp.l + d1.rp.w <= d1.rg.l + d1.rg.w + 2, d1);
    ok('D1: in the New Swatch window, beside Use and Keep, a worded button "From a Picture..." in the same style, on and on screen; Mine has its three doors', d1.text === 'From Picture…' && d1.same && d1.inGroup && d1.doors === 3 && d1.off === false && !!d1.rp && !!d1.rg && d1.rp.l >= d1.rg.l - 1 && d1.rp.l + d1.rp.w <= d1.rg.l + d1.rg.w + 2, d1);
    const before = await pageRect();
    await run(app, "document.querySelector('[data-mine-picture]')?.focus(); return null;");
    const opened = await choose('png');
    const w1 = await win();
    ok('D2: a picture she chooses opens the window: the picture on a canvas as big as it was (90 x 30), and its three colours as suggestions', opened === true && !!w1 && w1.canvas.w === 90 && w1.canvas.h === 30 && J(w1.suggest) === J(['#2D7FD3', '#D83A34', '#F2C230']), w1);
    const during = await pageRect();
    ok('D6a: the page is where it was while the window is open (its rect and its words)', !!before && before === during, { before, during });
    await run(app, "document.querySelector('[data-picture-suggest=\"#D83A34\"]').click(); await window.__vi.sleep(400);");
    const w2 = await win(), s1 = (await stored()) ?? { shelf: [] };
    ok('D3a: pressing a suggestion keeps it in Mine (the Shelf here), says so, and the window stays open', !!w2 && /Kept #D83A34\./.test(w2.line) && liveHexes(s1.shelf).join() === '#D83A34', { line: w2 && w2.line, shelf: s1.shelf });
    await run(app, "document.querySelector('[data-picture-suggest=\"#D83A34\"]').click(); await window.__vi.sleep(400);");
    const w3 = await win(), s2 = (await stored()) ?? { shelf: [] };
    ok('D3b: pressing it again says it is already kept and keeps nothing more', !!w3 && /already kept/.test(w3.line) && s2.shelf.length === 1, { line: w3 && w3.line, n: s2.shelf.length });
    await run(app, `const cv = document.querySelector('[data-picture-canvas]'); const b = cv.getBoundingClientRect(); cv.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: b.left + b.width * 0.83, clientY: b.top + b.height * 0.5 })); await window.__vi.sleep(400);`);
    const w4 = await win(), s3 = (await stored()) ?? { shelf: [] };
    ok('D4: a click on the picture takes the colour there (the gold band) and keeps it', !!w4 && /Kept #F2C230\./.test(w4.line) && liveHexes(s3.shelf).sort().join() === '#D83A34,#F2C230', { line: w4 && w4.line, shelf: s3.shelf });
    const d5 = await run(app, `window.wrizoFlushNow(); const all = Object.keys(localStorage).map((k) => localStorage.getItem(k) || '').join('|'); const files = window.wrizoFiles ? await window.wrizoFiles.waitingFileCount() : 0;
      return { png: /iVBOR|data:image|blob:/.test(all), files };`);
    ok('D5: only the colour is kept: each swatch is {id, hex, at} and nothing else, no file was added to her files, no picture bytes are in what is stored', s3.shelf.every((x) => Object.keys(x).sort().join() === 'at,hex,id') && !!d5 && d5.png === false && d5.files === 0, { shelf: s3.shelf, d5 });
    await run(app, "document.querySelector('[data-picture-done]').click(); await window.__vi.sleep(400);");
    const after = await pageRect(), gone = await win(), v1 = (await view()) ?? { mine: [] };
    const f1 = await run(app, "const a = document.activeElement; return !!a && a.hasAttribute('data-mine-picture');");
    ok('D11a: Done gives focus back to where she was (the From a Picture button), not the page body', f1 === true, f1);
    ok('D6b: Done closes it where she was: the page is as it was, and Mine shows the two colours she kept', gone === null && after === before && v1.mine.slice().sort().join() === '#D83A34,#F2C230', { gone, v1: v1.mine });
    await run(app, "document.querySelector('[data-mine-picture]')?.focus(); return null;");
    await choose('png');
    await app.key('Escape');
    await run(app, 'await window.__vi.sleep(400);');
    ok('D6c: Escape closes it too', (await win()) === null);
    const f2 = await run(app, "const a = document.activeElement; return !!a && a.hasAttribute('data-mine-picture');");
    ok('D11b: Escape gives focus back to where she was too', f2 === true, f2);
    await run(app, "if (!document.querySelector('[data-colour-custom-row]')) { document.querySelector('[data-mine-add]')?.click(); await window.__vi.sleep(400); } return null;");
    await choose('text');
    const d7 = await run(app, "return { window: !!document.querySelector('[data-picture-swatch]'), line: (document.querySelector('[data-mine-picture-line]') || {}).textContent || '' };") ?? {};
    ok('D7: a file that is not a picture says so in one line and opens nothing', d7.window === false && /JPEG, PNG or WebP/.test(d7.line), d7);

    // ---- D8: 24 a home
    await open({ projectId: made.p3, source: 'page', origin: 'project' });
    const d8 = await run(app, "const a = document.querySelector('[data-mine-add]'); return { addOff: !!a && a.disabled, picture: !!document.querySelector('[data-mine-picture]') };");
    ok('D8: with 24 swatches New Swatch is off, so the picture door is not on offer', !!d8 && d8.addOff === true && d8.picture === false, d8);

    // ---- D9: the other door, a Photo Card on a Board (only the first theme: the menu is the same in all)
    // D12 (Fable, Dec 22): from 1920 up the window is 720 wide and draws the picture at up to 640 on its long side; under 1920 as it was (420, 480)
    if (theme === THEMES[0]) {
      const BIG = `const c = document.createElement('canvas'); c.width = 800; c.height = 400; const x = c.getContext('2d');
        x.fillStyle = '#D83A34'; x.fillRect(0, 0, 267, 400); x.fillStyle = '#2D7FD3'; x.fillRect(267, 0, 266, 400); x.fillStyle = '#F2C230'; x.fillRect(533, 0, 267, 400);
        const blob = await new Promise((r) => c.toBlob(r, 'image/png'));`;
      for (const [w, h, wantInner, wantLong] of [[2560, 1250, 720, 640], [1366, 768, 420, 480]]) {
        await app.emulateDpr(1, w, h);
        await run(app, "await window.__vi.sleep(500); if (!document.querySelector('[data-colour-custom-row]')) { document.querySelector('[data-mine-add]')?.click(); await window.__vi.sleep(400); } return null;");
        await run(app, `${BIG}
          const input = document.querySelector('[data-mine-picture-file]'); const dt = new DataTransfer(); dt.items.add(new File([blob], 'wide.png', { type: 'image/png' })); input.files = dt.files; input.dispatchEvent(new Event('change', { bubbles: true })); await window.__vi.sleep(1500); return null;`);
        const m = await run(app, "const w = document.querySelector('[data-picture-swatch]'); if (!w) return null; const i = w.querySelector('.board-sheet-inner').getBoundingClientRect(); const c = w.querySelector('[data-picture-canvas]'); return { inner: Math.round(i.width), long: Math.max(c.width, c.height), shown: Math.round(c.getBoundingClientRect().width) };");
        ok(`D12: at ${w} the window is ${wantInner} wide and the picture is drawn at up to ${wantLong} on its long side`, !!m && Math.abs(m.inner - wantInner) <= 2 && m.long === wantLong, m);
        await run(app, "document.querySelector('[data-picture-done]')?.click(); await window.__vi.sleep(300); return null;");
      }
    }

    if (theme === THEMES[0]) {
      await app.goto('/');
      await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk before the board' });
      await app.evalJs(PAGE);
      await app.evalJs(PAGE3);
      await run(app, `${PNG}
        const real = window.fetch.bind(window);
        window.fetch = (u, o) => (String(u).includes('/api/file/stubpicture1') ? Promise.resolve(new Response(blob, { status: 200, headers: { 'content-type': 'image/png' } })) : real(u, o));
        window.wrizoCreateJournalPage({ id: 'pic-board', text: 'A board', pageType: 'board', origin: 'journal', source: 'page', createdAt: '2026-12-01T00:00:00.000Z',
          boxes: [{ id: 'pc', kind: 'text', text: 'Her caption', file: 'file:stubpicture1', x: 0.2, y: 0.2, w: 0.3, h: 0.25, z: 1 }, { id: 'tc', kind: 'text', text: 'Only words', x: 0.6, y: 0.2, w: 0.3, h: 0.1, z: 1 }, { id: 'bc', kind: 'text', text: 'Lost picture', file: 'file:short', x: 0.6, y: 0.35, w: 0.3, h: 0.1, z: 1 }] });
        window.wrizoFlushNow(); location.hash = '#/page/pic-board'; await window.__vi.sleep(2500); return null;`);
      await app.waitFor("!!document.querySelector('.board-canvas .board-box[data-box-id=\"pc\"]')", { label: 'the Photo Card', timeout: 20000 }).catch(() => {});
      const menuOf = (id) => run(app, `const el = document.querySelector('.board-canvas .board-box[data-box-id=${JSON.stringify(id)}]'); if (!el) return null; const b = el.getBoundingClientRect();
        el.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: b.left + 8, clientY: b.top + 8, button: 2 })); await window.__vi.sleep(500);
        const items = [...document.querySelectorAll('[role="menu"] [role="menuitem"]')].map((e) => e.textContent.trim()); return items;`);
      const withPicture = (await menuOf('pc')) ?? [];
      // OLD (parked; the words changed, Fable Dec 22): ok('D9a: a Photo Card\'s right-click offers "Make a swatch from this picture"', withPicture.includes('Make a swatch from this picture'), withPicture);
      // SUCCESSOR (Fable, Jan 1, 2027: no "a" in the app's menus; Nick, 12:05 am). The old line, verbatim:
      //> ok('D9a: a Photo Card\'s right-click offers "Make a Swatch…"', withPicture.includes('Make a Swatch…') && !withPicture.includes('Make a swatch from this picture'), withPicture);
      ok('D9a: a Photo Card\'s right-click offers "Make a Swatch…"', withPicture.includes('Make Swatch…') && !withPicture.includes('Make a swatch from this picture'), withPicture);
      await run(app, "document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); await new Promise((r) => setTimeout(r, 300)); return null;");
      const without = (await menuOf('tc')) ?? [];
      // OLD (parked; the words changed, Fable Dec 22): ok('D9b: a card with no picture does not', !without.includes('Make a swatch from this picture'), without);
      // SUCCESSOR (Fable, Jan 1, 2027: no "a" in the app's menus; Nick, 12:05 am). The old line, verbatim:
      //> ok('D9b: a card with no picture does not', !without.includes('Make a Swatch…'), without);
      ok('D9b: a card with no picture does not', !without.includes('Make Swatch…'), without);
      await run(app, "document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); await new Promise((r) => setTimeout(r, 300)); return null;");
      await menuOf('pc');
      // SUCCESSOR (Fable, Jan 1, 2027: no "a" in the app's menus; Nick, 12:05 am). The old line, verbatim:
      //> await run(app, "[...document.querySelectorAll('[role=\"menu\"] [role=\"menuitem\"]')].find((e) => e.textContent.trim() === 'Make a Swatch…')?.click(); await window.__vi.sleep(1500);");
      await run(app, "[...document.querySelectorAll('[role=\"menu\"] [role=\"menuitem\"]')].find((e) => e.textContent.trim() === 'Make Swatch…')?.click(); await window.__vi.sleep(1500);");
      const n0 = await run(app, "return document.querySelectorAll('.board-canvas .board-box').length;");
      const w9 = await win();
      // OLD (parked; the words changed, Fable Dec 22): ok('D9c: choosing it opens the same window on the card\'s own picture, with its three colours', !!w9 && J(w9.suggest) === J(['#2D7FD3', '#D83A34', '#F2C230']), w9);
      // SUCCESSOR (Fable, Jan 1, 2027: no "a" in the app's menus; Nick, 12:05 am). The old line, verbatim:
      //> ok('D9c: choosing it opens the same window on the card\'s own picture, with its three colours, titled "Swatch from a Picture"', !!w9 && J(w9.suggest) === J(['#2D7FD3', '#D83A34', '#F2C230']) && w9.title === 'Swatch from a Picture', w9);
      ok('D9c: choosing it opens the same window on the card\'s own picture, with its three colours, titled "Swatch from a Picture"', !!w9 && J(w9.suggest) === J(['#2D7FD3', '#D83A34', '#F2C230']) && w9.title === 'Swatch from Picture', w9);
      await run(app, "document.querySelector('[data-picture-suggest=\"#2D7FD3\"]')?.click(); await window.__vi.sleep(500);");
      const s9 = (await stored()) ?? { shelf: [] };
      ok('D9d: a press keeps the colour in the Board\'s home (the Shelf: this Board is in no Project), and the Board has no new card', liveHexes(s9.shelf).includes('#2D7FD3') && (await run(app, "return document.querySelectorAll('.board-canvas .board-box').length;")) === n0, s9.shelf);
      await run(app, "document.querySelector('[data-picture-done]')?.click(); await window.__vi.sleep(300); return null;");
      // D10: a Photo Card whose picture cannot be had (its file has no address) opens the window in its failed state, with its one line
      // the card is found and its menu asked for at its middle, up to three times (a right-click made just as a window closed can be taken by the close)
      let bcItems = [], bcInfo = null;
      // SUCCESSOR (Fable, Jan 1, 2027: no "a" in the app's menus; Nick, 12:05 am). The old line, verbatim:
      //> for (let a = 0; a < 3 && !bcItems.includes('Make a Swatch…'); a += 1) {
      for (let a = 0; a < 3 && !bcItems.includes('Make Swatch…'); a += 1) {
        await run(app, 'await window.__vi.sleep(700); return null;');
        bcInfo = await run(app, `const el = document.querySelector('.board-canvas .board-box[data-box-id="bc"]'); if (!el) return { found: false, boxes: [...document.querySelectorAll('.board-canvas .board-box')].map((e) => e.getAttribute('data-box-id')) }; const b = el.getBoundingClientRect();
          el.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: b.left + b.width / 2, clientY: b.top + b.height / 2, button: 2 })); await window.__vi.sleep(600);
          return { found: true, rect: [b.left, b.top, b.width, b.height].map(Math.round), menus: document.querySelectorAll('[role="menu"]').length, items: [...document.querySelectorAll('[role="menu"] [role="menuitem"]')].map((e) => e.textContent.trim()) };`);
        bcItems = bcInfo?.items ?? [];
      }
      // SUCCESSOR (Fable, Jan 1, 2027: no "a" in the app's menus; Nick, 12:05 am). The old line, verbatim:
      //> const bcClicked = await run(app, "const it = [...document.querySelectorAll('[role=\"menu\"] [role=\"menuitem\"]')].find((e) => e.textContent.trim() === 'Make a Swatch…'); if (!it) return false; it.click(); await window.__vi.sleep(1200); return true;");
      const bcClicked = await run(app, "const it = [...document.querySelectorAll('[role=\"menu\"] [role=\"menuitem\"]')].find((e) => e.textContent.trim() === 'Make Swatch…'); if (!it) return false; it.click(); await window.__vi.sleep(1200); return true;");
      const d10 = await run(app, "const w = document.querySelector('[data-picture-swatch]'); if (!w) return null; const f = w.querySelector('[data-picture-failed]'); const c = w.querySelector('[data-picture-canvas]'); return { line: f ? f.textContent : null, canvasHidden: !!c && (c.hidden || getComputedStyle(c).display === 'none'), suggestions: w.querySelectorAll('[data-picture-suggest]').length };");
      ok('D10: a Photo Card whose picture cannot be had opens the window in its failed state: its one line, no picture, no colours', !!d10 && /could not be read/.test(d10.line ?? '') && d10.canvasHidden === true && d10.suggestions === 0, { d10, bcInfo, bcClicked });
      await run(app, "document.querySelector('[data-picture-done]')?.click(); await window.__vi.sleep(300); return null;");
    }
  }
});

const failed = checks.filter((c) => !c.pass).length;
console.log(`\nINK-PICTURE-DEC21 VERIFY: ${failed ? `FAIL - ${failed}/${checks.length} failed` : `PASS - ${checks.length}/${checks.length}`}`);
process.exit(failed ? 1 : 0);
