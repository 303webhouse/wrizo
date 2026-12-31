// THE SEARCH DOOR OPENS THE SEARCH AGAIN (Fable, Nov 22, 3:20 pm; POLISH's writing audit R3, run 45076050345 live / 45076053647 preview, all 4 jobs: "after the writer clicks back into the page, the search door does nothing"). The repro: on a Page press the top
// rail's search door [data-top-search], type "toll", press Enter (2 hits), click back into the page and type, press the door again: the Back drawer stays shut (.wz-tutor-panel data-open is not 'true'), the Replace toggle sits under the page's stage, focus is left on
// the door, and the search is still open behind the drawer ([data-search-q] still reads "toll"). The cause, from the source: going back to the page shuts the drawer but leaves the search open; openSearch on an open search only bumps `opened`
// (reorg/search/searchStore.ts) and the drawer opens only in the effect keyed on [search.open] (components/Tutor.tsx), so the bump never reaches it.
//   SD0  PREMISE: the first press of the door opens the Back drawer on the search, and typing "toll" and Enter finds it; a click into the page shuts the drawer and the search stays open
//   SD1  the door pressed again opens the Back drawer on her search: .wz-tutor-panel is open, [data-search-q] is on screen (the element under its centre is inside the drawer) and still reads what she searched
//   SD2  and it is the SAME search: Replace's toggle is reachable too (on screen, inside the drawer), and the word is still selected for typing over (the field holds the focus)
//   SD3  closing the search (its own back arrow / Escape) still gives the Back menu back as it was, and a door pressed after THAT opens a fresh search (the premise of the old behaviour)
// In Machina (?reorg=1) and Arbor (?reorg=1&arbor2=1 with the preview door ?reorglift=plateau.*).
// Run: node scripts/harness/search-door-reopens.mjs (from apps/desktop; a box turn or Actions)
import { withHarness } from '../runtime-verify.mjs';
import { pressFindRow } from '../find-door.mjs';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
const TEXT = 'The toll road ran along the river. She paid the toll at dusk and wrote it down.';
const LIFT = ['top', 'front', 'back', 'split', 'uplink'].map((p) => `plateau.${p}`).join(',');
const CFGS = [{ name: 'Machina', theme: 'machina', q: 'reorg=1' }, { name: 'Arbor', theme: 'plateau', q: `reorg=1&arbor2=1&reorglift=${LIFT}` }];
const READ = () => `(() => {
  const tp = document.querySelector('.wz-tutor-panel'); const q = document.querySelector('[data-search-q]'); const rep = document.querySelector('[data-search-replace-toggle], [data-replace-toggle]');
  const inside = (el) => { if (!el) return null; const r = el.getBoundingClientRect(); if (r.width <= 0 || r.height <= 0) return false; const t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!(t && (t === el || el.contains(t) || (tp && tp.contains(t)))); };
  return { open: tp ? tp.getAttribute('data-open') : null, q: q ? q.value : null, qOnScreen: inside(q), repOnScreen: rep ? inside(rep) : null, hasRep: !!rep, qFocused: !!q && document.activeElement === q, active: document.activeElement ? document.activeElement.tagName + '.' + String(document.activeElement.className).slice(0, 24) : null };
})()`;

