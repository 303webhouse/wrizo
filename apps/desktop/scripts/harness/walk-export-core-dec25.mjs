// EXPORT'S WALK (Fable, Dec 25, 1:38 pm, "THE WALK": every lane is one writer, from an empty account to a finished thing, with no reload).
// EXPORT is a screenwriter and a student: a script and a paper, each out to Word and PDF, each brought back in. A driver, not a check: it presses what a writer
// would press, keeps a picture of every step, says what stood on screen, and keeps every file that went out. Never joined to any train.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const { withHarness } = await import('../runtime-verify.mjs');

const J = (v) => JSON.stringify(v);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const OUT = process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : path.join(os.tmpdir(), 'walk-out');
const FRAMES = path.join(OUT, 'frames');
const FILES = path.join(OUT, 'files');

export async function walk(look, sizes) {
  const misses = [];
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const until = (cond, label, timeout = 15000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);

    for (const [w, h] of sizes) {
      const tag = `${look}-${w}`;
      let step = 0;
      const summary = () => ev(`(() => {
        const seen = (e) => { const r = e.getBoundingClientRect(); if (!r.width || !r.height || r.bottom <= 0 || r.top >= innerHeight || r.right <= 0 || r.left >= innerWidth) return false; const s = getComputedStyle(e); if (s.visibility === 'hidden' || s.opacity === '0') return false; const h = document.elementFromPoint(Math.min(innerWidth - 1, Math.max(0, r.left + r.width / 2)), Math.min(innerHeight - 1, Math.max(0, r.top + r.height / 2))); return !!h && (e === h || e.contains(h) || h.contains(e)); };
        const name = (e) => (e.getAttribute('aria-label') || e.textContent || e.getAttribute('title') || '').replace(/\\s+/g, ' ').trim().slice(0, 34);
        const dialogs = [...document.querySelectorAll('[role=dialog], [data-export-window], [data-import-file]')].filter(seen).map((d) => d.textContent.replace(/\\s+/g, ' ').trim().slice(0, 420));
        const buttons = [...new Set([...document.querySelectorAll('button, [role=button], a[href], [role=menuitem], [role=tab], [role=radio], [role=option]')].filter(seen).map((e) => name(e) + (e.disabled || e.getAttribute('aria-disabled') === 'true' ? ' (off)' : '')).filter(Boolean))].slice(0, 80);
        const says = [...document.querySelectorAll('[role=status], [role=alert], .wz-toast, [data-toast]')].filter(seen).map((e) => e.textContent.replace(/\\s+/g, ' ').trim().slice(0, 160)).filter(Boolean);
        return { hash: location.hash, dialogs, buttons, says, errors: (window.__errs || []).splice(0) };
      })()`);
      const see = async (name) => {
        step += 1;
        const id = `${tag}-${String(step).padStart(2, '0')}-${name}`;
        const shot = await app.cdp('Page.captureScreenshot', { format: 'png' });
        fs.mkdirSync(FRAMES, { recursive: true });
        fs.writeFileSync(path.join(FRAMES, `${id}.png`), Buffer.from(shot.data ?? shot.result?.data, 'base64'));
        const s = await summary();
        console.log(`SEE ${id} ${s.hash}`);
        for (const d of s.dialogs) console.log(`  DIALOG ${d}`);
        console.log(`  CAN ${s.buttons.join(' | ')}`);
        if (s.says.length) console.log(`  SAYS ${s.says.join(' || ')}`);
        if (s.errors.length) console.log(`  ERRORS ${s.errors.join(' || ')}`);
      };
      const at = (sel, nth = 0) => ev(`(() => { const all = [...document.querySelectorAll(${J(sel)})].filter((e) => { const r = e.getBoundingClientRect(); return r.width && r.height; }); const e = all[${nth}]; if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); const x = r.left + r.width / 2, y = r.top + r.height / 2; const h = document.elementFromPoint(x, y); return { x, y, top: h && (e === h || e.contains(h)) ? '' : (h ? h.tagName + '.' + String(h.className).slice(0, 60) : 'nothing') }; })()`);
      const clickAt = async (p) => { await app.mouseMove(p.x, p.y); await sleep(60); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); };
      const tap = async (sel, { wait = 800, nth = 0, quiet = false } = {}) => {
        let p = null;
        for (let i = 0; i < 20; i += 1) { p = await at(sel, nth); if (p && !p.top) break; if (p) await app.mouseMove(p.x + (i % 2 ? 6 : -6), p.y); await sleep(300); }
        if (!p) { if (!quiet) { misses.push(`${tag}: ${sel} absent`); console.log(`MISS ${sel}: absent`); } return false; }
        if (p.top) console.log(`UNDER ${sel}: ${p.top}`);
        await clickAt(p);
        await sleep(wait);
        return true;
      };
      /** press the first thing on screen whose name is this (a button's words or its label) */
      const tapName = async (re, { wait = 800, within = 'body', quiet = false } = {}) => {
        const p = await ev(`(() => { const re = new RegExp(${J(re.source)}, ${J(re.flags)}); const root = document.querySelector(${J(within)}); if (!root) return null; const all = [...root.querySelectorAll('button, [role=button], a[href], [role=menuitem], [role=tab], [role=radio], [role=option], label')]; for (const e of all) { const n = (e.getAttribute('aria-label') || e.textContent || '').replace(/\\s+/g, ' ').trim(); if (!re.test(n)) continue; const r = e.getBoundingClientRect(); if (!r.width) continue; e.scrollIntoView({ block: 'nearest' }); const q = e.getBoundingClientRect(); const x = q.left + q.width / 2, y = q.top + q.height / 2; const hit = document.elementFromPoint(x, y); if (hit && (e === hit || e.contains(hit))) return { x, y }; } return null; })()`);
        if (!p) { if (!quiet) { misses.push(`${tag}: a press named ${re}`); console.log(`MISS named ${re}`); } return false; }
        await clickAt(p);
        await sleep(wait);
        return true;
      };
      const type = async (text, wait = 300) => { await app.typeKeys(text); await sleep(wait); };
      const enter = () => app.key('Enter');
      // a Page's own save waits two still seconds: read after it
      const entries = async () => { await sleep(2300); return ev("(() => { window.wrizoFlushNow?.(); let all = []; try { all = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]'); } catch {} return all.filter((e) => !e.deletedAt); })()"); };
      const scriptLines = (e) => (e?.script?.scenes ?? []).flatMap((s) => [s.heading, ...s.body].filter(Boolean)).map((x) => [x.t, x.text]);
      const download = async (name, act) => {
        const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'walk-'));
        await app.enableDownloads(dir);
        await act();
        const deadline = Date.now() + 30000;
        while (Date.now() < deadline) {
          await sleep(200);
          const names = fs.readdirSync(dir).filter((x) => !x.endsWith('.crdownload'));
          if (names.length >= 1) {
            await sleep(500);
            const got = names[0], size = fs.statSync(path.join(dir, got)).size;
            const keep = path.join(FILES, tag);
            fs.mkdirSync(keep, { recursive: true });
            fs.copyFileSync(path.join(dir, got), path.join(keep, `${name}__${got}`));
            console.log(`FILE ${tag} ${name}: ${got} (${size} bytes)`);
            return path.join(keep, `${name}__${got}`);
          }
        }
        console.log(`MISS no file for ${name}`);
        misses.push(`${tag}: no file for ${name}`);
        return null;
      };
      const give = async (file) => {
        const doc = await app.cdp('DOM.getDocument', { depth: -1 });
        const node = await app.cdp('DOM.querySelector', { nodeId: doc.root?.nodeId ?? doc.result.root.nodeId, selector: '[data-import-file-input]' });
        const nodeId = node.nodeId ?? node.result?.nodeId;
        if (!nodeId) { console.log('MISS the file chooser'); misses.push(`${tag}: no file chooser`); return false; }
        await app.cdp('DOM.setFileInputFiles', { nodeId, files: [file] });
        await sleep(900);
        if (await ev("!!document.querySelector('.import-binder')")) { console.log(`NOTE asked which project: ${await ev("[...document.querySelectorAll('.import-binder')].map((b) => b.textContent.trim()).join(' | ')")}`); await see('which-project'); await tap('.import-binder', { wait: 1500 }); }
        await until("!!document.querySelector('[data-file-go], [data-file-refused], .wz-import-refused, [role=alert]')", 'a plan or a refusal', 30000);
        await sleep(900);
        return true;
      };
      const mark = () => ev("window.__errs = window.__errs || []; if (!window.__marked) { window.__marked = 1; window.addEventListener('error', (e) => window.__errs.push(String(e.message).slice(0, 200))); window.addEventListener('unhandledrejection', (e) => window.__errs.push('unhandled ' + String(e.reason).slice(0, 200))); const c = console.error.bind(console); console.error = (...a) => { window.__errs.push('console ' + a.map(String).join(' ').slice(0, 200)); c(...a); }; } null");

      // ---- a first visit: nothing on this machine ----
      console.log(`\n===== ${tag} x ${h} =====`);
      await app.emulateDpr(1, w, h);
      await app.goto('/');
      await ev("localStorage.clear(); sessionStorage.clear(); null");
      await app.reload();
      await mark();
      await until("!!document.querySelector('.wz-arrival-write, .wz-home, .forward-only-editor')", 'a first screen', 45000);
      await sleep(2500);
      await see('front-door');
      await tap('.wz-arrival-write', { wait: 2500 });
      await see('after-write');
      if (await ev(`!!document.querySelector('[data-pick-theme="${look}"]')`)) await tap(`[data-pick-theme="${look}"]`, { wait: 2500 });
      else console.log(`NOTE no chooser for ${look}`);
      await ev("window.machina2Clock?.('23:00'); null");
      await see('first-page');
      const firstWords = 'The keeper has not slept since the boat went down. She keeps the lamp turning because it is the one thing left that she can do well. In the morning the harbor master climbs the stairs with a paper in his hand and will not say what it is until she has poured him a cup. It says the light is to be shut. It says she has until spring. She reads it twice and folds it into her coat, and then she goes to trim the wick, because it is nearly dusk, and the boats do not know yet that there is a paper in her pocket about them. ';
      await tap('.forward-only-editor', { wait: 400 });
      await type(firstWords, 2500);
      await see('first-hundred-words');
      // she stays in Free Write after the first words: the way out shows when the mouse moves
      await app.mouseMove(w / 2, h - 60); await sleep(500); await app.mouseMove(w / 2 + 40, h - 80); await sleep(900);
      await see('free-write-mouse');
      if (await tapName(/^Leave Free Write$/i, { quiet: true, wait: 2500 })) await see('left-free-write');
      else { console.log('NOTE no Leave Free Write to press'); await app.key('Escape'); await sleep(2000); await see('after-escape'); }
      if (await ev("!!document.querySelector('.wz-intake-pick')")) {
        await tap('.wz-intake-pick', { wait: 3000 });
        await see('theme-tiles');
        await tap(`[data-tile="${look}"]`, { wait: 4000 });
      }
      await ev("window.machina2Clock?.('23:00'); null");
      await mark();
      await see('after-theme');

      // chrome dissolves while she types and a dissolved press takes no hit: she moves the mouse and waits for it, as these do
      const atEnd = async () => {
        await ev("document.querySelector('.forward-only-editor')?.focus(); null");
        for (const t of ['keyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type: t, key: 'End', code: 'End', windowsVirtualKeyCode: 35, modifiers: 2 });
        await sleep(300);
      };
      const got = {};
      let wrote = [];
      // ---- THE SCREENWRITER: a new script ----
      const openNew = async () => {
        if (await tap('[data-new="window"]', { quiet: true, wait: 1000 })) return true;
        await tap('[data-reorg-rail] [data-category="reorg-docs"]', { quiet: true, wait: 1000 });
        if (await tap('[data-new="window"]', { quiet: true, wait: 1000 })) return true;
        const rail = await ev("[...document.querySelectorAll('[data-reorg-rail] [data-category]')].map((e) => e.getAttribute('data-category') + ':' + (e.getAttribute('aria-label') || e.textContent.trim()))");
        console.log(`RAIL ${J(rail)}`);
        await tapName(/^\+?\s*New\b/i, { quiet: true, wait: 1200 });
        return ev("!!document.querySelector('[data-new-window]')");
      };
      const bringIn = async () => {
        await openNew();
        await tap('[data-new-import]', { wait: 1500 });
        if (await ev("!!document.querySelector('.import-binder')")) { console.log(`NOTE Bring In asked which project: ${await ev("[...document.querySelectorAll('.import-binder')].map((b) => b.textContent.trim()).join(' | ')")}`); await see('which-project'); await tap('.import-binder', { wait: 1500 }); }
        return until("!!document.querySelector('[data-import-open]')", 'Bring In', 10000);
      };
      if (!process.env.WALK_PAPER_ONLY) {
      await openNew();
      await see('new-window');
      await tap('[data-new-tile="script"]', { wait: 2500 });
      await see('new-script');
      if (!(await ev("!!document.querySelector('.script-el')"))) await tapName(/^Screenplay$/i, { quiet: true, wait: 2500 });
      await tap('.script-el', { wait: 500, nth: 0 });
      await see('script-caret');
      await type('int. lighthouse - night'); await enter();
      await type('The lamp turns. Rain runs down the glass.'); await enter();
      await app.key('Tab'); await type('mara'); await enter();
      await type('You left it running.'); await enter();
      await app.key('Tab'); await type('theo'); await app.key('Tab');
      await type('not looking up'); await enter();
      await type('Somebody has to.'); await enter();
      await app.key('Tab'); await app.key('Tab'); await type('cut to:'); await enter();
      await type('ext. rocks - dawn'); await enter();
      await type('A boat lies upside down. Theo does not look at it.'); await enter();
      await app.key('Tab'); await type('ma');
      await see('script-autocomplete');
      await enter();
      await type('Is that hers?', 1500);
      await see('script-typed');
      const after = await entries();
      const script = after.filter((e) => e.pageType === 'script').slice(-1)[0];
      wrote = scriptLines(script);
      console.log(`SCRIPT ${J(wrote)}`);

      // ---- out: PDF, Final Draft, Fountain (there is no Word way for a screenplay) ----
      await tap('[data-top-export]', { wait: 1800 });
      await see('export-script');
      const ways = await ev("[...document.querySelectorAll('[data-export-window] [data-export-way]')].map((e) => e.getAttribute('data-export-way'))");
      console.log(`WAYS script ${J(ways)}`);
      if (await ev("!!document.querySelector('[data-export-window] [data-export-name]')")) {
        await tap('[data-export-window] [data-export-name]', { wait: 300 });
        await app.keyCombo('a'); await type('Lamp House');
      }
      for (const way of ['pdf-page', 'fdx', 'fountain']) {
        if (!ways.includes(way)) continue;
        await tap(`[data-export-way="${way}"] .wz-export-pick`, { wait: 1200 });
        await see(`export-script-${way}`);
        got[way] = await download(`script-${way}`, () => tap('[data-export-go]', { wait: 500 }));
        await sleep(900);
        await see(`export-script-${way}-after`);
        if (!(await ev("!!document.querySelector('[data-export-window]')"))) await tap('[data-top-export]', { wait: 1800 });
      }
      await app.key('Escape'); await sleep(900);
      await see('script-after-export');

      // ---- back in: Final Draft, Fountain, and what she does with the PDF ----
      for (const way of ['fdx', 'fountain', 'pdf-page']) {
        if (!got[way]) continue;
        await bringIn();
        await see(`bring-in-before-${way}`);
        const before = await entries();
        await give(got[way]);
        await see(`bring-in-${way}-plan`);
        if (await ev("!!document.querySelector('[data-file-go]:not([disabled])')")) {
          await tap('[data-file-go]', { wait: 2500 });
          await see(`bring-in-${way}-made`);
          const now = await entries();
          const born = now.filter((e) => !before.some((b) => b.id === e.id));
          for (const e of born) console.log(`BORN ${way}: ${J({ type: e.pageType, name: e.pageSettings?.name ?? null, lines: e.pageType === 'script' ? scriptLines(e) : (e.text || '').slice(0, 400) })}`);
          const back = born.find((e) => e.pageType === 'script');
          console.log(`SAME ${way} ${J(back ? J(scriptLines(back)) === J(wrote) : false)}`);
          if (await tap('[data-file-open-made]', { quiet: true, wait: 2000 })) await see(`bring-in-${way}-opened`);
        }
        await tap('[data-file-close]', { quiet: true, wait: 900 });
        await tap('[data-import-back]', { quiet: true, wait: 1500 });
        await see(`bring-in-${way}-left`);
      }

      }
      // THE STUDENT walks in her own file (walk-export-paper-*-dec25.mjs): both journeys in one file would run past the 15 minutes a file has
      if (process.env.WALK_PAPER_ONLY) {
      // ---- THE STUDENT: a paper ----
      await openNew();
      await tap('[data-new-tile="paper"]', { wait: 2500 });
      await see('new-paper');
      await tap('.forward-only-editor', { wait: 500 });
      await type('Keeping the Light: Why Keepers Stayed');
      const aa = async (sel) => {
        const p = await at(`[data-text-menu] ${sel}`);
        if (!p || p.top) await tap('.wz-sliver-grip', { wait: 1500 });
        return tap(`[data-text-menu] ${sel}`, { wait: 900 });
      };
      await tap('.wz-sliver-grip', { wait: 1200 });
      await see('paper-aa');
      await aa('[data-para-pick="h1"]');
      await see('paper-title-h1');
      await atEnd(); await enter();
      await type('Lighthouse keepers in the nineteenth century were paid badly and watched closely, yet many stayed for decades. This paper asks what held them. ');
      await enter();
      await type('The Work');
      await aa('[data-para-pick="h2"]');
      await atEnd(); await enter();
      await type('A keeper trimmed the wick every four hours. One wrote in his log that ');
      await app.keyCombo('i'); await type('the sea does not keep hours'); await app.keyCombo('i'); await type(', and neither could he.');
      await enter();
      await type('A light that is left to itself is a light that goes out.');
      await aa('[data-format-glyph="quote"]');
      await atEnd(); await enter();
      await type('The pay was small, and the stair was long, and they stayed.', 1500);
      await see('paper-typed');
      // the paper's Style Guide, as a student would set it
      if (!(await at('[data-text-menu] [data-para-pick="h1"]'))) await tap('.wz-sliver-grip', { wait: 1500 });
      await tapName(/Style Guide/i, { quiet: true, within: '[data-text-menu]', wait: 1200 });
      await see('paper-style-guide');
      await tapName(/MLA/, { quiet: true, wait: 1500 });
      await see('paper-mla');
      await app.key('Escape'); await sleep(700);
      // what a student does next: a source, a cite where her caret stands, and a footnote at the end
      await atEnd(); await type(' ');
      await aa('[data-text-cite]');
      await see('paper-cite-drawer');
      if (await tap('[data-cite-new]', { wait: 1800 })) {
        await see('paper-source-new');
        const fields = await ev("[...document.querySelectorAll('[data-card-field]')].filter((e) => e.offsetParent).map((e) => (e.querySelector('dt')?.textContent || '').trim())");
        console.log(`FIELDS ${J(fields)}`);
        for (const [name, value] of [['Author', 'Ada Bell'], ['Title', 'The Keeper at Night'], ['Year', '1874']]) {
          const p = await ev(`(() => { const row = [...document.querySelectorAll('[data-card-field]')].find((e) => e.offsetParent && (e.querySelector('dt')?.textContent || '').trim().toLowerCase().startsWith(${J(name.toLowerCase())})); const input = row?.querySelector('input, textarea, [contenteditable="true"]'); if (!input) return null; input.scrollIntoView({ block: 'nearest' }); const r = input.getBoundingClientRect(); return { x: r.left + Math.min(40, r.width / 2), y: r.top + r.height / 2 }; })()`);
          if (p) { await clickAt(p); await sleep(400); await type(value, 500); } else console.log(`MISS field ${name}`);
        }
        await see('paper-source-filled');
        await app.key('Escape'); await sleep(900);
        await see('paper-source-closed');
        if (await tap('[data-cite-do]', { wait: 1500 })) await see('paper-cited');
      }
      await atEnd();
      await aa('[data-text-first] [data-note-pick="footnote"]');
      await type('Keeper logs are held in the county archive.', 1200);
      await see('paper-footnote');
      await sleep(800);
      const paperNow = (await entries()).filter((e) => e.pageType === 'paper' || e.pageSettings?.guide || /Lighthouse keepers/.test(e.text || '')).slice(-1)[0];
      console.log(`PAPER ${J({ name: paperNow?.pageSettings?.name ?? null, settings: paperNow?.pageSettings ?? null, text: paperNow?.text ?? null, marks: paperNow?.marks ?? null })}`);

      // ---- out: Word and PDF ----
      await tap('[data-top-export]', { wait: 1800 });
      await see('export-paper');
      const pways = await ev("[...document.querySelectorAll('[data-export-window] [data-export-way]')].map((e) => e.getAttribute('data-export-way'))");
      console.log(`WAYS paper ${J(pways)}`);
      for (const way of ['docx', 'pdf']) {
        if (!pways.includes(way)) continue;
        await tap(`[data-export-way="${way}"] .wz-export-pick`, { wait: 1200 });
        await see(`export-paper-${way}`);
        got[`paper-${way}`] = await download(`paper-${way}`, () => tap('[data-export-go]', { wait: 500 }));
        await sleep(900);
        await see(`export-paper-${way}-after`);
        if (!(await ev("!!document.querySelector('[data-export-window]')"))) await tap('[data-top-export]', { wait: 1800 });
      }
      await app.key('Escape'); await sleep(900);

      // ---- back in: the Word file, and what she does with the PDF ----
      for (const way of ['paper-docx', 'paper-pdf']) {
        if (!got[way]) continue;
        await bringIn();
        const before = await entries();
        await give(got[way]);
        await see(`bring-in-${way}-plan`);
        if (await ev("!!document.querySelector('[data-file-go]:not([disabled])')")) {
          await tap('[data-file-go]', { wait: 2500 });
          await see(`bring-in-${way}-made`);
          const born = (await entries()).filter((e) => !before.some((b) => b.id === e.id));
          for (const e of born) console.log(`BORN ${way}: ${J({ type: e.pageType, name: e.pageSettings?.name ?? null, text: e.text, marks: e.marks ?? null, settings: e.pageSettings ?? null })}`);
          if (await tap('[data-file-open-made]', { quiet: true, wait: 2000 })) await see(`bring-in-${way}-opened`);
        }
        await tap('[data-file-close]', { quiet: true, wait: 900 });
        await tap('[data-import-back]', { quiet: true, wait: 1500 });
        await see(`bring-in-${way}-left`);
      }
      }
    }
  }, { label: 'walk-export' });
  console.log(`MISSES ${J(misses)}`);
  console.log(`WALK-EXPORT-DEC25 VERIFY: PASS (${look}: walked; ${misses.length} presses not found)`);
}
