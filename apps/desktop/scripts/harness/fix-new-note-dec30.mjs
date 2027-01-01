// NEW NOTE, BY RIGHT-CLICK AND BY KEY (FIX; Fable, Dec 30, 7:21 am, on Nick's word):
//   N1  a right-click on bare paper: New Note; her Notes tab opens on a blank note with the caret in it; kept, it remembers the Page, and one Undo takes it
//   N2  with words chosen: the note begins with them, in quotes, the caret after them
//   N3  a right-click on a Board: New Note; kept, it remembers the Board
//   N4  Alt N does the same from her Page; Alt J still opens the New Note box
// Red on 292060fd9. Run: node scripts/harness/fix-new-note-dec30.mjs (from apps/desktop; Actions or a box turn)
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
import fs from 'node:fs';
import path from 'node:path';
const { withHarness } = await import('../runtime-verify.mjs');
const FRAMES = process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : null;
if (FRAMES) fs.mkdirSync(FRAMES, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify, AT = '2026-12-01T00:00:00.000Z';
const checks = [], ok = (name, pass, detail) => { checks.push(!!pass); console.log((pass ? 'PASS  ' : 'FAIL  ') + name + (pass || detail === undefined ? '' : '  ' + J(detail).slice(0, 900))); };

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js), soft = async (e, t = 15000) => { try { await app.waitFor(e, { label: e.slice(0, 60), timeout: t }); return true; } catch { return false; } };
    const shot = async (name) => { if (FRAMES) fs.writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from(await app.screenshot(), 'base64')); };
    const boot = async (w, h) => {
      await app.emulateDpr(1, w, h); await app.goto('/');
      await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','0'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','9'); localStorage.setItem('wrizo-theme','machina'); history.replaceState(null, '', '/?reorg=1#/'); true");
      await app.reload();
      await soft("typeof window.wrizoCreateJournalPage === 'function' && !document.querySelector('.wz-splash')", 30000);
      await ev(`(() => { const W = window, d = W.wrizoCreateDrawer('The Salt Road'), p = W.wrizoCreateProject('Chapters', 'creative'); W.wrizoSetProjectDrawer(p.id, d.id);
        W.wrizoCreateJournalPage({ id: 'nn', text: 'The harbor lamp burned over the water all night.', createdAt: ${J(AT)}, source: 'page', origin: 'project', projectId: p.id, orderIndex: 0 });
        W.wrizoCreateJournalPage({ id: 'nb', text: 'Harbor Board', pageType: 'board', createdAt: ${J(AT)}, source: 'page', origin: 'project', projectId: p.id, boxes: [] });
        W.wrizoFlushNow(); localStorage.setItem('wrizo-mode-page-nn', 'drafting'); return true; })()`);
    };
    const open = async (id) => { await ev(`location.hash = '#/page/${id}'; true`); await soft("!!document.querySelector('.desk-frame-stage .forward-only-editor, .board-canvas') && !document.querySelector('.wz-splash')", 20000); await sleep(1500); };
    const notes = () => ev("(() => { window.wrizoFlushNow(); return JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').filter((e) => e.pageType === 'board' && e.origin === 'system').flatMap((e) => e.boxes ?? []).filter((b) => b.kind === 'text' && typeof b.text === 'string' && !b.gone && !b.deletedAt).map((b) => ({ text: b.text, from: b.fromPage ?? null })); })()");
    const field = () => ev("(() => { const f = document.querySelector('[data-notes-here-blank]'); if (!f) return null; const r = f.getBoundingClientRect(); return { focus: document.activeElement === f, value: f.value, at: f.selectionStart, seen: r.width > 40 && r.right <= window.innerWidth + 1 }; })()");
    const rows = () => ev("[...document.querySelectorAll('.wz-ctx [role=\"menuitem\"]')].map((b) => b.getAttribute('aria-label') || b.textContent.trim())");
    const press = async (label) => { const hit = await ev(`(() => { const b = [...document.querySelectorAll('.wz-ctx [role="menuitem"]')].find((x) => (x.getAttribute('aria-label') || x.textContent.trim()) === ${J(label)}); b?.click(); return !!b; })()`); await sleep(1400); return hit; };
    const rightAt = async (x, y) => { await ev(`(() => { const e = document.elementFromPoint(${x}, ${y}); e?.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: ${x}, clientY: ${y}, button: 2 })); return !!e; })()`); await sleep(600); };
    const enter = async () => { await ev("(() => { const f = document.querySelector('[data-notes-here-blank]'); f?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', code: 'Enter', bubbles: true, cancelable: true })); return true; })()"); await sleep(900); };

    for (const [W, H] of [[2560, 1250], [1366, 768]]) {
      await boot(W, H); await open('nn');
      // N1: bare paper
      const bare = await ev("(() => { const e = document.querySelector('.desk-frame-stage .forward-only-editor').getBoundingClientRect(); return { x: Math.round(e.left + e.width / 2), y: Math.round(Math.min(e.bottom - 30, e.top + e.height * 0.7)) }; })()");
      await rightAt(bare.x, bare.y); const onBare = await rows(); await shot(`new-note-menu-${W}`);
      const chose = await press('New Note'); const blank = await field(); await shot(`new-note-tab-${W}`);
      await app.typeKeys('Check the lamp oil.'); await enter();
      const kept = await notes(); const line = await ev("!!document.querySelector('[data-notes-undo]')");
      await ev("document.querySelector('[data-notes-undo]')?.click(); true"); await sleep(900); const undone = await notes();
      ok(`[${W}] N1 a right-click on bare paper offers New Note; her Notes tab opens on a blank note with the caret; it remembers the Page, and Undo takes it`, chose && onBare.includes('New Note') && !!blank && blank.focus && blank.value === '' && blank.seen && kept.length === 1 && kept[0].from === 'nn' && line && undone.length === 0, { onBare, blank, kept, line, undone });
    }
    // N2: words chosen
    await boot(1366, 768); await open('nn');
    const word = await ev("(() => { const ed = document.querySelector('.desk-frame-stage .forward-only-editor'), w = document.createTreeWalker(ed, NodeFilter.SHOW_TEXT); for (let n = w.nextNode(); n; n = w.nextNode()) { const i = n.data.indexOf('harbor lamp'); if (i >= 0) { const r = document.createRange(); r.setStart(n, i); r.setEnd(n, i + 11); ed.focus(); const s = getSelection(); s.removeAllRanges(); s.addRange(r); const b = r.getBoundingClientRect(); return { x: Math.round(b.left + b.width / 2), y: Math.round(b.top + b.height / 2) }; } } return null; })()");
    await rightAt(word.x, word.y); const picked = await press('New Note'); const about = await field();
    ok('N2 with words chosen the note begins with them in quotes, the caret after them', picked && !!about && about.focus && about.value === '\u201charbor lamp\u201d\n' && about.at === about.value.length, { picked, about });
    // N3: a Board
    await boot(1366, 768); await open('nb');
    const desk = await ev("(() => { const c = document.querySelector('.board-canvas').getBoundingClientRect(); return { x: Math.round(c.left + c.width * 0.45), y: Math.round(c.top + Math.min(c.height, innerHeight - c.top) * 0.6) }; })()");
    // SUCCESSOR (FIX, Jan 1: one New Note in a Board's list; it makes the note where she pressed, and Alt N makes one in Notes, Fable). The old lines:
    //> await rightAt(desk.x, desk.y); const onBoard = await rows(); const made = await press('New Note'); const there = await field(); await shot('new-note-board-1366');
    //> await app.typeKeys('A board note.'); await enter(); const boardNotes = await notes();
    //> ok('N3 a right-click on a Board offers New Note, and the note remembers the Board', made && onBoard.includes('New Note') && !!there && there.focus && boardNotes.length === 1 && boardNotes[0].from === 'nb', { onBoard, there, boardNotes });
    await rightAt(desk.x, desk.y); const onBoard = await rows(); const made = await press('New Note'); const there = await ev("!!document.querySelector('.board-popup')"); await shot('new-note-board-1366');
    await app.typeKeys('A board note.'); await sleep(500); await app.key('Escape'); await sleep(3000);
    const onIt = await ev("(() => { window.wrizoFlushNow(); const b = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((e) => e.id === 'nb'); return (b?.boxes ?? []).filter((x) => x.kind === 'text' && JSON.stringify(x).includes('A board note.') && !x.deletedAt).length; })()");
    ok('N3 a right-click on a Board offers New Note, and the note stands on the Board', made && onBoard.includes('New Note') && there && onIt === 1, { onBoard, there, onIt });
    // N4: the keys
    await boot(1366, 768); await open('nn');
    const key = (code, k) => ev(`(() => { (document.activeElement || document.body).dispatchEvent(new KeyboardEvent('keydown', { key: '${k}', code: '${code}', altKey: true, bubbles: true, cancelable: true })); return true; })()`);
    await ev("document.querySelector('.desk-frame-stage .forward-only-editor').focus(); true");
    await key('KeyN', 'n'); await sleep(1400); const byKey = await field();
    await boot(1366, 768); await open('nn'); await ev("document.querySelector('.desk-frame-stage .forward-only-editor').focus(); true");
    await key('KeyJ', 'j'); await sleep(900); const box = await ev("!!document.querySelector('[data-new-note]')");
    ok('N4 Alt N opens Notes on a new note from her Page; Alt J still opens the New Note box', !!byKey && byKey.focus && box, { byKey, box });
  });
} catch (e) { ok('the run ended by itself', false, String(e?.stack || e).slice(0, 500)); }
const fails = checks.filter((x) => !x).length;
console.log(`\nFIX-NEW-NOTE-DEC30 VERIFY: ${fails || checks.length < 5 ? 'FAIL' : 'PASS'} (${checks.length - fails}/${checks.length})`);
process.exit(fails || checks.length < 5 ? 1 : 0);
