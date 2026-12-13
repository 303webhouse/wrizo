// THE TYPE AUDIT (Nick, Dec 13, 2:58 am; Fable's order of 2:59 am, POLISH step 1) AND THE MENUS' FRAMES (3:01 am, steps 1 to 3).
// MEASURE, DO NOT EYEBALL: for every theme and every main screen this walks the app, and for every visible piece of text it records the size, weight,
// case (as written AND as styled), letter-spacing, face, line height, colour, and where it stands (its tag, its first classes, the chain of ancestors
// that name a role). It writes one JSON and one PNG per (theme, surface) into the frames output folder; a person or a script reads the JSON afterwards.
// A frame is a LOOK and this is a MEASUREMENT: it writes no verdict and changes nothing in the app (it only opens things, as a writer would).
//
//   gh workflow run frames.yml --ref ci/actions-harness -f ref=<sha> -f themes=plateau -f widths=1366 -f tones=light \
//      -f screens_file=apps/desktop/scripts/frames/type-audit-dec13.mjs -f screens=ta-plateau,ta-machina,ta-flux,ta-nomad
//   (the workflow's own `themes` input only allows plateau/flux/machina, so each screen here sets its OWN theme through window.wrizoTheme and reloads;
//    the run's theme is just the one the frames tool starts the Desk in.) Surfaces named in SURFACES below; TA_ONLY=a,b (env) runs a subset.
// Seeds go through the app's own seams (window.wrizo*), never raw collection storage (AGENTS.md "HOW TO SEED A FIXTURE").
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);
const argv = process.argv;
const OUT = path.resolve(argv.includes('--out') ? argv[argv.indexOf('--out') + 1] : 'frames-out');
const ONLY = process.env.TA_ONLY ? process.env.TA_ONLY.split(',') : null;
const click = async (app, sel, wait = 700) => { const ok = await app.evalJs(`(() => { const b = document.querySelector(${q(sel)}); if (!b) return false; b.click(); return true; })()`); await sleep(wait); return ok; };
const clickText = async (app, sel, word, wait = 700) => { const ok = await app.evalJs(`(() => { const b = [...document.querySelectorAll(${q(sel)})].find((x) => (x.textContent || '').toLowerCase().includes(${q(word)}) && x.getBoundingClientRect().width > 0); if (!b) return false; b.click(); return true; })()`); await sleep(wait); return ok; };
const WORDS = 'The morning light came in low across the table, and she began to write. Chapter one begins with a harbour.';

