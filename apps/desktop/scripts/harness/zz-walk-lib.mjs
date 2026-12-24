// POLISH: A CAMERA, never merged. THE WALK (Fable, Dec 24, 2:12 am): everything new this week, in four themes, day and night, at one width. It writes pictures and says what it could not open.
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
const W = Number(process.env.WALK_W || 1366), H = W === 2560 ? 1250 : 768;
const THEMES = (process.env.WALK_THEMES || 'machina,plateau,flux,nomad').split(',');
const TONES = ['light', 'dark'];
const OUT = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), `walk-dec24-${W}`);
const T = '2026-04-01T00:00:00.000Z';
const card = (id, words, extra = {}) => ({ id, kind: 'text', x: 0.05, y: 0.05, w: 0.2, h: 0.1, z: 1, text: words, updatedAt: T, ...extra });
const def = (id, name, fields = []) => ({ id: `kind-${id}`, kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: T, cardKindDef: { id, name, fields } });
const meta = (k) => ({ id: 'meta-' + k, kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, boardKind: k, updatedAt: T });
const P = (id, words, x, y) => card(id, words, { cardKind: 'person', x, y });
const E = (id, words, y, when) => card(id, words, { cardKind: 'event', y, ...(when ? { fields: { when } } : {}) });
const CAST = [def('person', 'Person', [{ id: 'alsocalled', name: 'Also Called', type: 'text' }]), P('maren', 'Maren Oake\nHarbourmaster. Counts every hull twice. #varn', 0.05, 0.08), P('jory', 'Jory Oake\nMaren’s brother, gone two winters.', 0.32, 0.08), P('hesper', 'Hesper Vale\nKeeps the sluice.', 0.6, 0.08)];
const TIME = [def('event', 'Event', [{ id: 'when', name: 'When', type: 'text' }]), E('abbey', 'The Glass Abbey is founded\nThe first ledger is begun.', 0.05, 'Ledger 371'), E('flood', 'The flood\nLow Hallow goes under.', 0.2, 'Ledger 398'), E('sluice', 'Hesper shuts the sluice', 0.35, 'Ledger 398'), E('home', 'Jory comes home', 0.5)];
const MAP = [meta('map'), card('varn', 'Varn\nA harbour town.', { x: 0.42, y: 0.22, w: 0.14, h: 0.09 }), card('hallow', 'Low Hallow\nUnder water since 398.', { x: 0.16, y: 0.55, w: 0.16, h: 0.09 })];
const SEA = 'Maren Oake counted the hulls at dawn, as her mother had, from the end of the long quay at Varn. Jory had not come home, and Hesper Vale would not say where the sluice key was kept.';
const PARA = (i) => `${SEA} The tide stood ${3 + (i % 4)} hands over the mark and the gulls kept to the warehouse roofs, waiting for the boats.`;
const BODY = [PARA(1), PARA(2), '```figure:table Boats landed by month\n| Month | Boats | Catch |\n| --- | --- | --- |\n| January | 41 | Herring |\n| February | 38 | Cod |\n| March | 52 | Herring and ling |\n```', PARA(3), '```figure:chart bars Barrels salted\nJan | 41\nFeb | 38\nMar | 52\nApr | 77\n```', PARA(4), PARA(5), PARA(6), PARA(7), PARA(8)].join('\n');
const SETUP = { margins: 'normal', lineSpacing: 1.6, pageNumbers: { on: true, placement: 'bottom-center' }, headers: { on: true, text: 'The Salt Road' }, footers: { on: true, text: 'Draft 2' } };
const missed = [];
let shots = 0;
try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    fs.mkdirSync(OUT, { recursive: true });
    const until = async (js, ms = 12000) => { try { await app.waitFor(js, { label: js.slice(0, 40), timeout: ms }); return true; } catch { return false; } };
    for (const theme of THEMES) for (const tone of TONES) {
      const tag = `${theme}-${tone}`;
      const shot = async (name) => { try { const s = await app.cdp('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(OUT, `${name}__${tag}.png`), Buffer.from(s.data, 'base64')); shots += 1; } catch (e) { missed.push(`${tag} ${name}: no picture`); } };
      // a real press at the middle of the first visible match; false when there is none
      const press = async (sel, wait = 900) => {
        const pt = await ev(`(() => { const b = [...document.querySelectorAll(${J(sel)})].find((e) => e.getBoundingClientRect().width > 0); if (!b) return null; b.scrollIntoView({ block: 'nearest' }); const r = b.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()`);
        if (!pt) return false;
        await app.mouseDown(pt.x, pt.y); await sleep(50); await app.mouseUp(pt.x, pt.y); await sleep(wait);
        return true;
      };
      const need = async (sel, label, wait) => { const got = await press(sel, wait); if (!got) missed.push(`${tag} ${label}: no ${sel}`); return got; };
      const esc = async () => { await app.key('Escape'); await sleep(500); };
      const go = async (hash, sel, wait = 1600) => { await ev("location.hash = '#/'; null"); await sleep(250); await ev(`location.hash = ${J(hash)}; null`); const got = await until(`!!document.querySelector(${J(sel)})`); if (!got) missed.push(`${tag} ${hash}: no ${sel}`); await sleep(wait); await app.mouseMove(3, 3); return got; };
      try {
        await app.emulateDpr(1, W, H);
        await app.goto('/');
        await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5');
          localStorage.setItem('wrizo-theme-prefs', ${J(J({ voice: 'serif', page: tone, fade: 'on' }))}); localStorage.setItem('wrizo-theme', ${J(theme)}); ${theme === 'nomad' ? "localStorage.setItem('wrizo-nomad', '1');" : ''} null`);
        await app.reload();
        await until("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoTheme && !document.querySelector('.wz-splash')", 30000);
        await ev(`(() => { const W = window; const drawer = W.wrizoCreateDrawer('The Salt Road'), set = W.wrizoCreateProject('Chapters', 'creative'); W.wrizoSetProjectDrawer(set.id, drawer.id);
          const make = (e, i) => W.wrizoCreateJournalPage({ ...e, projectId: set.id, createdAt: '${T}', origin: 'project', source: 'page', orderIndex: i });
          make({ id: 'page-road', text: ${J(BODY)} }, 0); W.wrizoPatchEntry('page-road', { pageSettings: { ...${J(SETUP)}, name: 'The Harbour' } });
          make({ id: 'page-toc', text: '' }, 1); W.wrizoPatchEntry('page-toc', { pageSettings: { ...${J(SETUP)}, name: 'Table of Contents' } });
          make({ id: 'page-two', text: ${J(PARA(9) + '\n' + PARA(10))} }, 2); W.wrizoPatchEntry('page-two', { pageSettings: { ...${J(SETUP)}, name: 'The Sluice' } });
          make({ id: 'board-cast', pageType: 'board', text: 'People', boxes: ${J(CAST)} }, 3);
          make({ id: 'board-time', pageType: 'board', text: 'Timeline', boxes: ${J(TIME)} }, 4);
          make({ id: 'board-map', pageType: 'board', text: 'Map', boxes: ${J(MAP)} }, 5);
          make({ id: 'board-bare', pageType: 'board', text: 'New Land', boxes: ${J([meta('map')])} }, 6);
          localStorage.setItem('wrizo-mode-page-page-road', 'revise'); W.wrizoFlushNow(); return true; })()`);
        await ev(`history.replaceState(null, '', '/?reorg=1&plans=1&notes=1${theme === 'nomad' ? '&nomad=1' : ''}#/'); null`);
        await app.reload();
        await until("!!document.querySelector('.wz-arrival') && !document.querySelector('.wz-splash')", 30000);
        await sleep(600);

        // the Page: a table and a chart
        if (await go('#/page/page-road', '.forward-only-editor .md-fig', 2600)) {
          await ev("(() => { const s = document.querySelector('.forward-only-editor .md-fig-head'), sc = document.querySelector('.mode-scroll'); if (s && sc) sc.scrollTop += (s.getBoundingClientRect().top - window.innerHeight * 0.3) / (sc.getBoundingClientRect().height / sc.clientHeight); return true; })()");
          await sleep(900); await shot('page-figures');
          // Publish, then the Export window
          await ev("(() => { const b = [...document.querySelectorAll('button, [role=tab]')].find((x) => x.textContent.trim().toLowerCase() === 'publish'); if (b) b.click(); return !!b; })()");
          if (await until("!!document.querySelector('.reorg-pub .reorg-pub-words')")) {
            await sleep(3500); await shot('publish');
            if (await need('[data-pub-window]', 'export window', 2600)) { await shot('export'); await need('[data-export-way="pdf"] .wz-export-pick', 'export pdf', 3500); await shot('export-pdf'); await esc(); await esc(); }
          } else missed.push(`${tag} publish: no view`);
        }
        // Where Did I Say That?
        if (await go('#/page/page-road', '.forward-only-editor', 1800)) {
          await ev("(() => { const b = [...document.querySelectorAll('button, [role=tab]')].find((x) => x.textContent.trim().toLowerCase() === 'revise'); if (b) b.click(); return !!b; })()"); await sleep(900);
          if (await ev("document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') !== 'true'")) {
            if (theme === 'nomad') { for (const type of ['rawKeyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key: ']', code: 'BracketRight', windowsVirtualKeyCode: 221, modifiers: 2 }); await sleep(1100); }
            else await need('.wz-tutor-grip', 'the Back menu', 1100);
          }
          await need('#wz-tutor-tab-tutor', 'Feedback', 900);
          await shot('feedback');
          if (await need('[data-said-door]', 'Where Did I Say That?', 1600)) {
            await shot('said');
            if (await need('[data-said="list"] [data-said-row]', 'a name in the list', 1600)) await shot('said-name');
          }
        }
        // the Continuity Check, up to its press (nothing is sent)
        await app.reload(); await until("!!document.querySelector('.wz-arrival, .forward-only-editor') && !document.querySelector('.wz-splash')", 30000);
        if (await go('#/page/page-road', '.forward-only-editor', 1800)) {
          if (await ev("document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') !== 'true'")) {
            if (theme === 'nomad') { for (const type of ['rawKeyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key: ']', code: 'BracketRight', windowsVirtualKeyCode: 221, modifiers: 2 }); await sleep(1100); }
            else await need('.wz-tutor-grip', 'the Back menu', 1100);
          }
          await need('#wz-tutor-tab-tutor', 'Feedback', 900);
          if (await need('[data-cc-door]', 'the Continuity Check', 1600)) await shot('continuity');
        }
        // the World room
        if(await go('#/page/page-road', '.forward-only-editor', 1800)) {
          if (await need('[data-world-door]', 'the World door', 2600)) {
            await shot('world');
            if (await need('[data-world-other="timeline"]', 'the World Timeline', 1600)) await shot('world-timeline');
          }
        }
        // a new Map: its doors, then Draw Terrain
        if (await go('#/page/board-bare', '.board-canvas', 2000)) {
          await shot('map-doors');
          if (await need('[data-beginning="terrain"]', 'Draw Terrain', 2200)) { await shot('terrain'); await esc(); }
        }
        // a Map with places, its tray, the Silhouettes
        if (await go('#/page/board-map', '.board-canvas', 2200)) {
          await shot('map');
          if (await need('[data-dice-mark]', 'the dice', 1200)) {
            await shot('dice');
            if (await need('[data-dice-tool="people"]', 'Silhouettes', 1200)) await shot('silhouettes');
          }
        }
        if (await go('#/page/board-cast', '.board-canvas', 1800)) await shot('people-board');
      } catch (e) { missed.push(`${tag}: ${String((e && e.message) || e).slice(0, 200)}`); }
    }
  });
} catch (e) { console.log('HARNESS ERROR', (e && e.stack) || e); missed.push('harness'); }
missed.forEach((m) => console.log('MISSED ' + m));
console.log(shots > 0 ? `\nZZ-WALK-${W}: PASS (1 checks) - ${shots} pictures, ${missed.length} missed` : `\nZZ-WALK-${W}: FAIL - 1/1`);
process.exit(shots > 0 ? 0 : 1);
