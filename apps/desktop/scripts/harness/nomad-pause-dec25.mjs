// A LONG PAGE IN NOMAD, WHEN SHE STOPS FOR A BREATH (NOMAD, Dec 25). Four tenths of a second after her last key the page breaks are measured, in every look; in Nomad the browser then restyled every element there is, 4,405 of them,
// 55 to 71 ms, for two rules that had :has() and ::first-line in one. It is counted in elements, not in milliseconds, so it asks for no quiet machine.
//   P1  after a key and a pause, in a Page of 50,000 words, by night and by day, no restyle takes a quarter of the page's elements
//   P2  a Card's first line on a Board is still the brighter: 600 and Nomad's ink, over quiet words
//   P3  a Card's first line on a Map with a land is still 600
//   P4  no sheet of the app has :has() and ::first-line in one rule
// Control: the page holds more than four thousand elements and its breaks were counted, so there was something to restyle; Machina does the same with as little.
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1', WS_FLOURISH: '1' });
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const APP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..'), require = createRequire(path.join(APP, 'package.json'));
const { build } = createRequire(require.resolve('vite'))('esbuild');
const res = await build({ stdin: { contents: "export { hold, roll } from './src/studio/land/land';", resolveDir: APP, loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent' });
const land = await import('data:text/javascript;base64,' + Buffer.from(res.outputFiles[0].text).toString('base64'));
const { withHarness } = await import('../runtime-verify.mjs');
const { at, rooms } = await import('../frames/nomad-land-frames.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify;
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got).slice(0, 900)}`}`); };
const PARA = 'The water had been in the kitchen before it was in the street. Maren Oake stood on the third stair and counted what was floating, and then she counted it again, because the number was wrong and she did not like a wrong number. It was the first night she did not walk the wall.';
try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js); await app.emulateDpr(1, 1920, 1080);
    const long = async (theme) => { await app.goto('/'); await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-atlas','0'); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-theme','${theme}'); Storage.prototype.setItem = () => {}; null`); await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 30000 }).catch(() => {});
      await ev(`(() => { window.wrizoCreateJournalPage({ id: 'kc', text: Array.from({ length: 980 }, () => ${J(PARA)}).join('\\n\\n'), createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'loose' }); localStorage.setItem('wrizo-mode-page-kc', 'drafting'); window.wrizoFlushNow(); return true; })()`); };
    const pause = async () => { const events = []; const off = app.tap((m, p) => { if (m === 'Tracing.dataCollected' && p?.value) events.push(...p.value); });
      await app.cdp('Tracing.start', { categories: 'devtools.timeline', transferMode: 'ReportEvents' }); await app.typeKeys('b'); await sleep(1500); const done = app.waitEvent('Tracing.tracingComplete', 60000); await app.cdp('Tracing.end'); await done; off();
      const kd = events.find((e) => e.name === 'EventDispatch' && e.args?.data?.type === 'keydown'); return kd ? Math.max(0, ...events.filter((e) => e.tid === kd.tid && e.pid === kd.pid && e.name === 'UpdateLayoutTree' && e.ph === 'X' && e.ts > kd.ts + 250000).map((e) => e.args?.elementCount ?? 0)) : null; };
    const got = [];
    for (const [theme, tone] of [['nomad', 'dark'], ['nomad', 'light'], ['machina', null]]) { await long(theme); await ev("history.replaceState(null, '', '/?reorg=1#/page/kc'); null"); await app.reload(); await app.waitFor("!document.querySelector('.wz-splash') && !!document.querySelector('.forward-only-editor')", { label: 'the page', timeout: 60000 }).catch(() => {}); if (tone) await ev(`document.documentElement.setAttribute('data-room', '${tone}'); null`); await sleep(7000);
      await ev("(() => { const e = document.querySelector('.forward-only-editor'); e.focus(); const s = getSelection(); s.selectAllChildren(e); s.collapseToEnd(); return true; })()"); await sleep(400); await app.typeKeys('a'); await sleep(2200);
      got.push({ theme: await ev("document.documentElement.getAttribute('data-theme')"), tone, all: await ev("document.querySelectorAll('*').length"), pages: await ev("+(document.querySelector('.wz-pagecount')?.getAttribute('data-page-m') ?? 0)"), restyled: [await pause(), await pause()] }); }
    ok('control: a page of more than four thousand elements, its breaks counted, in Nomad and in Machina', got.length === 3 && got.every((g) => g.all > 4000 && g.pages > 50 && g.restyled.every((n) => n !== null)) && got[2].theme === 'machina' && got[2].restyled.every((n) => n < got[2].all / 4), got);
    for (const g of got.slice(0, 2)) ok(`P1 [${g.tone === 'dark' ? 'night' : 'day'}] after a key and a pause no restyle takes a quarter of the page`, g.theme === 'nomad' && g.restyled.every((n) => n !== null && n < g.all / 4), g);
    // P2, P3
    // PARKED (VISUAL-B, Dec 26; Fable: a Card's head is HER first line, where more stands under it (store/cardHead.ts), never the screen's; a lone line is no head). As it stood:
    //> const LINE = "(() => { const p = document.createElement('i'); p.style.color = 'var(--nomad-ink)'; document.body.append(p); const ink = getComputedStyle(p).color; p.remove(); return { ink, land: !!document.querySelector('.board-canvas > [data-map-land]'), cards: [...document.querySelectorAll(\".board-box[data-box-id][data-kind='text']:not(.wz-place) .board-text\")].slice(0, 6).map((e) => { const f = getComputedStyle(e, '::first-line'), s = getComputedStyle(e); return { first: f.fontWeight, color: f.color, rest: s.fontWeight, quiet: s.color }; }) }; })()";
    const LINE = "(() => { const p = document.createElement('i'); p.style.color = 'var(--nomad-ink)'; document.body.append(p); const ink = getComputedStyle(p).color; p.remove(); return { ink, land: !!document.querySelector('.board-canvas > [data-map-land]'), cards: [...document.querySelectorAll(\".board-box[data-box-id][data-kind='text']:not(.wz-place) .board-text\")].slice(0, 6).map((e) => { const h = e.querySelector('.wz-head'), f = h ? getComputedStyle(h) : null, s = getComputedStyle(e); return { two: /\\n[^\\n]*\\S/.test(e.textContent), first: f ? f.fontWeight : null, color: f ? f.color : null, rest: s.fontWeight, quiet: s.color }; }) }; })()";
    // SUCCESSOR (CHAT 1, Dec 31, at L134; the old line, verbatim):
    //> await app.emulateDpr(1, 1366, 768); await rooms(app);
    await app.emulateDpr(1, 1366, 768); await rooms(app); await ev("localStorage.setItem('wrizo-atlas','0'); null"); /* CHAT 1, Dec 31: P2 and P3 ask about today's drawing */
    await ev(`(() => { const T = '2026-04-01T00:00:00.000Z', card = (id, x, y) => ({ id, kind: 'text', x, y, w: 0.175, h: 0.05, z: 2, seq: 2, text: 'The ninth boat\\nkeeps one name' }); window.wrizoCreateJournalPage({ id: 'mp', text: 'The Coast', pageType: 'board', boxes: [{ id: 'meta', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, boardKind: 'map', updatedAt: T, land: ${J({ held: land.hold(land.roll('coast', 9)), at: '2026-04-01T00:00:00.000Z' })} }, card('m1', 0.3, 0.2), card('m2', 0.55, 0.32)], createdAt: T, source: 'page', origin: 'loose' }); window.wrizoFlushNow(); return true; })()`);
    const p2 = [], p3 = []; for (const tone of ['dark', 'light']) { await at(app, '#/page/zb', tone); await app.mouseMove(683, 6); await sleep(500); p2.push(await ev(LINE)); await at(app, '#/page/mp', tone); await sleep(1500); p3.push(await ev(LINE)); }
    // PARKED (VISUAL-B, Dec 26; Fable: a Card's head is HER first line, where more stands under it (store/cardHead.ts), never the screen's; a lone line is no head). As it stood:
    //> ok("P2 a Card's first line on a Board is 600 and Nomad's ink, over quieter words, night and day", p2.every((g) => !g.land && g.cards.length > 2 && g.cards.every((c) => c.first === '600' && c.color === g.ink && c.rest !== '600' && c.quiet !== g.ink)), p2);
    ok("P2 a Card's first line on a Board is 600 and Nomad's ink, over quieter words, night and day", p2.every((g) => !g.land && g.cards.length > 2 && g.cards.every((c) => (c.two ? c.first === '600' && c.color === g.ink : c.first === null) && c.rest !== '600' && c.quiet !== g.ink) && g.cards.some((c) => c.two)), p2);
    // PARKED (VISUAL-B, Dec 26; Fable: a Card's head is HER first line, where more stands under it (store/cardHead.ts), never the screen's; a lone line is no head). As it stood:
    //> ok("P3 a Card's first line on a Map with a land is 600, night and day", p3.every((g) => g.land && g.cards.length === 2 && g.cards.every((c) => c.first === '600' && c.rest !== '600')), p3);
    ok("P3 a Card's first line on a Map with a land is 600, night and day", p3.every((g) => g.land && g.cards.length === 2 && g.cards.every((c) => c.two && c.first === '600' && c.rest !== '600')), p3);
    const both = await ev("(() => { const out = []; const go = (rs) => { for (const r of rs) { if (r.selectorText && /:has\\(/.test(r.selectorText) && /::first-line/.test(r.selectorText)) out.push(r.selectorText.slice(0, 160)); if (r.cssRules && r.cssRules.length) go(r.cssRules); } }; let read = 0; for (const s of document.styleSheets) { try { go(s.cssRules); read += s.cssRules.length; } catch {} } return { read, out }; })()");
    ok('P4 no sheet has :has() and ::first-line in one rule', both.read > 1000 && both.out.length === 0, both);
  });
} catch (e) { ok('the run ended', false, String(e).slice(0, 300)); }
console.log(`NOMAD-PAUSE-DEC25 VERIFY: ${fails ? 'FAIL' : 'PASS'} - ${count - fails} of ${count}`);
process.exitCode = fails ? 1 : 0;
