// THE SCREENPLAY'S ELEMENTS (TUTOR-B; Fable, Dec 22, 7:26 pm, script-menus-brief-dec22.md section 1; the Wrizors' picture menus-r2-01). A script's Front menu: Elements and Scenes; on Elements, the eight kinds of line
// with their keys, the one she is on lit. The real app, a real pointer and real keys.
//   E1  a script's Front tabs read Elements and Scenes (the words of INK's table), in every theme
//   E2  Elements holds one list of eight, each with its name and key (Ctrl 1 to Ctrl 8), one row chosen: the line she is on; Tags under it; no Page or Section Settings, no kinds, no presets, no "nothing to set" line
//   E3  a press is the key: the line takes the kind, the row lights, the keyboard stays on the page and the caret where it was, and one Ctrl+Z takes it back
//   E4  the lit row follows her: another line, Enter, Tab and Ctrl with a number
//   E5  in Free Write a press does what the key does there
//   E6  typing pays nothing: the list is not drawn again over 200 letters, and once over one Tab
//   E7  no press moves the page
//   E8  in a script with nothing in it yet, a press works
//   E9  on a Mac the keys read with the command sign
//   E11 Tags under the list are hers to add to and take from, on the script's own Page
//   E12 in Nomad the rows are 44 high and the words 15.5 at 2560, 13 at 1366 (Fable, Dec 22, 8:58 pm)
//   E10 the names and the keys read 4.5 to 1 or better, every theme by day and by night, at 2560 and at 1366
// RED on the tree without the build. Run (from apps/desktop; dist-web built; needs a box turn on the PC):  node scripts/harness/script-elements-dec22.mjs
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const J = (v) => JSON.stringify(v);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : J(detail) });
const ROWS = [['scene', 'Scene Heading'], ['action', 'Action'], ['character', 'Character'], ['paren', 'Parenthetical'], ['dialogue', 'Dialogue'], ['transition', 'Transition'], ['shot', 'Shot'], ['general', 'General']];
const LINES = [['scene', 'INT. HARBOUR OFFICE - NIGHT'], ['action', 'Mara counts the hulls twice.'], ['character', 'MARA'], ['dialogue', 'Nine in. I was told eight.'], ['action', 'Jory comes along the quay.']];
const docOf = (id, rows) => {
  const scenes = [];
  rows.forEach(([t, text], i) => { const el = { id: `${id}-${i}`, t, text }; if (t === 'scene' || !scenes.length) scenes.push({ id: el.id, heading: el, body: [] }); else scenes[scenes.length - 1].body.push(el); });
  return { v: 1, scenes };
};

