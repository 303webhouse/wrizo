// EXPORT: every word in the Export window can be read, in all four themes, night and day (Fable, Dec 23, 9:16 pm, the rule given to the Board's tools: 4.5 to 1
// for words, both rooms, all four themes, and a check that measures it). The window in each of its states: at rest, "It Makes", the "?" card, a Section's own
// settings, Markdown chosen, Before You Export saying something, stopped with nothing ticked, and a screenplay's window.
//   RD1  Machina    RD2  Arbor    RD3  Flux    RD4  Nomad      every word 4.5 to 1 on what lies behind it (3 to 1 from 24 px, or 18.67 px bold)
//   RD0  every page opened, every control was reached, every state showed words, and the measure sees a word painted in its own ground
// Run: node scripts/harness/export-win-readable-dec23.mjs (from apps/desktop, after pnpm build:web)
import fs from 'node:fs';
import path from 'node:path';

Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const J = (v) => JSON.stringify(v);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const NAMES = ['RD1', 'RD2', 'RD3', 'RD4', 'RD0'];
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : J(detail) });
const FRAMES = process.env.WS_FRAMES || (process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : '');
const WORDS = (k) => Array.from({ length: 18 }, (_, i) => `Line ${i + 1} of chapter ${k}: the tide had gone out further than anyone on the quay could remember.`).join('\n\n');
const PS = { margins: 'normal', lineSpacing: 1.6, pageNumbers: { on: false, placement: 'bottom-center' }, headers: { on: false, text: '' }, footers: { on: false, text: '' } };
const THEMES = [['machina', 'machina', 'RD1'], ['plateau', 'arbor', 'RD2'], ['flux', 'flux', 'RD3'], ['nomad', 'nomad', 'RD4']];

