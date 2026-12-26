// SHE STAYS IN HER ROOM (TRUST; Fable, Dec 25, 4:36 pm, on the walk's find 1: "She throws away the Page she is on and stays in her room: the Page of the same Project she changed last, or the Shelf where
// there is none; and the line, \"... is in the Trash\", with Put It Back, which takes her to it."). Read live at 1366 x 768 in Arbor and Flux, the Page trashed from the Pages list's own row menu.
//
//   S1  a Page of a Project, trashed while she is on it: she is on the other Page of that Project she changed last, and the line names the one in the Trash, with Put It Back
//   S2  Put It Back takes her to it, it is out of the Trash, and the line is gone
//   S3  a Page with no Project: she is at the Shelf, with the same line, and Put It Back works from there
//   S4  the line goes when she writes
//   S5  a Page trashed while she is on another one moves her nowhere and says nothing of this
//   S6  (Fable, Dec 25, 6:12 pm: "Boards too") a Page's own Board trashed from inside it: she is at its Page, the line, and Put It Back takes her to the Board
//   S7  a Board that is no Page's own, in a Project: she is on a Page of that Project, with the line
//
// Run (from apps/desktop, a box turn, or Actions): node scripts/harness/stay-after-trash-dec25.mjs
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const FRAMES = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'stay-after-trash-dec25');
fs.mkdirSync(FRAMES, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
const THEMES = ['plateau', 'flux'];
const EXPECTED = THEMES.length * 7;
const checks = [];
const ok = (name, pass, detail) => { checks.push(!!pass); console.log((pass ? 'PASS ' : 'FAIL ') + name + (pass || detail === undefined ? '' : ' | ' + J(detail).slice(0, 600))); };
const ROWS = "JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]')";
const HERE = "(() => { const l = document.querySelector('[data-page-trashed]'); return { at: location.hash, line: l ? l.querySelector('[data-page-trashed-said]').textContent.trim() : null, back: l ? l.querySelector('[data-page-put-back]')?.textContent.trim() ?? null : null, editor: !!document.querySelector('.forward-only-editor'), rail: !!document.querySelector('[data-reorg-rail]') }; })()";

for (const theme of THEMES) {
  const tag = `[${theme}]`;
  try {
    await withHarness(async (app) => {
      const js = (e) => app.evalJs(e);
      const shot = async (n) => fs.writeFileSync(path.join(FRAMES, `${theme}-${n}.png`), Buffer.from(await app.screenshot(), 'base64'));
      const press = async (sel, wait = 900) => {
        const at = await js(`(() => { const b = [...document.querySelectorAll(${J(sel)})].find((x) => x.getClientRects().length); if (!b) return null; b.scrollIntoView({ block: 'nearest' }); const r = b.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; })()`);
        if (!at) return false;
        await app.mouseMove(at[0] - 20, at[1] - 10); await app.mouseMove(at[0], at[1]); await sleep(450); await app.mouseDown(at[0], at[1]); await app.mouseUp(at[0], at[1]); await sleep(wait);
        return true;
      };
      const trashFromList = async (id) => {
        // the list may be shut, or open from before and not drawn: asked for until the row itself is there to press
        const rowSeen = () => js(`[...document.querySelectorAll('[data-onelist] [data-row-more="${id}"]')].some((x) => x.getClientRects().length > 0)`);
        for (let i = 0; i < 2 && !(await rowSeen()); i += 1) await press('[data-reorg-rail] [data-category="reorg-docs"]', 1400);
        await press(`[data-onelist] [data-row-more="${id}"]`, 700);
        const picked = await js("(() => { const b = [...document.querySelectorAll('.wz-ctx .wz-ctx-item')].find((x) => x.textContent.trim() === 'Trash'); if (!b) return false; b.setAttribute('data-st-trash', ''); return true; })()");
        if (picked) await press('[data-st-trash]', 900);
        if (await js("!!document.querySelector('.wz-delete-go')")) await press('.wz-delete-go', 1400);
        await sleep(600);
        return picked;
      };
      const trashBoard = async (id) => {
        const rowSeen = () => js(`[...document.querySelectorAll('[data-onelist] [data-row-more="${id}"]')].some((x) => x.getClientRects().length > 0)`);
        for (let i = 0; i < 2 && !(await rowSeen()); i += 1) await press('[data-reorg-rail] [data-category="plan"]', 1400);
        await press(`[data-onelist] [data-row-more="${id}"]`, 700);
        const picked = await js("(() => { const b = [...document.querySelectorAll('.wz-ctx .wz-ctx-item')].find((x) => x.textContent.trim() === 'Trash'); if (!b) return false; b.setAttribute('data-st-trash', ''); return true; })()");
        if (picked) await press('[data-st-trash]', 900);
        if (await js("!!document.querySelector('.wz-delete-go')")) await press('.wz-delete-go', 1400);
        await sleep(700);
        return picked;
      };
      const trashed = (id) => js(`(() => { window.wrizoFlushNow(); return !!(${ROWS}.find((e) => e.id === ${J(id)}) || {}).deletedAt; })()`);
      const open = async (id) => {
        await js(`location.hash = '#/page/${id}'; null`);
        await app.waitFor("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", { label: `the page ${id}`, timeout: 25000 }).catch(() => {});
        await sleep(900);
      };
      await app.emulateDpr(1, 1366, 768);
      await app.goto('/');
      await js(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme', ${J(theme)}); null`);
      await app.reload();
      await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && typeof window.wrizoCreateDrawer === 'function' && !!window.wrizoTheme", { label: 'the seams', timeout: 30000 });
      await js(`(() => { const W = window; W.wrizoTheme.set(${J(theme)});
        const drawer = W.wrizoCreateDrawer('Harbour'), ferry = W.wrizoCreateProject('The Ferry', 'academic'), lamp = W.wrizoCreateProject('The Lamp', 'academic'), tide = W.wrizoCreateProject('The Tide', 'academic');
        [ferry, lamp, tide].forEach((p) => W.wrizoSetProjectDrawer(p.id, drawer.id));
        const mk = (id, projectId, text, at) => W.wrizoCreateJournalPage({ id, projectId, origin: projectId ? 'project' : 'loose', source: 'page', text, createdAt: at, updatedAt: at });
        mk('st-tide', tide.id, 'The tide is older.', '2026-04-01T00:00:00.000Z'); mk('st-ferry', ferry.id, 'The ferry was late.', '2026-04-02T00:00:00.000Z'); mk('st-lamp', lamp.id, 'The lamp stayed lit.', '2026-04-03T00:00:00.000Z');
        mk('st-loose', null, 'A loose thought.', '2026-04-04T00:00:00.000Z'); W.wrizoFlushNow(); return null; })()`);
      await app.reload();
      await app.waitFor("!!window.wrizoCreateJournalPage", { label: 'the app', timeout: 30000 });

      await open('st-ferry');
      const picked = await trashFromList('st-ferry');
      const s1 = await js(HERE);
      await shot('1-after-trash');
      ok(`S1 ${tag} trashed while she is on it: she is on the Page of that Project she changed last, the line names the one in the Trash, with Put It Back`, picked && (await trashed('st-ferry')) && s1.at === '#/page/st-lamp' && s1.editor && s1.rail && s1.line === '“The Ferry” is in the Trash.' && s1.back === 'Put It Back', { picked, s1 });
      await press('[data-page-put-back]', 1400);
      const s2 = await js(HERE);
      ok(`S2 ${tag} Put It Back takes her to it, out of the Trash, and the line is gone`, s2.at === '#/page/st-ferry' && !(await trashed('st-ferry')) && s2.line === null, s2);

      await open('st-loose');
      await trashFromList('st-loose');
      const s3 = await js(HERE);
      // the Shelf is a Board of its own: her address is its address
      const onShelf = await js(`(() => { const id = (location.hash.match(/#\\/page\\/([^?]+)/) || [])[1]; const row = ${ROWS}.find((e) => e.id === id); return !!row && (row.boxes || []).some((b) => b.systemKind === 'shelf'); })()`);
      await shot('2-shelf');
      await press('[data-page-put-back]', 1400);
      const s3b = await js(HERE);
      ok(`S3 ${tag} a Page with no Project: the Shelf, the same line, and Put It Back from there`, onShelf && s3.line === '“A loose thought.” is in the Trash.' && s3b.at === '#/page/st-loose' && !(await trashed('st-loose')), { onShelf, s3, s3b });

      await open('st-ferry');
      await trashFromList('st-ferry');
      const before = await js(HERE);
      await js("(() => { const e = document.querySelector('.forward-only-editor'); if (!e) return false; e.focus(); const r = document.createRange(); r.selectNodeContents(e); r.collapse(false); const s = getSelection(); s.removeAllRanges(); s.addRange(r); return true; })()");
      await app.type(' And on.'); await sleep(900);
      const s4 = await js(HERE);
      ok(`S4 ${tag} the line goes when she writes`, !!before.line && s4.line === null && s4.editor, { before, s4 });

      await open('st-tide');
      const at = await js('location.hash');
      // (a Page the list shows from where she is: her Project's other one)
      const picked5 = await trashFromList('st-lamp');
      const s5 = await js(HERE);
      ok(`S5 ${tag} a Page trashed while she is on another moves her nowhere and says nothing of this`, (await trashed('st-lamp')) && s5.at === at && s5.line === null, { picked5, gone: await trashed('st-lamp'), at, s5 });

      await js(`(() => { const W = window; const p = W.wrizoCreateProject('The Quay', 'academic'), d = W.wrizoCreateDrawer('Harbour Side'); W.wrizoSetProjectDrawer(p.id, d.id);
        W.wrizoCreateJournalPage({ id: 'st-own', projectId: p.id, origin: 'project', source: 'page', text: 'The owned page.' });
        const q = W.wrizoCreateProject('The Sheds', 'academic'); W.wrizoSetProjectDrawer(q.id, d.id);
        W.wrizoCreateJournalPage({ id: 'st-plan', pageType: 'board', projectId: p.id, origin: 'loose', text: '', boxes: [] }); W.wrizoPairing.pair('st-plan', 'st-own');
        W.wrizoCreateJournalPage({ id: 'st-board', pageType: 'board', projectId: q.id, origin: 'project', text: 'Tide Board', boxes: [] }); W.wrizoFlushNow(); return true; })()`);
      const onBoard = async (id) => { await js(`location.hash = '#/page/${id}'; null`); await app.waitFor("!!document.querySelector('.board-canvas')", { label: `the board ${id}`, timeout: 25000 }).catch(() => {}); await sleep(1200); };
      await onBoard('st-plan');
      const picked6 = await trashBoard('st-plan');
      const s6 = await js(HERE);
      await shot('3-board-to-its-page');
      await press('[data-page-put-back]', 1400);
      const s6b = await js('location.hash');
      const paired = await js("window.wrizoPairing.pairedPageId('st-plan')");
      // SUCCESSOR (Dec 25, the join: the line names a Plan as her lists do, and a whole's Plan goes by the whole's name where the Page begins it (Fable's long-book rule)). As it stood, verbatim:
      //> ok(`S6 ${tag} a Page's own Board trashed from inside it: she is at its Page, the line, and Put It Back takes her to the Board`, picked6 && s6.at === '#/page/st-own' && /^“The owned page\.? — plan” is in the Trash\.$/.test(s6.line || '') && s6b === '#/page/st-plan' && !(await trashed('st-plan')) && paired === 'st-own', { picked6, s6, s6b, paired });
      ok(`S6 ${tag} a Page's own Board trashed from inside it: she is at its Page, the line, and Put It Back takes her to the Board`, picked6 && s6.at === '#/page/st-own' && /^“The Quay — plan” is in the Trash\.$/.test(s6.line || '') && s6b === '#/page/st-plan' && !(await trashed('st-plan')) && paired === 'st-own', { picked6, s6, s6b, paired });

      await onBoard('st-board');
      const picked7 = await trashBoard('st-board');
      const s7 = await js(HERE);
      ok(`S7 ${tag} a Board that is no Page's own, in a Project: she is on a Page of that Project, with the line`, picked7 && (await trashed('st-board')) && s7.at === '#/page/st-own' && s7.editor && s7.line === '“Tide Board” is in the Trash.', { picked7, s7 });
    }, {});
  } catch (e) { ok(`RUN ${tag}`, false, String((e && e.message) || e).slice(0, 300)); }
}
const passed = checks.filter(Boolean).length;
console.log(passed === checks.length && checks.length === EXPECTED ? `STAY-AFTER-TRASH-DEC25 VERIFY: PASS (${EXPECTED} checks)` : `STAY-AFTER-TRASH-DEC25 VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed (of ${EXPECTED})`);
process.exit(passed === checks.length && checks.length === EXPECTED ? 0 : 1);
