// THE SECTION'S FOOT AND THE TITLE PAGE (POLISH; Nick, Dec 2, notes C9, C2, C3; Fable, Dec 2, 4:17 pm item 6: "the Section footer reads '‹ Chapter 1' and 'Chapter 3 ›' with no numbers; a title page's count
// agrees with the footer; a long title wraps"). (C7, one "Sec 1/8": the second one was Flux's page header, which INK's A5 removes.) Read live in each theme on the redesign as it ships (?reorg=1).
//
//   F1  the Section's foot names the Section before and the one after, with their arrows and no numbers
//   F2  "end of Section" stands on its own line below the two, and the two are whole and apart
//   T1  an empty word line on a Title Page offers the whole Page's words, every Section but itself and her sources (successor, Dec 26: it offered the Title Page's own count, which is no length of anything; Fable, 10:06 am)
//   T2  a long title wraps inside the sheet: every word of it is in sight
//   T3  Enter in the title adds no line to it
//   T4  a wrapped title grows upward: the "by" line and the author sit where they sit under a one-line title, and the title stays clear of the contact block
//
// Run (repo root; the Actions harness, or a box turn):  node apps/desktop/scripts/harness/section-words-dec3.mjs
import { withHarness } from '../runtime-verify.mjs';

const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const THEMES = [['plateau', 'Arbor'], ['flux', 'Flux'], ['machina', 'Machina']];
const SEEN = `(() => { const hit = (e) => { if (!e) return false; const r = e.getBoundingClientRect(); const at = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return at === e; }; const a = document.querySelector('.wz-title-sheet [data-field="author"]'), t = document.querySelector('.wz-title-sheet [data-field="title"]'), c = document.querySelector('.wz-title-sheet [data-field="contact"]'); if (!a || !t || !c) return null; const b = (e) => Math.round(e.getBoundingClientRect().bottom), top = (e) => Math.round(e.getBoundingClientRect().top); return { author: hit(a), title: hit(t), authorTop: top(a), titleTop: top(t), titleBottom: b(t), contactBottom: b(c) }; })()`;
const LONG = 'The Hour Replaces the Day: Railway Timetables and the Remaking of Time in Nineteenth Century Britain';
const FOOT = `(() => { const f = document.querySelector('[data-part-foot]'); if (!f) return null; const text = (e) => (e?.textContent || '').replace(/\\s+/g, ' ').trim(); const box = (e) => { if (!e) return null; const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom)]; };
  const prev = f.querySelector('.reorg-part-foot-go:not(.is-next)'), next = f.querySelector('.reorg-part-foot-go.is-next'), end = f.querySelector('.reorg-part-foot-end');
  return { prev: text(prev), next: text(next), end: text(end), p: box(prev), n: box(next), e: box(end) }; })()`;
