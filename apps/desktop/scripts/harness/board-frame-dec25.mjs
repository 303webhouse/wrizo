// A BOARD'S TWO MENUS IN THE PAGE'S FRAME (NOMAD; piece A over VISUAL-B's strip; Fable, Dec 25, 4:00 am: "A Board still opens the OLD menus behind its new strip"). Machina, Arbor and Flux, 2560 and 1366.
//   B1  at rest: the strip on the left, two squares on the right, and neither of the old handles
//   B2  Draw opens Ink beside the strip, never over it: its word at the head, 22 px, and the ×; no tab row, no "Board" tab; Draw is lit; pressed again the menu goes and the pen is put down; so do the × and Esc
//   B3  Bring In and Feedback are the right menu's tabs: the open one lit at the menu's edge, the other changes it, the lit one shuts it, so do the × and Esc; its word at the head; no tab row, no "?" and no dot at the head
//   B4  Ctrl + [ puts her on the strip's first square, the arrows move, Enter presses; Ctrl + ] opens the last right menu and shuts it
//   B5  an opened Card's window has no handle on its side: Aa stands at its head beside the ×, reads on the window's own paper, and opens the same letters
//   B6b another view of the Board has Card, A Page and a Preset at its left, keeps its two right squares, and shows no handle (B6, no strip there, is parked)
//   B7  with No AI on there is no Feedback square, and Bring In still opens
//   B8b Nomad has the same strip, the same two squares and no handle (B8, its own ways in, is parked)
// Pictures: WS_FRAMES=<folder>
import fs from 'node:fs';
import path from 'node:path';
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify, AT = '2026-04-01T00:00:00.000Z', FRAMES = process.env.WS_FRAMES || '';
if (FRAMES) fs.mkdirSync(FRAMES, { recursive: true });
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got).slice(0, 800)}`}`); };
const near = (a, b, by = 2) => typeof a === 'number' && typeof b === 'number' && Math.abs(a - b) <= by;
const card = (id, text, x, y) => ({ id, kind: 'text', x, y, w: 0.18, h: 0.1, z: 1, text, updatedAt: AT, sizedByHand: true });
const CARDS = [card('boat', 'The Ninth Boat\nIt left on time. It was the only one that did.', 0.12, 0.08), card('ledger', 'The Ledger\nTwo numbers a night, one of them hers.', 0.38, 0.08), card('warden', 'What the Warden Knows', 0.64, 0.08), card('quay', 'The Quay\nTar, rope, and the bell.', 0.24, 0.3)];
const SEE = `(() => {
  const box = (e) => { if (!e) return null; const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden' ? { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height } : null; };
  const menu = (p, g) => { const e = document.querySelector(p), x = document.querySelector(g), open = e?.getAttribute('data-open') === 'true', h = e?.querySelector('.wz-pgedge-word');
    return { open, box: open ? box(e) : null, x: box(x), word: h && open ? h.textContent.trim() : null, fs: h ? parseFloat(getComputedStyle(h).fontSize) : null, tabs: open ? [...e.querySelectorAll('[role=tab]')].filter(box).length : 0, marks: open ? [...e.querySelectorAll('.wz-drawer-tabnotes *, .wz-tutor-dock-btn')].filter(box).length : 0 }; };
  const sq = (id) => { const e = document.querySelector('[data-board-edge="' + id + '"]'); return e ? { box: box(e), on: e.getAttribute('aria-pressed') === 'true' } : null; };
  return { strip: box(document.querySelector('[data-board-strip]')), right: box(document.querySelector('.wz-edge-right')), draw: sq('draw'), line: sq('line'), bring: sq('bring'), feedback: sq('feedback'), left: menu('.wz-sliver-panel', '.wz-sliver-grip'), menu: menu('.wz-tutor-panel', '.wz-tutor-grip'), at: document.activeElement?.getAttribute('data-board-edge') || null, stage: box(document.querySelector('.board-canvas-wrap')), edges: document.querySelectorAll('[data-edge]').length };
})()`;
try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js), see = () => ev(SEE);
    const pressAt = async (b, wait = 1100) => { if (!b) return; const x = Math.round(b.l + b.w / 2), y = Math.round(b.t + b.h / 2); await app.mouseMove(x, y); await sleep(30); await app.mouseDown(x, y); await sleep(30); await app.mouseUp(x, y); await sleep(wait); };
    const key = async (k, code, mods = 0, wait = 700) => { const enter = k === 'Enter'; for (const type of [enter ? 'keyDown' : 'rawKeyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key: k, code, modifiers: mods, windowsVirtualKeyCode: { Enter: 13, Escape: 27, ArrowDown: 40, BracketLeft: 219, BracketRight: 221 }[code] ?? 0, ...(enter && type === 'keyDown' ? { text: '\r' } : {}) }); await sleep(wait); };
    const shot = async (name) => { if (FRAMES) fs.writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from(await app.screenshot(), 'base64')); };
    const seed = async (theme, W, H, extra = '') => {
      await app.emulateDpr(1, W, H); await app.goto('/');
      await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); Storage.prototype.setItem = () => {}; null");   // the page being left writes nothing more: it holds B7's No AI and puts it back when its first sync ends (B1's missing Feedback square)
      await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoTheme", { label: 'the seams', timeout: 30000 }).catch(() => {});
      await ev(`(() => { const W = window; ${extra} W.wrizoTheme.set(${J(theme)}); const d = W.wrizoCreateDrawer('Fiction'), p = W.wrizoCreateProject('The Salt Road', 'creative'); W.wrizoSetProjectDrawer(p.id, d.id); W.wrizoCreateJournalPage({ id: 'bf-1', text: 'Ideas', pageType: 'board', boxes: ${J(CARDS)}, createdAt: '${AT}', source: 'page', origin: 'project', projectId: p.id }); W.wrizoFlushNow(); return true; })()`);
      await ev("history.replaceState(null, '', '/?reorg=1#/page/bf-1'); null"); await app.reload(); await app.waitFor("!document.querySelector('.wz-splash') && !!document.querySelector('[data-box-id=\"boat\"]')", { label: 'the Board', timeout: 30000 }).catch(() => {}); await sleep(2200);
    };
    const free = async (W, H) => { await app.mouseMove(Math.round(W * 0.5), Math.round(H * 0.86)); await sleep(400); };
    for (const [W, H] of [[2560, 1250], [1366, 768]]) for (const [theme, look] of [['machina', 'Machina'], ['plateau', 'Arbor'], ['flux', 'Flux']]) {
      const tag = `[${look} ${W}]`, name = (s) => `${theme}-${W}-${s}`;
      try {
        await seed(theme, W, H); await free(W, H); const r = await see(); await shot(name('rest'));
        ok(`${tag} B1 the strip, two squares on the right, and neither handle`, !!r.strip && !!r.bring?.box && !!r.feedback?.box && r.left.x === null && r.menu.x === null, { strip: r.strip, bring: r.bring, feedback: r.feedback, handles: [r.left.x, r.menu.x] });

        await pressAt(r.draw.box); await free(W, H); const d = await see(); await shot(name('ink'));
        const beside = !!d.left.box && !!d.strip && near(d.left.box.l, d.strip.r) && d.left.box.w >= 300 && d.left.box.b <= (d.stage?.b ?? 0) + 60;
        await pressAt(d.draw.box); const d2 = await see(); await pressAt(d2.draw.box); const d3 = await see(); await pressAt(d3.left.x); const d4 = await see(); await pressAt(d4.draw.box); await key('Escape', 'Escape'); await sleep(500); const d5 = await see();
        const x = (m) => !!m.x && !!m.box && near(m.x.w, 36, 1) && m.x.r <= m.box.r + 1 && m.x.r >= m.box.r - 34 && m.x.t >= m.box.t && m.x.t <= m.box.t + 34;
        // SUCCESSOR (FIX, Jan 1: Arbor’s menu heads are headings now, in capitals at 18 px; the other looks keep 22). The old line:
        //> ok(`${tag} B2 Draw opens Ink beside the strip, with its word and ×, and no tab row`, beside && d.draw.on && d.left.word === 'Ink' && near(d.left.fs, 22, 0.1) && d.left.tabs === 0 && x(d.left), { menu: d.left, strip: d.strip, draw: d.draw });
        ok(`${tag} B2 Draw opens Ink beside the strip, with its word and ×, and no tab row`, beside && d.draw.on && d.left.word === 'Ink' && near(d.left.fs, theme === 'plateau' ? 18 : 22, 0.1) && d.left.tabs === 0 && x(d.left), { menu: d.left, strip: d.strip, draw: d.draw });
        ok(`${tag} B2b Draw again, the × and Esc each shut it and put the pen down`, !d2.left.open && !d2.draw.on && d3.left.open && !d4.left.open && !d4.draw.on && !d5.left.open && !d5.draw.on, [d2, d3, d4, d5].map((v) => [v.left.open, v.draw.on]));

        await pressAt((await see()).bring.box); await free(W, H); const b = await see(); await shot(name('bring-in'));
        await pressAt(b.feedback.box); await free(W, H); const f = await see(); await shot(name('feedback'));
        const edge = (v) => !!v.menu.box && !!v.right && near(v.menu.box.r, v.right.l) && v.menu.box.l >= 0;
        // SUCCESSOR (Fable, Dec 31; Nick, 5:41 pm: "The "Bring In" menu should just say "Import""; its panel is a list with four kinds at its head, components/board/ImportHere.tsx). The old line, verbatim:
        //> ok(`${tag} B3 the right squares are its tabs: lit at the open menu's edge, its word at the head, the ×; no tab row, no "?", no dot`, edge(b) && b.bring.on && !b.feedback.on && b.menu.word === 'Bring In' && x(b.menu) && b.menu.tabs === 0 && b.menu.marks === 0 && edge(f) && f.feedback.on && !f.bring.on && f.menu.word === 'Feedback' && f.menu.tabs === 0 && f.menu.marks === 0, { b: [b.menu, b.right, b.bring.on], f: [f.menu.word, f.menu.tabs, f.menu.marks, f.feedback.on] });
        ok(`${tag} B3 the right squares are its tabs: lit at the open menu's edge, its word at the head, the ×; no tab row but Import's own four kinds, no "?", no dot`, edge(b) && b.bring.on && !b.feedback.on && b.menu.word === 'Import' && x(b.menu) && b.menu.tabs === 4 && b.menu.marks === 0 && edge(f) && f.feedback.on && !f.bring.on && f.menu.word === 'Feedback' && f.menu.tabs === 0 && f.menu.marks === 0, { b: [b.menu, b.right, b.bring.on], f: [f.menu.word, f.menu.tabs, f.menu.marks, f.feedback.on] });
        await pressAt(f.feedback.box); const s1 = await see(); await pressAt(s1.bring.box); const s2 = await see(); await pressAt(s2.menu.x); const s3 = await see(); await pressAt(s3.bring.box); await key('Escape', 'Escape'); await sleep(400); const s4 = await see();
        ok(`${tag} B3b the lit square, the × and Esc each shut it`, !s1.menu.open && !s1.feedback.on && s2.menu.open && !s3.menu.open && !s3.bring.on && !s4.menu.open, [s1, s2, s3, s4].map((v) => v.menu.open));

        await ev('document.activeElement?.blur?.(); null'); await key('[', 'BracketLeft', 2); const k1 = (await see()).at; await key('ArrowDown', 'ArrowDown'); const k2 = await see(); await key('Enter', 'Enter'); const k3 = await see(); await key('Enter', 'Enter'); const k4 = await see();
        await ev('document.activeElement?.blur?.(); null'); await key(']', 'BracketRight', 2, 1200); const k5 = await see(); await key(']', 'BracketRight', 2, 1200); const k6 = await see();
        ok(`${tag} B4 Ctrl + [ to the first square, the arrow to the next, Enter presses it; Ctrl + ] opens and shuts the last right menu`, k1 === 'card' && k2.at === 'line' && !k2.line.on && k3.line.on && !k4.line.on && k5.menu.open && k5.bring.on && !k6.menu.open, { k1, k2: k2.at, line: [k2.line.on, k3.line.on, k4.line.on], right: [k5.menu.open, k5.bring.on, k6.menu.open] });

        const spot = await ev("(() => { const r = document.querySelector('[data-box-id=\"ledger\"]').getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height * 0.7) }; })()");
        await app.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: spot.x, y: spot.y }); for (const n of [1, 2]) for (const type of ['mousePressed', 'mouseReleased']) await app.cdp('Input.dispatchMouseEvent', { type, x: spot.x, y: spot.y, button: 'left', clickCount: n }); await sleep(1300);
        const CARDWIN = `(() => { const w = document.querySelector('.board-popup'), g = w?.querySelector('.board-popup-dock-grip'), c = w?.querySelector('.board-popup-close'), R = (e) => { if (!e) return null; const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom }; }; return { win: R(w), grip: R(g), close: R(c), says: g?.textContent.trim(), reads: (() => { if (!g || !w) return 0; const L = (c) => { const v = c.match(/[0-9.]+/g).slice(0, 3).map((n) => Number(n) / 255).map((x) => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; }; let e = g, bg = null; for (; e && !bg; e = e.parentElement) { const c = getComputedStyle(e).backgroundColor; if (c !== 'transparent' && !c.endsWith(', 0)')) bg = c; } const o = Number(getComputedStyle(g).opacity), a = L(getComputedStyle(g).color), b = L(bg || 'rgb(255, 255, 255)'), m = a * o + b * (1 - o); return Math.round((Math.max(m, b) + 0.05) / (Math.min(m, b) + 0.05) * 10) / 10; })(), dock: !!w?.querySelector('.board-popup-dock') }; })()`;
        const c1 = await ev(CARDWIN); if (c1.grip) await pressAt({ l: c1.grip.l, t: c1.grip.t, w: c1.grip.r - c1.grip.l, h: c1.grip.b - c1.grip.t }, 700); const c2 = await ev(CARDWIN); await shot(name('card'));
        // SUCCESSOR (FIX, Jan 1: L137, a note's window keeps its tabs outside its left edge; Aa is the Text tab). The old line:
        //> ok(`${tag} B5 a Card's window: Aa at its head beside the ×, no handle on its side, the same letters behind it`, !!c1.win && !!c1.grip && c1.says === 'Aa' && c1.grip.l >= c1.win.l && c1.grip.r <= c1.close.l + 4 && Math.abs((c1.grip.t + c1.grip.b) - (c1.close.t + c1.close.b)) <= 12 && c1.reads >= 3 && !c1.dock && c2.dock, { c1, dock: c2.dock });
        ok(`${tag} B5 a Card's window: Aa at its left edge, level with the × at its head, the same letters behind it`, !!c1.win && !!c1.grip && c1.says === 'Aa' && c1.grip.r <= c1.win.l + 2 && Math.abs((c1.grip.t + c1.grip.b) - (c1.close.t + c1.close.b)) <= 12 && c1.reads >= 3 && !c1.dock && c2.dock, { c1, dock: c2.dock });
        await key('Escape', 'Escape'); await sleep(700);

        await ev("(() => { const b = document.querySelector('[data-view=\"storyboard\"], [data-board-mode-tab=\"storyboard\"]') || [...document.querySelectorAll('.show-as-btn')].find((x) => /storyboard|sequence/i.test(x.textContent)); b?.click(); return !!b; })()"); await sleep(1500); await free(W, H); const v = await see(); await shot(name('other-view')); await pressAt(v.bring?.box); const v2 = await see();
        // PARKED, NOT DELETED (NOMAD, Dec 25: a Board's other views have Card, A Page and a Preset at their side now; visual-b/h-add, Fable, 11:09 am). It stood as
        //> ok(`${tag} B6 another view keeps the two squares, no handle, and Bring In opens`, !v.strip && !!v.bring?.box && !!v.feedback?.box && v.left.x === null && v.menu.x === null && v2.menu.open && v2.menu.word === 'Bring In', { strip: v.strip, bring: v.bring, handles: [v.left.x, v.menu.x], open: v2.menu.open });
        const side = await ev("[...document.querySelectorAll('[data-board-strip] [data-board-edge]')].map((e) => e.getAttribute('data-board-edge'))");
        // SUCCESSOR (Fable, Dec 31; Nick, 5:41 pm: "The "Bring In" menu should just say "Import""; its panel is a list with four kinds at its head, components/board/ImportHere.tsx). The old line, verbatim:
        //> ok(`${tag} B6b [successor] another view has three squares at its left (Card, A Page, a Preset) and keeps the two at its right, no handle, and Bring In opens`, !!v.strip && J(side) === J(['card', 'page', 'preset']) && !!v.bring?.box && !!v.feedback?.box && v.left.x === null && v.menu.x === null && v2.menu.open && v2.menu.word === 'Bring In', { side, strip: v.strip, bring: v.bring, handles: [v.left.x, v.menu.x], open: v2.menu.open });
        ok(`${tag} B6b [successor] another view has three squares at its left (Card, A Page, a Preset) and keeps the two at its right, no handle, and Import opens`, !!v.strip && J(side) === J(['card', 'page', 'preset']) && !!v.bring?.box && !!v.feedback?.box && v.left.x === null && v.menu.x === null && v2.menu.open && v2.menu.word === 'Import', { side, strip: v.strip, bring: v.bring, handles: [v.left.x, v.menu.x], open: v2.menu.open });
        if (theme === 'machina') {
          await ev("window.wrizoPrefs.set('noAi', { on: true }); null"); await ev("history.replaceState(null, '', '/?reorg=1#/page/bf-1'); null"); await app.reload(); await app.waitFor("!!document.querySelector('[data-box-id=\"boat\"]')", { label: 'the Board', timeout: 30000 }).catch(() => {}); await sleep(2200);
          const n = await see(); await pressAt(n.feedback?.box);
          await ev("document.querySelector('[data-fb-foot=\"checks\"] > button[aria-expanded=\"false\"]')?.click(); null"); await sleep(500);
          const held = await ev("(() => { const p = document.querySelector('.wz-tutor-panel'); return { open: p?.getAttribute('data-open'), heads: [...(p?.querySelectorAll('.wz-tutor-h') || [])].map((h) => h.textContent.trim()), asks: p?.querySelectorAll('textarea, [data-ready-asks], [data-studio], [data-fb-foot=\"keeps\"]').length, ai: /\\bAI\\b|DeepSeek/.test(p?.innerText || '') }; })()");
          await pressAt(n.bring?.box); const n2 = await see();
          // PARKED, NOT DELETED (Fable, Dec 25, 9:44 pm: with No AI on a Board keeps its Feedback, with what needs no AI). It stood as
          //> ok(`${tag} B7 with No AI on no Feedback square, and Bring In opens`, n.feedback === null && !!n.bring?.box && n2.menu.open, { feedback: n.feedback, open: n2.menu.open });
          ok(`${tag} B7 [successor] with No AI on the Board keeps Feedback, holding its own checks and nothing of the AI's; Bring In opens`, !!n.feedback?.box && held.open === 'true' && held.heads.length >= 3 && held.asks === 0 && !held.ai && !!n.bring?.box && n2.menu.open, { feedback: n.feedback, held, open: n2.menu.open });
        }
      } catch (e) { ok(`${tag} ran to its end`, false, String(e).slice(0, 300)); }
    }
    await seed('nomad', 2560, 1250, "localStorage.setItem('wrizo-nomad', '1'); localStorage.setItem('wrizo-nomad-doors-named', '1');"); const z = await see();
    // PARKED, NOT DELETED (Fable, Dec 25, 7:19 am: Nomad has the common doors from L121). It stood as
    //> ok('B8 Nomad keeps its own ways in on a Board', z.edges === 0 && z.strip === null, { edges: z.edges, strip: z.strip });
    // PARKED, NOT DELETED (Nick, Dec 26, 6:02 pm: one floating sign in Nomad; nomad-one-sign-board-dec26.mjs reads it). It stood as
    //> ok('B8b [successor] Nomad has the frame every look has: the strip, two squares on the right, and neither handle', !!z.strip && !!z.bring?.box && !!z.feedback?.box && z.left.x === null && z.menu.x === null, { edges: z.edges, strip: z.strip, bring: z.bring, feedback: z.feedback });
    const one = await ev("document.querySelectorAll('[data-nomad-one-sign]').length"); ok('B8c [successor] Nomad draws no strip, no square and no handle on a Board: one floating sign', one === 1 && z.strip === null && !z.bring?.box && !z.feedback?.box && z.left.x === null && z.menu.x === null, { one, strip: z.strip, bring: z.bring, feedback: z.feedback });
  });
} catch (e) { ok('the run ended', false, String(e).slice(0, 300)); }
console.log(`BOARD-FRAME-DEC25 VERIFY: ${fails ? 'FAIL' : 'PASS'} - ${count - fails} of ${count}`);
process.exitCode = fails ? 1 : 0;