// ---- the measurement, run in the page ----
// Every element that OWNS a text node with a visible character, that is itself drawn (display, visibility, size), and is not inside the writing page's own
// body text (the .forward-only-editor's words are the writer's, not the chrome's; its own chrome is measured). `inside` says which region it stands in.
const MEASURE = `(() => {
  const out = [];
  const seen = new Set();
  const vis = (el, cs, r) => cs.display !== 'none' && cs.visibility !== 'hidden' && parseFloat(cs.opacity || '1') > 0.05 && r.width > 1 && r.height > 1 && r.right > 0 && r.bottom > 0 && r.left < innerWidth && r.top < innerHeight;
  const caseOf = (s) => { const t = s.replace(/[^A-Za-z]/g, ''); if (!t) return 'none'; if (t === t.toUpperCase() && t.length > 1) return 'UPPER'; if (t === t.toLowerCase()) return 'lower';
    const words = s.split(/\\s+/).filter((w) => /[A-Za-z]/.test(w)); if (words.length < 2) return /^[A-Z]/.test(s.trim()) ? 'Capitalised' : 'lower';
    const cap = words.filter((w) => /^[^A-Za-z]*[A-Z]/.test(w)).length; return cap === words.length ? 'Title Case' : (/^[^A-Za-z]*[A-Z]/.test(words[0]) && cap <= Math.ceil(words.length / 3) ? 'Sentence case' : 'Mixed'); };
  const styled = (txt, tt) => tt === 'uppercase' ? txt.toUpperCase() : tt === 'lowercase' ? txt.toLowerCase() : tt === 'capitalize' ? txt.replace(/\\b([a-z])/g, (m) => m.toUpperCase()) : txt;
  const region = (el) => {
    if (el.closest('.forward-only-editor')) return 'page-words';
    if (el.closest('.wz-splash')) return 'splash';
    for (const [sel, name] of [['.wz-cascade-panel', 'rail-popout'], ['[data-reorg-rail]', 'rail'], ['.wz-strip', 'rail'], ['.wz-sliver-panel', 'front-menu'], ['.wz-sliver', 'front-menu-grip'], ['.wz-tutor-panel', 'back-menu'], ['.wz-tutor-zone', 'back-menu'],
      ['.wz-tutor', 'back-menu-grip'], ['[role=dialog]', 'dialog'], ['[role=menu]', 'menu'], ['.wz-presets-window', 'presets-window'], ['.wz-arrival', 'arrival'], ['header', 'header'], ['.wz-board-room', 'board'], ['.wz-board', 'board'], ['main', 'main']]) { if (el.closest(sel)) return name; }
    return 'other';
  };
  const chain = (el) => { const parts = []; for (let e = el, n = 0; e && e !== document.body && n < 6; e = e.parentElement, n++) { const c = (e.getAttribute('class') || '').split(/\\s+/).filter(Boolean).slice(0, 2).join('.'); const role = e.getAttribute('role'); const id = e.getAttribute('data-category') || e.getAttribute('data-new') || e.getAttribute('data-back-box') || ''; parts.push(e.tagName.toLowerCase() + (c ? '.' + c : '') + (role ? '[' + role + ']' : '') + (id ? '(' + id + ')' : '')); } return parts.join(' < '); };
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const raw = (n.nodeValue || '').replace(/\\s+/g, ' ').trim();
    if (!raw || !/[A-Za-z0-9]/.test(raw)) continue;
    const el = n.parentElement; if (!el || ['SCRIPT', 'STYLE', 'NOSCRIPT'].includes(el.tagName)) continue;
    const cs = getComputedStyle(el); const r = el.getBoundingClientRect();
    if (!vis(el, cs, r)) continue;
    // a hidden ancestor (opacity 0, visibility) already folded into cs for visibility; an off-screen or clipped ancestor is tested by the rect
    let hid = false; for (let a = el.parentElement; a && a !== document.body; a = a.parentElement) { const s = getComputedStyle(a); if (s.display === 'none' || s.visibility === 'hidden' || parseFloat(s.opacity || '1') < 0.05 || a.getAttribute('aria-hidden') === 'true' && s.opacity === '0') { hid = true; break; } }
    if (hid) continue;
    const key = el; if (seen.has(key) && raw.length < 3) continue; seen.add(key);
    const reg = region(el); if (reg === 'page-words') continue;
    out.push({ text: raw.slice(0, 80), len: raw.length, tag: el.tagName.toLowerCase(), region: reg, chain: chain(el),
      size: cs.fontSize, weight: cs.fontWeight, style: cs.fontStyle, family: (cs.fontFamily || '').split(',')[0].replace(/["']/g, '').trim(), transform: cs.textTransform,
      caps: cs.fontVariantCaps, spacing: cs.letterSpacing, lh: cs.lineHeight, color: cs.color, written: caseOf(raw), drawn: caseOf(styled(raw, cs.textTransform)),
      x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) });
  }
  return { n: out.length, rows: out, attrs: { theme: document.documentElement.getAttribute('data-theme'), page: document.documentElement.getAttribute('data-page'), room: document.documentElement.getAttribute('data-room'), hash: location.hash, w: innerWidth, h: innerHeight } };
})()`;

