// A STAGE PLAY IN THE OTHER THREE LOOKS (SCRIPT; Fable, Dec 24, 10:37 pm: "Then: Arbor, Flux, Nomad on your turn"). Machina is script-stage-live-dec24.
// In Arbor, Flux and Nomad, on the play "The Net" and on an empty screenplay Doc beside it:
//   A  the page is a play's: the speech full width, the name centered over it, the direction indented and italic, "SCENE 1" over its head with her caret elsewhere, I-1-1
//   E  Elements offers a play's kinds (At Rise, Blackout; no Shot)
//   P  Presets on the empty Doc offers the three plays under Stage
//   X  Ctrl + Shift + E opens the Export window, which calls it a Stage Play
//   Z  every page opened and every control was reached
// Run: node scripts/harness/script-stage-themes-dec24.mjs (from apps/desktop, after pnpm build:web)
import fs from 'node:fs';
import path from 'node:path';

Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const { menuAt } = await import('../menu-at.mjs');

const J = (v) => JSON.stringify(v);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const THEMES = [['plateau', 'arbor'], ['flux', 'flux'], ['nomad', 'nomad']];   // Arbor's id is plateau
const NAMES = [...THEMES.flatMap(([, n]) => ['A', 'E', 'P', 'X'].map((k) => `${k} ${n}`)), 'Z'];
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : J(detail) });
const FRAMES = process.env.WS_FRAMES || (process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : '');
const SPEECH = 'I had the net across my knees when the harbour bell began, and I did not get up for it, because a bell is only a bell and this hole was as wide as my hand and it was not waiting.';

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const until = (cond, label, timeout = 20000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
  const unreached = []; const shut = [];
  const at = (sel) => ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return r.width ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()`);
  const press = async (sel, wait = 600) => { const p = await at(sel); if (!p) { unreached.push(sel); return false; } await app.mouseMove(p.x, p.y); await sleep(300); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(wait); return true; };
  const frame = async (name) => { if (!FRAMES) return; const shot = await app.cdp('Page.captureScreenshot', { format: 'png' }); const data = shot.data ?? shot.result?.data; fs.mkdirSync(FRAMES, { recursive: true }); fs.writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from(data, 'base64')); };
  const fresh = async () => {
    await ev('window.__was = 1; null');
    await app.reload();
    return until("!window.__was && document.readyState === 'complete' && typeof window.wrizoCreateJournalPage === 'function' && !!localStorage.getItem('wz.owner')", 'a new document, signed in', 45000);
  };
  let n = 0;
  const open = async (theme, page, { width = 2560, height = 1250 } = {}) => {
    const tag = `${Date.now().toString(36)}${++n}`;
    await app.emulateDpr(1, width, height);
    await ev("location.hash = '#/'; null"); await sleep(400);
    await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); localStorage.setItem('wrizo-theme', '${theme}'); ${theme === 'nomad' ? "localStorage.setItem('wrizo-nomad', '1');" : ''} null`);
    await fresh();
    const ids = Object.fromEntries(['cast', 'a1', 'a2', 'blank'].map((k) => [k, `themes-${tag}-${k}`]));
    await ev(`(() => { const W = window, ids = ${J(ids)};
      const el = (id, t, text) => ({ id, t, text });
      const p = W.wrizoCreateProject('The Net');
      const born = (id, text, extra, k, pid) => W.wrizoCreateJournalPage({ id, text, source: 'page', origin: 'project', projectId: pid, orderIndex: k, createdAt: '2026-04-01T00:00:0' + k + '.000Z', ...extra });
      born(ids.cast, 'ADA, who mends nets. ODRAN, her brother.', {}, 0, p.id);
      W.wrizoPatchEntry(ids.cast, { pageSettings: { name: 'Characters', level: 0 } });
      const script = (id, name, k, els) => {
        born(id, els.map((e) => e.text).join('\\n\\n'), { pageType: 'script' }, k, p.id);
        W.wrizoPatchEntry(id, { pageSettings: { name, level: 0, scriptForm: 'stage' }, script: { v: 1, scenes: [{ id: els[0].id, heading: els[0], body: els.slice(1) }] } });
      };
      script(ids.a1, 'Act One', 1, [el('h1', 'scene', 'the harbour kitchen'), el('r1', 'shot', 'AT RISE: Ada mends a net.'), el('x1', 'action', '(She does not look up.)'), el('c1', 'character', 'ada'), el('d1', 'dialogue', ${J(SPEECH)}), el('t1', 'transition', 'blackout.')]);
      script(ids.a2, 'Act Two', 2, [el('h2', 'scene', 'the quay, later'), el('x2', 'action', '(Night.)')]);
      const q = W.wrizoCreateProject('Harbor');
      W.wrizoPatchProject(q.id, { kind: 'screenplay' });
      born(ids.blank, '', { pageType: 'script' }, 0, q.id);
      W.wrizoPatchEntry(ids.blank, { script: { v: 1, scenes: [{ id: 'bh', heading: el('bh', 'scene', ''), body: [] }] } });
      W.wrizoFlushNow(); return null; })()`);
    await ev(`localStorage.setItem('wrizo-mode-page-${ids[page]}', 'drafting'); history.replaceState(null, '', '/?reorg=1${theme === 'nomad' ? '&nomad=1' : ''}#/page/${ids[page]}'); null`);
    await fresh();
    if (!(await until("!!document.querySelector('.script-sheet .script-el') && !document.querySelector('.wz-splash')", 'the page', 60000))) shut.push(`${theme}:${width}:${page}`);
    await sleep(1400);
    return ids;
  };
  const worn = () => ev("document.documentElement.getAttribute('data-theme')");
  const lines = () => ev(`(() => [...document.querySelectorAll('.script-sheet [data-doc-index]')].map((e) => { const s = getComputedStyle(e), r = e.getBoundingClientRect();
    return { t: e.dataset.type, left: Math.round(r.left * 10) / 10, width: Math.round(r.width * 10) / 10, align: s.textAlign, italic: s.fontStyle, text: e.textContent }; }))()`);
  const furniture = () => ev("(() => ({ scene: [...document.querySelectorAll('.script-furniture[data-furniture=\"scene\"]')].map((e) => e.textContent.trim()), number: [...document.querySelectorAll('.script-page-number')].map((e) => e.textContent.trim()) }))()");
  const door = () => ev("(() => { const g = document.querySelector('.wz-sliver-grip'); const r = g && g.getBoundingClientRect(); return r && r.width > 0 && getComputedStyle(g).visibility !== 'hidden' ? '.wz-sliver-grip' : '.nomad-door[data-side=\"left\"]'; })()");
  const sliver = async (tab) => {
    await app.mouseMove(1000, 600); await sleep(300);
    // SUPERSEDED (PRESETS-B, Dec 25: the handle is gone since the Edge (scripts/menu-at.mjs opens a menu at its tab as a hand does)). As it stood:
    //> if (await ev("document.querySelector('.wz-sliver')?.getAttribute('data-open') !== 'true'")) await press(await door(), 900);
    //> if (await ev(`document.querySelector('#wz-sliver-tab-${tab}')?.getAttribute('aria-selected') !== 'true'`)) await press(`#wz-sliver-tab-${tab}`, 700);
    await menuAt(app, 'left', tab, 700);
  };
  const near = (a, b, d = 3) => Math.abs(a - b) <= d;

  for (const [theme, name] of THEMES) {
    await open(theme, 'a1');
    // her caret goes to the direction, so the scene's head is not her line
    const p = await at('.script-sheet [data-doc-index="2"]');
    if (p) { await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(600); } else unreached.push(`${name}: the direction`);
    const rows = await lines();
    const by = (t) => rows.find((l) => l.t === t) || null;
    const speech = by('dialogue'), who = by('character'), dir = by('action'), head = by('scene');
    const ch = speech ? speech.width / 60 : 0;
    const f = await furniture();
    const wornNow = await worn();
    ok(`A ${name}`, wornNow === theme && !!speech && !!who && !!dir && !!head && ch > 4 && near(speech.left, head.left) && near(who.width, speech.width) && who.align === 'center'
      && near(dir.left - speech.left, 20 * ch, 4) && dir.italic === 'italic' && J(f.scene) === J(['SCENE 1']) && f.number[0] === 'I-1-1', { worn: wornNow, ch, speech, who, dir, head, f });
    await app.mouseMove(1000, 600); await sleep(300);
    await frame(`stage-page-${name}-2560`);

    await sliver('text');
    const words = await ev("[...document.querySelectorAll('[data-script-element]')].filter((e) => e.getClientRects().length).map((e) => (e.querySelector('.wz-element-name') || e).textContent.trim())");
    ok(`E ${name}`, words.some((w) => w.startsWith('At Rise')) && words.some((w) => w.startsWith('Blackout')) && !words.some((w) => w.startsWith('Shot')), words);
    await frame(`stage-elements-${name}-2560`);

    await app.mouseMove(1000, 600); await sleep(300);
    await ev("document.activeElement?.blur?.(); null");
    for (const type of ['keyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key: 'E', code: 'KeyE', windowsVirtualKeyCode: 69, modifiers: 10 });
    await until("!!document.querySelector('[data-export-window]')", 'the Export window', 8000);
    await sleep(2500);
    const said = await ev("(document.querySelector('[data-export-window]')?.textContent || '').replace(/\\s+/g, ' ').slice(0, 300)");
    ok(`X ${name}`, said.includes('Stage Play'), said);
    await frame(`stage-export-${name}-2560`);

    await open(theme, 'blank');
    await sliver('parts');
    // SUPERSEDED (PRESETS-B, Dec 25: From a Preset stands at the foot of the Sections' ▾ list, which may hang outside the menu). As it stood:
    //> await press('.wz-sliver [data-doc-kind]', 700);
    await press('.wz-sliver [data-doc-menu-item="special"]', 500);
    await press('[data-doc-menu] [data-doc-kind]', 600);
    // SUPERSEDED (PRESETS-B, Dec 25: From a Preset stands at the foot of the Sections' ▾ list, which may hang outside the menu). As it stood:
    //> const stage = await ev("[...document.querySelectorAll('.wz-sliver [data-preset-group=\"stage\"] [data-preset-pick]')].map((b) => b.textContent.trim())");
    const stage = await ev("[...document.querySelectorAll('[data-doc-menu] [data-preset-group=\"stage\"] [data-preset-pick]')].map((b) => b.textContent.trim())");
    // and she can get to the last of them: the list scrolls where a panel is short (Nomad's)
    // SUPERSEDED (PRESETS-B, Dec 25: From a Preset stands at the foot of the Sections' ▾ list, which may hang outside the menu). The script's first line as it stood, without its opening mark:
    //> const reached = await ev( (() => { const b = document.querySelector('.wz-sliver [data-preset-pick="ten-minute-play"]'); if (!b) return false; b.scrollIntoView({ block: 'nearest' }); const r = b.getBoundingClientRect();
    const reached = await ev(`(() => { const b = document.querySelector('[data-doc-menu] [data-preset-pick="ten-minute-play"]'); if (!b) return false; b.scrollIntoView({ block: 'nearest' }); const r = b.getBoundingClientRect();
      const top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!top && (top === b || b.contains(top)); })()`);
    await sleep(600);
    console.log('PROBES ' + name + ' ' + JSON.stringify(await ev("(() => { const b = document.querySelector('[data-doc-menu] [data-preset-pick=\"ten-minute-play\"]'); if (!b) return null; const R = (e) => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.width, r.height].map(Math.round); }; const r = b.getBoundingClientRect(); const top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); const menu = b.closest('[data-doc-menu]'); const chain = []; let p = menu; while (p && p !== document.body) { const s = getComputedStyle(p); if (s.zIndex !== 'auto' || s.overflow !== 'visible' || s.transform !== 'none' || s.position === 'fixed') chain.push([String(p.className).slice(0, 50), s.position, s.zIndex, s.overflow, s.transform === 'none' ? '' : 't', R(p)]); p = p.parentElement; } return { w: innerWidth, h: innerHeight, row: R(b), menu: R(menu), top: top ? top.tagName + '.' + String(top.className).slice(0, 80) : null, panel: document.querySelector('.wz-sliver-panel') ? R(document.querySelector('.wz-sliver-panel')) : null, chain: chain.slice(0, 8) }; })()")));
    ok(`P ${name}`, J(stage) === J(['Stage Play', 'One-Act Play', 'Ten-Minute Play']) && reached, { stage, reached });
    await frame(`stage-presets-${name}-2560`);

    await open(theme, 'a1', { width: 1366, height: 768 });
    await frame(`stage-page-${name}-1366`);
  }
  ok('Z every page opened and every control was reached', unreached.length === 0 && shut.length === 0, { unreached: unreached.slice(0, 10), shut });
}, { label: 'script-stage-themes' });

let fails = 0;
for (const c of checks) { if (!c.pass) fails += 1; console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${c.detail.slice(0, 900)}]`}`); }
const missing = NAMES.length - checks.length;
console.log(fails === 0 && !missing ? `\nSCRIPT-STAGE-THEMES-DEC24 VERIFY: PASS (${checks.length} checks)` : `\nSCRIPT-STAGE-THEMES-DEC24 VERIFY: FAIL - ${fails + missing}/${NAMES.length} failed`);
process.exit(fails === 0 && !missing ? 0 : 1);