try { await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  await app.emulateDpr(1, 1920, 1080);
  for (const cfg of CFGS) {
    await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4');");
    await ev(`localStorage.setItem('wrizo-theme', '${cfg.theme}')`);
    await ev(`history.replaceState(null, '', '/?${cfg.q}')`);
    await app.reload();
    await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk', timeout: 20000 });
    await app.waitFor("!document.querySelector('.wz-splash')", { timeout: 20000, label: 'splash gone' }).catch(() => {});
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seam', timeout: 20000 });
    const id = `sdr-${Date.now().toString(36)}`;
    await ev(`window.wrizoCreateJournalPage(${JSON.stringify({ id, text: TEXT, createdAt: new Date().toISOString(), origin: 'loose', source: 'page' })})`);
    await ev(`localStorage.setItem('wrizo-mode-page-${id}', 'drafting')`);
    await sleep(400);
    await ev(`location.hash = '#/page/${id}'`);
    // SUCCESSOR (FIX; Nick, Dec 30, 10:52 pm: Search has no sign on either rail; it is Ctrl + K, and the first row behind the three dots). The old line, verbatim:
    //> await app.waitFor("!!document.querySelector('.forward-only-editor') && !!document.querySelector('[data-top-search]')", { label: 'the page and the door', timeout: 20000 });
    await app.waitFor("!!document.querySelector('.forward-only-editor') && !!document.querySelector('.wz-rail-more')", { label: 'the page and the door', timeout: 20000 });
    await sleep(1500);
    // SUCCESSOR (Fable, Dec 25, 11:45: the door is Find or Do, a window; what is kept of the old check: the door opens it, and opens it again after she has gone back to her Page). The old lines verbatim:
    //> PARKED (Fable, Dec 25: on a Page the right menu stays while she types, so a click into the Page no longer shuts it; her own hand does), the old line verbatim:
    //> ok(`SD0 [${cfg.name}] PREMISE: the first press opened the drawer on the search and found the word; a click into the page shuts the drawer and the search stays open`, s1.open === 'true' && s1.q === 'toll' && s2.open !== 'true' && s2.q === 'toll', JSON.stringify({ afterFirst: { open: s1.open, q: s1.q }, afterClick: { open: s2.open, q: s2.q } }));
    //> ok(`SD0 [${cfg.name}] PREMISE: the first press opened the drawer on the search and found the word; a click into the page and a letter leave both as they are; the drawer's own tab shuts it and the search stays open`, s1.open === 'true' && s1.q === 'toll' && s2.open === 'true' && s2.q === 'toll' && s2b.open !== 'true' && s2b.q === 'toll', JSON.stringify({ afterFirst: { open: s1.open, q: s1.q }, afterClick: { open: s2.open, q: s2.q }, afterTab: { open: s2b.open, q: s2b.q } }));
    //> ok(`SD1 [${cfg.name}] the door pressed again opens the Back drawer on her search: the drawer is open, the search field is on screen inside it and still reads what she searched`, s3.open === 'true' && s3.q === 'toll' && s3.qOnScreen === true, JSON.stringify(s3));
    //> ok(`SD2 [${cfg.name}] and it is the SAME search: Replace's toggle is reachable (on screen, inside the drawer) and the field holds the focus`, s3.hasRep && s3.repOnScreen === true && s3.qFocused === true, JSON.stringify({ hasRep: s3.hasRep, repOnScreen: s3.repOnScreen, qFocused: s3.qFocused, active: s3.active }));
    //> ok(`SD3 [${cfg.name}] Escape closes the search (no field left), and the door pressed after that opens a fresh search on the Back menu`, s4.q === null && s5.open === 'true' && s5.q !== null, JSON.stringify({ afterEsc: { open: s4.open, q: s4.q }, door: { open: s5.open, q: s5.q } }));
    const WIN = "(() => { const w = document.querySelector('[data-find-or-do]'), q = w && w.querySelector('[data-find-q]'); return { open: !!w, q: q ? q.value : null, focused: !!q && document.activeElement === q }; })()";
    // SUCCESSOR (FIX; Nick, Dec 30, 10:52 pm: Search has no sign on either rail; it is Ctrl + K, and the first row behind the three dots). The old line, verbatim:
    //> const door = async () => { await ev("document.querySelector('[data-top-search]').click()"); await sleep(1000); return ev(WIN); };
    const door = async () => { await pressFindRow(app); await sleep(1000); return ev(WIN); };
    const first = await door();
    await app.typeKeys('toll'); await sleep(500);
    const typed = await ev(WIN);
    ok(`SD0 [${cfg.name}] the door opens Find or Do with the keyboard in its field, and what she types stands there`, first.open && first.focused && typed.q === 'toll', JSON.stringify({ first, typed }));
    await app.key('Escape'); await sleep(700);
    const shut = await ev(WIN);
    const pt = await ev("(() => { const ed = document.querySelector('.forward-only-editor'); const r = ed.getBoundingClientRect(); return { x: Math.round(r.left + 60), y: Math.round(r.top + 14) }; })()");
    await app.mouseDown(pt.x, pt.y); await sleep(60); await app.mouseUp(pt.x, pt.y); await sleep(500);
    await app.typeKeys('z'); await sleep(900);
    const second = await door();
    // SUCCESSOR (FIX; Nick, Dec 30, 10:52 pm: Search has no sign on either rail; it is Ctrl + K, and the first row behind the three dots). The old line, verbatim:
    //> ok(`SD1 [${cfg.name}] after Escape and a letter on her Page, the door pressed again opens it again, the keyboard in its field`, !shut.open && second.open && second.focused, JSON.stringify({ shut, second }));
    ok(`SD1 [${cfg.name}] after Escape and a letter on her Page, the door pressed again opens it again, the keyboard in its field`, !shut.open && second.open && second.focused, JSON.stringify({ shut, second }));
    // SHUT WITH NOTHING PICKED, SHE HAS HER CARET BACK
    await app.key('Escape'); await sleep(700); await app.typeKeys('q'); await sleep(900);
    const back = await ev("(() => { const ed = document.querySelector('.forward-only-editor'); return { z: (ed.textContent.match(/zq/g) || []).length, held: ed.contains(document.activeElement) || document.activeElement === ed }; })()");
    ok(`SD4 [${cfg.name}] shut with nothing picked, her next letter lands on her Page where her caret stood`, back.z === 1 && back.held, JSON.stringify(back));
    // BY KEYS: the row holds the focus and goes with its menu, so the box shut with nothing picked lands on the three dots, not nowhere
    await ev("document.querySelector('.wz-rail-more').click(); true"); await sleep(400);
    await ev("(() => { const b = document.querySelector('[data-dots-search]'); b.focus(); b.click(); return true; })()"); await sleep(900);
    await app.key('Escape'); await sleep(700);
    const byKeys = await ev("document.activeElement?.classList.contains('wz-rail-more') || !!document.activeElement?.closest('.forward-only-editor')");
    ok(`SD5 [${cfg.name}] opened from the row by keys and shut, the focus is not lost`, byKeys === true, JSON.stringify(byKeys));
    await app.key('Escape'); await sleep(700);
    // SUCCESSOR (FIX; Nick, Dec 30, 10:52 pm: Search has no sign on either rail; it is Ctrl + K, and the first row behind the three dots). The old line, verbatim:
    //> await ev("(() => { window.__sdm = (e) => { if (e.target.closest && e.target.closest('[data-top-search]')) e.stopImmediatePropagation(); }; window.addEventListener('click', window.__sdm, true); return true; })()");
    await ev("(() => { window.__sdm = (e) => { if (e.target.closest && e.target.closest('[data-dots-search]')) e.stopImmediatePropagation(); }; window.addEventListener('click', window.__sdm, true); return true; })()");
    const deaf = await door();
    ok(`SD1M [${cfg.name}] (mutant) a door whose press goes nowhere turns SD1's read red`, deaf.open === false, JSON.stringify(deaf));
    await ev("(() => { window.removeEventListener('click', window.__sdm, true); return true; })()");
  }
}); } catch (e) { console.log('HARNESS ERROR', e && e.stack || e); checks.push({ name: 'HARNESS', pass: false, detail: String(e && e.message || e) }); }

let bad = 0;
for (const c of checks) { console.log(`${c.pass ? 'PASS' : 'FAIL'} ${c.name}${c.pass ? '' : '  ' + c.detail}`); if (!c.pass) bad += 1; }
console.log(bad ? `\nSEARCH-DOOR-REOPENS VERIFY: FAIL - ${bad}/${checks.length} failed` : `\nSEARCH-DOOR-REOPENS VERIFY: PASS (${checks.length} checks)`);
process.exit(bad ? 1 : 0);
