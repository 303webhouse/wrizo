// TRACK CHANGES, STEP 1, ON THE SCREEN (TRUST; Nick's yes, Dec 24, 1:54 pm): the switch in the Text tab, off until she turns it on; Taken Out and Added under her Comments; Give Back is an ordinary edit
// that Ctrl+Z takes back; Accept; off asks first and the copy goes. TRACK_FRAMES=<dir> saves the list's pictures. Run (from apps/desktop, after build:web): node scripts/harness/track-changes-dec24-live.mjs
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const fs = await import('node:fs');
const path = await import('node:path');
const FRAMES = process.env.TRACK_FRAMES || '';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
const EXPECTED = 11;
const checks = [];
const ok = (name, pass, detail) => { checks.push(!!pass); console.log((pass ? 'PASS ' : 'FAIL ') + name + (pass || detail === undefined ? '' : ' | ' + J(detail).slice(0, 700))); };
const PAGE = 'The tide was low.\nMaren waited on the quay.\nNo boat came.';
try {
  await withHarness(async (app) => {
    const js = (e) => app.evalJs(e);
    const soft = async (expr, timeout = 20000) => { try { await app.waitFor(expr, { label: expr.slice(0, 60), timeout }); return true; } catch { return false; } };
    const click = async (sel, wait = 700) => {
      const at = await js(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return r.width ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()`);
      if (!at) return false;
      await app.mouseMove(at.x, at.y); await app.mouseDown(at.x, at.y); await app.mouseUp(at.x, at.y); await sleep(wait);
      return true;
    };
    const row = () => js("(() => { window.wrizoFlushNow(); return JSON.parse(localStorage.getItem('writer-studio-journal-entries')).find((e) => e.id === 'tc-page'); })()");
    const words = () => js("document.querySelector('.forward-only-editor').textContent.replace(/\\u200b/g, '')");
    const front = async () => { if (!(await js("document.querySelector('.wz-sliver')?.getAttribute('data-open') === 'true'"))) await click('.wz-sliver-grip', 900); await click('#wz-sliver-tab-text:not([aria-selected="true"])', 600); };   // [EXPORT, Dec 25] the Edge: a press on the open menu's own tab shuts it (Fable, Dec 25, 5:30 am: meant), so a tab is pressed only when it is not the one already open
    // PARKED (TRUST, Dec 25; Fable 6:59 am: the app is right: with the Edge a press on the open menu's own tab shuts it), the old line verbatim:
    //> const back = async () => { if (!(await js("document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') === 'true'"))) await click('.wz-tutor-grip', 900); await js("document.querySelector('#wz-tutor-tab-tutor:not([data-on=\"true\"])')?.click(); null"); await soft("!!document.querySelector('[data-track]')", 8000); await sleep(1300); };
    const back = async () => { if (!(await js("document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') === 'true'"))) await click('.wz-tutor-grip', 900); await js("document.querySelector('#wz-tutor-tab-tutor:not([data-on=\"true\"]):not([aria-selected=\"true\"])')?.click(); null"); await soft("!!document.querySelector('[data-track]')", 8000); await sleep(1300); };
    const list = () => js("(() => { const l = document.querySelector('[data-track]'); if (!l) return null; return [...l.querySelectorAll('[data-track-row]')].map((r) => [r.getAttribute('data-track-row'), r.querySelector('.wz-marks-words')?.textContent ?? '', r.querySelector('[data-track-now]')?.textContent ?? '']); })()");
    const shot = async (name) => { if (FRAMES) fs.writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from(await app.screenshot(), 'base64')); };
    const select = (find, atEnd = false) => js(`(() => { const ed = document.querySelector('.forward-only-editor'); const walk = document.createTreeWalker(ed, NodeFilter.SHOW_TEXT); const nodes = []; let all = ''; for (let n = walk.nextNode(); n; n = walk.nextNode()) { nodes.push([n, all.length]); all += n.textContent; }
      const point = (i) => { const [n, at] = [...nodes].reverse().find(([, a]) => a <= i); return [n, i - at]; };
      const a = all.indexOf(${J(find)}), b = a + ${find.length}; ed.focus({ preventScroll: true }); const r = document.createRange(); r.setStart(...point(${atEnd} ? b : a)); r.setEnd(...point(b)); const s = getSelection(); s.removeAllRanges(); s.addRange(r); return a >= 0; })()`);
    await app.emulateDpr(1, 2560, 1250);
    await app.goto('/');
    await js("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-first-run-done','1'); localStorage.setItem('wrizo-splash-hold','50'); null");
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoTheme", { label: 'the seams', timeout: 30000 });
    // PARKED (EXPORT, Dec 25: Fable, 2:44 am, "Track Changes' switch only in Revise, tracking on in Draft": the walk's Page opens in Revise, where the switch stands). The line as it stood, verbatim:
    // await js(`window.wrizoCreateJournalPage(${J({ id: 'tc-page', text: PAGE, createdAt: '2026-04-01T00:00:00.000Z', origin: 'loose', source: 'page', pageType: 'manuscript' })}); window.wrizoFlushNow(); window.wrizoTheme.set('machina'); localStorage.setItem('wrizo-mode-page-tc-page', 'drafting'); location.hash = '#/page/tc-page'; null`);
    await js(`window.wrizoCreateJournalPage(${J({ id: 'tc-page', text: PAGE, createdAt: '2026-04-01T00:00:00.000Z', origin: 'loose', source: 'page', pageType: 'manuscript' })}); window.wrizoFlushNow(); window.wrizoTheme.set('machina'); localStorage.setItem('wrizo-mode-page-tc-page', 'revise'); location.hash = '#/page/tc-page'; null`);
    await app.reload();
    await app.waitFor("typeof window.wrizoFlushNow === 'function'", { label: 'the seams again', timeout: 30000 });
    await soft("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')"); await sleep(1300);
    await front();
    const off = await js("[!!document.querySelector('[data-track-switch]'), document.querySelector('[data-track-switch] button')?.getAttribute('aria-pressed'), !!document.querySelector('[data-track]')]");
    ok('L1 the switch stands in the Text tab, off, and there is no list', J(off) === J([true, 'false', false]), off);
    await click('[data-track-switch] button', 900);
    const kept = (await row()).pageSettings?.track;
    ok('L2 turned on, her words are kept beside the Page with today, and the words are untouched', kept?.words === PAGE && /^\d{4}-\d{2}-\d{2}$/.test(kept?.at ?? '') && (await row()).text === PAGE, kept);
    await select('No boat came.', true); await app.typeKeys(' Not one.'); await sleep(600);
    await select('waited'); await app.typeKeys('stood'); await sleep(600);
    // STEP 2: the pencil beside her words
    await sleep(1400);
    const signs = () => js("[...document.querySelectorAll('[data-track-signs] [data-sign]')].map((e) => e.getAttribute('data-sign')).sort()");
    const paper = () => js("(() => { const r = document.querySelector('.forward-only-editor-wrap').getBoundingClientRect(); return [r.x, r.y, r.width, r.height].map(Math.round); })()");
    const was = await paper(), drawn = await signs();
    ok('L9 one mark a change on her page: corners, the filled one where she typed over, and a line in the margin; her page does not move', drawn.includes('open') && drawn.includes('over') && drawn.includes('shut') && drawn.includes('line') && J(await paper()) === J(was), [drawn, was]);
    await select('tide', true); await app.typeKeys(' very'); await sleep(100);
    const typing = await js("[...document.querySelectorAll('[data-track-signs] [data-sign]')].filter((e) => e.style.display !== 'none').length");
    await sleep(1600);
    const rested = await signs();
    ok('L10 at a key what would be left behind is put away, and at her pause it is all placed again', typing < drawn.length && rested.length > drawn.length, [drawn.length, typing, rested.length]);
    await back();
    await click('[data-marks-eye]', 900);
    const shut = await signs();
    await click('[data-marks-eye]', 900);
    ok('L11 the Marks eye puts these away with her Marks, and brings them back', shut.length === 0 && (await signs()).length === rested.length, [shut, rested.length]);
    await select(' very'); await app.key('Delete'); await sleep(600);
    await shot('track-changes-signs-2560');
    await back();
    const shown = await list();
    await shot('track-changes-list-2560');
    ok('L3 under her Comments: what was typed over, with what stands there now, and what was added', J(shown) === J([['changed', 'waited', 'Now: stood'], ['added', 'Not one.', '']]), shown);
    // the row she points at has its two buttons
    const point = async (sel) => { const at = await js(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return { x: Math.round(r.left + 20), y: Math.round(r.top + 8) }; })()`); if (at) { await app.mouseMove(at.x, at.y); await sleep(400); } };
    await point('[data-track-row="changed"]');
    await click('[data-track-row="changed"] [data-track-back]', 1500);
    const given = await words();
    await js("document.querySelector('.forward-only-editor').focus({ preventScroll: true }); null");
    await app.keyCombo('z'); await sleep(900);
    const undone = await words();
    ok('L4 Give Back returns her words to the page, and Ctrl+Z takes that back like any edit', given.includes('Maren waited on the quay.') && undone.includes('Maren stood on the quay.'), [given, undone]);
    await back();
    await point('[data-track-row="added"]');
    await click('[data-track-row="added"] [data-track-accept]', 1500);
    const after = await list(), copy = (await row()).pageSettings.track.words;
    ok('L5 Accept takes the addition into the kept copy; her words do not move', J(after.map((r) => r[0])) === J(['changed']) && copy.includes('No boat came. Not one.') && copy.includes('waited') && (await words()).includes('stood'), [after, copy]);
    await front();
    await click('[data-track-switch] button', 500);
    const asked = await js("document.querySelector('[data-track-ask] p')?.textContent ?? null");
    ok('L6 turning it off asks first', asked === 'Stop tracking? The words you took out will be gone. Your Page stays as it is.' && !!(await row()).pageSettings.track.words, asked);
    await click('[data-track-off]', 900);
    const gone = (await row()).pageSettings.track;
    ok('L7 off: the copy is gone, the Page is as it was, and the list leaves', !!gone && gone.words === undefined && (await words()).includes('stood') && !(await js("!!document.querySelector('[data-track]')")), gone);
    await front(); await click('[data-track-switch] button', 900);
    await select('No boat came.', true); await app.typeKeys(' Gone.'); await sleep(600);
    await sleep(1200);
    const line = await js("document.querySelector('[data-track-line]')?.textContent.replace(/\\s+/g, ' ').trim() ?? null");
    await click('[data-track-line]', 1500);
    const opened = await js("document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') === 'true' && !!document.querySelector('[data-track]')");
    ok('L8 on, the switch says since when and how many, and a press on it opens the list', /^Since [A-Z][a-z]+ \d{1,2} ?1 Change ?›$/.test(line ?? '') && opened, [line, opened]);
    await front(); await click('[data-track-switch] button', 500); await click('[data-track-off]', 900);
    await app.emulateDpr(1, 1366, 768); await sleep(500);
    await front(); await click('[data-track-switch] button', 900);
    await select('No boat came.', true); await app.typeKeys(' At all.'); await sleep(600);
    await back(); await shot('track-changes-list-1366');
  });
} catch (e) { ok('the walk finished', false, e && e.stack ? e.stack.split('\n').slice(0, 4).join(' | ') : String(e)); }
const passed = checks.filter(Boolean).length;
console.log(passed === checks.length && checks.length === EXPECTED ? `\nTRACK-CHANGES-LIVE VERIFY: PASS (${checks.length} checks)` : `\nTRACK-CHANGES-LIVE VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed (of ${EXPECTED})`);
process.exit(passed === checks.length && checks.length === EXPECTED ? 0 : 1);
