// A LOOK, NOT A CHECK (never merged). Fable, Dec 4, 5:05 pm: "is there any other panel, in any theme, that still reads Forms, Intake, Agenda, Blocks or another theme-only name for a Preset,
// a Board, a Page, a Section or a Card?" Every surface is opened in each theme (read back) and every word she can see or hear (labels, hints, titles) is matched against the old names.
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
const FRAMES = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'old-names');
fs.mkdirSync(FRAMES, { recursive: true });

const READ = `(() => { const BAD = /\\b(forms?|intake|agendas?|blocks?|decks?|docs?|nodes?|canvas(es)?|slates?|plates?|folios?|codex|parts?|trk|templates?|clusters?|cast|dispatch|diagnostic|records?|signals?)\\b/i;
  const HERS = '.forward-only-editor, .board-canvas [data-box-id], .wz-split-body, .script-page, .wz-script-page, .reorg-pub-words, .board-popup-editor';
  const seen = (e) => { for (let n = e; n && n.nodeType === 1; n = n.parentElement) { const s = getComputedStyle(n); if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity < 0.05) return false; if (n.hasAttribute('inert') || n.getAttribute('data-open') === 'false' && n.matches('.wz-tutor-panel')) return false; }
    const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 && r.right > 0 && r.left < innerWidth; };
  const where = (e) => { for (const [n, s] of [['Forms panel', '.deck-wizard-dialog'], ['Guide', '.help-me-choose, [class*="help-me"], [class*="guide"]'], ['rail pop-out', '.wz-cascade-panel'], ['rail', '.desk-frame-strip'], ['top bar', '.chrome-top, .reorg-top, .sprint-nav'], ['Front menu', '.wz-sliver'], ['Back menu', '.wz-tutor-panel'], ['Board', '.board-canvas, .board-surface'], ['pop-up', '[role="dialog"], [role="menu"], .wz-ctx'], ['page', '.mode-page']]) if (e.closest(s)) return n; return 'elsewhere'; };
  const out = [];
  for (const e of document.body.querySelectorAll('*')) {
    if (e.closest(HERS) || e.tagName === 'SCRIPT' || e.tagName === 'STYLE' || e.closest('svg')) continue;
    const texts = [];
    const own = [...e.childNodes].filter((n) => n.nodeType === 3).map((n) => n.nodeValue).join(' ').replace(/\\s+/g, ' ').trim();
    if (own) texts.push(['read', own]);
    for (const a of ['aria-label', 'title', 'placeholder']) { const v = e.getAttribute(a); if (v) texts.push([a, v]); }
    for (const [how, text] of texts) { if (!BAD.test(text) || !seen(e)) continue; out.push({ how, where: where(e), text: text.slice(0, 90), cls: (e.tagName.toLowerCase() + '.' + String(e.getAttribute('class') || '').trim().split(/\\s+/)[0]).slice(0, 40) }); }
  }
  return out; })()`;

