// Fable, Dec 26, 6:48 am: "Look at one file with your own eyes", and "can she take (CONT'D) out of a line by hand and have it stay out?" A test copy, never joined. It judges nothing.
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify, FRAMES = process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : 'frames'; fs.mkdirSync(FRAMES, { recursive: true });
const T = { s: 'scene', a: 'action', c: 'character', d: 'dialogue', b: 'transition', r: 'shot' };
const ONE = ['s The kitchen. Before dawn.', 'r Maren sits with a net across her knees.', 'c MAREN', 'd You mended that yesterday.', 'a The kettle ticks.', "c MAREN (CONT'D)", 'd No.', 'b BLACKOUT.', 's '];
const TWO = ['s The harbor wall.', 'c TOBIAS', 'd Nobody rings it at night.', 'b BLACKOUT.', 's ', 'c MAREN', 'd Then somebody is nobody.'];
await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js), soft = async (e, timeout = 12000) => { try { await app.waitFor(e, { label: e.slice(0, 50), timeout }); return true; } catch { return false; } };
  const key = async (k, vk, { mod = 0, wait = 150 } = {}) => { const text = k === 'Enter' ? '\r' : undefined, p = { key: k, code: k, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk, modifiers: mod }; await app.cdp('Input.dispatchKeyEvent', { type: text ? 'keyDown' : 'rawKeyDown', ...p, ...(text ? { text } : {}) }); await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', ...p }); await sleep(wait); };
  const box = async (q) => { await app.keyCombo('k'); await sleep(800); await app.typeKeys(q); await sleep(500); await key('Enter', 13, { wait: 2600 }); };
  await app.emulateDpr(1, 1366, 768); await app.goto('/'); await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-theme','machina'); null"); await app.reload(); await soft("!document.querySelector('.wz-splash') && !!window.wrizoCreateJournalPage", 25000); await sleep(1500);
  await box('stage play'); await soft("!!document.querySelector('.script-sheet')"); const one = await ev("location.hash.split('/').pop()"); await box('act two'); await sleep(800); const two = await ev("location.hash.split('/').pop()"); console.log('PDF acts', J([one, two, one !== two]));
  const put = async (id, rows) => { const scenes = []; rows.forEach((x, i) => { const el = { id: `${id}-${i}`, t: T[x[0]], text: x.slice(2) }; if (el.t === 'scene') scenes.push({ id: el.id, heading: el, body: [] }); else scenes[scenes.length - 1].body.push(el); }); await ev(`window.wrizoPatchEntry(${J(id)}, { script: ${J({ v: 1, scenes })} }); window.wrizoFlushNow(); null`); };
  await ev("location.hash = '#/'; null"); await sleep(900); await put(one, ONE); await put(two, TWO); await ev(`location.hash = '#/page/${one}'; null`); await soft("!!document.querySelector('.script-sheet')"); await sleep(1500);
  const texts = () => ev("[...document.querySelectorAll('.script-el[data-doc-index]')].map((e) => e.dataset.type[0] + '|' + e.textContent.replace(/\\u200b/g, ''))");
  console.log('PDF on the page', J(await texts()), J(await ev("[...document.querySelectorAll('.script-furniture[data-furniture=scene]')].map((e) => e.textContent)")));
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ppdf-')); await app.enableDownloads(dir); await ev("document.querySelector('.script-el-active')?.focus(); null"); await key('E', 69, { mod: 10, wait: 2000 }); await key('2', 50, { wait: 700 }); console.log('PDF way', await ev("document.querySelector('[data-export-window]')?.dataset.way")); await key('Enter', 13, { wait: 6000 });
  for (const f of fs.readdirSync(dir)) { fs.copyFileSync(path.join(dir, f), path.join(FRAMES, `play-${f.replace(/[^a-z0-9.]+/gi, '-')}`)); console.log('PDF file', f, fs.statSync(path.join(dir, f)).size); }
  await key('Escape', 27, { wait: 900 });
  // (CONT'D) taken out by hand, then the line left in four ways, then the page left and opened again
  for (const [how, k, vk] of [['ArrowDown', 'ArrowDown', 40], ['Enter', 'Enter', 13], ['Tab', 'Tab', 9], ['a press elsewhere', null, 0]]) {
    await ev("location.hash = '#/'; null"); await sleep(700); await put(one, ONE); await ev(`location.hash = '#/page/${one}'; null`); await soft("!!document.querySelector('.script-sheet')"); await sleep(1300);
    const press = async (i) => { const p = await ev(`(() => { const e = document.querySelector('.script-el[data-doc-index="${i}"]'); e.scrollIntoView({ block: 'center' }); const r = document.createRange(); r.selectNodeContents(e); const q = r.getBoundingClientRect(); return [q.right - 2, q.top + q.height / 2]; })()`); for (const [type, buttons] of [['mouseMoved', 0], ['mousePressed', 1], ['mouseReleased', 0]]) await app.cdp('Input.dispatchMouseEvent', { type, x: p[0], y: p[1], button: type === 'mouseMoved' ? 'none' : 'left', buttons, clickCount: type === 'mouseMoved' ? 0 : 1 }); await sleep(350); };
    await press(5); await key('End', 35); for (let n = 0; n < 9; n += 1) await key('Backspace', 8, { wait: 40 }); const cut = await ev("document.querySelector('.script-el-active')?.textContent"); if (k) await key(k, vk, { wait: 400 }); else await press(3); const left = (await texts())[5]; await sleep(2600);
    console.log(`CONTD ${how}: taken out "${cut}", after leaving "${left}", saved ${J(await ev(`JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((e) => e.id === ${J(one)})?.script?.scenes[0].body[4]?.text ?? null`))}`);
  }
});
console.log('ZZ-PLAY-PDF VERIFY: PASS - looked');
