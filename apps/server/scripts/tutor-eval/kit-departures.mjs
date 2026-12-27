// TUTOR-B — THE DELIBERATE DEPARTURES FROM THE KIT'S PROMPT WORDS (the first: Fable, Nov 23, 6:14 pm), held in ONE place as named edits to the kit's own text (prompts-v0.5.json stays the kit, word for word), so the checks that compare
// the shipped prompts with the kit (tutor-prompts.mjs, tutor-eval-runner.mjs, tutor-theme-wire.mjs, tutor-safety-marker.mjs) apply exactly these edits and nothing else can drift.
// (The earlier second departure, the CONTEXT line, is gone: the kit's v0.4 CONTEXT now carries those three rules, and the code ships the kit's words.)
//   the kit's SAFETY bullet says: "reply only with the fixed safety message supplied by Wrizo". The server ships the same bullet with a MARKER in place of that clause: the model replies with one fixed marker only, and the
//   server swaps any reply that holds the marker for Nick's exact words (the kit's section 8, approved Nov 23, 5:23 pm), which the model never writes and the reply guard never reads.
export const SAFETY_MARKER = '[[WRIZO-SAFETY]]';
export const KIT_SAFETY_CLAUSE = 'and reply only with the fixed safety message supplied by Wrizo.';
export const SHIPPED_SAFETY_CLAUSE = `and reply with this one marker only, nothing else: ${SAFETY_MARKER}`;

//   THE SECOND (TUTOR-B, Nov 25, #131, M4): the live run's replies quoted 9 and more of her words in a row, some without quotation marks, against "Quote at most 8 of her words to locate a place". The server
//   ships the same rule said so it cannot be read as "per pair of quotation marks".
export const KIT_QUOTE_RULE = 'Quote at most 8 of her words to locate a place.';
export const SHIPPED_QUOTE_RULE = 'Quote at most 8 of her words in a row to locate a place,\n   with or without quotation marks. For a longer sentence, quote only part of it.';

//   THE THIRD (TUTOR-B, Nov 25, M3): with thinking on, 13 of the live run's replies ran 122 to 180 words against "120 words at most". The server ships a tighter line: a number to aim for, what the 120 counts
//   (the check counts every line but the "Read:" line), and what to do when there is more to say. The limits themselves (120, and 200 for explaining a concept) are the kit's.
export const KIT_LENGTH_RULE = '120 words at most. 200 when explaining a concept.';
export const SHIPPED_LENGTH_RULE = 'Aim for 90 words; never more than 120, counting every line but the "Read:" line.\nWhen there is more to say, keep what matters most and leave the rest out.\nExplaining a concept may run to 200.';

//   THE FOURTH (TUTOR-B, Dec 24; Fable, 2:04 pm: "the Tutor answers in American spelling"): the app's own words are American since Nick's ruling of this week; her quoted words stay as she wrote them.
export const KIT_ADDRESS_RULE = 'Address the writer as "you".';
export const SHIPPED_ADDRESS_RULE = 'Address the writer as "you".\n- Write in American spelling (color, gray, toward), whatever spelling she uses; quote her words as she wrote them.';

// the kit's blocks with the departures applied; throws if the kit's text no longer holds a place they edit
export function withDepartures(blocks) {
  const edits = [[KIT_SAFETY_CLAUSE, SHIPPED_SAFETY_CLAUSE], [KIT_QUOTE_RULE, SHIPPED_QUOTE_RULE], [KIT_LENGTH_RULE, SHIPPED_LENGTH_RULE], [KIT_ADDRESS_RULE, SHIPPED_ADDRESS_RULE]];
  let base = blocks.base;
  for (const [kit, shipped] of edits) {
    if (!base.includes(kit)) throw new Error('the kit text no longer holds the place the departure edits');
    base = base.replace(kit, () => shipped);
  }
  return { ...blocks, base };
}

//   THE FIFTH (TUTOR-B, Dec 26; Fable, 6:54 pm): on a typed ask the panel itself says what was read, so the model is neither told to write its "Read:" line nor to count around it. The walk keeps the kit's BASE
//   (the app says nothing there), so this is applied to the ASK's BASE alone, after the departures above.
export const KIT_READ_BLOCK = '\n\nSAY WHAT WAS READ\nEnd with one line naming what was read: "Read: Part 2, Part 3."';
export const LENGTH_READ_CLAUSE = ', counting every line but the "Read:" line';
export function askBase(base) {
  if (!base.includes(KIT_READ_BLOCK) || !base.includes(LENGTH_READ_CLAUSE)) throw new Error('the kit text no longer holds the place the departure edits');
  return base.replace(KIT_READ_BLOCK, () => '').replace(LENGTH_READ_CLAUSE, () => '');
}
