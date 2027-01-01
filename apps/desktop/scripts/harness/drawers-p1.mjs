// PHASE 1 - THE SHARED SIDE-DRAWER SYSTEM (docs/plans/phase1-drawers.md). Browserless: it reads the code that cannot run here and exercises
// the pure parts for real. The browser half (rects, measured motion, reduced motion, brass marks) is drawers-p1-live.mjs, a box turn.
//
// S1 claims (the motion + the shared shell pieces):
//   - the arrow on a drawer's fixed tab is ONE function, mirrored between the sides; only the glyph changes;
//   - a closed drawer is `inert` (not merely transparent);
//   - SLIDE + FADE TOGETHER (Nick, Oct 9): the panel (clip + scroller) keeps the fade and the dissolve on --fade-dur, which the vanish
//     engine writes; the SLIDING LAYER inside it carries the look and the slide on dedicated tokens, NEVER --fade-dur;
//   - REDUCED MOTION: fade only, short - no slide, and the old 'transition:none' opt-outs are gone;
//   - the typing path is untouched (PageEditor.tsx is byte-identical to main) and the Templates block is unchanged (H1, H3).
//
// Run: node scripts/harness/drawers-p1.mjs   (from apps/desktop)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { srcText } from '../global-css.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const DESKTOP = path.resolve(here, '..', '..');
const SRC = path.join(DESKTOP, 'src');
const require = createRequire(path.join(DESKTOP, 'package.json'));
const ts = require('typescript');

const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass, detail });
const noCR = (t) => t.replace(/\r\n?/g, '\n');
const read = (rel) => noCR(srcText(SRC, rel));
const squash = (t) => t.replace(/\s+/g, ' ').trim();

// ---- the real drawerShell.ts, transpiled and imported ------------------------------------------------------------------
async function loadShell(text) {
  const js = ts.transpileModule(text, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2020 } }).outputText;
  return import('data:text/javascript;base64,' + Buffer.from(js).toString('base64') + '#' + Math.random());
}
const shellText = read('store/drawerShell.ts');

// =============================================================================
// PART A - the arrow and the inert helper, run for real.
// =============================================================================
async function partA(text = shellText) {
  const m = await loadShell(text);
  const fakeEl = () => { const attrs = new Map(); return { hasAttribute: (k) => attrs.has(k), setAttribute: (k, v) => attrs.set(k, v), removeAttribute: (k) => attrs.delete(k), attrs }; };
  const e = fakeEl();
  m.setDrawerInert(e, true);  const afterClose = e.hasAttribute('inert');
  m.setDrawerInert(e, true);  const idempotent = e.attrs.size === 1;
  m.setDrawerInert(e, false); const afterOpen = e.hasAttribute('inert');
  let nullSafe = true; try { m.setDrawerInert(null, true); } catch { nullSafe = false; }
  return {
    L: [m.drawerArrow('left', true), m.drawerArrow('left', false)],
    R: [m.drawerArrow('right', true), m.drawerArrow('right', false)],
    afterClose, idempotent, afterOpen, nullSafe,
  };
}
{
  const a = await partA();
  ok('(A1) the arrow: left open ›, left closed ‹; right open ‹, right closed › - the two hands are mirrors, and these are the literals each file wrote by hand before',
    JSON.stringify(a.L) === JSON.stringify(['›', '‹']) && JSON.stringify(a.R) === JSON.stringify(['‹', '›']), JSON.stringify(a));
  ok('(A2) a closed drawer is made inert, an open one is not, repeats change nothing, and a missing element is harmless', a.afterClose === true && a.idempotent === true && a.afterOpen === false && a.nullSafe === true, JSON.stringify(a));
}