// ---- the app set-up per theme ----
async function boot(app, theme, hash = '', query = '', width = 1366) {
  await app.emulateDpr(1, width, width === 1920 ? 1080 : 768);
  await app.evalJs("localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); null");
  try { await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoTheme", { label: 'the seams', timeout: 30000 }); } catch { /* the frame shows what is there */ }
  if (theme === 'nomad') await app.evalJs("localStorage.setItem('wrizo-nomad', '1'); localStorage.setItem('wrizo-theme', 'nomad'); null");   // the gate and the theme are read at load: the reload below wears them
  await app.evalJs(`(() => { if (${q(theme)} !== 'nomad') window.wrizoTheme.set(${q(theme)}); const W = window;
    if (!(JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]')).some((e) => e.id === 'ta-1')) {
      const drawer = W.wrizoCreateDrawer('Fiction'); const mill = W.wrizoCreateProject('The Mill'); W.wrizoSetProjectDrawer(mill.id, drawer.id);
      W.wrizoCreateJournalPage({ id: 'ta-1', text: 'Chapter One\\n${WORDS}', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'project', projectId: mill.id, orderIndex: 0 });
      W.wrizoCreateJournalPage({ id: 'ta-2', text: 'Chapter Two\\nThe rain had not stopped for three days.', createdAt: '2026-04-02T00:00:00.000Z', source: 'page', origin: 'project', projectId: mill.id, orderIndex: 1 });
      W.wrizoCreateJournalPage({ id: 'ta-l', text: 'A loose page on the shelf.', createdAt: '2026-04-03T00:00:00.000Z', source: 'page', origin: 'loose' });
      W.wrizoCreateJournalPage({ id: 'ta-c', text: 'A raw capture, kept for later.', createdAt: '2026-04-04T00:00:00.000Z', source: null, origin: null });
    }
    W.wrizoFlushNow(); return true; })()`);
  await sleep(500);
  const gate = theme === 'nomad' ? '&nomad=1' : '';
  await app.evalJs(`history.replaceState(null, '', '/?plans=1&notes=1${gate}${query}#${hash || '/'}'); null`);
  await app.reload();
  try { await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 20000 }); } catch { /* the frame shows what is there */ }
  await sleep(1400);
  await app.evalJs("document.documentElement.setAttribute('data-room', 'dark'); null");
}
const shut = async (app) => { await app.key('Escape'); await sleep(350); await app.mouseMove(700, 430); await sleep(250); };
const rail = (cat) => `[data-reorg-rail] [data-category="${cat}"], .wz-strip [data-category="${cat}"]`;
const door = async (app, cat, wait = 900) => { await app.evalJs(`document.querySelector(${q(`[data-reorg-rail] [data-category="${cat}"]`)})?.click(); null`); await sleep(wait); };
const hoverRail = async (app, cat) => {
  const p = await app.evalJs(`(() => { const b = document.querySelector(${q(`[data-reorg-rail] [data-category="${cat}"]`)}); if (!b) return null; const r = b.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()`);
  if (p) { await app.mouseMove(p.x, p.y); await sleep(700); }
  return !!p;
};
const tabsOf = (app, prefix) => app.evalJs(`[...document.querySelectorAll('[id^="${prefix}-tab-"]')].map((t) => t.id.replace('${prefix}-tab-', ''))`);