// what a line of text reads at against what it sits on
const MEASURE = `window.__ratio = (el) => {
  if (!el) return 0;
  const parse = (s) => { let m = /rgba?\\(([^)]+)\\)/.exec(s); if (m) { const p = m[1].split(/[ ,\\/]+/).filter(Boolean).map(Number); return [p[0], p[1], p[2], p.length > 3 ? p[3] : 1]; }
    m = /color\\(srgb ([\\d.e-]+) ([\\d.e-]+) ([\\d.e-]+)(?: \\/ ([\\d.e-]+))?\\)/.exec(s); return m ? [m[1] * 255, m[2] * 255, m[3] * 255, m[4] === undefined ? 1 : Number(m[4])] : [0, 0, 0, 0]; };
  const over = (top, under) => [0, 1, 2].map((i) => top[i] * top[3] + under[i] * (1 - top[3])).concat(1);
  const stack = []; for (let e = el; e; e = e.parentElement) { const c = parse(getComputedStyle(e).backgroundColor); if (c[3] > 0) stack.push(c); if (c[3] >= 1) break; }
  let bg = [255, 255, 255, 1]; for (let i = stack.length - 1; i >= 0; i -= 1) bg = over(stack[i], bg);
  const fg = over(parse(getComputedStyle(el).color), bg);
  const lum = (c) => [0, 1, 2].map((i) => { const v = c[i] / 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
  const [a, b] = [lum(fg), lum(bg)].sort((x, y) => y - x);
  return Math.round(((a + 0.05) / (b + 0.05)) * 100) / 100;
}; null`;

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const until = (cond, label, timeout = 20000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
  const unreached = []; const shut = [];   // looks whose script page never opened: said, not skipped
  const mouse = async (x, y) => { await app.mouseMove(x, y); await app.mouseDown(x, y); await app.mouseUp(x, y); };
  const press = async (sel, wait = 350) => {
    const at = await ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return r.width ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()`);
    if (!at) { unreached.push(sel); return false; }
    await mouse(at.x, at.y); await sleep(wait); return true;
  };
  // her line: press at its end, so the caret stands after its last letter
  const onLine = async (i) => {
    const at = await ev(`(() => { const e = document.querySelector('.script-el[data-doc-index="${i}"]'); if (!e) return null; e.scrollIntoView({ block: 'center' }); const r = document.createRange(); r.selectNodeContents(e); const q = r.getClientRects(); const last = q[q.length - 1] || e.getBoundingClientRect(); return { x: Math.round(last.right + 2), y: Math.round(last.top + last.height / 2) }; })()`);
    if (!at) { unreached.push('line ' + i); return false; }
    await mouse(at.x, at.y); await sleep(350); return true;
  };
  const line = () => ev("(() => { const e = document.querySelector('.script-el-active'); if (!e) return null; const s = window.getSelection(); let off = null; if (s && s.rangeCount && e.contains(s.anchorNode)) { const r = document.createRange(); r.selectNodeContents(e); r.setEnd(s.anchorNode, s.anchorOffset); off = r.toString().length; } return { type: e.dataset.type, i: Number(e.dataset.docIndex), off, focused: document.activeElement === e, text: e.textContent }; })()");
  const lit = () => ev("[...document.querySelectorAll('[data-script-element][aria-selected=\"true\"]')].map((b) => b.dataset.scriptElement).join()");
  const draws = () => ev("Number(document.querySelector('[data-script-elements]')?.getAttribute('data-draws') || 0)");
  const ctrl = async (key, code, vk) => { for (const type of ['keyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key, code, windowsVirtualKeyCode: vk, modifiers: 2 }); await sleep(300); };
  const sheet = () => ev("(() => { const r = document.querySelector('.script-sheet')?.getBoundingClientRect(); return r ? [Math.round(r.left), Math.round(r.top), Math.round(r.width)] : null; })()");
  const tabs = () => ev("[...document.querySelectorAll('[role=\"tab\"][id^=\"wz-sliver-tab-\"]')].map((b) => (b.textContent || b.getAttribute('aria-label') || '').trim())");
  // NOMAD'S SCRIPT PAGE HAS NO EDGE HANDLES (NOMAD's script-page; Fable, Dec 22, 10:34 pm): its menus open from the points of light, as nomad-script-page opens them. Whichever door the page shows is the one pressed.
  const door = () => ev("(() => { const g = document.querySelector('.wz-sliver-grip'); const r = g && g.getBoundingClientRect(); return r && r.width > 0 && getComputedStyle(g).visibility !== 'hidden' ? '.wz-sliver-grip' : '.nomad-door[data-side=\"left\"]'; })()");
  const openMenu = async () => {
    if (await ev("document.querySelector('.wz-sliver')?.getAttribute('data-open') !== 'true'")) await press(await door(), 900);
    if (await ev("document.querySelector('#wz-sliver-tab-text')?.getAttribute('aria-selected') !== 'true'")) await press('#wz-sliver-tab-text', 500);
  };
  // A LOOK STARTS ON A DOCUMENT OF ITS OWN, AND IS SEEDED ONLY ONCE THAT DOCUMENT HAS SIGNED IN. goto() only sleeps, so a reload() after it could take goto's late load for its own and seed a document about to be replaced.
  // Every boot leaves a line (its address, the Pages storage held, whether it had signed in), printed with a page that did not open.
  await app.cdp('Page.addScriptToEvaluateOnNewDocument', { source: "try { const log = JSON.parse(sessionStorage.getItem('wz-boots') || '[]'); log.push([location.search + location.hash, JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').map((e) => e.id).join(' '), !!localStorage.getItem('wz.owner')]); sessionStorage.setItem('wz-boots', JSON.stringify(log.slice(-5))); } catch {}" });
  const fresh = async () => {
    await ev('window.__was = 1; null');
    await app.reload();
    return until("!window.__was && document.readyState === 'complete' && typeof window.wrizoCreateJournalPage === 'function' && !!localStorage.getItem('wz.owner')", 'a new document, signed in', 45000);
  };
  let n = 0;
  const open = async ({ theme = 'machina', room = null, page = 'dark', mode = 'drafting', rows = LINES, width = 2560, height = 1250 } = {}) => {
    const id = `se-${Date.now().toString(36)}-${++n}`;
    await app.emulateDpr(1, width, height);
    await ev("location.hash = '#/'; null"); await sleep(400);   // off the last Page first, so its flush does not write over the cleared storage
    await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); localStorage.setItem('wrizo-theme-prefs', ${J(J({ voice: 'serif', page, fade: 'on' }))}); localStorage.setItem('wrizo-theme', ${J(theme)}); ${theme === 'nomad' ? "localStorage.setItem('wrizo-nomad', '1');" : ''} localStorage.setItem('wrizo-mode-page-${id}', ${J(mode)}); null`);
    await fresh();
    // IN A PROJECT OF ITS OWN (Fable, Dec 23, 12:00 am): a loose Page of the Journal's kind can be taken to the Trash by the app's once-per-account Journal move while the look opens
    await ev(`(() => { const p = window.wrizoCreateProject('Elements'); window.wrizoCreateJournalPage({ id: ${J(id)}, text: ${J(rows.map((r) => r[1]).join('\n\n'))}, pageType: 'script', projectId: p.id, origin: 'project', source: 'page', createdAt: new Date().toISOString() }); window.wrizoPatchEntry(${J(id)}, { script: ${J(docOf(id, rows))} }); window.wrizoFlushNow(); return null; })()`);
    await ev(`history.replaceState(null, '', '/?reorg=1${theme === 'nomad' ? '&nomad=1' : ''}#/page/${id}'); null`);
    await fresh();
    if (!(await until("!!document.querySelector('.script-sheet .script-el') && !!document.querySelector('.wz-sliver-grip, .nomad-door') && !document.querySelector('.wz-splash')", 'the script page', 60000))) shut.push(`${theme} ${room ?? '-'} ${width}: ` + await ev("location.href.replace(location.origin, '') + ' | splash ' + !!document.querySelector('.wz-splash') + ' | grip ' + !!document.querySelector('.wz-sliver-grip') + ' | line ' + !!document.querySelector('.script-sheet .script-el') + ' | ' + (document.body?.innerText || '').replace(/\\s+/g, ' ').slice(0, 140) + ' | boots ' + sessionStorage.getItem('wz-boots')"));
    if (room) await ev(`document.documentElement.setAttribute('data-room', ${J(room)}); null`);
    await sleep(1500);
  };
  const LOOK = `(() => { const q = (s) => [...document.querySelectorAll('.wz-sliver ' + s)].filter((e) => e.getClientRects().length > 0);
    return { list: q('[role="listbox"]').length, label: q('[role="listbox"]').map((e) => e.getAttribute('aria-label')).join(), rows: q('[data-script-element]').map((b) => [b.dataset.scriptElement, b.firstElementChild?.textContent || '', b.lastElementChild?.textContent || '', b.getAttribute('role')]),
      tags: q('.reorg-v2-tags').length, setup: q('[data-text-fold="pagesetup"]').length + q('[data-text-fold="sectionsetup"]').length, kinds: q('[data-page-kind]').length, presets: q('.wz-sliver-templates').length, note: q('[data-script-layout-note]').length }; })()`;

  // ---- E1, E2 and E10: every theme, day and night, both widths ----
  const LOOKS = [['machina', 'light', 'light'], ['machina', 'dark', 'dark'], ['plateau', 'light', 'light'], ['plateau', 'dark', 'dark'], ['flux', null, 'light'], ['flux', null, 'dark'], ['nomad', 'light', 'light'], ['nomad', 'dark', 'dark']];
  const words = []; const lists = []; const low = []; const nomad = [];
  for (const [theme, room, page] of LOOKS) {
    for (const [width, height] of [[2560, 1250], [1366, 768]]) {
      const tag = `${theme} ${room ?? '-'} ${page} ${width}`;
      await open({ theme, room, page, width, height });
      await openMenu();
      const words1 = await tabs();
      // PARKED (TUTOR-B; the Names tab stands between them, Fable, Dec 22, 7:26 pm), the old line verbatim:
      //   if (J(words1) !== J(['Elements', 'Scenes'])) words.push(`${tag}: ${words1.join(',')}`);
      if (J(words1) !== J(['Elements', 'Names', 'Scenes'])) words.push(`${tag}: ${words1.join(',')}`);
      await onLine(1);
      const v = await ev(LOOK);
      const want = ROWS.map(([id, name], i) => [id, name, `Ctrl ${i + 1}`, 'option']);
      const foot = await ev("[...document.querySelectorAll('.wz-sliver [data-script-foot] [data-text-fold=\"tags\"]')].filter((e) => e.getClientRects().length).length");
      // PARKED (EXPORT, Dec 25: Fable, 4:19 am, a script's Tags is the menu's foot row under the eight (reorg/ScriptFoot.tsx); Nomad keeps the fold). The line as it stood, verbatim:
      // if (!(v.list === 1 && v.label === 'Elements' && J(v.rows) === J(want) && (await lit()) === 'action' && v.tags === 1 && v.setup === 0 && v.kinds === 0 && v.presets === 0 && v.note === 0)) lists.push(`${tag}: ${J({ ...v, rows: v.rows.length, lit: await lit() })}`);
      if (!(v.list === 1 && v.label === 'Elements' && J(v.rows) === J(want) && (await lit()) === 'action' && v.tags === (theme === 'nomad' ? 1 : 0) && foot === (theme === 'nomad' ? 0 : 1) && v.setup === 0 && v.kinds === 0 && v.presets === 0 && v.note === 0)) lists.push(`${tag}: ${J({ ...v, rows: v.rows.length, lit: await lit() })}`);
      if (theme === 'nomad') {
        const size = await ev("(() => { const r = document.querySelector('[data-script-element]'); if (!r) return null; return [Math.round(r.getBoundingClientRect().height), getComputedStyle(r.firstElementChild).fontSize]; })()");
        if (J(size) !== J([44, width === 2560 ? '15.5px' : '13px'])) nomad.push(`${tag}: ${J(size)}`);
      }
      await ev(MEASURE);
      const reads = await ev("(() => [...document.querySelectorAll('[data-script-element] > *')].map((e) => [e.textContent, window.__ratio(e)]))()");
      const bad = reads.filter(([, r]) => !(r >= 4.5));
      if (!reads.length || bad.length) low.push(`${tag}: ${reads.length ? bad.slice(0, 3).map(([w, r]) => `${w} ${r}`).join(', ') : 'no words'}`);
    }
  }
  // PARKED (TUTOR-B; the Names tab stands between them, Fable, Dec 22, 7:26 pm), the old line verbatim:
  //   ok('E1 a script\'s Front tabs read Elements and Scenes, in every theme by day and night, at 2560 and 1366', words.length === 0, words);
  ok('E1 a script\'s Front tabs read Elements, Names and Scenes, in every theme by day and night, at 2560 and 1366', words.length === 0, words);
  ok('E2 Elements is one list of eight, names and keys, the line she is on chosen, Tags under it, and nothing of Page Settings, kinds, presets or the old line', lists.length === 0, lists.slice(0, 4));
  ok('E10 the names and the keys read 4.5 to 1 or better, every theme by day and by night, at both widths', low.length === 0, low.slice(0, 6));
  ok('E12 in Nomad the rows are 44 high and the words 15.5 at 2560, 13 at 1366', nomad.length === 0, nomad);

  // ---- E3, E4, E7 ----
  await open();
  await openMenu();
  await onLine(1);
  const was = await line();
  const page0 = await sheet();
  const wrong = [];
  for (const [type] of ROWS.filter(([id]) => id !== 'action')) {
    await press(`[data-script-element="${type}"]`);
    const now = await line(); const l = await lit();
    await ctrl('z', 'KeyZ', 90);
    const back = await line();
    if (!(now && now.type === type && l === type && now.focused && now.off === was.off && now.i === was.i && back && back.type === 'action')) wrong.push({ type, now, lit: l, back: back?.type });
  }
  ok('E3 a press is the key: the line takes the kind, the row lights, the keyboard stays on the page with the caret where it was, and one Ctrl+Z takes it back (seven kinds)', was?.focused === true && wrong.length === 0, { was, wrong: wrong.slice(0, 2) });
  ok('E7 no press moved the page', J(await sheet()) === J(page0) && !!page0, { before: page0, after: await sheet() });
  await onLine(2);
  const onName = await lit();
  await app.key('Enter'); await sleep(400);
  const entered = { lit: await lit(), type: (await line())?.type };
  await app.key('Tab'); await sleep(400);
  const tabbed = { lit: await lit(), type: (await line())?.type };
  await ctrl('2', 'Digit2', 50);
  const keyed = { lit: await lit(), type: (await line())?.type };
  ok('E4 the lit row follows her: onto a Character line, through Enter, Tab and Ctrl 2', onName === 'character' && entered.lit === entered.type && entered.type !== 'character' && tabbed.lit === tabbed.type && tabbed.type !== entered.type && keyed.lit === 'action' && keyed.type === 'action', { onName, entered, tabbed, keyed });

  // ---- E6 ----
  await open();
  await openMenu();
  await onLine(4);
  await sleep(500);
  const d0 = await draws();
  const text = 'the ninth boat has no name on it and nobody on the quay will say whose it was when the tide went out again '.repeat(2).slice(0, 200);
  for (const ch of text) await app.cdp('Input.insertText', { text: ch });
  await sleep(900);
  const d1 = await draws();
  const typed = (await line())?.text?.length;
  await app.key('Tab'); await sleep(700);
  const d2 = await draws();
  ok('E6 typing pays nothing: 200 letters draw the list not once, and one Tab draws it once', d0 > 0 && typed >= 200 && d1 === d0 && d2 === d1 + 1, { d0, d1, d2, typed });

  // ---- E5 ----
  await open({ mode: 'journal' });
  await openMenu();
  const fw0 = await line();
  const pressed = await press('[data-script-element="transition"]');
  const fw1 = await line();
  ok('E5 in Free Write a press does what the key does there: her open line takes the kind', pressed && !!fw0 && fw1?.type === 'transition' && (await lit()) === 'transition', { fw0, fw1 });

  // ---- E11 ----
  await open();
  await openMenu();
  await press('.wz-sliver [data-text-fold="tags"]', 600);   // the fold is shut until she opens it, as the drawing has it
  await press('.wz-sliver [data-actions-area="tags"] input', 300);
  await app.cdp('Input.insertText', { text: 'harbour' }); await app.key('Enter'); await sleep(900);
  const shown = await ev("[...document.querySelectorAll('.wz-sliver [data-actions-area=\"tags\"] [data-tag]')].map((e) => e.dataset.tag)");
  const kept = await ev("(window.wrizoFlushNow(), JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((e) => e.pageType === 'script')?.tags ?? [])");
  ok('E11 a tag added under the list shows there and is kept on the script\'s Page', J(shown) === J(['harbour']) && J(kept) === J(['harbour']), { shown, kept });

  // ---- E8 ----
  await open({ rows: [['scene', '']] });
  await openMenu();
  await press('[data-script-element="action"]');
  ok('E8 in a script with nothing in it yet, a press works', (await line())?.type === 'action' && (await lit()) === 'action', await line());

  // ---- E9 ----
  const ua = await ev('navigator.userAgent');
  await app.cdp('Network.setUserAgentOverride', { userAgent: ua, platform: 'MacIntel' });
  await open();
  await openMenu();
  const mac = await ev("[...document.querySelectorAll('[data-script-element]')].map((b) => b.lastElementChild.textContent)");
  await app.cdp('Network.setUserAgentOverride', { userAgent: ua, platform: 'Win32' });
  ok('E9 on a Mac the keys read with the command sign', J(mac) === J([1, 2, 3, 4, 5, 6, 7, 8].map((k) => `⌘ ${k}`)), mac);

  ok('E0 every page opened and every control pressed was reached by a real pointer', unreached.length === 0 && shut.length === 0, { unreached: unreached.slice(0, 6), shut });
}, { label: 'script-elements' });

let fails = 0;
for (const c of checks) { if (!c.pass) fails += 1; console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${c.detail.slice(0, 2600)}]`}`); }
console.log(fails === 0 ? `\nSCRIPT-ELEMENTS VERIFY: PASS (${checks.length} checks)` : `\nSCRIPT-ELEMENTS VERIFY: FAIL - ${fails}/${checks.length} failed`);
process.exit(fails === 0 ? 0 : 1);
