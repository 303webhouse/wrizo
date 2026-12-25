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
    await step('plus new', async () => first(['css:[data-one-new]', 'css:.wz-one-new', '+ New', 'New'], 1300));
    await step('what New offers', async () => ev("(document.querySelector('[data-new-window], .wz-newwin, [role=dialog]')?.innerText || '').replace(/\\s+/g, ' ').slice(0, 700)"));
    await step('poem', async () => first(['Poem', 'A Poem', 'Poetry'], 1500));
    await step('what a poem offers', async () => ev("(document.querySelector('[data-new-window], .wz-newwin, [role=dialog]')?.innerText || '').replace(/\\s+/g, ' ').slice(0, 700)"));
    await step('blank poem', async () => { const a = await first(['Blank Poem', 'Blank', 'Free Verse'], 1500); return [a, await ev('location.hash')]; });
    await step('first poem written', async () => typeIn(POEM[0]));
    await step('after the poem', async () => esc());
    await step('draft', async () => press('css:.desk-mode-tab[data-mode-key="draft"]', 1300));
    await step('left menu', async () => menuAt(app, 'left', 'text'));
    await step('page settings', async () => press('css:[data-text-fold="pagesetup"]'));
    await step('line numbers', async () => first(['Line Numbers', 'Number the Lines', 'Line Numbers in the Margin']));
    await step('left menu lower', async () => ev("(() => { const p = document.querySelector('.wz-sliver-panel'); for (const e of [p, ...p.querySelectorAll('*')]) if (e.scrollHeight > e.clientHeight + 20 && /auto|scroll/.test(getComputedStyle(e).overflowY)) e.scrollTop = 9999; return p.innerText.replace(/\\s+/g, ' ').slice(0, 600); })()"));
    await step('sections', async () => menuAt(app, 'left', 'parts'));
    await step('second poem as a section', async () => first(['css:[data-reorg-parts] [data-part-new]', 'New Section', 'New Poem', '+ New Section'], 1500));
    await step('second poem written', async () => typeIn(POEM[1]));
    await step('plan', async () => menuAt(app, 'right', 'plan'));
    await step('notes', async () => menuAt(app, 'right', 'links'));
    await step('feedback', async () => menuAt(app, 'right', 'tutor'));
    await step('read aloud', async () => first(['Read Aloud', 'css:[aria-label^="Read"]']));
    await step('stop reading', async () => first(['Stop', 'Stop Reading', 'Pause']));
    await step('free write', async () => press('css:.desk-mode-tab[data-mode-key="freewrite"], .desk-mode-tab[data-mode-key="freeWrite"], .desk-mode-tab[data-mode-key="free"]', 1300));
    await step('third stanza in free write', async () => typeIn(['', ['And one lamp more, for the hour.', 'And one lamp less, for the name.']]));
    await step('out of free write', async () => esc());
    await step('revise', async () => press('css:.desk-mode-tab[data-mode-key="revise"]', 1500));
    await step('publish', async () => press('css:.desk-mode-tab[data-mode-key="publish"]', 2000));
    await step('publish scrolled', async () => ev("(() => { const s = document.querySelector('.reorg-pub-scroll'); if (s) s.scrollTop = s.scrollHeight * 0.45; return s ? [s.scrollTop, s.scrollHeight] : null; })()"));
    await step('publish sections', async () => menuAt(app, 'left', 'parts'));
    await step('export', async () => press('css:.reorg-top-export', 1500));
    await step('esc', async () => { for (const type of ['rawKeyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }); return 'Esc'; });
    await step('projects', async () => press('css:.wz-reorg-rail [data-category="reorg-projects"]'));
    await step('new for a collection', async () => first(['css:[data-one-new]', '+ New', 'New'], 1300));
    await step('search a collection', async () => { await app.typeKeys('collection'); await sleep(900); return ev("(document.querySelector('[data-new-window], .wz-newwin, [role=dialog]')?.innerText || '').replace(/\\s+/g, ' ').slice(0, 500)"); });
    await step('esc again', async () => { for (let k = 0; k < 3; k += 1) { for (const type of ['rawKeyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }); await sleep(300); } return 'Esc'; });
    await step('themes', async () => press('css:.wz-reorg-rail [data-category="theme"]'));
  }
});
console.log('ZZ-WALK-POET VERIFY: PASS - 1 of 1');