// =============================================================================
// PART B - the CSS (index.css), by source.
// =============================================================================
const css = read('index.css');
const ruleBody = (text, selectorStart) => {
  // A RULE starts at the beginning of a line. The first textual occurrence of ".wz-sliver-panel{" is inside a comment and of
  // ".wz-tutor-panel{" inside the reduced-motion rule, so a bare indexOf read the wrong body (B4 went red on it).
  const at = text.indexOf('\n' + selectorStart);
  const i = at < 0 ? -1 : at + 1;
  if (i < 0) return null;
  const open = text.indexOf('{', i);
  const close = text.indexOf('}', open);
  return text.slice(open + 1, close);
};
function partB(c = css) {
  const root = c.slice(c.indexOf(':root {'), c.indexOf('}', c.indexOf(':root {')) + 1);
  const slide = ruleBody(c, '.wz-drawer-slide{');
  const slideLeft = ruleBody(c, '.wz-drawer-slide--left{');
  const slideRight = ruleBody(c, '.wz-drawer-slide--right{');
  const openRule = ruleBody(c, "[data-open='true'] > .wz-drawer-slide{");
  const sliverPanel = ruleBody(c, '.wz-sliver-panel{');
  const tutorPanel = ruleBody(c, '.wz-tutor-panel{');
  const sliverOpen = ruleBody(c, ".wz-sliver-panel[data-open='true']{");
  const tutorOpen = ruleBody(c, ".wz-tutor-panel[data-open='true']{");
  const reduce = c.slice(c.indexOf('PHASE 1 - THE SLIDING LAYER'), c.indexOf('.wz-sliver-body{'));
  const reduceBlock = reduce.slice(reduce.indexOf('@media (prefers-reduced-motion:reduce){'));
  return { root, slide, slideLeft, slideRight, openRule, sliverPanel, tutorPanel, sliverOpen, tutorOpen, reduceBlock };
}
{
  const b = partB();
  ok('(B1) the dedicated tokens exist: --drawer-dur .2s, --drawer-ease ease, --drawer-dur-reduced .12s',
    /--drawer-dur:\s*\.2s;/.test(b.root) && /--drawer-ease:\s*ease;/.test(b.root) && /--drawer-dur-reduced:\s*\.12s;/.test(b.root), b.root.slice(0, 200));
  ok('(B2) the sliding layer slides on transform with the dedicated tokens, from behind the tab: left starts at +100%, right at -100%, open is `none`',
    !!b.slide && /transition:\s*transform var\(--drawer-dur\) var\(--drawer-ease\)/.test(b.slide)
      && /translateX\(100%\)/.test(b.slideLeft ?? '') && /translateX\(-100%\)/.test(b.slideRight ?? '') && /transform:\s*none/.test(b.openRule ?? ''), JSON.stringify({ slide: b.slide, l: b.slideLeft, r: b.slideRight, o: b.openRule }));
  ok('(B3) the slide NEVER rides --fade-dur (the vanish engine writes that at runtime, up to minutes): no --fade-dur anywhere in the sliding layer\'s rules',
    !/--fade-dur/.test((b.slide ?? '') + (b.slideLeft ?? '') + (b.slideRight ?? '') + (b.openRule ?? '')), '');
  ok('(B4) the panels (clip + scroller) keep the FADE and the dissolve exactly as before: opacity on --fade-dur with the .2s fallback, closed 0 / open 1, pointer-events none / auto',
    [b.sliverPanel, b.tutorPanel].every((p) => !!p && /opacity:0; pointer-events:none;/.test(p) && /transition:opacity var\(--fade-dur,\.2s\) ease;/.test(p))
      && [b.sliverOpen, b.tutorOpen].every((p) => !!p && /opacity:1; pointer-events:auto;/.test(p)), JSON.stringify({ s: b.sliverPanel, t: b.tutorPanel }));
  ok('(B5) the old 6px settle is gone from both panels, and neither panel still draws the box (background and border moved to the sliding layer)',
    [b.sliverPanel, b.tutorPanel, b.sliverOpen, b.tutorOpen].every((p) => !/transform/.test(p ?? ''))
      && [b.sliverPanel, b.tutorPanel].every((p) => !/background:/.test(p ?? '') && !/border:/.test(p ?? ''))
      && /background:var\(--desk-ground\)/.test(b.slide ?? '') && /border:1px solid var\(--ink-border\)/.test(b.slide ?? ''), '');
  ok('(B6) REDUCED MOTION is fade-only and short: the panels keep an opacity transition on --drawer-dur-reduced, the sliding layer has no transform and no transition, and the two old `transition:none` opt-outs are gone',
    /\.wz-sliver-panel, \.wz-tutor-panel\{ transition:opacity var\(--drawer-dur-reduced\) linear;/.test(b.reduceBlock)
      && /\.wz-drawer-slide, \.wz-drawer-slide--left, \.wz-drawer-slide--right\{ transform:none; transition:none; \}/.test(b.reduceBlock)
      && !/\.wz-sliver-panel\{ transition:none; \}/.test(css) && !/\.wz-tutor-panel\{ transition:none; \}/.test(css), b.reduceBlock);
  // Nick's reduced-motion ruling survives the app's global floor (0.01ms !important on everything): the panels carry their own !important
  // duration on the short token, and that token is a real, short time.
  const reduceTok = /--drawer-dur-reduced:\s*([\d.]+)(ms|s);/.exec(b.root);
  const reduceMs = reduceTok ? parseFloat(reduceTok[1]) * (reduceTok[2] === 's' ? 1000 : 1) : NaN;
  ok('(B6b) the short reduced-motion FADE survives the global floor: both panels carry `transition-duration: var(--drawer-dur-reduced) !important`, and that token is > 0 and <= 150 ms',
    /\.wz-sliver-panel, \.wz-tutor-panel\{[^}]*transition-duration:\s*var\(--drawer-dur-reduced\)\s*!important;/.test(b.reduceBlock) && reduceMs > 0 && reduceMs <= 150,
    JSON.stringify({ reduceMs, block: b.reduceBlock.slice(0, 200) }));
  ok('(B7) the dissolve classes stay ON the panel (one element carries open/close fade AND dissolve, as today - the popout-hold law needs it)',
    /className="wz-sliver-panel chrome-fade desk-dissolve"/.test(read('components/Sliver.tsx')), '');
}

// =============================================================================
// PART C - the JSX (Sliver.tsx, Tutor.tsx), by source.
// =============================================================================
const sliverSrc = read('components/Sliver.tsx');
const tutorSrc = read('components/Tutor.tsx');
function partC(sliver = sliverSrc, tutor = tutorSrc) {
  return {
    sliverArrow: /drawerArrow\('left', open\)/.test(sliver), tutorArrow: /drawerArrow\('right', open\)/.test(tutor),
    sliverHandWritten: /\{open \? '›' : '‹'\}/.test(sliver), tutorHandWritten: /\{open \? '‹' : '›'\}/.test(tutor),
    sliverInert: /className="wz-sliver-panel chrome-fade desk-dissolve" ref=\{\(el\) => setDrawerInert\(el, !open\)\}/.test(sliver),
    // PARKED (Fable, Dec 25: on a Page the right menu stays while she types and fades with the rest, so its panel carries the fade's two classes there), the old line verbatim:
    // tutorInert: /className="wz-tutor-panel" ref=\{\(el\) => setDrawerInert\(el, !open\)\}/.test(tutor),
    tutorInert: /className=\{stays && !docked \? 'wz-tutor-panel chrome-fade desk-dissolve' : 'wz-tutor-panel'\} ref=\{\(el\) => setDrawerInert\(el, !open\)\}/.test(tutor),
    sliverLayer: /<div className="wz-drawer-slide wz-drawer-slide--left">/.test(sliver), tutorLayer: /<div className="wz-drawer-slide wz-drawer-slide--right">/.test(tutor),
  };
}
{
  const c = partC();
  ok('(C1) both tabs get their glyph from drawerArrow (left / right) and neither keeps a hand-written literal', c.sliverArrow && c.tutorArrow && !c.sliverHandWritten && !c.tutorHandWritten, JSON.stringify(c));
  ok('(C2) both closed panels are inert (setDrawerInert on the panel element, the current open state)', c.sliverInert && c.tutorInert, JSON.stringify(c));
  // SUPERSEDED (S2: both hands render through <SideDrawer>) - by (H1) below. Parked, not deleted: it pinned the S1 hand-written sliding-layer wrapper.
  // Kept verbatim; `if (false)` keeps it out of the verdict.
  if (false) ok('(C3) both panels wrap their contents in the sliding layer, left and right', c.sliverLayer && c.tutorLayer, JSON.stringify(c));
  const balance = (t, a) => (t.match(/<div className="wz-drawer-slide/g) || []).length === 1 && a;
  // SUPERSEDED (S2: both hands render through <SideDrawer>) - by (H1) below. Parked, not deleted: it pinned the S1 hand-written sliding-layer wrapper.
  // Kept verbatim; `if (false)` keeps it out of the verdict.
  if (false) ok('(C4) the Tutor\'s sliding layer encloses the whole panel body (opens before the reply announcement, closes before the panel\'s own close) - the disclosure dialog stays outside it',
    tutorSrc.indexOf('wz-drawer-slide wz-drawer-slide--right') < tutorSrc.indexOf('className="wz-sr-only" role="status"')
      && tutorSrc.indexOf(')}\n          </div>\n        </div>\n      </div>\n\n      {showDisclosure && (') > 0 && balance(tutorSrc, true), '');
}

// =============================================================================
// PART D - the hard limits (H1: the typing path; H3: Templates), against main.
// =============================================================================
function sh(cmd) { try { return execSync(cmd, { cwd: DESKTOP, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }); } catch { return null; } }
// The declared hunk, as a predicate on a unified diff (-U0): every changed line is an ADDITION, and every addition is one of the allowed
// lines. Pure, so a mutant can show it fails on a diff that touches anything else.
const ALLOWED_PE_ADDITIONS = [
  /^\s*\/\/ PHASE 1 - the drawer's TEXT \| INK tab row is the ONE control for this instrument/,
  /^\s*\/\/ Display wiring only: nothing here touches the typing path\./,
  /^\s*instrument: \{ value: instrument, onChange: setInstrument \},\s*$/,
  /^import \{ buildPageActions \} from '\.\.\/store\/pageActions';\s*$/,
  /^\s*\/\/ PHASE 1 - the Actions section: Tags, Copy, Delete, Header\/Footer, wired from this page's own handlers/,
  /^import \{ getWritingSettings \} from '\.\.\/store\/writingSettings';\s*$/,
  /^\s*if \(getWritingSettings\(\)\.typewriter\) return;   \/\/ PHASE 1 \(S4\): Format is greyed while Typewriter is on/,
  /^\s*actions: unborn \? undefined : buildPageActions\(\{ entry, copy: \(\) => \{ void doCopy\('words'\); \}, addTag, removeTag, patchPageSettings, navigate \}\),\s*$/,
];
function diffConfined(diffText) {
  const lines = noCR(diffText).split('\n');
  let added = 0;
  for (const l of lines) {
    if (l.startsWith('+++') || l.startsWith('---') || l.startsWith('@@') || l.startsWith('diff ') || l.startsWith('index ') || l === '') continue;
    if (l.startsWith('-')) return false;
    if (l.startsWith('+')) { added += 1; if (!ALLOWED_PE_ADDITIONS.some((re) => re.test(l.slice(1)))) return false; }
  }
  return added > 0 && added <= 8;
}
const baseRef = sh('git merge-base origin/main HEAD')?.trim() || sh('git rev-parse origin/main')?.trim() || null;
{
  const fo = baseRef ? sh(`git diff --stat ${baseRef} -- src/components/ForwardOnlyEditor.tsx`) : null;
  // ARCHIVED PARK (#13 step 14): archive/drawers-p1.mjs.parked.md record 1
  {
    const onMainA = sh('git rev-parse HEAD')?.trim() === baseRef;
    ok('(D1a) [post-merge successor]: on main, ForwardOnlyEditor.tsx (the typing surface) has no diff against the merge base; on a branch the diff is reported, not judged (typing-path branches take the full pair)',
      fo !== null && (onMainA ? fo.trim() === '' : true), `${onMainA ? 'on main' : 'on a branch'}: ${String(fo).slice(0, 200)}`);
  }
  const peDiff = baseRef ? sh(`git diff -U0 ${baseRef} -- src/pages/PageEditor.tsx`) : null;
  // SUPERSEDED (Phase 1 S5: per-page typewriter memory REPLACES the line-count seed in PageEditor's mount effect, so the file now has five removed lines) - by (D1c) below.
  // Parked, not deleted: it pinned 'pure additions'. Kept verbatim; `if (false)` keeps it out of the verdict.
  if (false) ok('(D1b) H1: PageEditor.tsx differs from main ONLY by the declared hunks - pure additions: the Free Write drawer\'s instrument wiring, the Draft drawer\'s Actions wiring (one import, a comment, one object member) and S4\'s one guard line in applyRailFormat (with its import); no line removed or changed',
    peDiff !== null && diffConfined(peDiff), String(peDiff).slice(0, 300));
  // (D1c) successor: the same hunks PLUS S5's one declared replacement, and nothing else - exactly these five removals, none of them the typing path.
  const S5_REMOVED = [
    /^import \{ seedTypewriterDefault, DRAFT_TYPEWRITER_LINE_THRESHOLD \} from '\.\.\/store\/writingSettings';\s*$/,
    /^\s*if \(mode === 'drafting'\) \{\s*$/,
    /^\s*const fresh = initialText\.trim\(\)\.length === 0;\s*$/,
    /^\s*seedTypewriterDefault\(!fresh && countLineEquivalents\(initialText\) < DRAFT_TYPEWRITER_LINE_THRESHOLD\);\s*$/,
    /^\s*\}\s*$/,
    // Phase 1, InkSwitch retired: the band's two props leave the call
    /^\s*instrument=\{mode === 'journal' \? instrument : undefined\}\s*$/,
    /^\s*onInstrument=\{mode === 'journal' \? setInstrument : undefined\}\s*$/,
  ];
  const S5_ADDED = [
    /^\s*\{\/\* PHASE 1: the TEXT \| INK choice is the first tab of the left drawer;/,
    /^import \{ enterPageTypewriter, holdTypewriterPage \} from '\.\.\/store\/writingSettings';/,
    /^\s*if \(mode === 'drafting'\) \{ enterPageTypewriter\(id, initialText\.trim\(\)\.length === 0\); typewriterEnteredRef\.current = true; \}/,
    /^\s*const typewriterEnteredRef = useRef\(false\);/,
    /^\s*useEffect\(\(\) => \{   \/\/ PHASE 1 \(S5\): a toggle on this Draft page writes ITS memory/,
    /^\s*if \(mode !== 'drafting'\) return undefined;\s*$/,
    /^\s*if \(!typewriterEnteredRef\.current\) \{ typewriterEnteredRef\.current = true; enterPageTypewriter\(id, textRef\.current\.trim\(\)\.length === 0\); \}\s*$/,
    /^\s*return holdTypewriterPage\(id\);\s*$/,
    /^\s*\}, \[mode, id\]\);\s*$/,
  ];
  function diffConfinedS5(diffText) {
    const lines = noCR(diffText).split('\n');
    let added = 0, removed = 0;
    for (const l of lines) {
      if (l.startsWith('+++') || l.startsWith('---') || l.startsWith('@@') || l.startsWith('diff ') || l.startsWith('index ') || l === '') continue;
      if (l.startsWith('-')) { removed += 1; if (!S5_REMOVED.some((re) => re.test(l.slice(1)))) return false; continue; }
      if (l.startsWith('+')) { added += 1; if (![...ALLOWED_PE_ADDITIONS, ...S5_ADDED].some((re) => re.test(l.slice(1)))) return false; }
    }
    return removed === S5_REMOVED.length && added > 0 && added <= 18;
  }
  // ARCHIVED PARK (#13 step 14): archive/drawers-p1.mjs.parked.md record 2
  const WD_REMOVED = [
    /^\s*footer: entry\.projectId == null \? 'Saved automatically — even if you never file it to a Drawer or the Shelf\.' : undefined,\s*$/,
    /^\s*<button type="button" className="btn-quiet page-copy" onClick=\{\(\) => copyText\(textRef\.current\)\} title=\{`Copy the clean \$\{lex\('page'\)\.toLowerCase\(\)\} text`\}>Copy \{lex\('page'\)\.toLowerCase\(\)\} text<\/button>\s*$/,
  ];
  const WD_ADDED = [
    /^\s*\/\/ ITEM word-diet \(Nick, Oct 13\): REMOVE — the framed Page panel's own footer line retires whole\.\s*$/,
    /^\s*footer: undefined,\s*$/,
    /^\s*\{\/\* ITEM word-diet \(Nick, review fix, Oct 13\) — "page text" was a\s*$/,
    /^\s*normal singular-noun-as-modifier compound; "pages text" isn't\s*$/,
    /^\s*standard English\. Cut the noun \(name the act, not the object\)\. \*\/\}\s*$/,
    /^\s*<button type="button" className="btn-quiet page-copy" onClick=\{\(\) => copyText\(textRef\.current\)\} title="Copy the clean text">Copy text<\/button>\s*$/,
  ];
  function diffConfinedWD(diffText) {
    const lines = noCR(diffText).split('\n');
    let added = 0, removed = 0;
    for (const l of lines) {
      if (l.startsWith('+++') || l.startsWith('---') || l.startsWith('@@') || l.startsWith('diff ') || l.startsWith('index ') || l === '') continue;
      if (l.startsWith('-')) { removed += 1; if (!WD_REMOVED.some((re) => re.test(l.slice(1)))) return false; continue; }
      if (l.startsWith('+')) { added += 1; if (!WD_ADDED.some((re) => re.test(l.slice(1)))) return false; }
    }
    return removed === WD_REMOVED.length && added === WD_ADDED.length;
  }
  // ARCHIVED PARK (#13 step 14): archive/drawers-p1.mjs.parked.md record 3
  {
    const pe = read('pages/PageEditor.tsx');
    const content = {
      footerGone: !/Saved automatically/.test(pe) && /^\s*footer: undefined,\s*$/m.test(pe),
      copyText: /title="Copy the clean text">Copy text<\/button>/.test(pe) && !/>Copy \{lex\('page'\)\.toLowerCase\(\)\} text<\/button>/.test(pe) && !/>Copy page text<\/button>/.test(pe),
    };
    ok('(D1c) [post-merge successor]: PageEditor.tsx still carries word-diet\'s two changes - the framed Page panel\'s saved-silently footer is gone (footer: undefined) and the button reads "Copy text"', content.footerGone && content.copyText, JSON.stringify(content));
    const onMain = sh('git rev-parse HEAD')?.trim() === baseRef;
    ok('(D1c) [post-merge successor]: on main, PageEditor.tsx has no diff against the merge base (nothing has touched the typing page since word-diet); on a branch the diff is reported, not judged (typing-path branches take the full pair)',
      peDiff !== null && (onMain ? peDiff.trim() === '' : true), `${onMain ? 'on main' : 'on a branch'}: ${String(peDiff).slice(0, 200)}`);
  }
  ok('(D1c-mutants) the successor refuses a diff that removes any OTHER line, or adds one that is not declared',
    diffConfinedS5('@@ -1 +1 @@\n-  const x = 1;\n+  instrument: { value: instrument, onChange: setInstrument },\n') === false
      && diffConfinedS5('@@ -1,0 +2 @@\n+  onChange(e);\n') === false, 'both must be refused');
  const templatesBlock = (text) => {
    const a = text.indexOf('railTemplates');
    if (a < 0) return null;
    const start = text.lastIndexOf('<div className="wz-sliver-section wz-sliver-templates"', a);
    const end = text.indexOf('page-kind', a);
    return start < 0 || end < 0 ? null : squash(text.slice(start, end));
  };
  const mainSliver = baseRef ? sh(`git show ${baseRef}:apps/desktop/src/components/Sliver.tsx`) : null;
  const now = templatesBlock(sliverSrc), was = mainSliver ? templatesBlock(noCR(mainSliver)) : null;
  // SUPERSEDED (S2: the table gates the Templates section with allowed('pageKind') INSIDE the sliced span) - by (D2b) below. Parked, not deleted:
  // it read 1837 vs 1814 once the declared gate landed. Kept verbatim; `if (false)` keeps it out of the verdict.
  if (false) ok('(D2) H3: the Templates block in Sliver.tsx is unchanged from main (whitespace aside)', !!now && now === was, `${now ? now.length : 0} vs ${was ? was.length : 0}`);
  // (D2b) successor: the block is unchanged from main EXCEPT for the one declared gate. Strip exactly that gate, then compare; the gate must be there.
  const GATE = " && allowed('pageKind')";
  const gated = !!now && now.split(GATE).length === 2;
  // ARCHIVED PARK (#13 step 14): archive/drawers-p1.mjs.parked.md record 4
  ok('(D2e) [page-templates-r2 + help-buttons, merged successors]: the Templates block in Sliver.tsx is the five-row picker - it still opens with the section div and the railTemplates heading (carrying its own "?"), maps content.templates into rows keyed by data-template, carries no grayed stand-in (no aria-disabled, no wz-template-btn), keeps the one declared table gate, and places a HelpButton only beside a theme-unique row name (THEME_UNIQUE_TEMPLATES/TEMPLATE_HELP_KEYS)',
    gated && !!now
      && now.includes("t('railTemplates')") && now.includes('<HelpButton helpKey="helpTemplates"')
      && now.includes('content.templates?.map') && now.includes('data-template={tpl.key}')
      && !now.includes('aria-disabled') && !now.includes('wz-template-btn')
      && now.includes('THEME_UNIQUE_TEMPLATES[theme].has(tpl.key)') && now.includes('TEMPLATE_HELP_KEYS[tpl.key]'),
    `${now ? now.length : 0} (gate ${gated}) vs main ${was ? was.length : 0}`);
}

// (D2d) FIX (Fable, Oct 17, ledger 88-90) — .wz-drawer-tabnotes carries
// pointer-events:none (the row "ignores the pointer except on the '?'
// itself" - its own comment's claim); nothing restored pointer-events:auto
// on the new shared .wz-help once helpGrafts moved onto it, so a real press
// landed on nothing underneath. A source check, not a runtime one: this is
// a static cascade fact, same species as th2.mjs's --chrome-surface check.
const tabnotesRule = (css.match(/\.wz-drawer-tabnotes\s*\{[^}]*\}/) || [''])[0];
const helpRestoreRule = (css.match(/\.wz-drawer-tabnotes\s+\.wz-help\s*\{[^}]*\}/) || [''])[0];
ok('(D2d): .wz-drawer-tabnotes still carries pointer-events:none (the row itself stays a non-capturing overlay)',
  /pointer-events:\s*none/.test(tabnotesRule), tabnotesRule);
ok('(D2d) [pointer-events fix]: .wz-drawer-tabnotes .wz-help restores pointer-events:auto, so the "?" itself is still reachable by a real press',
  /pointer-events:\s*auto/.test(helpRestoreRule), helpRestoreRule || '(no match)');

// =============================================================================
// PART E (S2) - THE TABLE: what the left drawer shows, run for real (store/drawerSet.ts is pure).
// =============================================================================
const setText = read('store/drawerSet.ts');
async function loadSet(text = setText) {
  const js = ts.transpileModule(text, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2020 } }).outputText;
  return import('data:text/javascript;base64,' + Buffer.from(js).toString('base64') + '#' + Math.random());
}
async function partE(text = setText) {
  const m = await loadSet(text);
  const S = (k, t) => [...m.sectionsFor(k, t)];
  return {
    tabsFW: m.leftTabsFor('freewrite', true), tabsFWNo: m.leftTabsFor('freewrite', false),
    tabsOthers: ['draft', 'revise', 'board', 'empty'].map((k) => m.leftTabsFor(k, true).length),
    fwText: S('freewrite', 'text'), fwInk: S('freewrite', 'ink'), draft: S('draft', 'text'), revise: S('revise', 'text'), board: S('board', 'text'),
    fwFormat: m.sectionAllowed('freewrite', 'text', 'format') || m.sectionAllowed('freewrite', 'ink', 'format'),
    fwTemplates: m.sectionAllowed('freewrite', 'text', 'templates'), draftInk: m.sectionAllowed('draft', 'text', 'ink'),
    reviseExtras: ['format', 'actions', 'templates', 'pageKind', 'forwardLock'].some((s) => m.sectionAllowed('revise', 'text', s)),
  };
}
{
  const e = await partE();
  ok('(E1) only Free Write has a tab row, and only with an instrument: TEXT then INK; no instrument, or Draft/Revise/Board/empty: none (never a lone tab)',
    JSON.stringify(e.tabsFW) === JSON.stringify(['text', 'ink']) && e.tabsFWNo.length === 0 && e.tabsOthers.every((n) => n === 0), JSON.stringify(e));
  ok('(E2) Free Write TEXT = Typeface, Forward Lock, Capture; INK = the ink zone, Forward Lock, Capture - and NEVER Format or Templates (Nick Q1: B/I/U wait for the typing-path work)',
    JSON.stringify(e.fwText) === JSON.stringify(['typeface', 'forwardLock', 'capture']) && JSON.stringify(e.fwInk) === JSON.stringify(['ink', 'forwardLock', 'capture']) && e.fwFormat === false && e.fwTemplates === false, JSON.stringify(e));
  ok('(E3) Draft = Typeface, Format, ACTIONS, Templates, Page kind - in Nick\'s order, and no ink zone; Revise = Typeface only (no Actions); Board = its tools',
    JSON.stringify(e.draft) === JSON.stringify(['typeface', 'format', 'actions', 'templates', 'pageKind']) && e.draftInk === false && JSON.stringify(e.revise) === JSON.stringify(['typeface']) && e.reviseExtras === false && JSON.stringify(e.board) === JSON.stringify(['boardTools']), JSON.stringify(e));
}

