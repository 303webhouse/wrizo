// PAGE NUMBERS S2: THE SEAM IN REVISE, LIVE (Nick, Dec 19; Fable, Dec 21 1:05 pm: "type through a break; undo across it; select and copy across it; the saved text byte-identical with seams on and off ...
// nothing drawn or measured inside a keystroke"; Dec 23 8:53: "as you have drawn it. Build."). Machina and Flux, 1366 x 768.
//   S0  in Revise a Doc with a number, a header and a footer has a seam at every break
//   S1  each seam holds her footer and the page's number above, her header below; no character of it is in the page's text
//   S2  it is one page inch high
//   S3  it opens before a screen line: the words above end above it, the words below start the line under it
//   S4  the break's mark stands at its middle
//   S5  her saved words are byte for byte the same with the seams on, and so is what the page reads as text
//   S6  the page does not move or change width for them
//   K1  typing across a break writes where she types, and no key leaves a seam missing
//   K2  Ctrl+Z takes it back across the break
//   K3  a selection across a seam is her words and nothing else
//   K4  Down goes from the line above a seam to the line under it, and Up comes back
//   K5  Backspace after a seam takes the letter before it, Delete before one the letter after it
//   K6  Left and Right step one letter across it
//   K7  typing in a paragraph that holds no break leaves the same seams standing, renumbered, their marks still at their middles (a pause then measures nothing)
//   D1  Draft has no seam, and the Page Settings fold says where the edges show
//   N1  a Page with no number, header or footer has no seam
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${JSON.stringify(got).slice(0, 900)}`}`); };
const PARA = 'The morning light came in low across the table, and she began to write what she had been carrying for weeks: the long walk to the mill, the way the water sounded under the boards, and the one sentence that had refused to come until now';
const TEXT = Array.from({ length: 16 }, (_, i) => `${PARA}. ${PARA.slice(0, PARA.indexOf(' ', 60 + (i % 5) * 23))}.`).join('\n');
const SETUP = { margins: 'normal', lineSpacing: 1.6, pageNumbers: { on: true, placement: 'bottom-center' }, headers: { on: true, text: 'Chapter One' }, footers: { on: true, text: 'Draft 2' } };

