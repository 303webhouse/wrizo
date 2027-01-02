// EXPORT, THE EXPORT WINDOW'S TIP 3: Arbor, Flux and Nomad (Fable, Dec 23, start-builders §4; the Wrizors' export-01, -06 and -07 in each dress).
//   TH1  Arbor: Publish's row of buttons is the one Export; it opens the window; Export on This Page and Ctrl + Shift + E too; Escape gives back the caret
//   TH2  Flux: the same
//   TH3  Nomad: the same
//   TH4  Arbor wears the olive alcove by night and by day: ground, cards and ink, a dashed rule under the head, the name in italic serif; no number keys
//   TH5  Flux wears its head, "Export // Output" and three nodes on a wire, and a code bar on each card; its ground is the theme's own
//   TH6  Nomad: square corners, no card edges, the chosen picture in a circle, his Export glyph in the head, rows of 44, 1840 × 1110; the theme's own colours, by night and by day
//   TH7  a screenplay in each: Publish's one Export, and four cards
//   TH8  at 1366 × 768 in each: whole in the window, three columns apart, a card's name on one line
//   TH9  in each, at night: the ending stands against the name, as the file has it; Flux's and Nomad's dark page shows its edge
//        SUPERSEDED (EXPORT, Dec 26): their page's picture is white, as it goes out, and wears no edge
//   TH10 Arbor writes Page Settings and Section Settings as its picture does, and the Sources list's head wears the window's small capitals
//   TH0  every page opened and every control was reached
// Run: node scripts/harness/export-win-themes-dec23.mjs (from apps/desktop, after pnpm build:web)
import fs from 'node:fs';
import path from 'node:path';

Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
// SUPERSEDED (FIX, Dec 25: the menu review's piece E, one list - Nick's yes; Fable, 1:43 am: "Move, Copy, Trash and Export for this Page: under the Page's ⋯"): "This Page"'s buttons are lines of the
// Page's row menu in the list. Each old line is kept verbatim (//>) with its successor.
import { pageAct, pageActs } from './one-list/doors.mjs';

