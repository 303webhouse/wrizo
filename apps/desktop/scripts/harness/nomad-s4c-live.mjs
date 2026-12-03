// nomad-s4c-live.mjs - NOMAD S4c ON THE SCREEN (the browserless half is nomad-s4c.mjs). A night-room Page 5 words short of a 100-word goal:
//   V1  she types past the goal and stops: one goal is kept on the Page, her words exactly as she typed them, her settings unchanged
//   V2  she goes on typing straight after: nothing she types is lost or doubled
//   V3  after a reload the kept figure is in the sky, drawn from the record
//   V4  "Clear the sky", pressed with the pointer, takes it from the sky and the Page; "Undo" brings it back
//   V5  by day the kept walk stays, faint
//   V6  "Clear the sky at each goal", pressed on: the next finished goal leaves a clean sky and keeps nothing
// Every press first shows the control is what a pointer at that spot would hit (Fable, Dec 3 9:45 am).
// Run: node scripts/harness/nomad-s4c-live.mjs   (from apps/desktop, dist-web built; a box turn on the box, or the harness job on Actions)
import { withHarness } from '../runtime-verify.mjs';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
process.env.WS_FLOURISH = '1';   // the sky is Nomad's flourish; the driver pins flourishes off unless a file asks
const WORDS = (n) => Array.from({ length: n }, (_, i) => ['the', 'orchard', 'held', 'its', 'light'][i % 5]).join(' ');
const START = WORDS(95);
const FIRST = ' and then the long grass moved again';       // 7 more words: past 100
const SECOND = ' while she kept on writing';

