// SESSION TO STORY (build step 3, S2 and S3), as frames to look at. Behind ?plans=1. One screen per file:
//   story-head      a Session Notes Section in Draft: the icon at its head, its name out under the pointer (answers presets-dec6-C12-session-to-story.png)
//   story-box       the box that asks (the same mockup)
//   story-chapter   what Make Chapter leaves: the new Page, empty, The Plan with five questions, the chip and Undo (answers presets-dec6-C13-chapter-from-session.png)
//   story-chapter-mouse  the same, drawn as for a mouse, the pointer resting on the page
//   story-beside    the chip pressed: the notes beside the new Page
//   story-menu      the Section menu with the same icon
//   gh workflow run frames.yml --ref ci/actions-harness -f ref=<sha> -f themes=machina -f widths=1366,1920 -f tones=dark \
//      -f screens_file=apps/desktop/scripts/frames/session-story.mjs -f screens=story-head,story-box,story-chapter,story-beside,story-menu
// A frame is a LOOK (a PNG a person reads), never a verdict: it writes no assertion. Seeded through the app's own seams (window.wrizo*); the switch is the address's ?plans=1.
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);
const click = async (app, sel, wait = 700) => { await app.evalJs(`document.querySelector(${q(sel)})?.click(); null`); await sleep(wait); };
const HEIGHT = { 1366: 768, 1920: 1080 };
const NOTES = [
  'The party reached the Kell bridge at dusk. Brannoc (Dev) wanted to cross at once; Tamsin (Priya) refused until they had scouted the far bank.',
  'Vote: wait for dawn. Rolled badly on the night watch. The Ash Wardens found them at midnight.',
  'Big moment: Tamsin cut the bridge ropes with Brannoc still crossing. The whole table went silent.',
  'Loose ends: the Warden captain knew Tamsin\'s name. Who told him? Next session opens on the far bank, no way back.',
].join('\n\n');

