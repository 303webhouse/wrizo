// A CARD'S WINDOW WEARS THE TEXT MENU'S FIRST TWO LINES (EXPORT; Fable, Dec 25, 4:11 am: its old box of letters, "Styling, Selection, Whole card", "should be the Text menu's first two lines").
// Machina, Arbor and Flux at 2560 and 1366, on a plain Card and on a Person's (the wide one):
//   CT1  Aa opens a box with the row of Aa's and the row of eight, then her face and size; no "Styling" head, no Selection / Whole card buttons
//   CT2  the box stands beside the Card, inside the window, over none of it, and nothing in it lies over anything else
//   CT3  the big Aa makes her line a heading and wears its line; the plain Aa takes it off
//   CT4  B on a highlighted word marks it, and B is lit
//   CT5  her face opens with her Card's first line in each face; a pick with nothing highlighted is the whole Card's
//   CT6  + sizes the whole Card when nothing is highlighted
//   CT7  a picture names itself under the pointer
//   CT8  the Board behind draws her heading
//   CT9  Nomad keeps its own box
// Pictures: WS_FRAMES=<folder>
import fs from 'node:fs';
import path from 'node:path';
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify, AT = '2026-04-01T00:00:00.000Z', FRAMES = process.env.WS_FRAMES || (process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : '');
if (FRAMES) fs.mkdirSync(FRAMES, { recursive: true });
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got).slice(0, 700)}`}`); };
const card = (id, text, x, y, more = {}) => ({ id, kind: 'text', x, y, w: 0.18, h: 0.12, z: 1, text, updatedAt: AT, sizedByHand: true, ...more });
// SUCCESSOR (FIX, Jan 1: L137, a note's first line is its name, in its own field; the seeded note gets a name line, so the words below are the ones this file works on). The old line:
//> const CARDS = [card('boat', 'The Ninth Boat\nIt left on time. It was the only one that did.', 0.12, 0.08), card('maren', 'Maren Oake\nShe counts the hulls.', 0.42, 0.08, { cardKind: 'person' })];
const CARDS = [card('boat', 'Harbour\nThe Ninth Boat\nIt left on time. It was the only one that did.', 0.12, 0.08), card('maren', 'Maren Oake\nShe counts the hulls.', 0.42, 0.08, { cardKind: 'person' })];
const PIECES = '[data-aa-row] > button, [data-eight] button, [data-font-line] .wz-type-face, [data-font-line] .wz-type-step, [data-font-line] .wz-type-num';
const SEE = `(() => {
  const w = document.querySelector('.board-popup'), d = w?.querySelector('.board-popup-dock'), e = w?.querySelector('.board-popup-editor');
  const vis = (x) => !!x && x.getClientRects().length > 0 && getComputedStyle(x).visibility !== 'hidden';
  const R = (x) => { if (!x) return null; const r = x.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height }; };
  const all = (s) => d ? [...d.querySelectorAll(s)].filter(vis) : [];
  const pieces = all(${J(PIECES)}).map((x) => x.getBoundingClientRect());
  let over = 0, out = 0;
  if (d) { const q = d.getBoundingClientRect(); pieces.forEach((a, i) => { if (a.left < q.left - 1 || a.right > q.right + 1) out += 1; for (const b of pieces.slice(i + 1)) if (a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1) over += 1; }); }
  return {
    open: !!d, lines: !!d && d.matches('[data-text-lines]'), aas: all('[data-aa-row] > button').length, eight: all('[data-eight] button').length, face: all('[data-font-line] .wz-type-face').length,
    steps: all('[data-font-line] .wz-type-step').length, head: !!d?.querySelector('.board-popup-dock-h'), scopes: all('.wz-type-scope, .reorg-v2-scope').length,
    box: R(d), card: R(w), words: R(e), vw: innerWidth, vh: innerHeight, over, out,
    aa: d?.querySelector('.reorg-aa[data-on="true"]')?.getAttribute('data-size') || null, on: all('[data-eight] button[data-on="true"]').map((b) => b.getAttribute('aria-label')),
    text: e?.textContent ?? null, fs: e ? parseFloat(getComputedStyle(e).fontSize) : null, ff: e ? getComputedStyle(e).fontFamily : null,
  };
})()`;
try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js), see = () => ev(SEE);
    const rectOf = (sel, at = 0) => ev(`(() => { const e = [...document.querySelectorAll(${J(sel)})][${at}]; if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return r.width > 0 ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()`);
    const press = async (sel, at = 0, wait = 600) => { const p = await rectOf(sel, at); if (!p) return false; await app.mouseMove(p.x, p.y); await sleep(30); await app.mouseDown(p.x, p.y); await sleep(30); await app.mouseUp(p.x, p.y); await sleep(wait); return true; };
    const esc = async () => { for (const type of ['rawKeyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }); await sleep(800); };
    const shot = async (name) => { if (FRAMES) fs.writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from(await app.screenshot(), 'base64')); };
    // her caret in a word (or the word highlighted), as a press or a drag leaves it
    const put = async (needle, whole = false) => { const did = await ev(`(() => { const e = document.querySelector('.board-popup-editor'); if (!e) return false; e.focus(); const tw = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); let n; while ((n = tw.nextNode())) { const i = n.textContent.indexOf(${J(needle)}); if (i >= 0) { const r = document.createRange(); r.setStart(n, i + ${whole ? 0 : 1}); r.setEnd(n, i + ${whole ? needle.length : 1}); const s = getSelection(); s.removeAllRanges(); s.addRange(r); return true; } } return false; })()`); await sleep(350); return did; };
    const seed = async (theme, W, H, extra = '') => {
      await app.emulateDpr(1, W, H); await app.goto('/');
      await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null");
      await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoTheme", { label: 'the seams', timeout: 30000 }).catch(() => {});
      await ev(`(() => { const W = window; ${extra} W.wrizoTheme.set(${J(theme)}); const d = W.wrizoCreateDrawer('Fiction'), p = W.wrizoCreateProject('The Salt Road', 'creative'); W.wrizoSetProjectDrawer(p.id, d.id); W.wrizoCreateJournalPage({ id: 'ct-1', text: 'Ideas', pageType: 'board', boxes: ${J(CARDS)}, createdAt: '${AT}', source: 'page', origin: 'project', projectId: p.id }); W.wrizoFlushNow(); return true; })()`);
      await ev("history.replaceState(null, '', '/?reorg=1#/page/ct-1'); null"); await app.reload(); await app.waitFor("!document.querySelector('.wz-splash') && !!document.querySelector('[data-box-id=\"boat\"]')", { label: 'the Board', timeout: 30000 }).catch(() => {}); await sleep(2200);
    };
    const openCard = async (id) => {
      const spot = await ev(`(() => { const e = document.querySelector('[data-box-id="${id}"]'); if (!e) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height * 0.7) }; })()`);
      if (!spot) return false;
      await app.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: spot.x, y: spot.y });
      for (const n of [1, 2]) for (const type of ['mousePressed', 'mouseReleased']) await app.cdp('Input.dispatchMouseEvent', { type, x: spot.x, y: spot.y, button: 'left', clickCount: n });
      await sleep(1300);
      return ev("!!document.querySelector('.board-popup-editor')");
    };
    const beside = (s) => !!s.box && !!s.card && s.box.r <= s.card.l + 2 && s.box.l >= 0 && s.box.t >= 0 && s.over === 0 && s.out === 0;
    for (const [W, H] of [[2560, 1250], [1366, 768]]) for (const [theme, look] of [['machina', 'Machina'], ['plateau', 'Arbor'], ['flux', 'Flux']]) {
      const tag = `[${look} ${W}]`, name = (s) => `card-text-${theme}-${W}-${s}`;
      try {
        await seed(theme, W, H);
        const opened = await openCard('boat');
        const shut = await see(); await press('.board-popup-dock-grip'); const s = await see(); await shot(name('open'));
        ok(`${tag} CT1 Aa opens the two lines, her face and size, with no "Styling" head and no Selection / Whole card`, opened && !shut.open && s.open && s.lines && s.aas === 6 && s.eight === 8 && s.face === 1 && s.steps === 2 && !s.head && s.scopes === 0, { opened, before: shut.open, lines: s.lines, aas: s.aas, eight: s.eight, face: s.face, steps: s.steps, head: s.head, scopes: s.scopes });
        ok(`${tag} CT2 the box stands beside the Card, inside the window, and nothing in it lies over anything`, beside(s), { box: s.box, card: s.card, over: s.over, out: s.out });

        await put('Ninth'); await press('.board-popup-dock [data-aa-row] [data-size="h1"]'); const h = await see(); await shot(name('heading'));
        await put('Ninth'); await press('.board-popup-dock [data-aa-row] [data-size="para"]'); const p = await see();
        await put('Ninth'); await press('.board-popup-dock [data-aa-row] [data-size="h1"]'); const h2 = await see();
        ok(`${tag} CT3 the big Aa makes her line a heading and wears its line; the plain Aa takes it off`, /^# The Ninth Boat/.test(h.text || '') && h.aa === 'h1' && /^The Ninth Boat/.test(p.text || '') && p.aa === 'para' && /^# /.test(h2.text || ''), { h: [h.text?.slice(0, 20), h.aa], p: [p.text?.slice(0, 20), p.aa], again: h2.text?.slice(0, 20) });

        // the buttons' names carry their keys, "Bold (Ctrl+B)". B lights by her caret, as the Page's menu does (the character to its left)
        await put('time', true); await press('.board-popup-dock [data-eight] [aria-label^="Bold"]'); const b0 = await see();
        await put('time'); const b = await see();
        ok(`${tag} CT4 B marks the highlighted word, and is lit with her caret in it`, (b0.text || '').includes('**time**') && b.on.some((n) => n.startsWith('Bold')), { text: b0.text, on: b.on });

        await put('left'); await press('.board-popup-dock [data-font-line] .wz-type-face'); const list = await ev("(() => [...document.querySelectorAll('.board-popup-dock [data-font-line] .wz-type-row')].map((r) => [r.textContent.trim(), r.getAttribute('data-sample')]))()"); await shot(name('faces')); const shown = await see();
        const idx = (list || []).findIndex(([n]) => n === 'Courier Prime');
        if (idx >= 0) await press('.board-popup-dock [data-font-line] .wz-type-row', idx, 900);
        const f = await see();
        ok(`${tag} CT5 her faces show her Card's first line, the box stays inside the window, and a pick with nothing highlighted is the whole Card's`, !!list && list.length > 3 && list.every(([, x]) => x === 'The Ninth Boat') && !!shown.box && shown.box.t >= 0 && shown.box.b <= shown.vh && idx >= 0 && /Courier Prime/.test(f.ff || ''), { rows: list?.slice(0, 3), box: shown.box, vh: shown.vh, idx, ff: f.ff });

        await press('.board-popup-dock [data-font-line] .wz-type-face', 0, 400); const listShut = await ev("(() => { const u = document.querySelector('.board-popup-dock [data-font-line] .wz-type-list'); return !u || u.hidden; })()");
        if (!listShut) await press('.board-popup-dock [data-font-line] .wz-type-face', 0, 400);
        await put('left'); const before = await see(); await press('.board-popup-dock [data-font-line] .wz-type-step', 1, 900); const after = await see();
        ok(`${tag} CT6 + sizes the whole Card when nothing is highlighted`, after.fs > before.fs, [before.fs, after.fs]);

        const bp = await rectOf('.board-popup-dock [data-eight] [aria-label^="Italic"]'); if (bp) { await app.mouseMove(bp.x, bp.y); await sleep(500); }
        const tip = await ev("document.querySelector('[data-ink-pop]')?.textContent || ''");
        ok(`${tag} CT7 a picture names itself under the pointer`, !!bp && tip.startsWith('Italic'), { at: bp, tip });

        await esc(); const drawn = await ev("(() => { const e = document.querySelector('[data-box-id=\"boat\"]'); return { h1: !!e?.querySelector('.md-h1'), popup: !!document.querySelector('.board-popup') }; })()");
        ok(`${tag} CT8 the Board behind draws her heading`, drawn.h1 && !drawn.popup, drawn);

        // the wide Card: a Person's, with her fields beside her words
        const wide = await openCard('maren'); await press('.board-popup-dock-grip'); const m = await see(); await shot(name('person'));
        ok(`${tag} CT2b beside a Person's wide Card too, inside the window, nothing over anything`, wide && m.lines && m.aas === 6 && m.eight === 8 && beside(m), { wide, lines: m.lines, box: m.box, card: m.card, over: m.over, out: m.out });
        await esc();
      } catch (e) { ok(`${tag} ran to its end`, false, String(e).slice(0, 300)); }
    }
    await seed('nomad', 2560, 1250, "localStorage.setItem('wrizo-nomad', '1'); localStorage.setItem('wrizo-nomad-doors-named', '1');");
    const z = await openCard('boat'); await press('.board-popup-dock-grip'); const n = await see(); await shot('card-text-nomad-2560-open');
    // SUCCESSOR (FIX, Jan 1: Fable's l137-5: Nomad's note has the same two lines now, with no Styling head). The old line:
    //> ok('CT9 Nomad keeps its own box', z && n.open && !n.lines && n.head, { z, open: n.open, lines: n.lines, head: n.head });
    ok('CT9 the note on Nomad has the same two lines', z && n.open && n.lines && !n.head, { z, open: n.open, lines: n.lines, head: n.head });
  });
} catch (e) { ok('the run ended', false, String(e).slice(0, 300)); }
console.log(`EXPORT-CARD-TEXT-DEC25 VERIFY: ${fails ? 'FAIL' : 'PASS'} - ${count - fails} of ${count}`);
process.exitCode = fails ? 1 : 0;
