// W3 / W11a PART 2 - THE LIVE APP (a box turn). PART 1 (guided-w3.mjs) proved the modules and the sources browserless; this proves what only a browser can: the placeholder is a pseudo-element of
// the real card, the "?" sits at the end of the real title, the popover is anchored, Esc returns focus, "more" stages and sends nothing, the first keystroke hides the question and the question
// comes back when the words go, the page does not move - in Arbor and in Flux.
//
// AUTHORED BROWSERLESS (not yet run on the box): the first box turn is its first run; any failure there is the harness's or the build's, and is read as such before either is touched.
//
// Run: node scripts/harness/guided-w3-part2.mjs [outDir]      (box turn, through scripts/box-take.mjs; with outDir it also writes the eight frames Fable clears: a dealt Three-Act and the "?" open,
//                                                              Arbor and Flux, dark and light page tone)
import { openDoorFor, behindDoors } from './presets-b/board-door.mjs';
import fs from 'node:fs';
import path from 'node:path';
const out = process.argv[2] || null;
if (out) fs.mkdirSync(out, { recursive: true });
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
process.env.WS_PLACE = '1';
const { withHarness } = await import('../runtime-verify.mjs');

await withHarness(async (app) => {
  const q = (js) => app.evalJs(js);
  const waitSoft = async (expr, opts) => { try { await app.waitFor(expr, opts); return true; } catch { return false; } };
  const shot = async (name) => { if (out) fs.writeFileSync(path.join(out, `${name}.png`), Buffer.from(await app.screenshot(), 'base64')); };
  const point = (sel) => q(`(() => { const b = document.querySelector(${JSON.stringify(sel)}); if (!b) return null; const r = b.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()`);
  const click = async (sel) => { const p = await point(sel); if (!p) return false; await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await sleep(50); await app.mouseUp(p.x, p.y); await sleep(350); return true; };
  const boxes = () => q('window.wrizoBoard()');
  const cardIds = async () => (await boxes()).filter((b) => b.kind === 'text').map((b) => b.id);

  // fresh app, the theme and page tone set, one empty board homed in a project, opened
  const fresh = async (theme, tone) => {
    await app.emulateDpr(1, 1400, 900);
    await app.goto('/');
    await q("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4');");
    await app.reload();
    await waitSoft("!!document.querySelector('.wz-arrival')", { label: 'front door' });
    await waitSoft("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 14000 });
    await sleep(600);
    await q(`window.wrizoTheme && window.wrizoTheme.set('${theme}')`);
    await q(`window.wrizoThemePrefs && window.wrizoThemePrefs.set({ page: '${tone}' })`);
    await sleep(400);
    await q(`(() => { const p = window.wrizoCreateProject('Guided W3', 'creative'); window.__gw3Project = p.id; window.wrizoCreateJournalPage({ id: 'gw3-board', text: 'Guided board', pageType: 'board', projectId: p.id, boxes: [], origin: 'project', source: 'page' }); window.wrizoFlushNow(); })()`);
    await sleep(400);
    await q("location.hash = '#/page/gw3-board'");
    await waitSoft("!!document.querySelector('.board-canvas')", { label: 'board' });
    await sleep(700);
  };
  const NEWVIEW = "!!document.querySelector('[data-new-window][data-view=\"board\"]')";
  // the deal, through the empty board's own Presets door and the wizard (the writer's path)
  const dealThreeAct = async () => {
    const door = await click(".wz-beginnings[data-beginnings=board] .wz-beginning[data-beginning='loadDeck']");
    // SUCCESSOR (TUTOR-B, Dec 26: the door opens New's own view, and the wizard comes only for the preset's question). As it stood:
    //> const wiz = await waitSoft("!!document.querySelector('.deck-wizard-dialog')", { label: 'wizard', timeout: 5000 });
    const wiz = await waitSoft(NEWVIEW, { label: 'New view', timeout: 5000 });
    await q(openDoorFor('three-act'));   // PRESETS-B, Dec 4: a Board's picker stands as doors (Fable, Dec 4, 5:05 pm), so a card is there only once its door is open
    await q("document.querySelector('[data-deck-id=\"three-act\"]')?.click()"); await sleep(400);
    await q("document.querySelector('[data-option-id=\"novel\"]')?.click()"); await sleep(900);
    return { door, wiz };
  };

  for (const theme of ['plateau', 'flux']) {
    for (const tone of ['dark', 'light']) {
      const T = `${theme === 'plateau' ? 'Arbor' : 'Flux'} ${tone}`;
      const full = tone === 'dark';   // the assertions run once per theme; the light leg is for the frames
      await fresh(theme, tone);
      const d = await dealThreeAct();
      const ids = await cardIds();
      if (full) ok(`[${T}] a Three-Act (Novel) is dealt from the empty board's Presets door`, d.door && d.wiz && ids.length === 9, JSON.stringify(d));
      // SUCCESSOR (FIX, Jan 1; Fable, 3:22 pm: the "?" on a shaped Board was meant to go). Three-Act stands in a shape (L137): the guide at the Board's foot asks, and its Notes say their names alone.
      if (full) {
        await q("(() => { window.__ai = []; const f = window.fetch; window.fetch = function (u, o) { try { const url = String((u && u.url) || u); if (/tutor|chat/i.test(url)) window.__ai.push({ m: String((o && o.method) || (u && u.method) || 'GET').toUpperCase(), u: url, b: !!((o && o.body) || (u && u.body)) }); } catch (e) {} return f.apply(this, arguments); }; })()");
        const guide = () => q("(() => { const g = document.querySelector('.wz-guide'); if (!g) return null; const p = g.querySelector('.wz-guide-ask > p'); return { name: g.querySelector('h4')?.textContent, ask: (p && p.firstChild && p.firstChild.textContent) || '', eg: !!g.querySelector('.wz-guide-eg'), said: g.querySelector('.wz-guide-said')?.textContent || '', marks: [...document.querySelectorAll('.board-step-help')].filter((b) => getComputedStyle(b).display !== 'none').length, asked: [...document.querySelectorAll('.board-box .board-text')].filter((f) => !['none', 'normal'].includes(getComputedStyle(f, '::after').content)).length }; })()");
        const hook = (await boxes()).find((b) => b.deckStep && b.deckStep.step === 'hook');
        const g1 = await guide();
        await shot(`three-act-guide-${theme === 'plateau' ? 'arbor' : 'flux'}-${tone}`);
        ok(`[${T}] on the shaped Board the guide at its foot holds the step's name and its one question; no Note paints a question or wears a "?"`, !!g1 && g1.name === 'Hook' && !!hook && g1.ask === hook.prompt && g1.marks === 0 && g1.asked === 0, JSON.stringify({ g1, prompt: hook && hook.prompt }));
        const egPressed = await click('.wz-guide-eg'); const g2 = await guide();
        ok(`[${T}] its example stands behind "Example": not shown until it is pressed, and then it is the step's own`, !!g1 && g1.eg && g1.said === '' && egPressed && !!g2 && /dead man is dead/.test(g2.said), JSON.stringify({ before: g1 && g1.said, after: g2 && g2.said }));
        await click('.wz-guide-x'); const shut = await q("({ gone: !document.querySelector('.wz-guide'), back: !!document.querySelector('[data-guide-back]') })");
        await click('[data-guide-back]'); const g3 = await guide();
        ok(`[${T}] shut, the guide comes back by one press`, shut.gone && shut.back && !!g3 && g3.name === 'Hook', JSON.stringify({ shut, name: g3 && g3.name }));
        await click('.wz-guide-next'); await sleep(500);
        const ai = await q('window.__ai');
        ok(`[${T}] asking, showing the example, shutting, bringing back and going on send nothing to any AI`, Array.isArray(ai) && ai.every((c) => c.m === 'GET' && c.u.endsWith('/api/tutor/notes') && !c.b), JSON.stringify(ai));
      }
      // The "?" is for a dealt Note of a Board that is not shaped. One Note is taken off, eight are no Three-Act's shape, and the old rows below read that Board.
      await q("window.wrizoPatchEntry('gw3-board', { boxes: window.wrizoBoard().slice(0, -1) })");
      await app.reload();
      await waitSoft("!document.querySelector('.wz-splash')", { label: 'splash gone again', timeout: 14000 });
      await waitSoft("!!document.querySelector('.board-text')", { label: 'the eight Notes', timeout: 8000 });
      await sleep(900);

      // THE PLACEHOLDER: a pseudo-element of the card face, never text
      const face = await q(`(() => [...document.querySelectorAll('.board-box .board-text')].map((f) => { const cs = getComputedStyle(f, '::after'); return { prompt: f.getAttribute('data-prompt'), content: cs.content, color: cs.color, text: f.textContent }; }))()`);
      if (full) {
        // SUCCESSOR (FIX, Jan 1: the "?" rows read the Board with one Note taken off). The old line:
        //> ok(`[${T}] every dealt card face wears its question as data-prompt, painted by ::after`, face.length === 9 && face.every((f) => f.prompt && f.content === JSON.stringify(theme === 'flux' ? `> ${f.prompt} ▮` : f.prompt)), JSON.stringify(face[0]));
        ok(`[${T}] every dealt card face wears its question as data-prompt, painted by ::after`, face.length === 8 && face.every((f) => f.prompt && f.content === JSON.stringify(theme === 'flux' ? `> ${f.prompt} ▮` : f.prompt)), JSON.stringify(face[0]));
        ok(`[${T}] the question is NOT in the card's text (textContent is the stored title line only)`, face.every((f) => !f.text.includes(f.prompt)) && face.every((f) => !/\n./.test(f.text.trim())), JSON.stringify(face[0] && face[0].text));
        ok(`[${T}] the question's colour is ${theme === 'plateau' ? "Arbor's olive (#4F5730)" : 'the Flux readout meta cyan (#8FD6EE)'}, never the frame's #8f9a58`, theme === 'plateau' ? face[0].color === 'rgb(79, 87, 48)' : face[0].color === 'rgb(143, 214, 238)', face[0].color);
        const stored = await boxes();
        ok(`[${T}] stored: every dealt card has an EMPTY body, a prompt and deckStep { deck, step }; the prompt is not in the text`, stored.filter((b) => b.kind === 'text').every((b) => /^[^\n]+\n$/.test(b.text) && typeof b.prompt === 'string' && b.deckStep && b.deckStep.deck === 'three-act' && !b.text.includes(b.prompt)), JSON.stringify(stored[0]));
      }
      await shot(`three-act-${theme === 'plateau' ? 'arbor' : 'flux'}-${tone}`);

      // THE "?" at the title's end
      const g = await q(`(() => [...document.querySelectorAll('.board-box')].filter((b) => b.querySelector('.board-step-help')).map((b) => {
        const btn = b.querySelector('.board-step-help'); const face = b.querySelector('.board-text'); const cr = b.getBoundingClientRect(); const br = btn.getBoundingClientRect();
        const first = face.firstChild; let right = null, top = null, h = null;
        const w = document.createTreeWalker(face, NodeFilter.SHOW_TEXT); const title = (face.textContent.split('\\n')[0] || '').length;
        let remaining = title, node = null, off = 0; while (w.nextNode()) { const n = w.currentNode; if (n.data.length >= remaining) { node = n; off = remaining; break; } remaining -= n.data.length; }
        if (node && off > 0) { const r = document.createRange(); r.setStart(node, off - 1); r.setEnd(node, off); const rr = r.getBoundingClientRect(); right = rr.right; top = rr.top; h = rr.height; }
        return { inside: br.left >= cr.left && br.right <= cr.right + 1 && br.top >= cr.top - 1 && br.bottom <= cr.bottom, afterTitle: right !== null && br.left >= right - 1, onTitleLine: top !== null && br.top + br.height / 2 >= top - 2 && br.top + br.height / 2 <= top + h + 2, text: btn.textContent.trim(), first: !!first, clear: (() => { const g = document.createRange(); g.selectNodeContents(face); return [...g.getClientRects()].every((q) => q.right <= br.left + 1 || q.left >= br.right - 1 || q.bottom <= br.top + 1 || q.top >= br.bottom - 1); })(), corner: cr.right - br.right < 14 && cr.bottom - br.bottom < 14 };
      }))()`);
      if (full) {
        // SUCCESSOR (FIX, Jan 1: eight Notes). The old line:
        //> ok(`[${T}] every dealt card carries the "?" (${theme === 'flux' ? '[?]' : '?'}) after the end of its title, on the title's line, inside the card`, g.length === 9 && g.every((x) => x.inside && x.afterTitle && x.onTitleLine && x.text === (theme === 'flux' ? '[?]' : '?')), JSON.stringify(g[0]));
        // SUCCESSOR (Fable, Jan 1, 2027: a name that takes the whole line of its note had the "?" on its last letters; there it has the note's lower right corner). The old line, verbatim:
        //> ok(`[${T}] every dealt card carries the "?" (${theme === 'flux' ? '[?]' : '?'}) after the end of its title, on the title's line, inside the card`, g.length === 8 && g.every((x) => x.inside && x.afterTitle && x.onTitleLine && x.text === (theme === 'flux' ? '[?]' : '?')), JSON.stringify({ n: g.length, off: g.filter((x) => !(x.inside && x.afterTitle && x.onTitleLine)), one: g[0] }));
        ok(`[${T}] every dealt card carries the "?" (${theme === 'flux' ? '[?]' : '?'}) after the end of its title, on the title's line, or in its lower right corner where the title takes the whole line; inside the card, and never on a letter`, g.length === 8 && g.every((x) => x.inside && x.clear && ((x.afterTitle && x.onTitleLine) || x.corner) && x.text === (theme === 'flux' ? '[?]' : '?')) && g.filter((x) => x.afterTitle && x.onTitleLine).length >= 7, JSON.stringify({ n: g.length, off: g.filter((x) => !(x.inside && x.clear && ((x.afterTitle && x.onTitleLine) || x.corner))), one: g[0] }));
      }

      if (full) {
        // THE PAGE IS PRIMARY: the popover moves nothing
        const rectsBefore = await q("(() => { const c = document.querySelector('.board-canvas').getBoundingClientRect(); const k = document.querySelector('.board-box').getBoundingClientRect(); return [c.left, c.top, c.width, c.height, k.left, k.top, k.width, k.height].map(Math.round); })()");
        const opened = await click('.board-box .board-step-help');
        const pop = await q(`(() => { const p = document.querySelector('.board-step-pop'); const b = document.querySelector('.board-box .board-step-help'); if (!p) return null; const pr = p.getBoundingClientRect(); const br = b.getBoundingClientRect(); return { text: p.textContent, below: pr.top >= br.bottom, arrowUnder: Math.abs(pr.left + 28 - (br.left + br.width / 2)) <= 3 || pr.left <= 9 || pr.right >= innerWidth - 9, focusMore: document.activeElement && document.activeElement.classList.contains('board-step-pop-more'), expanded: b.getAttribute('aria-expanded'), dialog: p.getAttribute('role') }; })()`);
        await shot(`three-act-help-${theme === 'plateau' ? 'arbor' : 'flux'}-${tone}`);
        ok(`[${T}] the "?" opens a popover ANCHORED at it: the step's name, one sentence, one example, and "more -> ${theme === 'flux' ? 'Operator' : 'Tutor'}"; focus moves to "more"`,
          opened && !!pop && pop.dialog === 'dialog' && pop.below && pop.arrowUnder && pop.focusMore && pop.expanded === 'true' && /first image or line/.test(pop.text) && /dead man is dead/.test(pop.text) && pop.text.toLowerCase().includes(theme === 'flux' ? 'more' : 'more') && pop.text.includes(theme === 'flux' ? 'Operator' : 'Tutor'), JSON.stringify(pop));
        const ex = await q("(() => { const e = document.querySelector('.board-step-pop-x'); if (!e) return null; const cs = getComputedStyle(e); return { family: cs.fontFamily, style: cs.fontStyle }; })()");
        ok(`[${T}] the popover's example line wears ${theme === 'flux' ? "Flux's own type (Chakra Petch, upright)" : "Arbor's italic serif"}`, !!ex && (theme === 'flux' ? /Chakra Petch/.test(ex.family) && ex.style === 'normal' : ex.style === 'italic'), JSON.stringify(ex));
        const rectsOpen = await q("(() => { const c = document.querySelector('.board-canvas').getBoundingClientRect(); const k = document.querySelector('.board-box').getBoundingClientRect(); return [c.left, c.top, c.width, c.height, k.left, k.top, k.width, k.height].map(Math.round); })()");
        ok(`[${T}] PAGE IS PRIMARY: the board canvas and the card do not move or resize while the popover is open`, JSON.stringify(rectsBefore) === JSON.stringify(rectsOpen), JSON.stringify({ rectsBefore, rectsOpen }));
        await app.key('Escape'); await sleep(250);
        const afterEsc = await q("({ gone: !document.querySelector('.board-step-pop'), focusOnGlyph: !!document.activeElement && document.activeElement.classList.contains('board-step-help') })");
        ok(`[${T}] Esc closes the popover and RETURNS focus to the "?"`, afterEsc.gone && afterEsc.focusOnGlyph, JSON.stringify(afterEsc));

        // MORE: stages an ask in the Tutor's composer and sends nothing
        // SUPERSEDED (L9, the Tutor's notes on file: opening the drawer now READS the notes, GET /api/tutor/notes, which the old count of every /tutor|chat/ request took for a send); original, verbatim:
        //   await q("window.__tutorCalls = 0; const f = window.fetch; window.fetch = function (u) { try { if (/tutor|chat/i.test(String(u && u.url || u))) window.__tutorCalls += 1; } catch (e) {} return f.apply(this, arguments); };");
        //   ... calls: window.__tutorCalls ... staged.calls === 0
        // Now every such request is recorded with its method and whether it carries a body. "Sends nothing" = none of them is anything but a bodyless GET of the notes.
        await q(`window.__tutorCalls = []; const f = window.fetch; window.fetch = function (u, o) { try { const url = String(u && u.url || u); if (/tutor|chat/i.test(url)) window.__tutorCalls.push({ m: String((o && o.method) || (u && u.method) || 'GET').toUpperCase(), u: url, b: !!(o && o.body) }); } catch (e) {} return f.apply(this, arguments); };`);
        await click('.board-box .board-step-help');
        await click('.board-step-pop-more'); await sleep(700);
        const staged = await q("({ popGone: !document.querySelector('.board-step-pop'), open: document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') === 'true', value: document.querySelector('.wz-tutor-convo-input')?.value, calls: window.__tutorCalls, focus: document.activeElement && document.activeElement.classList.contains('wz-tutor-convo-input') })");
        const sent = (staged.calls || []).filter((c) => !(c.m === 'GET' && c.u.endsWith('/api/tutor/notes') && !c.b));
        ok(`[${T}] "more" STAGES "What does Hook do?" in the Tutor composer (drawer opened, caret there) and sends NOTHING`, staged.popGone && staged.open && staged.value === 'What does Hook do?' && Array.isArray(staged.calls) && sent.length === 0, JSON.stringify(staged));
        console.log(`      [${T}] tutor requests seen after "more": ${JSON.stringify(staged.calls)}`);
        await app.key('Escape'); await sleep(300);

        // THE FIRST KEYSTROKE hides the question; deleting the words brings it back
        const ps = await point('.board-box .board-text');
        await app.doubleClick(ps.x, ps.y);
        await waitSoft("!!document.querySelector('.board-popup-editor')", { label: 'popup', timeout: 5000 });
        const pre = await q("(() => { const e = document.querySelector('.board-popup-editor'); return { empty: e.getAttribute('data-body-empty'), has: !!e.getAttribute('data-prompt'), content: getComputedStyle(e, '::after').content }; })()");
        await q("document.querySelector('.board-popup-editor').focus()");
        await app.typeKeys('She waits');
        await sleep(300);
        const post = await q("(() => { const e = document.querySelector('.board-popup-editor'); return { empty: e.getAttribute('data-body-empty'), content: getComputedStyle(e, '::after').content }; })()");
        ok(`[${T}] in the card pop-up the question shows while the body is empty and the FIRST keystroke hides it`, pre.empty === 'true' && pre.has && pre.content !== 'none' && post.empty === 'false' && post.content === 'none', JSON.stringify({ pre, post }));
        await q("document.querySelector('.board-popup-done').click()"); await sleep(400);
        const hid = await q("(() => { const f = document.querySelector('.board-box .board-text'); return { attr: f.getAttribute('data-prompt'), text: f.textContent }; })()");
        const kept = (await boxes()).find((b) => b.deckStep && b.deckStep.step === 'hook');
        ok(`[${T}] on the face the question is gone once the card has words; the stored card keeps its prompt and deckStep and holds the writer's words as its body`, hid.attr === null && /She waits/.test(hid.text) && !!kept && !!kept.prompt && /^Hook\nShe waits/.test(kept.text), JSON.stringify({ hid, kept: kept && kept.text }));
        const ps2 = await point('.board-box .board-text');
        await app.doubleClick(ps2.x, ps2.y);
        await waitSoft("!!document.querySelector('.board-popup-editor')", { label: 'popup again', timeout: 5000 });
        await q("document.querySelector('.board-popup-editor').focus()");
        for (let i = 0; i < 9; i++) await app.key('Backspace');
        await sleep(300);
        await q("document.querySelector('.board-popup-done').click()"); await sleep(400);
        const back = await q("document.querySelector('.board-box .board-text').getAttribute('data-prompt')");
        ok(`[${T}] delete the words and the question returns ("a card with no words still shows its question")`, !!back, String(back));
      }
      if (!full) {   // the light-tone frame of the question mark open (the assertions ran on the dark leg)
        await click('.board-box .board-step-help');
        await shot(`three-act-help-${theme === 'plateau' ? 'arbor' : 'flux'}-${tone}`);
        await app.key('Escape'); await sleep(250);
      }
    }
  }

  // THE LONG-QUESTION BOARDS: the narrowest cards carry the longest questions (the Fifteen Beats: four columns; Scene-Sequel with five scenes: five columns). The question is a placeholder INSIDE the card -
  // it must not overflow the card face, grow the card into its neighbour, or push anything: no face scrolls, no two cards overlap, and no stored card grew past its dealt height.
  for (const theme of ['plateau', 'flux']) {
    for (const [deckId, optionId, tag] of [['feature-screenplay', 'feature', 'beats'], ['scene-sequel', 'five', 'scenes']]) {
      const T = (theme === 'plateau' ? 'Arbor' : 'Flux') + ' ' + deckId;
      await fresh(theme, 'dark');
      await click(".wz-beginnings[data-beginnings=board] .wz-beginning[data-beginning='loadDeck']");
      await waitSoft(NEWVIEW, { label: 'New view (long)', timeout: 5000 });
      await q(openDoorFor(deckId));
      await q("document.querySelector('[data-deck-id=\"" + deckId + "\"]')?.click()"); await sleep(400);
      await q("document.querySelector('[data-option-id=\"" + optionId + "\"]')?.click()"); await sleep(1100);
      // SUCCESSOR (FIX, Jan 1: a shaped Board paints no question and centres the Note's name in the whole card, so the words themselves are measured against the readout). The old line:
      //> const fit = await q("(() => { const boxes = [...document.querySelectorAll('.board-box')].filter((b) => b.querySelector('.board-text')); const r = boxes.map((b) => b.getBoundingClientRect()); let overlaps = 0; for (let i = 0; i < r.length; i++) for (let j = i + 1; j < r.length; j++) if (r[i].left < r[j].right - 1 && r[j].left < r[i].right - 1 && r[i].top < r[j].bottom - 1 && r[j].top < r[i].bottom - 1) overlaps++; const over = boxes.map((b) => { const f = b.querySelector('.board-text'); return f.scrollHeight - f.clientHeight; }).filter((d) => d > 1); const longest = Math.max(...boxes.map((b) => (b.querySelector('.board-text').getAttribute('data-prompt') || '').length)); const coordClash = boxes.filter((b) => { const c = b.querySelector('.flux-card-coord'); if (!c) return false; const f = b.querySelector('.board-text'); const prevH = f.style.height; f.style.height = 'auto'; const fr = f.getBoundingClientRect(); const contentBottom = fr.top + fr.height - parseFloat(getComputedStyle(f).paddingBottom); f.style.height = prevH; return contentBottom > c.getBoundingClientRect().top + 1; }).length; return { n: boxes.length, overlaps, overflowing: over.length, maxOver: Math.max(0, ...over), longest, coordClash }; })()");
      const fit = await q("(() => { const boxes = [...document.querySelectorAll('.board-box')].filter((b) => b.querySelector('.board-text')); const r = boxes.map((b) => b.getBoundingClientRect()); let overlaps = 0; for (let i = 0; i < r.length; i++) for (let j = i + 1; j < r.length; j++) if (r[i].left < r[j].right - 1 && r[j].left < r[i].right - 1 && r[i].top < r[j].bottom - 1 && r[j].top < r[i].bottom - 1) overlaps++; const over = boxes.map((b) => { const f = b.querySelector('.board-text'); return f.scrollHeight - f.clientHeight; }).filter((d) => d > 1); const longest = Math.max(...boxes.map((b) => (b.querySelector('.board-text').getAttribute('data-prompt') || '').length)); const coordClash = boxes.filter((b) => { const c = b.querySelector('.flux-card-coord'); if (!c) return false; const f = b.querySelector('.board-text'); if (b.closest('.board-canvas[data-shaped]')) { const rg = document.createRange(); rg.selectNodeContents(f); const k = c.getBoundingClientRect(); return [...rg.getClientRects()].some((r) => r.bottom > k.top + 1 && r.top < k.bottom - 1 && r.left < k.right - 1 && r.right > k.left + 1); } let contentBottom; { const prevH = f.style.height; f.style.height = 'auto'; const fr = f.getBoundingClientRect(); contentBottom = fr.top + fr.height - parseFloat(getComputedStyle(f).paddingBottom); f.style.height = prevH; } return contentBottom > c.getBoundingClientRect().top + 1; }); return { who: coordClash.slice(0, 3).map((b) => { const f = b.querySelector('.board-text'); const rg = document.createRange(); rg.selectNodeContents(f); const w = rg.getBoundingClientRect(), k = b.querySelector('.flux-card-coord').getBoundingClientRect(); return [f.textContent.trim(), Math.round(w.left), Math.round(w.bottom), Math.round(k.right), Math.round(k.top)]; }), n: boxes.length, overlaps, overflowing: over.length, maxOver: Math.max(0, ...over), longest, coordClash: coordClash.length }; })()");
      const stored = (await boxes()).filter((b) => b.kind === 'text');
      const grown = stored.filter((b) => b.h > 0.1055).length;   // 0.105 = the dealt height (decks/layout.ts CARD_H)
      ok('[' + T + '] the narrowest cards fit their questions: ' + fit.n + ' cards, none overflows its face (a scroll), none overlaps another, none grew past its dealt height, and (Flux) the question never reaches the own X . Y readout of its card (longest question ' + fit.longest + ' chars)', fit.n === (deckId === 'scene-sequel' ? 30 : 15) && fit.overlaps === 0 && fit.overflowing === 0 && fit.coordClash === 0 && grown === 0, JSON.stringify({ fit, grown }));
      await shot('long-question-' + tag + '-' + (theme === 'plateau' ? 'arbor' : 'flux'));
    }
  }

  // FROM MY PAGES: the writer picks pages in an order; one card per page lands in that order, titled with the page, each GRAFTED to its page (seen where the writer sees a graft: the card's Inputs tab)
  await fresh('plateau', 'dark');
  const seedPages = [['gw3-pg1', 'Mara at the window\nShe watches the ferry light.'], ['gw3-pg2', 'The blue cup\nTheir mother’s.'], ['gw3-pg3', 'Second horn']];   // (JSON carries the newlines into the page)
  await q(`(() => { for (const [id, text] of ${JSON.stringify(seedPages)}) window.wrizoCreateJournalPage({ id, text, projectId: window.__gw3Project, origin: 'project', source: 'page' }); window.wrizoFlushNow(); })()`);
  await q("location.hash = '#/page/gw3-board'"); await sleep(900);
  await click(".wz-beginnings[data-beginnings=board] .wz-beginning[data-beginning='loadDeck']");
  await waitSoft(NEWVIEW, { label: 'New view (pages)', timeout: 5000 });
  await q(openDoorFor('from-my-pages'));
  const inLibrary = await q("!!document.querySelector('[data-deck-id=\"from-my-pages\"]')");
  ok('From my pages is offered in the board door\'s library (this project has pages to pick from)', inLibrary, String(inLibrary));
  await q("document.querySelector('[data-deck-id=\"from-my-pages\"]')?.click()"); await sleep(400);
  const disabledFirst = await q("document.querySelector('.deck-wizard-deal')?.disabled === true");
  await click("[data-page-id='gw3-pg2']"); await click("[data-page-id='gw3-pg1']");
  const nums = await q("[...document.querySelectorAll('.deck-wizard-page-btn')].map((b) => b.getAttribute('data-page-id') + ':' + b.querySelector('.deck-wizard-page-n').textContent)");
  await click('.deck-wizard-deal'); await sleep(900);
  const dealtPages = (await boxes()).filter((b) => b.kind === 'text');
  ok('the page step numbers the picks in the order picked, and Deal is disabled until one is picked', disabledFirst && nums.includes('gw3-pg2:1') && nums.includes('gw3-pg1:2'), JSON.stringify({ disabledFirst, nums }));
  ok('From my pages deals one card per picked page IN THAT ORDER, titled with the page, body empty, a question as its placeholder', dealtPages.length === 2 && dealtPages[0].text === 'The blue cup\n' && dealtPages[1].text === 'Mara at the window\n' && dealtPages.every((b) => b.prompt === 'What does this part do for the whole?' && b.deckStep && b.deckStep.deck === 'from-my-pages'), JSON.stringify(dealtPages.map((b) => b.text)));
  const selId = dealtPages[0].id;
  const selPt = await point('[data-box-id="' + selId + '"] .board-text'); await app.mouseMove(selPt.x, selPt.y); await app.mouseDown(selPt.x, selPt.y); await sleep(60); await app.mouseUp(selPt.x, selPt.y); await sleep(500);
  await q("document.querySelector('.wz-tutor-grip')?.click()"); await sleep(800);
  await q("document.querySelector('#wz-tutor-tab-links')?.click()"); await sleep(700);
  const panel = await q("document.querySelector('.wz-tutor-panel')?.textContent || ''");
  ok('each card is grafted to its own page: the first card\'s Inputs tab names The blue cup and not the other page', /The blue cup/.test(panel) && !/Mara at the window/.test(panel), panel.slice(0, 200));
  const pagesAfter = await q("(() => ['gw3-pg1', 'gw3-pg2', 'gw3-pg3'].map((id) => window.wrizoGetPageText ? window.wrizoGetPageText(id) : null))()");
  void pagesAfter;

  // FROM MY PAGES AS A PRESET (Fable, Oct 23): it is IN the Presets list - first in Arbor - and its picker lists the CURRENT PLACE's pages, so a NEW board (unborn: no row, no pages of its own) works;
  // the cards it deals are grafted once the first box births the board.
  await fresh('plateau', 'dark');
  await q(`(() => { for (const [id, text] of ${JSON.stringify(seedPages)}) window.wrizoCreateJournalPage({ id, text, projectId: window.__gw3Project, origin: 'project', source: 'page' }); window.wrizoFlushNow(); })()`);
  await q("location.hash = '#/page/gw3-board'"); await sleep(900);
  await click('.wz-strip [data-category="plan"]'); await sleep(700);
  // PARKED (PRESETS-B, Dec 4: a Board's four Visual presets stand under their own heading after the decks, with no deck id; Fable, Dec 4, 12:19 and 12:53 am). The original, verbatim:
  //>const presetIds = await q("[...document.querySelectorAll('.wz-sections-preset')].map((b) => b.getAttribute('data-preset'))");
  // PARKED (PRESETS-B, Dec 4: the Boards tab's Presets are the Board's own doors and cards (Fable, Dec 4, 8:32 pm)). The former, verbatim:
  //>const presetIds = await q("[...document.querySelectorAll('.wz-sections-preset[data-preset]')].map((b) => b.getAttribute('data-preset'))");
  const presetIds = await q(behindDoors('.wz-sections[data-kind=boards]'));
  // SUPERSEDED (PRESETS-B items 4-5, Nov 24: 14 decks became 22, the eight new ones appended in the library's order after Business Proposal); original, verbatim:
  // ok('From my pages is in the Presets list, first in Arbor (the pantser\'s door), and the rest keep the library order', presetIds[0] === 'from-my-pages' && presetIds.length === 14 && presetIds[1] === 'three-act', JSON.stringify(presetIds));
  // PARKED (PRESETS-B, Dec 1, the second wave: six decks join the 22; Fable, Dec 1 8:52 pm). The original, verbatim:
  //>ok('From my pages is in the Presets list, first in Arbor (the pantser\'s door), and the rest keep the library order', presetIds[0] === 'from-my-pages' && presetIds.length === 22 && presetIds[14] === 'relationship-map' && presetIds[21] === 'memory-map' && presetIds[1] === 'three-act', JSON.stringify(presetIds));
  // PARKED (PRESETS-B, Dec 4: the Boards tab's Presets are the Board's own doors and cards (Fable, Dec 4, 8:32 pm)). The former, verbatim:
  //>ok('From my pages is in the Presets list, first in Arbor (the pantser\'s door), and the rest keep the library order', presetIds[0] === 'from-my-pages' && presetIds.length === 28 && presetIds[14] === 'relationship-map' && presetIds[21] === 'memory-map' && presetIds[27] === 'stakeholder-map' && presetIds[1] === 'three-act', JSON.stringify(presetIds));
  ok('From my pages is behind a door of the Boards tab\'s Presets, with the whole library of twenty-eight, each once', presetIds.length === 28 && new Set(presetIds).size === 28 && presetIds.includes('from-my-pages'), JSON.stringify(presetIds));
  // PARKED (PRESETS-B, Dec 4: the Boards tab's Presets are the Board's own doors and cards (Fable, Dec 4, 8:32 pm)). The former, verbatim:
  //>await click(".wz-sections-preset[data-preset='from-my-pages']");
  await q(openDoorFor('from-my-pages'));
  await q("document.querySelector('.wz-sections [data-deck-id=from-my-pages]')?.scrollIntoView({ block: 'center' }); null"); await sleep(300);   // the pop-out is short: she scrolls to the card
    await click(".wz-sections [data-deck-id='from-my-pages']");
  await waitSoft("!!document.querySelector('.deck-wizard-dialog')", { label: 'preset wizard', timeout: 6000 });
  // a preset-born board is a DECK (W1: home view Walk), so the deal would land in the Walk, where there is no .board-text to press (train #9's verdict, item 3). The fixture asks for TOOLS' own landing hint, `land=open`: the same address with it added, the wizard reopened.
  // PARKED (Fable, Dec 26, L121's pair): with `land=open` in the address the deal opens as Cards, as that address asks, and the two lines below read the Walk: a plain deal is what they are about. The former, verbatim:
  //>  await q("location.hash = location.hash + (location.hash.includes('?') ? '&' : '?') + 'land=open'"); await sleep(900);
  await waitSoft("!!document.querySelector('.deck-wizard-dialog')", { label: 'preset wizard after land=open', timeout: 6000 });
  const listed = await q("[...document.querySelectorAll('.deck-wizard-page-btn')].map((b) => b.getAttribute('data-page-id'))");
  ok('a NEW board from the preset: the picker lists the current drawer\'s pages (the three, in the writer\'s order) though the board has no row yet', ['gw3-pg1', 'gw3-pg2', 'gw3-pg3'].every((id) => listed.includes(id)), JSON.stringify(listed));
  await click("[data-page-id='gw3-pg3']"); await click("[data-page-id='gw3-pg1']"); await click('.deck-wizard-deal'); await sleep(1200);
  const born = (await boxes()).filter((b) => b.kind === 'text');
  ok('the preset deal births the new board with one card per picked page, in the order picked', born.length === 2 && born[0].text === 'Second horn\n' && born[1].text === 'Mara at the window\n', JSON.stringify(born.map((b) => b.text)));
  // the preset-born board is a DECK: the deal lands in the Walk, and the first card of the Walk is the first card dealt - the Inputs tab reads the card the Walk is on (train #9, item 3: "read the Walk")
  await waitSoft("!!document.querySelector('.walk-card')", { label: 'the Walk after the preset deal', timeout: 6000 }); await sleep(700);
  ok('the preset-born board lands in the Walk on the first dealt card', (await q("document.querySelector('.walk-card')?.getAttribute('data-box-id')")) === born[0].id, 'walk card id');
  // ...then the writer shows it as Open (the device-local "last shown as") and the page reloads onto the canvas: the Inputs tab reads the card SELECTED on the canvas, which is where the graft shows (train #9, item 3).
  await q("window.wrizoFlushNow()");
  await q("(() => { const id = location.hash.split('/page/')[1].split('?')[0]; const m = JSON.parse(localStorage.getItem('wrizo-board-mode') || '{}'); m[id] = 'open'; localStorage.setItem('wrizo-board-mode', JSON.stringify(m)); })()");
  await app.reload(); await waitSoft("!!document.querySelector('.board-text')", { label: 'the canvas after showing it as Open', timeout: 8000 }); await sleep(900);
  { const bp = await point('[data-box-id="' + born[0].id + '"] .board-text'); if (bp) { await app.mouseMove(bp.x, bp.y); await app.mouseDown(bp.x, bp.y); await sleep(60); await app.mouseUp(bp.x, bp.y); await sleep(600); } }
  await q("document.querySelector('.wz-tutor-grip')?.click()"); await sleep(800);
  await q("document.querySelector('#wz-tutor-tab-links')?.click()"); await sleep(900);
  const panel2 = await q("document.querySelector('.wz-tutor-panel')?.textContent || ''");
  ok('...and each is grafted to its page even though the board was born by that same deal: the first card\'s Inputs tab names Second horn, not the other page', /Second horn/.test(panel2) && !/Mara at the window/.test(panel2), panel2.slice(0, 200));
});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : '  -- ' + c.detail}`);
const failed = checks.filter((c) => !c.pass);
console.log(failed.length ? `\nGUIDED-W3 PART 2: FAIL - ${failed.length}/${checks.length}` : `\nGUIDED-W3 PART 2: PASS (${checks.length} checks${out ? '; frames in ' + out : ''})`);
process.exit(failed.length ? 1 : 0);
