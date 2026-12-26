// WHILE THE LINE STANDS, CTRL + Z IS ITS PUT IT BACK (TRUST; Fable, Dec 25, 4:36 pm, on the walk's find 2: "while that line stands, Ctrl + Z is its Put It Back, for a Page and for a Section.").
// Once she writes, Ctrl + Z is her words' undo again. Read live at 1366 x 768 in Arbor and Flux.
//
//   S1  a Page trashed while she is on it, then Ctrl + Z: she is on it again, out of the Trash
//   S2  a Section trashed, then Ctrl + Z: it is back
//   S3  a Page trashed, she writes, then Ctrl + Z: her words are undone and the Page stays in the Trash
//   S4  a Section trashed, she writes, then Ctrl + Z: her words are undone and the Section stays in the Trash
//
// Run (from apps/desktop, a box turn, or Actions): node scripts/harness/undo-puts-back-dec25.mjs
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
const THEMES = ['plateau', 'flux'];
const EXPECTED = THEMES.length * 4;
const checks = [];
const ok = (name, pass, detail) => { checks.push(!!pass); console.log((pass ? 'PASS ' : 'FAIL ') + name + (pass || detail === undefined ? '' : ' | ' + J(detail).slice(0, 600))); };
const ROWS = "JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]')";
const WORDS = "(document.querySelector('.forward-only-editor')?.innerText ?? null)";

