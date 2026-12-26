// A STAGE PLAY FROM THE KEYBOARD (NOMAD, Dec 26; two acts typed without a mouse). What stopped the hands, and what went wrong in the file. The rules first, then the same typed in Machina and Nomad.
//   P1  the play's PDF ends at her last words: an act that ends on a blackout has no "SCENE 3" over nothing; a scene with a blank setting and words under it keeps its number; a screenplay is laid as it was
//   P2  Tab on a blank line of a play goes round name, direction, blackout, scene, At Rise; on the line Enter gives after a direction it is the next name, under a setting At Rise; a screenplay's map is as it was
//   P3  typed: after a speech one Tab is a direction, and one more a blackout; after a direction one Tab is the next name
//   P4  typed: under a setting one Tab is At Rise
//   P5  the Title Page: Enter in the title goes on to the author, and neither runs into the other
//   P7  a scene moved to the end of an act stands after its last words, before the blank heading a blackout leaves, in a play and in a screenplay; into an act with a blank heading alone it takes its place, as before
//   P8  a play's Title Page opens on its title with no layouts over it, Tab goes on to the author; a Title Page of prose still offers its layouts
//   P6  control: in a screenplay Tab on a blank name is a transition, as before
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const DESKTOP = join(dirname(fileURLToPath(import.meta.url)), '..', '..'), J = JSON.stringify, sleep = (ms) => new Promise((r) => setTimeout(r, ms)), EXPECTED = 14;
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got).slice(0, 900)}`}`); };
const T = { s: 'scene', a: 'action', c: 'character', d: 'dialogue', b: 'transition', r: 'shot' }, els = (...r) => r.map((x, i) => ({ id: `e${i}`, t: T[x[0]], text: x.slice(2) }));
const PLAY = ['s The kitchen. Before dawn.', 'a The kettle ticks.', 'c MAREN', 'd You mended that yesterday.', 'b BLACKOUT.'];
try {
  const { build } = createRequire(createRequire(join(DESKTOP, 'package.json')).resolve('vite'))('esbuild');
  const load = async (contents) => { const r = await build({ stdin: { contents, resolveDir: join(DESKTOP, 'src'), loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent', define: { 'import.meta.env': '{}' }, loader: { '.css': 'empty', '.woff': 'empty', '.woff2': 'empty', '.ttf': 'empty' } }); return import('data:text/javascript;base64,' + Buffer.from(r.outputFiles[0].text).toString('base64')); };
  globalThis.localStorage ??= { getItem: () => null, setItem() {}, removeItem() {}, key: () => null, length: 0 };
  const K = await load("export * from './store/scriptKeys';");
  const ring = []; let t = 'character'; for (let k = 0; k < 5; k += 1) { t = K.tabOnBlank?.(t, 'stage', k > 0); ring.push(t); }
  const p2 = { ring, afterDirection: K.tabOnBlank?.('action', 'stage', false, 'action'), underSetting: K.tabOnBlank?.('action', 'stage', false, 'scene'), paren: K.tabOnBlank?.('dialogue', 'stage'), screen: Object.keys(K.TAB_MAP).every((x) => K.tabOnBlank?.(x) === K.TAB_MAP[x] && K.tabOnBlank?.(x, undefined, true, 'scene') === K.TAB_MAP[x]) };
  ok('P2 the play\'s ring of Tab, its two exceptions, and a screenplay\'s map untouched', J(ring) === J(['action', 'transition', 'scene', 'shot', 'character']) && p2.afterDirection === 'character' && p2.underSetting === 'shot' && p2.paren === 'paren' && p2.screen, p2);
  const S = await load("export { scriptSheets } from './store/scriptPdf';"), heads = (rows, form) => S.scriptSheets(els(...rows), form).flat().map((l) => l.text).filter((x) => /^SCENE \d/.test(x));
  const p1 = { ends: heads([...PLAY, 's The wall.', 'c TOBIAS', 'd No.', 'b BLACKOUT.', 's '], 'stage'), blank: heads([...PLAY, 's ', 'c TOBIAS', 'd No.'], 'stage'), screen: J(S.scriptSheets(els('s INT. KITCHEN - DAY', 'a Water.', 's ')).flat().map((l) => l.text)) === J(['INT. KITCHEN - DAY', 'Water.']) };
  ok('P1 the play\'s PDF ends at her last words, and a scene with a blank setting keeps its number', J(p1.ends) === J(['SCENE 1', 'SCENE 2']) && J(p1.blank) === J(['SCENE 1', 'SCENE 2']) && p1.screen, p1);
  const M = await load("export { movedScene } from './store/scriptScenes';"), docOf = (...scenes) => ({ v: 1, scenes: scenes.map(([id, head, ...body]) => ({ id, heading: { id, t: 'scene', text: head }, body: body.map((t, i) => ({ id: `${id}-${i}`, t: 'action', text: t })) })) }), names = (d) => d?.scenes.map((s) => s.heading.text) ?? null;
  const A = docOf(['a1', 'Kitchen', 'x'], ['a2', 'Tower', 'x'], ['a3', '']), B = docOf(['b1', 'Wall', 'x'], ['b2', 'Road', 'x']), into = M.movedScene(B, A, 'b1', null), same = M.movedScene(A, null, 'a1', null), alone = M.movedScene(B, docOf(['c1', '']), 'b1', null), still = M.movedScene(A, null, 'a2', null);
  ok('P7 a scene moved to the end of an act stands after its last words', J(names(into?.to)) === J(['Kitchen', 'Tower', 'Wall', '']) && J(names(same?.from)) === J(['Tower', 'Kitchen', '']) && J(names(alone?.to)) === J(['Wall']) && still === null, { into: names(into?.to), same: names(same?.from), alone: names(alone?.to), still: names(still?.from) });
} catch (e) { ok('P1 and P2 the rules were read', false, String(e?.stack || e).slice(0, 400)); }
try {
  const { withHarness } = await import('../runtime-verify.mjs');
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js), soft = async (e, timeout = 12000) => { try { await app.waitFor(e, { label: e.slice(0, 50), timeout }); return true; } catch { return false; } };
    const key = async (k, vk, wait = 90) => { const text = k === 'Enter' ? '\r' : undefined, p = { key: k, code: k, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk }; await app.cdp('Input.dispatchKeyEvent', { type: text ? 'keyDown' : 'rawKeyDown', ...p, ...(text ? { text } : {}) }); await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', ...p }); await sleep(wait); };
    const tab = () => key('Tab', 9), enter = () => key('Enter', 13), kind = () => ev("document.querySelector('.script-el-active')?.dataset.type ?? null");
    const box = async (q) => { await app.keyCombo('k'); await sleep(800); await app.typeKeys(q); await sleep(500); await key('Enter', 13, 2400); };
    const script = async (id, form, rows) => { const scenes = []; els(...rows).forEach((el, i) => { el.id = `${id}-${i}`; if (el.t === 'scene') scenes.push({ id: el.id, heading: el, body: [] }); else scenes[scenes.length - 1].body.push(el); }); await ev(`(() => { const W = window; W.wrizoCreateJournalPage({ id: ${J(id)}, text: 'x', pageType: 'script', origin: 'journal', source: 'page', createdAt: new Date().toISOString() }); W.wrizoPatchEntry(${J(id)}, { script: ${J({ v: 1, scenes })}${form ? ", pageSettings: { scriptForm: 'stage' }" : ''} }); W.wrizoFlushNow(); location.hash = '#/page/${id}'; return true; })()`); await soft("!!document.querySelector('.script-sheet .script-el')"); await sleep(1300); await ev("document.querySelector('.script-el-active')?.focus(); null"); for (const type of ['rawKeyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key: 'End', code: 'End', windowsVirtualKeyCode: 35, modifiers: 2 }); await sleep(300); };
    await app.emulateDpr(1, 1366, 768);
    for (const theme of ['machina', 'nomad']) {
      const tag = `[${theme}]`; await app.goto('/'); await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-nomad','1'); localStorage.setItem('wrizo-nomad-tour-seen','1'); localStorage.setItem('wrizo-theme','${theme}'); null`); await app.reload(); await soft("!document.querySelector('.wz-splash') && !!window.wrizoCreateJournalPage", 25000); await sleep(1500);
      await script(`pl-${theme}`, true, PLAY.slice(0, 4)); await enter(); const a = [await kind()]; await tab(); a.push(await kind()); await app.typeKeys('She finds the hole.'); await enter(); a.push(await kind()); await tab(); a.push(await kind()); await tab(); a.push(await kind()); await tab(); a.push(await kind()); await app.typeKeys('BLACKOUT.'); await enter(); a.push(await kind());
      ok(`${tag} P3 after a speech one Tab is a direction and one more a blackout; after a direction one Tab is the next name`, J(a) === J(['character', 'action', 'action', 'character', 'action', 'transition', 'scene']), a);
      await app.typeKeys('The harbor wall.'); await enter(); const b = [await kind()]; await tab(); b.push(await kind()); await tab(); b.push(await kind()); ok(`${tag} P4 under a setting one Tab is At Rise, and the next a name`, J(b) === J(['action', 'shot', 'character']), b);
      await script(`sc-${theme}`, false, ['s INT. KITCHEN - DAY', 'a Water.', 'c MAREN', 'd No.']); await enter(); const c = [await kind()]; await tab(); c.push(await kind()); await tab(); c.push(await kind()); ok(`${tag} P6 control: a screenplay's Tab is as it was`, J(c) === J(['action', 'character', 'transition']), c);
      await ev("location.hash = '#/'; null"); await sleep(900); await box('stage play'); await soft("!!document.querySelector('.script-sheet')"); await box('title page'); await soft("!!document.querySelector('[data-field=title]')"); await sleep(600); const t0 = await ev("[document.activeElement?.dataset?.field ?? null, document.querySelectorAll('[data-template-pick]').length]"); await tab(); const t1 = await ev("document.activeElement?.dataset?.field ?? null"); await ev("document.querySelector('[data-field=title]').focus(); null"); await app.typeKeys('The Net'); await enter(); await app.typeKeys('Ida Holm'); await sleep(400); const f = await ev("[document.querySelector('[data-field=title]')?.value, document.querySelector('[data-field=author]')?.value, document.activeElement?.dataset?.field]");
      ok(`${tag} P5 Enter in the title goes on to the author`, J(f) === J(['The Net', 'Ida Holm', 'author']), f);
      ok(`${tag} P8 a play's Title Page opens on its title with no layouts over it, and Tab goes on to the author`, t0[0] === 'title' && t0[1] === 0 && t1 === 'author', { t0, t1 });
    }
    await ev("location.hash = '#/'; null"); await sleep(900); await box('linked stories'); await sleep(900); await box('title page'); await soft("!!document.querySelector('[data-template-pick]')"); await sleep(500); const p = await ev("[document.querySelectorAll('[data-template-pick]').length, location.hash]"); ok('P8 control: a Title Page of prose still offers its layouts', p[0] >= 3, p);
  });
} catch (e) { ok('the run ended', false, String(e?.stack || e).slice(0, 300)); }
console.log(`PLAY-HANDS-DEC26 VERIFY: ${fails || count !== EXPECTED ? 'FAIL' : 'PASS'} - ${count - fails} of ${count}, ${EXPECTED} expected`);
process.exit(fails || count !== EXPECTED ? 1 : 0);
