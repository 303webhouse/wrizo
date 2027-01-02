// DICTATE IN FREE WRITE (TUTOR-B; FIX's plan of Dec 22, Step 1; Fable, Dec 24, 7:46 am). A stand-in speech engine takes the browser's place: it records every call and its `processLocally`, and says what the check asks
// it to say. No microphone, no sound, nothing leaves the machine.
//   DC1  no engine, or one that says it cannot listen on the machine: no button
//   DC2  where it can: a microphone in Free Write's foot, outside the page, and none in Draft
//   DC3  a press listens, on the machine only; the page does not move and the editor is the same one
//   DC4  what is still being heard shows in the foot and not on the page
//   DC5  a finished phrase goes on the page once, at the tip, with one space; a mark's own character in it stays a character
//   DC9  and it is kept, as typed words are, when she leaves the page
//   DC10 while the pack comes down, and when it does not, one line each; a press asks again (Fable, Dec 24, 1:26 pm)
//   DC11 Settings says why there is no microphone, only where the browser cannot listen on the machine
//   DC6  Escape stops it; the button stops it
//   DC7  where the speech pack is not there yet, the first press says so in one line; Get It asks the browser for it and then listens
//   DC8  nothing new is stored but her words; no call is ever made with processLocally false
// RED on the tree without the build. Frames go to $RUNNER_TEMP/suite/dictate-live. Run (from apps/desktop; dist-web built; needs a box turn on the PC): node scripts/harness/dictate-live.mjs
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const OUT = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'dictate-live');
fs.mkdirSync(OUT, { recursive: true });
const J = (v) => JSON.stringify(v);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : J(detail) });
const ED = '.forward-only-editor';

// the stand-in: window.__avail is what `available` answers ('none' takes the engine away altogether)
const FAKE = (avail) => `(() => { window.__log = []; window.__avail = ${J(avail)};
  if (window.__avail === 'none') { delete window.SpeechRecognition; window.SpeechRecognition = undefined; return null; }
  window.SpeechRecognition = class {
    constructor() { window.__rec = this; this.processLocally = false; }
    static available(o) { window.__log.push(['available', o.processLocally]); return Promise.resolve(window.__avail); }
    static install(o) { window.__log.push(['install', o.processLocally]); return new Promise((res) => { window.__finishInstall = (ok) => { if (ok) window.__avail = 'available'; res(ok); }; if (!window.__holdInstall) window.__finishInstall(true); }); }
    start() { window.__log.push(['start', this.processLocally]); this.live = true; }
    stop() { this.live = false; if (this.onend) this.onend(); }
    abort() { window.__log.push(['abort', true]); this.live = false; if (this.onend) this.onend(); }
    say(text, final) { const r = [Object.assign([{ transcript: text }], { isFinal: !!final })]; if (this.onresult) this.onresult({ resultIndex: 0, results: r }); }
  };
  return null; })()`;

