// FABLE'S THREE ANSWERS TO THE SECOND-DRAFT WALK (FIX, Dec 26, 3:21).
//   S1  after Split, the Section she is on is in sight in the list
//   W1  "Split" and "No Color" in every look
//   F1  Find or Do takes "what did I change" (and "edits", "track") to Revise with Track Changes open
// Machina, Nomad, Arbor. Run: node scripts/harness/fix-walk3-more-dec26.mjs
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const { oldSign } = await import('../menu-at.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = JSON.stringify;
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got).slice(0, 700)}`}`); };
try {
  await withHarness(async (app) => {
    const js = (e) => app.evalJs(e);
    const key = async (k, code, vk, mods = 0, text) => { await app.cdp('Input.dispatchKeyEvent', { type: text ? 'keyDown' : 'rawKeyDown', key: k, code, windowsVirtualKeyCode: vk, modifiers: mods, ...(text ? { text } : {}) }); await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: k, code, windowsVirtualKeyCode: vk, modifiers: mods }); };
    await app.emulateDpr(1, 1366, 768);
    await app.goto('/');
    await js("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-nomad','1'); localStorage.setItem('wrizo-nomad-tour-seen','1'); null");
    await app.reload();
    await app.waitFor("typeof window.wrizoParts === 'object' && typeof window.wrizoCreateBinder === 'function' && typeof window.wrizoCreateDrawer === 'function'", { label: 'seams', timeout: 30000 });
    let n = 0;
    for (const theme of ['machina', 'nomad', 'plateau']) {
      n += 1;
      // a long book for each look, its own, so a Split in one is not read in the next
      const here = await js(`(() => { const W = window, P = W.wrizoParts; const d = W.wrizoCreateDrawer('Books ${n}').id; const set = W.wrizoCreateBinder('The Long Book ${n}', 'book', d).id;
        const ids = []; for (let i = 1; i <= 24; i += 1) { const id = P.newPart(set); W.wrizoPatchEntry(id, { text: 'Chapter ' + i + ' begins here.\\nAnd it goes on to say more.' }); P.renamePart(id, 'Chapter ' + i); ids.push(id); }
        W.wrizoFlushNow(); return ids[2]; })()`);
      await js(`window.wrizoTheme.set(${J(theme)}); localStorage.setItem('wrizo-mode-page-${here}', 'drafting'); history.replaceState(null, '', '/?reorg=1#/page/${here}'); null`);
      await app.reload();
      await app.waitFor("!document.querySelector('.wz-splash') && !!document.querySelector('.forward-only-editor')", { label: theme, timeout: 30000 });
      await sleep(1500);
      if ((await oldSign(app, '#wz-sliver-tab-parts')) === null) await js("(() => { if (!document.querySelector('.wz-sliver[data-open=\"true\"]')) document.querySelector('.wz-sliver-grip')?.click(); })(); null"); await sleep(900);   // NOMAD, Dec 26: in Nomad by the one floating sign, at Sections at once
      await js("(() => { const t = [...document.querySelectorAll('button[data-on]')].find((b) => !b.hasAttribute('data-sign-of') && b.getBoundingClientRect().width && /^Sections/.test((b.getAttribute('aria-label') || b.title || b.textContent || '').trim())); t?.click(); })(); null"); await sleep(1200);
      // her caret before the second line of this Section
      await js("(() => { const ed = document.querySelector('.forward-only-editor'); const w = document.createTreeWalker(ed, NodeFilter.SHOW_TEXT); let t; while ((t = w.nextNode())) { const i = t.textContent.indexOf('And it goes on'); if (i >= 0) { ed.focus(); const r = document.createRange(); r.setStart(t, i); r.collapse(true); const s = getSelection(); s.removeAllRanges(); s.addRange(r); document.dispatchEvent(new Event('selectionchange')); return true; } } return false; })(); null");
      await sleep(500);
      await js("(() => { const b = [...document.querySelectorAll('button, summary')].find((x) => /^Arrange/.test(x.textContent.trim()) && x.getBoundingClientRect().width); b?.click(); })(); null"); await sleep(900);
      const words = await js("(document.querySelector('[data-parts-split]')?.textContent ?? '').trim()");
      // the list as long as it is: scrolled away from her row, as it stands after Arrange
      await js("(() => { const row = document.querySelector('[data-part-row].is-here'); for (let e = row?.parentElement; e; e = e.parentElement) { if (e.scrollHeight > e.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(e).overflowY)) { e.scrollTop = e.scrollHeight; break; } } })(); null");
      await sleep(300);
      await js("document.querySelector('[data-parts-split]')?.click(); null"); await sleep(2000);
      const seen = await js("(() => { const row = document.querySelector('[data-part-row].is-here'); if (!row) return { row: false }; const r = row.getBoundingClientRect(); const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return { row: true, top: Math.round(r.top), seen: !!hit && (row === hit || row.contains(hit)), name: row.textContent.replace(/\\\\s+/g, ' ').trim().slice(0, 30), count: document.querySelectorAll('[data-part-row]').length }; })()");
      ok(`S1 [${theme}] after Split the Section she is on is in sight`, seen.row && seen.seen && seen.count === 25, seen);
      // a row's own menu, opened from the list as it now stands
      await js("(() => { const r = document.querySelector('[data-part-row].is-here'); const m = r && document.querySelector('[data-part-more=\"' + r.dataset.partRow + '\"]'); m?.scrollIntoView({ block: 'center' }); m?.click(); })(); null"); await sleep(1200);
      const none = await js("(() => ({ menu: !!document.querySelector('.wz-ctx'), label: document.querySelector('[data-ctx-pick=\"none\"]')?.getAttribute('aria-label') ?? null }))()");
      ok(`W1 [${theme}] the menu says "Split" and "No Color"`, words === 'Split' && none.label === 'No Color', { words, none });
      await key('Escape', 'Escape', 27); await sleep(500);
    }
    // Find or Do leads there from Draft
    for (const [q, theme] of [['what did I change', 'machina'], ['edits', 'nomad'], ['track', 'plateau']]) {
      const page = await js(`(() => { const W = window; W.wrizoCreateJournalPage({ id: 'fd-${theme}', text: 'A short page.', source: 'page', origin: 'loose' }); W.wrizoFlushNow(); return 'fd-${theme}'; })()`);
      await js(`window.wrizoTheme.set(${J(theme)}); localStorage.setItem('wrizo-mode-page-${page}', 'drafting'); history.replaceState(null, '', '/?reorg=1#/page/${page}'); null`);
      await app.reload();
      await app.waitFor("!document.querySelector('.wz-splash') && !!document.querySelector('.forward-only-editor')", { label: q, timeout: 30000 });
      await sleep(1500);
      await key('k', 'KeyK', 75, 2); await sleep(900);
      await app.setText(q, '[data-find-q]'); await sleep(900);
      const first = await js("document.querySelector('[data-find-row]')?.getAttribute('data-find-row') ?? null");
      await key('Enter', 'Enter', 13, 0, '\r'); await sleep(2500);
      const there = await js("(() => ({ revise: localStorage.getItem('wrizo-mode-page-' + location.hash.split('/').pop().split('?')[0]) === 'revise', track: !!document.querySelector('[data-track-switch]')?.getBoundingClientRect().width }))()");
      ok(`F1 [${theme}] "${q}" goes to Revise with Track Changes open`, there.revise && there.track, { first, there });
    }
  });
} catch (e) { count += 1; fails += 1; console.log('HARNESS ERROR ' + String((e && e.stack) || e).slice(0, 900)); }
const EXPECTED = 9;
console.log(!fails && count === EXPECTED ? `\nFIX-WALK3-MORE VERIFY: PASS (${count} checks)` : `\nFIX-WALK3-MORE VERIFY: FAIL - ${fails}/${count} failed (of ${EXPECTED})`);
process.exit(!fails && count === EXPECTED ? 0 : 1);
