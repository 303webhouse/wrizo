// PROBE, never merged: what L120's reds see. Not a check.
import fs from 'node:fs';
import { withHarness } from '../runtime-verify.mjs';

const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
const same = (a, b) => J(a) === J(b);
const THEMES = [['plateau', 'Arbor'], ['flux', 'Flux'], ['machina', 'Machina']];
const press = (app, sel) => app.evalJs(`(() => { const b = document.querySelector(${J(sel)}); if (!b) return false; b.click(); return true; })()`);
const there = (app, sel) => app.evalJs(`!!document.querySelector(${J(sel)})`);
const key = async (app, k, code, vk, modifiers = 0) => {
  await app.cdp('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: k, code, windowsVirtualKeyCode: vk, modifiers });
  await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: k, code, windowsVirtualKeyCode: vk, modifiers });
};
const one = async (name, fn) => { try { await fn(); } catch (e) { ok(name, false, String((e && e.message) || e).slice(0, 400)); } };

const TABS = "[...document.querySelectorAll('[role=\"tab\"][id^=\"wz-tutor-tab-\"]')].map((e) => [e.id.replace('wz-tutor-tab-', ''), (e.textContent || '').trim()])";
const ROWS = "[...document.querySelectorAll('[data-notes-here] [data-notes-here-row]')].map((r) => ({ words: (r.querySelector('[data-notes-here-words]')?.textContent || '').trim(), when: (r.querySelector('[data-notes-here-when]')?.textContent || '').trim(), tags: [...r.querySelectorAll('[data-notes-here-tag]')].map((t) => t.textContent.trim()) }))";
const RECT = "(() => { const p = document.querySelector('.mode-pagecol'); if (!p) return null; const r = p.getBoundingClientRect(); return [r.left, r.top, r.width, r.height].map(Math.round); })()";

const T = (ms) => new Date(Date.now() - ms).toISOString();
const note = (id, y, text, ago, page) => ({ id, kind: 'text', x: 0.05, y, w: 0.3, h: 0.1, z: y * 100 + 1, text, madeAt: T(ago), ...(page ? { fromPage: page } : {}) });

async function open(app, theme, id) {
  await app.evalJs(`window.wrizoTheme.set('${theme}'); localStorage.setItem('wrizo-mode-page-${id}', 'drafting'); history.replaceState(null, '', '/?reorg=1#/page/${id}'); null`);
  await app.reload();
  await app.waitFor("!!document.querySelector('.reorg-top') && !!document.querySelector('.wz-tutor-grip')", { label: `the page ${id}`, timeout: 20000 }).catch(() => {});
  await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }).catch(() => {});
  await sleep(1200);
  await press(app, '.reorg-top [data-mode-key="draft"]');
  await sleep(800);
  if (!(await app.evalJs("document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') === 'true'"))) { await press(app, '.wz-tutor-grip'); await sleep(900); }
}
const notesTab = async (app) => { await press(app, '#wz-tutor-tab-links'); await sleep(600); };

