// WHAT A POET'S VISIT FOUND IN NOMAD, MENDED (NOMAD, Dec 25; Fable, 1:38 pm: "mend it yourself when it is a fault or a plain slip and under twenty lines ... with its check").
//   W1  the ring round an open sign in the rail stands clear of the word under it, and that word has the ink of its neighbors, night and day, at 1366 and at 2560
//   W2  an empty Title Page offers its layouts in all four looks, and none of the sheet's own words stands under a button; the first key puts the buttons away and brings the words back
//   W3  no dot hangs after her words at the foot when no page is counted
//   W4  a poem's line number has the full strength of Nomad's quiet words
//   W5  "5 Hidden" in the Text menu reads at 4.5, night and day
//   W6  the cross in Find has no blue in it by day
//   W7  no box is drawn round the title page's address in Nomad
// Control: in Machina the same press opens the same menu, and Nomad's ring is not drawn.
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1', WS_RAIL_GROWS: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const { at, rooms } = await import('../frames/nomad-land-frames.mjs');
const { menuAt } = await import('../menu-at.mjs');
const { readWords, under } = await import('../word-meter.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify;
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got).slice(0, 900)}`}`); };
const RING = `(() => { const i = document.querySelector('.wz-reorg-rail [data-category="reorg-docs"]'), n = document.querySelector('.wz-reorg-rail [data-category="settings"] .wz-strip-label'); if (!i) return null; const g = i.querySelector('.wz-strip-glyph'), l = i.querySelector('.wz-strip-label'), s = getComputedStyle(g, '::after'), gr = g.getBoundingClientRect(), lr = l.getBoundingClientRect(), fs = parseFloat(getComputedStyle(l).fontSize), sc = s.scale === 'none' ? 1 : parseFloat(s.scale), drawn = s.content !== 'none' && +s.opacity > 0.9;
  return { open: i.getAttribute('aria-expanded') === 'true' || i.classList.contains('active'), drawn, foot: gr.top + gr.height / 2 + parseFloat(s.height) * sc / 2, caps: lr.top + (lr.height - fs * 0.7) / 2, ink: getComputedStyle(l).color, next: n && getComputedStyle(n).color }; })()`;
