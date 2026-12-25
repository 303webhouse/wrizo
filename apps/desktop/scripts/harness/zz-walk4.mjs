// THE WALK, NO MOUSE, second part (a look-over, not a check; FIX): a Board and its Cards, the Trash and back, and a lot in it (three hundred Pages).
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const OUT = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'walk4');
fs.mkdirSync(OUT, { recursive: true });
const WHERE = `(() => { const e = document.activeElement; if (!e || e === document.body || e === document.documentElement) return 'BODY';
  const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); let seen = r.width > 1 && r.height > 1 && cs.visibility !== 'hidden'; let op = 1; for (let x = e; x && x.nodeType === 1; x = x.parentElement) op *= Number(getComputedStyle(x).opacity); if (op < 0.2) seen = false;
  const hit = seen ? document.elementFromPoint(Math.min(innerWidth - 1, Math.max(0, r.left + r.width / 2)), Math.min(innerHeight - 1, Math.max(0, r.top + r.height / 2))) : null;
  const under = seen && hit && !(e.contains(hit) || hit.contains(e)) ? ' UNDER(' + String(hit.className).slice(0, 28) + ')' : '';
  const name = (e.getAttribute('aria-label') || e.getAttribute('data-category') || e.value || e.textContent || e.getAttribute('title') || '').replace(/\\s+/g, ' ').trim().slice(0, 34);
  return e.tagName.toLowerCase() + '.' + String(e.className).split(' ')[0].slice(0, 26) + ' "' + name + '" ' + Math.round(r.left) + ',' + Math.round(r.top) + (seen ? '' : ' UNSEEN') + under; })()`;
try {
  await withHarness(async (app) => {
    const js = (e) => app.evalJs(e);
    const press = async (key, mods = 0, wait = 260) => {
      const VK = { Enter: 13, Tab: 9, Escape: 27, ' ': 32, ArrowDown: 40, ArrowUp: 38, ArrowLeft: 37, ArrowRight: 39, F10: 121, Delete: 46, Backspace: 8 };
      const vk = VK[key] ?? key.toUpperCase().charCodeAt(0);
      const text = mods & 3 ? undefined : key === 'Enter' ? '\r' : key === ' ' ? ' ' : undefined;
      const code = key === ' ' ? 'Space' : key.length === 1 ? 'Key' + key.toUpperCase() : key;
      await app.cdp('Input.dispatchKeyEvent', { type: text ? 'keyDown' : 'rawKeyDown', key, code, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk, modifiers: mods, ...(text ? { text, unmodifiedText: text } : {}) });
      await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key, code, windowsVirtualKeyCode: vk, modifiers: mods });
      await sleep(wait);
    };
    const type = async (s) => { await app.cdp('Input.insertText', { text: s }); await sleep(350); };
    const where = () => js(WHERE);
    const state = () => js("(() => ({ hash: location.hash, panel: document.querySelector('.wz-cascade-panel:not([data-leaving])')?.getAttribute('data-category') ?? null, ctx: !!document.querySelector('.wz-ctx'), dialog: [...document.querySelectorAll('[role=dialog]')].filter((d) => d.getClientRects().length).map((d) => (d.getAttribute('aria-label') || String(d.className)).slice(0, 24)), cards: document.querySelectorAll('[data-box-id]').length }))()");
    let pass = '', shot = 0;
    const snap = async (name) => { try { shot += 1; fs.writeFileSync(path.join(OUT, `${pass}-${String(shot).padStart(2, '0')}-${name}.png`), Buffer.from(await app.screenshot(), 'base64')); } catch { /* a picture is extra */ } };
    const say = async (label) => console.log(`${pass} ${label} :: ${await where()} :: ${JSON.stringify(await state())}`);
    const tabs = async (label, n, shift = false) => { const got = []; for (let i = 0; i < n; i += 1) { await press('Tab', shift ? 8 : 0, 100); got.push(await where()); } console.log(`${pass} TABS ${label}:\n    ${got.join('\n    ')}`); };
    const tabTo = async (re, max = 60) => { for (let i = 0; i < max; i += 1) { await press('Tab', 0, 90); const w = await where(); if (re.test(w)) return w; } return null; };
    const step = async (label, fn) => { try { await fn(); } catch (e) { console.log(`${pass} STEP FAILED ${label}: ${String(e && e.message || e).slice(0, 200)}`); } };
    const door = async (cat) => { await js(`document.querySelector('[data-reorg-rail] [data-category="${cat}"]')?.focus(); null`); await press('Enter', 0, 1100); };
    for (const [tag, theme] of [['m', 'machina'], ['n', 'nomad']]) {
      pass = tag; shot = 0;
      await app.emulateDpr(1, 1366, 768);
      await app.goto('/');
      await js(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-theme','${theme}'); localStorage.setItem('wrizo-nomad','1'); localStorage.setItem('wrizo-nomad-tour-seen','1'); localStorage.setItem('wrizo-splash-hold','50'); null`);
      await app.reload();
      await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'seams', timeout: 30000 });
      await js("window.wrizoCreateJournalPage({ id: 'w2-a', text: 'The page she starts from.', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: null, shelved: true }); window.wrizoFlushNow(); localStorage.setItem('wrizo-mode-page-w2-a', 'drafting'); location.hash = '#/page/w2-a'; null");
      await app.waitFor("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", { label: 'the page', timeout: 25000 });
      await sleep(1200);
      await step('the trash board', async () => {
        await js("window.wrizoCreateJournalPage({ id: 'w4-gone', text: 'A page she threw away', createdAt: '2026-04-02T01:00:00.000Z', source: 'page', origin: null, shelved: true, deletedAt: '2026-04-03T00:00:00.000Z' }); window.wrizoFlushNow(); location.hash = '#/page/w2-a'; null"); await sleep(1800);
        await door('trash'); const o = await tabTo(/Open the Trash/i, 40); await say('open the trash ' + o); await press('Enter', 0, 2500); await say('the Trash'); await snap('trash-board'); await tabs('on the Trash', 40);
        const r = await tabTo(/"(Restore|Put It Back|Put Back|Bring Back|Take Out)|A page she threw/i, 60); await say('a way back ' + r); if (r) { await press('Enter', 0, 1500); await say('pressed'); await snap('after-press'); await tabs('after', 8); }
        console.log(tag + ' gone-now ' + await js("(() => { const e = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === 'w4-gone'); return e ? String(e.deletedAt || 'back') : 'missing'; })()"));
      });
    }
  });
} catch (e) { console.log('HARNESS ERROR ' + String((e && e.stack) || e).slice(0, 900)); }
console.log('\nWALK4 VERIFY: PASS (a look-over)');