// ---- the surfaces: each returns when the screen is up ----
const SURFACES = {
  'door': async (app, th) => { await boot(app, th, '/'); },
  'page-draft': async (app, th) => { await boot(app, th, '/page/ta-1'); await app.evalJs("localStorage.setItem('wrizo-mode-page-ta-1', 'drafting'); null"); await app.reload(); await sleep(1800); },
  'page-blank': async (app, th) => { await boot(app, th, '/page/new'); },
  'rail-hover': async (app, th) => { await boot(app, th, '/page/ta-1'); await hoverRail(app, 'reorg-projects'); },
  'rail-projects': async (app, th) => { await boot(app, th, '/page/ta-1'); await door(app, 'reorg-projects'); },
  'rail-pages': async (app, th) => { await boot(app, th, '/page/ta-1'); await door(app, 'reorg-docs'); },
  'rail-journal': async (app, th) => { await boot(app, th, '/page/ta-1'); await door(app, 'journal'); },
  'rail-shelf': async (app, th) => { await boot(app, th, '/page/ta-1'); await door(app, 'reorg-unfiled'); },
  'rail-trash': async (app, th) => { await boot(app, th, '/page/ta-1'); await door(app, 'trash'); },
  'rail-themes': async (app, th) => { await boot(app, th, '/page/ta-1'); await door(app, 'theme'); },
  'rail-settings': async (app, th) => { await boot(app, th, '/page/ta-1'); await door(app, 'settings'); },
  'new-door': async (app, th) => { await boot(app, th, '/page/ta-1'); await door(app, 'reorg-projects'); await click(app, '[data-new=project]', 900); },
  'project-room': async (app, th) => { await boot(app, th, '/page/ta-1'); await door(app, 'reorg-projects'); await click(app, '.wz-cascade-panel [data-room-door]', 1400); },
  'journal-board': async (app, th) => { await boot(app, th, '/journal'); await sleep(1500); },
  'rail-plan': async (app, th) => { await boot(app, th, '/page/ta-1'); await door(app, 'plan'); await sleep(900); },
  // the other four stages of a Page (Free Write is stored as "journal"), Publish being the Export surface, and the Presets window reached from the Plan tab's "From a Preset"
  'stage-freewrite': async (app, th) => { await boot(app, th, '/page/ta-1'); await app.evalJs("localStorage.setItem('wrizo-mode-page-ta-1', 'journal'); null"); await app.reload(); await sleep(1800); },
  'stage-revise': async (app, th) => { await boot(app, th, '/page/ta-1'); await app.evalJs("localStorage.setItem('wrizo-mode-page-ta-1', 'revise'); null"); await app.reload(); await sleep(1800); },
  'stage-workshop': async (app, th) => { await boot(app, th, '/page/ta-1'); await clickText(app, '.desk-mode-tab', 'workshop', 1500); },
  'stage-publish': async (app, th) => { await boot(app, th, '/page/ta-1'); await clickText(app, '.desk-mode-tab', 'publish', 1500); },
  'presets-window': async (app, th) => { await boot(app, th, '/page/ta-1'); await click(app, '.wz-tutor-grip', 1100); await click(app, '#wz-tutor-tab-plan', 900); await clickText(app, '.wz-plan-empty-btn, .wz-back-plan button', 'preset', 1400); },
  'search': async (app, th) => { await boot(app, th, '/page/ta-1'); await click(app, '.wz-tutor-grip', 1000); await click(app, '[data-search-field], .wz-search-field input, .wz-search-field', 1200); },
  'export': async (app, th) => { await boot(app, th, '/page/ta-1'); await click(app, '[data-category="reorg-docs"]', 700); await shut(app); await click(app, '.wz-sliver-grip', 1000); await click(app, '#wz-sliver-tab-parts', 900); },
};
// the Front menu (.wz-sliver) on each of its tabs, and the Back menu (.wz-tutor) on each of its tabs, are surfaces of their own, found by reading the tab ids
const onPage = async (app, th) => { await boot(app, th, '/page/ta-1'); await app.evalJs("localStorage.setItem('wrizo-mode-page-ta-1', 'drafting'); null"); await app.reload(); await sleep(1800); };
const onBoard = async (app, th) => { await boot(app, th, '/journal'); await sleep(1800); };
const MENUS = {
  front: async (app, th) => { await onPage(app, th); await click(app, '.wz-sliver-grip', 1100); return tabsOf(app, 'wz-sliver'); },
  back: async (app, th) => { await onPage(app, th); await click(app, '.wz-tutor-grip', 1100); return tabsOf(app, 'wz-tutor'); },
  'front-board': async (app, th) => { await onBoard(app, th); await click(app, '.wz-sliver-grip', 1100); return tabsOf(app, 'wz-sliver'); },
  'back-board': async (app, th) => { await onBoard(app, th); await click(app, '.wz-tutor-grip', 1100); return tabsOf(app, 'wz-tutor'); },
};

// ---- ARBOR'S FIVE STRONGEST "BIGGER OR BOLDER THAN ITS PLACE" CANDIDATES (order step 4): each boxed on its own frame so he can say "that one" ----
// The box is an overlay (a fixed, pointer-less outline) drawn after the screen is up; the frames tool takes the picture. Nothing in the app changes.
const boxAll = (app, finder) => app.evalJs(`(() => { const found = (${finder})(); document.querySelectorAll('[data-ta-box]').forEach((b) => b.remove());
  for (const el of found) { const r = el.getBoundingClientRect(); const b = document.createElement('div'); b.setAttribute('data-ta-box', '');
    b.style.cssText = 'position:fixed;left:' + (r.left - 5) + 'px;top:' + (r.top - 4) + 'px;width:' + (r.width + 10) + 'px;height:' + (r.height + 8) + 'px;border:3px solid #ff2d55;border-radius:4px;pointer-events:none;z-index:2147483647;box-sizing:border-box';
    document.body.appendChild(b); } return found.length; })()`);