for (const theme of THEMES) {
  const tag = `[${theme}]`;
  try {
    await withHarness(async (app) => {
      const js = (e) => app.evalJs(e);
      const at = (sel) => js(`(() => { const b = [...document.querySelectorAll(${J(sel)})].find((x) => x.getClientRects().length); if (!b) return null; b.scrollIntoView({ block: 'nearest' }); const r = b.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; })()`);
      const press = async (sel, wait = 900) => {
        const p = await at(sel); if (!p) return false;
        await app.mouseMove(p[0] - 20, p[1] - 10); await app.mouseMove(p[0], p[1]); await sleep(450); await app.mouseDown(p[0], p[1]); await app.mouseUp(p[0], p[1]); await sleep(wait);
        return true;
      };
      const trashIn = async () => {
        const picked = await js("(() => { const b = [...document.querySelectorAll('.wz-ctx .wz-ctx-item')].find((x) => x.textContent.trim() === 'Trash'); if (!b) return false; b.setAttribute('data-st-trash', ''); return true; })()");
        if (picked) await press('[data-st-trash]', 900);
        if (await js("!!document.querySelector('.wz-delete-go')")) await press('.wz-delete-go', 1500);
        await sleep(700);
        return picked;
      };
      const trashPage = async (id) => {
        if (!(await js("!!document.querySelector('[data-onelist]')"))) await press('[data-reorg-rail] [data-category="reorg-docs"]', 1400);
        await press(`[data-onelist] [data-row-more="${id}"]`, 700);
        return trashIn();
      };
      const trashSection = async (id) => {
        if (await js("document.querySelector('.wz-sliver')?.getAttribute('data-open') !== 'true'")) await press('.wz-sliver-grip', 900);
        if (await js("document.querySelector('#wz-sliver-tab-parts')?.getAttribute('aria-selected') !== 'true'")) await press('#wz-sliver-tab-parts', 900);
        const p = await at(`[data-part-row="${id}"]`); if (!p) return false;
        await app.mouseMove(p[0] - 20, p[1]); await app.mouseMove(p[0], p[1]); await sleep(350);
        for (const type of ['mousePressed', 'mouseReleased']) await app.cdp('Input.dispatchMouseEvent', { type, x: p[0], y: p[1], button: 'right', buttons: type === 'mousePressed' ? 2 : 0, clickCount: 1 });
        await sleep(600);
        return trashIn();
      };
      const trashed = (id) => js(`(() => { window.wrizoFlushNow(); return !!(${ROWS}.find((e) => e.id === ${J(id)}) || {}).deletedAt; })()`);
      const caretEnd = () => js("(() => { const e = document.querySelector('.forward-only-editor'); if (!e) return false; e.focus(); const r = document.createRange(); r.selectNodeContents(e); r.collapse(false); const s = getSelection(); s.removeAllRanges(); s.addRange(r); return true; })()");
      const open = async (id) => {
        await js(`localStorage.setItem('wrizo-mode-page-${id}', 'drafting'); location.hash = '#/page/${id}'; null`);
        await app.waitFor("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", { label: `the page ${id}`, timeout: 25000 }).catch(() => {});
        await sleep(900);
      };
      await app.emulateDpr(1, 1366, 768);
      await app.goto('/');
      await js(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme', ${J(theme)}); null`);
      await app.reload();
      await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && typeof window.wrizoCreateDrawer === 'function' && !!window.wrizoTheme", { label: 'the seams', timeout: 30000 });
      await js(`(() => { const W = window; W.wrizoTheme.set(${J(theme)});
        const drawer = W.wrizoCreateDrawer('Harbour'), ferry = W.wrizoCreateProject('The Ferry', 'academic'), lamp = W.wrizoCreateProject('The Lamp', 'academic'), two = W.wrizoCreateProject('Two Parts', 'academic');
        [ferry, lamp, two].forEach((p) => W.wrizoSetProjectDrawer(p.id, drawer.id));
        const mk = (id, projectId, text, at) => W.wrizoCreateJournalPage({ id, projectId, origin: 'project', source: 'page', text, createdAt: at, updatedAt: at });
        mk('ub-ferry', ferry.id, 'The ferry was late.', '2026-04-02T00:00:00.000Z'); mk('ub-lamp', lamp.id, 'The lamp stayed lit.', '2026-04-03T00:00:00.000Z');
        mk('ub-one', two.id, 'The first part.', '2026-04-01T00:00:00.000Z'); mk('ub-two', two.id, 'The second part.', '2026-04-01T00:00:05.000Z'); W.wrizoFlushNow(); return null; })()`);
      await app.reload();
      await app.waitFor("!!window.wrizoCreateJournalPage", { label: 'the app', timeout: 30000 });

      await open('ub-ferry');
      await trashPage('ub-ferry');
      const gone = await trashed('ub-ferry');
      await app.keyCombo('z'); await sleep(1500);
      const s1 = { gone, at: await js('location.hash'), still: await trashed('ub-ferry') };
      ok(`S1 ${tag} a Page trashed while she is on it, then Ctrl + Z: she is on it again, out of the Trash`, s1.gone && s1.at === '#/page/ub-ferry' && !s1.still, s1);

      await open('ub-one');
      await trashSection('ub-two');
      const gone2 = await trashed('ub-two');
      await app.keyCombo('z'); await sleep(1500);
      const s2 = { gone: gone2, still: await trashed('ub-two') };
      ok(`S2 ${tag} a Section trashed, then Ctrl + Z: it is back`, s2.gone && !s2.still, s2);

      await open('ub-ferry');
      await trashPage('ub-ferry');
      await caretEnd(); await app.type(' Written after.'); await sleep(900);
      const w3 = await js(WORDS);
      await app.keyCombo('z'); await sleep(1500);
      const s3 = { before: w3, after: await js(WORDS), still: await trashed('ub-ferry') };
      ok(`S3 ${tag} a Page trashed, she writes, then Ctrl + Z: her words are undone and the Page stays in the Trash`, !!w3 && w3.includes('Written after.') && !!s3.after && !s3.after.includes('Written after.') && s3.still, s3);

      await open('ub-one');
      await trashSection('ub-two');
      await caretEnd(); await app.type(' Written later.'); await sleep(900);
      if (await js("document.querySelector('.wz-sliver')?.getAttribute('data-open') !== 'true'")) await press('.wz-sliver-grip', 900);
      await caretEnd();
      const w4 = await js(WORDS);
      await app.keyCombo('z'); await sleep(1500);
      const s4 = { before: w4, after: await js(WORDS), still: await trashed('ub-two') };
      ok(`S4 ${tag} a Section trashed, she writes, then Ctrl + Z: her words are undone and the Section stays in the Trash`, !!w4 && w4.includes('Written later.') && !!s4.after && !s4.after.includes('Written later.') && s4.still, s4);
    }, {});
  } catch (e) { ok(`RUN ${tag}`, false, String((e && e.message) || e).slice(0, 300)); }
}
const passed = checks.filter(Boolean).length;
console.log(passed === checks.length && checks.length === EXPECTED ? `UNDO-PUTS-BACK-DEC25 VERIFY: PASS (${EXPECTED} checks)` : `UNDO-PUTS-BACK-DEC25 VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed (of ${EXPECTED})`);
process.exit(passed === checks.length && checks.length === EXPECTED ? 0 : 1);
