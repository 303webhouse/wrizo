// DELETE A COMMENT; A PAGE'S END ONLY WHERE SHE LAYS OUT (FIX; Fable, Dec 30, 6:52 am, on Nick's list):
//   A1  a right-click on words with a comment: Comment and Delete Comment; on a highlight with none, no Delete Comment
//   A2  Delete Comment takes the comment, with the Blue mark Comment laid for it; one Undo brings both back. A highlight she painted in another color stays, without the comment
//   A3  in Feedback the comment's row has Delete Comment in plain sight, and no second control beside it; it does the same
//   B1  where a page ends is marked in Revise and in Publish, and not in Free Write, Draft or Workshop; the count of pages goes on
//   C1  an empty Section ends in nothing in Draft; one with words keeps only the next Section's name; in Revise the whole foot
// Red on caae7d37f. Run: node scripts/harness/fix-comment-goes-dec30.mjs (from apps/desktop; Actions or a box turn)
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
import fs from 'node:fs';
import path from 'node:path';
import { menuAt } from '../menu-at.mjs';
const { withHarness } = await import('../runtime-verify.mjs');
const FRAMES = process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : null;
if (FRAMES) fs.mkdirSync(FRAMES, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify, AT = '2026-12-01T00:00:00.000Z';
const checks = [], ok = (name, pass, detail) => { checks.push(!!pass); console.log((pass ? 'PASS  ' : 'FAIL  ') + name + (pass || detail === undefined ? '' : '  ' + J(detail).slice(0, 900))); };

const LONG = ['The harbor lamp burned over the water all night.', 'Below the quay a girl walked out with a bucket.', ...Array.from({ length: 70 }, (_, i) => `The tide had gone out further than anyone could remember, and Maren counted the boats again, ${i + 1}.`)].join('\n');
const MARKS = [{ id: 'cmA', q: 'harbor lamp', pre: 'The ', post: ' burned', c: 1, note: 'Is this the right lamp?', at: '2026-12-02T10:00:01.000Z' }, { id: 'cmB', q: 'bucket', pre: 'out with a ', post: '.', c: 2, at: '2026-12-02T10:00:02.000Z' }, { id: 'cmC', q: 'the quay', pre: 'Below ', post: ' a girl', c: 3, note: 'Which quay?', at: '2026-12-02T10:00:03.000Z' }];

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js), soft = async (e, t = 15000) => { try { await app.waitFor(e, { label: e.slice(0, 60), timeout: t }); return true; } catch { return false; } };
    const shot = async (name) => { if (FRAMES) fs.writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from(await app.screenshot(), 'base64')); };
    await app.emulateDpr(1, 1366, 768); await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','0'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','9'); localStorage.setItem('wrizo-theme','machina'); history.replaceState(null, '', '/?reorg=1#/'); true");
    await app.reload();
    await soft("typeof window.wrizoCreateJournalPage === 'function' && !document.querySelector('.wz-splash')", 30000);
    await ev(`(() => { const W = window, d = W.wrizoCreateDrawer('The Salt Road'), p = W.wrizoCreateProject('Chapters', 'creative'); W.wrizoSetProjectDrawer(p.id, d.id);
      W.wrizoCreateJournalPage({ id: 'cg', text: ${J(LONG)}, createdAt: ${J(AT)}, source: 'page', origin: 'loose' }); W.wrizoPatchEntry('cg', { pageSettings: { marks: ${J(MARKS)} } });
      [['s1', 'The first Section has words.'], ['s2', ''], ['s3', 'The third Section has words too.']].forEach(([id, text], i) => { W.wrizoCreateJournalPage({ id, text, createdAt: '2026-12-01T00:00:0' + i + '.000Z', source: 'page', origin: 'project', projectId: p.id, orderIndex: i }); W.wrizoPatchEntry(id, { pageSettings: { name: ['One', 'Two', 'Three'][i] } }); });
      W.wrizoFlushNow(); return true; })()`);
    const open = async (id, mode = 'drafting') => { await ev(`localStorage.setItem('wrizo-mode-page-${id}', '${mode}'); location.hash = '#/'; true`); await sleep(300); await ev(`location.hash = '#/page/${id}'; true`); await soft("!!document.querySelector('.desk-frame-stage .forward-only-editor') && !document.querySelector('.wz-splash')", 20000); await sleep(1500); };
    const key = async (m) => { await ev(`document.querySelector('[data-mode-key="${m}"]')?.click(); true`); await sleep(1300); };
    const marks = () => ev("(window.wrizoStoredMarks ? null : null), (() => { window.wrizoFlushNow(); const r = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === 'cg'); return Object.fromEntries((r?.pageSettings?.marks ?? []).filter((m) => !m.gone).map((m) => [m.id, m.note ?? null])); })()");
    const at = (word) => ev(`(() => { const ed = document.querySelector('.forward-only-editor'), w = document.createTreeWalker(ed, NodeFilter.SHOW_TEXT); for (let n = w.nextNode(); n; n = w.nextNode()) { const i = n.data.indexOf(${J(word)}); if (i >= 0) { const r = document.createRange(); r.setStart(n, i + 1); r.setEnd(n, i + 2); n.parentElement.scrollIntoView({ block: 'center' }); const b = r.getBoundingClientRect(); return { x: Math.round(b.left + b.width / 2), y: Math.round(b.top + b.height / 2) }; } } return null; })()`);
    // a right-click as her hand makes it
    const right = async (word) => { await ev("document.querySelector('.wz-ctx') && document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); window.getSelection().removeAllRanges(); true"); await sleep(250);
      // (a long Page opens at its end: her words are brought into sight first)
      await ev(`(() => { const ed = document.querySelector('.forward-only-editor'), w = document.createTreeWalker(ed, NodeFilter.SHOW_TEXT); for (let n = w.nextNode(); n; n = w.nextNode()) if (n.data.includes(${J(word)})) { n.parentElement.scrollIntoView({ block: 'center' }); return true; } return false; })()`); await sleep(350); const p = await at(word);
      await ev(`(() => { const e = document.elementFromPoint(${p.x}, ${p.y}); e?.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: ${p.x}, clientY: ${p.y}, button: 2 })); return !!e; })()`); await sleep(600);
      return ev("[...document.querySelectorAll('.wz-ctx [role=\"menuitem\"]')].map((b) => b.getAttribute('aria-label') || b.textContent.trim())"); };
    const press = async (label) => { const hit = await ev(`(() => { const b = [...document.querySelectorAll('.wz-ctx [role="menuitem"]')].find((x) => (x.getAttribute('aria-label') || x.textContent.trim()) === ${J(label)}); b?.click(); return !!b; })()`); await sleep(700); return hit; };
    const undo = async () => { await ev("document.querySelector('.forward-only-editor')?.focus(); true"); await app.keyCombo('z', { ctrl: true }); await sleep(900); };

    await open('cg');
    const on = await right('harbor lamp'); await shot('comment-menu-1366');
    const off = await right('bucket');
    ok('A1 a right-click on words with a comment offers Comment and Delete Comment; a highlight with none does not', on.includes('Comment') && on.includes('Delete Comment') && on.indexOf('Delete Comment') === on.indexOf('Comment') + 1 && !off.includes('Delete Comment'), { on, off });
    await right('harbor lamp'); const pressed = await press('Delete Comment');
    const gone = await marks(), lit = await ev("!!document.querySelector('.forward-only-editor [data-mk=\"cmA\"]')");
    await undo(); const back = await marks();
    await right('the quay'); const painted = await press('Delete Comment'), kept = await marks(), still = await ev("!!document.querySelector('.forward-only-editor [data-mk=\"cmC\"]')"); await undo(); const both = await marks();
    ok('A2 Delete Comment takes the comment and the Blue mark Comment laid for it, and one Undo brings both back; a highlight painted in another color stays', pressed && !('cmA' in gone) && !lit && back.cmA === 'Is this the right lamp?' && painted && kept.cmC === null && still && both.cmC === 'Which quay?', { pressed, gone, lit, back, painted, kept, still, both });

    await ev("document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); true");
    await menuAt(app, 'right', 'tutor'); await sleep(900);
    const see = () => ev(`(() => { const row = document.querySelector('[data-mark-row="cmA"]'), b = row?.querySelector('[data-mark-uncomment]'); if (!row) return null; const cs = b && getComputedStyle(b), r = b?.getBoundingClientRect(); return { has: !!b, label: b?.getAttribute('aria-label') ?? null, seen: !!b && cs.visibility !== 'hidden' && Number(cs.opacity) > 0.9 && r.width >= 20, plainHas: !!document.querySelector('[data-mark-row="cmB"] [data-mark-uncomment]'), second: !!row.querySelector('[data-mark-bin]') }; })()`);
    const row = await see(); await shot('comment-feedback-1366');
    await ev("document.querySelector('[data-mark-row=\"cmA\"] [data-mark-uncomment]')?.click(); true"); await sleep(800);
    const after = await marks(), stays = await ev("!!document.querySelector('[data-mark-row=\"cmA\"]')");
    await undo(); const again = await marks();
    ok('A3 in Feedback the comment\'s row has Delete Comment in plain sight, a highlight\'s row none, and nothing beside it; the row goes, and Undo brings it back', !!row && row.has && row.label === 'Delete Comment' && row.seen && !row.plainHas && !row.second && !('cmA' in after) && !stays && again.cmA === 'Is this the right lamp?', { row, after, stays, again });

    // B1: where a page ends
    const ends = () => ev("(() => { const shown = [...document.querySelectorAll('.wz-pb-marks i')].filter((e) => e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden').length; return { shown, counted: document.querySelectorAll('.wz-pb-marks i').length, pages: Number(document.querySelector('[data-page-m]')?.getAttribute('data-page-m') ?? 0) }; })()");
    await open('cg'); const draft = await ends();
    await key('revise'); const revise = await ends(); await shot('ends-revise-1366');
    await key('publish'); const publish = await ends();
    await key('publish'); await key('draft'); await key('workshop'); const workshop = await ends();
    await key('revise'); await key('workshop'); const fromRevise = await ends();
    await key('freewrite'); const free = await ends();
    ok('B1 page ends are marked in Revise and in Publish, not in Draft, Workshop or Free Write; the count of pages goes on', draft.shown === 0 && workshop.shown === 0 && fromRevise.shown === 0 && free.shown === 0 && revise.shown > 0 && publish.shown > 0 && draft.counted > 0 && (draft.pages === 0 || draft.pages >= 2), { draft, revise, publish, workshop, fromRevise, free });

    // C1: the foot of a Section
    const foot = () => ev("(() => { const f = document.querySelector('.reorg-part-foot'); if (!f) return null; const cs = getComputedStyle(f); return { words: f.textContent.trim(), line: parseFloat(cs.borderTopWidth) || 0, buttons: f.querySelectorAll('button').length }; })()");
    await open('s2'); const empty = await foot();
    await open('s1'); const full = await foot(); await shot('foot-draft-1366');
    await key('revise'); const lay = await foot();
    ok('C1 an empty Section ends in nothing in Draft; one with words keeps only the next Section\'s name, with no line; Revise keeps the whole foot', empty === null && !!full && full.words.includes('Two') && !/end of Part/i.test(full.words) && full.line === 0 && full.buttons === 1 && !!lay && /end of (Part|Section) 1/i.test(lay.words), { empty, full, lay });
    // the same places at 2560 x 1250, for the eye (no assertion)
    await app.emulateDpr(1, 2560, 1250); await open('cg'); await right('harbor lamp'); await shot('comment-menu-2560');
    await ev("document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); true"); await menuAt(app, 'right', 'tutor'); await sleep(900); await shot('comment-feedback-2560');
    await open('cg'); await key('revise'); await shot('ends-revise-2560'); await open('s1'); await shot('foot-draft-2560');
  });
} catch (e) { ok('the run ended by itself', false, String(e?.stack || e).slice(0, 500)); }
const fails = checks.filter((x) => !x).length;
console.log(`\nFIX-COMMENT-GOES-DEC30 VERIFY: ${fails || checks.length < 5 ? 'FAIL' : 'PASS'} (${checks.length - fails}/${checks.length})`);
process.exit(fails || checks.length < 5 ? 1 : 0);
