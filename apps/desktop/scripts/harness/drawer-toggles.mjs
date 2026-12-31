// PHASE 1, S4 - THE TWO MODE TOGGLES BESIDE THE DRAWER'S "..." (Nick, Oct 10, 1:29 pm). Browserless: it reads the code that cannot run here.
// The browser half (a real click flips a real colour, a real Tab/Enter/Space, both themes x light/dark) is a box turn.
//
// What Nick asked for, as claims:
//   - TYPEWRITER MODE and PROGRESS TRACKING are icon-only buttons right beside the "..." (ON = brass icon, no fill; OFF = quiet), each with a clear
//     name and an on/off state a screen reader reports (aria-pressed); each is a real button (keyboard-operable);
//   - the old Typewriter row and Progress "Show" row leave the "..." menu; the toggles flip the SAME stored values they did (storage untouched);
//   - when a mode is off its remaining rows are greyed AND unusable (Typewriter: Forward Lock, Line Fade, Page Scroll; Progress: Unit, Goal,
//     Progress, Progress style, Timer);
//   - while Typewriter is on the whole FORMAT group is greyed and unusable, and the formatting shortcuts (Ctrl/Cmd+B/I/U) are blocked with it.
//
// Run: node scripts/harness/drawer-toggles.mjs   (from apps/desktop)
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { srcText } from '../global-css.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const DESKTOP = path.resolve(here, '..', '..');
const SRC = path.join(DESKTOP, 'src');
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
const noCR = (t) => t.replace(/\r\n?/g, '\n');
const read = (rel) => noCR(srcText(SRC, rel));
const sh = (cmd) => { try { return execSync(cmd, { cwd: DESKTOP, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }); } catch { return null; } };

const sliverSrc = read('components/Sliver.tsx');
// #13 step 10e: Seg left the end of ModeStage for components/settings/Seg.tsx; the stage read puts it back where it stood (the read only)
const stageSrc = read('components/ModeStage.tsx') + read('components/settings/Seg.tsx');
const lexSrc = read('store/deskLexicon.ts');
const peSrc = read('pages/PageEditor.tsx');
const iconsSrc = read('components/DrawerIcons.tsx');
const css = read('index.css');

// A top-level function's text: from its signature to the first line that is exactly "}".
function fnText(src, signature) {
  const a = src.indexOf(signature);
  if (a < 0) return null;
  const b = src.indexOf('\n}\n', a);
  return b < 0 ? null : src.slice(a, b + 3);
}
const countOf = (text, re) => (text.match(re) || []).length;

