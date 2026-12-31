// WHERE SHE WAS ON EACH PAGE, WHILE THE APP IS OPEN (Fable, Dec 25; store/herPlaces.ts). One place was kept, the last she left: a look at another Section, or at a Board, and back threw her to the last line of a long chapter.
//   V1  the middle of a long Section, another Section by the list and back by the list: the same line, where it stood, her caret in it and the keyboard with it
//   V2  a Board, and Back: the same
//   V3  the line at a Section's foot reads on: it opens at its start, though she has been in the middle of it
//   V4  a find of Find or Do wins over the place she had
//   V5  words put in above her while she was away: her caret stands beside the same words
//   V6  a menu opened and shut by its own key: her Page has its size again
//   V7  a screenplay: another Page and back: her line, her caret, the page where it was
//   V8  nothing of it is saved
//   V10 a wide Board: its far corner, a Page, and Back: the Board stands where she left it (components/board/tagDoor.ts)
//   V9  another theme, then hers again: her words are laid out anew, and the line she is on stays where it stands
//   V11 (Fable, Dec 30) a Page of one line, at its top: another theme, and hers again: her line stands on the page in both, and the page at its top (Nomad's page begins higher than the others': held where it had stood, her line went up out of sight and the Page looked empty)
// Run: node scripts/harness/her-places-dec25.mjs (from apps/desktop; Actions or the box).
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_FLOURISH: '1', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got).slice(0, 700)}`}`); };
const LOOKS = [['machina', 'Machina', 1366, 768], ['plateau', 'Arbor', 2560, 1250], ['flux', 'Flux', 1366, 768], ['nomad', 'Nomad', 2560, 1250]];
const LINE = 'The tide came in under the door and Maren counted the hulls again, nine in and one out, and wrote the number down in the book with a hand that did not shake.';
const LONG = (what) => Array.from({ length: 120 }, (_, i) => `(${i + 1}) ${LINE.replace('tide', i === 100 ? `${what} zebra` : what)}`).join('\\n\\n');
const PLACE = `(() => { const ed = document.querySelector('.forward-only-editor'), s = getSelection(); if (!ed || !s.rangeCount || !ed.contains(s.focusNode)) return { at: null };
  const r = document.createRange(); r.selectNodeContents(ed); r.setEnd(s.focusNode, s.focusOffset); const row = (s.focusNode.nodeType === 1 ? s.focusNode : s.focusNode.parentElement).closest('.wz-row');
  return { at: r.toString().length, y: row ? Math.round(row.getBoundingClientRect().top) : null, row: row ? row.textContent.slice(0, 6) : null, here: document.activeElement === ed, page: location.hash.slice(7), wide: Math.round(document.querySelector('.mode-page')?.getBoundingClientRect().width ?? 0) }; })()`;
const LINEAT = `(() => { const el = document.querySelector('.script-el-active'), s = getSelection(), cap = document.querySelector('.desk-frame-scroll-cap'); if (!el || !s.rangeCount || !el.contains(s.focusNode)) return { line: el?.dataset.docIndex ?? null, at: null };
  const r = document.createRange(); r.selectNodeContents(el); r.setEnd(s.focusNode, s.focusOffset); return { line: el.dataset.docIndex, at: r.toString().length, scroll: Math.round(cap?.scrollTop ?? 0), y: Math.round(el.getBoundingClientRect().top) }; })()`;