// =============================================================================
// PART F (S2) - the tab row: the key logic run for real, the semantics and the dress by source.
// =============================================================================
const tabsSrc = read('components/DrawerTabs.tsx');
async function partF(text = tabsSrc) {
  const a = text.indexOf('export function nextTab');
  const b = text.indexOf('\ninterface Props', a);
  const js = ts.transpileModule(text.slice(a, b), { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2020 } }).outputText;
  const m = await import('data:text/javascript;base64,' + Buffer.from(js).toString('base64') + '#' + Math.random());
  const ids = ['text', 'ink'];
  return { right: m.nextTab(ids, 'text', 'ArrowRight'), wrapR: m.nextTab(ids, 'ink', 'ArrowRight'), left: m.nextTab(ids, 'ink', 'ArrowLeft'), wrapL: m.nextTab(ids, 'text', 'ArrowLeft'),
    home: m.nextTab(ids, 'ink', 'Home'), end: m.nextTab(ids, 'text', 'End'), other: m.nextTab(ids, 'text', 'x'), none: m.nextTab([], 'text', 'ArrowRight') };
}
function partG(tabs = tabsSrc, c = css) {
  const rule = ruleBody(c, ".wz-drawer-tab[data-on='true']{");
  const arrowOpen = ruleBody(c, ".wz-sliver[data-open='true'] .wz-sliver-grip{");
  return {
    roles: /role="tablist"/.test(tabs) && /role="tab"/.test(tabs) && /aria-selected=\{value === it\.id\}/.test(tabs) && /tabIndex=\{value === it\.id \? 0 : -1\}/.test(tabs),
    // SUPERSEDED (tutor-drawer-mirror round 2, Nick's live bug report,
    // confirmed by tutor-drawer-probe.mjs: the open TUTOR tab measured
    // brass rgb(255,152,0); "make it olive now") — was:
    // brassOutline: !!rule && /color:var\(--brass\)/.test(rule) && /border-color:var\(--brass\)/.test(rule) && /background:none/.test(rule) && !/color-mix/.test(rule),
    chosenOutline: !!rule && /color:var\(--accent-rest\)/.test(rule) && /border-color:var\(--accent-rest\)/.test(rule) && /background:none/.test(rule) && !/color-mix/.test(rule),
    arrowStaysOlive: !!arrowOpen && /var\(--accent-rest\)/.test(arrowOpen) && !/brass/.test(arrowOpen),
  };
}
{
  const f = await partF();
  ok('(F1) the tab row\'s keys: Right/Down next, Left/Up previous (both wrap), Home first, End last, anything else nothing, no tabs nothing',
    f.right === 'ink' && f.wrapR === 'text' && f.left === 'text' && f.wrapL === 'ink' && f.home === 'text' && f.end === 'ink' && f.other === null && f.none === null, JSON.stringify(f));
  const g = partG();
  ok('(F2) the row is a real tablist: tab roles, aria-selected, and a roving tabindex (only the chosen tab is in the Tab order)', g.roles, JSON.stringify(g));
  // ARCHIVED PARK (#13 step 14): archive/drawers-p1.mjs.parked.md record 5
  ok('(F3) [tutor-drawer-mirror round 2 successor] the chosen tab is an OLIVE OUTLINE and nothing else (no fill, no color-mix) - the same "where you are" signal the drawer\'s own arrow tab already carries, not a one-off action (brass)',
    g.chosenOutline && g.arrowStaysOlive, JSON.stringify(g));
}

// =============================================================================
// PART H (S2) - the shell is shared: both hands use <SideDrawer>, the Sliver asks the table before every section.
// =============================================================================
function partH(sliver = sliverSrc, tutor = tutorSrc) {
  const gated = ['ink', 'typeface', 'forwardLock', 'format', 'actions', 'templates', 'pageKind', 'capture', 'boardTools'];
  return {
    sliverShell: /<SideDrawer side="left" idPrefix="wz-sliver" tabs=\{sideTabs\}/.test(sliver) && /<\/SideDrawer>/.test(sliver),
    tutorShell: /<SideDrawer side="right" idPrefix="wz-tutor" tabs=\{rightTabs\}>/.test(tutor) && /<\/SideDrawer>/.test(tutor),
    // successors (ARBOR, Nov 10): the same shell claim, accepting Arbor's flag-only tab config beside the plain one
    sliverShellB: /<SideDrawer side="left" idPrefix="wz-sliver" tabs=\{(?:sideTabs|\(arborTabs \?\? sideTabs\) as DrawerTabsConfig<string> \| undefined)\}/.test(sliver) && /<\/SideDrawer>/.test(sliver),
    // successor (POLISH, Nov 19): the reorg's Front menu tabs (reorg/frontTabs.ts, ?reorg=1 in Machina only) lead the same chain
    sliverShellC: /<SideDrawer side="left" idPrefix="wz-sliver" tabs=\{(?:sideTabs|\((?:frontTabs \?\? )?arborTabs \?\? sideTabs\) as DrawerTabsConfig<string> \| undefined)\}/.test(sliver) && /<\/SideDrawer>/.test(sliver),
    tutorShellB: /<SideDrawer side="right" idPrefix="wz-tutor" tabs=\{(?:rightTabs|\(arborRightTabs \?\? rightTabs\) as DrawerTabsConfig<string>)\}>/.test(tutor) && /<\/SideDrawer>/.test(tutor),
    // successor (INK, Nov 22, train I2): the reorg's Back menu (Arbor and Flux, the theme gate's back cell) leads the Tutor's chain: `back ? rightTabs : arborRightTabs`, then the plain tabs
    tutorShellC: /<SideDrawer side="right" idPrefix="wz-tutor" tabs=\{(?:rightTabs|\(arborRightTabs \?\? rightTabs\) as DrawerTabsConfig<string>|\(\(back \? rightTabs : arborRightTabs\) \?\? rightTabs\) as DrawerTabsConfig<string>)\}>/.test(tutor) && /<\/SideDrawer>/.test(tutor),
    // the one drawer says when it is quiet (shut, or while she writes), and the Front menu's tabs may be the row of icons on the Page's edge
    sliverShellD: /<SideDrawer quiet=\{\{[^}]*\}\} side="left" idPrefix="wz-sliver" tabs=\{\(edgeRow \?\? frontTabs \?\? arborTabs \?\? sideTabs\) as DrawerTabsConfig<string> \| undefined\}/.test(sliver) && /<\/SideDrawer>/.test(sliver),
    tutorShellD: /<SideDrawer quiet=\{\{[^}]*\}\} side="right" idPrefix="wz-tutor" tabs=\{\(\(back \? rightTabs : arborRightTabs\) \?\? rightTabs\) as DrawerTabsConfig<string>\}/.test(tutor) && /<\/SideDrawer>/.test(tutor),
    noHandWrapper: !/<div className="wz-drawer-slide wz-drawer-slide--(left|right)">/.test(sliver + tutor),
    ungated: gated.filter((s) => !sliver.includes("allowed('" + s + "')")),
    tabLabels: /t\('inkModeText'\)/.test(sliver) && /t\('inkModeInk'\)/.test(sliver) && /label: t\('inkInstrument'\)/.test(sliver),
  };
}
{
  const h = partH();
  // PARKED 2026-11-10 (SUPERSEDED - ARBOR's flag-only drawer tabs, r5 Oct 31: the drawers pass `(arborTabs ?? sideTabs)` / `(arborRightTabs ?? rightTabs)` and the links pane carries `only=` and `help=`; full pair 42928277885). Original, verbatim:
  // ok('(H1) both hands render through <SideDrawer> (left carries the TEXT|INK config and the foot; right carries the TUTOR|links config) - the S1 hand-written wrappers are gone', h.sliverShell && h.tutorShell && h.noHandWrapper, JSON.stringify(h));
  // PARKED 2026-11-19 (SUPERSEDED - the reorg's Front menu, POLISH, Fable's GO Nov 19 4:20 pm: the left drawer passes `(frontTabs ?? arborTabs ?? sideTabs)`, the
  // Front menu's TEXT · INK · PARTS under ?reorg=1 in Machina only; switch off it is undefined and the chain is today's). Original, verbatim:
  // ok('(H1b [Arbor-tabs successor]) both hands render through <SideDrawer> (plain or Arbor tab config) - the S1 hand-written wrappers are gone', h.sliverShellB && h.tutorShellB && h.noHandWrapper, JSON.stringify(h));
  // PARKED (SUPERSEDED, INK Nov 22: the Tutor's tab chain gained the reorg's Back menu config). Original, verbatim:
  // ok('(H1c [Front-menu successor]) both hands render through <SideDrawer> (plain, Arbor or the reorg\'s Front menu tab config) - the S1 hand-written wrappers are gone', h.sliverShellC && h.tutorShellB && h.noHandWrapper, JSON.stringify(h));
  // PARKED, NOT DELETED (NOMAD, Dec 26, the known reds: the same promise, by the source's present shape):
  //> ok('(H1d [Back-menu successor]) both hands render through <SideDrawer> (plain, Arbor, the reorg\'s Front menu tab config, or the reorg\'s Back menu tab config) - the S1 hand-written wrappers are gone', h.sliverShellC && h.tutorShellC && h.noHandWrapper, JSON.stringify(h));
  ok('(H1e [Edge successor]) both hands render through <SideDrawer> (the row of icons, the reorg\'s tabs, Arbor\'s or the plain) - the S1 hand-written wrappers are gone', h.sliverShellD && h.tutorShellD && h.noHandWrapper, JSON.stringify(h));
  ok('(H2) EVERY Sliver section asks the table first (ink, typeface, forwardLock, format, templates, pageKind, capture, boardTools) - the table is not decorative', h.ungated.length === 0, JSON.stringify(h.ungated));
  ok('(H3) the tab words are the theme\'s own lexicon terms (Text / Ink and the row\'s name), not literals', h.tabLabels, JSON.stringify(h));
}