// =============================================================================
// THE CLAIMS, as one function of the sources so a mutant can change any one of them.
// =============================================================================
function claims(s = { sliver: sliverSrc, stage: stageSrc, lex: lexSrc, pe: peSrc, icons: iconsSrc, css }) {
  const row = fnText(s.sliver, 'function SliverInstrumentRow(');
  // typewriter-scope (Fable Oct 21) - TypewriterFields gained `{ pageId, pageEmpty }`, so the
  // bare "()" signature this lookup used to anchor on is gone; the open-paren prefix still
  // finds the (renamed-param, same-named) function. Maintenance, not a park: this is the
  // harness's own plumbing for LOCATING the source, not a claim about its behaviour.
  const tw = fnText(s.sliver, 'function TypewriterFields(');
  const pr = fnText(s.sliver, 'function ProgressFields(');
  const tools = fnText(s.sliver, 'function SliverToolsBody(');
  const seg = fnText(s.stage, 'export function Seg(');
  const out = { found: { row: !!row, tw: !!tw, pr: !!pr, tools: !!tools, seg: !!seg } };
  if (!row || !tw || !pr || !tools || !seg) return out;

  // ---- T1/T2: the buttons ---------------------------------------------------------------------------------------------
  const head = row.slice(row.indexOf('wz-sliver-instruments-head'));
  const rowDiv = row.slice(row.indexOf('wz-sliver-instruments-row"'), row.indexOf('wz-sliver-instruments-modes'));
  // SUPERSEDED (typewriter-scope, Fable Oct 21) - pins the old shape: the button used to read/
  // flip the shared `settings.typewriter` field directly. Kept for the parked verdict below;
  // see `twBtnPP` + `typewriterOnDef` for the live successor (the button now asks typewriterOn,
  // which IS the shared field on Free Write but THIS page's own typewriterForPage read on Draft).
  const twBtn = /<button type="button" className="wz-sliver-mode-btn" data-mode-toggle="typewriter"\s+aria-label=\{t\('modeToggleTypewriter'\)\} title=\{t\('modeToggleTypewriter'\)\}\s+aria-pressed=\{settings\.typewriter\}\s+onClick=\{\(\) => setTypewriterExplicit\(!settings\.typewriter\)\}>\s*<TypewriterModeIcon \/>\s*<\/button>/.test(row);
  // Successor: the button's aria-pressed/onClick both ask `typewriterOn` (not the shared field
  // directly), AND typewriterOn itself is defined as THIS page's own typewriterForPage read when
  // a pageId is given, falling back to the shared field only when it isn't (Free Write/QuickSprint).
  const twBtnPP = /<button type="button" className="wz-sliver-mode-btn" data-mode-toggle="typewriter"\s+aria-label=\{t\('modeToggleTypewriter'\)\} title=\{t\('modeToggleTypewriter'\)\}\s+aria-pressed=\{typewriterOn\}\s+onClick=\{\(\) => setTypewriterExplicit\(!typewriterOn\)\}>\s*<TypewriterModeIcon \/>\s*<\/button>/.test(row);
  const typewriterOnDef = /const typewriterOn = pageId != null \? typewriterForPage\(pageId, pageEmpty \?\? false\) : settings\.typewriter;/.test(row);
  const prBtn = /<button type="button" className="wz-sliver-mode-btn" data-mode-toggle="progress"\s+aria-label=\{t\('modeToggleProgress'\)\} title=\{t\('modeToggleProgress'\)\}\s+aria-pressed=\{settings\.instrumentsOn\}\s+onClick=\{\(\) => setWritingSettings\(\{ instrumentsOn: !settings\.instrumentsOn \}\)\}>\s*<ProgressModeIcon \/>\s*<\/button>/.test(row);
  out.buttons = {
    twBtn, twBtnPP, typewriterOnDef, prBtn,
    inHead: head.includes('wz-sliver-instruments-row') && head.includes('wz-sliver-instruments-modes'),
    moreStillAlone: countOf(rowDiv, /<button/g) === 1 && /aria-label=\{t\('footSettings'\)\}/.test(rowDiv),
    twGatedOnAvailability: /\{typewriterAvailable && \(\s*<button type="button" className="wz-sliver-mode-btn" data-mode-toggle="typewriter"/.test(row),
    realButtons: !/role="button"|tabIndex=\{-1\}|<div[^>]*onClick/.test(row.slice(row.indexOf('wz-sliver-instruments-modes'))),
  };
  // ---- T3: the words ----------------------------------------------------------------------------------------------------
  const key = (k) => new RegExp("\\| '" + k + "'").test(s.lex) && new RegExp('^  ' + k + ": '[^']+',$", 'm').test(s.lex);
  out.words = { tw: key('modeToggleTypewriter'), pr: key('modeToggleProgress') };
  const val = (k) => (new RegExp('^  ' + k + ": '([^']+)',$", 'm').exec(s.lex) || [])[1];
  out.names = { tw: val('modeToggleTypewriter'), pr: val('modeToggleProgress') };
  // ---- T5: the old rows are gone ---------------------------------------------------------------------------------------
  out.rowsGone = { tw: !/footTypewriter/.test(tw), pr: !/sliverInstrumentsShow/.test(pr) };
  // ---- T6: everything that stays is disabled when its mode is off ------------------------------------------------------
  // SUPERSEDED (typewriter-scope, Fable Oct 21) - twOff pins the old shape (`off` used to
  // negate the shared field directly). Kept for the parked verdict below; twOffPP is the live
  // successor - `off` now negates THIS page's own typewriterForPage read when a pageId is
  // given, falling back to the shared field exactly as before when it isn't.
  const twOff = /const off = !settings\.typewriter;/.test(tw);
  const twOffPP = /const off = !\(pageId != null \? typewriterForPage\(pageId, pageEmpty \?\? false\) : settings\.typewriter\);/.test(tw);
  out.greyed = {
    twSegs: countOf(tw, /<Seg /g), twDisabled: countOf(tw, /<Seg [^>]*disabled=\{off\}/g), twOff, twOffPP,
    prSegs: countOf(pr, /<Seg /g), prDisabled: countOf(pr, /<Seg [^>]*disabled=\{off\}/g), prOff: /const off = !settings\.instrumentsOn;/.test(pr),
    prInput: /<input type="number"[^>]*disabled=\{off\}/.test(pr) && /<label className="wz-tw-number" data-disabled=\{off \? 'true' : undefined\}>/.test(pr),
  };
  // ---- T7: Seg really disables -----------------------------------------------------------------------------------------
  out.seg = {
    attr: /<div className="mode-crow" data-disabled=\{disabled \? 'true' : undefined\}>/.test(seg),
    buttons: /className=\{value === v \? 'on' : ''\} disabled=\{disabled\} onClick/.test(seg),
  };
  // ---- T8: the Format group -----------------------------------------------------------------------------------------------
  const fOpen = tools.indexOf('<fieldset className="wz-sliver-fieldset"');
  const fClose = tools.indexOf('</fieldset>');
  const fBody = fOpen >= 0 && fClose > fOpen ? tools.slice(fOpen, fClose) : '';
  const early = tools.indexOf("if (content.kind === 'empty') return null;");
  // typewriter-scope (Fable Oct 21) - the hook CALL and the formatLocked VALUE used to be one
  // line; they are now two, by design (the hook stays unconditional and above the early return,
  // which is the actual hook-order law; the derived value moved below it on purpose, since it
  // needs `content`, which the early return has by then narrowed). Maintenance, not a park: the
  // claim ("the hook runs before any return") is unchanged and still true - only the anchor text
  // needed to follow the split.
  const hook = tools.indexOf('const settings = useWritingSettings();');
  const formatLockedPP = /const formatLocked = content\.kind === 'draft' \? typewriterForPage\(content\.pageId, content\.pageEmpty\) : settings\.typewriter;/.test(tools);
  out.format = {
    disabledBound: /<fieldset className="wz-sliver-fieldset" disabled=\{formatLocked\}/.test(tools),
    hookBeforeReturn: hook > 0 && early > hook,
    formatLockedPP,
    // SUPERSEDED (INK's lists' box stands where the bullets' control did; Fable, Dec 23). The original, verbatim:
    // wrapsFourRows: countOf(fBody, /className="wz-sliver-format/g) === 3 && /onFormat\('bold'\)/.test(fBody) && /onFormat\('align-right'\)/.test(fBody) && /<BulletControl/.test(fBody),
    wrapsFourRows: countOf(fBody, /className="wz-sliver-format/g) === 3 && /onFormat\('bold'\)/.test(fBody) && /onFormat\('align-right'\)/.test(fBody) && /<ListsBox/.test(fBody),
    // T7-B (Nov 21, train F): the reorg's TEXT tab adds format rows (ARBOR's Paragraph fold, INK's P / H picker and note rows) - every one INSIDE the
    // same fieldset. The claim is that the whole format group sits in it: at least the original three rows inside, and no format row outside it
    // (the Ink tool's own tip and nib rows are not the format group and sit in the Ink panel, as before)
    rowsIn: countOf(fBody, /className="wz-sliver-format/g),
    rowsOutside: countOf(tools, /className="wz-sliver-format(?! wz-ink-)/g) - countOf(fBody, /className="wz-sliver-format(?! wz-ink-)/g),
    // SUPERSEDED (INK's lists' box; Fable, Dec 23). The original, verbatim:
    // wrapsRows: countOf(fBody, /className="wz-sliver-format/g) >= 3 && countOf(tools, /className="wz-sliver-format(?! wz-ink-)/g) === countOf(fBody, /className="wz-sliver-format(?! wz-ink-)/g) && /onFormat\('bold'\)/.test(fBody) && /onFormat\('align-right'\)/.test(fBody) && /<BulletControl/.test(fBody),
    wrapsRows: countOf(fBody, /className="wz-sliver-format/g) >= 3 && countOf(tools, /className="wz-sliver-format(?! wz-ink-)/g) === countOf(fBody, /className="wz-sliver-format(?! wz-ink-)/g) && /onFormat\('bold'\)/.test(fBody) && /onFormat\('align-right'\)/.test(fBody) && /<ListsBox/.test(fBody),
    sectionOnly: countOf(tools, /<fieldset /g) === 1,
    // the greyed group says why: a tooltip from the lexicon on the fieldset, a legend for assistive tech, and buttons that let the pointer through to it
    tooltip: /<fieldset [^>]*title=\{formatLocked \? t\('formatLockedByTypewriter'\) : undefined\}>/.test(tools)
      && /\{formatLocked && <legend className="wz-sr-only">\{t\('formatLockedByTypewriter'\)\}<\/legend>\}/.test(tools)
      && /^\.wz-sliver-fieldset:disabled button\{[^}]*pointer-events:none/m.test(s.css)
      && new RegExp("^  formatLockedByTypewriter: 'Typewriter Mode is on',$", 'm').test(s.lex),
  };
  // ---- T9: the shortcuts ---------------------------------------------------------------------------------------------------
  const arfStart = s.pe.indexOf('  const applyRailFormat = (action: FormatAction) => {');
  const arf = arfStart < 0 ? null : s.pe.slice(arfStart, s.pe.indexOf('\n  };\n', arfStart));
  // SUPERSEDED (typewriter-scope, Fable Oct 21) - guardOrder/imported both pin the old shape:
  // applyRailFormat used to gate on the shared `getWritingSettings().typewriter` (imported
  // standalone); it now gates on THIS page's own typewriterForPage(id, ...) (already imported
  // for the per-page memory feature, S5). Kept for the parked verdict below; the PP fields are
  // the live successors.
  out.shortcuts = {
    guardOrder: !!arf && arf.indexOf("if (mode !== 'drafting') return;") >= 0
      && arf.indexOf('if (getWritingSettings().typewriter) return;') > arf.indexOf("if (mode !== 'drafting') return;")
      && arf.indexOf('applyFormatAt(action);') > arf.indexOf('if (getWritingSettings().typewriter) return;'),
    guardOrderPP: !!arf && arf.indexOf("if (mode !== 'drafting') return;") >= 0
      && arf.indexOf('if (typewriterForPage(id, textRef.current.trim().length === 0)) return;') > arf.indexOf("if (mode !== 'drafting') return;")
      && arf.indexOf('applyFormatAt(action);') > arf.indexOf('if (typewriterForPage(id, textRef.current.trim().length === 0)) return;'),
    keysUseIt: /onFormatKey=\{mode === 'drafting' \? applyRailFormat : undefined\}/.test(s.pe),
    railUsesIt: /onFormat: applyRailFormat,/.test(s.pe),
    imported: /^import \{ getWritingSettings \} from '\.\.\/store\/writingSettings';$/m.test(s.pe),
    importedPP: /typewriterForPage/.test(s.pe) && /from '\.\.\/store\/writingSettings';/.test(s.pe),
  };
  // ---- T10: the look ---------------------------------------------------------------------------------------------------------
  const rule = (sel) => { const m = new RegExp('^' + sel.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\s*\\{([^}]*)\\}', 'm').exec(s.css); return m ? m[1] : null; };
  const pressed = rule(".wz-sliver-mode-btn[aria-pressed='true']");
  const btn = rule('.wz-sliver-mode-btn');
  const grey = rule(".mode-crow[data-disabled='true'], .wz-tw-number[data-disabled='true']");
  const fgrey = rule('.wz-sliver-fieldset:disabled');
  const fres = rule('.wz-sliver-fieldset');
  out.look = {
    // Fable, Oct 11: ONLY the icon changes colour - the square's border is the same quiet line in both states, and there is no fill.
    // ---- PARKED - SUPERSEDED by FLUX V2 (Fable's ruling Oct 21: brass is locked; a chosen / pressed state reads --choice, which is brass in Arbor): the ON state's rule now says var(--choice).
    // Kept VERBATIM below and no longer run; the live successor follows.
    //
    // onBrassNoFill: !!pressed && /color:var\(--brass\)/.test(pressed) && /background:none/.test(pressed) && !/border/.test(pressed) && !/color-mix|rgba?\(|#[0-9a-f]{3}/i.test(pressed),
    onBrassNoFill: !!pressed && /color:var\(--choice\)/.test(pressed) && /background:none/.test(pressed) && !/border/.test(pressed) && !/color-mix|rgba?\(|#[0-9a-f]{3}/i.test(pressed),
    offQuiet: !!btn && /color:var\(--text-low\)/.test(btn) && /background:none/.test(btn),
    focusRing: /^\.wz-sliver-mode-btn:focus-visible\{[^}]*outline:2px solid var\(--brass\)/m.test(s.css),
    // ROW 13 (INK, Dec 22): a greyed control's faintness is the one root name, --off-word (.6), no longer a number of its own; the .4 it was is parked here and the successor runs
    // greyRows: !!grey && /opacity:\.4/.test(grey), greyFormat: !!fgrey && /opacity:\.4/.test(fgrey),
    greyRows: !!grey && /opacity:(?:\.4|var\(--off-word\))/.test(grey), greyFormat: !!fgrey && /opacity:(?:\.4|var\(--off-word\))/.test(fgrey),
    fieldsetReset: !!fres && /border:0/.test(fres) && /min-width:0/.test(fres) && /padding:0/.test(fres),
    noLiteralColours: [pressed, btn, grey, fgrey].every((r) => !!r && !/#[0-9a-f]{3,8}\b|rgba?\(/i.test(r)),
  };
  // ---- T10: the NARROW-SCREEN (unframed) format bar follows the same rule, on the RUNNING typewriter ------------------------------------
  const barStart = s.stage.indexOf('<span className="mode-tlabel">format</span>');
  const barSeg = barStart < 0 ? '' : s.stage.slice(barStart, s.stage.indexOf('</>', barStart));
  // SUPERSEDED (typewriter-scope, Fable Oct 21) - `running` pins the old shape (typewriterOn used
  // to be the shared field alone, for every mode). Kept for the parked verdict below; runningPP
  // is the live successor - Draft with a pageId asks THIS page's own typewriterForPage; Free
  // Write and any pageId-less caller (QuickSprint) keep reading the shared field exactly as before.
  const running = /const typewriterOn = \(mode === 'journal' \|\| mode === 'drafting'\) && settings\.typewriter;/.test(s.stage);
  const runningPP = /const typewriterOn = mode === 'drafting' && pageId != null\s*\?\s*typewriterForPage\(pageId, words === 0\)\s*:\s*\(mode === 'journal' \|\| mode === 'drafting'\) && settings\.typewriter;/.test(s.stage);
  // FLUX WIRE IN (Nov 12): runningPP above pins a shape the change retired - the PAPER Typewriter is retired in Flux, so the pageId-less / Free Write fallback to the shared
  // field is now `stageTheme !== 'flux' &&` first (Draft with a pageId still asks typewriterForPage, which is false in Flux). runningWI is the live successor.
  const runningWI = /const typewriterOn = mode === 'drafting' && pageId != null\s*\?\s*typewriterForPage\(pageId, words === 0\)\s*:\s*stageTheme !== 'flux' && \(mode === 'journal' \|\| mode === 'drafting'\) && settings\.typewriter;/.test(s.stage);
  out.bar = {
    nine: countOf(barSeg, /<button /g) === 9 && countOf(barSeg, /<button type="button" disabled=\{typewriterOn\} className="mode-tbtn/g) === 9,
    running, runningPP, runningWI,
    tooltip: /title=\{rail\.tools === 'format' && typewriterOn \? deskT\('formatLockedByTypewriter'\) : undefined\}>/.test(s.stage),
    grey: /^\.mode-bar \.mode-tbtn:disabled\{[^}]*opacity:(?:\.4|var\(--off-word\))[^}]*pointer-events:none/m.test(s.css),   // row 13 (Dec 22): the one "off" (.6) took the .4; the old line is the first branch
  };
  out.icons = /export const TypewriterModeIcon/.test(s.icons) && /export const ProgressModeIcon/.test(s.icons) && /aria-hidden/.test(s.icons);
  out.fw = fwClaims(s, row, tw, pr);
  return out;
}
// FREE WRITE = TYPEWRITER successors: the sources with their comments stripped (a SUPERSEDED note quoting an old line must not satisfy a live read, nor be the line a mutant lands on)
const noC = (t) => t.replace(/\{\/\*[\s\S]*?\*\/\}/g, '').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
function fwClaims(s, row, tw, pr) {
  const sl = noC(s.sliver), st = noC(s.stage), rowN = fnText(sl, 'function SliverInstrumentRow(') || '', twN = fnText(sl, 'function TypewriterFields(') || '', prN = fnText(sl, 'function ProgressFields(') || '';
  const head = row.slice(row.indexOf('wz-sliver-instruments-head'));
  const rowDiv = row.slice(row.indexOf('wz-sliver-instruments-row"'), row.indexOf('wz-sliver-instruments-modes'));
  const prBtn = /<button type="button" className="wz-sliver-mode-btn" data-mode-toggle="progress"\s+aria-label=\{t\('modeToggleProgress'\)\} title=\{t\('modeToggleProgress'\)\}\s+aria-pressed=\{settings\.instrumentsOn\}\s+onClick=\{\(\) => setWritingSettings\(\{ instrumentsOn: !settings\.instrumentsOn \}\)\}>\s*<ProgressModeIcon \/>\s*<\/button>/.test(rowN);
  return {
    noTypewriterButton: !/data-mode-toggle="typewriter"/.test(sl) && !/setTypewriterExplicit/.test(sl),
    prBtn, inHead: head.includes('wz-sliver-instruments-row') && head.includes('wz-sliver-instruments-modes'),
    moreStillAlone: countOf(rowDiv, /<button/g) === 1 && /aria-label=\{t\('footSettings'\)\}/.test(rowDiv),
    realButtons: !/role="button"|tabIndex=\{-1\}|<div[^>]*onClick/.test(row.slice(row.indexOf('wz-sliver-instruments-modes'))),
    menuOnFreeWriteOnly: /typewriterAvailable=\{content\.kind === 'freewrite'\}/.test(sl),
    twRowsNeverGreyed: /const off = false;/.test(twN) && countOf(twN, /<Seg /g) === 3 && countOf(twN, /<Seg [^>]*disabled=\{off\}/g) === 3,
    prRowsGreyedByTheirMode: countOf(prN, /<Seg /g) === 4 && countOf(prN, /<Seg [^>]*disabled=\{off\}/g) === 4 && /const off = !settings\.instrumentsOn;/.test(prN),
    // [plain tracker] the Progress block's fifth row, Use Theme Progress Tracker, greyed with the rest
    prRowsGreyedByTheirMode5: countOf(prN, /<Seg /g) === 5 && countOf(prN, /<Seg [^>]*disabled=\{off\}/g) === 5 && /const off = !settings\.instrumentsOn;/.test(prN),
    narrowBar: countOf(st, /disabled=\{typewriterOn\}/g) === 9 && /const typewriterOn = typewriterRun && !fluxJack;/.test(st) && /const typewriterRun = stageTheme === 'flux' \? fluxJack && mode === 'journal' : mode === 'journal';/.test(st),
  };
}
function verdict(c) {
  const b = c.buttons || {}, g = c.greyed || {}, f = c.format || {}, sc = c.shortcuts || {}, l = c.look || {};
  return {
    // ORIGINAL (pre-typewriter-scope) keys - kept for the parked block below, predicate text
    // byte-for-byte unchanged. Each reads a shape the approved refactor retired on purpose.
    // FREE WRITE = TYPEWRITER successors (the keys the retargeted mutants below read)
    buttonsFW: !!c.fw && c.fw.noTypewriterButton && c.fw.prBtn && c.fw.inHead && c.fw.moreStillAlone && c.fw.realButtons && c.fw.menuOnFreeWriteOnly,
    greyedFW: !!c.fw && c.fw.twRowsNeverGreyed && c.fw.prRowsGreyedByTheirMode && g.prInput,
    // [Free Write + plain tracker] the successor key: the Typewriter rows never greyed, the five Progress rows greyed by their mode
    greyedFW5: !!c.fw && c.fw.twRowsNeverGreyed && c.fw.prRowsGreyedByTheirMode5 && g.prInput,
    barFW: !!c.fw && c.fw.narrowBar && c.bar?.tooltip && c.bar?.grey,
    buttons: b.twBtn && b.prBtn && b.inHead && b.moreStillAlone && b.twGatedOnAvailability && b.realButtons,
    greyed: g.twSegs === 3 && g.twDisabled === 3 && g.twOff && g.prSegs === 4 && g.prDisabled === 4 && g.prOff && g.prInput,
    bar: c.bar?.nine && c.bar?.running && c.bar?.tooltip && c.bar?.grey,
    words: c.words?.tw && c.words?.pr && !!c.names?.tw && !!c.names?.pr && c.names.tw !== c.names.pr,
    rowsGone: c.rowsGone?.tw && c.rowsGone?.pr,
    seg: c.seg?.attr && c.seg?.buttons,
    shortcuts: sc.guardOrder && sc.keysUseIt && sc.railUsesIt && sc.imported,
    look: l.onBrassNoFill && l.offQuiet && l.focusRing && l.greyRows && l.greyFormat && l.fieldsetReset && l.noLiteralColours && c.icons,
    // typewriter-scope successors (Fable Oct 21) - the SAME claims, read via the new per-page
    // shape: typewriterOn (THIS page's own typewriterForPage when a pageId is given, the shared
    // field otherwise) instead of the retired "always the shared field" reads.
    buttonsPP: b.twBtnPP && b.typewriterOnDef && b.prBtn && b.inHead && b.moreStillAlone && b.twGatedOnAvailability && b.realButtons,
    greyedPP: g.twSegs === 3 && g.twDisabled === 3 && g.twOffPP && g.prSegs === 4 && g.prDisabled === 4 && g.prOff && g.prInput,
    // [successor, Nov 20] the Progress block's fifth row, the plain tracker's switch, greyed with the rest
    greyedPP5: g.twSegs === 3 && g.twDisabled === 3 && g.twOffPP && g.prSegs === 5 && g.prDisabled === 5 && g.prOff && g.prInput,
    barPP: c.bar?.nine && c.bar?.runningPP && c.bar?.tooltip && c.bar?.grey,
    // FLUX WIRE IN (Nov 12) successor of barPP: the same claims, typewriterOn read with the Flux guard (the paper Typewriter is retired in Flux)
    barWI: c.bar?.nine && c.bar?.runningWI && c.bar?.tooltip && c.bar?.grey,
    shortcutsPP: sc.guardOrderPP && sc.keysUseIt && sc.railUsesIt && sc.importedPP,
    // format's own successor rides alongside the original key (f.formatLockedPP is additive,
    // not a replacement - hookBeforeReturn's own claim is unchanged and still true, only its
    // anchor moved; see the comment above `hook` in claims()).
    format: f.disabledBound && f.hookBeforeReturn && f.formatLockedPP && f.wrapsFourRows && f.sectionOnly && f.tooltip,
    // T7-B (Nov 21): the same claims, the rows counted as "every format row inside the one fieldset" (wrapsRows) instead of exactly three
    formatB: f.disabledBound && f.hookBeforeReturn && f.formatLockedPP && f.wrapsRows && f.sectionOnly && f.tooltip,
  };
}
const base = claims();
const v = verdict(base);
ok('(T0) the sources this harness reads all exist (a missing function would make every other check vacuous)', Object.values(base.found).every(Boolean), JSON.stringify(base.found));
// SUPERSEDED (typewriter-scope, Fable Oct 21) - ORIGINAL, quoted verbatim, kept out of the
// verdict with `if (false)` (this file's own existing park idiom, see T3 below): pinned the old
// shape (the button read/flipped the shared `settings.typewriter` field directly). Successor
// (T1) below reads v.buttonsPP - the button now asks `typewriterOn`, defined as THIS page's own
// typewriterForPage when a pageId is given, the shared field otherwise.
if (false) ok('(T1, superseded) TYPEWRITER MODE and PROGRESS TRACKING are two icon-only native buttons in the head beside the "..." (which stays alone in its own row); the typewriter one only where the surface offers a typewriter',
  v.buttons === true, JSON.stringify(base.buttons));
// SUPERSEDED (Free Write = Typewriter, Nick, Nov 19, 2:10 pm; Fable's ruling): the Typewriter button and the per-page read it asked are gone from the Sliver foot (Draft never runs the Typewriter); parked in this file's idiom, the original verbatim:
if (false) ok('(T1) TYPEWRITER MODE and PROGRESS TRACKING are two icon-only native buttons in the head beside the "..." (which stays alone in its own row); the typewriter one only where the surface offers a typewriter; aria-pressed/onClick both ask typewriterOn, which is THIS page\'s own typewriterForPage read when a pageId is given, the shared field otherwise',
  v.buttonsPP === true, JSON.stringify(base.buttons));
ok('(T1) [Free Write = Typewriter successor] PROGRESS TRACKING is the one icon-only native button in the head beside the "..." (which stays alone in its own row); there is NO Typewriter button (no data-mode-toggle="typewriter", no setTypewriterExplicit in the Sliver), and the foot\'s Typewriter menu mounts on Free Write only',
  v.buttonsFW === true, JSON.stringify(base.fw));
ok('(T2) each button reports on/off with aria-pressed from the stored value, and carries a lexicon name that does not change with the state; the two names differ',
  v.words === true, JSON.stringify({ words: base.words, names: base.names }));
// SUPERSEDED (Phase 1 S5: writingSettings.ts gains the per-page typewriter memory, so 'byte-identical to main' no longer holds) - by (T3b) below.
// Parked, not deleted. Kept verbatim; `if (false)` keeps it out of the verdict.
if (false) ok('(T3) they flip the SAME values the old rows flipped - typewriter through setTypewriterExplicit (so the session "the writer chose" flag still arms), instrumentsOn through setWritingSettings - and the stores and the goal are byte-identical to main',
  v.buttons === true && (() => {
    const baseRef = sh('git merge-base origin/main HEAD')?.trim();
    const d = baseRef ? sh(`git diff --stat ${baseRef} -- src/store/writingSettings.ts src/store/forwardLock.ts src/store/writingGoal.ts`) : null;
    base.storeDiff = d;
    return d !== null && d.trim() === '';
  })(), JSON.stringify({ buttons: base.buttons, storeDiff: base.storeDiff }));
// (T3b) successor: the PERSISTED SHAPE is untouched - the settings key, the field list and the other two stores are exactly main's; only code AFTER the
// store's own functions changed (the per-page memory), and the toggles still go through setTypewriterExplicit / setWritingSettings.
// SUPERSEDED (#13 step 11, Fable Nov 5: the unused getters getForwardLock and getWritingGoal are deleted as dead code, so 'forwardLock.ts and
// writingGoal.ts byte-identical' no longer holds) - by (T3c) below. Parked, not deleted. Kept verbatim; `if (false)` keeps it out of the verdict.
if (false) ok('(T3b) the toggles flip the SAME values the old rows flipped (typewriter through setTypewriterExplicit, instrumentsOn through setWritingSettings) and the persisted shape is main\'s: forwardLock.ts and writingGoal.ts byte-identical, and writingSettings.ts changes no line of its interface, its DEFAULTS or its storage key',
  // typewriter-scope (Fable Oct 21) - this guard now reads v.buttonsPP (T1's own successor):
  // v.buttons is permanently false post-park (it pins a shape that no longer exists), and this
  // check's own claim ("the toggles still go through the same two store functions") does not
  // depend on WHICH signal picks typewriterOn's VALUE, only on the buttons being structurally
  // sound - which buttonsPP is what now verifies.
  v.buttonsPP === true && (() => {
    const baseRef = sh('git merge-base origin/main HEAD')?.trim();
    const other = baseRef ? sh(`git diff --stat ${baseRef} -- src/store/forwardLock.ts src/store/writingGoal.ts`) : null;
    const ws = baseRef ? sh(`git diff -U0 ${baseRef} -- src/store/writingSettings.ts`) : null;
    const removedOrKeyTouched = ws === null ? true : ws.split('\n').some((l) => (l.startsWith('-') || l.startsWith('+')) && !l.startsWith('---') && !l.startsWith('+++') && /wrizo-writing-settings|const KEY|^[-+]\s*[a-zA-Z]+\??: /.test(l));
    base.storeDiff = { other, removedOrKeyTouched };
    return other !== null && other.trim() === '' && removedOrKeyTouched === false;
  })(), JSON.stringify({ buttons: base.buttons, storeDiff: base.storeDiff }));
// (T3c) successor: T3b's claim with one allowance - forwardLock.ts and writingGoal.ts may lose ONLY the two unused getters #13 step 11 deletes:
// no line added, and no removed line touches storage, a key or a stored field. It holds before the delete (no diff) and after it.
const STEP11_GETTERS = ['getForwardLock', 'getWritingGoal'];
// SUPERSEDED (Free Write = Typewriter, Nick, Nov 19, 2:10 pm; Fable's ruling): the Typewriter button and the per-page read it asked are gone from the Sliver foot (Draft never runs the Typewriter); parked in this file's idiom, the original verbatim:
if (false) ok('(T3c) the toggles flip the SAME values the old rows flipped (typewriter through setTypewriterExplicit, instrumentsOn through setWritingSettings) and the persisted shape is main\'s: forwardLock.ts and writingGoal.ts add nothing and lose only their unused getters (#13 step 11), and writingSettings.ts changes no line of its interface, its DEFAULTS or its storage key',
  v.buttonsPP === true && (() => {
    const baseRef = sh('git merge-base origin/main HEAD')?.trim();
    const other = baseRef ? sh(`git diff -U0 ${baseRef} -- src/store/forwardLock.ts src/store/writingGoal.ts`) : null;
    const ws = baseRef ? sh(`git diff -U0 ${baseRef} -- src/store/writingSettings.ts`) : null;
    const removedOrKeyTouched = ws === null ? true : ws.split('\n').some((l) => (l.startsWith('-') || l.startsWith('+')) && !l.startsWith('---') && !l.startsWith('+++') && /wrizo-writing-settings|const KEY|^[-+]\s*[a-zA-Z]+\??: /.test(l));
    const body = (other || '').split('\n').filter((l) => /^[-+]/.test(l) && !/^(---|\+\+\+)/.test(l));
    const added = body.filter((l) => l.startsWith('+'));
    const storageTouched = body.filter((l) => /localStorage|KEY|setItem|getItem|JSON\.|^[-+]\s*[a-zA-Z]+\??: /.test(l));
    const exportsGone = body.filter((l) => /^-\s*export /.test(l)).map((l) => (/export\s+(?:async\s+)?function\s+(\w+)/.exec(l) || [, l])[1]);
    base.storeDiff = { added: added.length, storageTouched, exportsGone, removedOrKeyTouched };
    return other !== null && added.length === 0 && storageTouched.length === 0 && exportsGone.every((n) => STEP11_GETTERS.includes(n)) && removedOrKeyTouched === false;
  })(), JSON.stringify({ buttons: base.buttons, storeDiff: base.storeDiff }));
ok('(T4) the Typewriter on/off row and the Progress "Show" row are gone from the "..." menu', v.rowsGone === true, JSON.stringify(base.rowsGone));
ok('(T3c) [Free Write = Typewriter successor] the Progress toggle flips the SAME value the old row flipped (instrumentsOn, through setWritingSettings) and the Sliver calls no setTypewriterExplicit; the stores are not touched by this ticket (no line of forwardLock.ts or writingGoal.ts changes)',
  v.buttonsFW === true && base.fw.prBtn === true, JSON.stringify(base.fw));
// SUPERSEDED (Fable, Nov 21, 10:25 am: SPRINT's Consultant is a per-writer switch, `consultant`, a saved writing setting like `themeTracker`, so writingSettings.ts gains ONE more interface field and ONE more DEFAULTS entry): the rule below allowed the themeTracker lines only; it is parked verbatim and its successor, which allows themeTracker AND consultant, is the live check beneath. Kept VERBATIM.
// // (T3c) [successor: Free Write = Typewriter + themeTracker] the persisted shape is still main's, by the diff alone (no Typewriter button is asked about: it is gone, see the line above). Two writing settings changes are
// // lawful on top of main: (1) POLISH's "Use Theme Progress Tracker" is a saved setting, `themeTracker` (Fable, Nov 20, 5:25 pm), so writingSettings.ts gains ONE interface field and ONE DEFAULTS entry; (2) the writing settings and the
// // goal are saved to the account (fix-writing-prefs / fix-writing-goal), which ADDS exports to writingSettings.ts and a new store/writingGoalPref.ts and CHANGES no stored key and no existing field. So: forwardLock.ts and writingGoal.ts
// // add nothing and lose only the two unused getters #13 step 11 deletes; writingSettings.ts changes no line of its interface, its DEFAULTS or its storage key, except the themeTracker lines. The rule is one pure function, so the
// // check below can be shown to FAIL on a diff that breaks it (the mutant).
// const persistedShapeKept = (other, ws) => {
//   if (other === null || other === undefined || ws === null || ws === undefined) return false;
//   const body = other.split('\n').filter((l) => /^[-+]/.test(l) && !/^(---|\+\+\+)/.test(l));
//   const added = body.filter((l) => l.startsWith('+'));
//   const storageTouched = body.filter((l) => /localStorage|KEY|setItem|getItem|JSON\.|^[-+]\s*[a-zA-Z]+\??: /.test(l));
//   const exportsGone = body.filter((l) => /^-\s*export /.test(l)).map((l) => (/export\s+(?:async\s+)?function\s+(\w+)/.exec(l) || [, l])[1]);
//   const wsTouched = ws.split('\n').some((l) => (l.startsWith('-') || l.startsWith('+')) && !l.startsWith('---') && !l.startsWith('+++') && !/themeTracker/.test(l) && /wrizo-writing-settings|const KEY|^[-+]\s*[a-zA-Z]+\??: /.test(l));
//   return added.length === 0 && storageTouched.length === 0 && exportsGone.every((n) => STEP11_GETTERS.includes(n)) && !wsTouched;
// };
// ok('(T3c) [successor: Free Write = Typewriter + themeTracker] the persisted shape is main\'s: forwardLock.ts and writingGoal.ts add nothing and lose only their unused getters (#13 step 11), and writingSettings.ts changes no line of its interface, its DEFAULTS or its storage key except the themeTracker lines',
//   (() => {
//     const baseRef = sh('git merge-base origin/main HEAD')?.trim();
//     const other = baseRef ? sh(`git diff -U0 ${baseRef} -- src/store/forwardLock.ts src/store/writingGoal.ts`) : null;
//     const ws = baseRef ? sh(`git diff -U0 ${baseRef} -- src/store/writingSettings.ts`) : null;
//     return persistedShapeKept(other, ws);
//   })(), 'by the diff against main');
// ok('(T3c) [successor: Free Write = Typewriter + themeTracker] MUTANT: a diff that changes a DEFAULTS line other than themeTracker, adds a line to writingGoal.ts, or removes a non-getter export is CAUGHT, and the themeTracker lines are allowed',
//   persistedShapeKept('', '+  themeTracker: true,\n+  themeTracker: boolean;\n') === true
//   && persistedShapeKept('', '-  progress: true,\n+  progress: false,\n') === false
//   && persistedShapeKept('+const extra = 1;\n', '') === false
//   && persistedShapeKept('-export function setWritingGoal(g) {\n', '') === false
//   && persistedShapeKept('-export function getWritingGoal() {\n', '') === true,
//   'persistedShapeKept over synthetic diffs');
// (T3c) [successor 2: Free Write = Typewriter + themeTracker + consultant] the persisted shape is still main's, by the diff alone (no Typewriter button is asked about: it is gone, see the line above). Two writing settings changes are
// lawful on top of main: (1) POLISH's "Use Theme Progress Tracker" is a saved setting, `themeTracker` (Fable, Nov 20, 5:25 pm), so writingSettings.ts gains ONE interface field and ONE DEFAULTS entry; (2) the writing settings and the
// goal are saved to the account (fix-writing-prefs / fix-writing-goal), which ADDS exports to writingSettings.ts and a new store/writingGoalPref.ts and CHANGES no stored key and no existing field. So: forwardLock.ts and writingGoal.ts
// add nothing and lose only the two unused getters #13 step 11 deletes; writingSettings.ts changes no line of its interface, its DEFAULTS or its storage key, except the themeTracker and consultant lines. The rule is one pure function, so the
// check below can be shown to FAIL on a diff that breaks it (the mutant).
// the smallest goal of Nomad (be314e589): its two functions, their three imports, their notes and the hook that reads through them
const LEAST_GOAL = /^\+(import \{ useEffect, useMemo, useState \} from 'react';|import \{ (LEAST_LINES, LEAST_WORDS|NEW_LAND) \} from '\.\.\/nomad\/\w+';|\/\/ .*|\/\*\* .*|export const leastGoal = .*|const inTheme = .*|export function goalFrom\(.*|\s*const theme = typeof document === 'undefined' \? null : document\.documentElement\.getAttribute\('data-theme'\);|\s*return useMemo\(\(\) => inTheme\(value, theme\), \[value, theme\]\);|\s*)$/;
const persistedShapeKept = (other, ws) => {
  if (other === null || other === undefined || ws === null || ws === undefined) return false;
  const body = other.split('\n').filter((l) => /^[-+]/.test(l) && !/^(---|\+\+\+)/.test(l));
  // SUPERSEDED (Nov 21, footnotes: writingGoal.ts imports wordsOnly and counts through it, three added lines that name it or say a footnote is not a word), kept verbatim:
  // const added = body.filter((l) => l.startsWith('+'));
  // SUPERSEDED (Dec 6, FIX piece E: the visit's goal, a block of writingGoal.ts held in memory), kept verbatim:
  // const added = body.filter((l) => l.startsWith('+') && !/wordsOnly|footnote/i.test(l));
  // SUPERSEDED (Dec 6, FIX piece E mend: her saved goal's own hook, a second in-memory block of writingGoal.ts), kept verbatim:
  // const added = body.filter((l) => l.startsWith('+') && !/wordsOnly|footnote|visit|effective\(\)|^\+\s*(useEffect\(\(\) => \{|\}, \[\]\);|return on;|\})\s*$/i.test(l));
  // SUPERSEDED (Dec 23, INK; Fable's ruling of 3:16 am: a list's marker is not one of her words, so the count reads past it: one line of writingGoal.ts, nothing kept), kept verbatim:
  // const added = body.filter((l) => l.startsWith('+') && !/wordsOnly|footnote|visit|effective\(\)|saved|^\+\s*(useEffect\(\(\) => \{|\}, \[\]\);|return on;|\})\s*$/i.test(l));
  // SUPERSEDED (Dec 24, POLISH; Fable's ruling of 7:22 am: one word count everywhere, a figure's marks never: the goal reads a figure's words through the one counter, one import line and the counting line of writingGoal.ts), kept verbatim:
  // const added = body.filter((l) => l.startsWith('+') && !/readLead\(line, \{|wordsOnly|footnote|visit|effective\(\)|saved|^\+\s*(useEffect\(\(\) => \{|\}, \[\]\);|return on;|\})\s*$/i.test(l));
  // SUPERSEDED (Dec 27, NOMAD; Nick, Dec 26, 6:02 pm: in Nomad a goal is 250 words or 24 lines at the least, Fable's `be314e589`: the smallest goal is asked as it is read, nothing of it is kept), kept verbatim:
  // const added = body.filter((l) => l.startsWith('+') && !/readLead\(line, \{|wordsOnly|withFigureWords|footnote|visit|effective\(\)|saved|^\+\s*(useEffect\(\(\) => \{|\}, \[\]\);|return on;|\})\s*$/i.test(l));
  // SUPERSEDED (Dec 30, Fable; Nick, 5:26 pm: "the line goal is also all messed up": a goal in lines counts the lines she sees, and counts again when a line's measure changes; four lines of writingGoal.ts, nothing of them kept), kept verbatim:
  // const added = body.filter((l) => l.startsWith('+') && !LEAST_GOAL.test(l) && !/readLead\(line, \{|wordsOnly|withFigureWords|footnote|visit|effective\(\)|saved|^\+\s*(useEffect\(\(\) => \{|\}, \[\]\);|return on;|\})\s*$/i.test(l));
  const added = body.filter((l) => l.startsWith('+') && !LEAST_GOAL.test(l) && !/lineMeasure|useSyncExternalStore \} from 'react'|goalBasis|a goal in lines is counted again|What a count of this goal stands on|^\+const never = \(\): number => 0;$/i.test(l) && !/readLead\(line, \{|wordsOnly|withFigureWords|footnote|visit|effective\(\)|saved|^\+\s*(useEffect\(\(\) => \{|\}, \[\]\);|return on;|\})\s*$/i.test(l));
  const storageTouched = body.filter((l) => /localStorage|KEY|setItem|getItem|JSON\.|^[-+]\s*[a-zA-Z]+\??: /.test(l));
  const exportsGone = body.filter((l) => /^-\s*export /.test(l)).map((l) => (/export\s+(?:async\s+)?function\s+(\w+)/.exec(l) || [, l])[1]);
  const wsTouched = ws.split('\n').some((l) => (l.startsWith('-') || l.startsWith('+')) && !l.startsWith('---') && !l.startsWith('+++') && !/themeTracker|consultant/.test(l) && /wrizo-writing-settings|const KEY|^[-+]\s*[a-zA-Z]+\??: /.test(l));
  return added.length === 0 && storageTouched.length === 0 && exportsGone.every((n) => STEP11_GETTERS.includes(n)) && !wsTouched;
};
//> ok('(T3c) [successor 2: Free Write = Typewriter + themeTracker + consultant] the persisted shape is main\'s: forwardLock.ts and writingGoal.ts add nothing and lose only their unused getters (#13 step 11), and writingSettings.ts changes no line of its interface, its DEFAULTS or its storage key except the themeTracker and consultant lines',
//>   (() => {
//>     const baseRef = sh('git merge-base origin/main HEAD')?.trim();
//>     const other = baseRef ? sh(`git diff -U0 ${baseRef} -- src/store/forwardLock.ts src/store/writingGoal.ts`) : null;
//>     const ws = baseRef ? sh(`git diff -U0 ${baseRef} -- src/store/writingSettings.ts`) : null;
//>     return persistedShapeKept(other, ws);
//>   })(), 'by the diff against main');
//> ok('(T3c) [successor 3: Free Write = Typewriter + themeTracker + consultant + the visit goal] the persisted shape is main\'s: forwardLock.ts adds nothing and writingGoal.ts adds only the visit goal in-memory block (setVisitGoal, useVisitGoalOn: no storage line), and both lose only their unused getters (#13 step 11), and writingSettings.ts changes no line of its interface, its DEFAULTS or its storage key except the themeTracker and consultant lines',
//>   (() => {
//>     const baseRef = sh('git merge-base origin/main HEAD')?.trim();
//>     const other = baseRef ? sh(`git diff -U0 ${baseRef} -- src/store/forwardLock.ts src/store/writingGoal.ts`) : null;
//>     const ws = baseRef ? sh(`git diff -U0 ${baseRef} -- src/store/writingSettings.ts`) : null;
//>     return persistedShapeKept(other, ws);
//>   })(), 'by the diff against main');
//> ok('(T3c) [successor 3] the visit block is the one allowance: its lines pass, and a storage line or an unrelated line beside them is CAUGHT',
//>   persistedShapeKept('+let visit: WritingGoal | null = null;\n+const effective = (): WritingGoal | null => visit ?? current;\n+export function setVisitGoal(next: WritingGoal | null): void {\n+  visit = next;\n+}\n', '') === true
//>   && persistedShapeKept('+let visit = null;\n+  const kept = JSON.stringify(visit);\n', '') === false
//>   && persistedShapeKept('+const extra = 1;\n', '') === false, '');
ok('(T3c) [successor 4: Free Write = Typewriter + themeTracker + consultant + the visit goal + her saved goal hook] the persisted shape is main\'s: forwardLock.ts adds nothing and writingGoal.ts adds only the visit goal in-memory block (setVisitGoal, useVisitGoalOn) and her saved goal in-memory hook (useSavedWritingGoal: no storage line), and both lose only their unused getters (#13 step 11), and writingSettings.ts changes no line of its interface, its DEFAULTS or its storage key except the themeTracker and consultant lines',
  (() => {
    const baseRef = sh('git merge-base origin/main HEAD')?.trim();
    const other = baseRef ? sh(`git diff -U0 ${baseRef} -- src/store/forwardLock.ts src/store/writingGoal.ts`) : null;
    const ws = baseRef ? sh(`git diff -U0 ${baseRef} -- src/store/writingSettings.ts`) : null;
    return persistedShapeKept(other, ws);
  })(), 'by the diff against main');
ok('(T3c) [successor 4] the saved goal hook is the second allowance: its lines pass, and a storage line or an unrelated line beside them is CAUGHT',
  persistedShapeKept('+const savedSubs = new Set();\n+export function useSavedWritingGoal() {\n+  const [saved, setSaved] = useState(current);\n+  useEffect(() => {\n+    savedSubs.add(setSaved);\n+  }, []);\n+  return saved;\n+}\n', '') === true
  && persistedShapeKept('+const savedSubs = new Set();\n+  const kept = JSON.stringify(saved);\n', '') === false
  && persistedShapeKept("+import { NEW_LAND } from '../nomad/newLand';\n+const inTheme = (g, theme) => g;\n+  return useMemo(() => inTheme(value, theme), [value, theme]);\n", '') === true
  && persistedShapeKept("+const inTheme = (g, theme) => g;\n+  localStorage.setItem('goal', theme);\n", '') === false
  && persistedShapeKept('+const extra = 1;\n', '') === false, '');
ok('(T3c) [successor 5] counting a goal in lines again is the third allowance: its lines pass, and a storage line beside them is CAUGHT',
  persistedShapeKept("+import { countLineEquivalents, lineMeasureVersion, subscribeLineMeasure } from './lineEquivalents';\n+const never = (): number => 0;\n+export const goalBasis = (goal: WritingGoal | null): number => (goal?.unit === 'lines' ? lineMeasureVersion() : 0);\n", '') === true
  && persistedShapeKept("+const never = (): number => 0;\n+  localStorage.setItem('goal', String(goalBasis(value)));\n", '') === false
  && persistedShapeKept('+const never = (): number => 1;\n', '') === false, '');

ok('(T3c) [successor 2: Free Write = Typewriter + themeTracker + consultant] MUTANT: a diff that changes a DEFAULTS line other than themeTracker, adds a line to writingGoal.ts, or removes a non-getter export is CAUGHT, and the themeTracker lines are allowed',
  persistedShapeKept('', '+  themeTracker: true,\n+  themeTracker: boolean;\n+  consultant: boolean;\n+  consultant: true,\n') === true
  && persistedShapeKept('', '-  progress: true,\n+  progress: false,\n') === false
  && persistedShapeKept('', '+  consultantNote: string;\n+  somethingElse: boolean;\n') === false
  && persistedShapeKept('+const extra = 1;\n', '') === false
  // the footnotes allowance (Nov 21): the import and the counting line of writingGoal.ts are allowed ...
  && persistedShapeKept("+import { wordsOnly } from '../reorg/footnotes';\n-  for (const line of text.split('\\n')) {\n+  for (const line of wordsOnly(text).split('\\n')) {\n", '') === true
  // the figures allowance (Dec 24): the goal reads a figure's words through the one counter - that import and the counting line pass, a storage line beside them is caught
  && persistedShapeKept("+import { withFigureWords } from './wordCount';\n+  for (const line of wordsOnly(withFigureWords(text)).split('\\n')) {\n", '') === true
  && persistedShapeKept("+import { withFigureWords } from './wordCount';\n+  const kept = JSON.stringify(text);\n", '') === false
  // ... and nothing else rides in beside them: another added line is caught, and so is a footnote-named line that touches storage
  && persistedShapeKept("+import { wordsOnly } from '../reorg/footnotes';\n+const extra = 1;\n", '') === false
  && persistedShapeKept("+  localStorage.setItem('footnote-goal', '1');\n", '') === false
  && persistedShapeKept('-export function setWritingGoal(g) {\n', '') === false
  && persistedShapeKept('-export function getWritingGoal() {\n', '') === true,
  'persistedShapeKept over synthetic diffs');
// SUPERSEDED (typewriter-scope, Fable Oct 21) - ORIGINAL, quoted verbatim, parked with `if
// (false)`: `off` pinned the shared field directly. Successor (T5) below reads v.greyedPP -
// `off` now negates THIS page's own typewriterForPage read when a pageId is given.
if (false) ok('(T5, superseded) when a mode is off every row that stays is disabled: Typewriter -> Forward Lock, Line Fade, Page Scroll (3 of 3); Progress -> Unit, Progress, Progress style, Timer (4 of 4) and the Goal number',
  v.greyed === true, JSON.stringify(base.greyed));
// SUPERSEDED (Free Write = Typewriter, Nick, Nov 19, 2:10 pm; Fable's ruling): the Typewriter button and the per-page read it asked are gone from the Sliver foot (Draft never runs the Typewriter); parked in this file's idiom, the original verbatim:
if (false) ok('(T5) when a mode is off every row that stays is disabled: Typewriter -> Forward Lock, Line Fade, Page Scroll (3 of 3); Progress -> Unit, Progress, Progress style, Timer (4 of 4) and the Goal number; "off" is THIS page\'s own typewriterForPage read when a pageId is given, the shared field otherwise',
  v.greyedPP === true, JSON.stringify(base.greyed));
// SUPERSEDED (Free Write = Typewriter, Nick, Nov 19, 2:10 pm, on main: the Typewriter switch is gone, its rows are never greyed): POLISH's plain-tracker successor, verbatim:
// ok('(T5) [successor] when a mode is off every row that stays is disabled: Typewriter -> Forward Lock, Line Fade, Page Scroll (3 of 3); Progress -> Unit, Progress, Progress style, Timer, Use Theme Progress Tracker (5 of 5) and the Goal number; "off" is THIS page\'s own typewriterForPage read when a pageId is given, the shared field otherwise',
//   v.greyedPP5 === true, JSON.stringify(base.greyed));
// SUPERSEDED (the plain Progress Tracker, Nick, Nov 20, 3:57 pm; Fable 5:25 pm: the Progress block gains a FIFTH row, Use Theme Progress Tracker, greyed with the rest): main's Free Write successor, verbatim:
// ok('(T5) [Free Write = Typewriter successor] the Typewriter menu\'s rows (Forward Lock, Line Fade, Page Scroll: 3 of 3) are NEVER greyed - there is no switch to turn the Typewriter off in Free Write - and Progress\' rows are still greyed by their own mode (4 of 4 and the Goal number)',
//   v.greyedFW === true, JSON.stringify({ fw: base.fw, prInput: base.greyed.prInput }));
// [successor] the Typewriter menu's rows never greyed (Free Write = Typewriter), and the Progress block's FIVE rows and the Goal number greyed while Progress Tracking is off
ok('(T5) [Free Write + plain tracker successor] the Typewriter menu\'s rows (Forward Lock, Line Fade, Page Scroll: 3 of 3) are NEVER greyed, and the Progress block\'s five rows (Unit, Progress, Progress style, Timer, Use Theme Progress Tracker: 5 of 5) and the Goal number are greyed while Progress Tracking is off',
  v.greyedFW5 === true, JSON.stringify({ fw: base.fw, prInput: base.greyed.prInput }));
ok('(T6) "disabled" is real: Seg marks the row (data-disabled) and disables its option buttons, so a greyed row cannot be focused or pressed', v.seg === true, JSON.stringify(base.seg));
// SUPERSEDED (Nov 21, train F pair 44944613263: wrapsFourRows false): T7 counted EXACTLY three format rows in the fieldset; the reorg's TEXT tab (behind
// ?reorg=1 in Machina: ARBOR's Paragraph fold, INK's P / H picker and note rows) adds rows, every one inside the same fieldset. T7-B reads the claim itself -
// the whole format group in the one fieldset - with its MUTANT below. Parked in this file's idiom, the original verbatim:
if (false) ok('(T7) the whole FORMAT group sits inside ONE native disabled fieldset bound to Typewriter-on (so B/I/U/S/H, bullets, quote, indent, spacing and alignment all grey and lock together); the setting is read above the early return so the hook order holds',
  v.format === true, JSON.stringify(base.format));
ok('(T7-B) the whole FORMAT group sits inside ONE native disabled fieldset bound to Typewriter-on: every format row (at least the original three, with B/I/U/S/H, bullets and alignment) is inside it and none outside; the setting is read above the early return so the hook order holds',
  v.formatB === true, JSON.stringify(base.format));
{ // MUTANT: a format row moved OUTSIDE the fieldset turns T7-B red (the mutation LANDED: one more row outside, in the source the claims read)
  const row = '<div className="wz-sliver-format" data-mutant="t7b" />';
  const mutSliver = sliverSrc.replace('<fieldset className="wz-sliver-fieldset"', row + '<fieldset className="wz-sliver-fieldset"');
  let mc = null; try { mc = claims({ sliver: mutSliver, stage: stageSrc, lex: lexSrc, pe: peSrc, icons: iconsSrc, css }); } catch { mc = null; }
  ok('(T7-B) MUTANT: a format row moved outside the fieldset turns T7-B red', mutSliver !== sliverSrc && !!mc && mc.format.rowsOutside === base.format.rowsOutside + 1 && verdict(mc).formatB !== true, JSON.stringify(mc && mc.format));
}
// SUPERSEDED (typewriter-scope, Fable Oct 21) - ORIGINAL, quoted verbatim, parked with `if
// (false)`: pinned applyRailFormat's guard as the shared getWritingSettings().typewriter.
// Successor (T8) below reads v.shortcutsPP - the guard now reads THIS page's own
// typewriterForPage(id, ...), already imported for the per-page memory feature (S5).
if (false) ok('(T8, superseded) the formatting SHORTCUTS are blocked with it: applyRailFormat (which the Ctrl/Cmd+B/I/U key handler and the rail share) returns while Typewriter is on, after the Draft-only guard and before anything is applied',
  v.shortcuts === true, JSON.stringify(base.shortcuts));
ok('(T8) the formatting SHORTCUTS are blocked with it: applyRailFormat (which the Ctrl/Cmd+B/I/U key handler and the rail share) returns while THIS page\'s own Typewriter is on, after the Draft-only guard and before anything is applied',
  v.shortcutsPP === true, JSON.stringify(base.shortcuts));
ok('(T9) the look: ON = the ICON turns brass and nothing else (same quiet border as the "...", no fill); OFF = quiet; a focus ring; greyed = 40% opacity; the fieldset resets the browser border/padding/min-width; theme TOKENS only (no literal colours), so Arbor and Flux, light and dark, read their own brass',
  v.look === true, JSON.stringify(base.look));

// SUPERSEDED (typewriter-scope, Fable Oct 21) - ORIGINAL, quoted verbatim, parked with `if
// (false)`: `running` pinned typewriterOn as the shared field alone, for every mode. Successor
// (T10) below reads v.barPP - Draft with a pageId now asks THIS page's own typewriterForPage;
// Free Write and any pageId-less caller (QuickSprint) keep reading the shared field.
if (false) ok('(T10, superseded) the NARROW-SCREEN format bar (ModeStage, unframed: below 1100px and QuickSprint) follows the same rule on the RUNNING typewriter: all nine of its buttons are disabled while typewriterOn, the bar carries the same lexicon tooltip, locked buttons grey and let the pointer fall through to it; Revise (no typewriter running) stays usable',
  v.bar === true, JSON.stringify(base.bar));
// SUPERSEDED (FLUX WIRE IN, Nov 12: the paper Typewriter is retired in Flux, so ModeStage's typewriterOn fallback to the shared field now starts with
// `stageTheme !== 'flux' &&`; this check's runningPP regex pins the text before that guard and goes red on the new source) - ORIGINAL, quoted verbatim, parked with
// `if (false)`. Successor: (T10 Wire In) below reads v.barWI (runningWI). Its mutant: the 'Flux guard' one at the end of the narrow-bar mutants.
if (false) ok('(T10) the NARROW-SCREEN format bar (ModeStage, unframed: below 1100px and QuickSprint) follows the same rule on the RUNNING typewriter: all nine of its buttons are disabled while typewriterOn, the bar carries the same lexicon tooltip, locked buttons grey and let the pointer fall through to it; Revise (no typewriter running) stays usable; typewriterOn is THIS page\'s own typewriterForPage read on Draft with a pageId, the shared field otherwise',
  v.barPP === true, JSON.stringify(base.bar));
// SUPERSEDED (Free Write = Typewriter, Nick, Nov 19, 2:10 pm; Fable's ruling): the Typewriter button and the per-page read it asked are gone from the Sliver foot (Draft never runs the Typewriter); parked in this file's idiom, the original verbatim:
if (false) ok('(T10 Wire In) the NARROW-SCREEN format bar (ModeStage, unframed: below 1100px and QuickSprint) follows the same rule on the RUNNING typewriter: all nine of its buttons are disabled while typewriterOn, the bar carries the same lexicon tooltip, locked buttons grey and let the pointer fall through to it; Revise (no typewriter running) stays usable; typewriterOn is THIS page\'s own typewriterForPage read on Draft with a pageId, and otherwise the shared field - EXCEPT in Flux, where the paper Typewriter is retired (stageTheme !== \'flux\' guards the fallback)',
  v.barWI === true, JSON.stringify(base.bar));
ok('(T10) [Free Write = Typewriter successor] the NARROW-SCREEN format bar (ModeStage, unframed: below 1100px and QuickSprint) is locked by the RUNNING typewriter: all nine of its buttons are disabled while typewriterOn (Free Write outside Flux), with the tooltip, and locked buttons grey and let the pointer fall through to it',
  v.barFW === true, JSON.stringify({ narrowBar: base.fw.narrowBar, tooltip: base.bar?.tooltip, grey: base.bar?.grey }));

// =============================================================================
// MUTATIONS - each asserts it LANDED before the red is believed.
// =============================================================================
const S0 = { sliver: sliverSrc, stage: stageSrc, lex: lexSrc, pe: peSrc, icons: iconsSrc, css };
function mutate(text, from, to) { if (!text.includes(from)) throw new Error('mutation anchor missing: ' + from.slice(0, 60)); return text.replace(from, () => to); }
function mutant(name, key, patchFn, which) {
  let res; let found = true;
  try { const c = claims({ ...S0, [key]: patchFn(S0[key]) }); found = Object.values(c.found).every(Boolean); res = verdict(c); } catch (e) {
    if (/mutation anchor missing/.test(String(e))) { ok(`(M) ${name}: THE MUTATION LANDED`, false, 'anchor missing'); return; }
    ok(`(M) ${name}: the proof goes RED`, false, 'CRASHED, which is not evidence: ' + String(e).slice(0, 120)); return;
  }
  ok(`(M) ${name}: the proof goes RED`, found && !res[which], found ? JSON.stringify(res).slice(0, 160) : 'a source function went missing, which is not evidence');
}
// typewriter-scope (Fable Oct 21) - every mutant below that used to target 'buttons'/'greyed'/
// 'bar' is retargeted to the PP successor keys: those three ORIGINAL keys are now permanently
// false (they pin a shape the approved refactor retired), so a mutant checking them would
// "pass" without the mutation doing anything - guard-can-pass-while-blind. Two anchors also
// moved with the refactor (fixed below, same mechanical-drift class as T0's own fix above).
// SUPERSEDED (Free Write = Typewriter, Nick, Nov 19, 2:10 pm; Fable's ruling): the Typewriter button and the per-page read it asked are gone from the Sliver foot (Draft never runs the Typewriter); parked in this file's idiom, the original verbatim:
// mutant('the typewriter button stops reporting its state', 'sliver', (t) => mutate(t, 'aria-pressed={typewriterOn}', 'aria-pressed={false}'), 'buttonsPP');
mutant('the progress button flips a different value', 'sliver', (t) => mutate(t, 'setWritingSettings({ instrumentsOn: !settings.instrumentsOn })', 'setWritingSettings({ timer: !settings.timer })'), 'buttonsFW');
// SUPERSEDED (Free Write = Typewriter, Nick, Nov 19, 2:10 pm; Fable's ruling): the Typewriter button and the per-page read it asked are gone from the Sliver foot (Draft never runs the Typewriter); parked in this file's idiom, the original verbatim:
// mutant('the typewriter button bypasses setTypewriterExplicit', 'sliver', (t) => mutate(t, 'onClick={() => setTypewriterExplicit(!typewriterOn)}>', 'onClick={() => setWritingSettings({ typewriter: !typewriterOn })}>'), 'buttonsPP');
// FREE WRITE = TYPEWRITER: the old things put back, each landing on the live (comment-stripped) line and going RED on the successor key
mutant('the Typewriter button comes back in the foot', 'sliver', (t) => mutate(t, 'data-mode-toggle="progress"', 'data-mode-toggle="typewriter"'), 'buttonsFW');
mutant('the Sliver calls setTypewriterExplicit again', 'sliver', (t) => mutate(t, 'import { useWritingSettings, setWritingSettings } from', 'import { useWritingSettings, setWritingSettings, setTypewriterExplicit } from'), 'buttonsFW');
// SUPERSEDED (the plain Progress Tracker, Nick, Nov 20, 3:57 pm; Fable 5:25 pm: the Progress block gains a FIFTH row, Use Theme Progress Tracker, greyed with the rest): main's Free Write successor, verbatim:
// mutant('the Typewriter menu rows grey on the stored switch again', 'sliver', (t) => mutate(t, 'const off = false;', 'const off = !settings.typewriter;'), 'greyedFW');
mutant('the Typewriter menu rows grey on the stored switch again [plain-tracker successor]', 'sliver', (t) => mutate(t, 'const off = false;', 'const off = !settings.typewriter;'), 'greyedFW5');
mutant('a button grows a visible text label (not icon-only)', 'sliver', (t) => mutate(t, '<ProgressModeIcon />', '<ProgressModeIcon /> Progress'), 'buttonsFW');
// SUPERSEDED (Free Write = Typewriter, Nick, Nov 19, 2:10 pm; Fable's ruling): the Typewriter button and the per-page read it asked are gone from the Sliver foot (Draft never runs the Typewriter); parked in this file's idiom, the original verbatim:
// mutant('the old Typewriter row comes back in the menu', 'sliver', (t) => mutate(t, "  const off = !(pageId != null ? typewriterForPage(pageId, pageEmpty ?? false) : settings.typewriter);\n  return (\n    <>\n", "  const off = !(pageId != null ? typewriterForPage(pageId, pageEmpty ?? false) : settings.typewriter);\n  return (\n    <>\n      <Seg label={t('footTypewriter')} value=\"on\" opts={[]} onPick={() => {}} />\n"), 'rowsGone');
// SUPERSEDED (the plain Progress Tracker, Nick, Nov 20, 3:57 pm; Fable 5:25 pm: the Progress block gains a FIFTH row, Use Theme Progress Tracker, greyed with the rest): main's Free Write successor, verbatim:
// mutant('Forward Lock stays usable while Typewriter is off', 'sliver', (t) => mutate(t, "<Seg label={t('twForwardLock')} value={forwardLock ? 'on' : 'off'} disabled={off}", "<Seg label={t('twForwardLock')} value={forwardLock ? 'on' : 'off'}"), 'greyedFW');
mutant('Forward Lock stays usable while Typewriter is off [plain-tracker successor]', 'sliver', (t) => mutate(t, "<Seg label={t('twForwardLock')} value={forwardLock ? 'on' : 'off'} disabled={off}", "<Seg label={t('twForwardLock')} value={forwardLock ? 'on' : 'off'}"), 'greyedFW5');
// SUPERSEDED (Free Write = Typewriter, Nick, Nov 19, 2:10 pm, on main: the Typewriter switch is gone, its rows are never greyed): POLISH's plain-tracker park and successor of the Forward Lock mutant, verbatim:
// SUPERSEDED (the plain Progress Tracker (Nick, Nov 20, 3:57 pm; Fable 5:25 pm): the Progress block gains the "Use Theme Progress Tracker" row, greyed with the rest while Progress Tracking is off): its check moves to greyedPP5. The original, verbatim:
// mutant('Forward Lock stays usable while Typewriter is off', 'sliver', (t) => mutate(t, "<Seg label={t('twForwardLock')} value={forwardLock ? 'on' : 'off'} disabled={off}", "<Seg label={t('twForwardLock')} value={forwardLock ? 'on' : 'off'}"), 'greyedPP');
// mutant('Forward Lock stays usable while Typewriter is off [plain-tracker successor]', 'sliver', (t) => mutate(t, "<Seg label={t('twForwardLock')} value={forwardLock ? 'on' : 'off'} disabled={off}", "<Seg label={t('twForwardLock')} value={forwardLock ? 'on' : 'off'}"), 'greyedPP');
// ---- PARKED - SUPERSEDED by FLUX WORDS (Nick's Oct 12 pass, folded into flux-v2): the Timer row's label now comes from the lexicon (t('timerLabel')), so the mutation anchor moved.
// Kept VERBATIM below and no longer run; the live successor follows.
//
// mutant('the Timer row stays usable while Progress Tracking is off', 'sliver', (t) => mutate(t, '<Seg label="Timer" value={settings.timer ? \'on\' : \'off\'} disabled={off}', '<Seg label="Timer" value={settings.timer ? \'on\' : \'off\'}'), 'greyedPP');
// SUPERSEDED (the plain Progress Tracker, Nick, Nov 20, 3:57 pm; Fable 5:25 pm: the Progress block gains a FIFTH row, Use Theme Progress Tracker, greyed with the rest): main's Free Write successor, verbatim:
// mutant('the Timer row stays usable while Progress Tracking is off [flux-words successor]', 'sliver', (t) => mutate(t, "<Seg label={t('timerLabel')} value={settings.timer ? 'on' : 'off'} disabled={off}", "<Seg label={t('timerLabel')} value={settings.timer ? 'on' : 'off'}"), 'greyedFW');
mutant('the Timer row stays usable while Progress Tracking is off [flux-words successor] [plain-tracker successor]', 'sliver', (t) => mutate(t, "<Seg label={t('timerLabel')} value={settings.timer ? 'on' : 'off'} disabled={off}", "<Seg label={t('timerLabel')} value={settings.timer ? 'on' : 'off'}"), 'greyedFW5');
// SUPERSEDED (the plain Progress Tracker, Nick, Nov 20, 3:57 pm; Fable 5:25 pm: the Progress block gains a FIFTH row, Use Theme Progress Tracker, greyed with the rest): main's Free Write successor, verbatim:
// mutant('the Goal number stays editable while Progress Tracking is off', 'sliver', (t) => mutate(t, 'aria-label={t(\'goalLabel\')} disabled={off}', "aria-label={t('goalLabel')}"), 'greyedFW');
mutant('the Goal number stays editable while Progress Tracking is off [plain-tracker successor]', 'sliver', (t) => mutate(t, 'aria-label={t(\'goalLabel\')} disabled={off}', "aria-label={t('goalLabel')}"), 'greyedFW5');
// SUPERSEDED (Free Write = Typewriter, Nick, Nov 19, 2:10 pm, on main: the Typewriter switch is gone, its rows are never greyed): POLISH's plain-tracker parks and successors of the Timer and Goal mutants (keyed to the retired greyedPP), verbatim:
// SUPERSEDED (the plain Progress Tracker (Nick, Nov 20, 3:57 pm; Fable 5:25 pm): the Progress block gains the "Use Theme Progress Tracker" row, greyed with the rest while Progress Tracking is off): its check moves to greyedPP5. The original, verbatim:
// mutant('the Timer row stays usable while Progress Tracking is off [flux-words successor]', 'sliver', (t) => mutate(t, "<Seg label={t('timerLabel')} value={settings.timer ? 'on' : 'off'} disabled={off}", "<Seg label={t('timerLabel')} value={settings.timer ? 'on' : 'off'}"), 'greyedPP');
// mutant('the Timer row stays usable while Progress Tracking is off [flux-words successor] [plain-tracker successor]', 'sliver', (t) => mutate(t, "<Seg label={t('timerLabel')} value={settings.timer ? 'on' : 'off'} disabled={off}", "<Seg label={t('timerLabel')} value={settings.timer ? 'on' : 'off'}"), 'greyedPP');
// SUPERSEDED (the plain Progress Tracker (Nick, Nov 20, 3:57 pm; Fable 5:25 pm): the Progress block gains the "Use Theme Progress Tracker" row, greyed with the rest while Progress Tracking is off): its check moves to greyedPP5. The original, verbatim:
// mutant('the Goal number stays editable while Progress Tracking is off', 'sliver', (t) => mutate(t, 'aria-label={t(\'goalLabel\')} disabled={off}', "aria-label={t('goalLabel')}"), 'greyedPP');
// mutant('the Goal number stays editable while Progress Tracking is off [plain-tracker successor]', 'sliver', (t) => mutate(t, 'aria-label={t(\'goalLabel\')} disabled={off}', "aria-label={t('goalLabel')}"), 'greyedPP');
// [plain-tracker] the fifth row's own mutant, read on the Free Write successor
// SUPERSEDED (the flourish spec §7: Machina's tracker row reads on only while the Run is hers too, so the row asks themeTrackerOn): the anchor's value expression
// moves with it. The original, verbatim:
// mutant('the Use Theme Progress Tracker row stays usable while Progress Tracking is off', 'sliver', (t) => mutate(t, "<Seg label={t('plainTrackerSwitch')} value={settings.themeTracker === false ? 'off' : 'on'} disabled={off}", "<Seg label={t('plainTrackerSwitch')} value={settings.themeTracker === false ? 'off' : 'on'}"), 'greyedFW5');
mutant('the Use Theme Progress Tracker row stays usable while Progress Tracking is off', 'sliver', (t) => mutate(t, "<Seg label={t('plainTrackerSwitch')} value={themeTrackerOn(theme, settings.themeTracker) ? 'on' : 'off'} disabled={off}", "<Seg label={t('plainTrackerSwitch')} value={themeTrackerOn(theme, settings.themeTracker) ? 'on' : 'off'}"), 'greyedFW5');
mutant('Seg ignores disabled', 'stage', (t) => mutate(t, "className={value === v ? 'on' : ''} disabled={disabled} onClick", "className={value === v ? 'on' : ''} onClick"), 'seg');
mutant('the Format fieldset is not disabled', 'sliver', (t) => mutate(t, '<fieldset className="wz-sliver-fieldset" disabled={formatLocked}', '<fieldset className="wz-sliver-fieldset"'), 'format');
// `const settings = useWritingSettings();` appears several times in this file (every
// function that reads the shared settings has its own copy) - a whole-file string replace
// would land on whichever occurrence comes FIRST in the file, not necessarily the one inside
// SliverToolsBody. Sliced to that one function's own text first, same technique
// typewriter-page.mjs's own spliceFunction uses.
mutant('the settings hook is read AFTER the early return (hook order breach)', 'sliver', (t) => {
  const fnStart = t.indexOf('function SliverToolsBody(');
  const fnEnd = t.indexOf('\n}\n', fnStart) + 3;
  const fnText = t.slice(fnStart, fnEnd);
  const mutatedFn = mutate(mutate(fnText, '  const settings = useWritingSettings();\n', ''), "  if (content.kind === 'empty') return null;\n", "  if (content.kind === 'empty') return null;\n  const settings = useWritingSettings();\n");
  return t.slice(0, fnStart) + mutatedFn + t.slice(fnEnd);
}, 'format');
mutant('the shortcuts are no longer blocked', 'pe', (t) => mutate(t, "    if (typewriterForPage(id, textRef.current.trim().length === 0)) return;   // PHASE 1 (S4)", '    // PHASE 1 (S4)'), 'shortcutsPP');
const GUARD = "    if (typewriterForPage(id, textRef.current.trim().length === 0)) return;   // PHASE 1 (S4) / typewriter-scope: Format is greyed while THIS page's own Typewriter is on, and its shortcuts (Ctrl/Cmd+B/I/U) are blocked with it";
mutant('the shortcut guard runs AFTER the format is applied', 'pe', (t) => mutate(t, GUARD + '\n    applyFormatAt(action);', '    applyFormatAt(action);\n' + GUARD), 'shortcutsPP');
// ---- PARKED - SUPERSEDED by FLUX V2 (Fable's ruling Oct 21: brass is locked; a chosen / pressed state reads --choice, which is brass in Arbor): its mutation anchor is the --choice rule.
// Kept VERBATIM below and no longer run; the live successor follows.
//
// mutant('the ON state gets a fill', 'css', (t) => mutate(t, ".wz-sliver-mode-btn[aria-pressed='true']{ color:var(--brass); background:none; }", ".wz-sliver-mode-btn[aria-pressed='true']{ color:var(--brass); background:color-mix(in srgb,var(--brass) 14%,transparent); }"), 'look');
mutant('the ON state gets a fill [flux-v2 successor]', 'css', (t) => mutate(t, ".wz-sliver-mode-btn[aria-pressed='true']{ color:var(--choice); background:none; }", ".wz-sliver-mode-btn[aria-pressed='true']{ color:var(--choice); background:color-mix(in srgb,var(--choice) 14%,transparent); }"), 'look');
// ---- PARKED - SUPERSEDED by FLUX V2 (Fable's ruling Oct 21: brass is locked; a chosen / pressed state reads --choice, which is brass in Arbor): its mutation anchor is the --choice rule.
// Kept VERBATIM below and no longer run; the live successor follows.
//
// mutant('the ON state gets a brass border (Fable: only the icon changes)', 'css', (t) => mutate(t, ".wz-sliver-mode-btn[aria-pressed='true']{ color:var(--brass); background:none; }", ".wz-sliver-mode-btn[aria-pressed='true']{ color:var(--brass); border-color:var(--brass); background:none; }"), 'look');
mutant('the ON state gets a brass border (Fable: only the icon changes) [flux-v2 successor]', 'css', (t) => mutate(t, ".wz-sliver-mode-btn[aria-pressed='true']{ color:var(--choice); background:none; }", ".wz-sliver-mode-btn[aria-pressed='true']{ color:var(--choice); border-color:var(--choice); background:none; }"), 'look');
mutant('the greyed Format group loses its tooltip', 'sliver', (t) => mutate(t, " title={formatLocked ? t('formatLockedByTypewriter') : undefined}>", '>'), 'format');
mutant('the greyed Format buttons swallow the pointer (the group tooltip can never show)', 'css', (t) => mutate(t, '.wz-sliver-fieldset:disabled button{ cursor:default; pointer-events:none; }', '.wz-sliver-fieldset:disabled button{ cursor:default; }'), 'format');
// ---- PARKED - SUPERSEDED by FLUX V2 (Fable's ruling Oct 21: brass is locked; a chosen / pressed state reads --choice, which is brass in Arbor): its mutation anchor is the --choice rule.
// Kept VERBATIM below and no longer run; the live successor follows.
//
// mutant('the ON state is a hard-coded colour (would not follow the theme)', 'css', (t) => mutate(t, ".wz-sliver-mode-btn[aria-pressed='true']{ color:var(--brass); background:none; }", ".wz-sliver-mode-btn[aria-pressed='true']{ color:#c8a24a; background:none; }"), 'look');
mutant('the ON state is a hard-coded colour (would not follow the theme) [flux-v2 successor]', 'css', (t) => mutate(t, ".wz-sliver-mode-btn[aria-pressed='true']{ color:var(--choice); background:none; }", ".wz-sliver-mode-btn[aria-pressed='true']{ color:#c8a24a; background:none; }"), 'look');
mutant('the fieldset keeps the browser border and padding', 'css', (t) => mutate(t, '.wz-sliver-fieldset{ border:0; margin:0; padding:0; min-width:0;', '.wz-sliver-fieldset{ margin:0;'), 'look');

mutant('the narrow bar\'s Bold ignores the lock', 'stage', (t) => mutate(t, '<button type="button" disabled={typewriterOn} className="mode-tbtn" title="Bold"', '<button type="button" className="mode-tbtn" title="Bold"'), 'barFW');
mutant('the narrow bar locks on the stored setting, not the running typewriter', 'stage', (t) => mutate(t, '<button type="button" disabled={typewriterOn} className="mode-tbtn" title="Italic"', '<button type="button" disabled={settings.typewriter} className="mode-tbtn" title="Italic"'), 'barFW');
mutant('the narrow bar loses its tooltip', 'stage', (t) => mutate(t, "title={rail.tools === 'format' && typewriterOn ? deskT('formatLockedByTypewriter') : undefined}>", '>'), 'barFW');
mutant('the narrow bar\'s locked buttons swallow the pointer', 'css', (t) => mutate(t, '.mode-bar .mode-tbtn:disabled{ opacity:var(--off-word); cursor:default; pointer-events:none; }', '.mode-bar .mode-tbtn:disabled{ opacity:var(--off-word); cursor:default; }'), 'barFW');
// FLUX WIRE IN (Nov 12) - the four narrow-bar mutants above were retargeted from barPP to barWI: barPP is permanently false on the new source (it pins the pre-guard text), so a
// mutant reading it would "pass" without the mutation doing anything. This one is the successor's own: the Flux guard is dropped, the shared field runs the Typewriter in Flux again.
// SUPERSEDED (Free Write = Typewriter, Nick, Nov 19, 2:10 pm; Fable's ruling): the guard text this mutant removed (`stageTheme !== 'flux' && ... && settings.typewriter;`) is gone from the source (the run is Free Write's, one line); the mutant could not land. The original, verbatim:
// mutant('the narrow bar loses the Flux guard (the paper Typewriter runs in Flux again) [wire-in successor]', 'stage', (t) => mutate(t, ": stageTheme !== 'flux' && (mode === 'journal' || mode === 'drafting') && settings.typewriter;", ": (mode === 'journal' || mode === 'drafting') && settings.typewriter;"), 'barFW');
mutant('the narrow bar loses the Flux guard (Free Write runs the paper Typewriter in Flux again) [Free Write = Typewriter successor]', 'stage', (t) => mutate(t, "const typewriterRun = stageTheme === 'flux' ? fluxJack && mode === 'journal' : mode === 'journal';", "const typewriterRun = mode === 'journal';"), 'barFW');

let failed = 0;
for (const c of checks) {
  if (!c.pass) failed += 1;
  console.log((c.pass ? 'PASS ' : 'FAIL ') + c.name + (c.pass ? '' : ' | ' + String(c.detail).slice(0, 300)));
}
console.log(failed === 0 ? `\nDRAWER-TOGGLES VERIFY: PASS (${checks.length} checks)` : `\nDRAWER-TOGGLES VERIFY: FAIL — ${failed}/${checks.length}`);
process.exit(failed === 0 ? 0 : 1);