// page-side readers. The page's text is its text nodes in order (rows and the newlines between them), the end guard aside.
const LIB = `window.__s = (() => {
  const ed = () => document.querySelector('.forward-only-editor');
  const nodes = () => { const w = document.createTreeWalker(ed(), NodeFilter.SHOW_TEXT); const out = []; let n; while ((n = w.nextNode())) if (!n.parentElement.closest('.md-eof-guard')) out.push(n); return out; };
  const text = () => nodes().map((n) => n.data).join('');
  const point = (o) => { let acc = 0; const all = nodes(); for (const n of all) { if (o <= acc + n.data.length) return [n, o - acc]; acc += n.data.length; } const last = all[all.length - 1]; return [last, last.data.length]; };
  const offsetBefore = (el) => { const r = document.createRange(); r.setStart(ed(), 0); r.setEndBefore(el); return r.toString().length; };
  const box = (o) => { let acc = 0; for (const n of nodes()) { if (o < acc + n.data.length) { const r = document.createRange(); r.setStart(n, o - acc); r.setEnd(n, o - acc + 1); return [...r.getClientRects()].find((x) => x.height >= 4 && x.width > 0) || null; } acc += n.data.length; } return null; };
  const near = (o, step) => { for (let i = o, t = 0; i >= 0 && t < 6; i += step, t++) { const b = box(i); if (b) return b; } return null; };
  const seams = () => [...ed().querySelectorAll('.wz-seam')].map((s) => { const z = s.getBoundingClientRect(); const a = (k, at) => s.querySelector('.wz-seam-' + k)?.getAttribute(at) ?? null;
    return { brk: Number(s.getAttribute('data-brk')), at: offsetBefore(s), top: z.top, bottom: z.bottom, height: z.height, foot: a('foot', 'data-a'), footNum: a('foot', 'data-b'), head: a('head', 'data-a'), headNum: a('head', 'data-b'), words: s.textContent }; });
  const lines = () => seams().map((s) => { const above = near(s.at - 1, -1), below = near(s.at, 1); const cs = getComputedStyle(ed()); const er = ed().getBoundingClientRect(); const k = er.width / ed().offsetWidth;
    return { at: s.at, above: above ? Math.round(s.top - above.bottom) : null, below: below ? Math.round(below.top - s.bottom) : null, indent: below ? Math.round(below.left - er.left - parseFloat(cs.paddingLeft) * k) : null }; });
  const marks = () => seams().map((s) => { const m = document.querySelector('.wz-pb-pair[data-at="' + s.brk + '"] i'); if (!m) return null; const r = m.getBoundingClientRect(); return Math.round(r.top + r.height / 2 - (s.top + s.bottom) / 2); });
  const caret = () => { const sel = getSelection(); if (!sel.anchorNode || !ed().contains(sel.anchorNode)) return null; const r = document.createRange(); r.setStart(ed(), 0); r.setEnd(sel.anchorNode, sel.anchorOffset); return r.toString().length; };
  const put = (o) => { ed().focus(); const [n, k] = point(o); getSelection().setBaseAndExtent(n, k, n, k); return caret(); };
  // the two sides of a seam at offset o: after it (the start of the new page's line) and before it (the end of the line above)
  const side = (o, after) => { ed().focus(); const s = [...ed().querySelectorAll('.wz-seam')].find((x) => offsetBefore(x) === o); if (!s) return null; const all = nodes(); const rel = (n) => s.compareDocumentPosition(n);
    const n = after ? all.find((x) => rel(x) & Node.DOCUMENT_POSITION_FOLLOWING && x.data.length) : [...all].reverse().find((x) => rel(x) & Node.DOCUMENT_POSITION_PRECEDING && x.data.length);
    if (!n) return null; const k = after ? 0 : n.data.length; getSelection().setBaseAndExtent(n, k, n, k); return caret(); };
  const select = (a, z) => { ed().focus(); const [n, k] = point(a), [m, j] = point(z); getSelection().setBaseAndExtent(n, k, m, j); return getSelection().toString(); };
  const saved = (id) => { window.wrizoFlushNow(); for (const key of Object.keys(localStorage)) { try { const v = JSON.parse(localStorage.getItem(key)); if (Array.isArray(v)) { const row = v.find((x) => x && x.id === id); if (row && typeof row.text === 'string') return row.text; } } catch {} } return null; };
  const page = () => { const r = document.querySelector('.mode-page').getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width)]; };
  const inch = () => document.querySelector('.mode-page').getBoundingClientRect().width / 8.5;
  return { ed, text, seams, lines, marks, caret, put, side, select, saved, page, inch, box };
})(); null`;

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    // SUCCESSOR (FIX; Nick, Dec 30, 7:14: in the Text menu Page Settings, Section Settings and Saved Copies stand under Settings, shut as the menu comes; it is opened first, as she would). The old line, verbatim:
    //> const click = async (sel, wait = 600) => { const hit = await ev(`(() => { const b = document.querySelector(${q(sel)}); if (!b) return false; b.click(); return true; })()`); await sleep(wait); return hit; };
    const underSettings = async () => { await ev("(() => { const b = document.querySelector('[data-text-fold=\"settings\"]'); if (b && b.getAttribute('aria-expanded') !== 'true') b.click(); return null; })()"); await new Promise((r) => setTimeout(r, 300)); };
    const click = async (sel, wait = 600) => { if (/pagesetup|sectionsetup/.test(sel)) await underSettings(); const hit = await ev(`(() => { const b = document.querySelector(${q(sel)}); if (!b) return false; b.click(); return true; })()`); await sleep(wait); return hit; };
    await app.emulateDpr(1, 1366, 768);
    const up = async (theme, pageId, mode) => {
      await app.goto('/');
      await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null`);
      await app.reload();
      await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoTheme", { label: 'the seams', timeout: 30000 }).catch(() => {});
      await ev(`(() => { const W = window; W.wrizoTheme.set(${q(theme)});
        const drawer = W.wrizoCreateDrawer('Fiction'); const mill = W.wrizoCreateProject('The Mill'); W.wrizoSetProjectDrawer(mill.id, drawer.id); const other = W.wrizoCreateProject('The Weir'); W.wrizoSetProjectDrawer(other.id, drawer.id);
        W.wrizoCreateJournalPage({ id: 'pn-a', text: ${q(TEXT)}, createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'project', projectId: mill.id });
        W.wrizoPatchEntry('pn-a', { pageSettings: ${q(SETUP)} });
        W.wrizoCreateJournalPage({ id: 'pn-b', text: ${q(TEXT)}, createdAt: '2026-04-02T00:00:00.000Z', source: 'page', origin: 'project', projectId: other.id });
        localStorage.setItem('wrizo-mode-page-pn-a', ${q(mode)}); localStorage.setItem('wrizo-mode-page-pn-b', 'revise'); W.wrizoFlushNow(); return true; })()`);
      await ev(`history.replaceState(null, '', '/?reorg=1&plans=1&notes=1#/page/${pageId}'); null`);
      await app.reload();
      await app.waitFor("!document.querySelector('.wz-splash') && !!document.querySelector('.forward-only-editor')", { label: 'the page', timeout: 25000 }).catch(() => {});
      await app.waitFor("document.querySelectorAll('.wz-pb-pair').length > 0", { label: 'the breaks', timeout: 20000 }).catch(() => {});
      await sleep(1600);
      await ev(LIB);
    };

    for (const theme of ['machina', 'flux']) {
      const T = `[${theme}]`;
      await up(theme, 'pn-b', 'revise');
      const bare = await ev('({ seams: window.__s.seams().length, breaks: document.querySelectorAll(".wz-pb-pair").length, page: window.__s.page() })');
      ok(`N1 ${T} a Page with no number, header or footer has its breaks and no seam`, bare.breaks > 0 && bare.seams === 0, bare);

      await up(theme, 'pn-a', 'revise');
      const got = await ev('({ seams: window.__s.seams(), breaks: document.querySelectorAll(".wz-pb-pair").length, inch: window.__s.inch(), lines: window.__s.lines(), marks: window.__s.marks(), page: window.__s.page() })');
      const n = got.seams.length;
      ok(`S0 ${T} a seam at every break`, n >= 2 && n === got.breaks, { seams: n, breaks: got.breaks });
      ok(`S1 ${T} footer and number above, header below, and no character of them in the page`, n > 0 && got.seams.every((s, i) => s.foot === 'Draft 2' && s.footNum === String(i + 1) && s.head === 'Chapter One' && s.headNum === '' && s.words === ''), got.seams.map((s) => [s.foot, s.footNum, s.head, s.headNum, s.words]));
      ok(`S2 ${T} one page inch high`, n > 0 && got.seams.every((s) => Math.abs(s.height - got.inch) <= 3), { inch: got.inch, heights: got.seams.map((s) => s.height) });
      ok(`S3 ${T} the words above end above it and the words below start the line under it`, n > 0 && got.lines.every((l) => l.above !== null && l.above >= -3 && l.below !== null && l.below >= -3 && Math.abs(l.indent) <= 4), got.lines);
      ok(`S4 ${T} the break's mark stands at its middle`, n > 0 && got.marks.every((d) => d !== null && Math.abs(d) <= 3), got.marks);
      const words = await ev('({ saved: window.__s.saved("pn-a"), drawn: window.__s.text(), inner: window.__s.ed().innerText.replace(/\\n+$/, "") })');
      ok(`S5 ${T} her saved words, the page's text and what it reads as are byte for byte hers`, words.saved === TEXT && words.drawn === TEXT && words.inner === TEXT, { saved: words.saved === TEXT, drawn: words.drawn === TEXT, inner: words.inner === TEXT, inLen: words.inner?.length, len: TEXT.length });
      ok(`S6 ${T} the page stands where it stood, as wide`, JSON.stringify(got.page) === JSON.stringify(bare.page), { with: got.page, without: bare.page });
      if (!n) continue;

      const s0 = got.seams.find((s) => TEXT[s.at - 1] !== '\n') ?? got.seams[0];
      const o = s0.at;
      // K3 before anything is typed
      const picked = await ev(`window.__s.select(${o - 30}, ${o + 30})`);
      ok(`K3 ${T} a selection across a seam is her words and nothing else`, picked === TEXT.slice(o - 30, o + 30), { picked });
      // K4: from the line above, Down crosses; Up comes back. Twice: with the break in the window (where she reads), and with it out of the window
      const DOWN = `(() => { const c = window.__s.caret(); const s = window.__s.seams().find((x) => x.at === ${o}); const b = window.__s.box(c); return { caret: c, under: !!b && !!s && b.top >= s.bottom - 4 }; })()`;
      const cross = async () => { await ev(`window.__s.put(${o - 25}); null`); await app.key('ArrowDown'); await sleep(250); const down = await ev(DOWN); await app.key('ArrowUp'); await sleep(250); return { down, back: await ev('window.__s.caret()') }; };
      const crossed = (r) => r.down.caret !== null && r.down.caret > o && r.down.caret < o + 120 && r.down.under && r.back !== null && r.back < o && r.back > o - 120;
      const away = await cross();
      await ev(`(() => { window.__s.put(${o - 25}); const n = getSelection().anchorNode.parentElement; n.closest('.wz-row').querySelector('.wz-seam').scrollIntoView({ block: 'center' }); return true; })()`); await sleep(500);
      const seen = await cross();
      ok(`K4 ${T} Down goes from the line above a seam to the line under it, and Up comes back, in the window and out of it`, crossed(seen) && crossed(away), { o, seen, away });
      // K1: type just before the break, key by key; after every key the seams all stand
      await ev(`window.__s.put(${o - 1}); null`);
      const typed = 'very ';
      const stood = [];
      for (const ch of typed) { await app.typeKeys(ch); stood.push(await ev('window.__s.seams().length')); }
      const want = TEXT.slice(0, o - 1) + typed + TEXT.slice(o - 1);
      // (the Page saves on its own pause: wait for the save itself, not for a time)
      await app.waitFor(`window.__s.saved("pn-a") === ${q(want)}`, { label: 'her words saved', timeout: 8000 }).catch(() => {});
      await sleep(1100);
      const after = await ev('({ text: window.__s.text(), saved: window.__s.saved("pn-a"), seams: window.__s.seams().length, lines: window.__s.lines(), caret: window.__s.caret() })');
      ok(`K1 ${T} typing across a break writes where she types; after every key every seam stands, and after the pause each is at a line's start`,
        after.text === want && after.saved === want && after.caret === o - 1 + typed.length && stood.every((k) => k >= n) && after.seams >= n && after.lines.every((l) => l.above !== null && l.above >= -3 && l.below >= -3 && Math.abs(l.indent) <= 4),
        { text: after.text === want, saved: after.saved === want, savedLen: after.saved?.length, wantLen: want.length, caret: after.caret, want: o - 1 + typed.length, stood, seams: after.seams, lines: after.lines });
      // K2
      let undone = after.text;
      for (let i = 0; i < 12 && undone !== TEXT; i += 1) { await app.keyCombo('z'); await sleep(300); undone = await ev('window.__s.text()'); }
      await app.waitFor(`window.__s.saved("pn-a") === ${q(TEXT)}`, { label: 'her words saved', timeout: 8000 }).catch(() => {});
      await sleep(900);
      const u = await ev('({ saved: window.__s.saved("pn-a"), seams: window.__s.seams().length })');
      ok(`K2 ${T} Ctrl+Z takes it back across the break`, undone === TEXT && u.saved === TEXT && u.seams === n, { text: undone === TEXT, saved: u.saved === TEXT, seams: u.seams, n });
      // K5
      const back1 = await ev(`window.__s.side(${o}, true)`);
      await app.key('Backspace'); await sleep(900);
      const b1 = await ev('window.__s.text()');
      await app.keyCombo('z'); await sleep(900);
      const u1 = await ev('window.__s.text()');
      const at1 = await ev(`window.__s.side(${o}, false)`);
      await app.key('Delete'); await sleep(900);
      const d1 = await ev('window.__s.text()');
      await app.keyCombo('z'); await sleep(900);
      const u2 = await ev('window.__s.text()');
      ok(`K5 ${T} Backspace after a seam takes the letter before it, Delete before one the letter after it, and Ctrl+Z gives each back`,
        back1 === o && b1 === TEXT.slice(0, o - 1) + TEXT.slice(o) && u1 === TEXT && at1 === o && d1 === TEXT.slice(0, o) + TEXT.slice(o + 1) && u2 === TEXT,
        { back1, backspace: b1 === TEXT.slice(0, o - 1) + TEXT.slice(o), len: b1.length, want: TEXT.length - 1, u1: u1 === TEXT, at1, del: d1 === TEXT.slice(0, o) + TEXT.slice(o + 1), u2: u2 === TEXT });
      // K6
      await ev(`window.__s.side(${o}, true)`);
      await app.key('ArrowLeft'); await sleep(200);
      const left = await ev('window.__s.caret()');
      await ev(`window.__s.side(${o}, false)`);
      await app.key('ArrowRight'); await sleep(200);
      const right = await ev('window.__s.caret()');
      ok(`K6 ${T} Left and Right step one letter across a seam`, left === o - 1 && right === o + 1, { o, left, right });
      // K7
      const before7 = await ev('(() => { window.__keep = [...document.querySelectorAll(".forward-only-editor .wz-seam")]; return window.__s.seams().map((x) => x.brk); })()');
      await ev('window.__s.put(10); null');
      await app.typeKeys('abc '); await sleep(1100);
      const k7 = await ev('({ same: [...document.querySelectorAll(".forward-only-editor .wz-seam")].every((e, i) => e === window.__keep[i]), brk: window.__s.seams().map((x) => x.brk), marks: window.__s.marks() })');
      for (let i = 0; i < 6 && (await ev('window.__s.text()')) !== TEXT; i += 1) { await app.keyCombo('z'); await sleep(300); }
      await sleep(900);
      ok(`K7 ${T} typing where no break is leaves the same seams standing, renumbered, their marks still at their middles`, k7.same && k7.brk.length === before7.length && k7.brk.every((v, i) => v === before7[i] + 4) && k7.marks.every((d) => d !== null && Math.abs(d) <= 3), { before7, k7 });
      // D1
      await up(theme, 'pn-a', 'drafting');
      if (await ev("document.querySelector('.wz-sliver-grip')?.parentElement?.getAttribute('data-open') !== 'true'")) await click('.wz-sliver-grip', 1200);
      await click('#wz-sliver-tab-text', 700);
      await click('[data-text-fold="pagesetup"]', 800);
      const draft = await ev('({ seams: window.__s.seams().length, hint: document.querySelector("[data-seam-hint]")?.textContent ?? null, seen: !!document.querySelector("[data-seam-hint]")?.getClientRects().length })');
      ok(`D1 ${T} Draft has no seam, and Page Settings says where headers, footers and numbers show`, draft.seams === 0 && draft.seen && /Revise/.test(draft.hint ?? ''), draft);
      // D2 (Fable, Dec 24, 5:32 pm): the line stands clear of the rule under it: the first rule below it, as wide as the line.
      // On a LAID-OUT Page (a Verse page here): its folds stand with no air between them, and there the line touched the rule.
      await ev(`(() => { window.wrizoPatchEntry('pn-a', { pageSettings: ${q({ ...SETUP, menuType: 'poem' })} }); window.wrizoFlushNow(); return true; })()`);
      await app.reload();
      await app.waitFor("!document.querySelector('.wz-splash') && !!document.querySelector('.forward-only-editor')", { label: 'the Verse page', timeout: 25000 }).catch(() => {});
      await sleep(1600);
      if (await ev("document.querySelector('.wz-sliver-grip')?.parentElement?.getAttribute('data-open') !== 'true'")) await click('.wz-sliver-grip', 1200);
      await click('#wz-sliver-tab-text', 700);
      await click('[data-text-fold="pagesetup"]', 800);
      // PARKED (EXPORT, Dec 25: the Text menu's Page Settings opens above its row and has no rule between folds, so what the line must stand clear of is that row, or a rule if one is there). As the lines stood, verbatim:
      //   const air = await ev(`(() => { const h = document.querySelector('[data-seam-hint]').getBoundingClientRect(); let y = Infinity; for (const el of document.querySelectorAll('*')) { const r = el.getBoundingClientRect(); if (r.width < h.width * 0.8 || r.left > h.left + 2 || r.right < h.right - 2) continue; const cs = getComputedStyle(el); if ((parseFloat(cs.borderTopWidth) > 0 || cs.boxShadow.includes('inset')) && r.top >= h.bottom - 1) y = Math.min(y, r.top); if (parseFloat(cs.borderBottomWidth) > 0 && r.bottom - parseFloat(cs.borderBottomWidth) >= h.bottom - 1) y = Math.min(y, r.bottom - parseFloat(cs.borderBottomWidth)); } return { gap: Math.round((y - h.bottom) * 10) / 10, laid: !!document.querySelector('.wz-sliver-body[data-typed]') }; })()`);
      //   ok(`D2 ${T} the line stands 10 px clear of the rule under it`, air.laid && air.gap >= 9.5, air);
      const air = await ev(`(() => { const h = document.querySelector('[data-seam-hint]').getBoundingClientRect(); let y = Infinity; for (const el of document.querySelectorAll('*')) { const r = el.getBoundingClientRect(); if (r.width < h.width * 0.8 || r.left > h.left + 2 || r.right < h.right - 2) continue; const cs = getComputedStyle(el); if ((parseFloat(cs.borderTopWidth) > 0 || cs.boxShadow.includes('inset')) && r.top >= h.bottom - 1) y = Math.min(y, r.top); if (parseFloat(cs.borderBottomWidth) > 0 && r.bottom - parseFloat(cs.borderBottomWidth) >= h.bottom - 1) y = Math.min(y, r.bottom - parseFloat(cs.borderBottomWidth)); } const row = document.querySelector('[data-text-menu] [data-text-fold="pagesetup"]')?.getBoundingClientRect(); if (row && row.top >= h.bottom - 1) y = Math.min(y, row.top); return { gap: Math.round((y - h.bottom) * 10) / 10, row: !!row, laid: document.querySelector('[data-text-menu]')?.getAttribute('data-text-type') === 'poem' }; })()`);
      ok(`D2 [successor] ${T} on a Verse Page the line stands 10 px clear of what is under it, its row or a rule`, air.laid && air.row && air.gap >= 9.5, air);
    }
  });
} catch (e) { console.log('HARNESS ERROR', (e && e.stack) || e); fails += 1; }
console.log(fails === 0 ? `\nPAGE-SEAM-LIVE-DEC23 VERIFY: PASS (${count} checks)` : `\nPAGE-SEAM-LIVE-DEC23 VERIFY: FAIL - ${fails}/${count} failed`);
process.exit(fails === 0 ? 0 : 1);
