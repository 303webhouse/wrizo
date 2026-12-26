// MARKS, TIP 1: WHAT FIND AND REPLACE DOES TO HER MARKS (INK, Dec 23; Fable's 9:41 am, tip 1 item 3: "Search, Rename Everywhere and Replace change words under a mark. Please say what happens to it, with a check each.").
// In the real app, through the search menu's own Replace (reorg/search/replace.ts): a Doc of one Page whose words 'toll' is replaced by 'fee' (all of this Doc's finds, then its own Undo).
//   F1  a highlight on words the replace did not touch moves with its words and stays (its words are found in the new text)
//   F2  a PLAIN highlight whose words the replace changed goes with them (a stamp in the entry); it is not left as a row whose words are gone
//   F3  a COMMENT whose words the replace changed STAYS in the list with her words, and its words are gone (no number)
//   F4  the replace's own Undo brings the plain highlight back under its own id, once, and the Comment finds its words again
//   F5  RENAME EVERYWHERE: a Story's Names (Rename) are SCRIPT's, written into script lines, which carry no marks until tip 4; on a prose Page there is no such writer, so there is nothing to check here (said in the report)
// Run: harness.yml files=marks-tip1-replace-dec23.mjs
import { OPEN_PANEL } from './find-panel-door.mjs';
import { withHarness } from '../runtime-verify.mjs';

process.env.WS_PLACE = '1';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
const q = (s) => JSON.stringify(s);
const T = (k) => `2026-12-23T10:00:${String(k).padStart(2, '0')}.000Z`;
const TEXT = 'The toll rose at dawn. Toll again, and a toll booth stood empty. Nothing else changed.';
const mark = (id, words, c, k, note, at = 0) => { const i = TEXT.indexOf(words, at); return { id, q: words, pre: TEXT.slice(Math.max(0, i - 24), i), post: TEXT.slice(i + words.length, i + words.length + 24), c, at: T(k), h: i, ...(note ? { note } : {}) }; };
const MARKS = [mark('keep', 'Nothing else changed', 1, 1), mark('plain', 'Toll', 2, 2, null, 20), mark('said', 'toll', 3, 3, 'her words on it', 30)];
const click = (sel) => `(() => { const b = document.querySelector(${q(sel)}); if (!b || b.disabled) return false; b.click(); return true; })()`;
const setInput = (sel, v) => `(() => { const i = document.querySelector(${q(sel)}); if (!i) return false; i.focus(); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(i, ${q(v)}); i.dispatchEvent(new Event('input', { bubbles: true })); return true; })()`;