/** Runs in the page: every word the window shows, against what lies behind it (the elements' own fills, composited; a dimmed element's words are dimmed too). */
function readWords() {
  const roots = [...document.querySelectorAll('[data-export-window]')];
  const extra = document.querySelector('[data-export-makes]');
  if (extra && !extra.closest('[data-export-window]')) roots.push(extra);
  if (!roots.length) return null;
  const parse = (c) => {
    let m = /^rgba?\(([^)]*)\)/.exec(c);
    if (m) { const p = m[1].split(/[\s,/]+/).filter(Boolean).map(Number); return { r: p[0] / 255, g: p[1] / 255, b: p[2] / 255, a: p.length > 3 ? p[3] : 1 }; }
    m = /^color\(srgb ([^)]*)\)/.exec(c);
    if (m) { const p = m[1].split(/[\s/]+/).filter(Boolean).map(Number); return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 }; }
    return null;
  };
  const over = (top, under) => ({ r: top.r * top.a + under.r * (1 - top.a), g: top.g * top.a + under.g * (1 - top.a), b: top.b * top.a + under.b * (1 - top.a), a: 1 });
  const lum = (c) => { const f = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4); return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); };
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  const hex = (c) => `#${[c.r, c.g, c.b].map((v) => Math.round(v * 255).toString(16).padStart(2, '0')).join('')}`;
  const ground = (el) => {
    const layers = [];
    for (let e = el; e; e = e.parentElement) { const c = parse(getComputedStyle(e).backgroundColor); if (c && c.a > 0) { layers.push(c); if (c.a >= 1) break; } }
    let bg = { r: 1, g: 1, b: 1, a: 1 };
    for (let i = layers.length - 1; i >= 0; i -= 1) bg = over(layers[i], bg);
    return bg;
  };
  const dim = (el) => { let a = 1; for (let e = el; e; e = e.parentElement) a *= parseFloat(getComputedStyle(e).opacity); return a; };
  const words = [];
  for (const root of roots) {
    for (const el of [root, ...root.querySelectorAll('*')]) {
      if (el.closest('svg') || el.closest('[disabled], [aria-disabled="true"]')) continue;
      const s = getComputedStyle(el);
      const own = el.matches('input:not([type="checkbox"]):not([type="range"]), textarea') ? (el.value || el.placeholder || '') : [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join('');
      const text = own.replace(/\s+/g, ' ').trim();
      const r = el.getBoundingClientRect();
      if (!text || r.width <= 1 || r.height <= 1 || s.visibility !== 'visible') continue;
      const alpha = dim(el);
      if (alpha < 0.05) continue;
      const fg = parse(s.color);
      if (!fg) { words.push({ text: text.slice(0, 40), unread: s.color }); continue; }
      const bg = ground(el);
      const seen = over({ ...fg, a: fg.a * alpha }, bg);
      const size = parseFloat(s.fontSize);
      const large = size >= 24 || (size >= 18.66 && parseInt(s.fontWeight, 10) >= 700);
      words.push({ text: text.slice(0, 40), cls: String(el.getAttribute('class') || el.tagName.toLowerCase()).split(' ')[0], size: Math.round(size * 10) / 10, ratio: Math.round(ratio(seen, bg) * 100) / 100, need: large ? 3 : 4.5, fg: hex(seen), bg: hex(bg) });
    }
  }
  return words;
}

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const until = (cond, label, timeout = 20000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
  const unreached = []; const shut = []; const empty = [];
  const at = (sel) => ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return r.width ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()`);
  const press = async (sel, wait = 500) => { const p = await at(sel); if (!p) { unreached.push(sel); return false; } await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(wait); return true; };
  const hover = async (sel, wait = 800) => { const p = await at(sel); if (!p) { unreached.push(sel); return false; } await app.mouseMove(p.x, p.y); await sleep(wait); return true; };
  const stroke = async (name, code, vk) => { for (const t of ['keyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type: t, key: name, code, windowsVirtualKeyCode: vk }); await sleep(500); };
  const frame = async (name) => { if (!FRAMES) return; const shot = await app.cdp('Page.captureScreenshot', { format: 'png' }); const data = shot.data ?? shot.result?.data; fs.mkdirSync(FRAMES, { recursive: true }); fs.writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from(data, 'base64')); };
  const fresh = async () => {
    await ev('window.__was = 1; null');
    await app.reload();
    return until("!window.__was && document.readyState === 'complete' && typeof window.wrizoCreateJournalPage === 'function' && !!localStorage.getItem('wz.owner')", 'a new document, signed in', 45000);
  };
  let n = 0;
  // one theme, one tone: a Doc of three Sections (a Plan row with no Section, margins of its own on the second, no words in the third, a Source to attach), or a screenplay
  const open = async ({ theme, tone, script = false }) => {
    const tag = `${Date.now().toString(36)}-${++n}`;
    await app.emulateDpr(1, 2560, 1250);
    await ev("location.hash = '#/'; null"); await sleep(400);
    await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); localStorage.setItem('wrizo-theme-preview','1'); localStorage.setItem('wrizo-theme', ${J(theme)}); localStorage.setItem('wrizo-theme-prefs', JSON.stringify({ voice: 'serif', page: ${J(tone)}, fade: 'on' })); null`);
    await fresh();
    const ids = [1, 2, 3].map((k) => `rd-${tag}-${k}`);
    const board = `rd-${tag}-plan`, note = `rd-${tag}-note`;
    const card = (id, text, seq) => ({ id, kind: 'text', x: 0.05, y: 0.05 + seq * 0.2, w: 0.3, h: 0.1, z: seq + 1, text, seq });
    await ev(`(() => { const W = window, ids = ${J(ids)}; const p = W.wrizoCreateProject('Tidebreak');
      if (${J(script)}) {
        const el = (id, t, text) => ({ id, t, text });
        W.wrizoCreateJournalPage({ id: ids[0], text: 'EXT. CORROW QUAY - DAWN', projectId: p.id, origin: 'project', source: 'page', pageType: 'script', orderIndex: 0, createdAt: '2026-04-01T00:00:00.000Z' });
        W.wrizoPatchEntry(ids[0], { pageSettings: { name: 'Act One', level: 0 }, script: { v: 1, scenes: [{ id: 'h1', heading: el('h1', 'scene', 'ext. corrow quay - dawn'), body: [el('a0', 'action', 'The tide is out further than anyone can remember.'), el('c1', 'character', 'odren'), el('d1', 'dialogue', 'Nine.')] }] } });
      } else {
        W.wrizoCreateJournalPage({ id: ${J(board)}, text: 'Plan board', pageType: 'board', origin: 'loose', source: 'page', boxes: ${J([card('c1', 'Alpha', 0), card('c2', 'Beta', 1)])}, createdAt: '2026-04-01T00:00:00.000Z' });
        W.wrizoCreateJournalPage({ id: ${J(note)}, text: 'Field notes\\nThe rain came late.', origin: 'loose', source: 'page', createdAt: '2026-04-01T00:00:01.000Z' });
        ${ids.map((id, k) => `W.wrizoCreateJournalPage({ id: ${J(id)}, text: ${J(k === 2 ? '' : WORDS(k + 1))}, projectId: p.id, origin: 'project', source: 'page', orderIndex: ${k}, createdAt: '2026-04-01T00:00:0${k + 2}.000Z' });`).join('\n')}
        ${['Harbour', 'Crossing', 'Landfall'].map((name, k) => `W.wrizoPatchEntry(${J(ids[k])}, { pageSettings: ${J({ ...(k === 1 ? { ...PS, margins: 'wide' } : PS), name, level: 0 })}${k === 0 ? `, planBoardId: ${J(board)}` : ''} });`).join('\n')}
        W.wrizoPatchEntry(${J(board)}, { pageLinks: ${J([{ id: 'l1', aEntryId: board, aBoxId: 'c1', bEntryId: ids[0], createdAt: '2026-04-01T00:00:00.000Z', updatedAt: '2026-04-01T00:00:00.000Z' }])} });
        W.wrizoDocSettings?.addAsset(ids[0], { entryId: ${J(note)} });
      }
      W.wrizoFlushNow(); return null; })()`);
    await ev(`localStorage.setItem('wrizo-mode-page-${ids[0]}', 'drafting'); history.replaceState(null, '', '/?reorg=1#/page/${ids[0]}'); null`);
    await fresh();
    const page = script ? '.script-sheet .script-el' : '.forward-only-editor';
    if (!(await until(`document.documentElement.getAttribute('data-theme') === ${J(theme)} && !!document.querySelector('.reorg-top .desk-mode-strip [data-mode-key="publish"]') && !!document.querySelector(${J(page)}) && !document.querySelector('.wz-splash')`, 'the page', 60000))) shut.push(`${theme}:${tone}${script ? ':script' : ''}`);
    await ev(`document.documentElement.setAttribute('data-room', ${J(tone)}); null`);
    await sleep(1200);
    await app.keyCombo('e', { shift: true });
    await sleep(900);
    if (!(await until("!!document.querySelector('[data-export-window]')", 'the Export window', 10000))) shut.push(`${theme}:${tone}:window`);
    await sleep(600);
    return ids;
  };

  let live = null;
  for (const [theme, name, key] of THEMES) {
    const low = []; const counts = {};
    for (const tone of ['dark', 'light']) {
      const room = tone === 'dark' ? 'night' : 'day';
      const read = async (state, shot = false) => {
        const words = await ev(`(${readWords})()`);
        counts[`${room}:${state}`] = words ? words.length : 0;
        if (!words || words.length < 8) empty.push(`${name}:${room}:${state}`);
        if (shot && theme !== 'machina') await frame(`readable-${name}-${room}-${state}`);
        for (const w of words ?? []) if (w.unread || w.ratio < w.need) low.push({ at: `${room}:${state}`, ...w });
      };
      let ids = await open({ theme, tone });
      await read('rest');
      // liveness: a word painted in its own ground must be found
      if (!live) {
        const found = await ev(`(() => { const e = document.querySelector('.wz-export-title') || document.querySelector('[data-export-window] b'); if (!e) return null; let bg = null; for (let x = e; x && !bg; x = x.parentElement) { const c = getComputedStyle(x).backgroundColor; if (!/rgba\\([^)]*,\\s*0\\)$|^transparent$/.test(c)) bg = c; } const was = e.style.color; e.style.color = bg; const hit = (${readWords})().find((w) => w.ratio < 1.2); e.style.color = was; return hit ?? null; })()`);
        live = found;
      }
      await hover('[data-export-way="pdf"] .wz-export-pick');
      await read('makes', true);
      await press('[data-export-way="pdf"] .wz-export-pick', 1800);
//>   await press('[data-export-ask]', 700);
//>   await read('about', true);
//>   await press('[data-export-panel-back]', 500);
      // SUPERSEDED (Fable, Dec 25): the PDF's card is gone; its fonts, opened, are read in its place
      await press('[data-format-face]', 900);
      await read('fonts', true);
      await press('[data-format-face]', 400);
      await press('[data-export-way="md"] .wz-export-pick', 900);
      await read('md');
      await press('[data-export-way="docx"] .wz-export-pick', 700);
      await press(`[data-export-section="${ids[1]}"]`, 700);
      await read('section', true);
      await press('[data-export-panel-back]', 500);
      await press('[data-export-choose]', 600);
      await press('[data-export-window] [data-attach] input', 900);
      await read('before', true);
      ids = await open({ theme, tone });
      for (const id of ids) await press(`[data-export-part="${id}"] input`, 400);
      await read('stopped', true);
      await open({ theme, tone, script: true });
      await read('script');
      await stroke('Escape', 'Escape', 27);
    }
    const worst = [...low].sort((a, b) => (a.ratio ?? 0) - (b.ratio ?? 0));
    const kinds = [...new Map(worst.map((w) => [`${w.at.split(':')[0]}|${w.cls}|${w.fg}|${w.bg}`, w])).values()];
    console.log(`${key} ${name}: ${Object.values(counts).reduce((a, b) => a + b, 0)} words read, ${low.length} below, ${kinds.length} kinds ${J(kinds.map((w) => [w.at, w.cls, w.text, w.ratio, w.fg, w.bg, w.size]))}`);
    ok(`${key} ${name}: every word in the window can be read, night and day`, low.length === 0, kinds.slice(0, 12));
  }

  ok('RD0 every page opened, every control was reached, every state showed words, and the measure sees a word painted in its own ground',
    unreached.length === 0 && shut.length === 0 && empty.length === 0 && !!live, { unreached: unreached.slice(0, 10), shut, empty: empty.slice(0, 10), live });
}, { label: 'export-win-readable' });

let fails = 0;
for (const c of checks) { if (!c.pass) fails += 1; console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${c.detail.slice(0, 2000)}]`}`); }
const missing = NAMES.length - checks.length;
console.log(fails === 0 && !missing ? `\nEXPORT-WIN-READABLE VERIFY: PASS (${checks.length} checks)` : `\nEXPORT-WIN-READABLE VERIFY: FAIL - ${fails + missing}/${NAMES.length} failed`);
process.exit(fails === 0 && !missing ? 0 : 1);