await withHarness(async (app) => {
  // the page must wear Nomad, or nothing below says anything about it (Fable, Dec 3 2:38 pm)
  const ready = async () => { await app.waitFor("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", { label: 'the page', timeout: 20000 }); const worn = await app.evalJs("document.documentElement.getAttribute('data-theme')"); if (worn !== 'nomad') throw new Error(`the page wears ${worn}, not nomad`); };
  const room = async (r) => { await app.evalJs(`document.documentElement.setAttribute('data-room', '${r}')`); await app.waitFor(`document.documentElement.getAttribute('data-nomad-room') === '${r === 'dark' ? 'dark' : 'light'}'`, { label: `the ${r} room`, timeout: 8000 }); };
  const stored = () => app.evalJs("(() => { const e = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === 'nk-1'); return e ? { text: e.text, s: e.pageSettings ?? null } : null; })()");
  const skyNow = () => app.evalJs("(() => { const el = document.querySelector('.nomad-sky'); return el ? { kept: Number(el.getAttribute('data-kept')), old: el.querySelectorAll('.nomad-star-old').length, faint: el.querySelectorAll('.nomad-dent-kept').length } : null; })()");
  const goals = (r) => r?.s?.nomadSky?.goals ?? [];

  // a real pointer: the control must be on screen and be what the spot hits, then it is pressed and released
  const press = async (sel) => {
    const at = await app.evalJs(`(() => {
      const el = document.querySelector(${JSON.stringify(sel)}); if (!el) return { why: 'not there' };
      el.scrollIntoView({ block: 'nearest' });
      const r = el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
      if (!r.width || !r.height || x < 0 || y < 0 || x > innerWidth || y > innerHeight) return { why: 'off screen' };
      const hit = document.elementFromPoint(x, y);
      if (!hit || !(el === hit || el.contains(hit))) return { why: 'covered by ' + (hit?.className?.baseVal ?? hit?.className) };
      if (el.disabled) return { why: 'disabled' };
      return { x, y };
    })()`);
    if (at.why) return at.why;
    await app.mouseMove(at.x, at.y); await app.mouseDown(at.x, at.y); await app.mouseUp(at.x, at.y);
    await sleep(500);
    return '';
  };
  // her caret to the end of her words, after a real press in the page
  const intoPage = async () => {
    const why = await press('.forward-only-editor');
    await app.evalJs("(() => { const ed = document.querySelector('.forward-only-editor'); ed.focus(); const r = document.createRange(); r.selectNodeContents(ed); r.collapse(false); const s = getSelection(); s.removeAllRanges(); s.addRange(r); })()");
    return why;
  };
  const openPanel = async () => {
    let why = '';
    if (!(await app.evalJs("!!document.querySelector('[data-tc-fold]')"))) {
      // the rail is folded behind the corner sign (S2b): the pointer opens that first
      why = (await press('.nomad-here')) || (await press(".wz-strip-foot .wz-strip-item[data-category='theme']"));
      await app.waitFor("!!document.querySelector('[data-tc-fold]')", { label: 'the Themes panel', timeout: 6000 }).catch(() => {});
    }
    if (await app.evalJs("document.querySelector('[data-tc-fold]')?.getAttribute('aria-expanded') !== 'true'")) why = (await press('[data-tc-fold]')) || why;
    await sleep(400);
    return why;
  };

  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-theme','machina')");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival') && !document.querySelector('.wz-splash')", { label: 'Desk', timeout: 20000 });
  await app.evalJs(`window.wrizoCreateJournalPage(${JSON.stringify({ id: 'nk-1', text: START, createdAt: '2026-04-01T00:00:00.000Z', origin: 'loose', source: 'page' })})`);
  await app.evalJs("window.wrizoSetWritingGoal({ n: 100, unit: 'words' })");
  await sleep(600);
  await app.evalJs("localStorage.setItem('wrizo-theme','nomad'); localStorage.setItem('wrizo-nomad','1'); localStorage.setItem('wrizo-mode-page-nk-1','drafting'); history.replaceState(null,'','/?reorg=1&nomad=1#/page/nk-1')");
  await app.reload();
  await ready();
  await room('dark');
  await sleep(3200);

  // V1
  const before = await stored();
  const into = await intoPage();
  await app.type(FIRST);
  await sleep(6000);   // the editor's own save (2 s), then her pause (1.5 s)
  const one = await stored();
  const dress = (r) => { const { nomadSky, ...rest } = r?.s ?? {}; void nomadSky; return JSON.stringify(rest); };
  const floor = JSON.stringify({ margins: 'normal', lineSpacing: 1.6, pageNumbers: { on: false, placement: 'bottom-center' }, headers: { on: false, text: '' }, footers: { on: false, text: '' } });
  ok('V1 past her goal and stopped: one goal kept on the Page, her words as typed, her settings unchanged', into === '' && goals(before).length === 0 && goals(one).length === 1 && one.text === START + FIRST && dress(one) === (before.s ? dress(before) : floor),
    JSON.stringify({ into, goals: goals(one).length, words: one?.text?.length, want: (START + FIRST).length, dress: dress(one) }));

  // V2
  await app.type(SECOND);
  await sleep(4500);
  const two = await stored();
  const shown = await app.evalJs("document.querySelector('.forward-only-editor').textContent");
  ok('V2 she goes on at once: nothing typed is lost or doubled, and the goal stays kept', two.text === START + FIRST + SECOND && shown.replace(/\s+/g, ' ').trim() === two.text && goals(two).length === 1, JSON.stringify({ got: two.text.slice(-60), n: goals(two).length }));

  // V3
  await app.reload(); await ready(); await room('dark'); await sleep(2500);
  const after = await skyNow();
  ok('V3 after a reload the kept figure is in the sky, drawn from the record', after?.kept === 1 && after.old === 9, JSON.stringify(after));

  // V4
  const opened = await openPanel();
  const cleared = await press("[data-tc-row='clear'] [data-pick='clear']");
  await sleep(500);
  const gone = await skyNow(), goneRec = await stored();
  const undone = await press("[data-tc-row='clear'] [data-pick='undo']");
  await sleep(500);
  const back = await skyNow(), backRec = await stored();
  ok('V4 "Clear the sky" takes it from the sky and the Page, and "Undo" brings it back', !opened && !cleared && !undone && gone?.kept === 0 && gone.old === 0 && goals(goneRec).length === 0 && !!goneRec.s.nomadSky.clearedAt && back?.kept === 1 && back.old === 9 && goals(backRec).length === 1 && backRec.text === two.text,
    JSON.stringify({ opened, cleared, undone, gone, back }));

  // V5
  await room('light'); await sleep(1500);
  const day = await skyNow();
  const faint = await app.evalJs("(() => { const d = document.querySelector('.nomad-dent-kept'); return d ? Number(getComputedStyle(d).opacity) : null; })()");
  ok('V5 by day the kept walk stays, faint', day?.faint > 5 && faint !== null && faint < 0.6, JSON.stringify({ day, faint }));

  // V6
  await room('dark'); await sleep(600);
  const opened2 = await openPanel();
  const on = await press("[data-tc-row='clearEach'] [role='switch']");
  const isOn = await app.evalJs("document.querySelector(\"[data-tc-row='clearEach'] [role='switch']\")?.getAttribute('aria-checked')");
  await app.evalJs("window.wrizoSetWritingGoal({ n: 50, unit: 'words' })");   // 107 words: the Page's number jumps from 1 to 2, and nothing is finished by that
  await sleep(2500);
  const still = await stored();
  const into2 = await intoPage();
  await app.type(' ' + WORDS(45));   // past 150
  await sleep(6500);
  const clean = await stored(), cleanSky = await skyNow();
  ok('V6 "Clear the sky at each goal": a changed goal keeps nothing, and the next finished goal leaves a clean sky', !opened2 && !on && isOn === 'true' && goals(still).length === 1 && !into2 && goals(clean).length === 0 && !!clean.s.nomadSky.clearedAt && cleanSky?.kept === 0,
    JSON.stringify({ opened2, on, isOn, still: goals(still).length, into2, clean: goals(clean).length, cleanSky }));
});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.detail ? `  [${c.detail}]` : ''}`);
const passed = checks.filter((c) => c.pass).length;
console.log(passed === checks.length && checks.length === 6 ? 'NOMAD-S4C-LIVE VERIFY: PASS (6 checks)' : `NOMAD-S4C-LIVE VERIFY: FAIL (${checks.length - passed} of ${checks.length})`);
process.exit(passed === checks.length && checks.length === 6 ? 0 : 1);
