// SEARCH FROM THE KEYBOARD, AND WHERE SHE STANDS WHEN IT SHUTS (Fable, Dec 25). Two of our own comments said Search was on Ctrl + F, and no key was there. Shut, it left the keyboard nowhere; its × left every find lit on her
// Page; on a screenplay a find moved nothing and lit nothing; and a word found 3,500 times drew 3,500 rows at each letter.
//   Prose, in Machina and Nomad, 1366 x 768:
//   SK1  Ctrl + F opens Search on This Page with the keyboard in its field, and the browser's own bar is not asked for
//   SK2  what she types right behind the chord is in the field, and none of it in her words
//   SK3  looked and shut with Esc: her caret and her Page are where they were, and nothing is lit
//   SK4  Enter to a find, then Esc: her caret stands behind that word, and the next letter goes there
//   SK5  the × shuts Search as Esc does: nothing lit, the keyboard in her words
//   SK6  a press on her Page, then Esc: Search has gone, nothing is lit
//   SK7  Ctrl + H opens it with Replace open
//   SK8  a word found 1,200 times: some hundred rows stand, more when she reaches their end, and the count says all of them
//   SK9  in Free Write, and where there is no Page, the chord is the browser's own
//   SK13 with a person's page standing beside hers, Ctrl + F shows Search in its place, and Esc gives the place back (it opened behind it, unseen)
//   SK14 and Names, asked of Find or Do with something standing there, shows: what stood beside has gone
//   A screenplay, in Machina and Arbor:
//   SK10 a find is lit on its line and brought into view; Enter goes to the next
//   SK11 Esc: her caret stands in that line behind the word
//   SK12 looked and shut: her own line is where it was on the screen
// Run: node scripts/harness/search-keys-dec25.mjs (from apps/desktop; Actions or the box).
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_FLOURISH: '1', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got).slice(0, 600)}`}`); };
const W = 'The harbor was empty before the bell and nobody in the street would say so. ';
const LINES = Array.from({ length: 30 }, (_, i) => [['scene', `INT. HARBOR OFFICE ${i + 1} - NIGHT`], ['action', `Rain on the glass.${[4, 17, 26].includes(i) ? ' A lantern goes out.' : ''}`], ['character', 'ODILE'], ['dialogue', 'Nobody came by the harbor road.']]).flat();
const scenes = [];
LINES.forEach(([t, text], k) => { const el = { id: `sk-${k}`, t, text }; if (t === 'scene') scenes.push({ id: el.id, heading: el, body: [] }); else scenes[scenes.length - 1].body.push(el); });
// the words of a screenplay as the app itself renders them (store/scriptText.ts): a speech stands right under its name
const TEXT = LINES.map(([t, text], k) => (k ? (t === 'dialogue' ? '\n' : '\n\n') : '') + text).join('');

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const soft = async (expr, timeout = 8000) => { try { await app.waitFor(expr, { label: expr.slice(0, 60), timeout }); return true; } catch { return false; } };
    const press = async (x, y) => { await app.mouseMove(x, y); await sleep(40); await app.mouseDown(x, y); await sleep(40); await app.mouseUp(x, y); };
    const begin = async (theme) => {
      await app.emulateDpr(1, 1366, 768);
      await ev("location.hash = '#/'; true"); await sleep(300);
      await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version', '9'); localStorage.setItem('wrizo-intake', '0'); localStorage.setItem('wrizo-theme', ${J(theme)}); true`);
      await app.reload();
      await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 20000 });
      await ev(`(() => { const W = window, now = '2026-04-02T00:00:00.000Z', w = ${J(W)};
        W.wrizoCreateJournalPage({ id: 'sk-page', text: Array.from({ length: 60 }, (_, i) => 'Paragraph ' + (i + 1) + '. ' + w.repeat(4).trim()).join('\\n\\n'), createdAt: now, source: 'page', origin: 'loose', pageType: 'manuscript' }); localStorage.setItem('wrizo-mode-page-sk-page', 'drafting');
        W.wrizoCreateJournalPage({ id: 'sk-many', text: Array.from({ length: 60 }, () => 'reed '.repeat(20).trim()).join('\\n\\n'), createdAt: now, source: 'page', origin: 'loose', pageType: 'manuscript' }); localStorage.setItem('wrizo-mode-page-sk-many', 'drafting');
        W.wrizoCreateJournalPage({ id: 'sk-free', text: 'A page she is writing freely.', createdAt: now, source: 'page', origin: 'loose' }); localStorage.setItem('wrizo-mode-page-sk-free', 'journal');
        const h = W.wrizoCreateProject('The Harbor', 'creative'); W.wrizoCreateJournalPage({ id: 'sk-story', text: 'Odile Marsh came in by the harbor gate. The bell rang twice.', createdAt: now, source: 'page', origin: 'project', projectId: h.id, orderIndex: 0, pageType: 'manuscript' }); W.wrizoPatchEntry('sk-story', { pageSettings: { menuType: 'story' } }); localStorage.setItem('wrizo-mode-page-sk-story', 'drafting');
        W.wrizoCreateJournalPage({ id: 'sk-people', text: 'People', pageType: 'board', createdAt: now, source: 'page', origin: 'project', projectId: h.id, boxes: [{ id: 'skp', kind: 'text', x: .05, y: .05, w: .2, h: .1, z: 1, seq: 0, text: 'Odile Marsh\\nThe harbor master.', updatedAt: now, cardKind: 'person' }] });
        const s = W.wrizoCreateProject('Low Water', 'creative'); W.wrizoCreateJournalPage({ id: 'sk-script', text: ${J(TEXT)}, pageType: 'script', createdAt: now, source: 'page', origin: 'project', projectId: s.id, orderIndex: 0 });
        W.wrizoPatchEntry('sk-script', { script: ${J({ v: 1, scenes })}, pageSettings: { name: 'Act One' } }); localStorage.setItem('wrizo-mode-page-sk-script', 'drafting'); W.wrizoFlushNow();
        if (!W.__chord) { W.__chord = 1; W.addEventListener('keydown', (e) => { if (e.ctrlKey && /^[fh]$/i.test(e.key)) setTimeout(() => { W.__taken = e.defaultPrevented; }, 0); }, true); } return true; })()`);
    };
    const go = async (id, ready) => { await ev(`location.hash = '#/page/${id}'; true`); await soft(ready, 20000); await soft("!document.querySelector('.wz-splash')"); await sleep(1500); };
    const chord = async (k) => { await ev('window.__taken = null; true'); await app.keyCombo(k); await sleep(700); return ev('window.__taken'); };
    const OPEN = "!!document.querySelector('.wz-tutor-panel[data-open=\"true\"] .reorg-search')";
    const at = () => ev(`(() => { const ed = document.querySelector('.forward-only-editor'), g = getSelection(), a = document.activeElement; let caret = null;
      if (ed && g.rangeCount && ed.contains(g.getRangeAt(0).startContainer)) { const r = g.getRangeAt(0), q = document.createRange(); q.setStart(ed, 0); q.setEnd(r.startContainer, r.startOffset); caret = q.toString().length; }
      return { keys: a === ed ? 'words' : a?.matches?.('[data-search-q]') ? 'field' : a?.classList.contains('script-el') ? 'line' : a?.tagName, caret, scroll: Math.round(ed?.closest('.mode-scroll')?.scrollTop ?? -1), open: ${OPEN},
        lit: [...CSS.highlights.entries()].filter(([k]) => k.startsWith('wz-search')).reduce((n, [, v]) => n + v.size, 0), q: document.querySelector('[data-search-q]')?.value ?? null }; })()`);
    const near = (a, b, by = 3) => Math.abs(a - b) <= by;
    const home = async () => { const r = await ev("(() => { const s = document.querySelector('.forward-only-editor').closest('.mode-scroll'); s.scrollTop = s.scrollHeight * .6; const b = s.getBoundingClientRect(); return [b.left + b.width * .4, b.top + b.height * .55]; })()"); await sleep(250); await press(r[0], r[1]); await sleep(400); return at(); };

    for (const [theme, name] of [['machina', 'Machina'], ['nomad', 'Nomad']]) {
      const tag = `[${name}]`;
      await begin(theme);
      await go('sk-page', "!!document.querySelector('.forward-only-editor')");
      const h1 = await home();
      const took = await chord('f'), o1 = await at();
      ok(`${tag} SK1 Ctrl + F opens Search with the keyboard in its field`, took === true && o1.open && o1.keys === 'field', { took, o1 });
      await app.typeKeys('bell'); await sleep(500);
      const looking = await at(); await app.key('Escape'); await sleep(700);
      const s3 = await at();
      ok(`${tag} SK3 looked and shut: her caret and her Page are where they were, nothing lit`, looking.lit > 200 && s3.keys === 'words' && s3.caret === h1.caret && near(s3.scroll, h1.scroll) && !s3.open && s3.lit === 0, { h1, looking, s3 });
      const before = await ev("document.querySelector('.forward-only-editor').innerText.length");
      await app.keyCombo('f'); await app.typeKeys('street'); await sleep(700);
      const s2 = await at(), after = await ev("document.querySelector('.forward-only-editor').innerText.length");
      ok(`${tag} SK2 what she types right behind the chord is in the field, none of it in her words`, s2.q === 'street' && before === after, { s2, before, after });
      await app.key('Enter'); await sleep(350); await app.key('Escape'); await sleep(700); await app.typeKeys('#'); await sleep(250);
      const s4 = await at(), typed = await ev("document.querySelector('.forward-only-editor').innerText.replace(/\\u200b/g, '').match(/.{0,14}#.{0,8}/)?.[0]");
      ok(`${tag} SK4 Enter, Esc: her caret stands behind the word she went to`, s4.keys === 'words' && /street# would/.test(typed ?? ''), { s4, typed });
      const h5 = await home();
      await chord('f'); await app.typeKeys('bell'); await sleep(450);
      const x = await ev("(() => { const e = [...document.querySelectorAll('.wz-tutor-grip, .nomad-menu-close, [data-search-back]')].find((b) => { const r = b.getBoundingClientRect(); if (!r.width) return false; const h = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return h && (h === b || b.contains(h)); }); if (!e) return null; const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; })()");
      if (x) await press(x[0], x[1]); await sleep(800);
      const s5 = await at();
      ok(`${tag} SK5 the \u00d7 shuts Search as Esc does: nothing lit, the keyboard in her words`, !!x && !s5.open && s5.lit === 0 && s5.keys === 'words' && s5.caret === h5.caret, { x, h5, s5 });
      await chord('f'); await app.typeKeys('bell'); await sleep(450);
      const on = await ev("(() => { const s = document.querySelector('.forward-only-editor').closest('.mode-scroll').getBoundingClientRect(); return [s.left + s.width * .4, s.top + s.height * .5]; })()");
      await press(on[0], on[1]); await sleep(300); await app.key('Escape'); await sleep(800);
      const s6 = await at();
      ok(`${tag} SK6 a press on her Page, then Esc: Search has gone, nothing is lit`, !s6.open && s6.lit === 0 && s6.keys === 'words', s6);
      const h = await chord('h');
      ok(`${tag} SK7 Ctrl + H opens it with Replace open`, h === true && (await soft("!!document.querySelector('.reorg-search [data-replace-with]') || (!!document.querySelector('[data-search-q]') && document.querySelector('.reorg-search-title')?.textContent.length > 0)", 2000)) && (await (async () => { await ev("(() => { const i = document.querySelector('[data-search-q]'); i.focus(); i.select(); return true; })()"); await app.typeKeys('bell'); return soft("!!document.querySelector('.reorg-search [data-replace-with]')", 2500); })()), { h, s: await at() });
      await app.key('Escape'); await sleep(500);
      await go('sk-many', "!!document.querySelector('.forward-only-editor')");
      await chord('f'); await app.typeKeys('reed'); await sleep(900);
      const rows = () => ev("({ rows: document.querySelectorAll('[data-search-hit]').length, says: document.querySelector('[data-search-count]')?.textContent, rest: !!document.querySelector('[data-search-rest]') })");
      const r1 = await rows(); await ev("document.querySelector('[data-search-rest]')?.scrollIntoView({ block: 'end' }); true"); await sleep(700);
      const r2 = await rows();
      ok(`${tag} SK8 a word found 1,200 times: a hundred rows or so, more at their end, all of them counted`, r1.rows <= 260 && r1.rows >= 60 && r1.rest && r2.rows > r1.rows && /1,?200/.test(r1.says ?? ''), { r1, r2 });
      await app.key('Escape'); await sleep(400);
      await go('sk-free', "!!document.querySelector('.forward-only-editor')");
      const free = await chord('f'), freeOpen = await ev(OPEN);
      await ev("location.hash = '#/shelf-board'; true"); await sleep(1500);
      await ev("location.hash = '#/import'; true"); await sleep(1200);
      const none = await chord('f');
      await ev("document.querySelector('[data-import-window] [data-file-close]')?.click(); true");   // (EXPORT, Dec 27: #/import is now the Import window over the Shelf, so it is closed before going on)
      if (theme === 'machina') {
        await go('sk-story', "!!document.querySelector('.forward-only-editor')");
        await ev("document.getElementById('wz-sliver-tab-names')?.click(); true"); await soft("!!document.querySelector('.wz-sliver-panel .wz-cast-face')", 6000); await sleep(300);
        await ev("document.querySelector('.wz-sliver-panel .wz-cast-face')?.click(); true");
        const SPLIT = "document.querySelector('.desk-frame-stage')?.dataset.split === 'true'", SEEN = "(() => { const i = document.querySelector('[data-search-q]'); return !!i && getComputedStyle(i).visibility === 'visible' && i.getBoundingClientRect().width > 60; })()";
        const stood = await soft(SPLIT, 6000); await sleep(600);
        const c13 = await ev("(() => { const e = document.querySelector('.forward-only-editor').getBoundingClientRect(); return [e.left + 60, e.top + 12]; })()"); await press(c13[0], c13[1]); await sleep(300);
        await chord('f'); await app.typeKeys('bell'); await sleep(600);
        const seen = await ev(SEEN), q = await ev("document.querySelector('[data-search-q]')?.value"); await app.key('Escape'); await sleep(900);
        const back = await ev(SPLIT), s13 = await at();
        ok(`${tag} SK13 with a person beside her Page Ctrl + F shows Search, and Esc gives the place back`, stood && seen && q === 'bell' && back && !s13.open && s13.keys === 'words', { stood, seen, q, back, s13 });
        await app.keyCombo('k'); await sleep(500); await app.typeKeys('names'); await sleep(500); await app.key('Enter');
        const names = await soft("(() => { const e = document.querySelector('.wz-sliver-panel[data-open=\"true\"]'); return !!e && getComputedStyle(e).visibility === 'visible' && !!document.querySelector('.wz-sliver-panel .wz-cast-face'); })()", 5000);
        ok(`${tag} SK14 and Names, asked of Find or Do there, shows`, names && !(await ev(SPLIT)), { names, split: await ev(SPLIT) });
      }
      ok(`${tag} SK9 in Free Write, and where there is no Page, the chord is the browser's own`, free === false && !freeOpen && none === false, { free, freeOpen, none });
    }

    for (const [theme, name] of [['machina', 'Machina'], ['plateau', 'Arbor']]) {
      const tag = `[${name}, a screenplay]`;
      await begin(theme);
      await go('sk-script', "!!document.querySelector('.script-el')");
      const line = () => ev(`(() => { const c = document.querySelector('.desk-frame-scroll-cap'), e = document.querySelector('.script-el-active'), a = document.activeElement, b = c.getBoundingClientRect(); const cur = [...CSS.highlights.entries()].find(([k]) => k.startsWith('wz-search-cur'))?.[1]; const r = cur ? [...cur][0]?.getBoundingClientRect() : null;
        return { scroll: Math.round(c.scrollTop), text: e?.innerText ?? null, keys: a === e, top: e ? Math.round(e.getBoundingClientRect().top - b.top) : null, lit: [...CSS.highlights.entries()].filter(([k]) => k.startsWith('wz-search-') && !k.startsWith('wz-search-cur')).reduce((n, [, v]) => n + v.size, 0), cur: r ? r.top >= b.top && r.bottom <= b.bottom : null, i: Number(e?.dataset.docIndex) }; })()`);
      // SUCCESSOR (TRUST, Dec 27: her script's sheet stands at the Page's size, so at 900 no action line may stand well inside the window; the sheet is stepped until one does (Fable, 5:14 am)). As it stood, verbatim:
      //> await ev("(() => { document.querySelector('.desk-frame-scroll-cap').scrollTop = 900; return true; })()"); await sleep(300);
      await ev("(() => { const c = document.querySelector('.desk-frame-scroll-cap'); for (let y = 900; y < 1500; y += 60) { c.scrollTop = y; const b = c.getBoundingClientRect(); if ([...document.querySelectorAll('.script-el[data-type=action]')].some((x) => { const r = x.getBoundingClientRect(); return r.top > b.top + 120 && r.bottom < b.bottom - 160; })) break; } return true; })()"); await sleep(300);
      const spot = await ev("(() => { const c = document.querySelector('.desk-frame-scroll-cap').getBoundingClientRect(); const e = [...document.querySelectorAll('.script-el[data-type=\"action\"]')].find((x) => { const r = x.getBoundingClientRect(); return r.top > c.top + 120 && r.bottom < c.bottom - 160; }); const r = e.getBoundingClientRect(); return [r.left + 60, r.top + r.height / 2]; })()");
      await press(spot[0], spot[1]); await sleep(600);
      const mine = await line();
      await chord('f'); await app.typeKeys('lantern'); await sleep(900);
      const f1 = await line(); await app.key('Enter'); await sleep(900); const f2 = await line();
      ok(`${tag} SK10 a find is lit on its line and brought into view; Enter goes to the next`, f1.lit === 3 && f1.cur === true && f2.cur === true && f1.scroll !== f2.scroll, { f1, f2 });
      await app.key('Escape'); await sleep(900); await app.typeKeys('#'); await sleep(300);
      const f3 = await line();
      ok(`${tag} SK11 Esc: her caret stands in that line behind the word`, f3.keys && /lantern# goes out/.test(f3.text ?? '') && f3.lit === 0, f3);
      await press(...(await ev("(() => { const c = document.querySelector('.desk-frame-scroll-cap').getBoundingClientRect(); const e = [...document.querySelectorAll('.script-el[data-type=\"action\"]')].find((x) => { const r = x.getBoundingClientRect(); return r.top > c.top + 120 && r.bottom < c.bottom - 100; }); const r = e.getBoundingClientRect(); return [r.left + 60, r.top + r.height / 2]; })()"))); await sleep(700);
      const w1 = await line(); await chord('f'); await app.typeKeys('office 2'); await sleep(900); const moved = await line(); await app.key('Escape'); await sleep(1200); const w2 = await line();
      ok(`${tag} SK12 looked and shut: her own line is where it was on the screen`, w2.keys && w2.i === w1.i && near(w2.top, w1.top, 6) && w2.lit === 0, { mine, w1, moved, w2 });
    }
  });
} catch (e) {
  fails += 1;
  console.log(`HARNESS ERROR ${e && e.stack ? e.stack : e}`);
}
const EXPECTED = 26;
const pass = count === EXPECTED && fails === 0;
console.log(pass ? `\nSEARCH-KEYS-DEC25 VERIFY: PASS (${count} checks)` : `\nSEARCH-KEYS-DEC25 VERIFY: FAIL - ${fails}/${count} failed${count === EXPECTED ? '' : ` (expected ${EXPECTED} checks)`}`);
process.exit(pass ? 0 : 1);
