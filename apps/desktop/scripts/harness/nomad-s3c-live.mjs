// nomad-s3c-live.mjs - NOMAD S3c ON THE SCREEN (the browserless half is nomad-s3c.mjs). A day-room Page whose walk would cross the word count (nc-5), a 200-word goal, 150 words written:
//   V1  no footprint lies on the word count;
//   V2  the page's scrollbar rests unseen, shows when the page scrolls, and goes again;
//   V3  the Themes panel carries Nomad's three rows; "Stars and walk" off takes the sky away and on brings it back, and the old progress style is not touched;
//   V4  "At the goal" keeps the calm down when her pointer leaves the page; "Pointer away" lifts it;
//   V5  "Look up" waits for a finished goal, then plays it again;
//   V6  no door lies over the open Themes panel;
//   V7  a save that is not her writing (another Page; a sync answering) leaves the calm lifted;
//   V8  her writing brings it back.
// Run: node scripts/harness/nomad-s3c-live.mjs   (from apps/desktop, dist-web built; a box turn on the box, or the harness job on Actions)
import { withHarness } from '../runtime-verify.mjs';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
process.env.WS_FLOURISH = '1';   // the sky is Nomad's flourish; the driver pins flourishes off unless a file asks
const WORDS = (n) => Array.from({ length: n }, (_, i) => ['the', 'orchard', 'held', 'its', 'light'][i % 5]).join(' ');