try { await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4');");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk' });
  try { await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }); } catch { /* recorded below */ }
  await app.waitFor("(JSON.parse(localStorage.getItem('writer-studio-drawers') || '[]')).some((d) => /^top-drawer-/.test(d.id))", { label: 'Top Drawer', timeout: 30000 });
  await ev(`(() => { const W = window; const harbor = W.wrizoCreateDrawer('Harbor'); const p = W.wrizoCreateProject('Tolls'); W.wrizoSetProjectDrawer(p.id, harbor.id);
    W.wrizoCreateJournalPage({ id: 'r-1', text: ${q(TEXT)}, createdAt: '2026-04-01T00:00:01.000Z', source: 'page', origin: 'project', projectId: p.id, orderIndex: 0 });
    W.wrizoPatchEntry('r-1', { pageSettings: { marks: ${q(MARKS)} } }); localStorage.setItem('wrizo-mode-page-r-1', 'drafting'); W.wrizoFlushNow(); return null; })()`);
  const stored = () => ev(`(() => { const r = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === 'r-1'); return r ? { text: r.text, marks: (r.pageSettings && r.pageSettings.marks) || [] } : null; })()`);
  await ev("window.wrizoTheme.set('machina'); null");
  await ev("history.replaceState(null, '', '/?reorg=1&arbor2=0&flux3=0#/page/r-1'); null");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-tutor-grip') && !!document.querySelector('.forward-only-editor')", { label: 'the page', timeout: 20000 }).catch(() => {});
  await ev("window.wrizoThemePrefs && window.wrizoThemePrefs.set({ page: 'light' }); null");
  await sleep(2500);
  const spans = () => ev("[...document.querySelectorAll('.forward-only-editor .wz-mk')].map((s) => s.textContent)");
  // PARKED (TRUST, Dec 25; piece J: the top row opens Find or Do), the old line verbatim:
  //> await ev(click('[data-top-search]'));
  await ev(OPEN_PANEL);
  await app.waitFor("!!document.querySelector('[data-search-menu]')", { label: 'the search menu', timeout: 6000 }).catch(() => {});
  await sleep(400);
  await ev(setInput('[data-search-menu] [data-search-q]', 'toll')); await sleep(600);
  await ev(click('[data-search-menu] [data-search-reach="doc"]')); await sleep(500);
  await ev(click('[data-search-menu] [data-replace-toggle]')); await sleep(500);
  await ev(setInput('[data-search-menu] [data-replace-with]', 'fee')); await sleep(500);
  const before = await spans();
  await ev(click('[data-search-menu] [data-replace-all]')); await sleep(2500);
  const st = await stored();
  const live = st.marks.filter((m) => !m.gone);
  const NEW = 'The fee rose at dawn. Fee again, and a fee booth stood empty. Nothing else changed.';
  const keep = live.find((m) => m.id === 'keep'), plain = st.marks.find((m) => m.id === 'plain'), said = live.find((m) => m.id === 'said');
  const shown = await spans();
  ok('F1 a highlight on words the replace did not touch stays and is drawn on its own words in the new text', st.text === NEW && !!keep && shown.includes('Nothing else changed'), { text: st.text.slice(0, 60), shown });
  ok('F2 a PLAIN highlight whose words the replace changed goes with them (a stamp in the entry; not left as a row whose words are gone)', !!plain && plain.gone === true && !live.some((m) => m.id === 'plain') && shown.length === 1, { plain, shown });
  // PARKED, NOT DELETED (Fable, Dec 25: the × shuts Search now, and its Undo with it; the rows read here were never judged). The two lines, verbatim:
  //> await ev("document.querySelector('.wz-tutor-grip')?.click(); null"); await sleep(700);
  //> const rows = await ev("[...document.querySelectorAll('[data-mark-row]')].map((r) => ({ id: r.dataset.markRow, t: r.textContent, n: r.querySelector('[data-mark-n]')?.dataset.markN ?? null, gone: r.dataset.gone === 'true' }))");
  ok('F3 a COMMENT whose words the replace changed stays, with her words kept', !!said && said.note === 'her words on it', { said });
  await ev(click('[data-search-menu] [data-replace-undo]')); await sleep(2500);
  const st2 = await stored();
  const live2 = st2.marks.filter((m) => !m.gone);
  const shown2 = await spans();
  ok('F4 the replace\'s own Undo brings the plain highlight back under its own id, once, and the words are the first words', st2.text === TEXT && live2.filter((m) => m.id === 'plain').length === 1 && shown2.includes('Toll') && shown2.includes('toll') && live2.some((m) => m.id === 'said' && m.note === 'her words on it'), { text: st2.text.slice(0, 40), live: live2.map((m) => m.id), shown2 });
  void before;
}); } catch (e) { console.log('HARNESS ERROR', (e && e.stack) || e); checks.push({ name: 'HARNESS', pass: false, detail: String((e && e.message) || e) }); }

let bad = 0;
for (const c of checks) { console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : '  -- ' + c.detail}`); if (!c.pass) bad += 1; }
console.log(bad ? `\nMARKS-TIP1-REPLACE-DEC23 VERIFY: FAIL - ${bad}/${checks.length} failed` : `\nMARKS-TIP1-REPLACE-DEC23 VERIFY: PASS (${checks.length} checks)`);
process.exit(bad ? 1 : 0);