async function settle(app) {
  try { await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }); } catch { /* the frame shows what is there */ }
  await sleep(1100);
  // the mockups (C12, C13) are the night room: chosen on the document, so a frame never depends on the hour it runs
  await app.evalJs("document.documentElement.setAttribute('data-room', 'dark'); null");
  await sleep(400);
}
async function session(app, ctx) {
  const width = ctx?.width || 1366, theme = ctx?.theme || 'machina';
  await app.emulateDpr(1, width, HEIGHT[width] || 768);
  await app.evalJs("localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); null");
  try { await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoTheme", { label: 'the seams', timeout: 30000 }); } catch { /* the frame shows what is there */ }
  await app.evalJs(`window.wrizoTheme.set(${q(theme)}); window.wrizoCreateJournalPage({ id: 'ssf-1', text: 'The harbour was quiet when she arrived.', createdAt: '2026-04-01T00:00:00.000Z', origin: 'loose', source: 'page' }); window.wrizoFlushNow(); localStorage.setItem('wrizo-mode-page-ssf-1', 'drafting'); history.replaceState(null, '', '/?reorg=1&plans=1#/page/ssf-1'); null`);
  await app.reload();
  try { await app.waitFor("!!document.querySelector('[data-reorg-rail] [data-category=reorg-projects]')", { label: 'the rail', timeout: 20000 }); } catch { /* the frame shows what is there */ }
  await settle(app);
  for (const sel of ['[data-reorg-rail] [data-category=reorg-projects]', '[data-new=project]', '[data-guide] [data-guide-more]', '[data-guide] [data-guide-option=game]']) await click(app, sel, 900);
  await click(app, '[data-guide] [data-guide-start]', 2800);
  // seven sessions, the last the one she is on, as the mockup draws them
  const id = await app.evalJs(`(() => { const g = (k) => JSON.parse(localStorage.getItem(k) || '[]'); const s = g('writer-studio-projects').find((p) => p.title === 'Session Notes' && !p.deletedAt); if (!s || !window.wrizoParts) return null; let last = window.wrizoParts.partsOfDoc(s.id)[0].id; for (let n = 2; n <= 7; n += 1) last = window.wrizoParts.newPart(s.id, { afterId: last, name: 'Session ' + n }); window.wrizoParts.renamePart(last, 'Session 7 · The Bridge at Kell'); window.wrizoPatchEntry(last, { text: ${q(NOTES)} }); window.wrizoFlushNow(); localStorage.setItem('wrizo-mode-page-' + last, 'drafting'); history.replaceState(null, '', '/?reorg=1&plans=1#/page/' + last); return last; })()`);
  await app.reload();
  await settle(app);
  return id;
}
async function hover(app, sel) {
  const at = await app.evalJs(`(() => { const e = document.querySelector(${q(sel)}); if (!e) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()`);
  if (at) { await app.mouseMove(at.x, at.y); await sleep(800); }
}
async function chapter(app, ctx) {
  await session(app, ctx);
  await click(app, '[data-story-open]', 700);
  await click(app, '[data-story-box] [data-story-make]', 2400);
  await app.evalJs("document.documentElement.setAttribute('data-room', 'dark'); null"); await sleep(500);
}

// a desktop with a mouse: headless Chrome reports (hover:none), so the stylesheets' own (hover:hover) rules are laid down unconditionally and their (hover:none) rules taken out (as scripts/frames/plan-basics.mjs
// does for the first half); then the pointer rests on the page. The rows then draw as they do for her: each row's doors lie over it, and show only under the pointer.
async function mouse(app) {
  await app.evalJs(`(() => { for (const sh of [...document.styleSheets]) { let rules; try { rules = [...sh.cssRules]; } catch { continue; } for (let i = rules.length - 1; i >= 0; i -= 1) { const r = rules[i]; if (r.type !== CSSRule.MEDIA_RULE || /pointer|width/.test(r.conditionText)) continue; if (/hover:\\s*none/.test(r.conditionText)) sh.deleteRule(i); else if (/hover:\\s*hover/.test(r.conditionText)) for (const inner of [...r.cssRules]) { try { sh.insertRule(inner.cssText, sh.cssRules.length); } catch { /* a rule the sheet will not take */ } } } } return null; })()`);
  await sleep(300);
  const at = await app.evalJs("(() => { const e = document.querySelector('.forward-only-editor'); if (!e) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + 120) }; })()");
  if (at) { await app.mouseMove(at.x, at.y); await sleep(1200); }
}

export default {
  'story-chapter-mouse': async (app, ctx) => { await chapter(app, ctx); await mouse(app); },
  'story-head': async (app, ctx) => { await session(app, ctx); await hover(app, '[data-story-open]'); },
  'story-box': async (app, ctx) => { await session(app, ctx); await click(app, '[data-story-open]', 900); },
  'story-chapter': async (app, ctx) => { await chapter(app, ctx); },
  'story-beside': async (app, ctx) => { await chapter(app, ctx); await click(app, '[data-back-plan] [data-story-from]', 1800); },
  // the preset's "?" open in the Page's Presets list (Dec 9, the later tip)
  'story-note': async (app, ctx) => {
    await session(app, ctx);
    await click(app, '.wz-sliver-grip', 800);
    await click(app, '#wz-sliver-tab-parts', 700);
    await click(app, '.wz-sliver [data-reorg-parts] [data-doc-kind]', 700);
    await click(app, '[data-doc-menu] [data-doc-menu-item=presets]', 900);
    await app.evalJs("document.querySelector('[data-preset-note=session-notes]')?.scrollIntoView({ block: 'center' }); null"); await sleep(500);
    await click(app, '[data-preset-note=session-notes] .wz-drawer-note-btn', 900);
  },
  'story-menu': async (app, ctx) => {
    const id = await session(app, ctx);
    await click(app, '.wz-sliver-grip', 800);
    await click(app, '#wz-sliver-tab-parts', 700);
    if (id) await click(app, `.wz-sliver [data-part-more=${q(id)}]`, 700);
    await hover(app, '[data-part-menu] [data-part-act=story]');
  },
};
