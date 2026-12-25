// words-on-her-paper-dec23.mjs - TWO PLACES WHERE A WORD COULD NOT BE READ (VISUAL-B's walk of Arbor and Flux, Dec 23, rows 1 and 2; Fable takes them, 6:49 pm). In the browser.
//   P1  Flux, her page LIGHT in the dark room: every word of Publish's own (its label, the count, All, None, EXPORT) reads 4.5 to 1 on her paper. Red on L108: All and None 1.05, the count 1.47
//   P2  Flux, her page dark: the same words still do
//   P3  Arbor by day: the delete question's "Trash" and "Cancel" read 4.5 to 1. Red on L108: Trash 1.6
//   P4  Machina by day, the control: the same question, mended before
// The measure is words-readable-dec22's: the word's colour over the stack of grounds under it, its own and its parents' opacity taken in.
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
// SUPERSEDED (FIX, Dec 25: the menu review's piece E, one list - Nick's yes; Fable, 1:43 am: "Move, Copy, Trash and Export for this Page: under the Page's ⋯"): "This Page"'s buttons are lines of the
// Page's row menu in the list. Each old line is kept verbatim (//>) with its successor.
import { pageAct } from './one-list/doors.mjs';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
const checks = [];
const ok = (name, pass, detail) => checks.push({ name, pass: !!pass, detail });

const READ = (root) => `(() => {
  const P = (s) => { const m = /rgba?\\(([^)]+)\\)/.exec(s); if (!m) { const k = /color\\(srgb ([\\d.e-]+) ([\\d.e-]+) ([\\d.e-]+)(?: \\/ ([\\d.e-]+))?\\)/.exec(s); return k ? [k[1] * 255, k[2] * 255, k[3] * 255, k[4] === undefined ? 1 : +k[4]] : null; } const v = m[1].split(/[ ,\\/]+/).map(Number); return [v[0], v[1], v[2], v[3] === undefined ? 1 : v[3]]; };
  const over = (a, b) => [0, 1, 2].map((i) => a[i] * a[3] + b[i] * (1 - a[3])).concat([1]);
  const L = (c) => { const v = c.slice(0, 3).map((x) => { x /= 255; return x <= .03928 ? x / 12.92 : Math.pow((x + .055) / 1.055, 2.4); }); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; };
  const out = []; const w = document.createTreeWalker(document.querySelector(${J(root)}) || document.createElement('i'), NodeFilter.SHOW_TEXT);
  while (w.nextNode()) { const t = w.currentNode.nodeValue.trim(), e = w.currentNode.parentElement; if (!/[A-Za-z0-9]/.test(t)) continue; const q = e.getBoundingClientRect(); if (q.width < 2 || q.height < 2) continue;
    const cs = getComputedStyle(e); let op = 1; const stack = []; for (let a = e; a; a = a.parentElement) { const s = getComputedStyle(a); op *= +s.opacity; if (!stack.length || stack[stack.length - 1][3] < .99) { const b = P(s.backgroundColor); if (b && b[3] > 0) stack.push(b); } }
    let bg = [255, 255, 255, 1]; for (const b of stack.reverse()) bg = over(b, bg); const f = P(cs.color); const fg = over([f[0], f[1], f[2], f[3] * op], bg); const a = L(fg), b = L(bg);
    out.push({ word: t.slice(0, 30), ratio: Math.round((Math.max(a, b) + .05) / (Math.min(a, b) + .05) * 100) / 100, bar: parseFloat(cs.fontSize) >= 24 ? 3 : 4.5 }); }
  return out; })()`;