try {
  await withHarness(async (app) => {
    const open = async (W) => { const p = await app.evalJs(`(() => { const r = document.querySelector('.wz-reorg-rail [data-category="reorg-docs"]').getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + 14) }; })()`); await app.mouseMove(p.x + 40, p.y + 60); await sleep(60); await app.mouseMove(p.x, p.y); await sleep(90); await app.mouseDown(p.x, p.y); await sleep(90); await app.mouseUp(p.x, p.y); await sleep(700); await app.mouseMove(Math.round(W / 2), 8); await sleep(900); return app.evalJs(RING); };
    for (const [W, H] of [[1366, 768], [2560, 1250]]) { await app.emulateDpr(1, W, H); await rooms(app); const got = [];
      for (const tone of ['dark', 'light']) { await at(app, '#/page/zp', tone); got.push({ tone, ...(await open(W)) }); }
      ok(`[${W}] W1 the open sign's ring ends at least 1 px above its word, and the word has its neighbors' ink, night and day`, got.length === 2 && got.every((g) => g.open && g.drawn && g.foot + 1 <= g.caps && !!g.next && g.ink === g.next), got); }
    await app.evalJs("localStorage.setItem('wrizo-theme', 'machina'); null"); await app.reload(); await app.waitFor("!document.querySelector('.wz-splash')", { label: 'Machina', timeout: 25000 }).catch(() => {}); await sleep(2500);
    const m = await open(2560); ok('control: in Machina the same press opens the same menu, and no ring of Nomad\'s is drawn', !!m && m.open && !m.drawn && (await app.evalJs("document.documentElement.getAttribute('data-theme')")) === 'machina', m);
    // W2, W3, W7: the first Page of a collection
    const SHEET = "(() => { const box = (e) => { const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom }; }, on = (a, b) => a.l < b.r && a.r > b.l && a.t < b.b && a.b > b.t, bs = [...document.querySelectorAll('[data-template-pick]')], own = [...document.querySelectorAll('.wz-ts-contact, .wz-ts-words, .wz-ts-title, .wz-ts-by, .wz-ts-author')], seen = own.filter((e) => getComputedStyle(e).visibility !== 'hidden'), c = document.querySelector('.wz-ts-contact'), cs = c && getComputedStyle(c), foot = document.querySelector('.desk-frame-instrument .mode-pmeta > span'); return { theme: document.documentElement.getAttribute('data-theme'), buttons: bs.length, own: own.length, seen: seen.length, under: seen.filter((e) => bs.some((b) => on(box(b), box(e)))).map((e) => e.className), focus: document.activeElement === c, line: cs && [cs.outlineStyle, cs.outlineWidth], foot: foot ? foot.innerText.trim() : null }; })()";
    for (const theme of ['nomad', 'machina', 'plateau', 'flux']) { await app.emulateDpr(1, 1366, 768); await rooms(app);
      await app.evalJs(`(() => { const W = window; W.wrizoCreateJournalPage({ id: 'tp', text: '', createdAt: '2026-04-09T00:00:00.000Z', source: 'page', origin: 'loose' }); W.wrizoPatchEntry('tp', { pageSettings: { template: 'title', name: 'Title Page' } }); localStorage.setItem('wrizo-mode-page-tp', 'drafting'); localStorage.setItem('wrizo-theme', '${theme}'); W.wrizoFlushNow(); return true; })()`);
      if (theme === 'nomad') await at(app, '#/page/tp', 'dark'); else { await app.evalJs("history.replaceState(null, '', '/?reorg=1#/page/tp'); null"); await app.reload(); await app.waitFor("!document.querySelector('.wz-splash')", { label: theme, timeout: 25000 }).catch(() => {}); await sleep(3000); }
      const a = await app.evalJs(SHEET); await app.typeKeys('M'); await sleep(900); const b = await app.evalJs(SHEET);
      ok(`[${theme}] W2 an empty Title Page: its layouts stand over none of its own words, and the first key brings the words back`, a.theme === theme && a.buttons === 4 && a.own === 5 && a.under.length === 0 && b.buttons === 0 && b.seen === 5, { a, b });
      if (theme === 'nomad') { ok('W3 no dot hangs after her words at the foot', !!a.foot && /word/.test(a.foot) && !/·$/.test(a.foot), a.foot); ok("W7 no box is drawn round the title page's address", a.focus && (a.line[0] === 'none' || a.line[1] === '0px'), a); } }
    // W4 to W6: a poem, its Text menu, and Find
    await rooms(app); await app.evalJs(`(() => { const W = window; W.wrizoCreateJournalPage({ id: 'po', text: ${J(['Eleven lamps along the wall,', 'and one she would not name.', 'She lit them in the order of the drowned', 'and put them out the same.', '', 'The water asked her for the twelfth.', 'She said the wall was long.'].join('\n'))}, createdAt: '2026-04-09T00:00:00.000Z', source: 'page', origin: 'loose' }); W.wrizoPatchEntry('po', { pageSettings: { menuType: 'poem', lineNumbers: true } }); localStorage.setItem('wrizo-mode-page-po', 'drafting'); W.wrizoFlushNow(); return true; })()`);
    const w4 = [], w5 = []; let w6 = null;
    for (const tone of ['dark', 'light']) { await at(app, '#/page/po', tone);
      w4.push(await app.evalJs("(() => { const p = document.createElement('i'); p.style.color = 'var(--nomad-muted)'; document.body.append(p); const quiet = getComputedStyle(p).color; p.remove(); const r = document.querySelector('.forward-only-editor[data-verse-numbers] .wz-row[data-verse]'), s = r && getComputedStyle(r, '::before'); return s && { n: s.content, opacity: s.opacity, color: s.color, quiet }; })()"));
      const open = await menuAt(app, 'left', 'text'); await app.mouseMove(683, 8); await sleep(700); const w = (await readWords(app)).filter((q) => /Hidden/.test(q.word)); w5.push({ tone, open, seen: w.length, low: under(w).map((q) => [q.word, q.most]) }); }
    const p = await app.evalJs(`(() => { const r = document.querySelector('.wz-reorg-rail [data-category="reorg-docs"]').getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + 14) }; })()`); await app.mouseMove(p.x, p.y); await sleep(90); await app.mouseDown(p.x, p.y); await sleep(90); await app.mouseUp(p.x, p.y); await sleep(1200);
    await app.evalJs("document.querySelector('.wz-one-find input')?.focus(); null"); await app.typeKeys('water'); await sleep(700);
    const box = await app.evalJs("(() => { const e = document.querySelector('.wz-one-find input'); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.right - 34, y: r.top, w: 34, h: r.height, v: e.value }; })()");
    if (box) { const shot = await app.cdp('Page.captureScreenshot', { format: 'png' }); w6 = { said: box.v, ...(await app.evalJs(`(async () => { const i = new Image(); i.src = 'data:image/png;base64,${shot.data}'; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d'); g.drawImage(i, 0, 0); const d = g.getImageData(${Math.round(box.x)}, ${Math.round(box.y)}, ${Math.round(box.w)}, ${Math.round(box.h)}).data; let blue = 0, dark = 0; for (let k = 0; k < d.length; k += 4) { if (d[k + 2] > d[k] + 24) blue += 1; if (d[k] + d[k + 1] + d[k + 2] < 420) dark += 1; } return { blue, dark }; })()`)) }; }
    ok("W4 a poem's line number is as strong as Nomad's quiet words, night and day", w4.length === 2 && w4.every((g) => !!g && /5/.test(g.n) && g.opacity === '1' && g.color === g.quiet), w4);
    ok('W5 "Hidden" in the Text menu reads at 4.5, night and day', w5.length === 2 && w5.every((g) => g.open && g.seen > 0 && g.low.length === 0), w5);
    ok('W6 the cross in Find is drawn, and nothing in it is blue by day', !!w6 && w6.said === 'water' && w6.blue === 0 && w6.dark > 8, w6);
  });
} catch (e) { ok('the run ended', false, String(e).slice(0, 300)); }
console.log(`NOMAD-WALK-DEC25 VERIFY: ${fails ? 'FAIL' : 'PASS'} - ${count - fails} of ${count}`);
process.exitCode = fails ? 1 : 0;
