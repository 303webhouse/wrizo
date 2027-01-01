// SUPERSEDED IN PART (POLISH, Dec 13: the house rule, Title Case on buttons: "Full Screen", "Sign Out", "Log Out", "Ask Before Deleting", "Delete My Account", "Download Everything"; Fable, 6:55 am, item 2).
// The lines below stood as follows, verbatim (line numbers are those of the file before this header); the live lines carry the new words:
//   398: ok('K9: Settings carries "Ask before deleting" as a switch - OFF now - and pressing it turns asking back ON', opened && sw0 === 'false' && sw1 === 'true' && (await ask(app)) === true, JSON.stringify({ opened, sw0, sw1 }));
//   400: ok('K9: its label reads "Ask before deleting"', label === 'Ask before deleting', String(label));
//   596: ok('K17: with "Ask before deleting" OFF the Actions Delete is immediate - no dialog - and still soft (deletedAt stamped)', (await dialog(app)) === null && !!imm.deletedAt && imm.text === WORDS, JSON.stringify({ deletedAt: imm.deletedAt }));
// BOARD CONTEXT MENU (Nick approved the mockup, cursor/board-context-menu @ 0df8bf30, Oct 15). Right-click a card -> its menu (Ungroup / Edit copy / Restore / Pin to a Board... where they apply, a separator,
// Delete last); right-click empty board -> New Card + Delete board; a board's tile in Drawers -> Delete board. EVERY delete (card, Page, board; menu or key) asks "Send to Trash?" - Cancel / Delete / "Don't
// ask me again" - through ONE gate; one setting, "Ask before deleting" in Settings, per device. A deleted card is a TOMBSTONE (deletedAt, in place): the Trash lists it, Restore brings it back, Ctrl+Z undoes
// it, a permanent delete leaves an id-only marker. The tombstone/merge machinery is proven BROWSERLESS in box-tombstones.mjs; this file is the surfaces.
//
//   S  source pins (browserless): the gate is the only way a delete runs (every softDeleteEntry caller outside persistence sits inside requestDelete), the Delete key goes through it, the dialog is mounted once
//   K1 right-click a plain card: the menu opens at the pointer with Delete ONLY        K2 right-click the corner square: no menu - connection mode (connector-a) as before
//   K3 a grouped card leads with Ungroup, a ported card with Edit copy; separator, then Delete; Ungroup works
//   K4 the menu is an overlay (moves nothing), keyboard-reachable, closes on Esc / outside press
//   K5 Delete -> "Send to Trash?" with Cancel / Delete / Don't ask me again; Cancel, Esc and the scrim keep the card; the dialog moves nothing behind it
//   K6 the dialog's Delete tombstones the card (stored, not removed), hides its connection and footer, toasts "Ctrl+Z"      K7 Ctrl+Z brings it back (and its connection)
//   K8 the Delete / Backspace key asks too - and is immediate once asking is off
//   K9 "Don't ask me again": ticked + Cancel saves nothing, ticked + Delete turns asking off for good, and the Settings switch turns it back on
//   K10 right-click empty board: New Card (a card at the pointer, pop-up open; empty -> discarded) and Delete board
//   K11 Delete board -> the dialog -> the board is soft-deleted and the writer leaves it      K12 a Drawers board tile's right-click -> Delete board
//   K13 the Trash board lists a deleted card (badge "Card"); its menu is Restore + Delete; Restore returns it to its board; a permanent Delete ALWAYS asks, leaves a marker, and unlists it
//   K14 system boards: a derived card has no Delete (Journal), a Shelf card offers only Pin to a Board..., and the Delete key on a derived card does not even ask
//   K15 Flux wears its own word: "Delete circuit"
//   K16 a board delete through the gate is SOFT: listed on the Trash, Restore brings it back with every card
//   K17 a PAGE's delete: a Draft page's Actions Delete (left drawer open) asks through the ONE dialog (no in-page confirm), soft-deletes, lands in the Trash, Restore brings it back - and is immediate when asking is off
//
// Seeding goes through the app's seams; input is trusted CDP mouse/key events. Needs a box turn (withHarness refuses without WS_BOX_TURN).
// Run: WS_BOX_TURN=<token> node scripts/harness/board-context-menu.mjs   (from apps/desktop, dist-web built)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { withHarness } from '../runtime-verify.mjs';
import { srcText } from '../global-css.mjs';
import { rowMenu } from './one-list/doors.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.join(here, '..', '..', 'src');
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const waitSoft = async (app, expr, opts) => { try { await app.waitFor(expr, opts); return true; } catch { return false; } };
const noCR = (t) => t.replace(/\r\n?/g, '\n');
// DELETE FOR GOOD (ledger 107): readings the parked records below re-assert (S1's callers, K16's and K17's Trash-card menus)
let bcmS1Bad = null;
let bcmK16Menu = null;
let bcmK17Menu = null;
const live = (t) => t.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`\\])\/\/[^\n]*/g, '$1');

// ---- S: the source pins -----------------------------------------------------------------------------------------------------------------------------------------------------------------
function walk(dir, out = []) { for (const e of fs.readdirSync(dir, { withFileTypes: true })) { const p = path.join(dir, e.name); if (e.isDirectory()) walk(p, out); else if (/\.(ts|tsx)$/.test(e.name)) out.push(p); } return out; }
// SUPERSEDED (connector-b early read, ledger 78 / Fable Oct 16): the original S1 predicate, kept verbatim below. It asked that
// `requestDelete(` appear within 8 LINES ABOVE each softDeleteEntry call - a proximity heuristic that passed by coincidence on main
// (requestDelete(removeSelected) sat 5 lines above deleteThisBoard's call) and went red when connector-b inserted ~80 lines of
// thumbnail-drag effect between them, with the product still gated (onSelect: () => requestDelete(deleteThisBoard)). Not retired:
// the 8-line window stays as ONE accepted path in the successor (callers2), which adds the one that was missing - FOLLOW THE CALLEE.
// const callers = (srcDir, mutate = {}) => {
//   const bad = [];
//   for (const f of walk(srcDir)) {
//     const rel = path.relative(srcDir, f).split('\\').join('/');
//     if (rel === 'store/persistence.ts') continue;
//     // a PAGE's delete reaches softDeleteEntry through pageActions.onDelete, which DrawerActions calls ONLY inside requestDelete(...) - S3 pins that
//     if (rel === 'store/pageActions.ts') continue;
//     const text = live(mutate[rel] ? mutate[rel](noCR(fs.readFileSync(f, 'utf8'))) : noCR(fs.readFileSync(f, 'utf8')));
//     // each `softDeleteEntry(` CALL (not an import) must sit inside a `requestDelete(` that opened earlier in the file and has not closed on its own line
//     const lines = text.split('\n');
//     lines.forEach((l, i) => {
//       if (!/softDeleteEntry\(/.test(l) || /^\s*import\b/.test(l)) return;
//       const window5 = lines.slice(Math.max(0, i - 8), i + 1).join('\n');
//       if (!/requestDelete\(/.test(window5)) bad.push(`${rel}:${i + 1}`);
//     });
//   }
//   return bad;
// };
const callers2 = (srcDir, mutate = {}) => {
  const bad = [];
  for (const f of walk(srcDir)) {
    const rel = path.relative(srcDir, f).split('\\').join('/');
    if (rel === 'store/persistence.ts' || rel.startsWith('store/persistence/')) continue;   // #13 step 10h: the persistence layer is a folder now
    // a PAGE's delete reaches softDeleteEntry through pageActions.onDelete, which DrawerActions calls ONLY inside requestDelete(...) - S3 pins that
    if (rel === 'store/pageActions.ts') continue;
    // the Parts layer's TWO named bypasses live in reorg/parts.ts alone and are read by partsBypass below (Fable, Nov 20, ruling B); no other file is skipped
    if (rel === 'reorg/parts.ts') continue;
    const text = live(mutate[rel] ? mutate[rel](noCR(fs.readFileSync(f, 'utf8'))) : noCR(fs.readFileSync(f, 'utf8')));
    const lines = text.split('\n');
    lines.forEach((l, i) => {
      if (!/softDeleteEntry\(/.test(l) || /^\s*import\b/.test(l)) return;
      // path 1 (the original rule): the call sits inside a requestDelete( that opened within the 8 lines above
      if (/requestDelete\(/.test(lines.slice(Math.max(0, i - 8), i + 1).join('\n'))) return;
      // path 2 (FOLLOW THE CALLEE): the call sits in a NAMED function, and every other reference to that name in the file is
      // the argument of requestDelete( - so the only way to reach the delete is through the gate, wherever the two sit.
      let name = null;
      for (let j = i; j >= 0 && !name; j -= 1) {
        const m = /^\s*(?:const|let)\s+(\w+)\s*=\s*(?:async\s*)?(?:\([^)]*\)|\w+)\s*=>/.exec(lines[j]) || /^\s*(?:async\s+)?function\s+(\w+)\s*\(/.exec(lines[j]);
        if (m) name = m[1];
      }
      let gated = false;
      if (name) {
        const ref = new RegExp('\\b' + name + '\\b');
        const argOfGate = new RegExp('requestDelete\\(\\s*' + name + '\\b');
        const decl = new RegExp('^\\s*(?:const|let)\\s+' + name + '\\b|^\\s*(?:async\\s+)?function\\s+' + name + '\\b');
        const others = lines.filter((t) => ref.test(t) && !decl.test(t));
        gated = others.length > 0 && others.every((t) => argOfGate.test(t));
      }
      if (!gated) bad.push(`${rel}:${i + 1}`);
    });
  }
  return bad;
};
// THE PARTS LAYER'S TWO SANCTIONED BYPASSES (Fable, Nov 20, ruling B on S1). reorg/parts.ts is not read by the gate rule above (callers2 skips it); it is read HERE, and it may call softDeleteEntry in exactly two
// places, each only after the person's words are safe:
//   joinPart  the emptied Part is deleted AFTER the joined words are saved onto the Part above, and only after a Part that carries ink, cards, links or a Tutor thread was refused
//   undoSplit the tail is deleted AFTER the words went back into the source, and only if neither half changed since the split
// No confirmation dialog on a join (a join is the writer's own act and undoJoin brings the Part back). Returns the problems found ([] = the two, in their order, and no third).
const partsBypass = (raw) => {
  const text = live(noCR(raw));
  const bad = [];
  const calls = text.split('\n').filter((l) => /softDeleteEntry\(/.test(l) && !/^\s*import\b/.test(l));
  const body = (a) => { if (a < 0) return null; const e = text.indexOf('\n}\n', a); return e < 0 ? null : text.slice(a, e); };   // the two starts are literals: no built pattern for the 10g readers census
  const jp = body(text.indexOf('export function joinPart(')), us = body(text.indexOf('export function undoSplit('));
  if (calls.length !== 2) bad.push('softDeleteEntry calls in parts.ts: ' + calls.length + ' (the two named ones, no third)');
  if (!jp || !us) { bad.push('joinPart or undoSplit not found'); return bad; }
  const n = (s) => (s.match(/softDeleteEntry\(/g) || []).length;
  if (n(jp) !== 1) bad.push('joinPart calls ' + n(jp));
  if (n(us) !== 1) bad.push('undoSplit calls ' + n(us));
  const at = (s, re) => { const m = re.exec(s); return m ? m.index : -1; };
  // SUPERSEDED (Nov 21, footnotes: joinPart saves the text joinWithNotes made, `joined`, not joinText(...) inline; the order the ruling guards, save BEFORE delete, is unchanged), kept verbatim:
  // const jRefuse = at(jp, /if \(carriesMore\(me\)\) return \{ ok: false/), jSave = at(jp, /saveJournalEntry\(\{ \.\.\.aboveE, text: joinText\(/), jDel = at(jp, /softDeleteEntry\(partId\)/);
  // SUPERSEDED (Dec 23, INK's Marks tip 0: a join and an Undo of a split save the Section's marks with its words; the order guarded, save BEFORE delete, is unchanged), kept verbatim:
  //>const jRefuse = at(jp, /if \(carriesMore\(me\)\) return \{ ok: false/), jSave = at(jp, /saveJournalEntry\(\{ \.\.\.aboveE, text: joined \}\)/), jDel = at(jp, /softDeleteEntry\(partId\)/);
  const jRefuse = at(jp, /if \(carriesMore\(me\)\) return \{ ok: false/), jSave = at(jp, /saveJournalEntry\(\{ \.\.\.aboveE, text: joined, \.\.\.marksPatch\(aboveE\.pageSettings, joinedMarks\) \}\)/), jDel = at(jp, /softDeleteEntry\(partId\)/);
  if (jRefuse < 0) bad.push('joinPart: the carries refusal is gone');
  if (jSave < 0 || jDel < 0 || jDel < jSave) bad.push('joinPart: the delete is not after the words are saved onto the Part above');
  if (jRefuse >= 0 && jSave >= 0 && jSave < jRefuse) bad.push('joinPart: the words are saved before the carries refusal');
  const uGuard = at(us, /src\.text !== t\.head \|\| tail\.text !== t\.tail\) return false/), uSave = at(us, /saveJournalEntry\(\{ \.\.\.src, text: /), uDel = at(us, /softDeleteEntry\(t\.tailId\)/);
  if (uGuard < 0) bad.push('undoSplit: the neither-half-changed guard is gone');
  if (uSave < 0 || uDel < 0 || uDel < uSave) bad.push('undoSplit: the delete is not after the words go back into the source');
  if (uGuard >= 0 && uSave >= 0 && uSave < uGuard) bad.push('undoSplit: the words are saved before the guard');
  return bad;
};
// SESSION TO STORY'S ONE BYPASS (VISUAL-B, Dec 9, build step 3 slice S3; Fable, 2:59 pm, accepted "one Undo"): reorg/story/sessionStory.ts calls softDeleteEntry in ONE place, her own Undo of the chapter she has
// just made. Anything of hers goes to the Trash; only a Page still exactly as made is purged, and what she has already sent to the Trash from it counts as hers. Returns the problems found.
const storyBypass = (raw) => {
  const text = live(noCR(raw));
  const bad = [];
  const calls = text.split('\n').filter((l) => /softDeleteEntry\(/.test(l) && !/^\s*import\b/.test(l));
  const body = (a) => { if (a < 0) return null; const e = text.indexOf('\n}\n', a); return e < 0 ? null : text.slice(a, e); };
  const un = body(text.indexOf('export function undoChapter(')), am = body(text.indexOf('function asMade('));
  if (calls.length !== 1) bad.push('softDeleteEntry calls in sessionStory.ts: ' + calls.length);
  if (!un || !am) { bad.push('undoChapter or asMade not found'); return bad; }
  if ((un.match(/softDeleteEntry\(/g) || []).length !== 1) bad.push('undoChapter does not hold the call');
  if (!/const whole = asMade\(made\);[\s\S]*softDeleteEntry\(/.test(un)) bad.push('undoChapter: asMade is not read before the delete');
  const i = un.indexOf('if (whole) {'), j = un.indexOf('\n  }', i);
  const purges = [...un.matchAll(/purge(?:Entry|Project)\(/g)].map((m) => m.index);
  if (i < 0 || !purges.length || purges.some((x) => x < i || x > j)) bad.push('undoChapter: a purge stands outside if (whole)');
  if (!/getDeletedEntries\(\)/.test(am)) bad.push('asMade does not count what she has sent to the Trash from the Page');
  // SUCCESSOR (FIX, Jan 1: L137 calls a Card a Note). The old line:
  //> if (!/getTrashedCards\(\)/.test(am)) bad.push('asMade does not count a Card she has sent to the Trash from the Plan');
  if (!/getTrashedCards\(\)/.test(am)) bad.push('asMade does not count a Note she has sent to the Trash from the Plan');
  return bad;
};
// A PRESET MEETS A PLAN, ITS ONE BYPASS (FIX; Fable, Dec 10, 12:57 am: "A fifth named bypass: YES, on the same terms as the chapter's Undo"): reorg/backMenu/planPresetMeet.ts calls softDeleteEntry in ONE place,
// her own Undo of the New Plan she has just made. Anything of hers goes to the Trash; only a Plan still exactly as made is purged, and what she has already sent to the Trash from it counts as hers.
const meetBypass = (raw) => {
  const text = live(noCR(raw));
  const bad = [];
  const calls = text.split('\n').filter((l) => /softDeleteEntry\(/.test(l) && !/^\s*import\b/.test(l));
  const body = (a) => { if (a < 0) return null; const e = text.indexOf('\n}\n', a); return e < 0 ? null : text.slice(a, e); };
  const un = body(text.indexOf('export function undoNewPlan(')), am = body(text.indexOf('function planAsMade('));
  if (calls.length !== 1) bad.push('softDeleteEntry calls in planPresetMeet.ts: ' + calls.length);
  if (!un || !am) { bad.push('undoNewPlan or planAsMade not found'); return bad; }
  if ((un.match(/softDeleteEntry\(/g) || []).length !== 1) bad.push('undoNewPlan does not hold the call');
  if (!/const whole = planAsMade\(boardId, made\);[\s\S]*softDeleteEntry\(/.test(un)) bad.push('undoNewPlan: planAsMade is not read before the delete');
  const i = un.indexOf('if (whole) {'), j = un.indexOf('\n  }', i);
  const purges = [...un.matchAll(/purge(?:Entry|Project)\(/g)].map((m) => m.index);
  if (i < 0 || !purges.length || purges.some((x) => x < i || x > j)) bad.push('undoNewPlan: a purge stands outside if (whole)');
  if (!/asStored\(boardId\) === made/.test(am)) bad.push('planAsMade does not compare the Plan with what was made');
  // SUCCESSOR (FIX, Jan 1: L137 calls a Card a Note). The old line:
  //> if (!/getTrashedCards\(\)/.test(am)) bad.push('planAsMade does not count a Card she has sent to the Trash from the Plan');
  if (!/getTrashedCards\(\)/.test(am)) bad.push('planAsMade does not count a Note she has sent to the Trash from the Plan');
  return bad;
};
// IMPORT A FOLDER OF NOTES, ITS ONE BYPASS (PRESETS-B, Dec 24; Fable, the L114 pair: the sixth, on the same terms as the chapter's and the Plan's Undo): store/notesImport.ts calls softDeleteEntry in ONE place,
// her own Undo of the import she has just made. Everything it made goes to the Trash, where she can take it back; nothing is purged.
const notesBypass = (raw) => {
  const text = live(noCR(raw));
  const bad = [];
  const calls = text.split('\n').filter((l) => /softDeleteEntry\(/.test(l) && !/^\s*import\b/.test(l));
  const a = text.indexOf('export function undoNotes('), e = text.indexOf('\n}\n', a), un = a < 0 || e < 0 ? null : text.slice(a, e);
  if (calls.length !== 1) bad.push('softDeleteEntry calls in notesImport.ts: ' + calls.length);
  if (!un) { bad.push('undoNotes not found'); return bad; }
  if (!/for \(const id of made\.entryIds\) softDeleteEntry\(id\);/.test(un)) bad.push('undoNotes does not take back what the import made, and only that');
  if (/purge(?:Entry|Project|Drawer)?\(/.test(text)) bad.push('notesImport.ts purges');
  return bad;
};
// Board This Scene (PRESETS-B; Fable, Dec 24): the Undo of a press that made a Storyboard sends that new Board, and only that, to the Trash; it purges nothing
const sceneBypass = (raw) => {
  const text = live(noCR(raw));
  const bad = [];
  const calls = text.split('\n').filter((l) => /softDeleteEntry\(/.test(l) && !/^\s*import\b/.test(l));
  const a = text.indexOf('export function unboardScene('), e = text.indexOf('\n}\n', a), un = a < 0 || e < 0 ? null : text.slice(a, e);
  if (calls.length !== 1) bad.push('softDeleteEntry calls in sceneBoard.ts: ' + calls.length);
  if (!un) { bad.push('unboardScene not found'); return bad; }
  if (!/if \(done\.made\) \{ softDeleteEntry\(done\.boardId\); return true; \}/.test(un)) bad.push('unboardScene does not take back the Board the press made, and only that');
  if (/purge(?:Entry|Project|Drawer)?\(/.test(text)) bad.push('sceneBoard.ts purges');
  return bad;
};
// File It (TUTOR-B; Fable, Dec 24): the Undo of a filing sends the Boards that press made, and only those, to the Trash; the Cards it put on a Board of hers go to that Board's own stash. It purges nothing
const fileBypass = (raw) => {
  const text = live(noCR(raw));
  const bad = [];
  const calls = text.split('\n').filter((l) => /softDeleteEntry\(/.test(l) && !/^\s*import\b/.test(l));
  if (calls.length !== 1) bad.push('softDeleteEntry calls in fileIt.ts: ' + calls.length);
  if (!/undo: \(\) => \{ for \(const p of parts\) \{ if \(p\.made\) softDeleteEntry\(p\.boardId\); else stashDeletedBoxes\(p\.boardId, p\.ids\); \} \}/.test(text)) bad.push('File It\'s undo does not take back the Boards the press made, and only those');
  if (/purge(?:Entry|Project|Drawer)?\(/.test(text)) bad.push('fileIt.ts purges');
  return bad;
};
// IMPORT A DRAFT OPENS A FILE, ITS ONE BYPASS (EXPORT, Dec 24): the Undo of the import takes back what it made and only that: the Sections to the Trash, and the Doc when the import made it. It purges nothing
const importBypass = (raw) => {
  const text = live(noCR(raw));
  const bad = [];
  const calls = text.split('\n').filter((l) => /softDeleteEntry\(/.test(l) && !/^\s*import\b/.test(l));
  const a = text.indexOf('export async function undoFile('), e = text.indexOf('\n}\n', a), un = a < 0 || e < 0 ? null : text.slice(a, e);
  if (calls.length !== 1) bad.push('softDeleteEntry calls in importFile/make.ts: ' + calls.length);
  if (!un) { bad.push('undoFile not found'); return bad; }
  if (!/for \(const id of made\.entryIds\) softDeleteEntry\(id\);/.test(un)) bad.push('undoFile does not take back what the import made, and only that');
  // PARKED (L130, Fable, Dec 30: EXPORT's Import may have made no Project at all, so its Undo asks for one first). The line as it stood, verbatim:
  //>if (!/if \(made\.newProject\) softDeleteProject\(made\.projectId\);/.test(un)) bad.push('undoFile does not leave a Doc the import did not make');
  if (!/if \(made\.newProject && made\.projectId\) softDeleteProject\(made\.projectId\);/.test(un)) bad.push('undoFile does not leave a Doc the import did not make');
  if (/purge(?:Entry|Project|Drawer)?\(/.test(text)) bad.push('importFile/make.ts purges');
  return bad;
};
// THE NEW PHONE'S NEW BOARD, ITS ONE BYPASS (MOBILE-B, Dec 27; named by Fable, Dec 30): a Board she began on the phone and emptied again before she left it is not kept, as a Page with nothing on it is not.
// One call, on leaving, for the Board this screen made and only while nothing is on it; and while nothing is on it the row is told so, so that no press can take her to a Board that is on its way to the Trash
const phoneBoardBypass = (raw) => {
  const text = live(noCR(raw));
  const bad = [];
  const calls = text.split('\n').filter((l) => /softDeleteEntry\(/.test(l) && !/^\s*import\b/.test(l));
  if (calls.length !== 1) bad.push('softDeleteEntry calls in mobile/PhoneNewBoard.tsx: ' + calls.length);
  if (!/if \(made\.current && !now\.current\.trim\(\)\) softDeleteEntry\(made\.current\.id\);/.test(text)) bad.push('the new Board is trashed though something is on it, or it is not the one this screen made');
  if (!/if \(made\.current\) onMade\(now\.current\.trim\(\) \? made\.current\.id : null\);/.test(text)) bad.push('the row still offers a Board she has emptied');
  if (/purge(?:Entry|Project|Drawer)?\(/.test(text)) bad.push('mobile/PhoneNewBoard.tsx purges');
  return bad;
};
// OPEN A SCRIVENER PROJECT, ITS ONE BYPASS (EXPORT, Dec 24): its Undo takes back what it made and only that: the Pages to the Trash, and the sets and the Project the import made. It purges nothing
const scrivBypass = (raw) => {
  const text = live(noCR(raw));
  const bad = [];
  const calls = text.split('\n').filter((l) => /softDeleteEntry\(/.test(l) && !/^\s*import\b/.test(l));
  const a = text.indexOf('export async function undoScriv('), e = text.indexOf('\n}\n', a), un = a < 0 || e < 0 ? null : text.slice(a, e);
  if (calls.length !== 1) bad.push('softDeleteEntry calls in importFile/scrivMake.ts: ' + calls.length);
  if (!un) { bad.push('undoScriv not found'); return bad; }
  if (!/for \(const id of made\.entryIds\) softDeleteEntry\(id\);/.test(un)) bad.push('undoScriv does not take back what the import made, and only that');
  if (!/for \(const id of made\.setIds\) softDeleteProject\(id\);/.test(un)) bad.push('undoScriv does not leave the sets the import did not make');
  if (!/if \(made\.newDrawer\) softDeleteDrawer\(made\.drawerId\);/.test(un)) bad.push('undoScriv does not leave a Project the import did not make');
  if (/purge(?:Entry|Project|Drawer)?\(/.test(text)) bad.push('importFile/scrivMake.ts purges');
  return bad;
};
{
  const be = noCR(srcText(SRC, 'components/BoardEditor.tsx'));   // #13 step 10g: the module and its parts, joined
  const app = noCR(fs.readFileSync(path.join(SRC, 'App.tsx'), 'utf8'));
  const bad = callers2(SRC);
  // ARCHIVED PARK (#13 step 14): archive/board-context-menu.mjs.parked.md record 1
  // PARKED (FIX, Dec 10: a preset's New Plan adds one named bypass, below). The original, verbatim:
  //>bcmS1Bad = bad.filter((x) => !x.startsWith('reorg/story/sessionStory.ts:'));   // (Session to Story's one call is read by storyBypass)
  // PARKED (the L114 pair, Fable, Dec 24: Import a Folder of Notes adds one named bypass, notesBypass above). The line as it stood, verbatim:
  //>bcmS1Bad = bad.filter((x) => !x.startsWith('reorg/story/sessionStory.ts:') && !x.startsWith('reorg/backMenu/planPresetMeet.ts:'));   // (their one call each is read by storyBypass and meetBypass)
  // PARKED (L116, Fable, Dec 24: Board This Scene adds one named bypass, sceneBypass above). The line as it stood, verbatim:
  //>bcmS1Bad = bad.filter((x) => !x.startsWith('reorg/story/sessionStory.ts:') && !x.startsWith('reorg/backMenu/planPresetMeet.ts:') && !x.startsWith('store/notesImport.ts:'));   // (their one call each is read by storyBypass, meetBypass and notesBypass)
  // PARKED (L117, Fable, Dec 24: File It adds one named bypass, fileBypass above). The line as it stood, verbatim:
  //>bcmS1Bad = bad.filter((x) => !x.startsWith('reorg/story/sessionStory.ts:') && !x.startsWith('reorg/backMenu/planPresetMeet.ts:') && !x.startsWith('store/notesImport.ts:') && !x.startsWith('store/sceneBoard.ts:'));   // (their one call each is read by storyBypass, meetBypass, notesBypass and sceneBypass)
  // PARKED (EXPORT, Dec 24: Import a Draft opens a file adds one named bypass, importBypass above). The line as it stood, verbatim:
  //>bcmS1Bad = bad.filter((x) => !x.startsWith('reorg/story/sessionStory.ts:') && !x.startsWith('reorg/backMenu/planPresetMeet.ts:') && !x.startsWith('store/notesImport.ts:') && !x.startsWith('store/sceneBoard.ts:') && !x.startsWith('store/fileIt.ts:'));   // (their one call each is read by storyBypass, meetBypass, notesBypass, sceneBypass and fileBypass)
  // PARKED (EXPORT, Dec 24: Open a Scrivener Project adds one named bypass, scrivBypass above). The line as it stood, verbatim:
  //>bcmS1Bad = bad.filter((x) => !x.startsWith('reorg/story/sessionStory.ts:') && !x.startsWith('reorg/backMenu/planPresetMeet.ts:') && !x.startsWith('store/notesImport.ts:') && !x.startsWith('store/sceneBoard.ts:') && !x.startsWith('store/fileIt.ts:') && !x.startsWith('store/importFile/make.ts:'));   // (their one call each is read by storyBypass, meetBypass, notesBypass, sceneBypass, fileBypass and importBypass)
  // PARKED (L130, Fable, Dec 30: the new phone's New Board adds one named bypass, phoneBoardBypass above). The line as it stood, verbatim:
  //>bcmS1Bad = bad.filter((x) => !x.startsWith('reorg/story/sessionStory.ts:') && !x.startsWith('reorg/backMenu/planPresetMeet.ts:') && !x.startsWith('store/notesImport.ts:') && !x.startsWith('store/sceneBoard.ts:') && !x.startsWith('store/fileIt.ts:') && !x.startsWith('store/importFile/make.ts:') && !x.startsWith('store/importFile/scrivMake.ts:'));   // (their one call each is read by storyBypass, meetBypass, notesBypass, sceneBypass, fileBypass, importBypass and scrivBypass)
  bcmS1Bad = bad.filter((x) => !x.startsWith('reorg/story/sessionStory.ts:') && !x.startsWith('reorg/backMenu/planPresetMeet.ts:') && !x.startsWith('store/notesImport.ts:') && !x.startsWith('store/sceneBoard.ts:') && !x.startsWith('store/fileIt.ts:') && !x.startsWith('store/importFile/make.ts:') && !x.startsWith('store/importFile/scrivMake.ts:') && !x.startsWith('mobile/PhoneNewBoard.tsx:'));   // (their one call each is read by storyBypass, meetBypass, notesBypass, sceneBypass, fileBypass, importBypass and scrivBypass)
  const ds = noCR(fs.readFileSync(path.join(SRC, 'store/deleteSeams.ts'), 'utf8'));
  const seamBad = bad.filter((x) => x.startsWith('store/deleteSeams.ts:'));
  const seamGated = /softAll: \(\) => \{\n\s*gate\(\);/.test(ds) && (live(ds).match(/softDeleteEntry\(/g) || []).length === 1 && /if \(!isDestructiveUnlocked\(\)\) throw/.test(ds);
  // SUPERSEDED (Fable, Nov 20, ruling B - the Parts layer: a join and an undo-split delete a Part the writer's own words have just left, after they are saved elsewhere, with no dialog). The original S1 [delete-for-good successor], verbatim:
  // ok('S1 [delete-for-good successor]: every call of softDeleteEntry outside persistence.ts sits inside requestDelete(...) - except ONE named bypass, softAll on the delete seam (store/deleteSeams.ts), which first passes its own gate (it refuses unless the in-app typed confirmation happened this page session)',
  // seamBad.length === 1 && bad.length === seamBad.length && seamGated, JSON.stringify({ bad, seamGated }));
  const PARTS_RAW = noCR(fs.readFileSync(path.join(SRC, 'reorg/parts.ts'), 'utf8'));
  const partsReal = partsBypass(PARTS_RAW);
  // PARKED (VISUAL-B, Dec 9: Session to Story adds one named bypass, below). The original, verbatim:
  //>ok('S1 [parts successor]: every call of softDeleteEntry outside persistence.ts sits inside requestDelete(...) - except THREE named bypasses: softAll on the delete seam (store/deleteSeams.ts, behind its own typed-confirmation gate), and TWO in reorg/parts.ts - joinPart (after the joined words are saved onto the Part above; a Part that carries ink, cards, links or a Tutor thread is refused first) and undoSplit (after the words go back into the source, only if neither half changed). A join asks nothing.',
  //>seamBad.length === 1 && bad.length === seamBad.length && seamGated && partsReal.length === 0, JSON.stringify({ bad, seamGated, partsReal }));
  const storyBad = bad.filter((x) => x.startsWith('reorg/story/sessionStory.ts:'));
  const STORY_RAW = noCR(fs.readFileSync(path.join(SRC, 'reorg/story/sessionStory.ts'), 'utf8'));
  const storyReal = storyBypass(STORY_RAW);
  const meetBad = bad.filter((x) => x.startsWith('reorg/backMenu/planPresetMeet.ts:'));
  const MEET_RAW = noCR(fs.readFileSync(path.join(SRC, 'reorg/backMenu/planPresetMeet.ts'), 'utf8'));
  const meetReal = meetBypass(MEET_RAW);
  // PARKED (FIX, Dec 10: Fable ruled a fifth named bypass, the New Plan's Undo). The original, verbatim:
  //>ok('S1 [story successor]: every call of softDeleteEntry outside persistence.ts sits inside requestDelete(...) - except FOUR named bypasses: softAll on the delete seam, joinPart and undoSplit in reorg/parts.ts, and undoChapter in reorg/story/sessionStory.ts (her own Undo of the chapter just made: anything of hers goes to the Trash, only a Page still as made is purged)',
  //>  seamBad.length === 1 && storyBad.length === 1 && bad.length === 2 && seamGated && partsReal.length === 0 && storyReal.length === 0, JSON.stringify({ bad, seamGated, partsReal, storyReal }));
  // PARKED (the L114 pair, Fable, Dec 24: a sixth named bypass, the import's Undo). The original, verbatim:
  //>ok('S1 [meets successor]: every call of softDeleteEntry outside persistence.ts sits inside requestDelete(...) - except FIVE named bypasses: softAll on the delete seam, joinPart and undoSplit in reorg/parts.ts, undoChapter in reorg/story/sessionStory.ts and undoNewPlan in reorg/backMenu/planPresetMeet.ts (each of the last two is her own Undo of what was just made: anything of hers goes to the Trash, only a thing still as made is purged)',
  //>  seamBad.length === 1 && storyBad.length === 1 && meetBad.length === 1 && bad.length === 3 && seamGated && partsReal.length === 0 && storyReal.length === 0 && meetReal.length === 0, JSON.stringify({ bad, seamGated, partsReal, storyReal, meetReal }));
  const notesBad = bad.filter((x) => x.startsWith('store/notesImport.ts:'));
  const NOTES_RAW = noCR(fs.readFileSync(path.join(SRC, 'store/notesImport.ts'), 'utf8'));
  const notesReal = notesBypass(NOTES_RAW);
  const sceneBad = bad.filter((x) => x.startsWith('store/sceneBoard.ts:'));
  const SCENE_RAW = noCR(fs.readFileSync(path.join(SRC, 'store/sceneBoard.ts'), 'utf8'));
  const sceneReal = sceneBypass(SCENE_RAW);
  // PARKED (L116, Fable, Dec 24: a seventh named bypass, the Undo of Board This Scene). The original, verbatim:
  //>ok('S1 [notes successor]: every call of softDeleteEntry outside persistence.ts sits inside requestDelete(...) - except SIX named bypasses: softAll on the delete seam, joinPart and undoSplit in reorg/parts.ts, undoChapter in reorg/story/sessionStory.ts, undoNewPlan in reorg/backMenu/planPresetMeet.ts and undoNotes in store/notesImport.ts (each of the last three is her own Undo of what was just made: anything of hers goes to the Trash, only a thing still as made is purged, and the import purges nothing)',
  //>seamBad.length === 1 && storyBad.length === 1 && meetBad.length === 1 && notesBad.length === 1 && bad.length === 4 && seamGated && partsReal.length === 0 && storyReal.length === 0 && meetReal.length === 0 && notesReal.length === 0, JSON.stringify({ bad, seamGated, partsReal, storyReal, meetReal, notesReal }));
  const fileBad = bad.filter((x) => x.startsWith('store/fileIt.ts:'));
  const FILE_RAW = noCR(fs.readFileSync(path.join(SRC, 'store/fileIt.ts'), 'utf8'));
  const fileReal = fileBypass(FILE_RAW);
  const importBad = bad.filter((x) => x.startsWith('store/importFile/make.ts:'));
  const IMPORT_RAW = noCR(fs.readFileSync(path.join(SRC, 'store/importFile/make.ts'), 'utf8'));
  const importReal = importBypass(IMPORT_RAW);
  const scrivBad = bad.filter((x) => x.startsWith('store/importFile/scrivMake.ts:'));
  const SCRIV_RAW = noCR(fs.readFileSync(path.join(SRC, 'store/importFile/scrivMake.ts'), 'utf8'));
  const scrivReal = scrivBypass(SCRIV_RAW);
  // PARKED (L117, Fable, Dec 24: an eighth named bypass, the Undo of File It). The original, verbatim:
  //>ok('S1 [scene successor]: every call of softDeleteEntry outside persistence.ts sits inside requestDelete(...) - except SEVEN named bypasses: softAll on the delete seam, joinPart and undoSplit in reorg/parts.ts, undoChapter in reorg/story/sessionStory.ts, undoNewPlan in reorg/backMenu/planPresetMeet.ts, undoNotes in store/notesImport.ts and unboardScene in store/sceneBoard.ts (each of the last four is her own Undo of what was just made: anything of hers goes to the Trash, only a thing still as made is purged, and the last two purge nothing)',
  //>seamBad.length === 1 && storyBad.length === 1 && meetBad.length === 1 && notesBad.length === 1 && sceneBad.length === 1 && bad.length === 5 && seamGated && partsReal.length === 0 && storyReal.length === 0 && meetReal.length === 0 && notesReal.length === 0 && sceneReal.length === 0, JSON.stringify({ bad, seamGated, partsReal, storyReal, meetReal, notesReal, sceneReal }));
  // PARKED (EXPORT, Dec 24: a ninth named bypass, the Undo of Import a Draft). The original, verbatim:
  //>ok('S1 [file successor]: every call of softDeleteEntry outside persistence.ts sits inside requestDelete(...) - except EIGHT named bypasses: softAll on the delete seam, joinPart and undoSplit in reorg/parts.ts, undoChapter in reorg/story/sessionStory.ts, undoNewPlan in reorg/backMenu/planPresetMeet.ts, undoNotes in store/notesImport.ts, unboardScene in store/sceneBoard.ts and the undo File It answers with in store/fileIt.ts (each of the last five is her own Undo of what was just made: anything of hers goes to the Trash, only a thing still as made is purged, and the last three purge nothing)',
  //>seamBad.length === 1 && storyBad.length === 1 && meetBad.length === 1 && notesBad.length === 1 && sceneBad.length === 1 && fileBad.length === 1 && bad.length === 6 && seamGated && partsReal.length === 0 && storyReal.length === 0 && meetReal.length === 0 && notesReal.length === 0 && sceneReal.length === 0 && fileReal.length === 0, JSON.stringify({ bad, seamGated, partsReal, storyReal, meetReal, notesReal, sceneReal, fileReal }));
  // PARKED (EXPORT, Dec 24: a tenth named bypass, the Undo of Open a Scrivener Project). The original, verbatim:
  //>ok('S1 [import successor]: every call of softDeleteEntry outside persistence.ts sits inside requestDelete(...) - except NINE named bypasses: softAll on the delete seam, joinPart and undoSplit in reorg/parts.ts, undoChapter in reorg/story/sessionStory.ts, undoNewPlan in reorg/backMenu/planPresetMeet.ts, undoNotes in store/notesImport.ts, unboardScene in store/sceneBoard.ts, the undo File It answers with in store/fileIt.ts and undoFile in store/importFile/make.ts (each of the last six is her own Undo of what was just made: anything of hers goes to the Trash, only a thing still as made is purged, and the last four purge nothing)',
  //>seamBad.length === 1 && storyBad.length === 1 && meetBad.length === 1 && notesBad.length === 1 && sceneBad.length === 1 && fileBad.length === 1 && importBad.length === 1 && bad.length === 7 && seamGated && partsReal.length === 0 && storyReal.length === 0 && meetReal.length === 0 && notesReal.length === 0 && sceneReal.length === 0 && fileReal.length === 0 && importReal.length === 0, JSON.stringify({ bad, seamGated, partsReal, storyReal, meetReal, notesReal, sceneReal, fileReal, importReal }));
  // PARKED (L130, Fable, Dec 30: an eleventh named bypass, the new phone's New Board). The original, verbatim:
  //>ok('S1 [scrivener successor]: every call of softDeleteEntry outside persistence.ts sits inside requestDelete(...) - except TEN named bypasses: softAll on the delete seam, joinPart and undoSplit in reorg/parts.ts, undoChapter in reorg/story/sessionStory.ts, undoNewPlan in reorg/backMenu/planPresetMeet.ts, undoNotes in store/notesImport.ts, unboardScene in store/sceneBoard.ts, the undo File It answers with in store/fileIt.ts, undoFile in store/importFile/make.ts and undoScriv in store/importFile/scrivMake.ts (each of the last seven is her own Undo of what was just made: anything of hers goes to the Trash, only a thing still as made is purged, and the last four purge nothing)',
  //>seamBad.length === 1 && storyBad.length === 1 && meetBad.length === 1 && notesBad.length === 1 && sceneBad.length === 1 && fileBad.length === 1 && importBad.length === 1 && scrivBad.length === 1 && bad.length === 8 && seamGated && partsReal.length === 0 && storyReal.length === 0 && meetReal.length === 0 && notesReal.length === 0 && sceneReal.length === 0 && fileReal.length === 0 && importReal.length === 0 && scrivReal.length === 0, JSON.stringify({ bad, seamGated, partsReal, storyReal, meetReal, notesReal, sceneReal, fileReal, importReal, scrivReal }));
  const phoneBad = bad.filter((x) => x.startsWith('mobile/PhoneNewBoard.tsx:'));
  const PHONE_RAW = noCR(fs.readFileSync(path.join(SRC, 'mobile/PhoneNewBoard.tsx'), 'utf8'));
  const phoneReal = phoneBoardBypass(PHONE_RAW);
  ok('S1 [phone successor]: every call of softDeleteEntry outside persistence.ts sits inside requestDelete(...) - except ELEVEN named bypasses: softAll on the delete seam, joinPart and undoSplit in reorg/parts.ts, undoChapter in reorg/story/sessionStory.ts, undoNewPlan in reorg/backMenu/planPresetMeet.ts, undoNotes in store/notesImport.ts, unboardScene in store/sceneBoard.ts, the undo File It answers with in store/fileIt.ts, undoFile in store/importFile/make.ts, undoScriv in store/importFile/scrivMake.ts and the New Board of the new phone, emptied before she leaves it, in mobile/PhoneNewBoard.tsx (each of the last seven is her own Undo of what was just made: anything of hers goes to the Trash, only a thing still as made is purged, and the last four purge nothing)',
    seamBad.length === 1 && storyBad.length === 1 && meetBad.length === 1 && notesBad.length === 1 && sceneBad.length === 1 && fileBad.length === 1 && importBad.length === 1 && scrivBad.length === 1 && phoneBad.length === 1 && bad.length === 9 && seamGated && partsReal.length === 0 && storyReal.length === 0 && meetReal.length === 0 && notesReal.length === 0 && sceneReal.length === 0 && fileReal.length === 0 && importReal.length === 0 && scrivReal.length === 0 && phoneReal.length === 0, JSON.stringify({ bad, seamGated, partsReal, storyReal, meetReal, notesReal, sceneReal, fileReal, importReal, scrivReal, phoneReal }));
  const pb = (name, fn) => { const m = fn(PHONE_RAW); const r = m !== PHONE_RAW ? phoneBoardBypass(m) : null; ok('S1 (phone mutant): ' + name + ' turns the guard RED (the mutation landed)', m !== PHONE_RAW && !!r && r.length > 0, JSON.stringify({ landed: m !== PHONE_RAW, problems: r })); };
  pb('a second delete in the file', (t) => t + '\nfunction sneak(id: string) { softDeleteEntry(id); }\n');
  pb('a Board with words on it trashed too', (t) => t.replace('if (made.current && !now.current.trim()) softDeleteEntry(', 'if (made.current) softDeleteEntry('));
  pb('a row that still offers the Board she emptied', (t) => t.replace('onMade(now.current.trim() ? made.current.id : null)', 'onMade(made.current.id)'));
  const im = (name, fn) => { const m = fn(IMPORT_RAW); const r = m !== IMPORT_RAW ? importBypass(m) : null; ok('S1 (import mutant): ' + name + ' turns the guard RED (the mutation landed)', m !== IMPORT_RAW && !!r && r.length > 0, JSON.stringify({ landed: m !== IMPORT_RAW, problems: r })); };
  im('a second delete in the file', (t) => t + '\nfunction sneak(id: string) { softDeleteEntry(id); }\n');
  im('Undo that takes back more than the import made', (t) => t.replace('for (const id of made.entryIds) softDeleteEntry(id);', 'for (const id of getJournalEntries().map((e) => e.id)) softDeleteEntry(id);'));
  im('Undo that trashes a Doc she already had', (t) => t.replace('if (made.newProject && made.projectId) softDeleteProject(made.projectId);', 'softDeleteProject(made.projectId);'));
  im('an Undo that purges', (t) => t.replace('if (made.newProject && made.projectId) softDeleteProject(made.projectId);', 'if (made.newProject) purgeProject(made.projectId);'));
  const sv = (name, fn) => { const m = fn(SCRIV_RAW); const r = m !== SCRIV_RAW ? scrivBypass(m) : null; ok('S1 (scrivener mutant): ' + name + ' turns the guard RED (the mutation landed)', m !== SCRIV_RAW && !!r && r.length > 0, JSON.stringify({ landed: m !== SCRIV_RAW, problems: r })); };
  sv('a second delete in the file', (t) => t + '\nfunction sneak(id: string) { softDeleteEntry(id); }\n');
  sv('Undo that takes back more than the import made', (t) => t.replace('for (const id of made.entryIds) softDeleteEntry(id);', 'for (const id of getJournalEntries().map((e) => e.id)) softDeleteEntry(id);'));
  sv('Undo that trashes a Project she already had', (t) => t.replace('if (made.newDrawer) softDeleteDrawer(made.drawerId);', 'softDeleteDrawer(made.drawerId);'));
  sv('an Undo that purges', (t) => t.replace('for (const id of made.setIds) softDeleteProject(id);', 'for (const id of made.setIds) purgeProject(id);'));
  const fm = (name, fn) => { const m = fn(FILE_RAW); const r = m !== FILE_RAW ? fileBypass(m) : null; ok('S1 (file mutant): ' + name + ' turns the guard RED (the mutation landed)', m !== FILE_RAW && !!r && r.length > 0, JSON.stringify({ landed: m !== FILE_RAW, problems: r })); };
  fm('a second delete in the file', (t) => t + '\nfunction sneak(id: string) { softDeleteEntry(id); }\n');
  fm('Undo that trashes a Board she already had', (t) => t.replace('if (p.made) softDeleteEntry(p.boardId);', 'if (p.boardId) softDeleteEntry(p.boardId);'));
  const bm = (name, fn) => { const m = fn(SCENE_RAW); const r = m !== SCENE_RAW ? sceneBypass(m) : null; ok('S1 (scene mutant): ' + name + ' turns the guard RED (the mutation landed)', m !== SCENE_RAW && !!r && r.length > 0, JSON.stringify({ landed: m !== SCENE_RAW, problems: r })); };
  bm('a second delete in the file', (t) => t + '\nfunction sneak(id: string) { softDeleteEntry(id); }\n');
  bm('Undo that trashes an old Storyboard too', (t) => t.replace('if (done.made) { softDeleteEntry(done.boardId); return true; }', 'if (done.boardId) { softDeleteEntry(done.boardId); return true; }'));
  const nm = (name, fn) => { const m = fn(NOTES_RAW); const r = m !== NOTES_RAW ? notesBypass(m) : null; ok('S1 (notes mutant): ' + name + ' turns the guard RED (the mutation landed)', m !== NOTES_RAW && !!r && r.length > 0, JSON.stringify({ landed: m !== NOTES_RAW, problems: r })); };
  nm('a second delete in the file', (t) => t + '\nfunction sneak(id: string) { softDeleteEntry(id); }\n');
  nm('Undo that takes back more than the import made', (t) => t.replace('for (const id of made.entryIds) softDeleteEntry(id);', 'for (const id of getJournalEntries().map((e) => e.id)) softDeleteEntry(id);'));
  nm('an Undo that purges', (t) => t.replace('softDeleteProject(made.projectId);', 'purgeProject(made.projectId);'));
  const mm = (name, fn) => { const m = fn(MEET_RAW); const r = m !== MEET_RAW ? meetBypass(m) : null; ok('S1 (meets mutant): ' + name + ' turns the guard RED (the mutation landed)', m !== MEET_RAW && !!r && r.length > 0, JSON.stringify({ landed: m !== MEET_RAW, problems: r })); };
  mm('a second delete in the file', (t) => t + '\nfunction sneak(id: string) { softDeleteEntry(id); }\n');
  mm('Undo that no longer asks whether the Plan is as made', (t) => t.replace('const whole = planAsMade(boardId, made);', 'const whole = true;'));
  mm('a purge for every Undo', (t) => t.replace('if (whole) {', 'if (made) {'));
  mm('planAsMade forgetting what is on the Plan now', (t) => t.replace('asStored(boardId) === made', 'made !== null'));
  // SUCCESSOR (FIX, Jan 1: L137 calls a Card a Note). The old line:
  //> mm('planAsMade forgetting a Card she has trashed from the Plan', (t) => t.replace('getTrashedCards()', '[]'));
  mm('planAsMade forgetting a Note she has trashed from the Plan', (t) => t.replace('getTrashedCards()', '[]'));
  const sm = (name, fn) => { const m = fn(STORY_RAW); const r = m !== STORY_RAW ? storyBypass(m) : null; ok('S1 (story mutant): ' + name + ' turns the guard RED (the mutation landed)', m !== STORY_RAW && !!r && r.length > 0, JSON.stringify({ landed: m !== STORY_RAW, problems: r })); };
  sm('Undo that no longer asks whether the Page is as made', (t) => t.replace('const whole = asMade(made);', 'const whole = true;'));
  sm('a purge for every Undo', (t) => t.replace('if (whole) {', 'if (made) {'));
  sm('asMade forgetting what she has trashed from the Page', (t) => t.replace('...getDeletedEntries()', '...[]'));
  // SUCCESSOR (FIX, Jan 1: L137 calls a Card a Note). The old line:
  //> sm('asMade forgetting a Card she has trashed from the Plan', (t) => t.replace('getTrashedCards()', '[]'));
  sm('asMade forgetting a Note she has trashed from the Plan', (t) => t.replace('getTrashedCards()', '[]'));
  const mut = callers2(SRC, { 'components/cascade/PlanPanel.tsx': (t) => t.replace('onClick={() => requestDelete(() => { softDeleteEntry(id); })}', 'onClick={() => { softDeleteEntry(id); }}') });
  ok('S1 (mutant): a delete that skips the gate turns the guard RED (the mutation landed)', mut.length > 0, JSON.stringify(mut));
  // each mutant is a text rewrite of reorg/parts.ts; it must LAND (the text changed) and turn partsBypass red
  const pm = (name, fn) => { const m = fn(PARTS_RAW); const r = m !== PARTS_RAW ? partsBypass(m) : null; ok('S1 (parts mutant): ' + name + ' turns the guard RED (the mutation landed)', m !== PARTS_RAW && !!r && r.length > 0, JSON.stringify({ landed: m !== PARTS_RAW, problems: r })); };
  pm('a THIRD raw softDeleteEntry in parts.ts', (t) => t.replace('  return { ok: true, keepId: aboveE.id', () => '  softDeleteEntry(aboveE.id);\n  return { ok: true, keepId: aboveE.id'));
  // SUPERSEDED (Nov 21, footnotes: the anchor read joinText(above, below) inline; joinPart now saves `joined`, so this mutant no longer landed), kept verbatim:
  //   pm('joinPart deleting the Part BEFORE the words are saved onto the Part above', (t) => t.replace("  saveJournalEntry({ ...aboveE, text: joinText(above, below) });\n  if (between) between();\n  softDeleteEntry(partId);", () => "  softDeleteEntry(partId);\n  saveJournalEntry({ ...aboveE, text: joinText(above, below) });\n  if (between) between();"));
  // SUPERSEDED (Nov 30, SCRIPT batch 3 item 15: joinPart and undoSplit each have one delete for prose and screenplay, so prose's save sits in the branch beside the screenplay's; the order guarded, save BEFORE delete, is unchanged), kept verbatim:
  // pm('joinPart deleting the Part BEFORE the words are saved onto the Part above (successor)', (t) => t.replace("  saveJournalEntry({ ...aboveE, text: joined });\n  if (between) between();\n  softDeleteEntry(partId);", () => "  softDeleteEntry(partId);\n  saveJournalEntry({ ...aboveE, text: joined });\n  if (between) between();"));
  // SUPERSEDED (Dec 23, INK's Marks tip 0: a join and an Undo of a split save the Section's marks with its words; the order guarded, save BEFORE delete, is unchanged), kept verbatim:
  //>pm('joinPart deleting the Part BEFORE the words are saved onto the Part above (successor 2)', (t) => t.replace("  else saveJournalEntry({ ...aboveE, text: joined });\n  if (between) between();\n  softDeleteEntry(partId);", () => "  softDeleteEntry(partId);\n  if (between) between();\n  if (!script) saveJournalEntry({ ...aboveE, text: joined });"));
  // SUPERSEDED (Dec 24, L118, Track Changes: a join and an Undo of a split also save the kept copy beside the words; the order guarded, save BEFORE delete, is unchanged), kept verbatim:
  //>pm('joinPart deleting the Part BEFORE the words are saved onto the Part above (successor 3)', (t) => t.replace("  else saveJournalEntry({ ...aboveE, text: joined, ...marksPatch(aboveE.pageSettings, joinedMarks) });\n  if (between) between();\n  softDeleteEntry(partId);", () => "  softDeleteEntry(partId);\n  if (between) between();\n  if (!script) saveJournalEntry({ ...aboveE, text: joined, ...marksPatch(aboveE.pageSettings, joinedMarks) });"));
  pm('joinPart deleting the Part BEFORE the words are saved onto the Part above (successor 4)', (t) => t.replace("  else saveJournalEntry({ ...aboveE, text: joined, ...marksPatch(aboveE.pageSettings, joinedMarks) });\n  if (!script) keepTrack(aboveE.id, joinTrack(aboveE.pageSettings, above, me.pageSettings, below, (x, y) => joinWithNotes(x, y, joinText)));\n  if (between) between();\n  softDeleteEntry(partId);", () => "  softDeleteEntry(partId);\n  if (between) between();\n  if (!script) saveJournalEntry({ ...aboveE, text: joined, ...marksPatch(aboveE.pageSettings, joinedMarks) });\n  if (!script) keepTrack(aboveE.id, joinTrack(aboveE.pageSettings, above, me.pageSettings, below, (x, y) => joinWithNotes(x, y, joinText)));"));
  // SUPERSEDED (Nov 21, footnotes: undoSplit now joins through joinWithNotes, so the anchor no longer landed), kept verbatim:
  //   pm('undoSplit deleting the tail BEFORE the words go back into the source', (t) => t.replace("  saveJournalEntry({ ...src, text: t.whole ?? joinText(t.head, t.tail) });\n  softDeleteEntry(t.tailId);", () => "  softDeleteEntry(t.tailId);\n  saveJournalEntry({ ...src, text: t.whole ?? joinText(t.head, t.tail) });"));
  // SUPERSEDED (Nov 30, SCRIPT batch 3 item 15: joinPart and undoSplit each have one delete for prose and screenplay, so prose's save sits in the branch beside the screenplay's; the order guarded, save BEFORE delete, is unchanged), kept verbatim:
  // pm('undoSplit deleting the tail BEFORE the words go back into the source (successor)', (t) => t.replace("  saveJournalEntry({ ...src, text: t.whole ?? joinWithNotes(t.head, t.tail, joinText) });\n  softDeleteEntry(t.tailId);", () => "  softDeleteEntry(t.tailId);\n  saveJournalEntry({ ...src, text: t.whole ?? joinWithNotes(t.head, t.tail, joinText) });"));
  // SUPERSEDED (Dec 23, INK's Marks tip 0: a join and an Undo of a split save the Section's marks with its words; the order guarded, save BEFORE delete, is unchanged), kept verbatim:
  //>pm('undoSplit deleting the tail BEFORE the words go back into the source (successor 2)', (t) => t.replace("    saveJournalEntry({ ...src, text: t.whole ?? joinWithNotes(t.head, t.tail, joinText) });\n  }\n  softDeleteEntry(t.tailId);", () => "    softDeleteEntry(t.tailId);\n    saveJournalEntry({ ...src, text: t.whole ?? joinWithNotes(t.head, t.tail, joinText) });\n  }"));
  // SUPERSEDED (Dec 24, L118, Track Changes: a join and an Undo of a split also save the kept copy beside the words; the order guarded, save BEFORE delete, is unchanged), kept verbatim:
  //>pm('undoSplit deleting the tail BEFORE the words go back into the source (successor 3)', (t) => t.replace("    saveJournalEntry({ ...src, text: t.whole ?? joinWithNotes(t.head, t.tail, joinText), ...marksPatch(src.pageSettings, joinSectionMarks(t.head, marksOfSettings(src.pageSettings), marksOfSettings(tail.pageSettings), '')) });\n  }\n  softDeleteEntry(t.tailId);", () => "    softDeleteEntry(t.tailId);\n    saveJournalEntry({ ...src, text: t.whole ?? joinWithNotes(t.head, t.tail, joinText), ...marksPatch(src.pageSettings, joinSectionMarks(t.head, marksOfSettings(src.pageSettings), marksOfSettings(tail.pageSettings), '')) });\n  }"));
  pm('undoSplit deleting the tail BEFORE the words go back into the source (successor 4)', (t) => t.replace("    saveJournalEntry({ ...src, text: t.whole ?? joinWithNotes(t.head, t.tail, joinText), ...marksPatch(src.pageSettings, joinSectionMarks(t.head, marksOfSettings(src.pageSettings), marksOfSettings(tail.pageSettings), '')) });\n    keepTrack(t.sourceId, joinTrack(src.pageSettings, t.head, tail.pageSettings, t.tail, (x, y) => joinWithNotes(x, y, joinText)));\n  }\n  softDeleteEntry(t.tailId);", () => "    softDeleteEntry(t.tailId);\n    saveJournalEntry({ ...src, text: t.whole ?? joinWithNotes(t.head, t.tail, joinText), ...marksPatch(src.pageSettings, joinSectionMarks(t.head, marksOfSettings(src.pageSettings), marksOfSettings(tail.pageSettings), '')) });\n    keepTrack(t.sourceId, joinTrack(src.pageSettings, t.head, tail.pageSettings, t.tail, (x, y) => joinWithNotes(x, y, joinText)));\n  }"));
  pm('joinPart no longer refusing a Part that carries ink, cards, links or a Tutor thread', (t) => t.replace("  if (carriesMore(me)) return { ok: false, reason: 'carries' };\n", () => ''));
  pm('undoSplit deleting the tail although a half changed', (t) => t.replace('if (!src || !tail || src.text !== t.head || tail.text !== t.tail) return false;', () => 'if (!src || !tail) return false;'));
  // a raw call anywhere ELSE is the gate rule's: a Parts-layer sibling file calling softDeleteEntry must be RED even though parts.ts is skipped
  const sib = callers2(SRC, { 'reorg/panels/UnfiledPanel.tsx': (t) => t + '\nfunction sneak(id: string) { softDeleteEntry(id); }\n' });
  ok('S1 (parts mutant): a raw softDeleteEntry in a sibling file in the Parts area (reorg/panels/UnfiledPanel.tsx) turns the gate rule RED - the skip is for reorg/parts.ts alone', sib.some((x) => x.startsWith('reorg/panels/UnfiledPanel.tsx')), JSON.stringify(sib));
  // successor: the callee-following path has its own mutant - deleteThisBoard reached WITHOUT requestDelete must be RED, and the
  // mutation must have LANDED (the text really changed), else a green here would mean nothing
  // PARKED (TRUST, Dec 25; Fable, 2:51 am and 8:45: Delete Board left the right-click, so deleteThisBoard was dead code and is gone), the old lines verbatim:
  //>const gateLine = 'onSelect: () => requestDelete(deleteThisBoard)';
  //>ok('S1 (callee mutant, setup): BoardEditor.tsx still opens its board menu through the gate, once, by name', be.split(gateLine).length === 2, String(be.split(gateLine).length - 1));
  //>const mut2 = callers2(SRC, { 'components/BoardEditor.tsx': (t) => t.replace(gateLine, 'onSelect: () => deleteThisBoard()') });
  //>ok('S1 (callee mutant): deleteThisBoard reached without requestDelete turns the guard RED, whatever the distance (the mutation landed)', mut2.some((x) => x.startsWith('components/BoardEditor.tsx')), JSON.stringify(mut2));
  // SUCCESSOR: the same road, on a delete planted for it in the board's own file: named, reached only through the gate it is GREEN; reached without, RED, whatever the distance.
  const planted = (call) => (t) => t + '\nconst trashPlanted = () => {\n  softDeleteEntry("x");\n};\n' + '// far off\n'.repeat(20) + 'menu({ onSelect: () => ' + call + ' });\n';
  const gated2 = callers2(SRC, { 'components/BoardEditor.tsx': planted('requestDelete(trashPlanted)') });
  ok('S1 (callee mutant, setup): a delete planted in BoardEditor.tsx, reached only through the gate by name, is GREEN, and the board has no delete of its own', !/softDeleteEntry/.test(be) && !gated2.some((x) => x.startsWith('components/BoardEditor.tsx')), JSON.stringify(gated2));
  const mut2 = callers2(SRC, { 'components/BoardEditor.tsx': planted('trashPlanted()') });
  ok('S1 (callee mutant): the planted delete reached without requestDelete turns the guard RED, whatever the distance (the mutation landed)', mut2.some((x) => x.startsWith('components/BoardEditor.tsx')), JSON.stringify(mut2));
  const da = noCR(fs.readFileSync(path.join(SRC, 'components/DrawerActions.tsx'), 'utf8'));
  const pa = noCR(fs.readFileSync(path.join(SRC, 'store/pageActions.ts'), 'utf8'));
  const s3 = { viaGate: /onClick=\{\(\) => requestDelete\(\(\) => actions\.onDelete\(\)\)\}/.test(da), noInPageConfirm: !/data-confirm="delete"|role="alertdialog"/.test(da), oneCall: (da.match(/actions\.onDelete\(\)/g) || []).length === 1, pageActionsPlain: !/requestDelete/.test(pa) && /softDeleteEntry\(entry\.id\);\n\s*flushNow\(\);/.test(pa) };
  ok('S3: a PAGE\'s delete asks through the ONE standard dialog (Fable, Oct 16): the Actions Delete icon calls requestDelete(() => actions.onDelete()), the in-page "Send this page to Trash?" confirm is gone, and what runs after the dialog is unchanged - softDeleteEntry, flush, leave (still soft)', s3.viaGate && s3.noInPageConfirm && s3.oneCall && s3.pageActionsPlain, JSON.stringify(s3));
  const sMut = da.replace('onClick={() => requestDelete(() => actions.onDelete())}', 'onClick={() => actions.onDelete()}');
  ok('S3 (mutant): a Page delete that skips the gate turns the pin RED (the mutation landed)', sMut !== da && !/onClick=\{\(\) => requestDelete\(\(\) => actions\.onDelete\(\)\)\}/.test(sMut), '');
  // SUPERSEDED (Fable, Dec 26: several Cards in her hand are asked for once, with their number, and only where one of them holds words; one alone goes through the gate as it did), verbatim:
  //> ok('S2: the Delete / Backspace key goes through the gate (removeSelectedRef -> requestDelete), a system board never asks, and the dialog + the menu are mounted ONCE in App',
  //> /removeSelectedRef\.current = \(\) => \{ if \(isSystemBoard\) return; requestDelete\(removeSelected\); \};/.test(be) && /<ContextMenuHost \/>/.test(app) && /<DeleteDialog \/>/.test(app) && (app.match(/<DeleteDialog \/>/g) || []).length === 1, '');
  ok('S2: the Delete / Backspace key goes through the gate (removeSelectedRef -> requestDelete), a system board never asks, several are asked for once with their number where one holds words, and the dialog + the menu are mounted ONCE in App',
    // SUCCESSOR (Fable, Jan 1, 2027: the one list of a Note; Nick, Dec 31, 11:49 pm, and Jan 1, 12:04 am; a note that stands on other Boards too says so). The old line, verbatim:
    //> /removeSelectedRef\.current = \(\) => \{\s*if \(isSystemBoard\) return;\s*if \(hand\.hand\.length < 2\) \{ requestDelete\(removeSelected\); return; \}/.test(be) && /if \(boxesRef\.current\.some\(\(b\) => selectedIds\.has\(b\.id\) && !!b\.text\?\.trim\(\)\)\) requestDelete\(removeSelected, \{ title: t\('boardHandTrashAsk'\)/.test(be) && /<ContextMenuHost \/>/.test(app) && /<DeleteDialog \/>/.test(app) && (app.match(/<DeleteDialog \/>/g) || []).length === 1, '');
    /removeSelectedRef\.current = \(\) => \{\s*if \(isSystemBoard\) return;\s*[^\n]*\n?[\s\S]{0,400}?if \(hand\.hand\.length < 2\) \{ const one = [^\n]*?requestDelete\(removeSelected, also\.length \? [^\n]*? : undefined\); return; \}/.test(be) && /if \(boxesRef\.current\.some\(\(b\) => selectedIds\.has\(b\.id\) && !!b\.text\?\.trim\(\)\)\) requestDelete\(removeSelected, \{ title: t\('boardHandTrashAsk'\)/.test(be) && /<ContextMenuHost \/>/.test(app) && /<DeleteDialog \/>/.test(app) && (app.match(/<DeleteDialog \/>/g) || []).length === 1, '');
}

// ---- the box half -----------------------------------------------------------------------------------------------------------------------------------------------------------------------
let boardN = 0;
const fresh = async (app, { theme } = {}) => {
  boardN += 1;
  const id = `bcm-board-${boardN}`;
  await app.emulateDpr(1, 1400, 900);
  await app.goto('/');
  await app.evalJs(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4');${theme ? ` localStorage.setItem('wrizo-theme', '${theme}');` : ''}`);
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk' });
  await waitSoft(app, "!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 14000 });
  const src = `bcm-src-${boardN}`;
  await app.evalJs(`window.wrizoCreateJournalPage(${JSON.stringify({ id: src, text: 'A source page for the ported card', createdAt: new Date().toISOString(), origin: null, source: null })})`);
  const boxes = [
    { id: 'bcm-a', kind: 'text', x: 0.05, y: 0.05, w: 0.2, h: 0.12, z: 1, text: 'Card A' },
    { id: 'bcm-b', kind: 'text', x: 0.5, y: 0.05, w: 0.2, h: 0.12, z: 2, text: 'Card B' },
    { id: 'bcm-g1', kind: 'text', x: 0.05, y: 0.3, w: 0.2, h: 0.12, z: 3, text: 'Grouped one', groupId: 'bcm-grp' },
    { id: 'bcm-g2', kind: 'text', x: 0.3, y: 0.3, w: 0.2, h: 0.12, z: 4, text: 'Grouped two', groupId: 'bcm-grp' },
    { id: 'bcm-p', kind: 'text', x: 0.55, y: 0.3, w: 0.2, h: 0.12, z: 5, text: 'Ported card', sourceEntryId: src },
    { id: 'bcm-ab', kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 6, connA: 'bcm-a', connB: 'bcm-b' },
  ];
  await app.evalJs(`window.wrizoCreateJournalPage(${JSON.stringify({ id, text: 'Menu board', pageType: 'board', boxes, createdAt: new Date().toISOString(), origin: null, source: null })})`);
  await sleep(450);
  await app.evalJs(`location.hash = '#/page/${id}'`);
  const there = await waitSoft(app, "!!document.querySelector('.board-canvas [data-box-id=\"bcm-a\"]')", { label: 'the board', timeout: 9000 });
  await sleep(900);
  return { there, id, src };
};
const R = (app, sel) => app.evalJs(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); if (!e) return null; const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height }; })()`);
const pointIn = async (app, sel, fx = 0.3, fy = 0.3) => { const r = await R(app, sel); return r ? { x: Math.round(r.l + r.w * fx), y: Math.round(r.t + r.h * fy) } : null; };
const mouse = (app, type, x, y, o = {}) => app.cdp('Input.dispatchMouseEvent', { type, x, y, button: 'left', buttons: type === 'mouseReleased' ? 0 : 1, clickCount: 1, pointerType: 'mouse', ...o });
const click = async (app, x, y) => { await app.mouseMove(x, y); await mouse(app, 'mousePressed', x, y); await mouse(app, 'mouseReleased', x, y); };
// a Board goes to the Trash from its own row in Boards (the rail's Boards, the row's ⋯, Trash)
const trashByRow = async (app, id) => {
  // this check runs the old strip elsewhere; the Board's row and its ⋯ are the look she has
  await app.evalJs(`history.replaceState(null, '', '/?reorg=1#/page/${id}'); null`);
  await app.reload();
  await waitSoft(app, "!!document.querySelector('.board-canvas [data-box-id]') && !!document.querySelector('[data-reorg-rail]')", { label: 'the board in the new look', timeout: 12000 }); await sleep(900);
  await app.evalJs("(() => { if (!document.querySelector('[data-onelist]')) document.querySelector('[data-reorg-rail] [data-category=\"plan\"]')?.click(); return null; })()");
  await waitSoft(app, "!!document.querySelector('[data-onelist] [data-row-more]')", { label: 'the list', timeout: 9000 }); await sleep(400);
  const got = await rowMenu(app, id);
  const lines = await menuItems(app);
  const hit = await pick(app, 'Trash'); await sleep(350);
  trashed = { got, lines, hit, list: await app.evalJs("({ list: document.querySelector('[data-onelist]')?.getAttribute('data-onelist') ?? null, rows: [...document.querySelectorAll('[data-onelist] [data-row-more]')].map((e) => e.getAttribute('data-row-more')).slice(0, 12) })") };
  return got;
};
let trashed = null;
const rightClick = async (app, x, y) => {
  await app.mouseMove(x, y);
  await app.cdp('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'right', buttons: 2, clickCount: 1, pointerType: 'mouse' });
  await app.cdp('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'right', buttons: 0, clickCount: 1, pointerType: 'mouse' });
  await sleep(250);
};
const menuItems = (app) => app.evalJs("(() => { const m = document.querySelector('.wz-ctx'); if (!m) return null; return [...m.children].map((c) => (c.classList.contains('wz-ctx-sep') ? '---' : c.textContent.trim())); })()");
const pick = (app, label) => app.evalJs(`(() => { const b = [...document.querySelectorAll('.wz-ctx-item')].find((x) => x.textContent.trim() === ${JSON.stringify(label)}); if (!b) return false; b.click(); return true; })()`);
const dialog = (app) => app.evalJs(`(() => { const d = document.querySelector('.wz-delete-dialog'); if (!d) return null; return { title: d.querySelector('.wz-delete-title')?.textContent || null, buttons: [...d.querySelectorAll('.wz-delete-btn')].map((b) => b.textContent.trim()), dontAsk: d.querySelector('.wz-delete-chk')?.textContent.trim() || null, focused: document.activeElement?.textContent?.trim() || null }; })()`);
const dlgClick = (app, which) => app.evalJs(`(() => { const b = document.querySelector(${JSON.stringify(which === 'go' ? '.wz-delete-go' : '.wz-delete-btn:not(.wz-delete-go)')}); if (!b) return false; b.click(); return true; })()`);
const stored = (app, id) => app.evalJs(`window.wrizoStoredBoxes(${JSON.stringify(id)})`);
const liveIds = (app) => app.evalJs("(window.wrizoBoard() || []).map((b) => b.id)");
const ask = (app, v) => app.evalJs(v === undefined ? 'window.wrizoAskBeforeDelete.get()' : `window.wrizoAskBeforeDelete.set(${v})`);
const canvasRect = (app) => R(app, '.board-canvas');
const select = async (app, id) => { const p = await pointIn(app, `[data-box-id="${id}"]`, 0.3, 0.3); await click(app, p.x, p.y); await sleep(500); };
const footer = (app, id) => app.evalJs(`document.querySelector('[data-box-id="${id}"] .board-card-footer')?.textContent ?? null`);

await withHarness(async (app) => {
  // ============================================================ K1 / K2 / K3 / K4 the card menu
  let f = await fresh(app);
  ok('fixture: the board opened (plain, grouped and ported cards, one link)', f.there, JSON.stringify(f));
  const canvas0 = await canvasRect(app);
  const pa = await pointIn(app, '[data-box-id="bcm-a"]');
  await rightClick(app, pa.x, pa.y);
  const m1 = await menuItems(app); const mr = await R(app, '.wz-ctx');
  ok('K1: a right-click on a plain card opens the small menu AT the pointer with Delete only, and selects the card',
    // PARKED (TRUST, Dec 25; the one right-click, piece G: every menu says each line, Trash at the foot), the old line verbatim:
    //>JSON.stringify(m1) === JSON.stringify(['Trash']) && !!mr && Math.abs(mr.l - pa.x) <= 4 && Math.abs(mr.t - pa.y) <= 4 && (await app.evalJs("document.querySelector('[data-box-id=\"bcm-a\"]').dataset.selected")) === 'true', JSON.stringify({ m1, mr, pa }));
    // PARKED, NOT DELETED (NOMAD, Dec 26; Fable, Dec 25, 11:45 pm: "Connect to a Card", over "Connect to a Page", where the Board holds another Card), the old list verbatim:
    //> JSON.stringify(m1) === JSON.stringify(['Open', '---', 'Write This', 'Connect to a Page', '---', 'Color', 'Copy', '---', 'Trash'])
    // SUCCESSOR (FIX, Jan 1: L137 calls a Card a Note). The old line:
    //> JSON.stringify(m1) === JSON.stringify(['Open', '---', 'Write This', 'Connect to a Card', 'Connect to a Page', '---', 'Color', 'Copy', '---', 'Trash']) && !!mr && Math.abs(mr.l - pa.x) <= 4 && Math.abs(mr.t - pa.y) <= 4 && (await app.evalJs("document.querySelector('[data-box-id=\"bcm-a\"]').dataset.selected")) === 'true', JSON.stringify({ m1, mr, pa }));
    // SUCCESSOR (Fable, Jan 1, 2027: the one list of a Note; Nick, Dec 31, 11:49 pm, and Jan 1, 12:04 am). The old line, verbatim:
    //> JSON.stringify(m1) === JSON.stringify(['Open', '---', 'Write This', 'Connect to a Note', 'Connect to a Page', '---', 'Color', 'Copy', '---', 'Trash']) && !!mr && Math.abs(mr.l - pa.x) <= 4 && Math.abs(mr.t - pa.y) <= 4 && (await app.evalJs("document.querySelector('[data-box-id=\"bcm-a\"]').dataset.selected")) === 'true', JSON.stringify({ m1, mr, pa }));
    JSON.stringify(m1) === JSON.stringify(['Open', 'Expand Into Page', '---', 'Duplicate', 'Duplicate Settings', 'Add to›', '---', 'Color', 'Size›', 'Arrange›', 'Lock', '---', 'Remove from Board', 'Trash']) && !!mr && Math.abs(mr.l - pa.x) <= 4 && Math.abs(mr.t - pa.y) <= 4 && (await app.evalJs("document.querySelector('[data-box-id=\"bcm-a\"]').dataset.selected")) === 'true', JSON.stringify({ m1, mr, pa }));
  const canvas1 = await canvasRect(app);
  ok('K4: the menu is an overlay - the canvas rect is identical with it open (page primacy)', JSON.stringify(canvas0) === JSON.stringify(canvas1), JSON.stringify({ canvas0, canvas1 }));
  await app.key('Escape'); await sleep(200);
  ok('K4: Esc closes it', (await menuItems(app)) === null, '');
  await rightClick(app, pa.x, pa.y);
  await click(app, 8, 8); await sleep(200);
  ok('K4: a press outside closes it', (await menuItems(app)) === null, '');
  // K2: the corner square of the selected card is connection mode, not the menu
  await select(app, 'bcm-a');
  const h = await R(app, '[data-box-id="bcm-a"] .board-handle');
  if (!h) ok('K2: the selected card shows its corner square', false, 'absent');
  else {
    const hx = Math.round(h.l + h.w / 2), hy = Math.round(h.t + h.h / 2);
    await app.mouseMove(hx, hy);
    await app.cdp('Input.dispatchMouseEvent', { type: 'mousePressed', x: hx, y: hy, button: 'right', buttons: 2, clickCount: 1, pointerType: 'mouse' });
    await sleep(150);
    const armed = await app.evalJs("document.querySelector('.board-canvas').dataset.threadArmed");
    await app.cdp('Input.dispatchMouseEvent', { type: 'mouseReleased', x: hx, y: hy, button: 'right', buttons: 0, clickCount: 1, pointerType: 'mouse' });
    await sleep(250);
    ok('K2: a right-click on the corner square is CONNECTION MODE (armed) and opens NO menu - connector-a is untouched', armed === 'true' && (await menuItems(app)) === null, JSON.stringify({ armed }));
    await app.key('Escape'); await sleep(300);
  }
  // K3: grouped / ported
  const pg = await pointIn(app, '[data-box-id="bcm-g1"]');
  await rightClick(app, pg.x, pg.y);
  const mg = await menuItems(app);
  // SUPERSEDED (the menu mend, Dec 25: a Card goes to the Trash by that word, and only the Trash says Delete for Good), verbatim:
  //> ok('K3: a GROUPED card\'s menu leads with Ungroup, then a separator, then Delete', JSON.stringify(mg) === JSON.stringify(['Ungroup', '---', 'Delete']), JSON.stringify(mg));
  // PARKED (TRUST, Dec 25; the one right-click, piece G: every menu says each line, Trash at the foot), the old line verbatim:
  //>ok('K3: a GROUPED card\'s menu leads with Ungroup, then a separator, then Trash', JSON.stringify(mg) === JSON.stringify(['Ungroup', '---', 'Trash']), JSON.stringify(mg));
  // SUCCESSOR (Fable, Jan 1, 2027: the one list of a Note; Nick, Dec 31, 11:49 pm, and Jan 1, 12:04 am). The old line, verbatim:
  //> ok('K3 [one right-click]: a GROUPED card\'s menu has Ungroup, and Trash at the foot', mg.includes('Ungroup') && mg.at(-1) === 'Trash' && mg.at(-2) === '---', JSON.stringify(mg));
  ok('K3 [one right-click]: a GROUPED card\'s menu has Ungroup, and Trash at the foot', mg.includes('Ungroup') && mg.at(-1) === 'Trash' && mg.at(-2) === 'Remove from Board' && mg.at(-3) === '---', JSON.stringify(mg));
  await pick(app, 'Ungroup'); await sleep(300);
  const grouped = (await app.evalJs('window.wrizoBoard()')).filter((b) => b.groupId).length;
  ok('K3: Ungroup does its act - no card is grouped any more', grouped === 0, String(grouped));
  const pp = await pointIn(app, '[data-box-id="bcm-p"]');
  await rightClick(app, pp.x, pp.y);
  const mp = await menuItems(app);
  // SUPERSEDED (the menu mend, Dec 25: a Card goes to the Trash by that word, and only the Trash says Delete for Good), verbatim:
  //> ok('K3: a PORTED text card\'s menu leads with Edit copy, a separator, then Delete', JSON.stringify(mp) === JSON.stringify(['Edit copy', '---', 'Delete']), JSON.stringify(mp));
  // PARKED (TRUST, Dec 25; the one right-click, piece G: every menu says each line, Trash at the foot), the old line verbatim:
  //>ok('K3: a PORTED text card\'s menu leads with Edit copy, a separator, then Trash', JSON.stringify(mp) === JSON.stringify(['Edit copy', '---', 'Trash']), JSON.stringify(mp));
  // SUCCESSOR (Fable, Jan 1, 2027: the one list of a Note; Nick, Dec 31, 11:49 pm, and Jan 1, 12:04 am). The old line, verbatim:
  //> ok('K3 [one right-click]: a PORTED text card\'s menu has Edit copy, and Trash at the foot', mp.includes('Edit copy') && mp.at(-1) === 'Trash' && mp.at(-2) === '---', JSON.stringify(mp));
  ok('K3 [one right-click]: a PORTED text card\'s menu has Edit copy, and Trash at the foot', mp.includes('Edit copy') && mp.at(-1) === 'Trash' && mp.at(-2) === 'Remove from Board' && mp.at(-3) === '---', JSON.stringify(mp));
  await app.key('Escape'); await sleep(200);

  // ============================================================ K5 / K6 / K7 the dialog, the tombstone, Ctrl+Z
  f = await fresh(app);
  const a0 = await pointIn(app, '[data-box-id="bcm-a"]');
  const cv0 = await canvasRect(app);
  await rightClick(app, a0.x, a0.y); await pick(app, 'Trash'); await sleep(350);
  const d1 = await dialog(app); const cv1 = await canvasRect(app);
  // OLD (parked; Fable, Dec 22: a press that sends to the Trash says Trash): ok('K5: Delete opens "Send to Trash?" with Cancel / Delete and a "Don\'t ask me again" checkbox, focus on Cancel, and the card is still there', !!d1 && d1.title === 'Send to Trash?' && JSON.stringify(d1.buttons) === JSON.stringify(['Cancel', 'Delete']) && d1.dontAsk === "Don't ask me again" && d1.focused === 'Cancel' && (await liveIds(app)).includes('bcm-a'), JSON.stringify(d1));
  // SUPERSEDED (TUTOR-B; Fable, Dec 27, 5:14 am, the small windows: a Trash ask begins on Trash). As it stood:
  //> ok('K5: Delete opens "Send to Trash?" with Cancel / Trash and a "Don’t ask me again" checkbox, focus on Cancel, and the card is still there', !!d1 && d1.title === 'Send to Trash?' && JSON.stringify(d1.buttons) === JSON.stringify(['Cancel', 'Trash']) && d1.dontAsk === "Don’t ask me again" && d1.focused === 'Cancel' && (await liveIds(app)).includes('bcm-a'), JSON.stringify(d1));
  ok('K5: Delete opens "Send to Trash?" with Cancel / Trash and a "Don’t ask me again" checkbox, focus on Trash, and the card is still there', !!d1 && d1.title === 'Send to Trash?' && JSON.stringify(d1.buttons) === JSON.stringify(['Cancel', 'Trash']) && d1.dontAsk === "Don’t ask me again" && d1.focused === 'Trash' && (await liveIds(app)).includes('bcm-a'), JSON.stringify(d1));
  // SUPERSEDED (PRESETS-B, Dec 26: Nick, the app's quotes and apostrophes are curly). As it stood:
  //> ok('K5: Delete opens "Send to Trash?" with Cancel / Trash and a "Don\'t ask me again" checkbox, focus on Cancel, and the card is still there', !!d1 && d1.title === 'Send to Trash?' && JSON.stringify(d1.buttons) === JSON.stringify(['Cancel', 'Trash']) && d1.dontAsk === "Don't ask me again" && d1.focused === 'Cancel' && (await liveIds(app)).includes('bcm-a'), JSON.stringify(d1));
  ok('K5: the dialog moves nothing behind it (the canvas rect is identical)', JSON.stringify(cv0) === JSON.stringify(cv1), '');
  await dlgClick(app, 'cancel'); await sleep(250);
  ok('K5: Cancel closes it and keeps the card', (await dialog(app)) === null && (await liveIds(app)).includes('bcm-a'), '');
  await rightClick(app, a0.x, a0.y); await pick(app, 'Trash'); await sleep(300); await app.key('Escape'); await sleep(250);
  ok('K5: Esc cancels it too', (await dialog(app)) === null && (await liveIds(app)).includes('bcm-a'), '');
  await rightClick(app, a0.x, a0.y); await pick(app, 'Trash'); await sleep(300);
  await click(app, 6, 6); await sleep(250);
  ok('K5: a press on the scrim cancels it', (await dialog(app)) === null && (await liveIds(app)).includes('bcm-a'), '');
  // K6
  await rightClick(app, a0.x, a0.y); await pick(app, 'Trash'); await sleep(300);
  await dlgClick(app, 'go'); await sleep(500);
  const sA = (await stored(app, f.id)).find((b) => b.id === 'bcm-a');
  const toast = await app.evalJs("document.querySelector('.action-toast')?.textContent ?? null");
  ok('K6: the dialog\'s Delete REMOVES the card from the board - and STORES it as a tombstone (deletedAt + updatedAt), not a removal', !(await liveIds(app)).includes('bcm-a') && !!sA && !!sA.deletedAt && sA.updatedAt === sA.deletedAt, JSON.stringify(sA));
  ok('K6: a toast names Ctrl+Z', !!toast && /Ctrl\+Z/.test(toast), String(toast));
  ok('K6: the card\'s connection goes with it - Card B no longer shows "grafted to: Card A" - and the connection box is still stored (it returns with the card)', (await footer(app, 'bcm-b')) === null && (await stored(app, f.id)).some((b) => b.id === 'bcm-ab' && !b.deletedAt), String(await footer(app, 'bcm-b')));
  // K7
  await app.cdp('Input.dispatchKeyEvent', { type: 'rawKeyDown', modifiers: 2, key: 'z', code: 'KeyZ', windowsVirtualKeyCode: 90, nativeVirtualKeyCode: 90 });
  await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', modifiers: 2, key: 'z', code: 'KeyZ', windowsVirtualKeyCode: 90, nativeVirtualKeyCode: 90 });
  await sleep(500);
  const sA2 = (await stored(app, f.id)).find((b) => b.id === 'bcm-a');
  ok('K7: Ctrl+Z brings the card BACK - on the board and live in storage (no deletedAt, stamped newer) - and its link and footer return with it', (await liveIds(app)).includes('bcm-a') && !!sA2 && !sA2.deletedAt && !!sA2.updatedAt && !!(await footer(app, 'bcm-b')), JSON.stringify({ sA2, footerB: await footer(app, 'bcm-b') }));

  // ============================================================ K8 / K9 the key; "Don't ask me again"; the Settings switch
  await select(app, 'bcm-b');
  await app.key('Delete'); await sleep(350);
  const dk = await dialog(app);
  ok('K8: the Delete key ASKS ("Send to Trash?") - it does not delete at once', !!dk && dk.title === 'Send to Trash?' && (await liveIds(app)).includes('bcm-b'), JSON.stringify(dk));
  await dlgClick(app, 'cancel'); await sleep(250);
  await app.key('Backspace'); await sleep(350);
  ok('K8: so does Backspace', !!(await dialog(app)) && (await liveIds(app)).includes('bcm-b'), '');
  // K9: tick + Cancel saves nothing
  await app.evalJs("document.querySelector('.wz-delete-chk input').click()");
  await dlgClick(app, 'cancel'); await sleep(250);
  ok('K9: "Don’t ask me again" ticked and then CANCELLED saves nothing - asking stays on', (await ask(app)) === true, String(await ask(app)));
  // SUPERSEDED (PRESETS-B, Dec 26: Nick, the app's quotes and apostrophes are curly). As it stood:
  //> ok('K9: "Don\'t ask me again" ticked and then CANCELLED saves nothing - asking stays on', (await ask(app)) === true, String(await ask(app)));
  // tick + Delete turns asking off
  await app.key('Delete'); await sleep(350);
  await app.evalJs("document.querySelector('.wz-delete-chk input').click()");
  await dlgClick(app, 'go'); await sleep(450);
  ok('K9: ticked and CONFIRMED, asking turns OFF for good (per device) and the card is deleted', (await ask(app)) === false && !(await liveIds(app)).includes('bcm-b'), String(await ask(app)));
  await select(app, 'bcm-p');
  await app.key('Delete'); await sleep(400);
  ok('K8: with asking OFF the Delete key is immediate - no dialog, the card is gone', (await dialog(app)) === null && !(await liveIds(app)).includes('bcm-p'), '');
  // the Settings switch turns it back on
  const opened = await app.evalJs("(() => { const b = document.querySelector('.wz-strip-item[data-category=settings]'); if (!b) return false; b.click(); return true; })()");
  await sleep(450);
  // PARKED 2026-12-18 (TRUST, the bars: Settings gained "Fade the menus while I type" above it, so the FIRST switch is no longer this one). The lines as they stood, verbatim; successors read the switch by its label:
  //> const sw0 = await app.evalJs("document.querySelector('.wz-cascade-switch')?.getAttribute('aria-checked') ?? null");
  //> await app.evalJs("document.querySelector('.wz-cascade-switch')?.click()"); await sleep(250);
  //> const sw1 = await app.evalJs("document.querySelector('.wz-cascade-switch')?.getAttribute('aria-checked') ?? null");
  const ASK_SW = "[...document.querySelectorAll('.wz-cascade-switch')].find((b) => /Ask Before Deleting/.test(b.textContent || ''))";
  const sw0 = await app.evalJs(`${ASK_SW}?.getAttribute('aria-checked') ?? null`);
  await app.evalJs(`${ASK_SW}?.click()`); await sleep(250);
  const sw1 = await app.evalJs(`${ASK_SW}?.getAttribute('aria-checked') ?? null`);
  ok('K9: Settings carries "Ask Before Deleting" as a switch - OFF now - and pressing it turns asking back ON', opened && sw0 === 'false' && sw1 === 'true' && (await ask(app)) === true, JSON.stringify({ opened, sw0, sw1 }));
  // PARKED 2026-12-18 (TRUST, the bars): the line as it stood, verbatim; the successor finds the same row by the words it is looking for, so it reads that row's own label
  //> const label = await app.evalJs("document.querySelector('.wz-cascade-switch')?.textContent.trim() ?? null");
  const label = await app.evalJs(`${ASK_SW}?.textContent.trim() ?? null`);
  ok('K9: its label reads "Ask Before Deleting"', label === 'Ask Before Deleting', String(label));

  // ============================================================ K10 / K11 the empty-board menu
  f = await fresh(app);
  const ep = await app.evalJs(`(() => { const c = document.querySelector('.board-canvas'); const r = c.getBoundingClientRect();
    for (let y = r.top + 280; y < Math.min(r.bottom, innerHeight - 120); y += 25) for (let x = r.left + 40; x < r.right - 60; x += 25) if (document.elementFromPoint(x, y) === c) return { x: Math.round(x), y: Math.round(y) };
    return null; })()`);
  if (!ep) ok('K10 fixture: an empty point on the board exists', false, 'none');
  else {
    await rightClick(app, ep.x, ep.y);
    const me = await menuItems(app);
    // PARKED (PRESETS-B, Dec 22, Arbor's dress: Plans is on in Arbor, so its empty-Board menu holds Save as Preset as Machina's does). The former line, verbatim:
    //>ok('K10: a right-click on empty board offers New Card and Delete board', JSON.stringify(me) === JSON.stringify(['New Card', 'Delete board']), JSON.stringify(me));
    // SUPERSEDED (the menu mend, Dec 25: a Card goes to the Trash by that word, and only the Trash says Delete for Good), verbatim:
    //> ok('K10 [plans-arbor successor]: a right-click on empty board offers New Card, Save as Preset and Delete board', JSON.stringify(me) === JSON.stringify(['New Card', 'Save as Preset', 'Delete board']), JSON.stringify(me));
    // PARKED (TRUST, Dec 25; Fable, 2:51 am: Delete Board left the right-click; a Board goes to the Trash from its own row in Boards), the old line verbatim:
    //>ok('K10 [plans-arbor successor]: a right-click on empty board offers New Card, Save as Preset, then a line and Delete board', JSON.stringify(me) === JSON.stringify(['New Card', 'Save as Preset', '---', 'Delete board']), JSON.stringify(me));
    // SUCCESSOR (FIX; Fable, Dec 30: New Note is in a Board's right-click menu), the old line verbatim:
    //> ok('K10 [one right-click]: a right-click on empty board offers Paste, New Card, Picture, A Page, From a Preset, a line, Save as Preset, and no delete', JSON.stringify(me) === JSON.stringify(['Paste', 'New Card', 'Picture', 'A Page', 'From a Preset', '---', 'Save as Preset']), JSON.stringify(me));
    // SUCCESSOR (FIX, Jan 1: L137 calls a Card a Note). The old line:
    //> ok('K10 [one right-click]: a right-click on empty board offers Paste, New Card, Picture, A Page, From a Preset, a line, Save as Preset, and no delete', JSON.stringify(me) === JSON.stringify(['Paste', 'New Card', 'New Note', 'Picture', 'A Page', 'From a Preset', '---', 'Save as Preset']), JSON.stringify(me));
    // SUCCESSOR (Fable, Jan 1, 2027: no "a" in the app's menus; Nick, 12:05 am). The old line, verbatim:
    //> ok('K10 [one right-click]: a right-click on empty board offers Paste, New Note, Picture, A Page, From a Preset, a line, Save as Preset, and no delete', JSON.stringify(me) === JSON.stringify(['Paste', 'New Note', 'Picture', 'A Page', 'From a Preset', '---', 'Save as Preset']), JSON.stringify(me));
    ok('K10 [one right-click]: a right-click on empty board offers Paste, New Note, Picture, A Page, From a Preset, a line, Save as Preset, and no delete', JSON.stringify(me) === JSON.stringify(['Paste', 'New Note', 'Picture', 'Page', 'From Preset', '---', 'Save as Preset']), JSON.stringify(me));
    const before = (await liveIds(app)).length;
    // SUCCESSOR (FIX, Jan 1: L137 calls a Card a Note). The old line:
    //> await pick(app, 'New Card'); await sleep(450);
    await pick(app, 'New Note'); await sleep(450);
    const nc = (await app.evalJs('window.wrizoBoard()')).find((b) => b.kind === 'text' && !b.text && b.id !== undefined);
    const ncr = nc ? await R(app, `[data-box-id="${nc.id}"]`) : null;
    // SUCCESSOR (FIX, Jan 1: L137 calls a Card a Note). The old line:
    //> ok('K10: New Card makes a card AT the pointer and opens its pop-up', (await liveIds(app)).length === before + 1 && !!ncr && Math.abs(ncr.l - ep.x) <= 6 && Math.abs(ncr.t - ep.y) <= 6 && !!(await app.evalJs("!!document.querySelector('.board-popup')")), JSON.stringify({ ncr, ep }));
    ok('K10: New Note makes a card AT the pointer and opens its pop-up', (await liveIds(app)).length === before + 1 && !!ncr && Math.abs(ncr.l - ep.x) <= 6 && Math.abs(ncr.t - ep.y) <= 6 && !!(await app.evalJs("!!document.querySelector('.board-popup')")), JSON.stringify({ ncr, ep }));
    await app.key('Escape'); await sleep(500);
    ok('K10: closed while still empty, that card is discarded', (await liveIds(app)).length === before, String((await liveIds(app)).length));
    // K11
    // PARKED (TRUST, Dec 25; Fable, 2:51 am: Delete Board left the right-click; a Board goes to the Trash from its own row in Boards), the old line verbatim:
    //>await rightClick(app, ep.x, ep.y); await pick(app, 'Delete board'); await sleep(350);
    await trashByRow(app, f.id);
    const db = await dialog(app);
    // PARKED (TRUST, Dec 25; Fable, 2:51 am: Delete Board left the right-click; a Board goes to the Trash from its own row in Boards), the old line verbatim:
    //>ok('K11: Delete board asks "Send to Trash?" first', !!db && db.title === 'Send to Trash?', JSON.stringify(db));
    ok('K11 [its row]: Trash on the Board\'s row asks "Send to Trash?" first', !!db && db.title === 'Send to Trash?', JSON.stringify({ db, trashed }));
    await dlgClick(app, 'go'); await sleep(700);
    const row = await app.evalJs(`(JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((e) => e.id === ${JSON.stringify(f.id)}) || {})`);
    // PARKED (TRUST, Dec 25; Fable, 6:12 pm: a Board thrown away from inside it leaves her in her room, with the line), the old line verbatim:
    //>ok('K11: after Delete the board is soft-deleted (deletedAt stamped, its cards untouched) and the writer has LEFT it', !!row.deletedAt && (row.boxes || []).length === 6 && !(await app.evalJs("!!document.querySelector('.board-canvas')")), JSON.stringify({ deletedAt: row.deletedAt, n: (row.boxes || []).length }));
    const left = await app.evalJs(`({ at: location.hash, line: !!document.querySelector('[data-page-trashed]') })`);
    ok('K11 [successor]: after Delete the board is soft-deleted (its cards untouched), she is no longer on it, and a line says it is in the Trash', !!row.deletedAt && (row.boxes || []).length === 6 && !left.at.includes(f.id) && left.line, JSON.stringify({ deletedAt: row.deletedAt, n: (row.boxes || []).length, left }));
  }

  // ============================================================ K16 a board delete through the gate is SOFT - it is in the Trash, and Restore brings it back (Fable, Oct 15, ledger 64)
  {
    const g = await fresh(app);
    const p16 = await app.evalJs(`(() => { const c = document.querySelector('.board-canvas'); const r = c.getBoundingClientRect();
      for (let y = r.top + 280; y < Math.min(r.bottom, innerHeight - 120); y += 25) for (let x = r.left + 40; x < r.right - 60; x += 25) if (document.elementFromPoint(x, y) === c) return { x: Math.round(x), y: Math.round(y) };
      return null; })()`);
    if (!p16) ok('K16 fixture: an empty point on the board', false, 'none');
    else {
      // PARKED (TRUST, Dec 25; Fable, 2:51 am: Delete Board left the right-click; a Board goes to the Trash from its own row in Boards), the old line verbatim:
      //>await rightClick(app, p16.x, p16.y); await pick(app, 'Delete board'); await sleep(350);
      await trashByRow(app, g.id);
      await dlgClick(app, 'go'); await sleep(700);
      await app.evalJs('window.wrizoFlushNow()');
      await app.goto('/trash');
      await waitSoft(app, "!!document.querySelector('.board-canvas')", { label: 'the Trash board', timeout: 9000 }); await sleep(700);
      const listed = await app.evalJs(`(() => { const b = (window.wrizoBoard() || []).find((x) => x.kind === 'page-pin' && x.entryId === ${JSON.stringify(g.id)}); return b ? b.id : null; })()`);
      ok('K16: the deleted board (soft-deleted through the gate) is LISTED on the Trash board - a card for it', !!listed, String(listed));
      if (listed) {
        const pt16 = await pointIn(app, `[data-box-id="${listed}"]`);
        await rightClick(app, pt16.x, pt16.y);
        const m16 = await menuItems(app);
        await pick(app, 'Restore'); await sleep(700);
        await app.evalJs('window.wrizoFlushNow()');
        const row16 = await app.evalJs(`(JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((e) => e.id === ${JSON.stringify(g.id)}) || {})`);
        // ARCHIVED PARK (#13 step 14): archive/board-context-menu.mjs.parked.md record 2
        bcmK16Menu = m16;
        ok('K16 [delete-for-good successor]: its menu offers Restore, a separator, then Delete (for good - it always asks; delete-for-good.mjs H4 walks it), and Restore clears deletedAt - the board is back, with every card it had',
          JSON.stringify(m16) === JSON.stringify(['Restore', '---', 'Delete for Good']) && !row16.deletedAt && (row16.boxes || []).length === 6, JSON.stringify({ m16, deletedAt: row16.deletedAt, n: (row16.boxes || []).length }));
      }
    }
  }

  // ============================================================ K12 Drawers
  f = await fresh(app);
  await app.evalJs("document.querySelector('.wz-strip-item[data-category=drawers]')?.click()");
  await sleep(500);
  // ARCHIVED PARK (#13 step 14): archive/board-context-menu.mjs.parked.md record 3
  const k12 = await app.evalJs(`({ tiles: document.querySelectorAll('.wz-drawers-tile').length, switcher: !!document.querySelector('.wz-switcher'), items: [...document.querySelectorAll('.wz-switcher-item')].map((b) => b.textContent.trim()) })`);
  ok('K12 [big-projects-1a successor]: the Drawers tab is the place switcher - there is no board TILE to right-click (board entries return with the Boards pop-out, step 2); the board\'s own right-click "Delete board" on its canvas is held by K1-K11 above', k12.tiles === 0 && k12.switcher === true && !k12.items.includes('Shelf'), JSON.stringify(k12));

  // ============================================================ K13 the Trash
  f = await fresh(app);
  await ask(app, false);
  await select(app, 'bcm-a');
  await app.key('Delete'); await sleep(500);
  await app.evalJs('window.wrizoFlushNow()');
  await app.goto('/trash');
  await waitSoft(app, "!!document.querySelector('.board-canvas')", { label: 'the Trash board', timeout: 9000 });
  await sleep(700);
  const tcard = await app.evalJs(`(() => { const b = (window.wrizoBoard() || []).find((x) => x.trashedFrom); if (!b) return null; const el = document.querySelector('[data-box-id="' + b.id + '"]'); return { id: b.id, from: b.trashedFrom, text: el ? el.textContent : null }; })()`);
  // SUCCESSOR (FIX, Jan 1: L137 calls a Card a Note). The old line:
  //> ok('K13: the Trash board lists the deleted CARD - badge "Card", its words, and where it came from', !!tcard && tcard.from.boxId === 'bcm-a' && /Card/.test(tcard.text || '') && /Card A/.test(tcard.text || ''), JSON.stringify(tcard));
  ok('K13: the Trash board lists the deleted CARD - badge "Note", its words, and where it came from', !!tcard && tcard.from.boxId === 'bcm-a' && /Note/.test(tcard.text || '') && /Card A/.test(tcard.text || ''), JSON.stringify(tcard));
  if (tcard) {
    const pt = await pointIn(app, `[data-box-id="${tcard.id}"]`);
    await rightClick(app, pt.x, pt.y);
    const mtr = await menuItems(app);
    // SUPERSEDED (the menu mend, Dec 25: a Card goes to the Trash by that word, and only the Trash says Delete for Good), verbatim:
    //> ok('K13: its menu is Restore, a separator, Delete', JSON.stringify(mtr) === JSON.stringify(['Restore', '---', 'Delete']), JSON.stringify(mtr));
    ok('K13: its menu is Restore, a separator, Delete for Good', JSON.stringify(mtr) === JSON.stringify(['Restore', '---', 'Delete for Good']), JSON.stringify(mtr));
    await pick(app, 'Restore'); await sleep(600);
    const back = (await stored(app, f.id)).find((b) => b.id === 'bcm-a');
    ok('K13: Restore brings the card back to its board (storage: live, stamped) and it leaves the Trash', !!back && !back.deletedAt && !!back.updatedAt && !(await app.evalJs("(window.wrizoBoard() || []).some((x) => x.trashedFrom)")), JSON.stringify(back));
    await app.evalJs(`location.hash = '#/page/${f.id}'`);
    await waitSoft(app, "!!document.querySelector('.board-canvas [data-box-id=\"bcm-a\"]')", { label: 'the card is back on its board', timeout: 6000 });
    ok('K13: and it is on the board again (drawn, with its link)', !!(await R(app, '[data-box-id="bcm-a"]')), '');
    // permanent
    await select(app, 'bcm-a');
    await app.key('Delete'); await sleep(500);
    await app.evalJs('window.wrizoFlushNow()');
    await app.goto('/trash');
    await waitSoft(app, "!!document.querySelector('.board-canvas')", { label: 'the Trash board again', timeout: 9000 });
    await sleep(700);
    const t2 = await app.evalJs(`(() => { const b = (window.wrizoBoard() || []).find((x) => x.trashedFrom); return b ? b.id : null; })()`);
    if (!t2) ok('K13 fixture: the card is in the Trash again', false, 'absent');
    else {
      const pt2 = await pointIn(app, `[data-box-id="${t2}"]`);
      await rightClick(app, pt2.x, pt2.y);
      await pick(app, 'Delete for Good'); await sleep(350);
      const dp = await dialog(app);
      // SUPERSEDED (Fable, Dec 26: an ask that always asks offers no "Don't ask me again"; ticked there it turned off every other ask and this one came back), verbatim:
      //> ok('K13: a PERMANENT delete asks even with asking turned OFF (it is the one that cannot be undone) - and asks "Delete for good?"', !!dp && dp.title === 'Delete for good?' && (await ask(app)) === false, JSON.stringify(dp));
      ok('K13: a PERMANENT delete asks even with asking turned OFF (it is the one that cannot be undone) - and asks "Delete for good?", with no "Don’t ask me again" on it', !!dp && dp.title === 'Delete for good?' && dp.dontAsk === null && (await ask(app)) === false, JSON.stringify(dp));
      // SUPERSEDED (PRESETS-B, Dec 26: Nick, the app's quotes and apostrophes are curly). As it stood:
      //> ok('K13: a PERMANENT delete asks even with asking turned OFF (it is the one that cannot be undone) - and asks "Delete for good?", with no "Don\'t ask me again" on it', !!dp && dp.title === 'Delete for good?' && dp.dontAsk === null && (await ask(app)) === false, JSON.stringify(dp));
      await dlgClick(app, 'go'); await sleep(600);
      const mark = (await stored(app, f.id)).find((b) => b.id === 'bcm-a');
      ok('K13: it leaves an id-only marker (purgedAt, no words) and is gone from the Trash', !!mark && !!mark.purgedAt && !mark.text && !(await app.evalJs("(window.wrizoBoard() || []).some((x) => x.trashedFrom)")), JSON.stringify(mark));
    }
  }

  // ============================================================ K14 system boards
  await fresh(app);
  await app.evalJs("window.wrizoCreateJournalPage(" + JSON.stringify({ id: 'bcm-journal-page', text: 'A journal page', createdAt: new Date().toISOString(), origin: 'journal', source: 'page' }) + ")");
  await sleep(450);
  // DRIVER re-point 2026-12-17 (TRUST, Notes slice 1: Notes replaced the Journal): a Page born in the Journal has its derived card on the Shelf's Board. The line as it stood, verbatim:
  //   await app.evalJs("location.hash = '#/journal'");
  await app.evalJs("location.hash = '#/shelf-board'");
  await waitSoft(app, "!!document.querySelector('.board-canvas .board-box')", { label: 'the system Board with a card', timeout: 9000 });
  await sleep(700);
  const jc = await app.evalJs("(() => { const e = document.querySelector('.board-canvas .board-box'); return e ? e.dataset.boxId : null; })()");
  if (!jc) ok('K14 fixture: the Journal board has a card', false, 'none');
  else {
    const jp = await pointIn(app, `[data-box-id="${jc}"]`);
    await rightClick(app, jp.x, jp.y);
    const mj = await menuItems(app);
    // SUPERSEDED (the menu mend, Dec 25: a Card goes to the Trash by that word, and only the Trash says Delete for Good), verbatim:
    //> ok('K14: a derived card on the Journal board has NO Delete (its menu is absent)', mj === null || !mj.includes('Delete'), JSON.stringify(mj));
    // SUPERSEDED (Fable, Dec 26: a Page's Card on the Shelf opens the Page's own list, the one its row in the rail opens; Nick, Dec 1: one list wherever a thing stands), verbatim:
    //> ok('K14: a derived card on the Journal board has no Trash and no Delete for Good (its menu is absent)', mj === null || !mj.includes('Delete for Good') && !mj.includes('Trash'), JSON.stringify(mj));
    // The Card there is the app's, so nothing of the CARD's stands in it (no Color, no Lock, no Duplicate); the Page's own acts do, its Trash among them, which asks first. Only the Trash says Delete for Good.
    // SUCCESSOR (FIX, Jan 1: L137 calls a Card a Note). The old line:
    //> ok('K14 [successor]: a loose Page\'s Card on the Shelf opens the Page\'s own list and nothing of a Card\'s: Open first, Trash last, no Delete for Good, no Color, Lock or Duplicate', !!mj && mj[0] === 'Open' && mj[mj.length - 1] === 'Trash' && !['Delete for Good', 'Duplicate', 'Lock', 'Color', 'Copy', 'Cut'].some((x) => mj.includes(x)), JSON.stringify(mj));
    ok('K14 [successor]: a loose Page\'s Card on the Shelf opens the Page\'s own list and nothing of a Note\'s: Open first, Trash last, no Delete for Good, no Color, Lock or Duplicate', !!mj && mj[0] === 'Open' && mj[mj.length - 1] === 'Trash' && !['Delete for Good', 'Duplicate', 'Lock', 'Color', 'Copy', 'Cut'].some((x) => mj.includes(x)), JSON.stringify(mj));
    await app.evalJs("[...document.querySelectorAll('.wz-ctx [role=menuitem], .wz-ctx button')].find((e) => e.textContent.trim() === 'Trash')?.click()"); await sleep(350);
    ok('K14 [successor]: and its Trash asks before anything goes', (await dialog(app)) !== null && await app.evalJs("!JSON.parse(localStorage.getItem('writer-studio-journal-entries')).find((e) => e.id === 'bcm-journal-page').deletedAt"), '');
    await app.key('Escape'); await sleep(200);
    await select(app, jc);
    await app.key('Delete'); await sleep(350);
    ok('K14: and the Delete key on it does not even ask', (await dialog(app)) === null, '');
  }

  // ============================================================ K17 a PAGE's delete: the Draft page's Actions Delete (left drawer open) -> the ONE dialog -> the Trash -> Restore (Fable, Oct 16)
  {
    const DRAFT = 'bcm-draft';
    const WORDS = 'The first thing she noticed was the quiet.\nThen the light on the floor, long and thin.';
    const openDraft = async () => {
      await app.evalJs(`location.hash = '#/page/${DRAFT}'`);
      const there = await waitSoft(app, "!!document.querySelector('.forward-only-editor')", { label: 'the Draft page', timeout: 9000 });
      await sleep(700);
      if (there) {
        if (!(await app.evalJs("document.querySelector('.wz-sliver')?.getAttribute('data-open') === 'true'"))) { await app.evalJs("document.querySelector('.wz-sliver-grip')?.click()"); }
        await waitSoft(app, "document.querySelector('.wz-sliver')?.getAttribute('data-open') === 'true'", { timeout: 3000 });
        await sleep(700);   // the slide
      }
      return there;
    };
    const rowOf = () => app.evalJs(`(JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((e) => e.id === ${JSON.stringify(DRAFT)}) || {})`);
    const clickDelete = async () => {
      const p = await pointIn(app, '.wz-sliver [data-action="delete"]', 0.5, 0.5);
      if (!p) return false;
      await click(app, p.x, p.y); await sleep(450);
      return true;
    };
    await app.emulateDpr(1, 1280, 800);
    await app.goto('/');
    await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4');");
    await app.reload();
    await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk' });
    await waitSoft(app, "!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 14000 });
    await app.evalJs(`window.wrizoCreateJournalPage(${JSON.stringify({ id: DRAFT, text: WORDS, createdAt: new Date().toISOString(), origin: null, source: null })})`);
    await sleep(450);
    const opened = await openDraft();
    ok('K17 fixture: a Draft page is open with the left drawer showing its Actions', opened && !!(await R(app, '.wz-sliver [data-action="delete"]')), String(opened));
    if (opened && (await R(app, '.wz-sliver [data-action="delete"]'))) {
      const cv = await R(app, '.forward-only-editor');
      await clickDelete();
      const d17 = await dialog(app); const cv2 = await R(app, '.forward-only-editor');
  // OLD (parked; Fable, Dec 22: a press that sends to the Trash says Trash): ok('K17: the Actions Delete asks through the ONE standard dialog - "Send to Trash?", Cancel / Delete, "Don\'t ask me again", focus on Cancel - and there is NO second, in-page confirm; the page is not deleted yet and nothing behind the dialog moved',
  //   !!d17 && d17.title === 'Send to Trash?' && JSON.stringify(d17.buttons) === JSON.stringify(['Cancel', 'Delete']) && d17.dontAsk === "Don't ask me again" && d17.focused === 'Cancel'
      // SUPERSEDED (TUTOR-B; Fable, Dec 27, 5:14 am, the small windows: a Trash ask begins on Trash). As it stood:
      //> ok('K17: the Actions Delete asks through the ONE standard dialog - "Send to Trash?", Cancel / Trash, "Don’t ask me again", focus on Cancel - and there is NO second, in-page confirm; the page is not deleted yet and nothing behind the dialog moved',
      ok('K17: the Actions Delete asks through the ONE standard dialog - "Send to Trash?", Cancel / Trash, "Don’t ask me again", focus on Trash - and there is NO second, in-page confirm; the page is not deleted yet and nothing behind the dialog moved',
      // SUPERSEDED (PRESETS-B, Dec 26: Nick, the app's quotes and apostrophes are curly). As it stood:
      //> ok('K17: the Actions Delete asks through the ONE standard dialog - "Send to Trash?", Cancel / Trash, "Don\'t ask me again", focus on Cancel - and there is NO second, in-page confirm; the page is not deleted yet and nothing behind the dialog moved',
        // SUPERSEDED (TUTOR-B; Fable, Dec 27, 5:14 am, the small windows: a Trash ask begins on Trash). As it stood:
        //> !!d17 && d17.title === 'Send to Trash?' && JSON.stringify(d17.buttons) === JSON.stringify(['Cancel', 'Trash']) && d17.dontAsk === "Don’t ask me again" && d17.focused === 'Cancel'
        !!d17 && d17.title === 'Send to Trash?' && JSON.stringify(d17.buttons) === JSON.stringify(['Cancel', 'Trash']) && d17.dontAsk === "Don’t ask me again" && d17.focused === 'Trash'
        // SUPERSEDED (PRESETS-B, Dec 26: Nick, the app's quotes and apostrophes are curly). As it stood:
        //> !!d17 && d17.title === 'Send to Trash?' && JSON.stringify(d17.buttons) === JSON.stringify(['Cancel', 'Trash']) && d17.dontAsk === "Don't ask me again" && d17.focused === 'Cancel'
        && !(await app.evalJs("!!document.querySelector('.wz-actions-confirm')")) && !(await rowOf()).deletedAt && JSON.stringify(cv) === JSON.stringify(cv2), JSON.stringify({ d17, deletedAt: (await rowOf()).deletedAt }));
      await dlgClick(app, 'cancel'); await sleep(300);
      ok('K17: Cancel keeps the page - still stored live, still open', (await dialog(app)) === null && !(await rowOf()).deletedAt && (await app.evalJs('location.hash')).endsWith(`/page/${DRAFT}`), String(await app.evalJs('location.hash')));
      await clickDelete(); await dlgClick(app, 'go'); await sleep(900);
      await app.evalJs('window.wrizoFlushNow()');
      const gone = await rowOf();
      ok('K17: the dialog\'s Delete SOFT-deletes the page (deletedAt stamped, its words intact, nothing removed) and the writer has LEFT it', !!gone.deletedAt && gone.text === WORDS && !(await app.evalJs('location.hash')).endsWith(`/page/${DRAFT}`), JSON.stringify({ deletedAt: gone.deletedAt, text: gone.text, hash: await app.evalJs('location.hash') }));
      // it lands in the Trash, and Restore brings it back
      await app.goto('/trash');
      await waitSoft(app, "!!document.querySelector('.board-canvas')", { label: 'the Trash board', timeout: 9000 }); await sleep(700);
      const tp = await app.evalJs(`(() => { const b = (window.wrizoBoard() || []).find((x) => x.kind === 'page-pin' && x.entryId === ${JSON.stringify(DRAFT)}); return b ? b.id : null; })()`);
      ok('K17: the deleted page is LISTED on the Trash board - a card for it', !!tp, String(tp));
      if (tp) {
        const pt = await pointIn(app, `[data-box-id="${tp}"]`);
        await rightClick(app, pt.x, pt.y);
        const mm = await menuItems(app);
        await pick(app, 'Restore'); await sleep(700);
        await app.evalJs('window.wrizoFlushNow()');
        const back = await rowOf();
        // ARCHIVED PARK (#13 step 14): archive/board-context-menu.mjs.parked.md record 4
        bcmK17Menu = mm;
        ok('K17 [delete-for-good successor]: its menu offers Restore, a separator, then Delete (for good - it always asks), and Restore clears deletedAt - the page is back with every word',
          JSON.stringify(mm) === JSON.stringify(['Restore', '---', 'Delete for Good']) && !back.deletedAt && back.text === WORDS, JSON.stringify({ mm, deletedAt: back.deletedAt }));
      }
      // with asking turned OFF the same icon sends the page to Trash at once
      await ask(app, false);
      if (await openDraft()) {
        await clickDelete(); await sleep(500); await app.evalJs('window.wrizoFlushNow()');
        const imm = await rowOf();
        ok('K17: with "Ask Before Deleting" OFF the Actions Delete is immediate - no dialog - and still soft (deletedAt stamped)', (await dialog(app)) === null && !!imm.deletedAt && imm.text === WORDS, JSON.stringify({ deletedAt: imm.deletedAt }));
      } else ok('K17 fixture: the Draft page reopens for the asking-off leg', false, 'no editor');
    }
  }

  // ============================================================ K15 Flux
  f = await fresh(app, { theme: 'flux' });
  const fx = await app.evalJs(`(() => { const c = document.querySelector('.board-canvas'); const r = c.getBoundingClientRect();
    for (let y = r.top + 280; y < Math.min(r.bottom, innerHeight - 120); y += 25) for (let x = r.left + 40; x < r.right - 60; x += 25) if (document.elementFromPoint(x, y) === c) return { x: Math.round(x), y: Math.round(y) };
    return null; })()`);
  if (!fx) ok('K15 fixture: an empty point on the Flux board', false, 'none');
  // PARKED (PRESETS-B, Dec 22, Plans in Flux: Flux has Plans now, as Machina and Arbor do). The former line, verbatim:
  //>else { await rightClick(app, fx.x, fx.y); ok('K15: Flux wears its own word - "Delete circuit"', JSON.stringify(await menuItems(app)) === JSON.stringify(['New Card', 'Delete circuit']), JSON.stringify(await menuItems(app))); }
  // SUPERSEDED (the menu mend, Dec 25: a Card goes to the Trash by that word, and only the Trash says Delete for Good), verbatim:
  //> else { await rightClick(app, fx.x, fx.y); ok('K15 [flux successor]: Flux wears its own word, "Delete circuit", and has Save as Preset', JSON.stringify(await menuItems(app)) === JSON.stringify(['New Card', 'Save as Preset', 'Delete circuit']), JSON.stringify(await menuItems(app))); }
  // PARKED (TRUST, Dec 25; Fable, 2:51 am: Delete Board left the right-click; a Board goes to the Trash from its own row in Boards), the old line verbatim:
  //>else { await rightClick(app, fx.x, fx.y); ok('K15 [flux successor]: Flux wears its own word, "Delete circuit", and has Save as Preset', JSON.stringify(await menuItems(app)) === JSON.stringify(['New Card', 'Save as Preset', '---', 'Delete circuit']), JSON.stringify(await menuItems(app))); }
  // SUCCESSOR (FIX; Fable, Dec 30: New Note is in a Board's right-click menu), the old line verbatim:
  //> else { await rightClick(app, fx.x, fx.y); const got15 = await menuItems(app); ok('K15 [one right-click]: a Flux Board\'s menu offers New Card and Save as Preset, and no delete', JSON.stringify(got15) === JSON.stringify(['Paste', 'New Card', 'Picture', 'A Page', 'From a Preset', '---', 'Save as Preset']), JSON.stringify(got15)); }
  // SUCCESSOR (FIX, Jan 1: L137 calls a Card a Note). The old line:
  //> else { await rightClick(app, fx.x, fx.y); const got15 = await menuItems(app); ok('K15 [one right-click]: a Flux Board\'s menu offers New Card and Save as Preset, and no delete', JSON.stringify(got15) === JSON.stringify(['Paste', 'New Card', 'New Note', 'Picture', 'A Page', 'From a Preset', '---', 'Save as Preset']), JSON.stringify(got15)); }
  // SUCCESSOR (Fable, Jan 1, 2027: no "a" in the app's menus; Nick, 12:05 am). The old line, verbatim:
  //> else { await rightClick(app, fx.x, fx.y); const got15 = await menuItems(app); ok('K15 [one right-click]: a Flux Board\'s menu offers New Note and Save as Preset, and no delete', JSON.stringify(got15) === JSON.stringify(['Paste', 'New Note', 'Picture', 'A Page', 'From a Preset', '---', 'Save as Preset']), JSON.stringify(got15)); }
  else { await rightClick(app, fx.x, fx.y); const got15 = await menuItems(app); ok('K15 [one right-click]: a Flux Board\'s menu offers New Note and Save as Preset, and no delete', JSON.stringify(got15) === JSON.stringify(['Paste', 'New Note', 'Picture', 'Page', 'From Preset', '---', 'Save as Preset']), JSON.stringify(got15)); }
});

// === PARKED - gated behind HARNESS_PARKED=1, skipped by default. First tenants: DELETE FOR GOOD (ledger 107) - three checks, each kept
// verbatim where it stood with a live successor beside it; each record here re-asserts the new truth from the default leg's own reading.
const parkedChecks = [];
if (process.env.HARNESS_PARKED === '1') {
  const pok = (name, pass, detail = '') => parkedChecks.push({ name, pass: !!pass, detail });
  pok('PARKED (was "S1: every call of softDeleteEntry outside persistence.ts (and a Page\'s own in-page confirm, S3) sits inside requestDelete(...) - the ONE gate: a board (menu, Plan row, Drawers tile) and a card can only be deleted through "Send to Trash?" or with asking turned off") - delete-for-good: window.wrizoDelete.softAll is the one caller outside the dialog, behind its own gate; live successor: S1 [delete-for-good successor]',
    Array.isArray(bcmS1Bad) && bcmS1Bad.length === 1 && bcmS1Bad[0].startsWith('store/deleteSeams.ts:'), JSON.stringify(bcmS1Bad));
  pok('PARKED (was "K16: its menu offers Restore (and no Delete), and Restore clears deletedAt - the board is back, with every card it had") - delete-for-good: a trashed board can be deleted for good from Trash; live successor: K16 [delete-for-good successor]',
    Array.isArray(bcmK16Menu) && bcmK16Menu[0] === 'Restore' && bcmK16Menu.includes('Delete for Good'), JSON.stringify(bcmK16Menu));
  pok('PARKED (was "K17: its menu offers Restore (no Delete) and Restore clears deletedAt - the page is back with every word") - delete-for-good: a trashed page can be deleted for good from Trash; live successor: K17 [delete-for-good successor]',
    Array.isArray(bcmK17Menu) && bcmK17Menu[0] === 'Restore' && bcmK17Menu.includes('Delete for Good'), JSON.stringify(bcmK17Menu));
  console.log(JSON.stringify(parkedChecks, null, 2));
  const parkedPass = parkedChecks.every((c) => c.pass);
  console.log(parkedPass
    ? `\nBOARD-CONTEXT-MENU PARKED: PASS (${parkedChecks.length} checks) - HARNESS_PARKED=1 armed, all retired-check successors green`
    : `\nBOARD-CONTEXT-MENU PARKED: FAIL - ${parkedChecks.filter((c) => !c.pass).length}/${parkedChecks.length} failed`);
}

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.detail ? `  [${c.detail}]` : ''}`);
const passed = checks.filter((c) => c.pass).length;
console.log(passed === checks.length ? `\nBOARD-CONTEXT-MENU VERIFY: PASS (${checks.length} checks)` : `\nBOARD-CONTEXT-MENU VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed`);
process.exit(passed === checks.length ? 0 : 1);