const J = (v) => JSON.stringify(v);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const NAMES = ['TH1', 'TH2', 'TH3', 'TH4', 'TH5', 'TH6', 'TH7', 'TH8', 'TH9', 'TH10', 'TH0'];
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : J(detail) });
const FRAMES = process.env.WS_FRAMES || (process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : '');
const WORDS = (k) => Array.from({ length: 18 }, (_, i) => `Line ${i + 1} of chapter ${k}: the tide had gone out further than anyone on the quay could remember.`).join('\n\n');
const THEMES = [['plateau', 'arbor', 'TH1'], ['flux', 'flux', 'TH2'], ['nomad', 'nomad', 'TH3']];

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const until = (cond, label, timeout = 20000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
  const unreached = []; const shut = [];
  const at = (sel) => ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return r.width ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()`);
  const press = async (sel, wait = 500) => { const p = await at(sel); if (!p) { unreached.push(sel); return false; } await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(wait); return true; };
  const stroke = async (name, code, vk) => { for (const t of ['keyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type: t, key: name, code, windowsVirtualKeyCode: vk }); await sleep(500); };
  const escape = () => stroke('Escape', 'Escape', 27);
  const frame = async (name) => { if (!FRAMES) return; const shot = await app.cdp('Page.captureScreenshot', { format: 'png' }); const data = shot.data ?? shot.result?.data; fs.mkdirSync(FRAMES, { recursive: true }); fs.writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from(data, 'base64')); };
  const isOpen = () => ev("!!document.querySelector('[data-export-window]')");
  const fresh = async () => {
    await ev('window.__was = 1; null');
    await app.reload();
    return until("!window.__was && document.readyState === 'complete' && typeof window.wrizoCreateJournalPage === 'function' && !!localStorage.getItem('wz.owner')", 'a new document, signed in', 45000);
  };
  let n = 0;
  // one theme, one tone ('dark' night, 'light' day): a Doc of two Sections, or a screenplay with a Title Page and one act
  const open = async ({ theme, tone = 'dark', width = 2560, height = 1250, script = false }) => {
    const tag = `${Date.now().toString(36)}-${++n}`;
    await app.emulateDpr(1, width, height);
    await ev("location.hash = '#/'; null"); await sleep(400);
    await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); localStorage.setItem('wrizo-theme-preview','1'); localStorage.setItem('wrizo-theme', ${J(theme)}); localStorage.setItem('wrizo-theme-prefs', JSON.stringify({ voice: 'serif', page: ${J(tone)}, fade: 'on' })); null`);
    await fresh();
    const ids = ['t', 'a', 'b'].map((k) => `th-${tag}-${k}`);
    await ev(`(() => { const W = window, ids = ${J(ids)}; const p = W.wrizoCreateProject('Tidebreak');
      if (${J(script)}) {
        const el = (id, t, text) => ({ id, t, text });
        const born = (id, text, k, extra) => W.wrizoCreateJournalPage({ id, text, source: 'page', origin: 'project', projectId: p.id, orderIndex: k, createdAt: '2026-04-01T00:00:0' + k + '.000Z', ...extra });
        born(ids[0], 'Ada Marsh\\n\\n>< Tidebreak\\n>< by\\n>< Ada Marsh', 0, {});
        W.wrizoPatchEntry(ids[0], { pageSettings: { template: 'title', name: 'Title Page', level: 0 } });
        born(ids[1], 'EXT. CORROW QUAY - DAWN', 1, { pageType: 'script' });
        const body = [el('a0', 'action', 'The tide is out further than anyone can remember.'), el('c1', 'character', 'odren'), el('d1', 'dialogue', 'Nine.')];
        W.wrizoPatchEntry(ids[1], { pageSettings: { name: 'Act One', level: 0 }, script: { v: 1, scenes: [{ id: 'h1', heading: el('h1', 'scene', 'ext. corrow quay - dawn'), body }] } });
      } else {
        [['Harbour', ${J(WORDS(1))}], ['Crossing', ${J(WORDS(2))}]].forEach(([name, text], k) => {
          W.wrizoCreateJournalPage({ id: ids[k + 1], text, projectId: p.id, origin: 'project', source: 'page', orderIndex: k, createdAt: '2026-04-01T00:00:0' + (k + 2) + '.000Z' });
          W.wrizoPatchEntry(ids[k + 1], { pageSettings: { name, level: 0 } });
        });
      }
      W.wrizoFlushNow(); return null; })()`);
    await ev(`localStorage.setItem('wrizo-mode-page-${ids[1]}', 'drafting'); history.replaceState(null, '', '/?reorg=1#/page/${ids[1]}'); null`);
    await fresh();
    const page = script ? '.script-sheet .script-el' : '.forward-only-editor';
    if (!(await until(`document.documentElement.getAttribute('data-theme') === ${J(theme)} && !!document.querySelector('.reorg-top .desk-mode-strip [data-mode-key="publish"]') && !!document.querySelector(${J(page)}) && !document.querySelector('.wz-splash')`, 'the page', 60000))) shut.push(`${theme}:${tone}:${width}${script ? ':script' : ''}`);
    await ev(`document.documentElement.setAttribute('data-room', ${J(tone)}); null`);
    await sleep(1200);
    return ids;
  };
  const unfoldModes = async () => { if (await ev("document.documentElement.hasAttribute('data-nomad-folds')")) { const p = await at('.reorg-top .desk-mode-strip .desk-mode-tab[aria-selected="true"]'); if (p) { await app.mouseMove(p.x, p.y); await sleep(600); } } };
  const unfoldRail = async () => { if (await ev("document.documentElement.hasAttribute('data-nomad-folds') && document.documentElement.getAttribute('data-nomad-here') !== 'open'")) await press('.nomad-here', 700); };
  const toPublish = async () => { await unfoldModes(); await press('.reorg-top .desk-mode-strip [data-mode-key="publish"]', 900); };
  const openSheet = async () => { if (!(await ev("!!document.querySelector('[data-reorg-pub]')"))) await toPublish(); await until("!!document.querySelector('[data-reorg-pub]')", 'the Publish sheet', 10000); };
  const pubFoot = () => ev("(() => { const m = document.querySelector('[data-reorg-pub]'); if (!m) return null; return { one: m.querySelector('[data-pub-window]')?.textContent.trim() ?? null, row: m.querySelectorAll('[data-pub-export]').length, copies: m.querySelectorAll('[data-pub-copy]').length }; })()");
  const openWindow = async () => { await openSheet(); await press('[data-pub-window]', 900); await until("!!document.querySelector('[data-export-window]')", 'the Export window', 10000); };
  const caretAt = () => ev("(() => { const e = document.querySelector('.forward-only-editor'), s = getSelection(); if (!e || !s.rangeCount || !e.contains(s.anchorNode)) return null; const r = document.createRange(); r.selectNodeContents(e); r.setEnd(s.anchorNode, s.anchorOffset); return r.toString().length; })()");
  const css = (sel, props, pseudo = null) => ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; const s = getComputedStyle(e, ${J(pseudo)}); return Object.fromEntries(${J(props)}.map((p) => [p, s.getPropertyValue(p)])); })()`);
  // the theme's own value for a variable, as the browser computes it
  const themed = (v) => ev(`(() => { const i = document.createElement('i'); i.style.background = 'var(${v})'; document.body.appendChild(i); const c = getComputedStyle(i).backgroundColor; i.remove(); return c; })()`);
  const hidden = (sel) => ev(`[...document.querySelectorAll(${J(sel)})].every((e) => !e.offsetParent)`);
  const box = () => ev("(() => { const w = document.querySelector('[data-export-window]'); if (!w) return null; const r = w.getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height)]; })()");

  // ---- TH1 to TH3, the ways in ----
  for (const [theme, name, key] of THEMES) {
    await open({ theme });
    await openSheet();
    const foot = await pubFoot();
    await frame(`export-${name}-publish-2560`);
    await press('[data-pub-window]', 900);
    const fromPub = await isOpen();
    await escape();
    await ev("document.querySelector('[data-pub-back]')?.click(); null");
    await sleep(600);
    await unfoldRail();
    await press('[data-category="reorg-docs"]', 900);
    //> await until("!!document.querySelector('[data-page-acts]')", 'the Pages pop-out', 8000);
    await until("!!document.querySelector('[data-onelist], [data-page-acts]')", 'the Pages pop-out', 8000);
    //> const acts = await ev("[...document.querySelectorAll('[data-page-acts] [data-page-act]')].map((b) => b.getAttribute('data-page-act'))");
    const acts = await pageActs(app);
    //> await press('[data-page-act="export"]', 900);
    await pageAct(app, 'export'); await sleep(900);
    const fromPages = await isOpen();
    await escape();
    await open({ theme });
    await ev("(() => { const e = document.querySelector('.forward-only-editor'); e.focus(); const t = document.createTreeWalker(e, NodeFilter.SHOW_TEXT).nextNode(); const r = document.createRange(); r.setStart(t, 10); r.collapse(true); const s = getSelection(); s.removeAllRanges(); s.addRange(r); return true; })()");
    await sleep(400);
    const c0 = await caretAt();
    await app.keyCombo('e', { shift: true }); await sleep(900);
    const keyed = await isOpen();
    await escape();
    const c1 = await caretAt();
    await app.cdp('Input.insertText', { text: 'Q' });
    await sleep(500);
    const typed = await ev("document.querySelector('.forward-only-editor')?.textContent.slice(9, 12) ?? null");
    ok(`${key} ${name}: Publish has one Export for the row; it, Export on This Page and Ctrl + Shift + E open the window, and her caret comes back`,
      // SUPERSEDED (Fable, Dec 25, the way out: the two Copies stand in the window), the old line verbatim:
      // !!foot && foot.row === 0 && foot.one === 'Export' && foot.copies === 2 && fromPub && acts.includes('export') && fromPages && c0 === 10 && keyed && c1 === 10 && typeof typed === 'string' && typed[1] === 'Q', { foot, fromPub, acts, fromPages, c0, keyed, c1, typed });
      !!foot && foot.row === 0 && foot.one === 'Export' && foot.copies === 0 && fromPub && acts.includes('export') && fromPages && c0 === 10 && keyed && c1 === 10 && typeof typed === 'string' && typed[1] === 'Q', { foot, fromPub, acts, fromPages, c0, keyed, c1, typed });
  }

  // ---- TH4, Arbor's alcove ----
  const arbor = {};
  for (const tone of ['dark', 'light']) {
    await open({ theme: 'plateau', tone });
    await openWindow();
    await sleep(500);
    await frame(`export-arbor-${tone === 'dark' ? 'night' : 'day'}-2560`);
    arbor[tone] = { win: await css('[data-export-window]', ['background-color', 'color']), card: await css('[data-export-way="pdf"].wz-export-card', ['background-color']), head: await css('.wz-export-head', ['border-bottom-style']),
      name: await css('.wz-export-head b', ['font-style']), keys: await hidden('.wz-export-num, .wz-export-keys') };
  }
  const olive = (a) => !!a.win && a.win['background-color'] === 'rgb(63, 70, 34)' && a.win.color === 'rgb(255, 248, 234)' && a.card?.['background-color'] === 'rgb(75, 83, 41)' && a.head?.['border-bottom-style'] === 'dashed' && a.name?.['font-style'] === 'italic' && a.keys;
  ok('TH4 Arbor: the olive alcove by night and by day, a dashed rule under the head, the name in italic, no number keys', olive(arbor.dark) && olive(arbor.light), arbor);

  // ---- TH5, Flux ----
  const flux = {};
  for (const tone of ['dark', 'light']) {
    await open({ theme: 'flux', tone });
    await openWindow();
    await sleep(500);
    await frame(`export-flux-${tone === 'dark' ? 'night' : 'day'}-2560`);
    flux[tone] = { head: await ev("document.querySelector('.wz-export-head')?.textContent.replace(/\\s+/g, ' ').trim()"), nodes: await ev("document.querySelectorAll('[data-export-node]').length"),
      codes: await ev("[...document.querySelectorAll('[data-export-code]')].map((e) => e.textContent.trim())"), keys: await hidden('.wz-export-num, .wz-export-keys'),
      ground: await css('[data-export-window]', ['background-color']), chrome: await themed('--chrome-surface') };
  }
  // SUPERSEDED (Dec 24, EXPORT: the E-Book is the sixth way out, so the code bars count six), the old lines verbatim:
  // const wired = (f) => !!f.head && f.head.includes('Export // Output') && f.head.includes('Way Out · Settings · File') && f.nodes === 3 && J(f.codes) === J(['[01] .docx', '[02] .pdf', '[03] .html', '[04] .md', '[05] .txt']) && f.keys && f.ground?.['background-color'] === f.chrome;
  // ok('TH5 Flux: "Export // Output", three nodes on a wire, a code bar on each card, its own ground, by night and by day', wired(flux.dark) && wired(flux.light), flux);
  const wired = (f) => !!f.head && f.head.includes('Export // Output') && f.head.includes('Way Out · Settings · File') && f.nodes === 3 && J(f.codes) === J(['[01] .docx', '[02] .pdf', '[03] .html', '[04] .epub', '[05] .md', '[06] .txt']) && f.keys && f.ground?.['background-color'] === f.chrome;
  ok('TH5 Flux: "Export // Output", three nodes on a wire, a code bar on each card, its own ground, by night and by day', wired(flux.dark) && wired(flux.light), flux);

  // ---- TH6, Nomad ----
  const nomad = {};
  for (const tone of ['dark', 'light']) {
    await open({ theme: 'nomad', tone });
    await openWindow();
    await sleep(500);
    await frame(`export-nomad-${tone === 'dark' ? 'night' : 'day'}-2560`);
    nomad[tone] = { size: await box(), corners: await ev("[...document.querySelectorAll('[data-export-window], [data-export-window] .wz-export-card, [data-export-window] .wz-export-btn, [data-export-go]')].map((e) => getComputedStyle(e).borderTopLeftRadius).filter((r) => r !== '0px')"),
      edges: await ev("[...document.querySelectorAll('.wz-export-card')].filter((c) => { const s = getComputedStyle(c); return parseFloat(s.borderTopWidth) > 0 && !/rgba\\([^)]*,\\s*0\\)$|transparent/.test(s.borderTopColor); }).length"),
      ring: await ev("(() => { const h = [...document.querySelectorAll('[data-export-halo]')].map((e) => { const s = getComputedStyle(e); return [e.closest('[data-export-way]').getAttribute('data-export-way'), s.borderTopLeftRadius, /rgba\\([^)]*,\\s*0\\)$|transparent/.test(s.borderTopColor) ? '' : s.borderTopColor]; }); return h; })()"),
      act: await themed('--nomad-act'), glyph: await ev("!!document.querySelector('.wz-export-head [data-export-glyph=\"optional-export\"]')"),
      rows: await ev("[...document.querySelectorAll('.wz-export-how .wz-export-parts li')].map((l) => Math.round(l.getBoundingClientRect().height))"), keys: await hidden('.wz-export-num, .wz-export-keys'),
      ground: await css('[data-export-window]', ['background-color']), chrome: await themed('--chrome-surface') };
  }
  // SUPERSEDED (Dec 24, EXPORT: six ways, six circles), the old line verbatim (its second line stands unchanged below):
  // const squared = (v) => !!v.size && J(v.size) === J([1840, 1110]) && v.corners.length === 0 && v.edges === 0 && v.ring.length === 5 && v.ring.filter((r) => r[2]).length === 1 && v.ring[0][0] === 'docx' && v.ring[0][1] === '50%' && v.ring[0][2] === v.act
  const squared = (v) => !!v.size && J(v.size) === J([1840, 1110]) && v.corners.length === 0 && v.edges === 0 && v.ring.length === 6 && v.ring.filter((r) => r[2]).length === 1 && v.ring[0][0] === 'docx' && v.ring[0][1] === '50%' && v.ring[0][2] === v.act
    // (Fable, Dec 31; Nick, 1:53 am: what lies behind a window is faded in every look. By night the window over that fade is a step lighter than the menus, styles/nomad-answers.css; its last words were `v.ground?.['background-color'] === v.chrome;`)
    && v.glyph && v.rows.length === 2 && v.rows.every((h) => h >= 43 && h <= 45) && v.keys && (v.ground?.['background-color'] === v.chrome || (v === nomad.dark && v.ground?.['background-color'] === 'rgb(42, 24, 25)'));
  ok('TH6 Nomad: square, no card edges, the chosen picture in a circle, his Export glyph, rows of 44, 1840 × 1110, its own colours by night and by day', squared(nomad.dark) && squared(nomad.light), nomad);

  // ---- TH7, a screenplay in each ----
  // SUPERSEDED (Fable, Dec 25, the way out: a screenplay's Publish opens the window and the box is gone), the old lines verbatim:
  // const scripts = {};
  // for (const [theme, name] of THEMES) {
  //   await open({ theme, script: true });
  //   if (!(await ev("!!document.querySelector('.sprint-modal')"))) await toPublish();
  //   await until("!!document.querySelector('.sprint-modal')", 'the script Publish sheet', 10000);
  //   const sheet = await ev("(() => { const m = document.querySelector('.sprint-modal'); if (!m) return null; return { one: m.querySelector('[data-script-export]')?.textContent.trim() ?? null, old: m.querySelectorAll('.publish-pdf-page, .publish-pdf-script, .publish-fountain, .publish-fdx').length }; })()");
  //   await press('[data-script-export]', 900);
  //   await until("!!document.querySelector('[data-export-window]')", 'the script window', 10000);
  //   await sleep(500);
  //   await frame(`export-${name}-script-2560`);
  //   scripts[name] = { sheet, ways: await ev("[...document.querySelectorAll('[data-export-way]')].map((c) => c.getAttribute('data-export-way'))") };
  //   await escape();
  // }
  // ok('TH7 a screenplay in each: one Export in Publish, and the four cards', Object.values(scripts).every((s) => s.sheet?.one === 'Export' && s.sheet.old === 0 && J(s.ways) === J(['pdf-page', 'pdf-script', 'fountain', 'fdx'])), scripts);
  const scripts = {};
  for (const [theme, name] of THEMES) {
    await open({ theme, script: true });
    if (!(await ev("!!document.querySelector('[data-export-window]')"))) await toPublish();
    await until("!!document.querySelector('[data-export-window]')", 'the script window from Publish', 10000);
    await sleep(500);
    await frame(`export-${name}-script-2560`);
    scripts[name] = await ev("(() => { const w = document.querySelector('[data-export-window]'); return { box: !!document.querySelector('.sprint-modal'), first: !!w?.querySelector('[data-export-first]'), ways: [...(w?.querySelectorAll('[data-export-way]') ?? [])].map((c) => c.getAttribute('data-export-way')), copies: w?.querySelectorAll('[data-export-copy]').length ?? 0 }; })()");
    await escape();
  }
  ok('TH7 a screenplay in each: Publish opens the window straight, its first line, the four cards and the two Copies', Object.values(scripts).every((s) => !s.box && s.first && J(s.ways) === J(['pdf-page', 'pdf-script', 'fountain', 'fdx']) && s.copies === 2), scripts);

  // ---- TH8, at 1366 × 768 ----
  const small = {};
  for (const [theme, name] of THEMES) {
    await open({ theme, width: 1366, height: 768 });
    await openWindow();
    await sleep(600);
    await frame(`export-${name}-1366`);
    small[name] = await ev(`(() => { const w = document.querySelector('[data-export-window]'); if (!w) return null; const wr = w.getBoundingClientRect();
      const inside = (s) => { const e = document.querySelector(s); if (!e) return false; const r = e.getBoundingClientRect(); return r.width > 0 && r.left >= -0.5 && r.top >= -0.5 && r.right <= innerWidth + 0.5 && r.bottom <= innerHeight + 0.5 && r.left >= wr.left - 0.5 && r.right <= wr.right + 0.5; };
      const miss = ['[data-export-window]', '[data-export-back]', '[data-export-close]', '[data-export-quick="docx"]', '[data-export-quick="txt"]', '[data-export-preview]', '[data-export-before]', '[data-export-name]', '[data-export-go]'].filter((s) => !inside(s));
      const cols = [...w.querySelectorAll('.wz-export-cols > section')].map((c) => { const r = c.getBoundingClientRect(); return { l: r.left, r: r.right, side: c.scrollWidth - c.clientWidth }; });
      const names = [...w.querySelectorAll('.wz-export-card .wz-export-name')].filter((e) => e.getBoundingClientRect().height > 1.6 * parseFloat(getComputedStyle(e).fontSize)).map((e) => e.textContent.trim());
      return { miss, cols, names }; })()`);
  }
  ok('TH8 at 1366 × 768 in each: whole in the window, three columns apart, none scrolling sideways, each card name on one line',
    Object.values(small).every((f) => !!f && f.miss.length === 0 && f.cols.length === 3 && f.cols[0].r <= f.cols[1].l + 0.5 && f.cols[1].r <= f.cols[2].l + 0.5 && f.cols.every((c) => c.side <= 1) && f.names.length === 0), small);

  // ---- TH9, the name and the page ----
  const fine = {};
  for (const [theme, name] of THEMES) {
    await open({ theme });
    await openWindow();
    await sleep(600);
    fine[name] = await ev(`(() => { const i = document.querySelector('[data-export-name]'), end = i?.parentElement.querySelector('i'), sheet = document.querySelector('.wz-export-sheet, .wz-export-word'); if (!i || !end || !sheet) return null;
      const g = document.createElement('canvas').getContext('2d'), s = getComputedStyle(i); g.font = [s.fontStyle, s.fontWeight, s.fontSize, s.fontFamily].join(' ');
      const wide = g.measureText(i.value || i.placeholder).width + (parseFloat(s.letterSpacing) || 0) * (i.value || i.placeholder).length;
      return { spare: Math.round(i.getBoundingClientRect().width - wide), gap: Math.round(end.getBoundingClientRect().left - i.getBoundingClientRect().right), case: getComputedStyle(end).textTransform, edge: getComputedStyle(sheet).outlineStyle }; })()`);
    if (fine[name]) fine[name].paper = await ev("(() => { const s = document.querySelector('.wz-export-sheet, .wz-export-word'), r = s && (s.querySelector('rect') || s); return r ? getComputedStyle(r)[r === s ? 'backgroundColor' : 'fill'] : ''; })()");
    await escape();
  }
  console.log('TH9 measured ' + J(fine));
  // SUPERSEDED (EXPORT, Dec 26; Fable, 3:11 pm, NOMAD's walk: the picture of her page goes out on white paper, by night too), the old line verbatim:
  // ok('TH9 the ending stands against the name, written as the file has it, and a dark page shows its edge', Object.values(fine).every((f) => f && Number.isFinite(f.spare) && Number.isFinite(f.gap) && f.spare <= 8 && f.gap <= 12 && f.case === 'none') && fine.flux.edge === 'solid' && fine.nomad.edge === 'solid', fine);
  ok('TH9 the ending stands against the name, written as the file has it, and Flux and Nomad show her page white as it goes out, with no edge', Object.values(fine).every((f) => f && Number.isFinite(f.spare) && Number.isFinite(f.gap) && f.spare <= 8 && f.gap <= 12 && f.case === 'none') && [fine.flux, fine.nomad].every((f) => f && f.edge === 'none' && f.paper === 'rgb(251, 251, 248)'), fine);

  // ---- TH10, Arbor's words as its picture writes them ----
  const cased = await (async () => {
    const ids = await open({ theme: 'plateau' });
    const note = `${ids[0]}-note`;
    await ev(`(() => { const W = window; W.wrizoCreateJournalPage({ id: ${J(note)}, text: 'Field notes\\nThe rain came late.', origin: 'loose', source: 'page', createdAt: '2026-04-01T00:00:09.000Z' });
      W.wrizoPatchEntry(${J(ids[2])}, { pageSettings: { margins: 'wide', lineSpacing: 1.6, pageNumbers: { on: false, placement: 'bottom-center' }, headers: { on: false, text: '' }, footers: { on: false, text: '' }, name: 'Crossing', level: 0 } });
      W.wrizoDocSettings?.addAsset(${J(ids[1])}, { entryId: ${J(note)} }); W.wrizoFlushNow(); return null; })()`);
    await openWindow();
    await sleep(600);
    const word = (sel) => ev(`document.querySelector(${J(sel)})?.innerText.trim() ?? null`);
    const face = (sel) => ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; const s = getComputedStyle(e); return [s.fontFamily, s.fontVariantCaps]; })()`);
    const fold = await word('[data-export-fold="page"] > span'), button = await word('[data-export-section]');
    await press('[data-export-choose]', 600);
    const head = await face('.wz-export .reorg-attach-head'), ways = await face('.wz-export h3');
    await frame('export-arbor-sources-2560');
    await press('[data-export-section]', 600);
    const panel = await word('.wz-export-section-panel > h3');
    await escape(); await escape();
    return { fold, button, panel, head, ways };
  })();
  //> ok('TH10 Arbor writes "Page Settings" and "Section Settings", and the Sources list wears the window\'s small capitals', cased.fold === 'Page Settings' && cased.button === 'Section Settings' && cased.panel === 'Section Settings' && !!cased.head && !!cased.ways && cased.head[1] === 'small-caps' && cased.head[0] === cased.ways[0], cased);
  // SUCCESSOR (FIX, Dec 31; Nick took Arbor's capitals away): the Sources list's head is in title case now, in the same face as the window's other heads.
  // SUCCESSOR (FIX, Jan 1: Arbor’s headings are in capitals (the two settings heads); the button under them keeps its Title Case). The old line:
  //> ok('TH10 [successor] Arbor writes "Page Settings" and "Section Settings", and the Sources list\'s head is lettered as the window\'s other heads are, with no small capitals', cased.fold === 'Page Settings' && cased.button === 'Section Settings' && cased.panel === 'Section Settings' && !!cased.head && !!cased.ways && cased.head[1] === 'normal' && cased.ways[1] === 'normal' && cased.head[0] === cased.ways[0], cased);
  ok('TH10 [successor] Arbor writes "Page Settings" and "Section Settings", and the Sources list\'s head is lettered as the window\'s other heads are, with no small capitals', cased.fold === 'PAGE SETTINGS' && cased.button === 'Section Settings' && cased.panel === 'SECTION SETTINGS' && !!cased.head && !!cased.ways && cased.head[1] === 'normal' && cased.ways[1] === 'normal' && cased.head[0] === cased.ways[0], cased);

  ok('TH0 every page opened and every control was reached', unreached.length === 0 && shut.length === 0, { unreached: unreached.slice(0, 10), shut });
}, { label: 'export-win-themes' });

let fails = 0;
for (const c of checks) { if (!c.pass) fails += 1; console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${c.detail.slice(0, 1600)}]`}`); }
const missing = NAMES.length - checks.length;
console.log(fails === 0 && !missing ? `\nEXPORT-WIN-THEMES VERIFY: PASS (${checks.length} checks)` : `\nEXPORT-WIN-THEMES VERIFY: FAIL - ${fails + missing}/${NAMES.length} failed`);
process.exit(fails === 0 && !missing ? 0 : 1);
