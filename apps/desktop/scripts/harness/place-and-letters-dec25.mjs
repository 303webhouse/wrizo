// HER PLACE HOLDS, AND HER LETTERS NEVER GO NOWHERE (Fable, Dec 25). In the middle of a long Section a press on Revise threw her to its last line; and after Escape, or a press on a menu's tab, the keyboard stayed on that button and what she wrote next went nowhere.
//   P1  the middle of a long Section, Draft to Revise and back: the line she is on stays where it stands on the screen, her caret in it
//   P2  what she had chosen is still chosen
//   P3  into Free Write and out by Escape with nothing written: she is where she was; with a word written, she stands after it
//   L1  Escape, then she writes: her words take it where she left them
//   L2  a menu opened by a press on its tab, then she writes: the same
//   L3  Search's field keeps its letters, and under an open window her Page takes none
//   L4  a screenplay: Escape, then she writes
// Run: node scripts/harness/place-and-letters-dec25.mjs (from apps/desktop; Actions or the box).
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_FLOURISH: '1', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got).slice(0, 700)}`}`); };
const LOOKS = [['machina', 'Machina', 1366, 768], ['plateau', 'Arbor', 1366, 768], ['flux', 'Flux', 2560, 1250], ['nomad', 'Nomad', 2560, 1250]];
const LINE = 'The tide came in under the door and Maren counted the hulls again, nine in and one out, and wrote the number down in the book with a hand that did not shake.';
const LONG = Array.from({ length: 120 }, (_, i) => `(${i + 1}) ${LINE}`).join('\\n\\n');
// where she is: her caret (or what is chosen) counted from the start, the paragraph it is in, and where that line stands on the screen
const PLACE = `(() => { const ed = document.querySelector('.forward-only-editor'), s = getSelection(); if (!ed || !s.rangeCount || !ed.contains(s.focusNode)) return { at: null };
  const r = document.createRange(); r.selectNodeContents(ed); r.setEnd(s.focusNode, s.focusOffset); const row = (s.focusNode.nodeType === 1 ? s.focusNode : s.focusNode.parentElement).closest('.wz-row');
  return { at: r.toString().length, chosen: s.toString(), y: row ? Math.round(row.getBoundingClientRect().top) : null, row: row ? row.textContent.slice(0, 6) : null, mode: document.querySelector('[data-mode-key][aria-selected="true"]')?.dataset.modeKey ?? null, there: !!row && row.getBoundingClientRect().bottom > 0 && row.getBoundingClientRect().top < innerHeight }; })()`;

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
      await ev(`(() => { const W = window, now = '2026-04-02T00:00:00.000Z', s = W.wrizoCreateProject('Low Water', 'creative'); W.wrizoCreateJournalPage({ id: 'pl', text: '${LONG}', createdAt: now, source: 'page', origin: 'project', projectId: s.id, orderIndex: 0, pageType: 'manuscript' });
        W.wrizoCreateJournalPage({ id: 'pl-script', text: 'INT. HARBOR - NIGHT\\n\\nMaren counts the ropes.', createdAt: now, source: 'page', origin: 'loose', pageType: 'script' }); W.wrizoPatchEntry('pl-script', { script: { v: 1, scenes: [{ id: 'pl-0', heading: { id: 'pl-0', t: 'scene', text: 'INT. HARBOR - NIGHT' }, body: [{ id: 'pl-1', t: 'action', text: 'Maren counts the ropes.' }] }] } });
        localStorage.setItem('wrizo-mode-page-pl', 'drafting'); W.wrizoFlushNow(); return true; })()`);
      await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams again', timeout: 20000 });
    };
    const open = async (id) => { await ev(`location.hash = '#/page/${id}'; true`); const there = await soft("!!document.querySelector('.forward-only-editor, .script-sheet') && !document.querySelector('.wz-splash')", 20000); await sleep(1500); return there; };
    const at = async (q) => { const p = await ev(`(() => { const e = document.querySelector(${J(q)}); if (!e) return null; const r = e.getBoundingClientRect(); return r.width ? [Math.round(r.left + r.width / 2), Math.round(r.top + r.height / 2)] : null; })()`); return p; };
    const press = async (x, y) => { await app.mouseMove(x - 9, y); await sleep(60); await app.mouseMove(x, y); await sleep(250); await app.mouseDown(x, y); await app.mouseUp(x, y); await sleep(500); };
    const mode = async (m) => { await app.mouseMove(300, 420); await app.mouseMove(330, 430); await sleep(500); const p = await at(`[data-mode-key="${m}"]`); if (p) await press(...p); else await ev(`document.querySelector('[data-mode-key="${m}"]')?.click(); true`); await sleep(1100); };
    const place = () => ev(PLACE);
    const words = () => ev("(document.querySelector('.script-sheet') ?? document.querySelector('.forward-only-editor'))?.innerText ?? ''");
    const escape = async () => { await app.cdp('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }); await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }); await sleep(350); };
    // the middle of the Section, her caret in the line at the middle of the screen, by a press on it
    const middle = async () => { await ev("(() => { const s = document.querySelector('.mode-scroll'); s.scrollTop = s.scrollHeight * 0.5; return true; })()"); await sleep(500);
      const p = await ev("(() => { const b = document.querySelector('.mode-page').getBoundingClientRect(), y = innerHeight * 0.55, row = [...document.querySelectorAll('.wz-row')].find((r) => { const q = r.getBoundingClientRect(); return /^\\(\\d+\\)/.test(r.textContent) && q.top > y; }); const q = row.getBoundingClientRect(); return [Math.round(q.left + Math.min(q.width, b.width) * 0.4), Math.round(q.top + 10)]; })()"); await press(...p); };
    for (const [theme, name, W, H] of LOOKS) {
      try {
        await start(theme, W, H); await open('pl'); await middle();
        const a = await place(); await mode('revise'); const b = await place(); await mode('draft'); const c = await place();
        ok(`[${name}] P1 in the middle of a long Section, Draft to Revise and back: the same line, where it stood, her caret in it`, a.at > 5000 && b.mode === 'revise' && b.at === a.at && Math.abs(b.y - a.y) <= 3 && c.mode === 'draft' && c.at === a.at && Math.abs(c.y - a.y) <= 3, { a, b, c });
        await ev("(() => { const s = getSelection(); s.modify('move', 'forward', 'word'); s.modify('extend', 'forward', 'word'); return true; })()"); await sleep(200);
        const d = await place(); await mode('revise'); const e = await place(); await mode('draft');
        ok(`[${name}] P2 what she had chosen is still chosen`, d.chosen.trim().length > 2 && e.chosen === d.chosen && e.at === d.at, { d, e });
        await middle(); const f = await place(); await mode('freewrite'); await escape(); await sleep(1300); const g = await place();
        await mode('freewrite'); await ev("document.querySelector('.forward-only-editor')?.focus(); true"); await app.typeKeys(' lantern'); await sleep(300); await escape(); await sleep(1300); const h = await place();
        ok(`[${name}] P3 out of Free Write with nothing written she is where she was; with a word written she stands after it`, g.mode === 'draft' && g.at === f.at && Math.abs(g.y - f.y) <= 3 && h.mode === 'draft' && h.at > f.at + 5000 && (await words()).trim().endsWith('lantern') && h.there, { f, g, h });
        await middle(); const i = await place(); await escape(); const off = await ev("document.activeElement?.closest('.forward-only-editor') === null"); await app.typeKeys('qz'); await sleep(300); const j = await place();
        ok(`[${name}] L1 Escape, then she writes: her words take it where she left them`, off && j.at === i.at + 2 && j.row === i.row && (await words()).includes('qz'), { off, i, j });
        await middle(); const k = await place(); await app.mouseMove(300, 420); await app.mouseMove(330, 430); await sleep(500); const tab = (await at('[data-nomad-one-sign]')) ?? (await at('.wz-sliver-grip, .wz-edge-tab'));   // (NOMAD, Dec 26: in Nomad the one floating sign, which opens Text)
        if (tab) await press(...tab); await sleep(500); const on = await ev("(document.activeElement?.closest('.forward-only-editor') ? 'her words' : document.activeElement?.className ?? null)"); const openNow = await ev("document.querySelector('.wz-sliver')?.dataset.open === 'true' || document.querySelector('.wz-sliver-panel')?.dataset.open === 'true'");
        await app.typeKeys('qy'); await sleep(300); const l = await place();
        ok(`[${name}] L2 a menu opened by a press on its tab, then she writes: her words take it`, !!tab && openNow && l.at === k.at + 2 && l.row === k.row, { tab, on, openNow, k, l });
        await escape(); await sleep(400);
        const before = await words();
        await app.keyCombo('f'); await sleep(900); await app.typeKeys('tide'); await sleep(500); const field = await ev("document.querySelector('[data-search-q]')?.value ?? null"); await escape(); await sleep(400);
        await ev("(() => { const w = document.createElement('div'); w.setAttribute('aria-modal', 'true'); w.id = 'over'; w.style.cssText = 'position:fixed;left:0;top:0;width:40px;height:40px'; document.body.append(w); document.activeElement?.blur(); return true; })()"); await app.typeKeys('qx'); await sleep(200); await ev("document.getElementById('over')?.remove(); true");
        const after = await words();
        ok(`[${name}] L3 Search's field keeps its letters, and under an open window her Page takes none`, field === 'tide' && after === before, { field, same: after === before });
        await open('pl-script'); const p = await at('.script-el[data-doc-index="1"], .script-el:last-of-type'); if (p) await press(...p); await sleep(300); await app.typeKeys(' q'); await sleep(200); await escape(); await sleep(200); const away = await ev("!document.activeElement?.isContentEditable"); await app.typeKeys('w'); await sleep(400);
        const s = await words();
        ok(`[${name}] L4 a screenplay: Escape, then she writes`, away && / ?qw/.test(s), { away, s: s.slice(0, 120) });
      } catch (e) { ok(`[${name}] ran to its end`, false, String(e).slice(0, 300)); }
    }
  });
} catch (e) {
  fails += 1;
  console.log(`HARNESS ERROR ${e && e.stack ? e.stack : e}`);
}
const EXPECTED = 28;
const pass = count === EXPECTED && fails === 0;
console.log(pass ? `\nPLACE-AND-LETTERS-DEC25 VERIFY: PASS (${count} checks)` : `\nPLACE-AND-LETTERS-DEC25 VERIFY: FAIL - ${fails}/${count} failed${count === EXPECTED ? '' : ` (expected ${EXPECTED} checks)`}`);
process.exit(pass ? 0 : 1);