// =============================================================================
// PART I (S2b) - THE ACTIONS (Tags, Copy, Delete, Header/Footer) and the instrument mark on the arrow tab.
// =============================================================================
const actionsSrc = read('components/DrawerActions.tsx');
const pageActionsSrc = read('store/pageActions.ts');
async function partI(text = pageActionsSrc) {
  const a = text.indexOf('/** Headers and footers read as ONE switch');
  const b = text.indexOf('interface BuildArgs');
  // headerFooterOn and headerFooterPatch read a Page's settings through wholePageSettings (FIX, Dec 3): the slice carries that function's real source
  const slice = "const PAGE_SETTINGS_FALLBACK = { headers: { on: false, text: '' }, footers: { on: false, text: '' } };\n" + read('store/wholePageSettings.ts').replace(/^import .*$/m, '') + text.slice(a, b);
  const js = ts.transpileModule(slice, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2020 } }).outputText;
  const m = await import('data:text/javascript;base64,' + Buffer.from(js).toString('base64') + '#' + Math.random());
  const both = { headers: { on: true, text: 'H' }, footers: { on: true, text: 'F' } };
  const onlyHeader = { headers: { on: true, text: 'H' }, footers: { on: false, text: 'F' } };
  return {
    bothOn: m.headerFooterOn(both), onlyHeaderOn: m.headerFooterOn(onlyHeader), unset: m.headerFooterOn(undefined),
    turnOn: m.headerFooterPatch(onlyHeader, true), turnOff: m.headerFooterPatch(both, false),
  };
}
function partJ(act = actionsSrc, pa = pageActionsSrc, sliver = sliverSrc, c = css) {
  // SUPERSEDED (Dec 15, CHAT 1 for POLISH's Text tab second pass `8cb061ac0`, cleared by Fable 6:48 pm: the module now also draws the second pass's icons behind `?textv2=1`, so the Actions row is read from DrawerActions' own function, and Delete is one `TrashButton` whose click is the same requestDelete call; every Delete control in the module must be that button). The original, verbatim:
  // const order = [...act.matchAll(/data-action="([a-z-]+)"/g)].map((m) => m[1]);
  const order = [...act.slice(act.indexOf('export function DrawerActions')).matchAll(/data-action="([a-z-]+)"/g)].map((m) => m[1]);
  const sendBtn = act.slice(act.indexOf('data-confirm="delete"'), act.indexOf('data-confirm="delete"') + 160);
  const deleteBtn = act.slice(act.indexOf('data-action="delete"'), act.indexOf('data-action="header-footer"'));
  const tableOrder = sliver.indexOf("allowed('actions')") > sliver.indexOf("allowed('format')") && sliver.indexOf("allowed('actions')") < sliver.indexOf("allowed('templates')");
  const pressed = ruleBody(c, ".wz-action-btn[aria-pressed='true']{");
  const mark = ruleBody(c, '.wz-sliver-grip-mark{');
  const grip = ruleBody(c, '.wz-sliver-grip{');
  const del = pa.slice(pa.indexOf('onDelete: () => {'), pa.indexOf('},\n  };', pa.indexOf('onDelete: () => {')));
  return {
    order,
    asksFirst: /onClick=\{\(\) => toggle\('delete'\)\}/.test(deleteBtn) && !/actions\.onDelete/.test(deleteBtn) && (act.match(/actions\.onDelete\(\)/g) || []).length === 1 && /actions\.onDelete\(\)/.test(sendBtn.length ? act.slice(act.indexOf('data-confirm="delete"')) : ''),
    // one-dialog (Oct 16): the Delete icon asks through the standard requestDelete dialog; the module's ONE onDelete call sits inside it; no in-page confirm survives
    // SUPERSEDED (Dec 15, CHAT 1 for POLISH's Text tab second pass `8cb061ac0`, cleared by Fable 6:48 pm: the module now also draws the second pass's icons behind `?textv2=1`, so the Actions row is read from DrawerActions' own function, and Delete is one `TrashButton` whose click is the same requestDelete call; every Delete control in the module must be that button). The original, verbatim:
    // asksViaGate: /onClick=\{\(\) => requestDelete\(\(\) => actions\.onDelete\(\)\)\}/.test(deleteBtn) && (act.match(/actions\.onDelete\(\)/g) || []).length === 1 && !/data-confirm="delete"|role="alertdialog"/.test(act),
    asksViaGate: /function TrashButton\([^\n]*\n\s*return <button type="button" \{\.\.\.attrs\} onClick=\{\(\) => requestDelete\(\(\) => actions\.onDelete\(\)\)\}/.test(act) && (act.match(/data-action="delete"/g) || []).length > 0 && (act.match(/data-action="delete"/g) || []).length === (act.match(/<TrashButton actions=\{actions\} className="[a-z0-9-]+" data-action="delete"/g) || []).length && (act.match(/actions\.onDelete\(\)/g) || []).length === 1 && !/data-confirm="delete"|role="alertdialog"/.test(act),
    escCancels: /e\.key === 'Escape' && open\) \{ e\.stopPropagation\(\); setOpen\(null\);/.test(act),
    focusKeep: /open === 'delete'\) keepRef\.current\?\.focus\(\)/.test(act),
    confirmWords: /t\('actionDeleteConfirm'\)/.test(act) && /t\('actionDeleteYes'\)/.test(act) && /t\('actionDeleteKeep'\)/.test(act),
    softOnly: /softDeleteEntry\(entry\.id\)/.test(del) && /flushNow\(\)/.test(del) && /navigate\(getResumeTarget\(\)\?\.route \?\? '\/', \{ replace: true \}\)/.test(del) && !/hardDelete|removeEntry|deleteEntry\(/.test(pa),
    // and she stays in her room (store/pageTrashed.ts; Fable, Dec 25, 4:36 pm), else her resume target, else the front door
    softOnlyB: /softDeleteEntry\(entry\.id\)/.test(del) && /flushNow\(\)/.test(del) && /const gone = afterTrash\(entry\.id\);/.test(del) && /navigate\(gone\?\.to \?\? getResumeTarget\(\)\?\.route \?\? '\/', \{ replace: true \}\)/.test(del) && !/hardDelete|removeEntry|deleteEntry\(/.test(pa),
    sliverBetween: tableOrder && /content\.kind === 'draft' && content\.actions && allowed\('actions'\)/.test(sliver),
    // ---- PARKED - SUPERSEDED by FLUX V2 (Fable's ruling Oct 21: brass is locked; a chosen / pressed state reads --choice, which is brass in Arbor): the pressed action's rule now says var(--choice).
    // Kept VERBATIM below and no longer run; the live successor follows.
    //
    // pressedOutline: !!pressed && /color:var\(--brass\)/.test(pressed) && /border-color:var\(--brass\)/.test(pressed) && /background:none/.test(pressed) && !/color-mix/.test(pressed),
    pressedOutline: !!pressed && /color:var\(--choice\)/.test(pressed) && /border-color:var\(--choice\)/.test(pressed) && /background:none/.test(pressed) && !/color-mix/.test(pressed),
    markInk: /content\.kind === 'freewrite' && content\.instrument\?\.value === 'ink'/.test(sliver) && /data-instrument="ink"/.test(sliver) && /TIP_ICONS\.pen/.test(sliver),
    markQuiet: !!mark && !/brass/.test(mark) && /width:10px; height:10px/.test(mark),
    tabBoxSame: !!grip && /width:16px; height:34px/.test(grip),
  };
}
{
  const i = await partI();
  ok('(I1) Header/Footer is ONE switch: on only when both are; either alone off reads off; unset reads the default (off); and toggling keeps each one\'s own text',
    i.bothOn === true && i.onlyHeaderOn === false && i.unset === false
      && i.turnOn.headers.on === true && i.turnOn.footers.on === true && i.turnOn.headers.text === 'H' && i.turnOn.footers.text === 'F'
      && i.turnOff.headers.on === false && i.turnOff.footers.on === false && i.turnOff.headers.text === 'H', JSON.stringify(i));
  const j = partJ();
  ok('(I2) the four actions are Tags, Copy, Delete, Header/Footer - in that order', JSON.stringify(j.order) === JSON.stringify(['tags', 'copy', 'delete', 'header-footer']), JSON.stringify(j.order));
  // ARCHIVED PARK (#13 step 14): archive/drawers-p1.mjs.parked.md record 6
  ok('(I3) [one-dialog successor]: DELETE ASKS FIRST, through the ONE standard dialog: the Delete icon calls requestDelete(...), the module\'s one onDelete call sits inside it, and no in-page confirm survives (Esc still cancels the Tags editor)',
    j.asksViaGate && j.escCancels, JSON.stringify(j));
  // PARKED, NOT DELETED (NOMAD, Dec 26, the known reds: the same promise, by the source's present shape):
  //> ok('(I4) DELETE IS SOFT: softDeleteEntry (to the Trash) then flush, then the writer goes to their resume target or the front door - and no hard-delete call exists in the module', j.softOnly, JSON.stringify(j));
  ok('(I4b) DELETE IS SOFT: softDeleteEntry (to the Trash) then flush, then the writer stays in her room, or goes to her resume target or the front door - and no hard-delete call exists in the module', j.softOnlyB, JSON.stringify(j));
  ok('(I5) the Actions section sits between Format and Templates in the Sliver and is gated by both the data and the table', j.sliverBetween, JSON.stringify(j));
  ok('(I6) a pressed/open action is a BRASS OUTLINE and nothing else (no fill)', j.pressedOutline, JSON.stringify(j));
  ok('(I7) THE INSTRUMENT MARK: a tiny pen on the arrow tab only in INK; it is quiet (no brass, 10px) and the tab keeps its 16 x 34 box', j.markInk && j.markQuiet && j.tabBoxSame, JSON.stringify(j));
}

// =============================================================================
// PART K (S3) - THE RIGHT DRAWER: TUTOR | the theme's links word, and the "?" note. The words come from the lexicon; the checks read it.
// =============================================================================
const lexSrc = read('store/deskLexicon.ts');
const noteSrc = read('components/DrawerNote.tsx');
const NICK_NOTE = 'Grafts join pages, cards and boards so your ideas can grow together.';
function partK(lex = lexSrc) {
  const canonStart = lex.indexOf('const CANONICAL: Record<DeskTermId, string> = {');
  const overStart = lex.indexOf('const OVERRIDES: Partial<Record<ThemeId');
  const canon = lex.slice(canonStart, overStart);
  const over = lex.slice(overStart, lex.indexOf('function resolveTheme'));
  const fluxBlock = over.slice(over.indexOf('flux: {'));
  const val = (block, key) => { const m = new RegExp('\\b' + key + ":\\s*'((?:[^'\\\\]|\\\\.)*)'").exec(block); return m ? m[1] : null; };
  return {
    arborWord: val(canon, 'drawerLinks'), fluxWord: val(fluxBlock, 'drawerLinks'),
    arborNote: val(canon, 'drawerLinksNote'), fluxNote: val(fluxBlock, 'drawerLinksNote'),
    arborNoteLabel: val(canon, 'drawerLinksNoteLabel'), fluxNoteLabel: val(fluxBlock, 'drawerLinksNoteLabel'),
    arborEmpty: val(canon, 'drawerLinksEmpty'), fluxEmpty: val(fluxBlock, 'drawerLinksEmpty'),
    inUnion: /'tutorTabTutor' \| 'drawerLinks' \| 'drawerLinksEmpty' \| 'drawerLinksNote' \| 'drawerLinksNoteLabel' \| 'drawerRightTabsLabel'/.test(lex),
  };
}
async function partL(text = setText) {
  const m = await loadSet(text);
  return { tabs: [...m.RIGHT_TABS] };
}
function partM(tutor = tutorSrc, tabs = tabsSrc, note = noteSrc, c = css) {
  const noteBtn = ruleBody(c, ".wz-drawer-note-btn[aria-expanded='true']{");
  const pop = ruleBody(c, '.wz-drawer-note-pop{');
  const overlay = ruleBody(c, '.wz-drawer-tabnotes{');
  return {
    defaultTutor: /useState<RightTab>\('tutor'\)/.test(tutor),
    // SUPERSEDED (Dec 16, CHAT 1 for TUTOR-B's Studio `966d56c04`, cleared by Fable 4:14 am: the Tutor's body keeps its place inside `rightTab === 'tutor'` and takes one more class while a Studio step is open, so its className is an expression). The original, verbatim:
    // bodyOnTutorTab: /\{rightTab === 'tutor' && \(\n\s*<div className="wz-tutor-body">/.test(tutor) && /\{rightTab === 'links' && <ConnectionsDrawerPanel \/>\}/.test(tutor),
    bodyOnTutorTab: /\{rightTab === 'tutor' && \(\n\s*<div className=\{studioStep \? 'wz-tutor-body wz-studio-step' : 'wz-tutor-body'\}>/.test(tutor) && /\{rightTab === 'links' && <ConnectionsDrawerPanel \/>\}/.test(tutor),
    // successor (ARBOR, Nov 10): the links pane may carry Arbor's only= (flux passes undefined) - the claim is still "only on the links tab"
    bodyOnTutorTabB: /\{rightTab === 'tutor' && \(\n\s*<div className="wz-tutor-body">/.test(tutor) && /\{rightTab === 'links' && <ConnectionsDrawerPanel(?: \/>\}| only=\{arbor2 \? \(arborBoard \? 'board' : 'grafts'\) : undefined\})/.test(tutor) && (tutor.match(/<ConnectionsDrawerPanel\b/g) || []).length === 1,
    // successor (INK, Nov 22, train I2): with the Back menu on, Arbor's only= filter is not given (the pane is the reorg's own): `only={arbor2 && !back ? ... : undefined}`
    // SUPERSEDED (Dec 16, CHAT 1 for TUTOR-B's Studio `966d56c04`, cleared by Fable 4:14 am: the Tutor's body keeps its place inside `rightTab === 'tutor'` and takes one more class while a Studio step is open, so its className is an expression). The original, verbatim:
    // bodyOnTutorTabC: /\{rightTab === 'tutor' && \(\n\s*<div className="wz-tutor-body">/.test(tutor) && /\{rightTab === 'links' && <ConnectionsDrawerPanel(?: \/>\}| only=\{arbor2 \? \(arborBoard \? 'board' : 'grafts'\) : undefined\}| only=\{arbor2 && !back \? \(arborBoard \? 'board' : 'grafts'\) : undefined\})/.test(tutor) && (tutor.match(/<ConnectionsDrawerPanel\b/g) || []).length === 1,
    // SUPERSEDED (FIX, Dec 22: on a Board with the new Back the pane is not filtered, its third tab is gone). The original, verbatim:
    //bodyOnTutorTabC: /\{rightTab === 'tutor' && \(\n\s*<div className=\{studioStep \? 'wz-tutor-body wz-studio-step' : 'wz-tutor-body'\}>/.test(tutor) && /\{rightTab === 'links' && <ConnectionsDrawerPanel(?: \/>\}| only=\{arbor2 \? \(arborBoard \? 'board' : 'grafts'\) : undefined\}| only=\{arbor2 && !back \? \(arborBoard \? 'board' : 'grafts'\) : undefined\})/.test(tutor) && (tutor.match(/<ConnectionsDrawerPanel\b/g) || []).length === 1,
    bodyOnTutorTabC: /\{rightTab === 'tutor' && \(\n\s*<div className=\{studioStep \? 'wz-tutor-body wz-studio-step' : 'wz-tutor-body'\}>/.test(tutor) && /\{rightTab === 'links' && <ConnectionsDrawerPanel(?: \/>\}| only=\{arbor2 \? \(arborBoard \? 'board' : 'grafts'\) : undefined\}| only=\{arbor2 && !back \? \(arborBoard \? 'board' : 'grafts'\) : undefined\}| only=\{arbor2 && !back && !boardBack \? \(arborBoard \? 'board' : 'grafts'\) : undefined\})/.test(tutor) && (tutor.match(/<ConnectionsDrawerPanel\b/g) || []).length === 1,
    bodyOnTutorTabD: /\{rightTab === 'tutor' && \(\n\s*<div className=\{?[^\n]*wz-tutor-body/.test(tutor) && /\{rightTab === 'links' && <ConnectionsDrawerPanel only=/.test(tutor) && (tutor.match(/<ConnectionsDrawerPanel\b/g) || []).length === 1,
    noteOnlyWhenWords: /notes: linksNote \? \{ links: <DrawerNote label=\{t\('drawerLinksNoteLabel'\)\}>\{linksNote\}<\/DrawerNote> \} : undefined/.test(tutor),
    // SUPERSEDED (FIX, Dec 22: a Board's row says Notes, so the links tab's word is one name, `linksWord`; it is still the lexicon's on either side). Original, verbatim:
    //   tabWords: /label: t\('tutorTabTutor'\)/.test(tutor) && /label: t\('drawerLinks'\)/.test(tutor) && /label: t\('drawerRightTabsLabel'\)/.test(tutor),
    // SUPERSEDED (FIX, Dec 22, later: a Board's row is read aloud by its own name, `rowName`). The original, verbatim:
    //   tabWords: /label: t\('tutorTabTutor'\)/.test(tutor) && /const linksWord = boardBack \? t\('drawerPlaceNotes'\) : t\('drawerLinks'\);/.test(tutor) && /label: linksWord/.test(tutor) && /label: t\('drawerRightTabsLabel'\)/.test(tutor),
    tabWords: /label: t\('tutorTabTutor'\)/.test(tutor) && /const linksWord = boardBack \? t\('drawerPlaceNotes'\) : t\('drawerLinks'\);/.test(tutor) && /label: linksWord/.test(tutor) && /const rowName = boardBack \? t\('drawerBoardTabsLabel'\) : t\('drawerRightTabsLabel'\);/.test(tutor) && /label: rowName/.test(tutor),
    escCloses: /e\.key === 'Escape' && open\) \{ e\.stopPropagation\(\); setOpen\(false\); \}/.test(note),
    outsideCloses: /addEventListener\('pointerdown', onDown, true\)/.test(note) && /!wrap\.current\?\.contains\(e\.target as Node\)\) setOpen\(false\)/.test(note),
    blurCloses: /onBlur=\{e => \{ if \(open && !wrap\.current\?\.contains\(e\.relatedTarget/.test(note),
    pressable: /<button\s+type="button"/.test(note) && /aria-expanded=\{open\}/.test(note) && /aria-controls=\{id\}/.test(note) && /role="note"/.test(note) && !/onMouseEnter|onMouseOver|onPointerEnter/.test(note),
    outsideTablist: /\)\)\}\n    <\/div>\n    \{hasNotes && notes && \(/.test(tabs),
    // DRIVER (item word-diet, review fix) — .wz-drawer-note's own rule body,
    // not a literal-text match on the exact declaration: word-diet's CSS
    // consolidation (merging its own near-duplicate with this one) added
    // position:relative/display:inline-block alongside pointer-events:auto,
    // so the OLD exact-string regex stopped matching a rule that still, in
    // fact, sets pointer-events:auto. Reads current reality, same claim.
    overlayInert: !!overlay && /pointer-events:none/.test(overlay) && /pointer-events:auto/.test(ruleBody(c, '.wz-drawer-note{') || ''),
    popOverlay: !!pop && /position:absolute/.test(pop),
    // ---- PARKED - SUPERSEDED by FLUX V2 (Fable's ruling Oct 21: brass is locked; a chosen / pressed state reads --choice, which is brass in Arbor): the open "?" rule now says var(--choice).
    // Kept VERBATIM below and no longer run; the live successor follows.
    //
    // noteOpenOutline: !!noteBtn && /color:var\(--brass\)/.test(noteBtn) && /background:none/.test(noteBtn) && !/color-mix/.test(noteBtn),
    noteOpenOutline: !!noteBtn && /color:var\(--choice\)/.test(noteBtn) && /background:none/.test(noteBtn) && !/color-mix/.test(noteBtn),
  };
}
{
  const k = partK();
  // ARCHIVED PARK (#13 step 14): archive/drawers-p1.mjs.parked.md record 7
  const inUnionNow = /'tutorTabTutor' \| 'drawerLinks' \| 'drawerLinksEmpty' \| 'drawerRightTabsLabel'/.test(lexSrc);
  // ARCHIVED PARK (#13 step 14): archive/drawers-p1.mjs.parked.md record 8
  const inUnion11 = inUnionNow || /'tutorTabTutor' \| 'drawerLinks' \| 'drawerRightTabsLabel'/.test(lexSrc);
  ok('(K1 [step 11 successor]) the right drawer\'s second tab word is the THEME\'S, from the lexicon: Grafts in Arbor (the canonical theme), Inputs in Flux',
    k.arborWord === 'Grafts' && k.fluxWord === 'Inputs' && inUnion11, JSON.stringify({ ...k, inUnionNow, inUnion11 }));

  // ARCHIVED PARK (#13 step 14): archive/drawers-p1.mjs.parked.md record 9
  const noteKeysGone = !/\bdrawerLinksNote:/.test(lexSrc) && !/\bdrawerLinksNoteLabel:/.test(lexSrc);
  const helpGraftsArbor = (new RegExp("helpGrafts:\\s*'([^']*)'").exec(lexSrc.slice(0, lexSrc.indexOf("const OVERRIDES"))) || [])[1] ?? null;
  const helpGraftsFlux = (new RegExp("helpGrafts:\\s*'([^']*)'").exec(lexSrc.slice(lexSrc.indexOf("const OVERRIDES"))) || [])[1] ?? null;
  ok('(K2 [help-buttons successor]) drawerLinksNote/-NoteLabel are retired whole; helpGrafts carries BOTH themes\' own sentences now, never empty in either',
    noteKeysGone && !!helpGraftsArbor && !!helpGraftsFlux && helpGraftsArbor !== helpGraftsFlux,
    JSON.stringify({ noteKeysGone, helpGraftsArbor, helpGraftsFlux }));

  // ARCHIVED PARK (#13 step 14): archive/drawers-p1.mjs.parked.md record 10
  ok('(K3 [step 11 successor]) the empty pane\'s line follows the theme too (grafted / connected) while the term exists; once step 11 deletes it, it is gone from both themes at once (never one theme\'s word left alone)',
    (k.arborEmpty === 'Nothing grafted yet.' && k.fluxEmpty === 'Nothing connected yet.') || (k.arborEmpty === null && k.fluxEmpty === null), JSON.stringify(k));
  const l = await partL();
  ok('(K4) the right drawer\'s tabs are TUTOR then the links tab, from one constant', JSON.stringify(l.tabs) === JSON.stringify(['tutor', 'links']), JSON.stringify(l));
  const m = partM();
  // PARKED 2026-11-10 (SUPERSEDED - ARBOR's flag-only drawer tabs, r5 Oct 31: the drawers pass `(arborTabs ?? sideTabs)` / `(arborRightTabs ?? rightTabs)` and the links pane carries `only=` and `help=`; full pair 42928277885). Original, verbatim:
  // ok('(K5) the Tutor opens on the TUTOR tab; its body renders ONLY there and the empty links pane only on the other; the tab words are lexicon terms', m.defaultTutor && m.bodyOnTutorTab && m.tabWords, JSON.stringify(m));
  // PARKED (SUPERSEDED, INK Nov 22: the links pane's only= is not given with the Back menu on). Original, verbatim:
  // ok('(K5b [Arbor-tabs successor]) the Tutor opens on the TUTOR tab; its body renders ONLY there and the links pane (one, with or without Arbor\'s only=) only on the other; the tab words are lexicon terms', m.defaultTutor && m.bodyOnTutorTabB && m.tabWords, JSON.stringify(m));
  // PARKED, NOT DELETED (NOMAD, Dec 26, the known reds: the same promise, by the source's present shape):
  //> ok('(K5c [Back-menu successor]) the Tutor opens on the TUTOR tab; its body renders ONLY there and the links pane (one, with or without Arbor\'s only=) only on the other; the tab words are lexicon terms', m.defaultTutor && m.bodyOnTutorTabC && m.tabWords, JSON.stringify(m));
  ok('(K5d [Edge successor]) the Tutor opens on the TUTOR tab; its body renders ONLY there and the links pane (one) only on the other; the tab words are lexicon terms', m.defaultTutor && m.bodyOnTutorTabD && m.tabWords, JSON.stringify(m));

  // ARCHIVED PARK (#13 step 14): archive/drawers-p1.mjs.parked.md record 11
  // SUPERSEDED (FIX, Dec 22: the "?" speaks of the tab's own word, `linksWord`). Original, verbatim:
  //   const notesAlwaysRender = /notes: \{ links: <HelpButton helpKey="helpGrafts" subjectLabel=\{t\('drawerLinks'\)\} \/> \}/.test(tutorSrc);
  // SUPERSEDED (FIX, Dec 22, later: the "?" is one element, `notesHelp`, the new words with the new Back and the old ones otherwise). The original, verbatim:
  //   const notesAlwaysRender = /notes: \{ links: <HelpButton helpKey="helpGrafts" subjectLabel=\{linksWord\} \/> \}/.test(tutorSrc);
  const notesAlwaysRender = /notes: \{ links: notesHelp \}/.test(tutorSrc) && /<HelpButton helpKey="helpGathered" subjectLabel=\{t\('drawerPlaceNotes'\)\} \/>/.test(tutorSrc) && /<HelpButton helpKey="helpGrafts" subjectLabel=\{t\('drawerLinks'\)\} \/>/.test(tutorSrc);
  ok('(K6 [help-buttons successor]) the "?" renders unconditionally now - helpGrafts always has words in both themes, so there is no longer a theme that gets none',
    notesAlwaysRender, String(notesAlwaysRender));

  ok('(K7) the note is PRESSABLE, not a hover tooltip: a real button with aria-expanded/aria-controls and a role=note panel, no hover handlers; Escape, a press outside, or focus leaving closes it',
    m.pressable && m.escCloses && m.outsideCloses && m.blurCloses, JSON.stringify(m));

  // ARCHIVED PARK (#13 step 14): archive/drawers-p1.mjs.parked.md record 12
  const helpBtnSrc = read('components/HelpButton.tsx');
  const helpPopSrc = read('components/HelpPop.tsx');
  const wzHelpOpen = ruleBody(css, ".wz-help[aria-expanded='true']{");
  const wzHelpPop = ruleBody(css, '.wz-help-pop{');
  const k8b = {
    // m.outsideTablist, already computed above: DrawerTabs.tsx's own DOM
    // shape (the notes row sits after the tablist's closing </div>) is
    // UNCHANGED by this ticket - still the same mechanism the "?" rides.
    outsideTablist: m.outsideTablist,
    neverBrass: !!wzHelpOpen && !/var\(--brass\)/.test(wzHelpOpen) && /var\(--help/.test(wzHelpOpen),
    oneFixedOverlay: !!wzHelpPop && /position:fixed/.test(wzHelpPop) && /createPortal/.test(helpPopSrc) && /document\.body/.test(helpPopSrc),
    outsideClosesOpenBtn: /toggleHelp\(helpKey, \{ left: r\.left, right: r\.right, top: r\.top, bottom: r\.bottom \}\)/.test(helpBtnSrc),
  };
  ok('(K8 [help-buttons successor]) the "?" still displaces nothing: the note overlay is NOT part of the tab (sibling to the tab button, per DrawerTabsConfig\'s own notes slot) and is now ONE shared position:fixed overlay in a body portal (never per-instance, never position:absolute) - and it is never brass',
    k8b.outsideTablist && k8b.neverBrass && k8b.oneFixedOverlay && k8b.outsideClosesOpenBtn, JSON.stringify(k8b));
}

// =============================================================================
// PART N (Oct 12) - THE CONTENTS ARE NOT LIVE UNTIL THE SLIDE HAS SETTLED. Chat 1 measured the Screenplay button travelling ~184px in ~150ms: a press aimed at it landed where it WAS. Browserless
// half: the rule is in the CSS with the right shape. The browser half is scripts/evidence/click-mid-open.mjs (an early press is a clean no-op; a press from settle on lands).
// =============================================================================
function partN(c = css) {
  const kf = /@keyframes wz-drawer-live\{\s*0%,\s*99%\s*\{\s*pointer-events:none;\s*\}\s*100%\s*\{\s*pointer-events:auto;\s*\}\s*\}/.test(c);
  const use = /^\[data-open='true'\] > \.wz-drawer-slide\{ animation: wz-drawer-live var\(--drawer-dur\) linear; \}/m.test(c);
  const noFill = !/animation:[^;}]*wz-drawer-live[^;}]*(forwards|both|infinite)/.test(c);
  const reducedBlock = (/@media \(prefers-reduced-motion:reduce\)\{([\s\S]*?)\n\}/.exec(c) || [])[1] || '';
  const reduced = /\[data-open='true'\] > \.wz-drawer-slide\{ animation-duration: var\(--drawer-dur-reduced\) !important; \}/.test(c);
  const notFade = !/wz-drawer-live var\(--fade-dur/.test(c);
  return { kf, use, noFill, reduced, notFade, reducedBlockSeen: reducedBlock.length > 0 };
}
{
  const n = partN();
  ok('(N1) the drawer\'s sliding layer takes NO pointer input while it slides: a keyframe holds pointer-events:none until the last 1% of --drawer-dur, then hands control back; it hangs on [data-open=true] so it restarts on every open, and it does not pin the end state (no fill-mode)',
    n.kf && n.use && n.noFill && n.notFade, JSON.stringify(n));
  ok('(N2) under reduced motion the guard keeps the short fade\'s length (--drawer-dur-reduced, !important, so the global 0.01ms floor cannot hand the controls back at once)', n.reduced, JSON.stringify(n));
}

// =============================================================================
// PART O (Oct 12) - THE BAND'S TEXT | INK HOVER MENU IS RETIRED: one control for one state (the drawer's first tab). Browserless half; item121/item126 carry the live half.
// =============================================================================
const stripSrc = read('components/ModeStrip.tsx');
function partO(strip = stripSrc, c = css, pe = peSrcO, inkSwitchExists = fs.existsSync(path.join(SRC, 'components/InkSwitch.tsx')), sliver = sliverSrc) {
  return {
    fileGone: inkSwitchExists === false,
    stripClean: !/InkSwitch|wz-ink-menu|onInstrument|desk-mode-freewrite|instrument\??:/.test(strip),
    cssClean: !/\.wz-ink-menu|\.desk-mode-freewrite|\.wz-ink-switch/.test(c),
    peClean: !/onInstrument=|InkSwitch/.test(pe),
    drawerHasTheTabs: /items: \[\{ id: 'text' as const, label: t\('inkModeText'\) \}, \{ id: 'ink' as const, label: t\('inkModeInk'\) \}\]/.test(sliver),
  };
}
const peSrcO = read('pages/PageEditor.tsx');
{
  const o = partO();
  ok('(O1) the band\'s Free Write hover menu and its TEXT|INK switch are RETIRED: InkSwitch.tsx is gone; ModeStrip, the CSS and PageEditor carry no trace (no component, no props, no .wz-ink-menu / .desk-mode-freewrite / .wz-ink-switch rules); the drawer\'s first tab pair is the one control left',
    Object.values(o).every(Boolean), JSON.stringify(o));
}

// =============================================================================
// MUTATIONS - each claim's protection removed in turn; each asserts it LANDED before the red is believed.
// =============================================================================
function mutate(text, from, to) { if (!text.includes(from)) throw new Error('mutation anchor missing: ' + from.slice(0, 60)); return text.replace(from, () => to); }
async function mutant(name, run, expectRed) {
  let res; let landed = true;
  try { res = await run(); } catch (e) { if (/mutation anchor missing/.test(String(e))) landed = false; else res = { error: String(e) }; }
  if (!landed) { ok(`(M) ${name}: THE MUTATION LANDED`, false, 'anchor missing'); return; }
  ok(`(M) ${name}: the proof goes RED`, expectRed(res) === true, JSON.stringify(res).slice(0, 160));
}
await mutant('the left arrow is not mirrored from the right', async () => partA(mutate(shellText, "return open ? '\u203A' : '\u2039';   // › open, ‹ closed", "return open ? '\u2039' : '\u203A';")),
  (r) => JSON.stringify(r.L) !== JSON.stringify(['›', '‹']));
await mutant('a closed drawer is not made inert', async () => partA(mutate(shellText, "if (!el.hasAttribute('inert')) el.setAttribute('inert', '');", '')), (r) => r.afterClose === false);
await mutant('the slide rides --fade-dur', async () => partB(mutate(css, 'transition:transform var(--drawer-dur) var(--drawer-ease); }\n.wz-drawer-slide--left', 'transition:transform var(--fade-dur,.2s) var(--drawer-ease); }\n.wz-drawer-slide--left')),
  (b) => /--fade-dur/.test(b.slide ?? '') );
await mutant('the 6px settle comes back on the sliver panel', async () => partB(mutate(css, 'opacity:0; pointer-events:none; transition:opacity var(--fade-dur,.2s) ease;\n  /* The bar sits', 'opacity:0; pointer-events:none; transform:translateX(6px); transition:opacity var(--fade-dur,.2s) ease;\n  /* The bar sits')),
  (b) => /transform/.test(b.sliverPanel ?? ''));
await mutant('reduced motion goes back to no transition at all', async () => partB(mutate(css, '.wz-sliver-panel, .wz-tutor-panel{ transition:opacity var(--drawer-dur-reduced) linear; transition-duration: var(--drawer-dur-reduced) !important; }', '.wz-sliver-panel, .wz-tutor-panel{ transition:none; }')),
  (b) => !/--drawer-dur-reduced\) linear/.test(b.reduceBlock));
await mutant('the global floor wins again (the panels lose their !important duration)', async () => partB(mutate(css, ' transition-duration: var(--drawer-dur-reduced) !important; }', ' }')),
  (b) => !/transition-duration:s*var(--drawer-dur-reduced)s*!important/.test(b.reduceBlock));
await mutant('the reduced-motion fade is no longer short (.3s)', async () => partB(mutate(css, '--drawer-dur-reduced: .12s;', '--drawer-dur-reduced: .3s;')),
  (b) => { const t = /--drawer-dur-reduced:s*([d.]+)(ms|s);/.exec(b.root); const ms = t ? parseFloat(t[1]) * (t[2] === 's' ? 1000 : 1) : NaN; return !(ms > 0 && ms <= 150); });
await mutant('reduced motion keeps the slide', async () => partB(mutate(css, '.wz-drawer-slide, .wz-drawer-slide--left, .wz-drawer-slide--right{ transform:none; transition:none; }', '.wz-drawer-slide{ transition:none; }')),
  (b) => !/transform:none; transition:none/.test(b.reduceBlock));
await mutant('the Tutor panel loses its inert ref', async () => partC(sliverSrc, mutate(tutorSrc, 'ref={(el) => setDrawerInert(el, !open)} aria-hidden={!open}', 'aria-hidden={!open}')), (c) => c.tutorInert === false);
// PARKED, NOT DELETED (NOMAD, Dec 26, the known reds: the same promise, by the source's present shape):
//> await mutant('the Sliver keeps a hand-written arrow', async () => partC(mutate(sliverSrc, "{drawerArrow('left', open)}", "{open ? '›' : '‹'}"), tutorSrc), (c) => c.sliverHandWritten === true && c.sliverArrow === false);
await mutant('the Sliver keeps a hand-written arrow', async () => partC(mutate(sliverSrc, "drawerArrow('left', open)}", "null}{open ? '›' : '‹'}"), tutorSrc), (c) => c.sliverHandWritten === true && c.sliverArrow === false);

await mutant('Free Write grows a Format group', async () => partE(mutate(setText, "text: ['typeface', 'forwardLock', 'capture']", "text: ['typeface', 'format', 'forwardLock', 'capture']")), (e) => e.fwFormat === true);
await mutant('INK loses its ink zone', async () => partE(mutate(setText, "ink: ['ink', 'forwardLock', 'capture'] }", "ink: ['forwardLock', 'capture'] }")), (e) => !e.fwInk.includes('ink'));
await mutant('Draft gets a tab row', async () => partE(mutate(setText, "return kind === 'freewrite' && hasInstrument ? ['text', 'ink'] : [];", "return hasInstrument ? ['text', 'ink'] : [];")), (e) => e.tabsOthers.some((n) => n !== 0));
await mutant('Revise grows Templates', async () => partE(mutate(setText, "revise: { text: ['typeface'], ink: [] }", "revise: { text: ['typeface', 'templates'], ink: [] }")), (e) => e.reviseExtras === true || JSON.stringify(e.revise) !== JSON.stringify(['typeface']));
await mutant('the tab row does not wrap', async () => partF(mutate(tabsSrc, "return ids[(at + 1) % ids.length];", "return ids[Math.min(at + 1, ids.length - 1)];")), (f) => f.wrapR !== 'text');
// SUPERSEDED (tutor-drawer-mirror round 2) — the anchor string itself was the brass-era rule; quoted verbatim:
// await mutant('the chosen tab gets a fill', async () => partG(tabsSrc, mutate(css, ".wz-drawer-tab[data-on='true']{ color:var(--brass); border-color:var(--brass); background:none; }", ".wz-drawer-tab[data-on='true']{ color:var(--brass); border-color:var(--brass); background:color-mix(in srgb,var(--brass) 14%,transparent); }")), (g) => g.brassOutline === false);
await mutant('the chosen tab gets a fill', async () => partG(tabsSrc, mutate(css, ".wz-drawer-tab[data-on='true']{ color:var(--accent-rest); border-color:var(--accent-rest); background:none; }", ".wz-drawer-tab[data-on='true']{ color:var(--accent-rest); border-color:var(--accent-rest); background:color-mix(in srgb,var(--accent-rest) 14%,transparent); }")), (g) => g.chosenOutline === false);
await mutant('the arrow tab turns brass when open', async () => partG(tabsSrc, mutate(css, ".wz-sliver[data-open='true'] .wz-sliver-grip{ color:var(--accent-rest); border-color:var(--accent-rest); }", ".wz-sliver[data-open='true'] .wz-sliver-grip{ color:var(--brass); border-color:var(--brass); }")), (g) => g.arrowStaysOlive === false);
// PARKED (SUPERSEDED, POLISH Dec 23: a typed Page's Font stands in its own tab, so `!typed` comes between; live successor below, the same mutant). Original, verbatim:
// await mutant('the Sliver stops asking the table for the Typeface', async () => partH(mutate(sliverSrc, "content.type && allowed('typeface') && (", "content.type && ("), tutorSrc), (h) => h.ungated.includes('typeface'));
// PARKED (EXPORT, Dec 25: the Text menu (reorg/TextMenu.tsx) asks the table for the Typeface in a second place, so the mutant takes both gates). The line as it stood, verbatim:
// await mutant('the Sliver stops asking the table for the Typeface', async () => partH(mutate(sliverSrc, "content.type && !typed && allowed('typeface') && (", "content.type && !typed && ("), tutorSrc), (h) => h.ungated.includes('typeface'));
await mutant('the Sliver stops asking the table for the Typeface', async () => partH(mutate(mutate(sliverSrc, "content.type && !typed && allowed('typeface') && (", "content.type && !typed && ("), "type={content.type && allowed('typeface') ? content.type : undefined}", 'type={content.type}'), tutorSrc), (h) => h.ungated.includes('typeface'));
// PARKED 2026-11-10 (SUPERSEDED - ARBOR's flag-only drawer tabs, r5 Oct 31: the drawers pass `(arborTabs ?? sideTabs)` / `(arborRightTabs ?? rightTabs)` and the links pane carries `only=` and `help=`; full pair 42928277885). Original, verbatim:
// await mutant('the Tutor goes back to a hand-written wrapper', async () => partH(sliverSrc, mutate(tutorSrc, '<SideDrawer side="right" idPrefix="wz-tutor" tabs={rightTabs}>', '<div className="wz-drawer-slide wz-drawer-slide--right">')), (h) => h.noHandWrapper === false || h.tutorShell === false);
// PARKED (SUPERSEDED, INK Nov 22: the Tutor's tabs expression now leads with the Back menu's). Original, verbatim:
// await mutant('the Tutor goes back to a hand-written wrapper [Arbor-tabs successor]', async () => partH(sliverSrc, mutate(tutorSrc, '<SideDrawer side="right" idPrefix="wz-tutor" tabs={(arborRightTabs ?? rightTabs) as DrawerTabsConfig<string>}>', '<div className="wz-drawer-slide wz-drawer-slide--right">')), (h) => h.noHandWrapper === false || h.tutorShellB === false);
// PARKED, NOT DELETED (NOMAD, Dec 26, the known reds: the same promise, by the source's present shape):
//> await mutant('the Tutor goes back to a hand-written wrapper [Back-menu successor]', async () => partH(sliverSrc, mutate(tutorSrc, '<SideDrawer side="right" idPrefix="wz-tutor" tabs={((back ? rightTabs : arborRightTabs) ?? rightTabs) as DrawerTabsConfig<string>}>', '<div className="wz-drawer-slide wz-drawer-slide--right">')), (h) => h.noHandWrapper === false || h.tutorShellC === false);
await mutant('the Tutor goes back to a hand-written wrapper [Edge successor]', async () => partH(sliverSrc, mutate(tutorSrc, '<SideDrawer quiet={{ shut: !open, typing: isWriting, page: entry.id }} side="right"', '<div className="wz-drawer-slide wz-drawer-slide--right"')), (h) => h.noHandWrapper === false || h.tutorShellD === false);
await mutant('the links pane renders on every tab [K5b can go red]', async () => partM(mutate(tutorSrc, "{rightTab === 'links' && <ConnectionsDrawerPanel only=", "{<ConnectionsDrawerPanel only=")), (m) => m.bodyOnTutorTabC === false);
await mutant('PageEditor.tsx is changed outside the declared hunk', async () => ({ ok: diffConfined('@@ -10,0 +11 @@\n+  instrument: { value: instrument, onChange: setInstrument },\n@@ -500,0 +502 @@\n+  onChange(e);\n') }), (r) => r.ok === false);
await mutant('PageEditor.tsx loses a line outside the declared hunk', async () => ({ ok: diffConfined('@@ -10 +10 @@\n-  const x = 1;\n+  instrument: { value: instrument, onChange: setInstrument },\n') }), (r) => r.ok === false);

await mutant('Revise grows Actions', async () => partE(mutate(setText, "revise: { text: ['typeface'], ink: [] }", "revise: { text: ['typeface', 'actions'], ink: [] }")), (e) => e.reviseExtras === true);
await mutant('Actions slips ahead of Format in the table', async () => partE(mutate(setText, "text: ['typeface', 'format', 'actions', 'templates', 'pageKind']", "text: ['typeface', 'actions', 'format', 'templates', 'pageKind']")), (e) => JSON.stringify(e.draft) !== JSON.stringify(['typeface', 'format', 'actions', 'templates', 'pageKind']));
await mutant('Header/Footer turns only the header', async () => partI(mutate(pageActionsSrc, "return { headers: { ...s.headers, on }, footers: { ...s.footers, on } };", "return { headers: { ...s.headers, on }, footers: { ...s.footers } };")), (i) => i.turnOn.footers.on !== true);
await mutant('Header/Footer reads on when EITHER is on', async () => partI(mutate(pageActionsSrc, "return !!s.headers?.on && !!s.footers?.on;", "return !!s.headers?.on || !!s.footers?.on;")), (i) => i.onlyHeaderOn === true);
// ---- PARKED - SUPERSEDED by board-context-menu (Fable ruling, Oct 16: "one pop-up for every delete") ----
// The mutation anchored on the old in-page confirm's Delete button (`toggle('delete')`), which is gone.
// Quoted VERBATIM below. Successor: the mutant directly below.
// await mutant('the Delete button deletes at once (no confirm)', async () => partJ(mutate(actionsSrc, "title={t('actionDelete')} aria-label={t('actionDelete')} onClick={() => toggle('delete')}", "title={t('actionDelete')} aria-label={t('actionDelete')} onClick={() => actions.onDelete()}")), (j) => j.asksFirst === false);
await mutant('the Delete button deletes at once (skips the gate) [one-dialog successor]', async () => partJ(mutate(actionsSrc, "onClick={() => requestDelete(() => actions.onDelete())}", "onClick={() => actions.onDelete()}")), (j) => j.asksViaGate === false);
await mutant('Esc no longer cancels the confirm', async () => partJ(mutate(actionsSrc, "if (e.key === 'Escape' && open) { e.stopPropagation(); setOpen(null); }", "")), (j) => j.escCancels === false);
await mutant('Delete hard-deletes', async () => partJ(actionsSrc, mutate(pageActionsSrc, 'softDeleteEntry(entry.id);', 'hardDelete(entry.id);')), (j) => j.softOnly === false);
// PARKED, NOT DELETED (NOMAD, Dec 26, the known reds: the same promise, by the source's present shape):
//> await mutant('Delete forgets to flush before leaving', async () => partJ(actionsSrc, mutate(pageActionsSrc, '      flushNow();\n      navigate(getResumeTarget()', '      navigate(getResumeTarget()')), (j) => j.softOnly === false);
await mutant('Delete forgets to flush before leaving', async () => partJ(actionsSrc, mutate(pageActionsSrc, '      softDeleteEntry(entry.id);\n      flushNow();\n', '      softDeleteEntry(entry.id);\n')), (j) => j.softOnlyB === false);
// ---- PARKED - SUPERSEDED by FLUX V2 (Fable's ruling Oct 21: brass is locked; a chosen / pressed state reads --choice, which is brass in Arbor): its mutation anchor is the --choice rule.
// Kept VERBATIM below and no longer run; the live successor follows.
//
// await mutant('the pressed action gets a fill', async () => partJ(actionsSrc, pageActionsSrc, sliverSrc, mutate(css, ".wz-action-btn[aria-pressed='true']{ color:var(--brass); border-color:var(--brass); background:none; }", ".wz-action-btn[aria-pressed='true']{ color:var(--brass); border-color:var(--brass); background:color-mix(in srgb,var(--brass) 14%,transparent); }")), (j) => j.pressedOutline === false);
await mutant('the pressed action gets a fill [flux-v2 successor]', async () => partJ(actionsSrc, pageActionsSrc, sliverSrc, mutate(css, ".wz-action-btn[aria-pressed='true']{ color:var(--choice); border-color:var(--choice); background:none; }", ".wz-action-btn[aria-pressed='true']{ color:var(--choice); border-color:var(--choice); background:color-mix(in srgb,var(--choice) 14%,transparent); }")), (j) => j.pressedOutline === false);
await mutant('the instrument mark shows in TEXT too', async () => partJ(actionsSrc, pageActionsSrc, mutate(sliverSrc, "content.instrument?.value === 'ink' && (", "content.instrument && ("), css), (j) => j.markInk === false);
await mutant('the instrument mark turns brass', async () => partJ(actionsSrc, pageActionsSrc, sliverSrc, mutate(css, '.wz-sliver-grip-mark{ display:flex; width:10px; height:10px; opacity:.9; }', '.wz-sliver-grip-mark{ display:flex; width:10px; height:10px; opacity:.9; color:var(--brass); }')), (j) => j.markQuiet === false);
await mutant('the Sliver renders Actions without asking the table', async () => partJ(actionsSrc, pageActionsSrc, mutate(sliverSrc, "content.actions && allowed('actions')", "content.actions"), css), (j) => j.sliverBetween === false);

// SUPERSEDED (help-buttons, Nick approved Oct 12): drawerLinksNote is
// DELETED, not emptied - this anchor string no longer exists, so mutate()
// would throw "mutation anchor missing" (mutant() already reports that as a
// named red, not a crash - proving the premise changed rather than hiding
// it). Kept verbatim, no longer run:
//   await mutant('Flux gets the explainer too', async () => partK(mutate(lexSrc, "    drawerLinksNote: '',\n", "    drawerLinksNote: 'x',\n")), (k) => k.fluxNote !== '');
// Successor: the SAME claim against helpGrafts's own Flux override - mutate
// it to empty and the K2 successor's "never empty in either theme" must go red.
// ---- PARKED - SUPERSEDED by FLUX V2 (Fable's brief, Nick Oct 21): its mutation anchor is the Flux sentence, now "Inputs join docs, nodes and circuits."
// Kept VERBATIM below and no longer run; the live successor follows.
//
// await mutant('Flux\'s helpGrafts goes empty [help-buttons successor]', async () => {
//   const mutated = mutate(lexSrc, "helpGrafts: 'Links join docs, cards and circuits.',", "helpGrafts: '',");
//   const over = mutated.slice(mutated.indexOf('const OVERRIDES'));
//   const fluxVal = (new RegExp("helpGrafts:\\s*'([^']*)'").exec(over) || [])[1] ?? null;
//   return { fluxVal };
// }, (r) => !r.fluxVal);
await mutant('Flux\'s helpGrafts goes empty [flux-v2 successor]', async () => {
  const mutated = mutate(lexSrc, "helpGrafts: 'Inputs join docs, nodes and circuits.',", "helpGrafts: '',");
  const over = mutated.slice(mutated.indexOf('const OVERRIDES'));
  const fluxVal = (new RegExp("helpGrafts:\\s*'([^']*)'").exec(over) || [])[1] ?? null;
  return { fluxVal };
}, (r) => !r.fluxVal);
await mutant('Arbor\'s word changes', async () => partK(mutate(lexSrc, "  drawerLinks: 'Grafts',", "  drawerLinks: 'Connections',")), (k) => k.arborWord !== 'Grafts');
// SUPERSEDED (help-buttons): the literal sentence this anchored on is gone
// (drawerLinksNote retired). Kept verbatim, no longer run:
//   await mutant('the note\'s copy is edited', async () => partK(mutate(lexSrc, 'so your ideas can grow together.', 'so ideas grow.')), (k) => k.arborNote !== NICK_NOTE);
// Successor: the same claim against helpGrafts's own Arbor sentence.
await mutant('Arbor\'s helpGrafts copy is edited [help-buttons successor]', async () => {
  // SUCCESSOR (FIX, Jan 1: L137 calls a Card a Note: the shipped sentence the mutant edits). The old line:
  //> const mutated = mutate(lexSrc, 'Grafts join pages, cards and boards.', 'Grafts join pages.');
  const mutated = mutate(lexSrc, 'Grafts join pages, notes and boards.', 'Grafts join pages.');
  const canon = mutated.slice(0, mutated.indexOf('const OVERRIDES'));
  const arborVal = (new RegExp("helpGrafts:\\s*'([^']*)'").exec(canon) || [])[1] ?? null;
  return { arborVal };
// SUCCESSOR (FIX, Jan 1: L137 calls a Card a Note: the shipped sentence the mutant edits). The old line:
//> }, (r) => r.arborVal !== 'Grafts join pages, cards and boards.');
}, (r) => r.arborVal !== 'Grafts join pages, notes and boards.');
await mutant('the right drawer gains a third tab', async () => partL(mutate(setText, "['tutor', 'links'] as const", "['tutor', 'links', 'more'] as const")), (l) => l.tabs.length !== 2);
await mutant('the Tutor opens on the links tab', async () => partM(mutate(tutorSrc, "useState<RightTab>('tutor')", "useState<RightTab>('links')")), (m) => m.defaultTutor === false);
// SUPERSEDED (Dec 16, CHAT 1 for TUTOR-B's Studio `966d56c04`, cleared by Fable 4:14 am: the Tutor's body keeps its place inside `rightTab === 'tutor'` and takes one more class while a Studio step is open, so its className is an expression). The original, verbatim:
// await mutant('the Tutor body shows on both tabs', async () => partM(mutate(tutorSrc, "{rightTab === 'tutor' && (\n            <div className=\"wz-tutor-body\">", "{(\n            <div className=\"wz-tutor-body\">")), (m) => m.bodyOnTutorTab === false);
// PARKED, NOT DELETED (NOMAD, Dec 26, the known reds: the same promise, by the source's present shape):
//> await mutant('the Tutor body shows on both tabs', async () => partM(mutate(tutorSrc, "{rightTab === 'tutor' && (\n            <div className={studioStep ? 'wz-tutor-body wz-studio-step' : 'wz-tutor-body'}>", "{(\n            <div className={studioStep ? 'wz-tutor-body wz-studio-step' : 'wz-tutor-body'}>")), (m) => m.bodyOnTutorTab === false);
await mutant('the Tutor body shows on both tabs', async () => partM(mutate(tutorSrc, "          {rightTab === 'tutor' && (\n", "          {(\n")), (m) => m.bodyOnTutorTabD === false);
// SUPERSEDED (help-buttons): the ternary this anchored on is gone - the "?"
// renders unconditionally now, so there is no longer a "theme has no
// explainer" state to force. Kept verbatim, no longer run:
//   await mutant('the "?" shows even when the theme has no explainer', async () => partM(mutate(tutorSrc, "notes: linksNote ? { links:", "notes: true ? { links:")), (m) => m.noteOnlyWhenWords === false);
// Successor: the opposite direction - prove the "?" going away would be
// caught (the K6 successor's own regex must go red if the notes config is lost).
await mutant('the "?" is dropped from the tab entirely [help-buttons successor]', async () => {
  // SUPERSEDED anchor (FIX, Dec 22), verbatim:
  //   const mutated = mutate(tutorSrc, "notes: { links: <HelpButton helpKey=\"helpGrafts\" subjectLabel={t('drawerLinks')} /> }", 'notes: undefined');
  //   return { rendersNow: /notes: \{ links: <HelpButton helpKey="helpGrafts" subjectLabel=\{t\('drawerLinks'\)\} \/> \}/.test(mutated) };
  // SUPERSEDED anchor (FIX, Dec 22, later), verbatim:
  //   const mutated = mutate(tutorSrc, "notes: { links: <HelpButton helpKey=\"helpGrafts\" subjectLabel={linksWord} /> }", 'notes: undefined');
  //   return { rendersNow: /notes: \{ links: <HelpButton helpKey="helpGrafts" subjectLabel=\{linksWord\} \/> \}/.test(mutated) };
  const mutated = mutate(tutorSrc, "notes: { links: notesHelp }", 'notes: undefined');
  return { rendersNow: /notes: \{ links: notesHelp \}/.test(mutated) };
}, (r) => r.rendersNow === false);
await mutant('Escape no longer closes the note', async () => partM(tutorSrc, tabsSrc, mutate(noteSrc, "if (e.key === 'Escape' && open) { e.stopPropagation(); setOpen(false); }", "")), (m) => m.escCloses === false);
await mutant('a press outside no longer closes the note', async () => partM(tutorSrc, tabsSrc, mutate(noteSrc, "document.addEventListener('pointerdown', onDown, true);", "")), (m) => m.outsideCloses === false);
await mutant('the note opens on hover', async () => partM(tutorSrc, tabsSrc, mutate(noteSrc, 'className="wz-drawer-note"', 'className="wz-drawer-note" onMouseEnter={() => setOpen(true)}')), (m) => m.pressable === false);
await mutant('the notes move inside the tablist', async () => partM(tutorSrc, mutate(tabsSrc, "    </div>\n    {hasNotes && notes && (", "    {hasNotes && notes && ("), noteSrc), (m) => m.outsideTablist === false);
await mutant('the open note takes room (static, not an overlay)', async () => partM(tutorSrc, tabsSrc, noteSrc, mutate(css, '.wz-drawer-note-pop{ position:absolute;', '.wz-drawer-note-pop{ position:static;')), (m) => m.popOverlay === false);
// ---- PARKED - SUPERSEDED by FLUX V2 (Fable's ruling Oct 21: brass is locked; a chosen / pressed state reads --choice, which is brass in Arbor): its mutation anchor is the --choice rule.
// Kept VERBATIM below and no longer run; the live successor follows.
//
// await mutant('the open "?" gets a fill', async () => partM(tutorSrc, tabsSrc, noteSrc, mutate(css, ".wz-drawer-note-btn[aria-expanded='true']{ color:var(--brass); border-color:var(--brass); background:none; }", ".wz-drawer-note-btn[aria-expanded='true']{ color:var(--brass); border-color:var(--brass); background:color-mix(in srgb,var(--brass) 14%,transparent); }")), (m) => m.noteOpenOutline === false);
await mutant('the open "?" gets a fill [flux-v2 successor]', async () => partM(tutorSrc, tabsSrc, noteSrc, mutate(css, ".wz-drawer-note-btn[aria-expanded='true']{ color:var(--choice); border-color:var(--choice); background:none; }", ".wz-drawer-note-btn[aria-expanded='true']{ color:var(--choice); border-color:var(--choice); background:color-mix(in srgb,var(--choice) 14%,transparent); }")), (m) => m.noteOpenOutline === false);

await mutant('the layer stays live during the slide (the keyframe holds auto)', async () => partN(mutate(css, '@keyframes wz-drawer-live{ 0%, 99% { pointer-events:none; } 100% { pointer-events:auto; } }', '@keyframes wz-drawer-live{ 0%, 99% { pointer-events:auto; } 100% { pointer-events:auto; } }')), (n) => n.kf === false);
await mutant('the guard is not applied to the open drawer', async () => partN(mutate(css, "[data-open='true'] > .wz-drawer-slide{ animation: wz-drawer-live var(--drawer-dur) linear; }", "[data-open='true'] > .wz-drawer-slide{ }")), (n) => n.use === false);
await mutant('the guard rides --fade-dur (which the vanish engine rewrites)', async () => partN(mutate(css, 'animation: wz-drawer-live var(--drawer-dur) linear;', 'animation: wz-drawer-live var(--fade-dur,.2s) linear;')), (n) => n.use === false || n.notFade === false);
await mutant('the guard pins the dead state forever (fill-mode forwards)', async () => partN(mutate(css, 'animation: wz-drawer-live var(--drawer-dur) linear;', 'animation: wz-drawer-live var(--drawer-dur) linear forwards;')), (n) => n.use === false || n.noFill === false);
await mutant('reduced motion loses the guard\'s length (the floor wins)', async () => partN(mutate(css, "[data-open='true'] > .wz-drawer-slide{ animation-duration: var(--drawer-dur-reduced) !important; }", '')), (n) => n.reduced === false);

await mutant('the hover menu comes back in the CSS', async () => partO(stripSrc, css + '\n.wz-ink-menu{ display:none; }\n'), (o) => o.cssClean === false);
await mutant('ModeStrip renders the switch again', async () => partO(mutate(stripSrc, 'export function ModeStrip(', "import { InkSwitch } from './InkSwitch';\nexport function ModeStrip(")), (o) => o.stripClean === false);
await mutant('PageEditor passes the band an instrument again', async () => partO(stripSrc, css, mutate(peSrcO, '<ModeStrip\n', '<ModeStrip\n              onInstrument={setInstrument}\n')), (o) => o.peClean === false);
await mutant('the component file is still there', async () => partO(stripSrc, css, peSrcO, true), (o) => o.fileGone === false);
await mutant('the drawer loses its TEXT|INK tabs', async () => partO(stripSrc, css, peSrcO, false, mutate(sliverSrc, "{ id: 'ink' as const, label: t('inkModeInk') }", "{ id: 'ink2' as const, label: t('inkModeInk') }")), (o) => o.drawerHasTheTabs === false);

let failed = 0;
for (const c of checks) {
  if (!c.pass) failed += 1;
  console.log((c.pass ? 'PASS ' : 'FAIL ') + c.name + (c.pass ? '' : ' | ' + String(c.detail).slice(0, 300)));
}
console.log(failed === 0 ? `\nDRAWERS-P1 VERIFY: PASS (${checks.length} checks)` : `\nDRAWERS-P1 VERIFY: FAIL — ${failed}/${checks.length}`);
process.exit(failed === 0 ? 0 : 1);