const TITLE = `(() => { const t = document.querySelector('.wz-title-sheet [data-field="title"]'), w = document.querySelector('.wz-title-sheet [data-field="words"]'), s = document.querySelector('.wz-title-sheet'); if (!t || !w) return null;
  const r = t.getBoundingClientRect(), sr = s.getBoundingClientRect(); return { value: t.value, hint: w.getAttribute('placeholder'), wraps: t.scrollWidth <= t.clientWidth + 1 && t.scrollHeight <= t.clientHeight + 2, height: Math.round(r.height), inside: r.left >= sr.left - 1 && r.right <= sr.right + 1, line: Math.round(parseFloat(getComputedStyle(t).fontSize)) }; })()`;

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); null");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk', timeout: 20000 });
  await ev(`(() => { const W = window; const p = W.wrizoCreateProject('The Mill');
    [['sw-1', 'The ferry\\nWords.'], ['sw-2', 'The flood\\nMore words here.'], ['sw-3', 'The orchard\\nLast.']].forEach(([id, text], i) => W.wrizoCreateJournalPage({ id, text, createdAt: '2026-04-0' + (i + 1) + 'T00:00:00.000Z', source: 'page', origin: 'project', projectId: p.id, orderIndex: i }));
    const q = W.wrizoCreateProject('A paper');
    W.wrizoCreateJournalPage({ id: 'sw-title', text: '>> \\n\\n>< ${LONG}\\n>< by\\n>< Ada Marsh', createdAt: '2026-04-05T00:00:00.000Z', source: 'page', origin: 'project', projectId: q.id, orderIndex: 0 });
    W.wrizoPatchEntry('sw-title', { pageSettings: { margins: 'normal', lineSpacing: 1.6, pageNumbers: { on: false, placement: 'bottom-center' }, headers: { on: false, text: '' }, footers: { on: false, text: '' }, template: 'title' } });
    W.wrizoCreateJournalPage({ id: 'sw-body', text: 'word '.repeat(240).trim(), createdAt: '2026-04-05T01:00:00.000Z', source: 'page', origin: 'project', projectId: q.id, orderIndex: 1 });
    const s = W.wrizoCreateProject('A short one');
    W.wrizoCreateJournalPage({ id: 'sw-short', text: '>> \\n\\n>< The Mill\\n>< by\\n>< Ada Marsh', createdAt: '2026-04-06T00:00:00.000Z', source: 'page', origin: 'project', projectId: s.id, orderIndex: 0 });
    W.wrizoPatchEntry('sw-short', { pageSettings: { margins: 'normal', lineSpacing: 1.6, pageNumbers: { on: false, placement: 'bottom-center' }, headers: { on: false, text: '' }, footers: { on: false, text: '' }, template: 'title' } });
    W.wrizoFlushNow(); return true; })()`);

  for (const [theme, name] of THEMES) {
    // SUCCESSOR (FIX; Fable, Dec 30: where a page ends is marked, and a Section's whole foot stands, only where she lays out: Revise and Publish), the old line verbatim:
    //> const open = async (id) => {
    const open = async (id, mode = 'drafting') => {
      await app.waitFor("typeof window.wrizoTheme === 'object' && !!window.wrizoTheme", { label: 'the theme seam', timeout: 20000 });
      // SUCCESSOR (FIX; Fable, Dec 30: where a page ends is marked, and a Section's whole foot stands, only where she lays out: Revise and Publish), the old line verbatim:
      //> await ev(`window.wrizoTheme.set('${theme}'); localStorage.setItem('wrizo-mode-page-${id}', 'drafting'); history.replaceState(null, '', '/?reorg=1#/page/${id}'); null`);
      await ev(`window.wrizoTheme.set('${theme}'); localStorage.setItem('wrizo-mode-page-${id}', '${mode}'); history.replaceState(null, '', '/?reorg=1#/page/${id}'); null`);
      await app.reload();
      await app.waitFor("!!document.querySelector('.mode-page')", { label: 'the page', timeout: 20000 }).catch(() => {});
      await sleep(1400);
    };
    // SUCCESSOR (FIX; Fable, Dec 30: where a page ends is marked, and a Section's whole foot stands, only where she lays out: Revise and Publish), the old line verbatim:
    //> await open('sw-2');
    await open('sw-2', 'revise');
    const f = await ev(FOOT);
    ok(`F1 [${name}]: the foot names the Section before and after, with their arrows and no numbers`, !!f && f.prev === '‹ The ferry' && f.next === 'The orchard ›', f);
    ok(`F2 [${name}]: "end of Section" stands on its own line below the two, and the two are apart`, !!f && !!f.p && !!f.n && !!f.e && f.e[1] >= Math.max(f.p[3], f.n[3]) - 1 && f.p[2] <= f.n[0], f);

    await open('sw-title');
    const t = await ev(TITLE);
    //> const words = await ev("(() => { const e = (JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]')).find((x) => x.id === 'sw-title'); return e ? e.text.trim().split(/\\s+/).filter(Boolean).length : null; })()");
    //> const counted = Number((/^About ([\d,]+) words?$/.exec(t?.hint || '') || [])[1]?.replace(/,/g, ''));
    ok(`T1 [${name}]: the empty word line offers the whole Page's words, about`, t?.hint === 'About 200 words', t?.hint);
    // PARKED, NOT DELETED (NOMAD, Dec 26; Fable: the hint counts the whole Page, not the Title Page):
    //> ok(`T1 [${name}]: the empty word line offers the page's own count, not "About 0 words"`, !!t && counted > 0 && Math.abs(counted - words) <= 6, { hint: t?.hint, words });
    ok(`T2 [${name}]: a long title wraps inside the sheet, all of it in sight`, !!t && t.value === LONG && t.wraps && t.inside && t.height >= t.line * 2, t);
    const long = await ev(SEEN);
    await ev("(() => { const e = document.querySelector('.wz-title-sheet [data-field=\"title\"]'); if (!e) return false; e.focus(); e.setSelectionRange(e.value.length, e.value.length); return true; })()");
    for (const type of ['rawKeyDown', 'char', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13, nativeVirtualKeyCode: 13, text: type === 'char' ? '\r' : undefined });
    await sleep(400);
    const after = await ev(TITLE);
    ok(`T3 [${name}]: Enter adds no line to the title`, !!after && after.value === LONG, after);

    await open('sw-short');
    const short = await ev(SEEN);
    ok(`T4 [${name}]: under a wrapped title the author sits where it does under a one-line title, and the title stays clear of the contact block`, !!long && !!short && long.title && Math.abs(long.authorTop - short.authorTop) <= 2 && long.titleTop >= long.contactBottom, { long, short });
  }
});

let bad = 0;
for (const c of checks) { console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  -- ${c.detail.slice(0, 500)}`}`); if (!c.pass) bad += 1; }
console.log(bad ? `\nSECTION-WORDS-DEC3 VERIFY: FAIL - ${bad}/${checks.length} failed` : `\nSECTION-WORDS-DEC3 VERIFY: PASS (${checks.length} checks)`);
process.exit(bad || !checks.length ? 1 : 0);
