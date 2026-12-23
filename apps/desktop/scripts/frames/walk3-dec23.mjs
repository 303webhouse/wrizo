// THE WALK OF MACHINA, ARBOR AND FLUX (VISUAL-B, Dec 23; Fable's 11:00 am, "as NOMAD walked Nomad", less the Back menu, which is Fable's since 12:15 pm). Frames only: it judges nothing and writes
// nothing of the app's. Each screen starts on the driver's fresh Desk, seeds through the app's own seams, goes where its name says, and then measures what a picture can hide (contrast, outlines on fills,
// cut and covered things, lower-case words, icons with no pop-up) into <out>/audit/<screen>__<theme>-<tone>__<width>.json. The tone is the room as well: dark = night, light = day.
//   gh workflow run frames.yml --ref ci/actions-harness -f ref=<branch> -f themes=machina -f widths=2560 -f tones=dark,light -f screens_file=apps/desktop/scripts/frames/walk3-dec23.mjs -f screens=<names>
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { META, PERSON, HOUSE } from './people.mjs';

Object.assign(process.env, { WS_REORG: '1', WS_FLOURISH: '1' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = JSON.stringify;
const AT = '2026-12-02T00:00:00.000Z';
const WORDS = 'The tide went out farther than anyone in Corrow had seen it go.\n\nBehind her someone was ringing the harbour bell, and the guild, which met on Tuesdays and lied about it, came down to look.';
const card = (id, i, text, x = {}) => ({ id, kind: 'text', x: 0.05 + (i % 4) * 0.23, y: 0.1 + Math.floor(i / 4) * 0.22, w: 0.2, h: 0.12, z: i + 1, text, updatedAt: AT, ...x });
const BOXES = [
  card('wa', 0, 'Hesper Oake', { cardKind: 'person', laneId: 'l1', seq: 1 }),
  card('wb', 1, 'Jory Oake', { cardKind: 'person', fields: { parent: { e: 'wk-board', b: 'wa' } }, laneId: 'l1', seq: 2 }),
  card('wc', 2, 'The bell rings at low water.', { laneId: 'l2', seq: 1 }),
  card('wd', 3, 'The causeway comes up out of the sea, and nobody will say who built it.', { laneId: 'l2', seq: 2 }),
  { ...META, lanes: [{ id: 'l1', title: 'Low water' }, { id: 'l2', title: 'The guild' }] }, PERSON, HOUSE,
];
const TYPES = { story: 'story', poem: 'poem', paper: 'paper', work: 'work', article: 'article' };

const ev = (app, js) => app.evalJs(js);
const soft = async (app, expr, timeout = 12000) => { try { await app.waitFor(expr, { label: expr.slice(0, 60), timeout }); return true; } catch { return false; } };
const tap = (app, sel, words = '') => ev(app, `(() => { const e = [...document.querySelectorAll(${J(sel)})].filter((x) => x.getBoundingClientRect().width > 0 && (!${J(words)} || new RegExp(${J(words)}, 'i').test((x.textContent || '') + ' ' + (x.getAttribute('aria-label') || ''))))[0]; if (!e) return false; e.click(); return true; })()`);
const rightClick = (app, sel) => ev(app, `(() => { const e = [...document.querySelectorAll(${J(sel)})].find((x) => x.getBoundingClientRect().width > 0); if (!e) return false; const r = e.getBoundingClientRect(); e.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, button: 2, clientX: r.left + Math.min(r.width / 2, 140), clientY: r.top + Math.min(r.height / 2, 30) })); return true; })()`);
const missed = [];
const need = async (app, what, done) => { if (!(await done)) { missed.push(what); console.log(`WALK MISSED ${what}`); } await sleep(700); };

async function seed(app, ctx) {
  await ev(app, `document.documentElement.setAttribute('data-room', ${J(ctx.tone === 'dark' ? 'dark' : 'light')}); null`);
  await soft(app, "typeof window.wrizoCreateJournalPage === 'function'", 20000);
  await ev(app, `(() => { const W = window, p = W.wrizoCreateProject('Tidebreak'), d = W.wrizoCreateDrawer('Fiction'); W.wrizoSetProjectDrawer(p.id, d.id);
    const page = (id, text, x) => W.wrizoCreateJournalPage({ id, text, createdAt: ${J(AT)}, source: 'page', origin: 'loose', ...x });
    page('wk-1', ${J(WORDS)}, { projectId: p.id, origin: 'project', orderIndex: 0, pageType: 'chapter' });
    page('wk-2', 'The guild met on Tuesdays, and lied about it.', { projectId: p.id, origin: 'project', orderIndex: 1, pageType: 'chapter' });
    page('wk-script', 'INT. HARBOUR - NIGHT\\n\\nHesper waits by the bell.\\n\\nHESPER\\nIt went out too far.', { pageType: 'script' });
    ${Object.keys(TYPES).map((k) => `page('wk-${k}', ${J('A line for the ' + k + '. ' + WORDS)}, {});`).join('\n    ')}
    page('wk-blank', ${J(WORDS)}, {});
    page('wk-board', 'Harbour board', { pageType: 'board', boxes: ${J(BOXES)} });
    page('wk-n1', 'Ring the bell twice at low water. #harbour', { source: 'journal' });
    page('wk-n2', 'Who built the causeway? Ask the oldest member of the guild. #causeway', { source: 'journal' });
    ${Object.entries(TYPES).map(([k, v]) => `W.wrizoPatchEntry('wk-${k}', { pageSettings: { margins: 'normal', lineSpacing: 1.6, pageNumbers: { on: false, placement: 'bottom-center' }, headers: { on: false, text: '' }, footers: { on: false, text: '' }, menuType: '${v}' } });`).join('\n    ')}
    W.wrizoPatchEntry('wk-1', { name: 'Low water' }); W.wrizoPatchEntry('wk-2', { name: 'The guild' }); W.wrizoFlushNow(); return null; })()`);
  await sleep(500);
}
// go to a route in the app as it ships (the new look, no preview doors), then give it the room again
async function go(app, ctx, route, wait) {
  await ev(app, `history.replaceState(null, '', '/?reorg=1#${route}'); null`);
  await app.reload();
  await soft(app, "!!window.wrizoTheme && !document.querySelector('.wz-splash')", 20000);
  if (wait) await need(app, `${route} ${wait}`, soft(app, `!!document.querySelector(${J(wait)})`));
  await ev(app, `document.documentElement.setAttribute('data-room', ${J(ctx.tone === 'dark' ? 'dark' : 'light')}); null`);
  await sleep(1300);
}
const stage = async (app, key) => { await need(app, `mode ${key}`, tap(app, `[data-mode-key="${key}"]`)); await sleep(900); };
const page = async (app, ctx, id, mode = 'drafting') => {
  await ev(app, `localStorage.setItem('wrizo-mode-page-${id}', ${J(mode)}); null`);
  await go(app, ctx, `/page/${id}`, '.forward-only-editor, .script-editor, [data-script-editor], .wz-sliver-grip');
};
const front = async (app, ctx, id, n) => {
  await page(app, ctx, id);
  await need(app, 'front grip', tap(app, '.wz-sliver-grip'));
  const tab = await ev(app, `(() => { const t = [...document.querySelectorAll('[id^="wz-sliver-tab-"]')]; const b = t[${n}]; if (!b) return 'none of ' + t.length; b.click(); return b.id; })()`);
  console.log(`WALK front ${id} tab ${n}: ${tab}`);
  await sleep(600);
};
const rail = async (app, ctx, id) => { await page(app, ctx, 'wk-1'); await need(app, `rail ${id}`, tap(app, `[data-reorg-rail] [data-category="${id}"]`)); await sleep(700); };
const board = async (app, ctx) => go(app, ctx, '/page/wk-board', '.board-canvas [data-box-id]');
const view = async (app, ctx, v) => { await board(app, ctx); await need(app, `view ${v}`, tap(app, `.show-as-btn[data-view="${v}"]`)); await sleep(1200); };
const press = async (app, sel) => {
  const p = await ev(app, `(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.left + Math.min(60, r.width / 2)), y: Math.round(r.top + Math.min(14, r.height / 2)) }; })()`);
  if (p) { await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); }
  return p;
};

const SCREENS = {
  home: async (app, ctx) => { await go(app, ctx, '/', '.wz-arrival'); },
  signin: async (app, ctx) => { process.env.WS_ANON = '1'; try { await ev(app, 'localStorage.removeItem("wrizo-first-run-complete"); null'); await go(app, ctx, '/'); await sleep(1500); } finally { delete process.env.WS_ANON; } },
  firstrun: async (app, ctx) => { await ev(app, 'localStorage.removeItem("wrizo-first-run-complete"); localStorage.removeItem("wrizo-tutor-disclosure-seen"); null'); await go(app, ctx, '/'); await sleep(1500); },
  shelf: async (app, ctx) => { await go(app, ctx, '/shelf-board'); },
  drawers: async (app, ctx) => { await go(app, ctx, '/drawers'); },
  'pop-unfiled': async (app, ctx) => rail(app, ctx, 'reorg-unfiled'),
  'pop-projects': async (app, ctx) => rail(app, ctx, 'reorg-projects'),
  'pop-docs': async (app, ctx) => rail(app, ctx, 'reorg-docs'),
  'pop-plan': async (app, ctx) => rail(app, ctx, 'plan'),
  'pop-journal': async (app, ctx) => rail(app, ctx, 'journal'),
  'pop-theme': async (app, ctx) => rail(app, ctx, 'theme'),
  'pop-theme-foot': async (app, ctx) => { await rail(app, ctx, 'theme'); await ev(app, "document.querySelectorAll('.wz-cascade-panel, .wz-cascade-panel *').forEach((e) => { if (e.scrollHeight > e.clientHeight + 4) e.scrollTop = e.scrollHeight; }); null"); await sleep(500); },
  'pop-settings': async (app, ctx) => rail(app, ctx, 'settings'),
  'pop-settings-foot': async (app, ctx) => { await rail(app, ctx, 'settings'); await ev(app, "document.querySelectorAll('.wz-cascade-panel, .wz-cascade-panel *').forEach((e) => { if (e.scrollHeight > e.clientHeight + 4) e.scrollTop = e.scrollHeight; }); null"); await sleep(500); },
  room: async (app, ctx) => { await rail(app, ctx, 'reorg-projects'); await need(app, 'room door', tap(app, '[data-room-door]')); await sleep(900); },
  'story-front-text': async (app, ctx) => front(app, ctx, 'wk-story', 0),
  'story-front-middle': async (app, ctx) => front(app, ctx, 'wk-story', 1),
  'story-front-parts': async (app, ctx) => front(app, ctx, 'wk-1', 2),
  'script-front-text': async (app, ctx) => front(app, ctx, 'wk-script', 0),
  'script-front-middle': async (app, ctx) => front(app, ctx, 'wk-script', 1),
  'poem-front-text': async (app, ctx) => front(app, ctx, 'wk-poem', 0),
  'paper-front-text': async (app, ctx) => front(app, ctx, 'wk-paper', 0),
  'paper-front-middle': async (app, ctx) => front(app, ctx, 'wk-paper', 1),
  'paper-front-parts': async (app, ctx) => front(app, ctx, 'wk-paper', 2),
  'work-front-text': async (app, ctx) => front(app, ctx, 'wk-work', 0),
  'article-front-text': async (app, ctx) => front(app, ctx, 'wk-article', 0),
  'blank-front-text': async (app, ctx) => front(app, ctx, 'wk-blank', 0),
  'way-free': async (app, ctx) => { await page(app, ctx, 'wk-1'); await stage(app, 'freewrite'); await sleep(2500); },
  'way-draft': async (app, ctx) => page(app, ctx, 'wk-1'),
  'way-revise': async (app, ctx) => { await page(app, ctx, 'wk-1'); await stage(app, 'revise'); },
  'way-workshop': async (app, ctx) => { await page(app, ctx, 'wk-1'); await stage(app, 'workshop'); },
  'way-publish': async (app, ctx) => { await page(app, ctx, 'wk-1'); await stage(app, 'publish'); },
  'script-draft': async (app, ctx) => page(app, ctx, 'wk-script'),
  'script-publish': async (app, ctx) => { await page(app, ctx, 'wk-script'); await stage(app, 'publish'); },
  'rc-editor': async (app, ctx) => { await page(app, ctx, 'wk-1'); await need(app, 'editor menu', rightClick(app, '.forward-only-editor')); },
  'rc-board': async (app, ctx) => { await board(app, ctx); await need(app, 'board menu', ev(app, "(() => { const c = document.querySelector('.board-canvas'); if (!c) return false; const r = c.getBoundingClientRect(); const x = r.left + r.width * 0.6, y = r.top + r.height * 0.75; (document.elementFromPoint(x, y) || c).dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, button: 2, clientX: x, clientY: y })); return true; })()")); },
  'rc-card': async (app, ctx) => { await board(app, ctx); await need(app, 'card menu', rightClick(app, '.board-canvas [data-box-id="wc"]')); },
  'rc-rail-row': async (app, ctx) => { await rail(app, ctx, 'reorg-docs'); await need(app, 'row menu', rightClick(app, '.wz-cascade-panel [data-reorg-doc], .wz-cascade-panel [role="option"], .wz-cascade-panel li button')); },
  'ask-delete': async (app, ctx) => { await rail(app, ctx, 'reorg-docs'); await need(app, 'trash button', tap(app, '.wz-cascade-panel button', 'Trash|Delete')); },
  'ask-newproject': async (app, ctx) => { await go(app, ctx, '/project/new'); },
  'ask-import': async (app, ctx) => { await go(app, ctx, '/import'); },
  'board-canvas': async (app, ctx) => board(app, ctx),
  'board-card-open': async (app, ctx) => { await board(app, ctx); const p = await press(app, '.board-canvas [data-box-id="wd"]'); if (p) { await sleep(300); await app.doubleClick(p.x, p.y); } await sleep(1200); },
  'board-card-chosen': async (app, ctx) => { await board(app, ctx); await press(app, '.board-canvas [data-box-id="wc"]'); await sleep(900); },
  'board-storyboard': async (app, ctx) => view(app, ctx, 'storyboard'),
  'board-outline': async (app, ctx) => view(app, ctx, 'outline'),
  'board-table': async (app, ctx) => view(app, ctx, 'table'),
  'board-walk': async (app, ctx) => view(app, ctx, 'walk'),
  'board-lineage': async (app, ctx) => view(app, ctx, 'chart'),
  'board-tray': async (app, ctx) => { await board(app, ctx); await need(app, 'dice', tap(app, '.wz-dice-mark')); await sleep(700); },
  split: async (app, ctx) => { await page(app, ctx, 'wk-1'); await need(app, 'split', ev(app, "(() => { if (!window.wrizoSplit) return false; window.wrizoSplit.open('wk-1', { entryId: 'wk-board' }); return true; })()")); await sleep(1200); },
  'notes-home': async (app, ctx) => { await go(app, ctx, '/journal'); await tap(app, 'button', '^ *Everything *$'); await sleep(900); },
  note: async (app, ctx) => { await go(app, ctx, '/page/wk-n2'); },
  trash: async (app, ctx) => { await go(app, ctx, '/trash'); },
};

// WHAT A PICTURE CAN HIDE, measured in the page
const AUDIT = `(() => {
  const nums = (c) => { const m = (c.match(/-?[\\d.]+(e-?\\d+)?/g) || []).map(Number); return /^color\\(srgb/.test(c) ? [m[0] * 255, m[1] * 255, m[2] * 255, m[3] ?? 1] : [m[0] || 0, m[1] || 0, m[2] || 0, m[3] ?? 1]; };
  const lum = (c) => { const f = c.slice(0, 3).map((v) => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * f[0] + .7152 * f[1] + .0722 * f[2]; };
  const over = (a, b) => [0, 1, 2].map((i) => a[i] * a[3] + b[i] * (1 - a[3])).concat(1);
  const contrast = (a, b) => { const p = lum(a), q = lum(b); return Math.round(100 * (Math.max(p, q) + .05) / (Math.min(p, q) + .05)) / 100; };
  const faded = (e) => { let o = 1; for (let x = e; x; x = x.parentElement) { const s = getComputedStyle(x); if (s.display === 'none' || s.visibility === 'hidden') return 0; o *= +s.opacity; } return o; };
  const shown = (e) => { const r = e.getBoundingClientRect(); return r.width >= 2 && r.height >= 2 && r.bottom > 1 && r.right > 1 && r.top < innerHeight - 1 && r.left < innerWidth - 1 && !e.closest('[inert], .wz-sr-only, .sr-only') && faded(e) > .05; };
  const ground = (e) => { const layers = []; let pictured = false; for (let x = e; x; x = x.parentElement) { const s = getComputedStyle(x); if (s.backgroundImage && s.backgroundImage !== 'none') pictured = true; const c = nums(s.backgroundColor); if (c[3] > 0) layers.push(c); if (c[3] >= .97) break; } let b = layers.length && layers[layers.length - 1][3] >= .97 ? layers.pop() : [255, 255, 255, 1]; for (const c of layers.reverse()) b = over(c, b); return { b, pictured }; };
  const name = (e) => { const cls = String(e.getAttribute('class') || '').trim().split(/\\s+/).slice(0, 3).join('.'); const d = [...e.attributes].filter((a) => a.name.startsWith('data-') && a.value.length < 24).slice(0, 2).map((a) => a.name + (a.value ? '=' + a.value : '')).join(' '); return (e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + (cls ? '.' + cls : '') + (d ? ' [' + d + ']' : '')).slice(0, 90); };
  const words = (e) => (e.innerText || e.textContent || '').replace(/\\s+/g, ' ').trim().slice(0, 48);
  const out = { low: [], small: [], cut: [], outlinedFill: [], outlinedBare: [], covered: [], lower: [], nameless: [], noPop: [], shapes: {}, sizes: {} };
  const push = (k, o) => { if (out[k].length < 40) out[k].push(o); };
  const all = [...document.body.querySelectorAll('*')].filter((e) => !e.closest('svg') || e.tagName.toLowerCase() === 'svg');
  for (const e of all) {
    const own = [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim().length > 0);
    if (!own || !shown(e) || e.closest('.forward-only-editor, .script-editor, [contenteditable="true"]')) continue;
    const s = getComputedStyle(e), g = ground(e), c = nums(s.color), o = faded(e), f = over([c[0], c[1], c[2], c[3] * o], g.b), ratio = contrast(f, g.b), size = parseFloat(s.fontSize), large = size >= 24 || (size >= 18.66 && +s.fontWeight >= 700);
    out.sizes[Math.round(size)] = (out.sizes[Math.round(size)] || 0) + 1;
    const off = e.closest('[disabled], [aria-disabled="true"]');
    if (!off && ratio < (large ? 3 : 4.5)) push('low', { t: words(e), ratio, size, pictured: g.pictured, o: Math.round(o * 100) / 100, at: name(e) });
    if (size < (innerWidth >= 2000 ? 12 : 11)) push('small', { t: words(e), size, at: name(e) });
    if (e.scrollWidth > e.clientWidth + 1 && s.overflowX !== 'visible' && e.clientWidth > 0) push('cut', { t: words(e), by: e.scrollWidth - e.clientWidth, ellipsis: s.textOverflow === 'ellipsis', at: name(e) });
  }
  const controls = [...document.querySelectorAll('button, [role="button"], [role="tab"], [role="menuitem"], [role="switch"], [role="option"], input:not([type="hidden"]), select, textarea, a[href]')].filter(shown);
  for (const e of controls) {
    const s = getComputedStyle(e), r = e.getBoundingClientRect(), g = ground(e.parentElement || e), bg = nums(s.backgroundColor);
    const filled = bg[3] > .03 && contrast(over(bg, g.b), g.b) > 1.04;
    const sides = ['Top', 'Right', 'Bottom', 'Left'].filter((k) => parseFloat(s['border' + k + 'Width']) > 0 && s['border' + k + 'Style'] !== 'none' && nums(s['border' + k + 'Color'])[3] > .08 && contrast(over(nums(s['border' + k + 'Color']), g.b), g.b) > 1.15);
    const rad = parseFloat(s.borderTopLeftRadius) || 0, shape = rad >= Math.min(r.height, r.width) / 2 - 1 ? 'round' : rad >= 3 ? 'soft ' + Math.round(rad) : 'square';
    const label = words(e), tip = e.getAttribute('data-tip') || e.getAttribute('title') || '', aria = e.getAttribute('aria-label') || '';
    if (filled || sides.length === 4) out.shapes[shape] = (out.shapes[shape] || 0) + 1;
    if (sides.length === 4) push(filled ? 'outlinedFill' : 'outlinedBare', { t: (label || aria || e.getAttribute('placeholder') || '').slice(0, 40), shape, at: name(e) });
    if (!label && !aria && !tip && !e.getAttribute('placeholder') && !e.getAttribute('aria-labelledby') && !e.labels?.length) push('nameless', { at: name(e) });
    if (!label && e.tagName === 'BUTTON' && !tip && !e.getAttribute('data-tip-label')) push('noPop', { aria: aria.slice(0, 40), at: name(e) });
    const ws = label.split(' ').filter((w) => /[a-z]/i.test(w));
    if (label.length < 32 && ws.length > 1 && ws.slice(1).some((w) => /^[a-z]/.test(w) && !/^(a|an|and|as|at|by|for|from|in|of|on|or|the|to|with|is|its|her|no|not|vs)$/.test(w))) push('lower', { t: label, at: name(e) });
    const x = r.left + r.width / 2, y = r.top + r.height / 2;
    if (x > 0 && y > 0 && x < innerWidth && y < innerHeight) { const h = document.elementFromPoint(x, y); if (h && h !== e && !e.contains(h) && !h.contains(e) && !e.labels?.length) push('covered', { t: (label || aria).slice(0, 32), at: name(e), by: name(h) }); }
  }
  const root = document.documentElement;
  return { attrs: { theme: root.getAttribute('data-theme'), room: root.getAttribute('data-room'), m: root.getAttribute('data-machina2-room'), page: root.getAttribute('data-page') }, hash: location.hash, ...out };
})()`;

const outDir = () => { const i = process.argv.indexOf('--out'); return path.join(path.resolve(i > 0 ? process.argv[i + 1] : 'frames-out'), 'audit'); };
export default Object.fromEntries(Object.entries(SCREENS).map(([name, fn]) => [name, async (app, ctx) => {
  const before = missed.length;
  await seed(app, ctx);
  await fn(app, ctx);
  await ev(app, `document.documentElement.setAttribute('data-room', ${J(ctx.tone === 'dark' ? 'dark' : 'light')}); null`);
  await sleep(700);
  const found = await ev(app, AUDIT);
  mkdirSync(outDir(), { recursive: true });
  writeFileSync(path.join(outDir(), `${name}__${ctx.theme}-${ctx.tone}__${ctx.width}.json`), JSON.stringify({ screen: name, theme: ctx.theme, tone: ctx.tone, width: ctx.width, missed: missed.slice(before), ...found }));
}]));