const PAGE = fs.readFileSync(new URL('./visual-ink/page.js', import.meta.url), 'utf8');
const PAGE3 = fs.readFileSync(new URL('./visual-ink/page-1a3.js', import.meta.url), 'utf8');
const run = (app, js) => { return app.evalJs(`(async () => { ${js} })()`); };
await withHarness(async (app) => {
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk' });
  await app.evalJs(`(() => {
    const W = window;
    W.wrizoCreateJournalPage({ id: 'ns-a', text: 'Chapter one, low water.', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'loose' });
    W.wrizoCreateJournalPage({ id: 'ns-b', text: 'Chapter two, the bell.', createdAt: '2026-04-02T00:00:00.000Z', source: 'page', origin: 'loose' });
    W.wrizoCreateJournalPage({ id: 'ns-e', text: 'Chapter three, nothing said yet.', createdAt: '2026-04-03T00:00:00.000Z', source: 'page', origin: 'loose' });
    W.wrizoCreateJournalPage({ id: 'ns-notes', text: 'Notes', origin: 'system', source: 'page', pageType: 'board', boxes: [
      { id: 'm', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, systemKind: 'notes', journalMoved: '2026-12-01T00:00:00.000Z' },
      ${J(note('n1', 0.06, 'Odren coat, salt dried white on the shoulders #ch3', 3 * 86400000, 'ns-a'))},
      ${J(note('n2', 0.19, 'What if the Warden was a diver from Corrow', 3600000, 'ns-a'))},
      ${J(note('n3', 0.32, 'Tolling is slow strokes for the dead', 7200000, 'ns-b'))},
      ${J(note('n4', 0.45, 'A thought that came from no Page', 18000000, null))},
    ] });
    W.wrizoFlushNow();
    return true;
  })()`);


  await open(app, 'machina', 'ns-a');
  await notesTab(app);
  const state = async (label) => console.log('NOTES ' + label + ' ' + JSON.stringify(await app.evalJs("(() => { const t = document.querySelector('[data-notes-here] [data-notes-here-blank]'); const a = document.activeElement; const r = t && t.getBoundingClientRect(); window.wrizoFlushNow(); const es = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]'); return { blank: !!t, value: t ? t.value : null, box: r && [r.left, r.top, r.width, r.height].map(Math.round), active: a && (a.tagName + '.' + a.className), atPoint: r ? (document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2) || {}).className : null, menuOpen: document.querySelector('.wz-tutor-panel')?.getAttribute('data-open'), rows: [...document.querySelectorAll('[data-notes-here-words]')].map((e) => e.textContent.slice(0, 30)), jotted: es.flatMap((e) => (e.boxes || []).filter((b) => /jotted/.test(b.text || '')).map((b) => ({ in: e.id, text: b.text, from: b.fromPage || null }))), page: (es.find((e) => e.id === 'ns-a') || {}).text }; })()")));
  await state('before press');
  await press(app, '[data-notes-here] [data-notes-here-blank]');
  await sleep(300);
  await state('after press');
  await app.type('A line jotted from the tab'); await sleep(400);
  await state('after typing');
  await key(app, 'Enter', 'Enter', 13, 0); await sleep(900);
  await state('after Enter');
  // door probe
  await app.goto('/');
  await sleep(1500);
  await app.emulateDpr(1, 1366, 768);
  const shot = async () => undefined;
  const look = async (label) => {
    const s = await run(app, `const seen = (q) => { const e = document.querySelector(q); if (!e) return null; const r = e.getBoundingClientRect(); const c = getComputedStyle(e); return { w: Math.round(r.width), h: Math.round(r.height), x: Math.round(r.left), y: Math.round(r.top), v: c.visibility, d: c.display }; };
      return { hash: location.hash, edge: [...document.querySelectorAll('[data-board-edge]')].map((e) => e.getAttribute('data-board-edge') + (e.getAttribute('aria-pressed') === 'true' ? '*' : '')),
        grip: seen('.wz-sliver-grip'), expanded: document.querySelector('.wz-sliver-grip')?.getAttribute('aria-expanded') ?? null, panel: seen('.wz-sliver-panel'), tab: seen('#wz-sliver-tab-ink'), studio: seen('.wz-ink-studio'), sheet: seen('.wz-board-ink-sheet'), penOut: document.querySelector('.wz-board-ink-sheet')?.getAttribute('data-ink') ?? null,
        tabs: [...document.querySelectorAll('[id^="wz-sliver-tab-"]')].map((e) => e.id.slice(14)), rows: [...document.querySelectorAll('.wz-sliver-panel [data-ink-row]')].map((e) => e.getAttribute('data-ink-row')), strip: [...document.querySelectorAll('.wz-sheet-tools')].length };`);
    console.log(label, JSON.stringify(s));
  };
  await app.evalJs(PAGE); await app.evalJs(PAGE3);
  await run(app, "await window.__vi3.buildPage('machina', 'The coat stayed on the seat.'); await window.__vi.sleep(1500); await window.__vi3.inkOnPaper(); await window.__vi.sleep(900);");
  await run(app, 'await window.__vi.setStudio(true); await window.__vi.sleep(300);');
  await look('PAGE');
  const board = await run(app, 'const b = await window.__vi3.throughTheDoor(); await window.__vi.sleep(900); return b;');
  console.log('DOOR gave board', JSON.stringify(board));
  await sleep(1200);
  await look('AFTER DOOR');
  await shot('after-door');
  await run(app, "const b = document.querySelector('[data-board-edge=\"draw\"]'); if (b) b.click(); await window.__vi.sleep(900);");
  await look('AFTER DRAW PRESSED ONCE');
  await shot('after-draw-1');
  await run(app, "const b = document.querySelector('[data-board-edge=\"draw\"]'); if (b) b.click(); await window.__vi.sleep(900);");
  await look('AFTER DRAW PRESSED TWICE');
  await shot('after-draw-2');
  // the same Board opened by its address, as from a list
  await run(app, "location.hash = '#/'; await window.__vi.sleep(900);");
  await run(app, `location.hash = '#/page/${board}'; await window.__vi.sleep(2500);`);
  await look('BY ITS ADDRESS');
  await run(app, "const b = document.querySelector('[data-board-edge=\"draw\"]'); if (b) b.click(); await window.__vi.sleep(900);");
  await look('BY ITS ADDRESS, DRAW PRESSED');
  await shot('address-draw');
});
console.log('PROBE VERIFY: PASS (0 checks)');