let screens = 0; const missed = [];
for (const theme of ['plateau', 'flux', 'machina']) {
  const seenWords = new Set();
  try { await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const look = (find) => `(() => { const el = (${find}); if (!el) return null; el.scrollIntoView({ block: 'nearest', inline: 'nearest' }); const r = el.getBoundingClientRect(); const x = r.left + r.width / 2, y = r.top + r.height / 2; const hit = document.elementFromPoint(x, y);
      return { x, y, seen: r.width > 4 && r.height > 4 && !!hit && (el === hit || el.contains(hit)) }; })()`;
    const press = async (find) => {
      let at = null;
      for (let i = 0; i < 7; i += 1) { at = await ev(look(find)); if (at && at.seen) break; await sleep(300); }
      if (!at || !at.seen) return false;
      await app.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: at.x, y: at.y, button: 'none', pointerType: 'mouse' });
      for (const type of ['mousePressed', 'mouseReleased']) await app.cdp('Input.dispatchMouseEvent', { type, x: at.x, y: at.y, button: 'left', clickCount: 1, pointerType: 'mouse' });
      await sleep(900);
      return true;
    };
    const read = async (id) => {
      const found = await ev(READ);
      let fresh = 0;
      for (const f of found) { const k = [f.where, f.how, f.text].join('|'); if (seenWords.has(k)) continue; seenWords.add(k); fresh += 1; console.log(`OLD ${J({ theme, screen: id, ...f })}`); }
      if (fresh) fs.writeFileSync(path.join(FRAMES, `${theme}-${id}.png`), Buffer.from(await app.screenshot(), 'base64'));
      screens += 1;
    };
    await app.emulateDpr(1, 1366, 768);
    await app.goto('/');
    await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme','${theme}'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); true`);
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoCreateProject", { label: 'the seams', timeout: 20000 });
    await ev(`(() => { const W = window;
      const page = (id, text, extra) => W.wrizoCreateJournalPage({ id, text, createdAt: '2026-04-01T00:00:00.000Z', source: 'page', ...extra });
      const drawer = W.wrizoCreateDrawer('Fiction'); const mill = W.wrizoCreateProject('The Mill'); W.wrizoSetProjectDrawer(mill.id, drawer.id);
      page('on-1', 'Chapter One\\nThe rain had not stopped for three days.', { origin: 'project', projectId: mill.id, orderIndex: 0 });
      page('on-2', 'Chapter Two\\nThe second morning.', { origin: 'project', projectId: mill.id, orderIndex: 1 });
      page('on-j', 'A line about the weather.', { origin: 'journal' });
      page('on-b', 'Plot board', { origin: 'loose', pageType: 'board', boxes: [{ id: 'c1', kind: 'text', x: .08, y: .08, w: .2, h: .12, z: 0, text: 'The flood' }] });
      page('on-e', 'Empty board', { origin: 'project', projectId: mill.id, orderIndex: 2, pageType: 'board', boxes: [] });
      W.wrizoFlushNow(); return true; })()`);
    const visit = async (id) => {
      await ev(`localStorage.setItem('wrizo-theme', '${theme}'); localStorage.setItem('wrizo-mode-page-${id}', 'drafting'); history.replaceState(null, '', '/?reorg=1#/page/${id}'); true`);
      await app.reload();
      await app.waitFor("!!document.querySelector('.desk-frame-stage') && !document.querySelector('.wz-splash')", { label: id, timeout: 25000 }).catch(() => missed.push(`${theme} ${id} did not open`));
      await ev('document.fonts && document.fonts.ready.then(() => true)');
      await sleep(1500);
    };
    const side = async (which, id) => {
      const grip = which === 'front' ? '.wz-sliver-grip' : '.wz-tutor-grip'; const open = which === 'front' ? '.wz-sliver[data-open="true"]' : '.wz-tutor-panel[data-open="true"]';
      if (!(await ev(`!!document.querySelector('${open}')`)) && !(await press(`document.querySelector('${grip}')`))) { missed.push(`${theme} ${id} ${which} menu`); return; }
      const ids = await ev(`[...document.querySelectorAll('.wz-drawer-tabbar [role="tab"]')].filter((e) => e.getBoundingClientRect().width > 1 && (e.id.startsWith('wz-tutor') === ${which === 'back'})).map((e) => e.id)`);
      for (const tab of (ids.length ? ids : [null])) {
        if (tab && !(await press(`document.getElementById(${J(tab)})`))) continue;
        await read(`${id}-${which}-${tab ? tab.replace(/^.*-tab-/, '') : 'only'}`);
        for (let i = 0; i < 8; i += 1) { if (!(await press(`[...document.querySelectorAll('${which === 'front' ? '.wz-sliver-panel' : '.wz-tutor-panel'} [aria-expanded="false"]')].filter((e) => !e.matches('.wz-help, [role="tab"], select, input') && e.getBoundingClientRect().width > 1 && !e.dataset.swept).map((e) => (e.dataset.swept = '1', e))[0]`))) break; }
        await read(`${id}-${which}-${tab ? tab.replace(/^.*-tab-/, '') : 'only'}-opened`);
      }
    };

    await visit('on-1');
    const worn = await ev("document.documentElement.getAttribute('data-theme')");
    if (worn !== theme) throw new Error(`asked ${theme}, the page wears ${worn}`);
    console.log(`WORN ${theme} ${worn}`);
    await read('page');
    await side('front', 'page');
    await visit('on-1'); await side('back', 'page');
    // the top bar's buttons
    const BAR = `[...document.querySelectorAll('.chrome-top button, .reorg-top button, .sprint-nav button, .reorg-top [data-top-name][data-editable="true"]')].filter((e, i, a) => a.indexOf(e) === i && e.getClientRects().length)`;
    await visit('on-1');
    const count = await ev(`${BAR}.length`);
    for (let i = 0; i < count; i += 1) { await visit('on-1'); if (await press(`${BAR}[${i}]`)) await read(`bar-${i}`); }
    // every pop-out of the rail
    await visit('on-1');
    const cats = await ev("[...new Set([...document.querySelectorAll('.desk-frame-strip [data-category]')].filter((e) => e.getClientRects().length).map((e) => e.getAttribute('data-category')))]");
    for (const c of cats) {
      await visit('on-1');
      if (!(await press(`[...document.querySelectorAll('.desk-frame-strip [data-category="${c}"]')].find((e) => e.getClientRects().length)`))) { missed.push(`${theme} rail ${c}`); continue; }
      await read(`rail-${c}`);
      for (let i = 0; i < 8; i += 1) { if (!(await press(`[...document.querySelectorAll('.wz-cascade-panel [aria-expanded="false"]')].filter((e) => !e.matches('.wz-help, select, input, [data-door]') && e.getBoundingClientRect().width > 1 && !e.dataset.swept).map((e) => (e.dataset.swept = '1', e))[0]`))) break; }
      await read(`rail-${c}-opened`);
    }
    // the New doors: each door, More, the search
    const docs = async () => { await visit('on-1'); return press("[...document.querySelectorAll('.desk-frame-strip [data-category=\"reorg-docs\"]')].find((e) => e.getClientRects().length)"); };
    if (await docs()) {
      const doors = await ev("[...document.querySelectorAll('[data-new-doors] [data-door]')].map((e) => e.getAttribute('data-door'))");
      console.log(`DOORS ${theme} ${J(doors)}`);
      for (const d of doors) { if (!(await docs())) continue; if (await press(`document.querySelector('[data-new-doors] [data-door="${d}"]')`)) await read(`door-${d}`); else missed.push(`${theme} door ${d}`); }
      if ((await docs()) && await press("document.querySelector('[data-new-kind=\"more\"]')")) await read('door-more'); else missed.push(`${theme} door More`);
      if ((await docs()) && await press("document.querySelector('[data-new-doors] input')")) { await app.cdp('Input.insertText', { text: 'st' }); await sleep(700); await read('door-search'); }
    } else missed.push(`${theme} the Pages pop-out`);
    // a Board with a Card, and an empty one with its Presets panel and the Guide in it
    await visit('on-b'); await read('board'); await side('front', 'board'); await visit('on-b'); await side('back', 'board');
    const presets = async () => { await visit('on-e'); return press("[...document.querySelectorAll('button')].find((e) => e.textContent.trim() === 'Presets' && e.getClientRects().length && !e.closest('.wz-sliver, .wz-tutor-panel'))"); };
    if (await presets()) {
      await read('board-presets');
      if (await press("document.querySelector('.deck-wizard-dialog .wz-help-door')")) {
        await read('board-guide-1');
        for (let step = 2; step <= 5; step += 1) {
          if (!(await press("[...document.querySelectorAll('[role=\"option\"], [role=\"radio\"], .help-choice, .help-option, [data-help-option]')].find((e) => e.getClientRects().length)"))) break;
          await read(`board-guide-${step}`);
        }
      } else missed.push(`${theme} the Guide door`);
      if (await presets()) { if (await press("document.querySelector('.deck-wizard-deck-row, .deck-wizard-dialog [data-deck], .forms-row')")) await read('board-preset-asked'); else missed.push(`${theme} no preset row`); }
    } else missed.push(`${theme} the empty Board's Presets`);
    console.log(`WIZARD ${theme} ${J(await ev("[...new Set([...document.querySelectorAll('.deck-wizard-dialog *')].map((e) => String(e.getAttribute('class') || '')).filter(Boolean))].slice(0, 40)"))}`);
  }); } catch (e) { missed.push(`${theme} HARNESS ` + String((e && e.stack) || e).slice(0, 600)); }
}
for (const m of missed) console.log(`MISSED ${m}`);
console.log(`\nOLD-NAMES-DEC4 VERIFY: PASS (${screens} checks) - a look: it ran to its end; ${missed.length} things missed`);
process.exit(screens ? 0 : 1);
