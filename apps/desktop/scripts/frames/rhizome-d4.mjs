// THE RHIZOME AFTER D4 (the same screens as rhizome-d4.mjs, which photographed it before; from the build's first tip). Was: THE RHIZOME AS IT IS TODAY, FOR D4's PLAN (VISUAL-B; Fable, Dec 6, 3:06 am: "frames of night and day at 60 and 100 words in the Typewriter and on the desk"). Not in the suite; a side branch.
//   gh workflow run frames.yml -R 303webhouse/wrizo --ref ci/actions-harness -f ref=<branch> -f themes=plateau -f widths=1366 -f tones=dark -f screens_file=apps/desktop/scripts/frames/rhizome-d4.mjs
//     -f screens=intake-60-night,intake-60-day,intake-99-night,intake-99-day,intake-flash-night,intake-flash-day,free-60-night,...
//   <where>-<n>-<room>: where = intake (the first-run 100-word screen, ?intake=1), free (a Free Write page on the desk), draft (a Draft page on the desk); goal 100 words in all three;
//     n = 60 (60 of 100 in) or 99 (one word short of the goal, the growth fully drawn); room = night | day (the page's own clock, read back).
//   <where>-flash-night: the 100th word typed, the brass pulse caught about 0.4 s in.
// The page is 1366 x 768. Nothing here is a check: it only looks.
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_FLOURISH: '1', WS_PLACE: '1' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
const words = (n) => Array.from({ length: n }, (_, i) => ['light', 'kettle', 'street', 'table', 'question', 'morning', 'dog', 'answer'][i % 8]).join(' ');
const soft = async (app, expr, timeout = 20000) => { try { await app.waitFor(expr, { label: expr.slice(0, 60), timeout }); return true; } catch { return false; } };
const roomOf = (room) => (room === 'day' ? 'day' : 'night');
const clock = async (app, room) => {
  await soft(app, "typeof window.arbor2Clock === 'function'", 10000);
  await app.evalJs(`window.arbor2Clock('${room === 'day' ? '12:00' : '23:00'}'); null`);
  await soft(app, `document.documentElement.getAttribute('data-arbor2-room') === '${roomOf(room)}'`, 8000);
};
const FINISH = "(() => { document.getAnimations().forEach((a) => { try { if (a.effect && Number.isFinite(a.effect.getComputedTiming().endTime)) a.finish(); } catch {} }); return true; })()";

// the first-run screen: n words typed in (the rhizome is the screen's own, goal 100)
const intake = (n, room, flash) => async (app) => {
  await app.emulateDpr(1, 1366, 768);
  await app.evalJs(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); history.replaceState(null, '', '/?intake=1&arbor2room=${roomOf(room)}#/intake'); null`);
  await app.reload();
  await soft(app, "!document.querySelector('.wz-splash')", 25000);
  await soft(app, "!!document.querySelector('.wz-intake .forward-only-editor')", 25000);
  await sleep(1200);
  await app.evalJs("document.querySelector('.wz-intake .forward-only-editor').focus(); null");
  await app.cdp('Input.insertText', { text: words(flash ? 99 : n) });
  await sleep(1500);
  if (flash) {
    await app.cdp('Input.insertText', { text: ' answer' });
    await sleep(450);
  } else {
    await app.evalJs(FINISH); await sleep(6500);   // the growth finishes drawing on; at 100 the flash is over and the lap is kept
  }
  await app.mouseMove(5, 760);
};

// a page on the desk, seeded to n words (the lap grows to where n of 100 stands); Free Write or Draft
const desk = (stage, n, room, flash) => async (app) => {
  await app.emulateDpr(1, 1366, 768);
  const ID = `rt${stage}${n}${flash ? 'f' : ''}`;
  await app.goto('/');
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); localStorage.setItem('wrizo-theme','plateau'); null");
  await app.reload();
  await soft(app, "!!document.querySelector('.wz-arrival')", 25000);
  await soft(app, "!document.querySelector('.wz-splash')", 25000);
  const seeded = flash ? 99 : n;
  await app.evalJs(`localStorage.setItem('wrizo-writing-settings', JSON.stringify({ progress: 'words', progressStyle: 'rhizome' })); window.wrizoSetWritingGoal(${J({ n: 100, unit: 'words' })}); window.wrizoCreateJournalPage(${J({ id: ID, text: words(seeded), createdAt: '2026-04-01T00:00:00.000Z', origin: null, source: null })}); localStorage.setItem('wrizo-mode-page-${ID}', ${J(stage === 'draft' ? 'drafting' : 'journal')}); window.wrizoFlushNow && window.wrizoFlushNow(); null`);
  await app.reload();
  await app.evalJs(`location.hash = '#/page/${ID}'; null`);
  await soft(app, "!!document.querySelector('.forward-only-editor')", 25000);
  await soft(app, "!document.querySelector('.wz-splash')", 25000);
  await clock(app, room);
  await soft(app, "!!document.querySelector('.wz-rhizome-field')", 15000);
  await sleep(1500);
  await app.evalJs("(() => { const e = document.querySelector('.forward-only-editor'); e.focus(); const r = document.createRange(); r.selectNodeContents(e); r.collapse(false); const s = getSelection(); s.removeAllRanges(); s.addRange(r); return null; })()");
  if (flash) {
    await app.cdp('Input.insertText', { text: ' answer' });
    await sleep(450);
  } else {
    // by day the desk's rhizome fades in only while she writes (arbor-v2.css: data-wz-writing, 6 s): one key (a space, so the count stays n), then the fade
    await app.cdp('Input.insertText', { text: ' ' });
    await sleep(8500);
    await app.evalJs(FINISH); await sleep(300);
  }
  await app.mouseMove(5, 760);
};

const out = {};
for (const where of ['intake', 'free', 'draft']) {
  for (const room of ['night', 'day']) {
    for (const n of [60, 99]) {
      out[`${where}-${n}-${room}`] = where === 'intake' ? intake(n, room, false) : desk(where, n, room, false);
    }
  }
  out[`${where}-flash-night`] = where === 'intake' ? intake(100, 'night', true) : desk(where, 100, 'night', true);
  out[`${where}-flash-day`] = where === 'intake' ? intake(100, 'day', true) : desk(where, 100, 'day', true);
}
export default out;