await withHarness(async (app) => {
  // a part that cannot go on is a red part, and the run still ends with its verdict
  try {
  const ev = (js) => app.evalJs(js);
  const until = (cond, label, timeout = 15000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
  const shot = async (name) => fs.writeFileSync(path.join(OUT, `${name}.png`), Buffer.from(await app.screenshot(), 'base64'));
  const rect = (sel) => ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; const r = e.getBoundingClientRect(); return r.width ? { l: Math.round(r.left), t: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) } : null; })()`);
  const press = async (sel, wait = 500) => { const r = await rect(sel); if (!r) return false; const x = Math.round(r.l + r.w / 2), y = Math.round(r.t + r.h / 2); await app.mouseMove(x, y); await app.mouseDown(x, y); await app.mouseUp(x, y); await sleep(wait); return true; };
  const page = () => ev(`(() => { const e = document.querySelector(${J(ED)}); return e ? e.innerText.replace(/\\u200b/g, '') : null; })()`);

  // a Page in Free Write (or Draft), with the stand-in in the browser's place before the page is drawn
  const open = async ({ theme = 'machina', stage = 'journal', avail = 'available', w = 1366, h = 800 } = {}) => {
    await app.emulateDpr(1, w, h);
    await app.goto('/');
    await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); localStorage.setItem('wrizo-theme', ${J(theme)}); null`);
    await ev('window.__was = 1; null');
    await app.reload();
    await until("!window.__was && typeof window.wrizoCreateJournalPage === 'function'", 'the seams', 45000);
    await until("!document.querySelector('.wz-splash')", 'the splash gone');
    await ev(FAKE(avail));
    await ev(`window.wrizoCreateJournalPage(${J({ id: 'dc-p', text: 'Start.', createdAt: '2026-04-01T00:00:00.000Z', origin: 'loose', source: 'page' })}); localStorage.setItem('wrizo-mode-page-dc-p', ${J(stage)}); null`);
    await sleep(400);
    await ev("location.hash = '#/page/dc-p'; null");
    await until(`!!document.querySelector(${J(ED)}) || !!document.querySelector('[contenteditable=true]')`, 'the page', 20000);
    await sleep(1200);
    await ev(`(() => { const ed = document.querySelector(${J(ED)}); if (ed) { ed.focus(); const r = document.createRange(); r.selectNodeContents(ed); r.collapse(false); const s = getSelection(); s.removeAllRanges(); s.addRange(r); } return null; })()`);
    await sleep(300);
  };
  const button = () => ev("!!document.querySelector('[data-dictate-button]')");

  await open({ avail: 'none' });
  const noEngine = await button();
  await open({ avail: 'unavailable' });
  const cannot = await button();
  ok('DC1 no engine, or one that cannot listen on the machine: no button', !noEngine && !cannot, { noEngine, cannot });

  await open({ stage: 'drafting' });
  const inDraft = await button();
  await open();
  // SUCCESSOR (FIX, Jan 1: Nick, 1:32 pm: the microphone is a third round button at the bottom right, beside Writing Prompt and the X, and comes and goes with them). The old lines:
  //> const inFree = await button(), mic = await rect('[data-dictate-button]');
  //> const foot = await rect('.desk-frame-instrument');
  //> const onTop = await ev("(() => { const b = document.querySelector('[data-dictate-button]'); if (!b) return false; const r = b.getBoundingClientRect(); return b.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)); })()");
  //> await shot('free-write-1366');
  //> ok('DC2 a microphone in Free Write\'s foot row beside the count, under nothing, and none in Draft', inFree && !inDraft && !!mic && !!foot && onTop && Math.abs((mic.t + mic.h / 2) - (foot.t + foot.h / 2)) < 24, { inFree, inDraft, onTop, mic, foot });
  const inFree = await button(), faint = await ev("(() => { const b = document.querySelector('[data-dictate-button]'); return !!b && getComputedStyle(b).opacity === '0'; })()");
  await ev("document.dispatchEvent(new PointerEvent('pointermove', { bubbles: true, pointerType: 'mouse' })); null"); await sleep(500);
  const mic = await rect('[data-dictate-button]'), view = await ev('[innerWidth, innerHeight]');
  const onTop = await ev("(() => { const b = document.querySelector('[data-dictate-button]'); if (!b) return false; const r = b.getBoundingClientRect(); return b.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)); })()");
  await shot('free-write-1366');
  ok('DC2 a round microphone at the bottom right, third from the corner, there once the pointer moves, under nothing; none in Draft', inFree && !inDraft && faint && !!mic && mic.w === 48 && mic.h === 48 && Math.abs(view[0] - (mic.l + mic.w) - 132) <= 2 && Math.abs(view[1] - (mic.t + mic.h) - 20) <= 2 && onTop, { inFree, inDraft, faint, onTop, mic, view });

  await ev(`window.__ed = document.querySelector(${J(ED)}); null`);
  const before = await rect('.mode-page');
  await press('[data-dictate-button]', 700);
  const after = await rect('.mode-page');
  const listening = await ev("({ on: document.querySelector('[data-dictate]')?.dataset.dictate, started: window.__log.filter((l) => l[0] === 'start'), same: window.__ed === document.querySelector('.forward-only-editor') })");
  ok('DC3 a press listens, on the machine only; the page does not move and the editor is the same one', listening.on === 'on' && listening.started.length === 1 && listening.started[0][1] === true && listening.same && J(before) === J(after), { ...listening, before, after });

  const stored0 = await ev('Object.keys(localStorage).sort().join()');
  await ev("window.__rec.say('the harbour was', false); null");
  await sleep(400);
  const heard = await ev("document.querySelector('[data-dictate-hearing]')?.innerText ?? ''");
  const mid = await page();
  await shot('hearing-1366');
  ok('DC4 what is still being heard shows in the foot and not on the page', heard.includes('the harbour was') && !mid.includes('harbour'), { heard, mid });

  await ev("window.__rec.say('The harbour was quiet.', true); null");
  await sleep(500);
  await ev("window.__rec.say('Then *the* tide came.', true); null");
  await sleep(900);
  const said = await page();
  await shot('said-1366');
  ok('DC5 a finished phrase goes on once, at the tip, with one space; a mark\'s own character stays a character', said.split('\\').join('') === 'Start. The harbour was quiet. Then *the* tide came.', { said });

  await app.key('Escape'); await sleep(500);
  const escaped = await ev("({ on: document.querySelector('[data-dictate]')?.dataset.dictate, aborted: window.__log.filter((l) => l[0] === 'abort').length, page: !!document.querySelector('.forward-only-editor') })");
  // the foot fades while words go on the page, as the rest of the chrome does: her hand on the mouse brings it back
  await app.mouseMove(700, 500); await sleep(200); await app.mouseMove(120, 720); await sleep(900);
  await press('[data-dictate-button]', 500); await app.mouseMove(140, 730); await sleep(300); await press('[data-dictate-button]', 500);
  const pressed = await ev("({ on: document.querySelector('[data-dictate]')?.dataset.dictate, aborted: window.__log.filter((l) => l[0] === 'abort').length })");
  ok('DC6 Escape stops it and she stays on the page; the button stops it too', escaped.on === 'off' && escaped.aborted === 1 && escaped.page && pressed.on === 'off' && pressed.aborted === 2, { escaped, pressed });

  const stored1 = await ev('Object.keys(localStorage).sort().join()');
  const calls = await ev('window.__log');

  // and what was spoken is kept as her own writing is, when she leaves the page
  await ev("location.hash = '#/drawers'; null"); await sleep(1500); await ev('window.wrizoFlushNow(); null'); await sleep(400);
  const kept = await ev("(JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === 'dc-p') || {}).text ?? ''");
  ok('DC9 what was spoken is kept, a mark\'s character written as a typed one is', kept === 'Start. The harbour was quiet. Then \\*the\\* tide came.', { kept });

  await open({ avail: 'downloadable' });
  const offered = await button();
  await press('[data-dictate-button]', 500);
  const line = await ev("document.querySelector('[data-dictate-ask]')?.innerText ?? ''");
  const heardYet = await ev("window.__log.filter((l) => l[0] === 'start' || l[0] === 'install').length");
  await shot('pack-1366');
  await press('[data-dictate-get]', 900);
  const got = await ev("({ log: window.__log, on: document.querySelector('[data-dictate]')?.dataset.dictate })");
  ok('DC7 where the pack is not there, one line says so; Get It asks the browser for it and then listens', offered && line.includes('about 60 MB') && line.includes('Your voice stays on this computer.') && heardYet === 0 && got.on === 'on' && got.log.some((l) => l[0] === 'install' && l[1] === true) && got.log.some((l) => l[0] === 'start' && l[1] === true), { offered, line, got });

  const all = [...calls, ...got.log];
  ok('DC8 nothing new is stored but her words, and no call is ever made with processLocally false', stored0 === stored1 && all.length > 3 && all.every((l) => l[1] === true), { stored0, stored1, false_: all.filter((l) => l[1] !== true) });

  // while the pack comes down a line says so; when it does not come down, another, and a press asks again
  await open({ avail: 'downloadable' });
  await ev('window.__holdInstall = true; null');
  await press('[data-dictate-button]', 500); await press('[data-dictate-get]', 700);
  const coming = await ev("document.querySelector('[data-dictate-note]')?.innerText ?? ''");
  await ev('window.__finishInstall(false); null'); await sleep(700);
  const failed = await ev("document.querySelector('[data-dictate-note]')?.innerText ?? ''");
  await shot('failed-1366');
  await ev('window.__holdInstall = false; null');
  await press('[data-dictate-button]', 900);
  const retried = await ev("({ installs: window.__log.filter((l) => l[0] === 'install').length, on: document.querySelector('[data-dictate]')?.dataset.dictate, note: !!document.querySelector('[data-dictate-note]') })");
  ok('DC10 while the pack comes down one line says so; if it does not, another; a press asks again and then listens', coming === 'Getting your speech pack…' && failed === 'It did not download. Press to try again.' && retried.installs === 2 && retried.on === 'on' && !retried.note, { coming, failed, retried });

  // Settings says why there is no microphone, where the browser cannot listen here, and says nothing where it can
  const settingsLine = async (avail) => {
    await open({ avail, stage: 'drafting' });   // the rail stands on a Draft page
    await ev("document.querySelector('.desk-frame-strip [data-category=\\\"settings\\\"], .wz-strip-item[data-category=settings]')?.click(); null");
    await until("!!document.querySelector('.wz-cascade-switch')", 'Settings', 15000);
    await sleep(700);
    return ev("document.querySelector('[data-settings-dictate]')?.innerText ?? ''");
  };
  const noLine = await settingsLine('none');
  await shot('settings-1366');
  const withEngine = await settingsLine('available');
  ok('DC11 Settings says why there is no microphone where the browser cannot listen here, and nothing where it can', noLine.startsWith('Dictate needs a browser that can listen on your computer itself.') && withEngine === '', { noLine, withEngine });

  for (const theme of ['flux', 'plateau', 'nomad']) {
    await open({ theme, w: 2560, h: 1250 });
    if (theme === 'plateau') await ev("document.documentElement.setAttribute('data-room', 'dark'); null");
    await sleep(500);
    await shot(`foot-${theme}-2560`);
  }
  await open({ w: 2560, h: 1250 });
  await shot('foot-machina-2560');
  } catch (e) { ok(`DC0 the run could not go on after ${checks.length} checks`, false, String(e?.message ?? e).slice(0, 300)); }
});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${String(c.detail).slice(0, 900)}]`}`);
const fails = checks.filter((c) => !c.pass).length;
console.log(fails || !checks.length ? `\nDICTATE-LIVE VERIFY: FAIL - ${fails}/${checks.length} failed` : `\nDICTATE-LIVE VERIFY: PASS (${checks.length} checks)`);
process.exit(fails || !checks.length ? 1 : 0);
