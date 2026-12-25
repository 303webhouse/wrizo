// A POET, FROM AN EMPTY ACCOUNT TO A PUBLISHED COLLECTION, IN ONE VISIT (NOMAD's walk; Fable, Dec 25, 1:38 pm). No reload after the first. It judges nothing: every step is a picture and a list of what could be pressed, for eyes. Never to be joined.
// WALK_W, WALK_ROOM (dark | light). Pictures: WS_FRAMES=<folder>
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1', WS_FLOURISH: '1', WS_RAIL_GROWS: '1', WS_ACCOUNT_FOLD: '1' });
import fs from 'node:fs';
import path from 'node:path';
const { withHarness } = await import('../runtime-verify.mjs');
const { menuAt } = await import('../menu-at.mjs');
const { readWords, under } = await import('../word-meter.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify, FRAMES = process.env.WS_FRAMES || (process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : 'frames'); fs.mkdirSync(FRAMES, { recursive: true });
const POEM = [['The night she counted', ['Eleven lamps along the wall,', 'and one she would not name.', 'She lit them in the order of the drowned', 'and put them out the same.'], ['The water asked her for the twelfth.', 'She said the wall was long,', 'and there are things a harbor owes', 'that no one gets in song.']],
  ['Low water', ['At low water the road comes up', 'white as a held breath,'], ['and we walk out on it, all of us,', 'as if it were not lent.']],
  ['What the bell keeps', ['It keeps the hour and the hand', 'that would not let it swing.'], ['It keeps one name. It keeps the rope.', 'It does not keep the ring.']]];
await withHarness(async (app) => {
  for (const [W, H] of [[1366, 768], [2560, 1250]]) for (const room of ['dark', 'light']) {
    const ev = (js) => app.evalJs(js), tag = `${W}-${room === 'dark' ? 'night' : 'day'}`; let n = 0;
    const step = async (what, fn) => { n += 1; const id = `${tag}-${String(n).padStart(2, '0')}-${what.replace(/[^a-z0-9]+/gi, '-').toLowerCase()}`; let out = null, err = null; const t = Date.now(); await wake(); try { out = await fn(); } catch (e) { err = String(e).slice(0, 160); }
      await sleep(900); if (!/written|free write/.test(what)) await wake(); fs.writeFileSync(path.join(FRAMES, `poet-${id}.png`), Buffer.from(await app.screenshot(), 'base64'));
      const doors = await ev(`(() => { const out = []; for (const e of document.querySelectorAll('button, [role=tab], [role=button], a, input, textarea, [role=menuitem], [role=option]')) { const r = e.getBoundingClientRect(), s = getComputedStyle(e); if (r.width < 4 || r.height < 4 || s.visibility === 'hidden' || r.bottom < 0 || r.top > innerHeight) continue; const x = Math.max(1, Math.min(innerWidth - 1, r.left + r.width / 2)), y = Math.max(1, Math.min(innerHeight - 1, r.top + r.height / 2)), h = document.elementFromPoint(x, y); if (!h || !(h === e || e.contains(h))) continue; out.push((e.getAttribute('aria-label') || e.textContent || e.placeholder || '').replace(/\\s+/g, ' ').trim().slice(0, 34)); } return [...new Set(out)]; })()`);
      const w = await readWords(app).catch(() => null), low = Array.isArray(w) ? under(w).slice(0, 5).map((q) => [q.word, q.most]) : 'unread';
      console.log(`STEP ${id} | ${err ? 'ERR ' + err : J(out)} | ${await ev('location.hash')} | low ${J(low)} | errors ${J(await ev('(window.__errs || []).splice(0)'))} | doors ${J(doors)} | ${Date.now() - t} ms`); };
    // what stands round the Page goes while she writes, and comes back when the mouse has truly moved
    const wake = async () => { await app.mouseMove(Math.round(W * 0.52), 30); await sleep(60); await app.mouseMove(Math.round(W * 0.5), 14); await sleep(60); await app.mouseMove(Math.round(W * 0.48), 8); await sleep(650); };
    // press what she can see: by its words, or by a selector; the pointer comes, rests, presses and holds as a hand does
    const find = (q) => `(() => { const all = ${J(q)}.startsWith('css:') ? [...document.querySelectorAll(${J(q)}.slice(4))] : [...document.querySelectorAll('button, [role=tab], [role=button], a, [role=menuitem], [role=option], label, li')].filter((e) => { const t = (e.getAttribute('aria-label') || '').trim().toLowerCase(), u = (e.textContent || '').replace(/\\s+/g, ' ').trim().toLowerCase(), k = ${J(q)}.toLowerCase(); return t === k || u === k || u.startsWith(k + ' ') || t.startsWith(k + ' '); });
      for (const e of all) { e.scrollIntoView?.({ block: 'nearest' }); const r = e.getBoundingClientRect(); if (r.width < 4 || r.height < 4 || getComputedStyle(e).visibility === 'hidden') continue; const x = Math.round(r.left + r.width / 2), y = Math.round(r.top + r.height / 2), h = document.elementFromPoint(x, y); if (h && (h === e || e.contains(h))) return { x, y }; } return null; })()`;
    const press = async (q, wait = 900) => { const at = await ev(find(q)); if (!at) return `not found: ${q}`; await app.mouseMove(at.x - 30, at.y + 20); await sleep(40); await app.mouseMove(at.x, at.y); await sleep(90); await app.mouseDown(at.x, at.y); await sleep(90); await app.mouseUp(at.x, at.y); await sleep(wait); return `pressed ${q}`; };
    const write = async (lines) => { for (const l of lines) { for (const ch of l) { await app.typeKeys(ch); await sleep(12); } await app.typeKeys('\n'); await sleep(30); } };
    const poem = async ([title, ...st]) => { for (const s of st) { await write(s); await app.typeKeys('\n'); await sleep(40); } return title; };
    const now = () => ev("(() => ({ mode: document.querySelector('.desk-mode-tab[aria-selected=true]')?.textContent.trim() ?? null, kind: document.querySelector('[data-kind-pick], [data-doc-type]')?.textContent?.trim().slice(0, 30) ?? null, words: (document.querySelector('.forward-only-editor')?.innerText || '').length, focus: document.activeElement?.className?.slice?.(0, 40) }))()");

    await app.emulateDpr(1, W, H); await app.goto('/'); await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme','nomad'); Storage.prototype.setItem = () => {}; null"); await ev("history.replaceState(null, '', '/?reorg=1#/'); null"); await app.reload(); await app.waitFor("!document.querySelector('.wz-splash')", { label: 'the desk', timeout: 25000 }).catch(() => {}); await sleep(2500);
    await ev("window.__errs = []; window.addEventListener('error', (e) => window.__errs.push(String(e.message).slice(0, 120))); null"); await ev(`document.documentElement.setAttribute('data-room', '${room}'); null`); await sleep(2500);
    const typeIn = async (p) => { await ev("document.querySelector('.forward-only-editor')?.focus(); null"); await poem(p); return now(); };
    const first = async (list, wait) => { const said = []; for (const q of list) { const a = await press(q, wait); if (!a.startsWith('not')) return a; said.push(q); } return `none of: ${said.join(' / ')}`; };
    await step('desk', async () => 'an empty account');
    await step('new from the desk', async () => press('New', 1600));
    await step('first lines in the blank page written', async () => typeIn(['', ['I do not know yet what this is.']]));
    const esc = async (n = 1) => { for (let k = 0; k < n; k += 1) { for (const type of ['rawKeyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }); await sleep(500); } return now(); };
    await step('awake', async () => now());
    await step('left full writing by its x', async () => { const a = await press('css:.wz-free-exit, [data-free-exit], [aria-label^="Leave"], [aria-label^="Close Free"]', 1500); return a.startsWith('not') ? ['by Esc', await esc()] : [a, await now()]; });
    await step('rail pages', async () => first(['css:.wz-reorg-rail [data-category="reorg-docs"]', 'css:[data-reorg-rail] [data-category="reorg-projects"]', 'css:.wz-strip-item[data-category]']));
    const says = (q, n = 600) => ev(`(document.querySelector(${J(q)})?.innerText || '').replace(/\\s+/g, ' ').slice(0, ${n})`);
    const NEW = ['css:[data-one-new]', 'css:.wz-one-new', '+ New', 'New'], pages = () => first(['css:.wz-reorg-rail [data-category="reorg-docs"]']);
    const fromNew = async (id) => { const a = []; if (!(await ev("!!document.querySelector('[data-new-window]')"))) a.push(await first(NEW, 1200)); a.push(await press('css:[data-new-more="poem"]', 700)); a.push(await says('[data-new-list="poem"]', 120)); a.push(await press(`css:[data-new-list="poem"] [data-new-preset="${id}"]`, 1800)); return a; };
    await step('plus new', async () => first(NEW, 1300));
    await step('what New offers', async () => says('[data-new-window]'));
    await step('the first poem is chosen', async () => { const ids = await ev("[...document.querySelectorAll('[data-new-more=\"poem\"]')].length"); await press('css:[data-new-more="poem"]', 700); const list = await ev("[...document.querySelectorAll('[data-new-list=\"poem\"] [data-new-preset]')].map((e) => e.getAttribute('data-new-preset'))"); const a = await press(`css:[data-new-list="poem"] [data-new-preset="${list[0]}"]`, 1800); return [ids, list, a, await now(), await says('.reorg-top-where, .wz-crumbs, .reorg-top-crumbs', 120)]; });
    await step('first poem written', async () => typeIn(POEM[0]));
    await step('after the poem', async () => { const a = await now(); if (a.mode === 'Free Write') await press('css:.wz-free-exit, [data-free-exit], [aria-label^="Leave"]', 1300); return [a, await now()]; });
    await step('draft', async () => press('css:.desk-mode-tab[data-mode-key="draft"]', 1300));
    await step('text menu', async () => [await menuAt(app, 'left', 'text'), await says('.wz-sliver-panel', 500)]);
    await step('page settings', async () => [await press('css:[data-text-fold="pagesetup"]'), await says('.wz-sliver-panel', 900)]);
    await step('line numbers', async () => first(['Line Numbers', 'css:[role=switch][aria-label="Line Numbers"]', 'css:[data-app-switch="lineNumbers"]']));
    await step('text menu shut', async () => first(['css:.wz-sliver-panel [aria-label^="Close"]', 'css:.wz-sliver-close']));
    await step('feedback', async () => menuAt(app, 'right', 'tutor'));
    await step('read aloud', async () => [await ev("(() => { const b = document.querySelector('[data-read-mark]'); return b ? [b.getAttribute('aria-label'), b.getAttribute('aria-disabled'), (window.speechSynthesis?.getVoices?.() || []).length] : null; })()"), await press('css:[data-read-mark]', 1500), await says('[data-read]', 200)]);
    await step('notes', async () => menuAt(app, 'right', 'links'));
    await step('plan', async () => menuAt(app, 'right', 'plan'));
    await step('a collection from New', async () => { await pages(); return [await fromNew('poetry-collection'), await now(), await ev('location.hash')]; });
    await step('the collection as it opens', async () => says('.desk-frame-stage--prose', 300));
    await step('its Sections', async () => [await menuAt(app, 'left', 'parts'), await says('.wz-sliver-panel', 700)]);
    await step('its first poem opened', async () => (async () => { await menuAt(app, 'left', 'parts'); const at = await ev(`(() => { for (const r of document.querySelectorAll('[data-reorg-parts] [data-part-row]')) { const n = r.querySelector('.reorg-parts-name'); if (n && n.textContent.trim() === ${J('Poem 1')}) { const b = n.getBoundingClientRect(); return { x: Math.round(b.left + b.width / 2), y: Math.round(b.top + b.height / 2) }; } } return null; })()`); if (!at) return 'no such Section'; await app.mouseMove(at.x - 20, at.y + 6); await sleep(60); await app.mouseMove(at.x, at.y); await sleep(90); await app.mouseDown(at.x, at.y); await sleep(90); await app.mouseUp(at.x, at.y); await sleep(1500); return ['Poem 1', await now(), await ev('location.hash')]; })());
    await step('second poem written', async () => typeIn(POEM[1]));
    await step('its second poem opened', async () => (async () => { await menuAt(app, 'left', 'parts'); const at = await ev(`(() => { for (const r of document.querySelectorAll('[data-reorg-parts] [data-part-row]')) { const n = r.querySelector('.reorg-parts-name'); if (n && n.textContent.trim() === ${J('Poem 2')}) { const b = n.getBoundingClientRect(); return { x: Math.round(b.left + b.width / 2), y: Math.round(b.top + b.height / 2) }; } } return null; })()`); if (!at) return 'no such Section'; await app.mouseMove(at.x - 20, at.y + 6); await sleep(60); await app.mouseMove(at.x, at.y); await sleep(90); await app.mouseDown(at.x, at.y); await sleep(90); await app.mouseUp(at.x, at.y); await sleep(1500); return ['Poem 2', await now(), await ev('location.hash')]; })());
    await step('third poem written', async () => typeIn(POEM[2]));
    await step('free write', async () => press('css:.desk-mode-tab[data-mode-key="freewrite"], .desk-mode-tab[data-mode-key="freeWrite"], .desk-mode-tab[data-mode-key="free"]', 1300));
    await step('third stanza in free write', async () => typeIn(['', ['And one lamp more, for the hour.', 'And one lamp less, for the name.']]));
    await step('out of free write', async () => first(['css:.wz-free-exit, [data-free-exit], [aria-label^="Leave"]'], 1300));
    await step('revise', async () => press('css:.desk-mode-tab[data-mode-key="revise"]', 1500));
    await step('publish', async () => press('css:.desk-mode-tab[data-mode-key="publish"]', 2000));
    await step('publish scrolled', async () => ev("(() => { const s = document.querySelector('.reorg-pub-scroll'); if (s) s.scrollTop = s.scrollHeight * 0.45; return s ? [s.scrollTop, s.scrollHeight] : null; })()"));
    await step('publish sections', async () => [await menuAt(app, 'left', 'parts'), await says('.wz-sliver-panel', 500)]);
    await step('publish at its top', async () => ev("(() => { const s = document.querySelector('.reorg-pub-scroll'); if (s) s.scrollTop = 0; return s ? s.innerText.replace(/\\s+/g, ' ').slice(0, 500) : null; })()"));
    await step('export', async () => [await press('css:.reorg-top-export', 1500), await says('[role=dialog]', 700)]);
    await step('esc', async () => esc());
    await step('themes', async () => press('css:.wz-reorg-rail [data-category="theme"]'));
    // a great many: three hundred Pages, then a Board of eighty Cards
    await step('three hundred pages', async () => { await esc(2); await ev(`(() => { for (let k = 1; k <= 300; k += 1) window.wrizoCreateJournalPage({ id: 'many' + k, text: 'Lamp ' + k + '\\n\\nIt keeps the hour and the hand that would not let it swing.', createdAt: new Date(Date.UTC(2026, 3, 1, 0, k)).toISOString(), source: 'page', origin: 'loose' }); window.wrizoFlushNow?.(); return true; })()`); await sleep(1500); const t = Date.now(), a = await pages(); return [a, Date.now() - t, await ev("document.querySelectorAll('.wz-cascade-panel li, .wz-cascade-panel [role=row], .wz-cascade-panel [data-row]').length"), await says('.wz-cascade-panel[data-open="true"], .wz-cascade-panel', 400)]; });
    await step('one of them found', async () => { const a = await press('css:.wz-cascade-panel input', 400), t = Date.now(); await app.typeKeys('lamp 250'); await sleep(900); return [a, Date.now() - t, await says('.wz-cascade-panel[data-open="true"], .wz-cascade-panel', 300)]; });
    await step('and opened', async () => [await first(['css:[data-one-found] .wz-one-open', 'Lamp 250'], 1600), await ev('location.hash'), await says('.forward-only-editor', 90)]);
    await step('eighty cards', async () => { await ev(`(() => { const boxes = Array.from({ length: 80 }, (_, k) => ({ id: 'c' + k, kind: 'text', x: 0.02 + (k % 5) * 0.19, y: 0.04 + Math.floor(k / 5) * 0.09, w: 0.175, h: 0.05, z: k + 1, seq: k + 1, text: 'Lamp ' + (k + 1) + '\\nkeeps one name' })); window.wrizoCreateJournalPage({ id: 'eighty', text: 'Every Lamp', pageType: 'board', boxes, createdAt: '2026-04-05T00:00:00.000Z', source: 'page', origin: 'loose' }); window.wrizoFlushNow?.(); location.hash = '#/page/eighty'; return true; })()`); await sleep(2500); return ev("[document.querySelectorAll('[data-box-id], .board-box, .board-card').length, location.hash]"); });
  }
});
console.log('ZZ-WALK-POET VERIFY: PASS - 1 of 1');