try { await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const wait = async (js, label) => { try { await app.waitFor(js, { label, timeout: 20000 }); return true; } catch { return false; } };
  const open = async (theme, page, room) => {
    await app.emulateDpr(1, 2560, 1250);
    await app.goto('/');
    await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-intake', '0'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version', '6'); localStorage.setItem('wrizo-theme', ${J(theme)}); history.replaceState(null, '', '/?reorg=1#/'); true`);
    await app.reload();
    await wait("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoCreateBinder && !!window.wrizoThemePrefs && !document.querySelector('.wz-splash')", 'the seams');
    const id = await ev(`(() => { const W = window; W.wrizoThemePrefs.set({ page: ${J(page)} }); const pr = W.wrizoCreateBinder('Low Water', 'story'); const a = W.wrizoCreateJournalPage({ projectId: pr.id, source: 'page', origin: 'project', text: 'The Count\\nThe tide had gone out further than anyone could remember.', order: 0, createdAt: '2026-12-01T00:00:00.000Z' }); W.wrizoCreateJournalPage({ projectId: pr.id, source: 'page', origin: 'project', text: 'The Bell\\nHe had meant to be gone by now.', order: 1, createdAt: '2026-12-01T00:00:00.000Z' }); localStorage.setItem('wrizo-mode-page-' + a.id, 'drafting'); W.wrizoFlushNow && W.wrizoFlushNow(); return a.id; })()`);
    await ev(`location.hash = '#/page/${id}'; true`);
    await wait("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", 'the page');
    if (room) await ev(`document.documentElement.setAttribute('data-room', ${J(room)}); true`);
    await sleep(1200);
  };
  const press = (sel, re) => ev(`(() => { const e = [...document.querySelectorAll(${J(sel)})].find((x) => x.getClientRects().length && ${re}.test((x.getAttribute('aria-label') || x.textContent || '').trim())); if (!e) return false; e.click(); return true; })()`);
  const low = (rows) => rows.filter((r) => r.ratio < r.bar);

  for (const [name, page] of [['P1 Flux, a light page in the dark room: every word of Publish\'s own is read on her paper, 4.5 to 1', 'light'], ['P2 Flux, a dark page: the same words', 'dark']]) {
    await open('flux', page, null);
    const went = await press('button, a, [role="tab"]', '/^publish$/i');
    const up = await wait("!!document.querySelector('[data-reorg-pub]')", 'Publish');
    await sleep(700);
    const rows = await ev(READ('[data-reorg-pub]'));
    ok(name, went && up && rows.length >= 8 && ['All', 'None'].every((w) => rows.some((r) => r.word === w)) && low(rows).length === 0, { went, up, read: rows.length, low: low(rows) });
  }
  for (const [name, theme] of [['P3 Arbor by day: the delete question, its Trash too, 4.5 to 1', 'plateau'], ['P4 Machina by day, the control: the same question', 'machina']]) {
    await open(theme, 'light', 'light');
    const pages = await press('.wz-strip-item[data-category="reorg-docs"]', '/^pages$/i'); await sleep(900);
    //> const bin = await ev("(() => { const e = [...document.querySelectorAll('[data-page-act=\"trash\"]')].find((x) => x.getClientRects().length); if (!e) return false; e.click(); return true; })()");
    const bin = await pageAct(app, 'trash');
    const up = await wait("!!document.querySelector('.wz-delete-dialog')", 'the question');
    await sleep(500);
    const rows = await ev(READ('.wz-delete-dialog'));
    ok(name, pages && bin && up && rows.some((r) => /^trash$/i.test(r.word)) && low(rows).length === 0, { pages, bin, up, rows });
  }
}); } catch (e) { ok('the harness ran to its end', false, String((e && e.stack) || e).slice(0, 700)); }

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'} ${c.name}${c.pass ? '' : ` :: ${J(c.detail).slice(0, 900)}`}`);
const failed = checks.filter((c) => !c.pass).length;
console.log(`WORDS-ON-HER-PAPER-DEC23 VERIFY: ${failed || checks.length !== 4 ? `FAIL — ${failed || 'some never ran'}/${checks.length} failed` : `PASS (${checks.length} checks)`}`);
process.exitCode = failed || checks.length !== 4 ? 1 : 0;
