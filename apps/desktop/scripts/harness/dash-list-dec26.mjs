// A DASH BEGINS A LIST (Fable, Dec 26; store/listKeys.ts). "1." and a space began a numbered list, a dash and a space nothing at all, on the Page and in a Card. A dash begins one with dashes now, a star or a dot one with round
// bullets, as in every other editor she knows; one Ctrl + Z gives her dash back, and from then on, for this visit, her dashes are dashes.
//   D1  (pure) which starts of a line do it, and which do not: "--", "-5", a dash in the middle of a line, a dash with no space
//   D2  (pure) under a line of a list the new line takes that list's own sign and level
//   D3  the Page: "- one", Enter, "two", Enter twice, "after": two dashes and a plain line
//   D4  "* one": a round bullet
//   D5  one Ctrl + Z gives "- " back as she typed it; what she writes next stands behind her own dash, and the next dash she types stays one
//   D6  a line begun with two hyphens and a word gets its long dash and nothing else stands there (a backslash stood on her page: store/emDash.ts bareDash); Free Write leaves her dash alone
//   D7  a Card: the same as D3 and D6
//   D8  (pure) her own typed backslash before a long dash stays
// Run: node scripts/harness/dash-list-dec26.mjs (from apps/desktop, after the web build)
import { createServer } from 'vite';
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const J = JSON.stringify, sleep = (ms) => new Promise((r) => setTimeout(r, ms)), EXPECTED = 8;
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got)?.slice(0, 700)}`}`); };
const vite = await createServer({ configFile: false, root: process.cwd(), server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true } });
try {
  const { startList, dashTakenBack, dashesAgain } = await vite.ssrLoadModule('/src/store/listKeys.ts');
  const at = (t) => startList(t, t.length)?.text ?? null;
  const yes = [at('\\- '), at('\\* '), at('\u2022 '), at('\t\\- '), at('Words\n\\- ')], no = [at('\\-\\- '), at('\\-5 '), at('so \\- '), at('\\-'), at('- '), at('\u2014 ')];
  ok('D1 a dash, a star, a dot and then a space, at the start of a line; nothing else', J(yes) === J(['-_ ', '- ', '- ', '\t-_ ', 'Words\n-_ ']) && no.every((x) => x === null), { yes, no });
  ok("D2 under a line of a list it takes that list's own sign", J([at('- one\n\\- '), at('-% done\n\\* '), at('#. one\n\\- ')]) === J(['- one\n- ', '-% done\n-% ', '#. one\n-_ ']), [at('- one\n\\- '), at('-% done\n\\* '), at('#. one\n\\- ')]);
  dashTakenBack('\\- ', 3); const rested = at('\\- '); dashesAgain(); if (rested !== null || at('\\- ') === null) ok('D2b after an Undo her dashes rest', false, rested);
  // SUCCESSOR (FIX, Jan 1: Nick’s long dash: store/emDash.ts has no bareDash, the typed rule itself takes the unseen sign away). The old lines:
  //> const { bareDash } = await vite.ssrLoadModule('/src/store/emDash.ts');
  //> const bare = [bareDash('a\n\\\u2014so', 3), bareDash('a\n\\\\\u2014so', 4), bareDash('was \u2014so', 4), bareDash('\u2014so', 0)];
  //> ok('D8 the sign before a long dash goes where it was put for her hyphen; a backslash of her own stays', J(bare) === J([{ text: 'a\n\u2014so', cut: 1 }, { text: 'a\n\\\\\u2014so', cut: 0 }, { text: 'was \u2014so', cut: 0 }, { text: '\u2014so', cut: 0 }]), bare);
  const { dashTyped } = await vite.ssrLoadModule('/src/store/emDash.ts');
  const bare = [dashTyped('a\n\\--s', 5), dashTyped('a\n\\\\--s', 6), dashTyped('was --s', 6), dashTyped('--s', 2)].map((x) => x?.text ?? null);
  ok('D8 the sign before a long dash goes where it was put for her hyphen; a backslash of her own stays', J(bare) === J(['a\n\u2014s', 'a\n\\\\\u2014s', 'was \u2014s', '\u2014s']), bare);
} finally { await vite.close(); }
const { withHarness } = await import('../runtime-verify.mjs');
try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    // her words reach the store some 2.5 seconds after the last letter
    const stored = async (id) => { await sleep(2700); return ev(`(() => { window.wrizoFlushNow(); return JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((e) => e.id === '${id}')?.text ?? null; })()`); };
    const undo = async () => { for (const type of ['rawKeyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key: 'z', code: 'KeyZ', windowsVirtualKeyCode: 90, modifiers: type === 'rawKeyDown' ? 2 : 0 }); await sleep(300); };
    const fresh = async (id, text, mode) => {
      await app.goto('/');
      await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-mode-page-${id}','${mode}'); null`);
      await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !document.querySelector('.wz-splash')", { label: 'the seams', timeout: 30000 });
      await ev(`window.wrizoTheme.set('machina'); window.wrizoCreateJournalPage({ id: '${id}', text: ${J(text)}, source: 'page', origin: 'loose', createdAt: '2026-12-26T00:00:01.000Z' }); window.wrizoFlushNow(); location.hash = '#/page/${id}'; null`);
      await app.waitFor("!!document.querySelector('.forward-only-editor')", { label: id, timeout: 25000 }); await sleep(1600);
      await ev("(() => { const e = document.querySelector('.forward-only-editor'); e.focus(); const s = getSelection(); s.selectAllChildren(e); s.collapseToEnd(); return true; })()"); await sleep(250); await app.key('ArrowLeft'); await sleep(120); await app.key('ArrowRight'); await sleep(250);
    };
    const list = async (sign) => { await app.key('Enter'); await sleep(200); await app.typeKeys(`${sign} one`); await app.key('Enter'); await sleep(150); await app.typeKeys('two'); await app.key('Enter'); await sleep(150); await app.key('Enter'); await sleep(150); await app.typeKeys('after'); await sleep(700); };
    await app.emulateDpr(1, 1366, 768);
    await fresh('d3', 'Things', 'drafting'); await list('-'); const d3 = await stored('d3');
    ok('D3 on the Page a dash begins a list with dashes, Enter carries it on, Enter on an empty line ends it', d3 === 'Things\n-_ one\n-_ two\nafter', d3);
    await fresh('d4', 'Things', 'drafting'); await list('*'); const d4 = await stored('d4');
    ok('D4 a star begins one with round bullets', d4 === 'Things\n- one\n- two\nafter', d4);
    await fresh('d5', 'Things', 'drafting'); await app.key('Enter'); await sleep(150); await app.typeKeys('- '); await sleep(300); await undo(); await app.typeKeys('Yes, she said.'); await app.key('Enter'); await sleep(150); await app.typeKeys('- No.'); await sleep(700); const d5 = await stored('d5');
    ok('D5 one Ctrl + Z gives her dash back, and from then on her dashes are dashes', d5 === 'Things\n\\- Yes, she said.\n\\- No.', d5);
    await fresh('d6', 'Things', 'drafting'); await app.key('Enter'); await sleep(150); await app.typeKeys('--and she '); await sleep(700); const d6 = await stored('d6');
    await fresh('d6f', '', 'journal'); await app.typeKeys('- one'); await sleep(900); const d6f = await stored('d6f');
    ok('D6 two hyphens at a line\u2019s start make the long dash and nothing stands before it; Free Write leaves a dash alone', d6?.trimEnd() === 'Things\n\u2014and she' && !!d6f && !/^-_? /.test(d6f) && /one/.test(d6f), { d6, d6f });
    await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); null");
    await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !document.querySelector('.wz-splash')", { label: 'the seams', timeout: 30000 });
    await ev(`window.wrizoTheme.set('machina'); window.wrizoCreateJournalPage({ id: 'd7', text: 'Lists', pageType: 'board', createdAt: '2026-05-01T00:00:00.000Z', source: 'page', origin: 'loose', boxes: ${J([{ id: 'c1', kind: 'text', x: 0.1, y: 0.2, w: 0.25, h: 0.3, z: 1, text: 'Things', updatedAt: '2026-05-01T00:00:00.000Z' }])} }); window.wrizoFlushNow(); location.hash = '#/page/d7'; null`);
    await app.waitFor("!!document.querySelector('[data-box-id=\"c1\"]')", { label: 'the Card', timeout: 25000 }); await sleep(1300);
    const p = await ev("(() => { const r = document.querySelector('[data-box-id=\"c1\"]').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()");
    await app.doubleClick(p.x, p.y); await app.waitFor("!!document.querySelector('.board-popup-editor')", { label: 'the opened Card', timeout: 15000 }); await sleep(700);
    await ev("(() => { const e = document.querySelector('.board-popup-editor'); e.focus(); const s = getSelection(); s.selectAllChildren(e); s.collapseToEnd(); return true; })()"); await sleep(120); await app.key('ArrowLeft'); await sleep(100); await app.key('ArrowRight'); await sleep(250);
    await list('-'); await app.key('Enter'); await sleep(150); await app.typeKeys('--and she '); await sleep(400); await app.key('Escape'); await sleep(2600);
    const d7 = await ev("(() => { window.wrizoFlushNow(); return JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((e) => e.id === 'd7')?.boxes?.find((b) => b.id === 'c1')?.text ?? null; })()");
    ok('D7 in a Card the same', d7?.trimEnd() === 'Things\n-_ one\n-_ two\nafter\n\u2014and she', d7);
  });
} catch (e) { ok('the run ended', false, String(e?.stack || e).slice(0, 400)); }
console.log(`DASH-LIST-DEC26 VERIFY: ${fails || count !== EXPECTED ? 'FAIL' : 'PASS'} - ${count - fails} of ${count}, ${EXPECTED} expected`);
process.exitCode = fails || count !== EXPECTED ? 1 : 0;
