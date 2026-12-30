// ONE APP AT EVERY WIDTH (MOBILE-B; Fable, Dec 26, 12:12 am). From 640 px the desk stands. A1-A4: her words clear and the top row whole at 1000, 960, 820 and 683. F: the Front menu beside her words at 960
// (the Page its own size) and at 820 (a little smaller, never under 85), and over them at 683, whole, gone when she presses her words. B: the Back menu the same, whole. P: a rail pop-out whole at 683.
// S: a screenplay. K: a window pulled from wide to narrow with a menu open and her cursor in a line: she loses neither. N: no Beside door under 1100. W: at 1366 and under 640 nothing changes.
// Run (from apps/desktop, after build:web): node scripts/harness/one-app-640.mjs (a box turn, or Actions)
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const EXPECTED = 19;
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${JSON.stringify(got).slice(0, 600)}`}`); };

const PROBE = `(() => {
  const box = (s) => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return r.width > 1 && getComputedStyle(e).visibility !== 'hidden' ? { l: Math.round(r.left), r: Math.round(r.right), w: Math.round(r.width) } : null; };
  const words = document.querySelector('.forward-only-editor') || document.querySelector('.desk-frame-scroll-cap > .mode-pagecol');
  const rail = box('.desk-frame-strip');
  let seen = 0, covered = 0, off = 0, under = 0, by = '', first = 1e6;
  if (words) { const walk = document.createTreeWalker(words, NodeFilter.SHOW_TEXT); let n; while ((n = walk.nextNode())) { if (!n.textContent.trim()) continue; const r = document.createRange(); r.selectNodeContents(n); for (const b of r.getClientRects()) { if (b.width < 8 || b.top < 0 || b.bottom > innerHeight) continue; for (const x of [b.left + 2, b.left + b.width / 2, b.right - 2]) { seen += 1; first = Math.min(first, x - 2); if (x < 0 || x > innerWidth) { off += 1; continue; } if (rail && x < rail.r - 0.5) under += 1; const h = document.elementFromPoint(x, b.top + b.height / 2); if (!h || !(words === h || words.contains(h))) { covered += 1; by = by || String(h && (h.getAttribute('class') || h.tagName)).slice(0, 50); } } } } }
  const stage = document.querySelector('.desk-frame-stage');
  const inside = [...document.querySelectorAll('.reorg-top .desk-mode-tab, .reorg-top-right button, .reorg-top-notes, .reorg-top-search')].filter((e) => e.getBoundingClientRect().width > 1);
  const name = document.querySelector('.reorg-top-names [data-top-name="doc"], .reorg-top-names [data-top-name="part"], .reorg-top-names [data-top-name="board"]');
  // the icons at rest stand outside the Page, flush: none of them reaches in over its paper
  const paper = box('.mode-page') || box('.script-sheet');
  const inside_ = paper ? ['.wz-sliver-grip', '.wz-tutor-grip'].map((q) => box(q)).filter((b) => b && b.l < paper.r - 1 && b.r > paper.l + 1).length : 0;
  return { gap: rail && first < 1e6 ? Math.round(first - rail.r) : null, tabsIn: inside_, tabUnderRail: !!(rail && box('.wz-sliver-grip') && box('.wz-sliver-grip').l < rail.r - 1), desk: !!document.querySelector('.desk-frame'), seen, covered, off, under, by, sideways: document.documentElement.scrollWidth - innerWidth, k: Number(stage && stage.style.getPropertyValue('--wz-k')) || 0, over: stage && stage.getAttribute('data-over'),
    front: box('.wz-sliver[data-open="true"] .wz-sliver-panel'), back: box('.wz-tutor-panel[data-open="true"]'), pop: box('.wz-cascade-panel:not([data-visible="false"])'),
    top: { controls: inside.length, outside: inside.filter((e) => { const r = e.getBoundingClientRect(); return r.left < -0.5 || r.right > innerWidth + 0.5; }).length, out: inside.filter((e) => e.getBoundingClientRect().right > innerWidth + 0.5).map((e) => String(e.getAttribute('class')).slice(0, 40) + ' ' + Math.round(e.getBoundingClientRect().right)), row: [...(document.querySelector('.reorg-top')?.children || [])].map((e) => String(e.getAttribute('class') || e.tagName).split(' ')[0] + ' ' + Math.round(e.getBoundingClientRect().left) + '-' + Math.round(e.getBoundingClientRect().right) + ' ' + getComputedStyle(e).marginLeft), name: name ? Math.round(name.getBoundingClientRect().width) : 0 }, win: innerWidth };
})()`;

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const soft = async (expr, timeout = 8000) => { try { await app.waitFor(expr, { label: expr.slice(0, 60), timeout }); return true; } catch { return false; } };
    const tap = async (x, y) => { await app.mouseMove(x, y); for (const type of ['mousePressed', 'mouseReleased']) await app.cdp('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1, buttons: type === 'mousePressed' ? 1 : 0 }); await sleep(900); };
    const mid = (sel) => ev(`(() => { const e = [...document.querySelectorAll(${JSON.stringify(sel)})].find((x) => { const r = x.getBoundingClientRect(); return r.width > 2 && getComputedStyle(x).visibility !== 'hidden'; }); if (!e) return null; const r = e.getBoundingClientRect(); return [r.left + Math.min(r.width / 2, 60), r.top + r.height / 2]; })()`);
    const press = async (sel) => { const at = await mid(sel); if (!at) return false; await tap(at[0], at[1]); return true; };
    const read = () => ev(PROBE);
    const clear = (p) => !!p && p.desk && p.seen > 12 && p.covered === 0 && p.off === 0 && p.under === 0 && p.sideways <= 1;

    await app.emulateDpr(1, 1366, 768);
    await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); localStorage.setItem('wrizo-theme','machina'); null");
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'seams', timeout: 30000 });
    await ev(`(() => {
      const now = new Date().toISOString();
      const line = 'I went down to the slip with the lamp and counted them again by their names, one after another, the way my father taught me before his eyes failed him.';
      window.wrizoCreateJournalPage({ id: 's1', text: ['The log of the keeper', line, line, line].join('\\n'), createdAt: now, origin: 'loose', source: 'page', pageType: 'manuscript' });
      const el = (id, t, text) => ({ id, t, text });
      window.wrizoCreateJournalPage({ id: 'sc1', text: 'INT. LAMP ROOM - NIGHT', script: { v: 1, scenes: [{ id: 'sn', heading: el('sn', 'scene', 'INT. LAMP ROOM - NIGHT'), body: [el('a1', 'action', line), el('c1', 'character', 'KEEPER'), el('d1', 'dialogue', 'Forty out. Forty home, and I wrote the number down, and then I counted them all again.')] }] }, createdAt: now, origin: 'loose', source: 'page', pageType: 'script' });
      localStorage.setItem('wrizo-mode-page-s1', 'drafting'); window.wrizoFlushNow(); return null; })()`);

    const open = async (w, h, hash = '#/page/s1') => {
      await app.emulateDpr(1, w, h);
      await ev("location.hash = '#/'; null"); await sleep(500);
      await ev(`location.hash = '${hash}'; null`);
      await soft("!!document.querySelector('.forward-only-editor, .script-sheet') && !document.querySelector('.wz-splash')", 30000);
      await sleep(1600);
    };
    const shut = async () => { for (const [panel, grip] of [['.wz-sliver[data-open="true"]', '.wz-sliver-grip'], ['.wz-tutor-panel[data-open="true"]', '.wz-tutor-grip']]) if (await ev(`!!document.querySelector('${panel}')`)) await press(grip); };
    const front = async () => { await press('.wz-sliver-grip'); await sleep(700); return read(); };
    const back = async () => { await press('.wz-tutor-grip'); await sleep(700); return read(); };
    // a press on her words, clear of whatever menu lies over part of them
    const onWords = async () => { const at = await ev(`(() => { const words = document.querySelector('.forward-only-editor') || document.querySelector('.desk-frame-scroll-cap > .mode-pagecol'); if (!words) return null; const walk = document.createTreeWalker(words, NodeFilter.SHOW_TEXT); let n; while ((n = walk.nextNode())) { const r = document.createRange(); r.selectNodeContents(n); for (const b of r.getClientRects()) for (const x of [b.left + 6, b.left + b.width / 2, b.right - 6]) { const h = document.elementFromPoint(x, b.top + b.height / 2); if (h && words.contains(h)) return [x, b.top + b.height / 2]; } } return null; })()`); if (!at) return false; await tap(at[0], at[1]); await sleep(600); return true; };

    for (const [n, w, h] of [[1, 1000, 700], [2, 960, 1040], [3, 820, 900], [4, 683, 700]]) {
      await open(w, h);
      const p = await read();
      // SUCCESSOR (FIX; Nick, Dec 30, 7:14: New Note, Export and Search left the top row, so three fewer stand in it). The old line, verbatim:
      //> ok(`A${n} at ${w} the desk stands, every part of her lines is in sight and clear of the rail, its icons outside her Page, and the top row is whole with her Page's name`, clear(p) && p.tabsIn === 0 && p.top.controls >= 8 && p.top.outside === 0 && p.top.name >= 40, p);
      ok(`A${n} at ${w} the desk stands, every part of her lines is in sight and clear of the rail, its icons outside her Page, and the top row is whole with her Page's name`, clear(p) && p.tabsIn === 0 && p.top.controls >= 5 && p.top.outside === 0 && p.top.name >= 40, p);
    }

    await open(960, 1040); let p = await front();
    ok('F1 at 960 the Front menu stands whole beside her words, and the Page is its own size', clear(p) && !!p.front && p.front.w >= 240 && p.front.l >= -2 && p.k > 0.995 && !p.over, p);
    await shut(); await open(820, 900); p = await front();
    ok('F2 at 820 it stands whole beside her words, the Page a little smaller and never under 85', clear(p) && !!p.front && p.front.w >= 240 && p.front.l >= -2 && p.k >= 0.849 && p.k < 0.999 && !p.over && p.front.w >= 300, p);
    await shut(); await open(683, 700); p = await front();
    const whole = !!p.front && p.front.w >= 240 && p.front.l >= -2 && p.front.r <= p.win + 1 && /l/.test(p.over || '');
    await onWords(); const after = await read();
    ok('F3 at 683 it lies over the Page, whole, and goes when she presses her words', whole && !after.front && clear(after), { p, after });

    await shut(); await open(960, 1040); p = await back();
    ok('B1 at 960 the Back menu stands whole beside her words, with 12 px between the rail and them and no icon under it', clear(p) && p.gap >= 11 && !p.tabUnderRail && !!p.back && p.back.w >= 300 && p.back.r <= p.win + 1 && p.k >= 0.849 && !p.over, p);
    await shut(); await open(683, 700); p = await back();
    const wholeB = !!p.back && p.back.w >= 300 && p.back.r <= p.win + 1 && /r/.test(p.over || '');
    await onWords(); const afterB = await read();
    ok('B2 at 683 it lies over the Page, whole, and goes when she presses her words', wholeB && !afterB.back && clear(afterB), { p, after: afterB });

    await shut(); await open(683, 700);
    await ev("(() => { [...document.querySelectorAll('.desk-frame-strip button, .desk-frame-strip a')].find((e) => /project/i.test((e.getAttribute('aria-label') || '') + ' ' + (e.textContent || '') + ' ' + (e.getAttribute('title') || '')))?.click(); return null; })()"); await sleep(1400); p = await read();
    ok('P1 at 683 the Projects list opens whole, not squeezed beside the Page', !!p.pop && p.pop.w >= 340 && p.pop.r <= p.win + 1, p);

    await open(960, 1040, '#/page/sc1'); p = await front();
    ok('S1 a screenplay at 960: the Front menu stands whole and no word of hers is under it', clear(p) && !!p.front && p.front.w >= 240 && !p.over, p);
    await shut(); await open(820, 900, '#/page/sc1'); p = await front();
    ok('S2 a screenplay at 820: the menu stands beside her words, the sheet slid aside and a little narrower', clear(p) && !!p.front && p.front.w >= 240 && !p.over, p);
    await shut(); await open(683, 700, '#/page/sc1'); p = await read();
    ok('S3 a screenplay at 683 rests clear of the rail', clear(p), p);
    p = await front();
    ok('S4 a screenplay at 683: the menu lies over the sheet, whole', !!p.front && p.front.w >= 240 && p.front.l >= -2 && /l/.test(p.over || ''), p);

    await shut(); await open(1366, 768);
    await onWords(); await app.cdp('Input.insertText', { text: ' Yet' }); await sleep(500);
    await press('.wz-sliver-grip'); await sleep(600);
    await ev("document.querySelector('.forward-only-editor').focus(); null");
    const before = await ev("(() => { const e = document.querySelector('.forward-only-editor'); return { in: e.contains(document.activeElement) || document.activeElement === e, text: e.textContent.length, open: !!document.querySelector('.wz-sliver[data-open=\"true\"]') }; })()");
    await app.emulateDpr(1, 820, 900); await sleep(1800);
    const pulled = await ev("(() => { const e = document.querySelector('.forward-only-editor'); return e ? { in: e.contains(document.activeElement) || document.activeElement === e, text: e.textContent.length, open: !!document.querySelector('.wz-sliver[data-open=\"true\"]') } : null; })()");
    ok('K1 a window pulled from 1366 to 820 with a menu open and her cursor in a line: she loses neither', before.in && before.open && !!pulled && pulled.in && pulled.open && pulled.text === before.text, { before, pulled });

    await shut(); await open(960, 1040); p = await back();
    ok('N1 under 1100 the Plan has no Split door', !!p.back && !(await mid('[data-plan-split]')), { back: p.back, split: await mid('[data-plan-split]') });
    await shut();

    await open(1366, 768); p = await read();
    ok('W1 at 1366 the desk stands as it did', clear(p) && !p.over, p);
    await open(600, 800);
    ok('W2 under 640 nothing changes: no desk frame', !(await ev("!!document.querySelector('.desk-frame')")));
    await open(800, 900); p = await read();
    ok('A5 pulled back to 800 the desk is there again', clear(p), p);
  });
} catch (e) { console.log('ERROR ' + (e?.stack || e)); fails += 1; }
console.log(`\nONE-APP-640 VERIFY: ${fails === 0 && count === EXPECTED ? 'PASS' : 'FAIL'} (${count - fails}/${EXPECTED})`);
process.exit(fails === 0 && count === EXPECTED ? 0 : 1);