// SUCCESSOR (Fable, Dec 30: the tab last used at a Page's edge is this sitting's own since Nick's 5:26 pm; store/pageEdge.ts). As it stood, verbatim:
//> const KEYS = "Object.keys(localStorage).concat(Object.keys(sessionStorage)).filter((k) => k !== 'wrizo-way-back').sort()";   // (the way back's own slot comes and goes)
const KEYS = "Object.keys(localStorage).concat(Object.keys(sessionStorage)).filter((k) => k !== 'wrizo-way-back' && k !== 'wz-last-menus').sort()";   // (the way back's own slot comes and goes)

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const soft = async (expr, timeout = 9000) => { try { await app.waitFor(expr, { label: expr.slice(0, 60), timeout }); return true; } catch { return false; } };
    const start = async (theme, W, H) => {
      await app.emulateDpr(1, W, H);
      await ev("location.hash = '#/'; true"); await sleep(200);
      await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen-2', '1'); localStorage.setItem('wrizo-theme', '${theme}'); true`);
      await app.reload();
      await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 20000 });
      await ev(`(() => { const W = window, now = '2026-04-02T00:00:00.000Z', s = W.wrizoCreateProject('Low Water', 'creative'), page = (id, n, text, name) => { W.wrizoCreateJournalPage({ id, text, createdAt: now, source: 'page', origin: 'project', projectId: s.id, orderIndex: n, pageType: 'manuscript' }); W.wrizoPatchEntry(id, { pageSettings: { name } }); localStorage.setItem('wrizo-mode-page-' + id, 'drafting'); };
        page('pa', 0, '${LONG('tide')}', 'The Wall'); page('pb', 1, '${LONG('river')}', 'The Stair');
        W.wrizoCreateJournalPage({ id: 'pc', text: 'People', createdAt: now, source: 'page', origin: 'project', projectId: s.id, orderIndex: 2, pageType: 'board', boxes: [{ id: 'k1', kind: 'text', text: 'Maren Oake', x: 80, y: 80, w: 220, h: 120 }] });
        W.wrizoCreateJournalPage({ id: 'pw', text: 'Everything', createdAt: now, source: 'page', origin: 'project', projectId: s.id, orderIndex: 3, pageType: 'board', boxes: Array.from({ length: 60 }, (_, i) => ({ id: 'w' + i, kind: 'text', text: 'Card ' + i, x: (i % 12) * 0.42 + 0.04, y: Math.floor(i / 12) * 0.36 + 0.04, w: 0.34, h: 0.2 })) });
        const body = Array.from({ length: 60 }, (_, i) => ({ id: 'ps-' + (i + 1), t: 'action', text: '(' + (i + 1) + ') Maren counts the ropes and the lamp burns low over the water.' }));
        W.wrizoCreateJournalPage({ id: 'ps', text: 'INT. HARBOR - NIGHT', createdAt: now, source: 'page', origin: 'loose', pageType: 'script' }); W.wrizoPatchEntry('ps', { script: { v: 1, scenes: [{ id: 'ps-0', heading: { id: 'ps-0', t: 'scene', text: 'INT. HARBOR - NIGHT' }, body }] } });
        W.wrizoCreateJournalPage({ id: 'pz', text: 'Nobody had asked the harbormaster.', createdAt: now, source: 'page', origin: 'loose', pageType: 'manuscript' }); localStorage.setItem('wrizo-mode-page-pz', 'drafting');
        W.wrizoFlushNow(); return true; })()`);
      await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams again', timeout: 20000 });
    };
    const settle = async () => { await soft("!!document.querySelector('.forward-only-editor, .script-sheet, .board-canvas') && !document.querySelector('.wz-splash')", 20000); await sleep(1500); };
    const go = async (h) => { await ev(`location.hash = '#/page/${h}'; true`); await settle(); };
    const back = async () => { await ev('history.back(); true'); await sleep(300); await settle(); };
    const press = async (x, y) => { await app.mouseMove(x - 9, y); await sleep(60); await app.mouseMove(x, y); await sleep(250); await app.mouseDown(x, y); await app.mouseUp(x, y); await sleep(500); };
    const middle = async () => { await ev("(() => { const s = document.querySelector('.mode-scroll'); s.scrollTop = s.scrollHeight * 0.5; return true; })()"); await sleep(500);
      const p = await ev("(() => { const b = document.querySelector('.mode-page').getBoundingClientRect(), y = innerHeight * 0.55, row = [...document.querySelectorAll('.wz-row')].find((r) => { const q = r.getBoundingClientRect(); return /^\\(\\d+\\)/.test(r.textContent) && q.top > y; }); const q = row.getBoundingClientRect(); return [Math.round(q.left + Math.min(q.width, b.width) * 0.4), Math.round(q.top + 10)]; })()"); await press(...p); };
    const place = () => ev(PLACE);
    const chord = async (k) => { await ev(`(document.activeElement || document.body).dispatchEvent(new KeyboardEvent('keydown', { key: '${k}', code: 'Bracket${k === '[' ? 'Left' : 'Right'}', ctrlKey: true, bubbles: true, cancelable: true })); true`); await sleep(1100); };
    const near = (a, b) => a.at > 5000 && b.at === a.at && b.page === a.page && Math.abs(b.y - a.y) <= 3;
    const row = (id) => ev(`(() => { const r = [...document.querySelectorAll('[data-part-row="${id}"]')].find((e) => e.getClientRects().length); if (!r) return false; (r.querySelector('button, [role="button"]') ?? r).click(); return true; })()`);
    for (const [theme, name, W, H] of LOOKS) {
      try {
        await start(theme, W, H); for (const id of ['pb', 'pc', 'pw', 'ps', 'pa']) await go(id);
        const keys = await ev(KEYS); await middle();
        // the Sections list, in the left menu
        await chord('['); await ev("[...document.querySelectorAll('[role=\"tab\"], button')].find((b) => /^(Sections|SECTIONS)$/.test(b.getAttribute('aria-label') || b.textContent.trim()) && b.getClientRects().length)?.click(); true"); await sleep(700);
        const a = await place(), went = await row('pb'); await settle(); const there = await place(), cameBack = await row('pa'); await settle(); const b = await place();
        ok(`[${name}] V1 another Section by the list and back by the list: the same line, where it stood, the keyboard in it`, went && cameBack && there.page.startsWith('pb') && near(a, b) && b.here, { went, cameBack, a, there, b });
        await chord('[');
        await middle(); const c = await place(); await go('pc'); await back(); const d = await place();
        ok(`[${name}] V2 a Board, and Back: the same line, where it stood`, near(c, d), { c, d });
        await go('pb'); await middle(); const mid = await place(); await go('pa'); const stepped = await ev("(() => { const b = document.querySelector('[data-part-go=\"pb\"]'); if (!b) return false; b.click(); return true; })()"); await settle(); const e = await place();
        ok(`[${name}] V3 the way to the next Section opens it at its start, though she has been in its middle`, mid.at > 5000 && stepped && e.page.startsWith('pb') && e.at === 0, { mid, stepped, e });
        await go('pa'); await middle(); await go('pc'); await app.keyCombo('k'); await sleep(700); await app.typeKeys('tide zebra'); await sleep(900); await app.key('Enter'); await settle(); const f = await place();
        ok(`[${name}] V4 a find in it wins over the place she had`, f.page.startsWith('pa') && f.row === '(101) ', f);
        await middle(); const g = await place(); const near5 = await ev("(() => { const s = getSelection(); return s.focusNode.textContent.slice(Math.max(0, s.focusOffset - 12), s.focusOffset + 12); })()"); await go('pc');
        const had = await ev("(() => new Promise((r) => { const o = indexedDB.open('wrizo-store-v1'); o.onsuccess = () => { const q = o.result.transaction('journalEntries').objectStore('journalEntries').get('pa'); q.onsuccess = () => r(q.result?.text ?? ''); }; }))()");
        await ev(`window.wrizoPatchEntry('pa', { text: ${J('A line put in above.\n\n')} + ${J(had)} }); window.wrizoFlushNow(); true`);
        await back(); const h = await place(); const near6 = await ev("(() => { const s = getSelection(); return s.focusNode.textContent.slice(Math.max(0, s.focusOffset - 12), s.focusOffset + 12); })()");
        ok(`[${name}] V5 words put in above her while she was away: her caret stands beside the same words`, h.at === g.at + 22 && near6 === near5 && h.row === g.row, { g, h, near5, near6 });
        const wide = h.wide; await chord('['); const open = (await place()).wide; await chord('['); await sleep(500); const shut = (await place()).wide;
        ok(`[${name}] V6 a menu opened and shut by its own key: her Page has its size again`, wide > 300 && open <= wide && Math.abs(shut - wide) <= 1, { wide, open, shut });
        await go('ps'); await ev("(() => { const s = document.querySelector('.desk-frame-scroll-cap'); s.scrollTop = s.scrollHeight * 0.4; return true; })()"); await sleep(400);
        const p = await ev("(() => { const l = [...document.querySelectorAll('.script-el')].find((e) => { const r = e.getBoundingClientRect(); return r.top > innerHeight * 0.5; }), r = l.getBoundingClientRect(); return [Math.round(r.left + 120), Math.round(r.top + 8)]; })()"); await press(...p); await sleep(400);
        const m = await ev(LINEAT); await go('pb'); await go('ps'); const n = await ev(LINEAT);
        ok(`[${name}] V7 a screenplay, another Page and back: her line, her caret, the page where it was`, Number(m.line) > 5 && m.at > 0 && n.line === m.line && n.at === m.at && Math.abs(n.scroll - m.scroll) <= 2, { m, n });
        const now = await ev(KEYS);
        ok(`[${name}] V8 nothing of it is saved`, J(now) === J(keys), { more: now.filter((k) => !keys.includes(k)), less: keys.filter((k) => !now.includes(k)) });
        await go('pa'); await middle(); const q = await place(), other = theme === 'nomad' ? 'machina' : 'nomad'; await ev(`window.wrizoTheme.set('${other}'); true`); await sleep(1400); const r = await place(); await ev(`window.wrizoTheme.set('${theme}'); true`); await sleep(1400); const s = await place();
        ok(`[${name}] V9 another theme, and hers again: the line she is on stays where it stands`, near(q, r) && near(q, s), { q, r, s });
        const board = () => ev("(() => { const c = document.querySelector('.board-canvas'); if (!c) return null; const at = []; for (let n = c; n; n = n.parentElement) if (n.scrollTop > 1 || n.scrollLeft > 1) at.push([Math.round(n.scrollLeft), Math.round(n.scrollTop)]); return at; })()");
        await go('pw'); await ev("(() => { for (let n = document.querySelector('.board-canvas'); n; n = n.parentElement) { n.scrollLeft = 1500; n.scrollTop = 700; } return true; })()"); await sleep(400); const u = await board(); await go('pa'); await back(); const w = await board();
        ok(`[${name}] V10 a wide Board, its far corner, a Page and Back: it stands where she left it`, !!u && u.length > 0 && u[0][0] + u[0][1] > 300 && J(u) === J(w), { u, w });
        const first = () => ev("(() => { const s = document.querySelector('.mode-scroll'), r = document.querySelector('.mode-page .wz-row'); if (!s || !r) return null; const a = s.getBoundingClientRect(), b = r.getBoundingClientRect(); return { seen: b.top >= a.top - 1 && b.bottom <= Math.min(a.bottom, innerHeight) + 1, scroll: Math.round(s.scrollTop) }; })()");
        await go('pz'); const tops = [await first()]; for (const to of [other, theme]) { await ev(`window.wrizoTheme.set('${to}'); true`); await sleep(1400); tops.push(await first()); }
        ok(`[${name}] V11 a Page of one line at its top, another theme and hers again: her line stands on the page in each, and the page at its top`, tops.length === 3 && tops.every((s) => s && s.seen && s.scroll === 0), tops);
      } catch (e) { ok(`[${name}] ran to its end`, false, String(e).slice(0, 300)); }
    }
  });
} catch (e) {
  fails += 1;
  console.log(`HARNESS ERROR ${e && e.stack ? e.stack : e}`);
}
const EXPECTED = 44;   // 40 until V11 (Dec 30)
const pass = count === EXPECTED && fails === 0;
console.log(pass ? `\nHER-PLACES-DEC25 VERIFY: PASS (${count} checks)` : `\nHER-PLACES-DEC25 VERIFY: FAIL - ${fails}/${count} failed${count === EXPECTED ? '' : ` (expected ${EXPECTED} checks)`}`);
process.exit(pass ? 0 : 1);
