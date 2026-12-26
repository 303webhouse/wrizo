// (CONT'D) STAYS IN ITS SCENE (NOMAD's screenplay from the keyboard, Dec 26). A cue gains (CONT'D) by itself when the same person goes on speaking after an action. The rule looked back past the scene heading, so whoever closed one scene and opened
// the next was written MAREN (CONT'D) there: 37 wrong cues in forty pages, stored in her words and printed. The rule itself, then the same typed on a script.
//   N1  the first cue of a new scene is the name alone, though the same person spoke last in the scene before
//   N2  control: in one scene, a name again after an action still gains it, and once only
//   N3  control: without an action between, or with another speaker between, nothing is added
//   N4  a shot inside a scene does not begin it again
//   L1  typed on a script, Enter: MAREN, not MAREN (CONT'D), at the head of scene two; and it is saved so
//   L2  the same left by Tab
//   L3  control: typed again after an action in that scene, it gains it
//   L4  a wrong one she already has is hers: walking over it changes nothing
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const DESKTOP = join(dirname(fileURLToPath(import.meta.url)), '..', '..'), J = JSON.stringify, sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got).slice(0, 700)}`}`); };
const T = { s: 'scene', a: 'action', c: 'character', d: 'dialogue', h: 'shot' }, els = (...r) => r.map((x, i) => ({ id: `e${i}`, t: T[x[0]], text: x.slice(2) }));
const ONE = ['s INT. SALT HOUSE - NIGHT', 'a Water stands.', 'c MAREN', 'd Eleven.'];
try {
  const { build } = createRequire(createRequire(join(DESKTOP, 'package.json')).resolve('vite'))('esbuild');
  const r = await build({ stdin: { contents: "export { applyAutoContd } from './store/scriptSmartText';", resolveDir: join(DESKTOP, 'src'), loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent' });
  const { applyAutoContd } = await import('data:text/javascript;base64,' + Buffer.from(r.outputFiles[0].text).toString('base64'));
  const last = (...rows) => { const e = els(...rows); return applyAutoContd(e, e.length - 1, e[e.length - 1].text); };
  const n1 = [last(...ONE, 's EXT. HARBOR WALL - DAY', 'a Jory waits.', 'c MAREN'), last(...ONE, 'a She stops.', 's EXT. HARBOR WALL - DAY', 'c MAREN')];
  ok('N1 the first cue of a new scene is the name alone', n1.every((x) => x === 'MAREN'), n1);
  const n2 = [last(...ONE, 'a A beat.', 'c MAREN'), last(...ONE, 'a A beat.', "c MAREN (CONT'D)"), last('s INT. A - DAY', 'c JORY', 'd No.', 's INT. B - DAY', 'c MAREN', 'd Yes.', 'a A beat.', 'c MAREN')];
  ok('N2 control: in one scene a name again after an action gains it, once', n2.every((x) => x === "MAREN (CONT'D)"), n2);
  const n3 = [last(...ONE, 'c MAREN'), last(...ONE, 'a A beat.', 'c JORY', 'd No.', 'c MAREN')];
  ok('N3 control: no action between, or another speaker between, adds nothing', n3.every((x) => x === 'MAREN'), n3);
  const n4 = last(...ONE, 'h ANGLE ON THE BELL', 'a It holds.', 'c MAREN');
  ok('N4 a shot inside a scene does not begin it again', n4 === "MAREN (CONT'D)", n4);
} catch (e) { ok('N the rule was read', false, String(e).slice(0, 300)); }
try {
  const { withHarness } = await import('../runtime-verify.mjs');
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js); let n = 0;
    const press = async (key, vk) => { const p = { key, code: key, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk }; await app.cdp('Input.dispatchKeyEvent', { type: key === 'Enter' ? 'keyDown' : 'rawKeyDown', ...p, ...(key === 'Enter' ? { text: '\r', unmodifiedText: '\r' } : {}) }); await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', ...p }); await sleep(220); };
    const open = async (...rows) => { const id = `cn-${++n}`, scenes = []; els(...rows).forEach((el, i) => { el.id = `${id}-${i}`; if (el.t === 'scene') scenes.push({ id: el.id, heading: el, body: [] }); else scenes[scenes.length - 1].body.push(el); }); await ev("location.hash = '#/'"); await sleep(250);
      await ev(`(() => { const W = window; W.wrizoCreateJournalPage({ id: ${J(id)}, text: 'x', pageType: 'script', origin: 'journal', source: 'page', createdAt: new Date().toISOString() }); W.wrizoPatchEntry(${J(id)}, { script: ${J({ v: 1, scenes })} }); W.wrizoFlushNow(); location.hash = '#/page/${id}'; return true; })()`); await app.waitFor("!!document.querySelector('.script-sheet .script-el')", { label: 'the script', timeout: 15000 }); await sleep(900);
      const at = await ev(`(() => { const e = document.querySelector('.script-el[data-doc-index="${rows.length - 1}"]'); e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); return [Math.round(r.left + 12), Math.round(r.top + Math.min(r.height / 2, 8))]; })()`);
      for (const [type, buttons] of [['mouseMoved', 0], ['mousePressed', 1], ['mouseReleased', 0]]) await app.cdp('Input.dispatchMouseEvent', { type, x: at[0], y: at[1], button: type === 'mouseMoved' ? 'none' : 'left', buttons, clickCount: type === 'mouseMoved' ? 0 : 1 }); await sleep(300); await press('End', 35); return id; };
    const cues = () => ev("[...document.querySelectorAll('.script-el[data-type=character]')].map((e) => e.textContent.replace(/\\u200b/g, '').trim())");
    const saved = async (id) => { await sleep(2700); return ev(`(() => { window.wrizoFlushNow?.(); const e = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === ${J(id)}); return e.script.scenes.flatMap((s) => s.body).filter((x) => x.t === 'character').map((x) => x.text); })()`); };
    await app.emulateDpr(1, 1366, 768); await app.goto('/'); await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-theme','machina'); null"); await app.reload(); await app.waitFor("!document.querySelector('.wz-splash') && !!window.wrizoCreateJournalPage", { label: 'the app', timeout: 25000 }).catch(() => {}); await sleep(1800);
    const TWO = [...ONE, 's EXT. HARBOR WALL - DAY', 'a Jory waits.', 'c maren'];
    let id = await open(...TWO); await press('Enter', 13); let c = await cues(), s = await saved(id);
    ok('L1 typed at the head of scene two and left by Enter: the name alone, and saved so', J(c) === J(['MAREN', 'MAREN']) && J(s.slice(0, 2)) === J(['MAREN', 'MAREN']), { c, s });
    id = await open(...TWO); await press('Tab', 9); c = await cues(); s = await saved(id);
    ok('L2 the same left by Tab', c[1] === 'MAREN' && s[1] === 'MAREN', { c, s });
    id = await open(...TWO.slice(0, -1), 'c MAREN', 'd Twelve.', 'a A beat.', 'c maren'); await press('Enter', 13); c = await cues(); s = await saved(id);
    ok('L3 control: again after an action in that scene, it gains it', J(c) === J(['MAREN', 'MAREN', "MAREN (CONT'D)"]) && s[2] === "MAREN (CONT'D)", { c, s });
    id = await open(...ONE, 's EXT. HARBOR WALL - DAY', 'a Jory waits.', "c MAREN (CONT'D)"); await press('ArrowUp', 38); await press('ArrowDown', 40); await press('End', 35); await press('Enter', 13); c = await cues(); s = await saved(id);
    ok('L4 one she already has is hers', c[1] === "MAREN (CONT'D)" && s[1] === "MAREN (CONT'D)", { c, s });
  });
} catch (e) { ok('L the run ended', false, String(e).slice(0, 300)); }
console.log(`CONTD-NEW-SCENE-DEC26 VERIFY: ${fails || count !== 8 ? 'FAIL' : 'PASS'} - ${count - fails} of ${count}, 8 expected`);
process.exit(fails || count !== 8 ? 1 : 0);
