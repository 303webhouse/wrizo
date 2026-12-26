// WHAT SHE TAKES OUT BY HAND STAYS OUT (Fable, Dec 26, 9:28 am; NOMAD's play). The app wrote (CONT'D) back into a name each time she left the line, so she could not take it out. A screenplay and a play, real keys, Machina.
//   B1  taken out with Backspace and left by Down, by Enter, by Tab and by a press elsewhere: it stays out, on the page and in what is saved
//   B2  opened again, and the line walked over: still out
//   B3  a name that never had it, walked over: nothing is added
//   B4  control: a name she types after an action gains it, as before; so does one she changes to the name that spoke last
//   B5  control: left alone where it stands, it stays
//   R1  the rule itself, asked directly
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const DESKTOP = join(dirname(fileURLToPath(import.meta.url)), '..', '..'), J = JSON.stringify, sleep = (ms) => new Promise((r) => setTimeout(r, ms)), EXPECTED = 11;
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got).slice(0, 800)}`}`); };
const T = { s: 'scene', a: 'action', c: 'character', d: 'dialogue' }, els = (...r) => r.map((x, i) => ({ id: `e${i}`, t: T[x[0]], text: x.slice(2) })), C = "MAREN (CONT'D)";
const ROWS = (cue) => ['s The kitchen.', 'c MAREN', 'd You mended that yesterday.', 'a The kettle ticks.', `c ${cue}`, 'd No.', 'a She sits.'];
try {
  const { build } = createRequire(createRequire(join(DESKTOP, 'package.json')).resolve('vite'))('esbuild');
  const r = await build({ stdin: { contents: "export { applyAutoContd } from './store/scriptSmartText';", resolveDir: join(DESKTOP, 'src'), loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent' });
  const { applyAutoContd: f } = await import('data:text/javascript;base64,' + Buffer.from(r.outputFiles[0].text).toString('base64')), at = (text, was) => f(els(...ROWS(text)), 4, text, was);
  const got = [at('MAREN', { t: 'character', text: C }), at('MAREN', { t: 'character', text: 'MAREN' }), at('maren', { t: 'character', text: '' }), at('maren', null), at('MAREN', { t: 'character', text: 'TOBIAS' }), at('MAREN', { t: 'action', text: 'MAREN' }), at('MAREN (V.O.)', { t: 'character', text: C }), at(C, { t: 'character', text: C }), at('maren', { t: 'character', text: 'maren' })];
  ok('R1 the rule: the bracket gone or nothing changed, left alone; typed, renamed, made a name, given another bracket or never finished, added', J(got) === J(['MAREN', 'MAREN', "maren (CONT'D)", "maren (CONT'D)", C, C, "MAREN (V.O.) (CONT'D)", C, "maren (CONT'D)"]), got);
} catch (e) { ok('R1 the rule was read', false, String(e).slice(0, 300)); }
try {
  const { withHarness } = await import('../runtime-verify.mjs');
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js); let n = 0;
    const key = async (k, vk, wait = 150) => { const text = k === 'Enter' ? '\r' : undefined, p = { key: k, code: k, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk }; await app.cdp('Input.dispatchKeyEvent', { type: text ? 'keyDown' : 'rawKeyDown', ...p, ...(text ? { text } : {}) }); await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', ...p }); await sleep(wait); };
    const show = async (id) => { await ev("location.hash = '#/'"); await sleep(500); await ev(`location.hash = '#/page/${id}'; null`); await app.waitFor("!!document.querySelector('.script-sheet .script-el')", { label: 'the script', timeout: 15000 }); await sleep(1200); };
    const open = async (form, cue) => { const id = `bh-${++n}`, scenes = []; els(...ROWS(cue)).forEach((el, i) => { el.id = `${id}-${i}`; if (el.t === 'scene') scenes.push({ id: el.id, heading: el, body: [] }); else scenes[0].body.push(el); }); await ev(`(() => { const W = window; W.wrizoCreateJournalPage({ id: ${J(id)}, text: 'x', pageType: 'script', origin: 'journal', source: 'page', createdAt: new Date().toISOString() }); W.wrizoPatchEntry(${J(id)}, { script: ${J({ v: 1, scenes })}${form ? ", pageSettings: { scriptForm: 'stage' }" : ''} }); W.wrizoFlushNow(); return true; })()`); await show(id); return id; };
    const press = async (i) => { const p = await ev(`(() => { const e = document.querySelector('.script-el[data-doc-index="${i}"]'); e.scrollIntoView({ block: 'center' }); const r = document.createRange(); r.selectNodeContents(e); const q = r.getBoundingClientRect(), w = e.getBoundingClientRect(); return e.textContent.replace(/\\u200b/g, '') ? [q.right - 2, q.top + q.height / 2] : [w.left + w.width / 2, w.top + Math.min(w.height / 2, 8)]; })()`); for (const [type, buttons] of [['mouseMoved', 0], ['mousePressed', 1], ['mouseReleased', 0]]) await app.cdp('Input.dispatchMouseEvent', { type, x: p[0], y: p[1], button: type === 'mouseMoved' ? 'none' : 'left', buttons, clickCount: type === 'mouseMoved' ? 0 : 1 }); await sleep(300); };
    const cues = () => ev("[...document.querySelectorAll('.script-el[data-type=character]')].map((e) => e.textContent.replace(/\\u200b/g, ''))");
    const saved = async (id) => { await sleep(2700); return ev(`JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((e) => e.id === ${J(id)}).script.scenes[0].body.filter((x) => x.t === 'character').map((x) => x.text)`); };
    const cut = async () => { await press(4); await key('End', 35); for (let k = 0; k < 9; k += 1) await key('Backspace', 8, 35); };
    await app.emulateDpr(1, 1366, 768); await app.goto('/'); await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-theme','machina'); null"); await app.reload(); await app.waitFor("!document.querySelector('.wz-splash') && !!window.wrizoCreateJournalPage", { label: 'the app', timeout: 25000 }).catch(() => {}); await sleep(1500);
    for (const form of [false, true]) {
      const tag = `[${form ? 'a play' : 'a screenplay'}]`, o = {}; let id = '';
      for (const [how, go] of [['Down', () => key('ArrowDown', 40, 400)], ['Enter', () => key('Enter', 13, 400)], ['Tab', () => key('Tab', 9, 400)], ['a press', () => press(2)]]) { id = await open(form, C); await cut(); await go(); const c = await cues(); o[how] = [c[1], (await saved(id))[1]]; }
      ok(`${tag} B1 taken out by hand and left four ways, it stays out, on the page and saved`, Object.values(o).every(([a, b]) => a === 'MAREN' && b === 'MAREN'), o);
      await show(id); await press(3); await key('ArrowDown', 40, 250); await key('ArrowDown', 40, 250); await key('ArrowUp', 38, 250); await key('ArrowUp', 38, 250); const b2 = [await cues(), await saved(id)]; ok(`${tag} B2 opened again and walked over: still out`, b2.every((c) => c[1] === 'MAREN'), b2);
      id = await open(form, C); await press(4); await key('End', 35); await key('ArrowDown', 40, 300); const b5 = [(await cues())[1], (await saved(id))[1]]; ok(`${tag} B5 control: left alone where it stands, it stays`, b5.every((c) => c === C), b5);
      id = await open(form, ''); await press(4); await app.typeKeys('maren'); await sleep(250); await key('Tab', 9, 400); const typed = (await cues())[1]; id = await open(form, 'TOBIAS'); await press(4); await key('End', 35); for (let k = 0; k < 6; k += 1) await key('Backspace', 8, 35); await app.typeKeys('maren'); await sleep(250); await key('Tab', 9, 400); const changed = (await cues())[1]; ok(`${tag} B4 control: a name typed, or changed to the one who spoke last, gains it`, typed === C && changed === C, { typed, changed });
      id = await open(form, 'MAREN'); await press(4); await key('End', 35); await key('ArrowDown', 40, 300); const b3 = [(await cues())[1], (await saved(id))[1]]; ok(`${tag} B3 a name that never had it, walked over: nothing is added`, b3.every((c) => c === 'MAREN'), b3);
    }
  });
} catch (e) { ok('the run ended', false, String(e?.stack || e).slice(0, 300)); }
console.log(`CONTD-BY-HAND-DEC26 VERIFY: ${fails || count !== EXPECTED ? 'FAIL' : 'PASS'} - ${count - fails} of ${count}, ${EXPECTED} expected`);
process.exit(fails || count !== EXPECTED ? 1 : 0);