const byText = (rootSel, texts, minPx) => `() => { const root = document.querySelector(${q(rootSel)}) || document.body; const want = ${q(texts)}; const out = [];
  for (const el of root.querySelectorAll('*')) { if (el.children.length) continue; const t = (el.textContent || '').trim(); if (want.includes(t) && parseFloat(getComputedStyle(el).fontSize) >= ${minPx}) out.push(el); } return out; }`;
const TOP5 = {
  'top5-1-boards-project-name': async (app) => { await SURFACES['rail-plan'](app, 'plateau'); await boxAll(app, byText('.wz-cascade-panel', ['Fiction'], 15)); },
  'top5-2-page-count': async (app) => { await SURFACES['page-draft'](app, 'plateau'); await boxAll(app, `() => [...document.querySelectorAll('.wz-pagecount')].filter((e) => e.getBoundingClientRect().width > 0)`); },
  'top5-3-theme-tile-names': async (app) => { await SURFACES['rail-themes'](app, 'plateau'); await boxAll(app, byText('.wz-cascade-panel', ['Arbor', 'Machina', 'Flux'], 15)); },
  'top5-4-door-names': async (app) => { await SURFACES['rail-pages'](app, 'plateau'); await boxAll(app, `() => [...document.querySelectorAll('.wz-door-word')].filter((e) => e.getBoundingClientRect().width > 0)`); },
  'top5-5-drawer-tabs': async (app) => { await MENUS.front(app, 'plateau'); await boxAll(app, `() => [...document.querySelectorAll('[id^="wz-sliver-tab-"]')]`); },
};

async function snap(app, theme, name, meta) {
  let m = null;
  try { m = await app.evalJs(MEASURE); } catch (e) { m = { error: String(e && e.message || e).slice(0, 200) }; }
  try { writeFileSync(path.join(OUT, `ta-${theme}-${name}.png`), Buffer.from(await app.screenshot(), 'base64')); } catch { /* the json still stands */ }
  writeFileSync(path.join(OUT, `ta-${theme}-${name}.json`), JSON.stringify({ theme, surface: name, ...(meta || {}), ...m }));
  console.log(`TA ${theme} ${name} rows=${m && m.n != null ? m.n : 'ERR ' + (m && m.error)}`);
}

async function walk(app, theme) {
  mkdirSync(OUT, { recursive: true });
  for (const [name, fn] of Object.entries(SURFACES)) {
    if (ONLY && !ONLY.includes(name)) continue;
    try { await fn(app, theme); await snap(app, theme, name); } catch (e) { console.log(`TA ${theme} ${name} FAILED ${String(e && e.message || e).slice(0, 160)}`); }
  }
  for (const [side, fn] of Object.entries(MENUS)) {
    if (ONLY && !ONLY.includes(side)) continue;
    let tabs = [];
    try { tabs = (await fn(app, theme)) || []; await snap(app, theme, `${side}-menu`, { tabs }); } catch (e) { console.log(`TA ${theme} ${side} FAILED ${String(e && e.message || e).slice(0, 160)}`); continue; }
    const prefix = side.startsWith('front') ? 'wz-sliver' : 'wz-tutor';
    for (const t of tabs) {
      try { await click(app, `#${prefix}-tab-${t}`, 900); await app.evalJs("[...document.querySelectorAll('.wz-sliver-panel [aria-expanded=\"false\"], .wz-tutor-panel [aria-expanded=\"false\"]')].filter((b) => !b.classList.contains('wz-bullet-toggle') && !b.getAttribute('aria-haspopup')).forEach((b) => b.click()); null"); await sleep(700);
        await snap(app, theme, `${side}-menu-${t}`, { tab: t }); } catch (e) { console.log(`TA ${theme} ${side}-${t} FAILED ${String(e && e.message || e).slice(0, 160)}`); }
    }
  }
}

export { boot, click, sleep, tabsOf, door, shut };
export default {
  ...TOP5,
  'ta-plateau': (app) => walk(app, 'plateau'),
  'ta-machina': (app) => walk(app, 'machina'),
  'ta-flux': (app) => walk(app, 'flux'),
  'ta-nomad': (app) => walk(app, 'nomad'),
};