await withHarness(async (app) => {
  // the page must wear Nomad, or nothing below says anything about it (Fable, Dec 3 2:38 pm)
  const ready = async () => { await app.waitFor("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", { label: 'the page', timeout: 20000 }); const worn = await app.evalJs("document.documentElement.getAttribute('data-theme')"); if (worn !== 'nomad') throw new Error(`the page wears ${worn}, not nomad`); };
  const room = async (r) => { await app.evalJs(`document.documentElement.setAttribute('data-room', '${r}')`); await app.waitFor(`document.documentElement.getAttribute('data-nomad-room') === '${r}'`, { timeout: 8000, label: 'the room' }).catch(() => {}); };
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4')");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival') && !document.querySelector('.wz-splash')", { label: 'Desk', timeout: 20000 });
  await app.evalJs(`window.wrizoCreateJournalPage(${JSON.stringify({ id: 'nc-5', text: WORDS(150), createdAt: '2026-04-01T00:00:00.000Z', origin: 'loose', source: 'page' })})`);
  await app.evalJs("window.wrizoSetWritingGoal({ n: 200, unit: 'words' })");
  await sleep(600);
  await app.evalJs("localStorage.setItem('wrizo-theme','nomad'); localStorage.setItem('wrizo-nomad','1'); localStorage.setItem('wrizo-mode-page-nc-5','drafting'); history.replaceState(null,'','/?reorg=1&nomad=1#/page/nc-5')");
  await app.reload();
  await ready();
  await room('light');
  await sleep(3200);

  // V1
  const onCount = await app.evalJs(`(() => {
    const boxes = [...document.querySelectorAll('.desk-frame-instrument span')].map((e) => e.getBoundingClientRect()).filter((r) => r.width && r.height);
    const dents = [...document.querySelectorAll('.nomad-dent')].map((e) => e.getBoundingClientRect());
    return { boxes: boxes.length, dents: dents.length, hits: dents.filter((d) => boxes.some((b) => d.right > b.left && d.left < b.right && d.bottom > b.top && d.top < b.bottom)).length };
  })()`);
  ok('V1 footprints are pressed, and none lies on the word count', onCount.boxes > 0 && onCount.dents > 5 && onCount.hits === 0, JSON.stringify(onCount));

  // V7, V8 (Dec 5): the store also tells its listeners when ANOTHER record is written and when the account answers a sync. Neither is her writing: only a change in this Page's words brings the calm back.
  const liftNow = () => app.evalJs("document.documentElement.hasAttribute('data-nomad-lift')");
  const words = await app.evalJs("(() => { const el = document.querySelector('.forward-only-editor'); const r = el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + Math.min(r.height, 200) / 2; const hit = document.elementFromPoint(x, y); return r.width && hit && (el === hit || el.contains(hit)) ? { x, y } : null; })()");
  if (words) { await app.mouseMove(words.x, words.y); await app.mouseDown(words.x, words.y); await app.mouseUp(words.x, words.y); }
  await sleep(2200);   // her pause, so the sky has read the Page as it stands
  await app.mouseMove(40, 60); await sleep(300);
  const up = await liftNow();
  await app.evalJs(`window.wrizoCreateJournalPage(${JSON.stringify({ id: 'nc-other', text: 'another page entirely', createdAt: '2026-04-03T00:00:00.000Z', origin: 'loose', source: 'page' })})`);
  await sleep(500);
  const stayed = await liftNow();
  ok('V7 a save that is not her writing leaves the calm lifted', !!words && up === true && stayed === true, JSON.stringify({ words: !!words, up, stayed }));
  await app.typeKeys(' then the river');
  await app.waitFor("!document.documentElement.hasAttribute('data-nomad-lift')", { label: 'the calm back', timeout: 4000 }).catch(() => {});
  const typed = await app.evalJs("document.querySelector('.forward-only-editor').textContent.includes('river')");
  const down = await liftNow();
  ok('V8 her writing brings the calm back', up === true && typed === true && down === false, JSON.stringify({ up, typed, down }));

  // V3 (before the page grows): the rows, and the switch
  const openPanel = async () => {
    await app.evalJs(`(() => { if (!document.querySelector('[data-tc-fold]')) document.querySelector('.wz-reorg-rail [data-category="theme"], .wz-strip-item[data-category="theme"]')?.click(); })()`);
    await app.waitFor("!!document.querySelector('[data-tc-fold]')", { label: 'the Themes panel', timeout: 6000 }).catch(() => {});
    await app.evalJs("(() => { const f = document.querySelector('[data-tc-fold]'); if (f && f.getAttribute('aria-expanded') !== 'true') f.click(); })()");
    await sleep(500);
  };
  const style = () => app.evalJs("JSON.stringify(Object.entries(localStorage).filter(([k, v]) => /progressStyle/.test(v)).map(([k, v]) => [k, (v.match(/\"progressStyle\":\"\\w+\"/g) || []).join()]))");
  const click = (sel) => app.evalJs(`(() => { const b = document.querySelector(${JSON.stringify(sel)}); if (!b || b.disabled) return false; b.click(); return true; })()`);
  await openPanel();
  const rows = await app.evalJs("['sky', 'calm', 'lookUp'].filter((id) => !!document.querySelector(`[data-tc-theme='nomad'] [data-tc-row='${id}']`))");
  const before = await style();
  const offed = await click("[data-tc-row='sky'] [role='switch']"); await sleep(500);
  const gone = await app.evalJs("!document.querySelector('.nomad-sky')");
  const after = await style();
  await click("[data-tc-row='sky'] [role='switch']"); await sleep(900);
  const back = await app.evalJs("!!document.querySelector('.nomad-sky')");
  ok('V3 the three rows are there; "Stars and walk" off takes the sky away and on brings it back, the old progress style untouched', rows.length === 3 && offed && gone && back && before === after, JSON.stringify({ rows, gone, back, before, after }));

  // V6: found in the S3c frames - the doors were drawn over the open Themes panel, on its switches (they stepped aside for the Front and Back menus only)
  await openPanel();
  const over = await app.evalJs(`(() => {
    const p = document.querySelector('.wz-cascade-panel'); if (!p) return null;
    const r = p.getBoundingClientRect();
    const doors = [...document.querySelectorAll('.nomad-door')].map((d) => d.getBoundingClientRect());
    return { doors: doors.length, over: doors.filter((b) => b.right > r.left && b.left < r.right && b.bottom > r.top && b.top < r.bottom).length };
  })()`);
  ok('V6 no door lies over the open Themes panel', !!over && over.doors > 0 && over.over === 0, JSON.stringify(over));

  // V5, first half: nothing finished yet
  const waits = await app.evalJs("(() => { const b = document.querySelector(\"[data-tc-row='lookUp'] button\"); return b ? b.disabled : null; })()");

  // V4
  const lifted = async () => {
    await app.mouseMove(700, 300); await sleep(150);
    await app.mouseMove(40, 60); await sleep(400);
    return app.evalJs("document.documentElement.hasAttribute('data-nomad-lift')");
  };
  const picked = await click("[data-tc-row='calm'] [data-pick='goal']"); await sleep(300);
  const atGoal = await lifted();
  await openPanel();
  const pickedBack = await click("[data-tc-row='calm'] [data-pick='pointer']"); await sleep(300);
  const away = await lifted();
  ok('V4 "At the goal" keeps the calm down when her pointer leaves the page; "Pointer away" lifts it', picked && pickedBack && atGoal === false && away === true, JSON.stringify({ picked, atGoal, away }));

  // V2: a long Page scrolls
  await app.evalJs(`window.wrizoCreateJournalPage(${JSON.stringify({ id: 'nc-long', text: Array.from({ length: 60 }, () => WORDS(20)).join('\n\n'), createdAt: '2026-04-02T00:00:00.000Z', origin: 'loose', source: 'page' })})`);
  // one goal she finished before, kept on this Page (S4c)
  await app.evalJs(`window.wrizoPatchEntry('nc-long', ${JSON.stringify({ pageSettings: { margins: 'normal', lineSpacing: 1.6, pageNumbers: { on: false, placement: 'bottom-center' }, headers: { on: false, text: '' }, footers: { on: false, text: '' }, nomadSky: { goals: [{ seed: 'nc-long|0|200words', section: '', figure: 'tree', at: '2026-04-02T00:00:00.000Z' }] } } })})`);
  await sleep(500);
  await app.evalJs("localStorage.setItem('wrizo-mode-page-nc-long','drafting'); location.hash = '#/page/nc-long'");
  await sleep(2500);
  await app.mouseMove(40, 60);
  const thumb = () => app.evalJs("(() => { const el = document.querySelector('.mode-scroll'); return el ? [getComputedStyle(el).getPropertyValue('--wz-sb-thumb').trim(), el.scrollHeight > el.clientHeight + 4] : null; })()");
  await sleep(1400);
  const atRest = await thumb();
  await app.evalJs("(() => { const el = document.querySelector('.mode-scroll'); el.scrollTop = el.scrollTop > 120 ? el.scrollTop - 120 : el.scrollTop + 120; })()");
  await sleep(250);
  const moving = await thumb();
  await sleep(1600);
  const later = await thumb();
  ok('V2 the scrollbar rests unseen, shows when the page scrolls, and goes again', !!atRest && atRest[1] && atRest[0] === 'transparent' && moving[0] !== 'transparent' && later[0] === 'transparent', JSON.stringify({ atRest, moving, later }));

  // V5, second half: on the long Page goals are already behind her
  await openPanel();
  await app.evalJs("window.__nomadJoins = 0; new MutationObserver(() => { if (document.querySelector('.nomad-join, .nomad-leg')) window.__nomadJoins++; }).observe(document.querySelector('#nomad-sky'), { childList: true, subtree: true })");
  const still = await app.evalJs("!!document.querySelector('.nomad-join, .nomad-leg')");
  // a real pointer, on a button first shown to be what that spot hits
  const spot = await app.evalJs(`(() => { const el = document.querySelector("[data-tc-row='lookUp'] button"); if (!el) return { why: 'not there' }; el.scrollIntoView({ block: 'nearest' }); const r = el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; const hit = document.elementFromPoint(x, y); if (!r.width || !hit || !(el === hit || el.contains(hit))) return { why: 'not reachable' }; if (el.disabled) return { why: 'disabled' }; return { x, y }; })()`);
  const asked = spot.why ?? '';
  if (!asked) { await app.mouseMove(spot.x, spot.y); await app.mouseDown(spot.x, spot.y); await app.mouseUp(spot.x, spot.y); }
  await sleep(700);
  const playing = await app.evalJs("({ legs: document.querySelectorAll('.nomad-leg').length, lift: document.documentElement.hasAttribute('data-nomad-lift') })");
  // PARKED 2026-12-03 (S4c; Fable's S4 plan item 5, accepted Dec 3 1:02 pm: figures are drawn from her kept goals, not counted from the words, so a long Page that kept none has nothing to look up).
  // The line as it stood here, verbatim; successor below:
  // ok('V5 "Look up" waits for a finished goal, then plays it again with the calm lifted', waits === true && !still && asked && playing.legs > 0 && playing.lift === true, JSON.stringify({ waits, still, asked, playing }));
  ok('V5b "Look up" waits for a finished goal, then plays the kept one again with the calm lifted', waits === true && !still && asked === '' && playing.legs > 0 && playing.lift === true, JSON.stringify({ waits, still, asked, playing }));
});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.detail ? `  [${c.detail}]` : ''}`);
const passed = checks.filter((c) => c.pass).length;
console.log(passed === checks.length && checks.length === 8 ? 'NOMAD-S3C-LIVE VERIFY: PASS (8 checks)' : `NOMAD-S3C-LIVE VERIFY: FAIL (${checks.length - passed} of ${checks.length})`);
process.exit(passed === checks.length && checks.length === 8 ? 0 : 1);
