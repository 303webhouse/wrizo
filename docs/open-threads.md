# Open threads — the studio ledger · 2026-07-12

**Place at:** `docs/open-threads.md`. Update on close; anything that must
outlive a session lives here, not in chat.

**#13 step 3:** open items only. Closed sections moved verbatim, by month: [2026-07](ledger/2026-07.md) · [2026-08](ledger/2026-08.md) · [2026-09](ledger/2026-09.md) · [2026-10](ledger/2026-10.md) · [2026-11](ledger/2026-11.md). <!-- c13-3 -->

## ITEM 96 — THE PLACES MODEL (charter — post-vacation committee pass)

**Founding text — Nick's sitting sentence, verbatim:** *"it's almost incomprehensible where
any of the documents/pages are stored."* **MANDATE: one comprehensible answer to "where is my
page," taught by the interface itself.** Item **93** (the pairing model) folds in as its FIRST
question; **88c** (binder rendering in Drawers) and **S13** (cards vs pages) route HERE
alongside the menus arc — seams coordinated through Nick. Post-vacation committee pass; no
build under the freeze. Registry: next free **97**.
**→ CHARTER PROVING ITSELF (live-test sitting #2, 2026-08-17):** the Screenplay door
(Draft → tool panel → Structure) was UNDISCOVERABLE from Free Write — Nick's session never
reached the script surface. The exact "where is my room, how do I get there" gap this item exists
to close, now with a live-test witness. See the LIVE-TEST SITTING #2 section above.

## ITEM 100 — THE CDP PORT-FILE RACE (harness-infra) — OPENS 2026-08-17

**OPENS on Fable's ruling, from the SC-chain lane's fix (b) verification.** A harness run can
die **before any check executes**, in ~2s, with
`EBUSY: resource busy or locked, open '…\ws-runtime-verify-<pid>\DevToolsActivePort'`.
**MECHANISM, read in the source rather than inferred:** `readCdpPort`
(`scripts/runtime-verify.mjs:281-289`) polls the port file in a 100-iteration loop, but the loop
body is `if (existsSync(portFile)) { readFileSync(...) }` with **no `try`/`catch`** — so a read
landing in the window where the browser has CREATED the file but still holds it **throws out of
the poll loop instead of polling again**. The retry machinery is already there; the exception
escapes it.
**IT IS A DIFFERENT SPECIES FROM DF1.1's, and conflating them would re-spend that diagnosis.**
DF1.1's stale-profile-dir root cause is a fresh process finding an **OLD** port file (dead port,
`pageWsUrl` then polls nothing — cured by `removeDir(udd)` before launch, which is present and
working). This is a **FRESH** dir whose file is **mid-write**. Same symptom class (dies before
app load, reads like contention), opposite cause, and it reproduces on a quiet box — this
sighting was on a machine verified quiet, with `removeDir` in the tree.
**CURE: one line** — wrap the read (or the loop body) so a failed read continues the poll rather
than throwing. **Deliberately NOT taken by the finding lane:** `runtime-verify.mjs` is shared
infra used by all 55 harnesses, and patching it *mid-verification* would have made that lane's
own stamped pair unfalsifiable — the exact defect 77(c) closed. **Left unfixed and unclaimed for
the harness floor's owner, post-verification**, per Fable's ruling.
**RARITY, measured not guessed:** 1 occurrence in 38 standalone `j5` runs plus four full sweeps
(≈220 harness launches) on 2026-08-17 — no recurrence after the first. Fix-class, harness-only,
zero product surface. Sibling of item 99 (both are harness-floor robustness); **not** a member of
item 82's family — it produces a *boot crash with a stack*, never a check verdict, so it cannot
be a hidden explanation for any of that item's reds. Registry: next free **101**.

## LIVE-TEST SITTING #2 (partial) — 2026-08-17 (Nick; relayed by Fable) — items 101–103 open

Full log: `docs/wrizo-alpha/sitting-log-2026-08-17.md`. **PARTIAL — Nick's session never reached
the script surface:** the **Screenplay door (Draft → tool panel → Structure) is UNDISCOVERABLE
from Free Write.** Logged two ways: as **item 96's charter (the Places Model) proving itself** —
the exact "where is my room" comprehension gap it exists to close — and as **weight to item 87's
ship**, because a Draft-default would have *opened the door* (the session would begin in the room
the Screenplay door lives in). **Section-A retest is OWED, via the Draft → Structure path.**
**→ IN PROGRESS (2026-08-17):** now running on the TRUE script surface (reachable via F5 after the
kind-switch, per item 104's diagnosis — the surface works; only the live remount is the defect).
**→ SECTION A COMPLETE (Nick, live, 2026-08-17 — the Clock's first founder session).** CONFIRMED:
block grammar · sheet sequence · page-top alignment · caret-across-the-break · scene + dialogue
travel rules. Two rulings closed item 62's OBS pair (R-PERIOD → keep the period; R-BREATHING →
zero breathing room ratified — see item 62's close-out). Two new defects opened from the true
surface: **item 105** (page-boundary presentation) and **item 106** (empty-region caret clicks).

**New items:**
- **101 — Page panel's New Page appeared to do nothing.** **Repro PENDING** (possibly clicked
  from an already-unborn page — nothing to birth). Confirm the reproduction before attributing.
- **102 — the prose input model.** Enter-feels-dead-until-doubled · first-keystroke line drop ·
  Tab escapes to browser chrome · "double-spaced" feel. **Nick's verdicts, attached:** the
  paragraph-gap is **NOT** the default; **Tab indents.**
- **103 — the typewriter fade band.** Nick's **five-line graduated spec, top and bottom.** **The
  verbatim five lines are NOT in this relay — recorded as OWED**; they attach verbatim and are the
  authority (nothing here reconstructs them).
  **→ ATTACHED 2026-08-17 (verbatim, from Nick's screenshots on file at Fable's desk):** *"I think
  the fade-out needs to be longer, probably --- let's say 5 lines, with the top line of the page
  (no matter what the text there says or whether or not there are line breaks, etc.) being almost
  nearly invisible while each line below is slightly more visible. Also, the same five line fade
  should happen at the bottom of the page when a user scrolls up. The effect should be (when in
  typewriter mode only, obviously) that the writer's focus is always on a central set of lines
  near the center of the page, roughly a paragraph length, while the rest of the text fades out
  into the past. The idea is to continually propel the writer forward so they don't get locked in
  to constant revision and overthinking."*

**Item 86 RECHARTERS → "the prose page — size AND pagination."** Nick expected prose to paginate
(as the script now does); was S2/86 "page size (ruled post-vacation)", now covers size AND
pagination. **Committee pass on Nick's word.**

**M-arc note:** ground legibility at high counts is the open concern; **the flare verdict is
POSITIVE — in Nick's own words** (verbatim quote owed if wanted, not reconstructed here).
**→ ATTACHED 2026-08-17 (verbatim, from Nick's screenshots on file at Fable's desk):** *"I did
notice a few lines ago that the rhizomatic progress bar at the bottom of the screen (which at
this point just looks like a bunch of scribbling) lit up orange briefly. That effect was nicely
done and did give me a hit of dopamine that seems to have propelled me to continue writing as I
continue to produce words at a fast rate despite just doing this review and needing to fill up
space to test the new page feature."* **One quote, two ledger lines:** the tail carries the
legibility finding *inside* the praise — *"just looks like a bunch of scribbling"* is the
ground-legibility-at-high-counts concern, stated in the same breath as the POSITIVE flare verdict.

Registry: next free **104**.

## ITEM 105 — THE PAGE-BOUNDARY PRESENTATION CLUSTER — OPENS 2026-08-17

**OPENS (Nick, live, Section A — the Clock's first founder session).** Two LAWFUL pagination
behaviours (item 62's rules) **read as DEFECTS to a writer** at a page boundary:
- the **active-element whole-render exception** presents as **"off-page text"** — the active
  element renders whole, so it can extend past the page edge;
- the **non-splittable move-whole** presents as an **"undeletable gap"** — an element that moves
  whole to the next page leaves an apparent gap that reads as un-removable.
Both are correct by the paginator's rules; the *presentation* is what misleads. **Nick's
discriminator result is PENDING** — the measurement that rules out a genuine arithmetic defect
underneath; **do not attribute until it lands.** **Fix family: presentation / signaling of lawful
pagination** — the boundary must SHOW what it is doing (the active-element exception, the
move-whole) rather than let the writer read it as broken. Not a paginator-arithmetic change unless
the discriminator says otherwise.
**→ DISCRIMINATOR RESOLVED (Nick, follow-up, 2026-08-17): NARROWS to presentation / signaling
ONLY.** The boundary mechanics WORK when writing forward — there is no genuine arithmetic defect
underneath. The "gap" and "off-page" reads were the active-element whole-render exception PLUS the
no-cross-block-selection finding (item 107, below). Item 105 is confirmed a **presentation /
signaling** ticket, not an arithmetic one.
Registry: next free **106**.

## ITEM 106 — CARET PLACEMENT ON EMPTY-REGION CLICKS — OPENS 2026-08-17

**OPENS (Nick, live, Section A).** Clicks on **elements** activate correctly; clicks on **empty
sheet space no-op** — the caret does not move there, and subsequent typing lands at the (now
hidden) caret's prior position rather than where the writer clicked. **Nick's verdict, verbatim
(from his screenshot, on file at Fable's desk):** *"the caret needs to move to wherever I click on
the document."* Registry: next free **107**.

## ITEM 107 — NO CROSS-BLOCK SELECTION / BULK DELETION ON THE SCRIPT SURFACE (architecture) — OPENS 2026-08-17

**OPENS (Nick, live, Section A).** Cross-block selection and bulk deletion **do not exist** on the
script surface: **one live element at a time** is the architecture — the exact class the caret fix
**explicitly declined to dissolve** ("non-collapsed selection … those need the class dissolved, not
the symptom closed," `docs/wrizo-alpha/sc2-review-fable.md`). **Nick's verdict:** fine moving
forward, but *"clunky if the writer wants to remove blocks of dialogue at one time."*
**ARCHITECTURE-CLASS, POST-VACATION** — dissolving the one-element-at-a-time class is a real
change, not a quick fix. The **DESIGN half — block-select / delete / move as EXPLICIT operations —
routes to the MENUS ARC**: block operations are natural tool-menu citizens. This finding is also
part of what item 105's "undeletable gap" read reflected — there is no bulk delete to remove it.
Registry: next free **108**.

## ITEM 109 — THE COVERAGE GAP: NO GATE FOR A COLD DIRECT LOAD OF #/page/new — OPENS 2026-08-24
History of ITEM 109: [2026-08](ledger/2026-08.md) <!-- c13-3 -->

**→ CONVERGED — SAME ITEM as the fix lane's "ITEM 109 — THE VANISHED-SUBJECT COVERAGE GAP" above
(reconciled at the hotfix merge, 2026-08-24).** Two lanes opened item 109 in parallel for the same
coverage gap; the fix lane's **vanished-subject framing is CANONICAL** — it matches Fable's refined
charter (the gate is "entry vanishes under a mounted surface," not a cold load). This section is
chat 1's first read, kept as history. **ONE item 109; registry next free 110** (both records name
the same pointer — the two markers are not two items).

**OPENS (from item 104's production crash).** The doorway ship crashed the New Page door on mount
in production, and **59/59 both settings + a GREEN review both missed it** — because **no gate
drives a COLD DIRECT LOAD of `#/page/new`** (the harnesses reach the door through navigation, never
a fresh mount at that URL, which is where the hooks-order violation fires). The escape is the gap,
not the check: a defect that only manifests on cold direct load has no instrument. **The fix lane's
S0 answer completes this charter** — the S0 defines the gate that would have caught it (a cold
direct-load harness for `#/page/new`, and the class of URLs that mount a component with early
returns). Harness-infra, fix-class; sibling to item 99 / item 100 (harness-floor robustness).
**→ CHARTER UPDATED (Fable, 2026-08-24): the gate is "ENTRY VANISHES UNDER A MOUNTED SURFACE," NOT
cold loads.** The true live exposure is a **two-device tombstone** — a page deleted on another
device while it is open here, so its backing entry disappears out from under the mounted surface
and the below-guard hooks fire on the re-render. The header above ("cold direct load of
`#/page/new`") was the first read; the gate the fix lane's S0 must build is **a mounted surface
whose backing entry vanishes** — the broader class of which the cold-load case is one instance.
**→ SHARPEST INSTANCE (Fable, 2026-08-25): no gate drives `#/page/new` HEADFULLY.** Three ships —
doorway, hotfix, and the current head — have passed over a **DEAD DOOR** because no harness ever
loads `#/page/new` in a REAL (headful) browser the way a writer does, which is the only place this
crash manifests. This is item 109's sharpest, most-owed gate: **drive `#/page/new` headfully at the
deployed bundle.** The vanished-subject class still stands; this is the un-gated route that keeps
re-shipping a crashing New Page door (item 104, reopened a third time).
**→ 104 CLOSED, 109 STILL OWED (Fable, 2026-08-26).** Item 104 closed 2026-08-26 on the founder's own
walk of `#/page/new` on production (`2256f58` · `b10fcc55` — the door opens, paper rendered). The
headful gate above **no longer gates 104**, but it **STAYS OWED** as the durable coverage fix — so
the next regression on this route is caught by an instrument, not by a founder. **Item 109 remains
OPEN.**
Registry: next free **110**.

**→ CHARTER LANGUAGE AMENDED (Fable, 2026-09-05).** Item 109's property is **"the COLD DOCUMENT LOAD
of `#/page/new`"** — that is what the gate must drive. **HEADFUL is an OPT-IN INSTRUMENT, not the
property:** the earlier "no gate drives `#/page/new` HEADFULLY" named a MEANS and mistook it for the
thing measured. The charter now reads by the property; headful stays available as an instrument for
when a property needs a real browser to show itself.

## ITEM 112 — REVISE AS A SURFACE (surface; the error lens is PARKED here) — OPENS 2026-08-26 (Fable's charter; re-send of a lost opening relay)

**NOT a ticket — a SURFACE.** Revise is **vocabulary without liveness** today (`ModeStrip`:
`live:false`, `aria-disabled`, flashes coming-soon). This item covers **its doorway, its rail
posture, its FX18 geometry, and its own harness** — **"presence is not composition" governs from day
one.**

**THE ERROR LENS IS PARKED ON THIS ITEM** — fully argued and merged (item 84's Revise re-pass:
**T1–T7, TRR12–TRR18, DR7 as narrowed, the CSS-only flag law, the ruled order**). **Nothing re-argues
when the surface exists** — the lens lands onto the surface this item stands up.

**SCOPE QUESTION HELD FOR NICK:** **small T0** (Draft's page + the lens + the Revise roster) **vs full
Revise** (its own furniture). His lean pending.
**→ SCOPE RULED (Nick, 2026-08-28): FULL REVISE.** Its own surface with revision-specific furniture,
**designed before built**; the small-T0 alternative is **RETIRED.** The **design charter routes to
TUTOR** (it holds the Revise arc whole), with **item 83's geometry laws as BINDING INPUTS** — the
anchor law, cabinet geometry, the Two Hands grammar, and DR7-as-narrowed. **Sequencing:** the charter
drafts **AFTER the deck ship and TUTOR's Draft-roster brief** — design begins without stalling the
build queue. The error lens (T1–T7) **remains parked on this item, fully argued.**
**→ CHARTER RATIFIED + LANDED (Nick ratified 2026-09-02; merged `7b49404`).** The full-Revise charter
(RS1–RS7) and the 112-A build brief are on main — `docs/menus/tutor/item112-revise-charter.md` +
`item112a-build-brief.md` (the builder lane's reach to 112-A). RS7 adopts the surviving matter of the
old `item84-t1-s0-brief` (local-only checker filter, five-class taxonomy, false-flag baseline,
rule-set inventory); that brief's routing check dies superseded — see the item-110 close below.
**⚠ 112-A DESK-GRIP QUESTION — AWAITING NICK'S WORD (NOT recorded).** Fable's relay carried a literal
placeholder ("[Nick's word here]") in place of the resolution, so chat 1 has NOT recorded it. Fable
pre-specified only the "no grip" branch: *if "no grip," the Desk hand's machinery mounts at birth
(anchor, coexistence, announce — RS2 satisfied structurally) but renders NO grip until 112-C provides
the drawer's content; G3's absence-over-grayed is the authority; the mirror completes at 112-C.* Held
open pending Nick's actual word.
**→ 112-A DESK-GRIP RULED (Nick, 2026-09-02) — the "no grip" recommendation is OVERRIDDEN.** Nick's
words: *"the desk grips on both sides should always be visible and open the tabs even if we haven't
filled in any tools/options yet."* So at 112-A **BOTH grips (Desk and Counsel) render from birth and
are always visible, and each OPENS its tab even when the drawer holds no tools/options yet** — an
empty drawer OPENS (it is not a locked door), so G3's absence-over-grayed does NOT govern this case,
by Nick's word. Consequence: the two-hand mirror is visually complete at **112-A** (both grips
present), not deferred to 112-C; 112-C still fills the Desk drawer's content later. **Owed to the
112-A builder lane** (supersedes the build brief's "render no Desk grip until 112-C" recommendation);
Fable to route.
**→ AMENDED BRIEF LANDED (chat 1, 2026-09-03, merge `904595a`).** `item112a-build-brief.md` is now the
ruling-consistent version (`9619b2a6`) on main — both grips always visible, opening even-empty tabs —
superseding the pre-ruling "render no Desk grip until 112-C"; TUTOR-amended @ `2579cba`. The 112-A
build lane can launch.
**→ NICK'S CONDITIONAL SHIP WORD — "SHIP THE FLOOR" (112-A, Fable relay, 2026-09-05).** Fires WHEN the
112-A offer lands (its clean-machine re-stamp at `7f48238` or successor, pushed-with-stamp). Then:
verify per habits (**ZERO SCHEMA expected — Revise going `live:true` is client-side; any schema STOPS
and surfaces**) → **MERGE on green** → Fable's review at the merge → **on PASS, DEPLOY** the full
checklist: fresh suite BOTH settings at the deploy HEAD; tree clean at upload; build-OS/toolchain on
the stamp; served-vs-stamped byte diff; **manifest SHA-enumerated since `1c8edd3` naming 112-A AND item
99** (the reaper rides this ship, harness-only); **rollback ratchets from `1c8edd3` · `798fb798`.** Any
red anywhere, or a verdict short of PASS: **STOP — the word never covers a red.**
**→ RIDER (Nick's word, the mode strip): `revise` → `mark`.** Draft's stale sub-label `revise` is
REPLACED with `mark` — the strip reads by the ratified sentence (**Draft MARKS, Revise DRESSES**).
Lexicon change only, one line; **rides the next window (112-B or the next errata), NON-BLOCKING for the
floor's ship.** Recorded as RULED.
**→ WORD SPENT + LANE RETIRED (chat 1, 2026-09-05).** "SHIP THE FLOOR" **FIRED AND IS SPENT** — the
floor shipped `10c2d0f` · railway `de639860` (see THE FLOOR (112-A) + ITEM 99 DEPLOY MANIFEST). **The
112-A lane is RETIRED WITH HONORS:** worktree cleaned per item-110 hygiene — branch `item112a` deleted
(was `609828a`, merged), `.claude/worktrees/item112a` removed; `609828a` stays reachable via main's
merge `1ebd2df` and `origin/item112a`.

**⛔ STANDING POSTURE — ALL SHIPS HELD (Nick, 2026-09-05), until his walk verdicts are in.** While
Nick tests the floor on production: **GREEN OFFERS MERGE as they arrive** (verify per habits → merge →
Fable's review as usual) — **but NOTHING DEPLOYS.** This SUPERSEDES every prior standing/conditional
ship word ("ship whatever we can", "ship the floor"): all are spent, and **no deploy fires on a stale
word.** A new ship needs Nick's fresh word after the walk verdicts land. Production stays `10c2d0f` ·
`de639860`; rollback ratchet unchanged (`1c8edd3` · `798fb798`).
**→ EXPECTED OFFERS UNDER THE HOLD (Fable, 2026-09-05):** FIX's **item 113** (the Tutor decline +
modeling-prompt amendment — **SERVER-behavior**, so it ships **ONLY on Nick's word POST-WALK**) and
ERRATA's **ruled-three**. Both **MERGE on green as they arrive**; **NEITHER DEPLOYS** while the hold
stands. The hold lifts only on Nick's walk verdicts.

**✅ NICK'S WALK — VERDICTS ON THE RECORD (2026-09-05), and THE HOLD LIFTS.**
- **The empty Revise floor reads CLEAN.** The floor shipped at `10c2d0f` · `de639860` is accepted by
  the founder's own walk — the empty-by-design surface reads as intended, not as an unfinished room.
- **The two hands read as ONE GRAMMAR.** **112-B DISSOLVES into cluster C1+C2 — CONFIRMED** (Revise's
  hands are the same hands; the mirror is one component, not a second implementation).
- **112-C (the Type section) is NEXT in the Revise arc.** **AMENDED 2026-09-06 by the ANALOG LAW (see
  the band):** since the FONT control lives in **Draft AND Revise, not Free Write**, 112-C's Type
  section mounts in **BOTH Draft's and Revise's Desk drawers — ONE COMPONENT, TWO MOUNTINGS**,
  page-level as RV1 governs. **Only the section's PLACEMENT clause amends; its SUBSTANCE does not.**
  **112-C also gains RV3's ruling — the SYSTEM-FONT ADDER.**
- **Cards overlapping the board: CONFIRMED LIVE by the founder — so (c)'s FIX SHIPS.** This is the
  founder reproduction item 118 (c) was waiting on; FIX's window offer `829fbc7` (the UPPER-bound
  right-edge clamp) carries it, and the (c) line completes when that offer merges and ships.

**⛴ SHIP WORD — "SHIP THE POST-WALK PACKAGE" (Nick, 2026-09-05). THE HOLD IS LIFTED.** The package is
**FIX's window offer + item 113 + ruled-three's lexicon change** (`revise`→`mark`, already merged at
`e17dd6e`), **plus the B/I/U addendum IF its S0 fits — FIX decides, and the package NEVER WAITS ON A
HYPOTHESIS.** Assembly first: each component MERGES on green with Fable's review as usual; the ship
fires once the package is assembled — **not piecemeal**, and not before. Then the **FULL CHECKLIST**:
fresh suite both settings at the deploy HEAD, tree clean at upload, build-OS/toolchain on the stamp,
served-vs-stamped byte diff, manifest SHA-enumerated since `10c2d0f` with **113's SERVER-BEHAVIOUR
NAMED**. **Rollback ratchets from `10c2d0f` · `de639860`.** Any red anywhere, or a verdict short of
PASS: STOP — the word never covers a red.
**→ 112-A OFFERED (build lane, 2026-09-05) — branch `item112a`, offered SHA `a672317`.** Record:
`docs/menus/tutor/item112a-offer-2026-09-05.md` (+ `item112a-s0.md`, `item112a-build-record.md`).
**REVISE IS LIVE**: `live:true`, real active state, the strip's EXISTING switch behaviour and no new
gesture; free-editing surface; both hands from birth per 119 and Nick's empty-drawer ruling (both grips
visible, both OPEN, the Desk drawer onto empty content); geometry floor asserted at BOTH reference
widths. **BOTH SETTINGS CLEAN, one tree, one bundle, neither stamp dirty — 69/69 each: `tree=a672317
bundle=index-CK6B8dF1.js/557023b`** (parked ran `--no-rebuild`, so both stamps name the same software).
`item112a.mjs` 55 · `item84b.mjs` 62+1 parked · **probe 44/44**. **ZERO SCHEMA** (client-side only;
product delta 7 files, +198/−45) — the ship word's precondition, checkable: `git diff 2820727..a672317
-- apps/server packages apps/desktop/src/store/persistence.ts apps/desktop/src/types` is empty.
**AWAITS chat 1's armed sequence** per the conditional ship word above. **OFFERED, NOT MERGED; no deploy
asked.**
**→ 112-A's S0 ANSWERS, on the record (the brief's two required checks).** (1) **Mode persists PER PAGE**
— `localStorage`, `wrizo-mode-page-<id>`, behind a validity allowlist; Revise was ADMITTED to that
existing rule (no new key/default/lifetime). The allowlist was the whole risk: an un-named `'revise'`
falls through to the default, so Revise would have silently forgotten itself on reload while Draft
remembered. (2) **THE EDITOR PATH, and the answer the parked lens needs — YES.** Revise renders through
`ForwardOnlyEditor`'s FREE-EDIT branch, so its text runs through `decorateEditorFor` every keystroke, and
that function ALREADY carries the decorator override the flag decorator will use (5th param `decorate`,
already load-bearing for `BoardCardPopup`). **The lens needs an ARGUMENT, not new routing** — with two
constraints: character count must stay 1:1 (the caret restore depends on it — independent corroboration
of the CSS-only flag law), and a marker may never be `display:none`/`visibility:hidden` (it vanishes from
STORED text via `innerText`). Re-verified after the errata wave touched `draftDecoration.ts`: unchanged.
**→ 112-A RIDER, OPEN FOR THE DESK (non-blocking): Revise BELOW 1100.** The floor is charter-law at 1100
and 1366, both framed. Below the gate Revise is live on **Draft's exact terms** (§2: "make Revise behave
exactly as Draft does"); it has no hands and no geometry floor there — but neither does Draft, and a
narrower rule would have been invention. **If the desk prefers a framed-only Revise, it is ONE PROP**
(`reviseEnabled` on `ModeSwitcher`, already the seam) **and no other line moves.** Not decided by the
build lane.
**→ 112-A PARK: ONE, and the lane's own first count was WRONG (recorded as the lesson).** `item84b.mjs`
S1 — *"the Revise tab is inert…"* — is SUPERSEDED by Revise standing up; original kept verbatim in the
file that owns it, successor live in the same file and STRONGER (the conclusion used to hold *by
construction* — Revise could not be entered — and now names a live surface the Draft roster must actively
decline; +2 further checks). The lane's sweep grepped `deferred`/`aria-disabled` and **missed it because
the assertion says "inert"**; the SUITE caught it (red at item84b, 1/60). Item 84's arithmetic, applied
to the lane that wrote it: the park COUNT is a number to be audited, not a silence to be trusted.

## ITEM 113 — THE TUTOR'S DECLINE + MODELING PROMPT AMENDMENT (build-class, SERVER) — OPENS 2026-08-26 (Fable's charter; re-send of a lost opening relay)

**BUILD-CLASS, SERVER.** Lands in **`apps/server/src/tutor.ts` → `SYSTEM_PROMPT`** AND its
**byte-verbatim mirror `docs/wrizo-alpha/tutor-rules.md` — IN THE SAME COMMIT** (the mirror's own
header is the reason: record and running system can never quietly diverge). Not chat 1's lane to write
(server code, propose-never-ship); recorded here as the approved spec for the build lane.

**Nick-approved insertion, VERBATIM, for §2 of the prompt:**

> Modeling is lawful; repair is not. You may compose a short parallel example — a sentence of your own,
> similar in structure and correctly punctuated — to demonstrate a rule. You may never return the
> writer's own sentence repaired, in whole or in part, however brief. The test: could the writer paste
> your words into their page and be done? If yes, you have written for them. A model is a specimen
> about grammar; a repair is their next revision performed by you.
>
> Speak at the work, never at the writer. The sentence has a problem; the writer does not have a
> problem.
>
> When you are asked again about the same error, the writer's edit did not clear it. Do not repeat your
> previous explanation. Take a different angle — a different model sentence, a different order of
> explanation, a different name for the rule. Never the same explanation louder.
>
> You do not refuse. If a request would cross into composition, do not answer with a refusal sentence.
> Return the question that leads back to the writer's own act.

**-> BUILT AND OFFERED - 2026-09-05 (fix lane). Branch `fix-item113`, base `origin/main` @ `7d7f06f`.
SERVER-BEHAVIOR CHANGE - flag for the deploy manifest. ZERO schema, zero client code.**
- **The insertion is byte-verbatim, PROVEN not assumed:** the blockquote above was extracted from
  `b925ecb` and diffed against what landed - **1006 chars each side, identical**.
- **PLACEMENT, and the "§2" clarification this ledger owes its next reader:** the four paragraphs
  land as **their own clearly demarcated block immediately after the Absolute-rules block**, with no
  invented heading. **"§2" has no referent in the artifact** - `tutor.ts` contains **zero `§`
  characters** and the prompt has never carried a numbering scheme of any kind. The spec meant the
  SECOND BLOCK. TU2 S2's own note *inside that very prompt* is the governing precedent: conduct rule
  37 landed "as its own clearly demarcated paragraph rather than a fabricated '37' bullet".
  Recorded so nobody re-derives it. Prompt now **9 blocks / 3430 chars**, mirror identical.
- **THE MIRROR WAS ALREADY BROKEN BEFORE THIS TICKET TOUCHED IT, and stayed broken for three days.**
  Item 84 TD4 (`6aa9144`) added the selection paragraph to `SYSTEM_PROMPT` and touched `tutor.ts`
  ALONE. Measured on `origin/main` at `7d7f06f` - **43 commits and two ships later** - the constant
  was **2422 chars / 5 blocks** and the mirror **1988 / 4**. Not the author's carelessness and not
  the reviewer's: main's own review line records the SYSTEM_PROMPT change explicitly. **Nothing
  failed, so nothing was seen.** Restored in its own attributed commit (`43524cb`) ahead of the
  amendment, prompt untouched - the record catching up to the running system, never the reverse.
- **THE DRIFT CHECK IS THE TICKET'S MOST DURABLE ARTIFACT** (`scripts/harness/tutor-mirror.mjs`,
  **5 checks**, static and browserless like `hooks-order.mjs`). It extracts the template literal,
  takes the mirror's body after the `---`, and asserts they agree. It deliberately has **no opinion
  on prompt CONTENT** - that is the only claim the mirror's header makes, and a check that grew
  opinions about wording would fail for reasons nobody signed up for.
- **FALSIFIED TWICE, and the first is not hypothetical:** (A) against `origin/main`'s REAL state -
  **2/5 failed**, reporting `prompt=2422 mirror=1988` and `prompt=5 blocks mirror=4`; (B) against
  113 applied to the prompt with the mirror forgotten - **2/5 failed**. A is the defect that
  actually shipped; B is the future the check exists to prevent.
- **THE FALSIFICATION CAUGHT A BUG IN THE CHECK ITSELF, BEFORE IT SHIPPED.** The first draft split
  on an LF-only separator; this repo runs `core.autocrlf=true` with no `.gitattributes`, so a
  checkout writes CRLF, the separator never matched, and **the equality check never ran at all**
  (3 checks instead of 5) while reporting a misleading "no separator" failure. **It went red for the
  wrong reason, which is its own kind of lying.** Line endings are now normalised to LF before
  anything is compared - comparing what git STORES rather than what a checkout happens to write, so
  the check cannot disagree with itself across machines.

## ITEM 114 — RESEARCH PAGES & STYLE GUIDES (feature; placeholders NOW, behavior deferred) — OPENS 2026-08-26

**OPENS (Nick, walkthrough part 1, 2026-08-26).** The Structure redesign makes **"Research" a THIRD
PAGE KIND** beside Normal and Screenplay. Under it, **style-guide buttons — MLA (default) · APA ·
Chicago · AP** — are revealed, and **the selection SHAPES THE REVISE MENU** (e.g. Chicago → Footnotes
appears). **Nick's instruction: build the buttons NOW as placeholders** — *"so we don't forget to go
back to it"* — full behavior DEFERRED. **Cross-refs:** item 112 (the Revise linkage); item 87's
chooser (a third kind = a third preset); the **MLA-default ruling — SUPERSEDED as to placement:** the
buttons live **under Research in Structure**, not in the earlier dropdown location.

**→ PROVENANCE GAP CLOSED (TUTOR surfaced it; recorded 2026-09-05).** The founder sentence this item
and the DRAFT-PICKS/REVISE-REFLECTS ruling both rest on was **only PARAPHRASED on disk, never verbatim**
— *a founder ruling the record only paraphrased is a ruling the record can lose.* **Nick's words as
given during the 2026-08-26 walkthrough, verbatim:**

> Instead of 'Convert to Screenplay,' just have a button that says 'Screenplay,' one that says 'Normal'
> which is preselected unless the User started a different style of page to initiate the Page, and a
> 'Research' option. When 'Research' is selected, four new buttons should appear that say 'MLA'
> (default), 'APA,' 'Chicago,' and 'AP.' Whatever the user selects will then affect what gets displayed
> in the Revise menu tab (a Footnotes option should appear, e.g. when 'Chicago' style is selected.) We
> don't need to build all of this out yet, but I want the style guide buttons in so we don't forget to
> go back to it.

This is the primary text for item 114, for the **DRAFT PICKS / REVISE REFLECTS** ruling, and for item
87's chooser (the three kind buttons, Normal preselected-unless-otherwise-started).

**→ RULED (Nick, 2026-09-05): DRAFT PICKS, REVISE REFLECTS.** The style-guide reconciliation is
settled in Nick's own 114 words — the buttons live **under Research in Structure**, and **"the
selection SHAPES THE REVISE MENU"** (e.g. Chicago → Footnotes appears). So **DRAFT PICKS the guide;
REVISE REFLECTS it.** **TRR11's control is SUPERSEDED** — its style-authority control does not own the
pick; the pick's home is item 114's Research row, and Revise renders what that names.

## ITEM 115 — CARD TAGS & METADATA (committee) — OPENS 2026-08-26

**OPENS (Nick, walkthrough part 2, 2026-08-26).** Charter, Nick's words (the Westeros example whole,
on file at Fable's desk): **cards carry METADATA for quick lookup** — a cited source's name; a place
or character. A **"Tags" dialogue box at each card's FOOT** lists the card's linked tags; **links
between cards note their connecting tags**; and **tags are searchable FROM THE DRAFT SCREEN**,
returning every card carrying the tag *"without having to run an AI check."* **Charter posture,
verbatim:** *"devise an intuitive way for writers to be able to group information without getting too
bogged down in the logistics."* Committee.

**⚠ SUPERSEDED-INTO-165, 2026-09-19 — item 116 is ABSORBED into item 165 (THE PLAN MENU RESTRUCTURE)**
as "Organize Research → Import Sources." Kept verbatim below for the record of what it charted.

**→ SUCCESSOR, for the Journal-board import: ITEM 181 (Fable, 2026-09-19)** — recorded as 116's successor,
not as new ground.

**✓ REFINED 2026-09-19 (Fable, accepting PLAN DESK's reading): 116 is ABSORBED IN PART — two acts, not one.**
*Import Sources* (research → pages on a new board) is 165's absorption of 116's first half; **placing an image
or doc AS AN OBJECT, opened full size by double-click, is 116's original shape and SURVIVES AS 181**, which
carries the fresher founder words. The "SUPERSEDED-INTO-165" marker above is kept as written and is read as
*in part*.

## ITEM 117 — PAGE↔BOARD LINKING & THE BOARD SHELF (feature) — OPENS 2026-08-26

**OPENS (Nick, walkthrough part 2, 2026-08-26).** A **Page links to one or more Boards.** Linked
Boards render as **scrollable THUMBNAILS in the Tools Menu**; clicking one opens a **second pop-out
LEFTWARD** listing every card/doc as thumbnails, scrollable; **double-click opens the card/doc in the
same popup used on the Board** (faded ground); **EDITS SYNC BOTH WAYS.** **Sub-note (to-dos, not
now):** Storyboard/Outline boards will also display here, formatting may differ. **Cross-refs:** item
93's pairing model **folds INTO this charter**; the **menus arc owns the chrome.**

## ITEM 118 — THE BOARD INTERACTION FIX CLUSTER (fix-class) — OPENS 2026-08-26

**OPENS (Nick, walkthrough part 2, 2026-08-26).** Six board-interaction defects, one cluster:
- **(a) B/I/U completely broken in the card editor** — literal `****` / `**` / `___` markers, **NO
  styling applied** — worse than the page (where style applies under visible markers). Likely its own
  renderer path; S0 confirms.
- **(b) Cards resize ONCE** — the handle never re-arms until the writer clicks another card first.
- **(c) Cards moved to the board's edge begin to DISAPPEAR** — edge containment absent.
- **(d) Board resizing DECAYS** — works at first, then stops after a resize or as cards accumulate.
  Nick's ruling, verbatim: *"A user should be able to double-click on the board to activate the
  resizing option at any time."*
- **(e) Cards link but CANNOT BE UNLINKED.**
- **(f) The New Page Card control is DEAD — and RULED REMOVED** (replaced by item 116, Import to
  Boards).

**→ RULED DISPOSITIONS (Fable / ERRATA, 2026-09-05) — three of the cluster answered:**
- **(b) resize-once → PARKED, NOT REPRODUCED UNDER FOUNDER CONDITIONS.** The repro STAGE is recorded
  (mouse/desktop; the missing variable was board POPULATION — ~10 cards, linked pairs, cards at the
  edges). **Nick re-tests live after the ship**; it re-opens on a founder reproduction, never on
  argument.
- **(c) edge-vanish → REPRODUCED AND FIXED at the X-AXIS CLAMP.** FX17's **shared-delta shape is
  mirrored**, and the **two-axes finding** stands on the record. *(Verified by chat 1: the clamp is
  live on main — `Math.max(0, b.x + dx)` / `Math.max(0, b.y + dy)`, load-bearing by its own comments —
  and the ruled-three merge does NOT touch `BoardEditor.tsx`, so the fix landed in earlier shipped
  code, not here.)*
  **→ PRECISION, and chat 1's verification CORRECTED (Fable, 2026-09-05): (c) IS NOT FIXED ON MAIN.**
  The clamp chat 1 read on main — `Math.max(0, b.x + dx)` — is the **pre-existing LOWER-bound** clamp
  (the left/top edge). **The edge-vanish fix is the UPPER-bound (RIGHT-EDGE) clamp, and it lives in
  FIX's window offer at `829fbc7` — NOT merged, NOT shipped.** Reading "a clamp" as "the clamp"
  conflated two different bounds; the note above stands as written, corrected here. **The ledger does
  NOT claim (c) fixed until that offer merges and ships** — the disposition is REPRODUCED AND FIXED
  IN AN OFFER, pending its window merge, where this line is completed.
- **(e) unlink → RE-CLASSED: a DESIGN ADD, not a defect.** Routed to the cluster's **C4** (tags on
  cards). **Delete/Backspace is recorded as the EXISTING exit** for a selected thread — the capability
  is already there; what is wanted is a designed affordance for it.

Registry: next free **119**.

**→ S0 PASS 1 — 2026-08-28 (fix lane). TWO OF THE THREE "SMALLEST" DEFECTS DID NOT REPRODUCE, AND
NOTHING IS OFFERED AS FIXED.** The brief named (b) resize-once, (e) unlink and (c) edge-vanish as
the likely-smallest subset. Driven headlessly against the shipped bundle
(`index-CHvEOjEp.js`), mouse pointer, 1400x900, one **text** card on a fresh user board:
- **(b) RESIZE-ONCE — NOT REPRODUCED.** Resize #1 grew the card 435x87 → 525x157; resize #2, run
  IMMEDIATELY after with **no intervening click on another card**, grew it again 525x157 → 615x227.
  The handle re-armed and tracked to the new corner (631,336 → 721,406). Under these conditions the
  handle does not need re-arming.
- **(c) EDGE-VANISH — NOT REPRODUCED.** A card dragged far past the top-left edge (target 170px
  left and 130px above the canvas origin) **clamped** to (146,168) against a canvas origin of
  (146,167) and stayed rendered. Edge containment is present on this path.
- **(e) UNLINK — NOT REACHED.** The setup failed before the defect could be tested: a move-drag on
  a second card did not move it, and the double-click-then-drag thread gesture minted **no
  connection** (0 connection elements). So (e) is UNTESTED, not absent.
**THIS IS A STATEMENT ABOUT THE INSTRUMENT AS MUCH AS THE PRODUCT, and it is not a claim that
Nick was wrong.** He reported these from his own walkthrough; four variables differ between his
conditions and the probe's, and any of them could carry the defects: **pointer type** (the gesture
code has pen-specific paths and a hold-timer; the probe drove a MOUSE), **card kind** (the probe
used a `text` card — a `page-pin` card takes a different `canResize`/aspect path), **card count**
(defect (d) says board resizing decays "as cards accumulate", which points at state that one card
cannot produce), and **viewport/DPR**. The probe's own move-drag failing is direct evidence that
the harness does not yet drive this surface faithfully.
**WHAT IS OWED BEFORE ANY OF THIS CLUSTER IS BUILT:** a reproduction under Nick's own conditions —
at minimum pointer type and card kind named — because a fix built against a defect that does not
reproduce is a fix aimed at nothing. **NOTHING FROM ITEM 118 IS OFFERED**, per the brief's own
"anything not green parks with records". No product code was written for it.
**ONE THING THE PROBE DID SETTLE, worth keeping:** board `boxes` live in BoardEditor's local React
state and reach `localStorage` only on the 2s autosave or unmount, so the first probe drafted here
read `[]` and would have "confirmed" resize-once against two empty arrays. Re-instrumented to the
DOM, the same run showed both resizes working. **Any future item-118 harness must measure the
rendered card, never the stored row** — the same trap item 92 met from the other side.

**→ S0 PASS 2 — 2026-08-28: DEFECT (a), READ IN SOURCE. IT IS THREE FAULTS, NOT ONE, AND THE
CHARTER'S GUESS IS WRONG IN AN INSTRUCTIVE WAY.** The charter says B/I/U is "likely its own renderer
path". It is not: the card popup shares the page's engine correctly (`applyFormat` +
`decorateEditorFor`). The breakage is elsewhere, and it splits three ways — no browser needed for
any of this, it is all readable in the shipped source.
- **(a-i) UNDERLINE HAS NO RENDERER, ANYWHERE — AND IS OFFERED ON TWO SURFACES.** The card dock
  ships a `U` button (`BoardEditor.tsx:572`) and so does the page rail (`Sliver.tsx:361`, `:398` →
  `PageEditor.tsx:645`). Both call `applyFormat('underline')`, which writes `__word__`
  (`draftFormat.ts:33`). **Nothing renders it.** `draftDecoration.ts` contains the string
  "underline" ZERO times; `decorateInlineForCard` (`:83`) and `decorateInline` handle only `**` and
  `*`; `index.css` has `.md-bold` and `.md-italic` (`:4200-4201`) and **no `.md-underline`**. So
  underline is literal, unstyled, on the page as well as the card. This is Nick's `___`. **The
  shipped UI and the shipped renderer disagree with each other, and `draftDecoration.ts`'s own
  header says so out loud — "Bold/Italic ONLY" — above a dock that ships three buttons.**
- **(a-ii) THE RESTING CARD NEVER CALLS THE ENGINE AT ALL.** `BoardTextBox`
  (`BoardEditor.tsx:252-260`) returns `{initialText}` as a bare text node. Decoration happens ONLY
  inside the popup. So on the BOARD — the surface the writer actually looks at — every marker is
  literal and nothing is styled, bold and italic included. This is Nick's "**NO styling applied**".
  The ported-card branch (`sourceEntryId`, `:245-252`) is raw too.
- **(a-iii) B/I/U ON AN EMPTY SELECTION PRODUCE BARE MARKERS, BY DESIGN.** `wrapSelection`
  (`draftFormat.ts:56-59`) with `selected.length === 0` emits `****` and parks the caret between the
  pairs; the card register is **reveal-adjacent-to-caret**, so both marks then render VISIBLY with
  no text between them. That is Nick's `****`. It is working as specified — **and the specification
  is what reads as broken**: the writer clicks B meaning "type bold from here" and receives four
  asterisks. Worth a ruling, not a patch: this is a design report wearing a bug's clothes.
**WHAT THIS CHANGES ABOUT THE FIX.** (a-ii) needs no ruling — FX5 S6's own recorded verdict already
governs it ("asterisks visible on a card is a bug, not a style choice — the popup shows words, not
syntax"), and that argument applies with MORE force to the resting card than to the popup it was
written for. The repair is one call: render through `decorateMarkdownForCard(text, null)`, whose
null caret collapses every marker (`md-mark-hidden`) and leaves styled words. **One risk to prove,
not assume:** cards auto-size from the rendered DOM's `scrollHeight` (`measureRef`), and collapsed
marks are `font-size:0`, so decorated text measures SHORTER than raw — card heights will move, and
the harness must check that before this is offered.
**(a-i) NEEDS A RULING BEFORE IT IS BUILT, AND I AM NOT TAKING THE CHOICE.** Two lawful repairs
point opposite ways: **retire the U buttons** (honour the frozen Bold/Italic set the decorator was
written to) or **give underline a renderer** (honour the UI that has been shipping to the writer).
Nick named U as broken, which leans toward the second — but the frozen-markdown-set ruling is a
standing design ruling and a fix lane does not unfreeze one on its own initiative. **Routed to
Fable.** Whichever way it goes, it is one change in the SHARED engine and it lands on the page and
the card together — class-over-instance, not a board-local patch.

**→ BUILT AND OFFERED — 2026-08-28: (a-ii) ONLY. `ae1f600`, branch `fix-ab2-repoint`, offer doc
`docs/wrizo-alpha/offer-item118-a2-2026-08-28.md`.** One file, one JSX element: `BoardTextBox` now
renders through `decorateMarkdownForCard(initialText, null)` instead of returning `{initialText}`
raw. No new renderer — the popup's own engine, with a null caret, so nothing is adjacent to
anything and every marker collapses. Governed by FX5 S6's existing verdict; **no ruling taken**.
`dangerouslySetInnerHTML` is safe on the same grounds as `decorateEditorFor` (every slice through
`escHtml`; the engine emits only its own `<span class="md-*">`). Storage untouched and ASSERTED —
marks collapse via `font-size:0`, never `display`/`visibility`, so `textContent` still carries the
stored bytes; the check exists so a future "simplification" to `display:none` fails loudly in the
harness instead of quietly in a writer's saved words. Card heights cannot shrink (the measure
effect is one-directional) — asserted, not argued.
**NEW HARNESS: `apps/desktop/scripts/harness/item118.mjs`, 6 checks. Suite files 60 → 61.**
**FALSIFIED FIRST** against the reverted product at the same build: `ITEM118 VERIFY: FAIL — 3/6
failed` — the three DEFECT assertions, while the storage invariant, the no-collapse guard and the
popup regression passed before AND after (they are guards, not defect claims; a guard that only
passes after the fix proves nothing). Fix restored: `PASS (6 checks)`.
**THE HARNESS ASSERTS NOTHING ABOUT (b), (c) OR (e)** — deliberately. They did not reproduce, and a
harness that "passes" against an unreproduced defect is worse than none.
**DELIBERATELY OUT OF SCOPE, NAMED NOT SKIPPED:** `BoardPinBox` and the ported-card branch render a
`notecardExcerpt` title+excerpt — a derived SUMMARY of a page, not the card's own words. Whether a
summary carries styling is a design question. **Owed follow-up.**
**STANDING AFTER THIS:** (a-i) and (a-iii) ROUTED TO FABLE for rulings; (b), (c), (e) PARKED
UNBUILT; (d) not reached; (f) already ruled removed. **The single cheapest unblock for (b)/(c)/(e)
is one line from Nick naming the POINTER TYPE and the CARD KIND he was using.**

**-> S0 PASS 3 + BUILT - 2026-09-05, ON NICK'S OWN STAGE.** The repro line arrived
(relayed 2026-09-02, screenshots 2026-08-26): **MOUSE, desktop** - so pointer type was never the
missing variable. **Board POPULATION was**: ~10 text cards in two columns, multiple LINKED pairs,
cards near the canvas edges, and both card-resize and BOARD-resize in play. Staged exactly, with
two setup failures from pass 1 fixed by reading source rather than retrying: connections are minted
by a **double-click on the brass HANDLE** of a selected card (FX4 S6), not a card-to-card drag -
which is why pass 1 minted zero - so the stage seeds `kind:'connection'` boxes directly; and
"board-resize in play" is a persisted `board-meta` box carrying `canvasW`/`canvasH` (FX4 S4).

**(c) EDGE-VANISH - REPRODUCED AND FIXED. PASS 1'S "NOT REPRODUCED" WAS A WRONG ANSWER, and its
reason matters more than the fix:** pass 1 dragged toward the **TOP-LEFT**, the corner that has
always clamped (`Math.max(0, ...)`), so it "proved" a containment that does not exist on the other
side. On the populated stage a card dragged 900px right hung **750px PAST the canvas**, width
unchanged at 1500.
**THE TWO AXES ARE DIFFERENT STORIES AND WERE NEARLY FILED AS ONE.** Re-measured per axis with the
canvas re-read AFTER each drag: the **right** edge cannot grow (`pageWidthPx`) and the card escaped;
the **bottom** GREW to fit (**canvas 1455 -> 2070px**, card contained at `overBottom -120`) and is
working as designed. Reporting them together would have produced a clamp that **froze the growing
canvas** - a regression wearing a fix's clothes.
**THE REPAIR IS FX17 S3'S OWN SHAPE ON THE AXIS IT SKIPPED** - that slice hard-stopped the BOTTOM
and named the gap in its own first sentence (*"the way the x-axis's own `Math.max(0, ...)` does"*).
Clamped on the SHARED delta so a multi-card selection holds its shape; floored at 0 so a card
already outside is never yanked back. A stop, never a correction. **750px -> 0.**
`item118.mjs` **6 -> 10 checks**; two of the four new ones assert the fix did NOT over-reach.
**FALSIFIED: 1/10 failed**, exactly the escape check - the guards passed both ways, as guards must.

**(b) RESIZE-ONCE - PARKED: NOT REPRODUCED UNDER FOUNDER CONDITIONS, STAGE RECORDED.** Three shapes
on the full stage: a plain card twice, a **LINKED** card twice, and a card resized after two prior
resizes. Every one: handle re-armed, second resize grew the card (510x195 -> 580x245 -> 650x295).
**Nick re-tests live after the ship; the stage above is the setup to start from.**
**A NEAR-MISS RECORDED BECAUSE IT WOULD HAVE BEEN A FALSE POSITIVE:** the first populated run
reported *"NO HANDLE after select"* for all three shapes, which reads exactly like (b) reproducing.
It was the probe - `BoardEditor` sets `selectedId` on **pointerdown**, and the probe dispatched a
plain `click`. Real pointer events showed the handle arming every time. **A driver can lie by dying
OR by doing nothing.**

**(e) UNLINK - RE-CLASSED TO A DESIGN ADD; ROUTES TO THE CLUSTER PASS'S C4. No new item number.
NOTHING BUILT.** Measured: clicking a thread selects it (`data-selected="true"`), **Delete/Backspace
removes it** (connections 3 -> 2), and there are **ZERO affordances** - no button, no menu item,
nothing naming unlink anywhere, `buttonsInsideSvg: 0`. **The mechanism exists; the affordance does
not.** Nick's "cards link but CANNOT BE UNLINKED" is accurate from the writer's side because there
is no way to discover it. **Delete/Backspace is recorded as THE EXISTING EXIT**, so C4's work is
*"make the gesture visible,"* not *"build removal."*
**THE SAME GAP FROM TWO SIDES:** the connections `<svg>` is `aria-hidden="true"` - threads are
invisible to assistive technology AND undiscoverable to sighted writers.

**(d) BOARD-RESIZE DECAY - still NOT REACHED.** Out of this window's scope.

## ITEM 119 — THE MIRRORED HANDS (design-class; the Counsel mirrors the Desk, both anchored to the writing surface) — OPENS 2026-08-31

**THE MIRRORED HANDS RULING (Nick, 2026-08-31)** — supersedes **FX18 S2 regime (3)** for the Tutor
panel; **E2 resolves INTO this.** Nick's words, verbatim:

> "I want the tools menu pop-out and the Tutor interface pop-out to be exactly mirrored to each other
> and both anchored to any Page, Board, or Card on which the User does any kind of writing."

**THE CHARTER, three faces:**
- **SYMMETRY** — the Counsel's geometry, animation, anchor, and coexistence behavior **exactly mirror
  the Desk's** (the tools hand). Two hands, one grammar.
- **ANCHORING** — both hands attach to the **WRITING SURFACE** — page paper, board canvas, opened
  card — **not the screen.**
- **COVERAGE** — **every surface that accepts writing carries both hands**, the opened-card popup
  included.

**Design-class WITH KNOWN BUILD WEIGHT:** the **canvas-scrolls-inside-a-fixed-frame** finding means
surface-anchoring on boards needs real plumbing — the measurement is on record at **menus-errata**.

**BINDING INPUTS:** the **drawer coexistence law** (both-open only when the surface has room; graceful
yield); the **announce-from-effect invariant**; **item 83's geometry laws**; and **item 117's
board-shelf chrome** — the two **must be designed together, one charter pass covers both.**

Registry: next free **120**.

**→ 115 / 117 / 119 CHARTERED AS ONE CLUSTER — the connected-board cluster (Fable's desk, 2026-09-02;
pass beginning).** One system in three numbers: **115 the DATA** of connection (tags), **117 the
GEOGRAPHY** (the board shelf), **119 the GRAMMAR** (mirrored hands) — designed together in one full
committee double-pass, output one design document with a ticketed build order to Nick for his word.
Charter: `docs/wrizo-alpha/cluster-charter-tags-shelf-hands.md`. Item 116's import mechanics ride
BEHIND the cluster (its own small charter once the shelf exists). *(Committed post the roster stamp,
batched with the MENU desk's item-83 errata build brief — `docs/menus/item83-errata-build-brief.md`,
AUTHORED BY THE MENU DESK, committed to main by chat 1 so the errata builder can launch.)*
**→ BINDING INPUT RATIFIED (Nick's word, 2026-09-05): THE 1100 ANCHOR.** The **29.7px dock overhang at
the frame's MINIMUM width** — pre-existing in EVERY mode, pinned as 112-A's baseline — is CONFIRMED
among the 115/117/119 cluster pass's binding inputs. Ratified.
**→ RULED (Fable, 2026-09-05): THE PROBE'S WIDTH MATRIX GAINS 1100.** The frame's MINIMUM width joins
the probe's width matrix as a **STANDING member** — *an instrument that never visits the width where
the layout law bites cannot certify the law.* Small probe amendment (MENU's instrument); **rides the
next probe touch**, and stands as a **BINDING NOTE for the 115/117/119 cluster pass.**
**→ PASS DRAFTED (Fable's desk, 2026-09-05): CANDIDATES C1–C6, three questions held for Nick.** The
committee pass is on disk — `docs/wrizo-alpha/cluster-pass-tags-shelf-hands.md`. **STATUS: CANDIDATES
ONLY**, output to Nick for his word. The cluster's law: **TAGS ARE NAMES, STRUCTURE COMES FROM LINKS**
— search is LOOKUP, never inference (Nick's "without having to run an AI check" read as architecture);
no tag types, colors, required tags or hierarchy; tags do NOT reach the Tutor in this pass (deferred to
item 108 by architecture). **Ticketed order:** **C1** the mirror as ONE component (one drawer, a side
prop — fade/slide/announce/coexistence shared by construction) · **C2** surface anchoring (paper /
board WRAP / card popup; closes the −29.7px overhang at 1100) · **C3** hands on the card · **C4** tags
on cards (strings in `entry.boxes`, ZERO schema, local census) · **C5** the shelf (a page's shelf = its
plan board + every board pinning it — the link already exists, zero schema) · **C6** find from Draft.
**Item 116 rides BEHIND C5** as its own small charter. **112-B DISSOLVES INTO C1+C2** — Revise's hands
are the same hands — pending Nick's word. **HELD FOR NICK:** Q1 linking = pinning? · Q2 confirm the
tags/Tutor deferral to item 108, or charter it now · Q3 Find's home = Draft's existing Find section?
**→ AMENDED (Fable, 2026-09-05): C2's INPUT IS THE MEASURED TRIO.** ERRATA's probe at 1100 measures
the overhang PER SURFACE, not as one figure: **prose −29.69 · screenplay −38.00 · board 0.00 (flush).**
C2 (surface anchoring) is specified against those three; the single "−29.7px" above is the PROSE row
only — kept as written, corrected here.

**✅ THE PASS IS RATIFIED (Nick, 2026-09-05), and the three held questions are ANSWERED:**
- **Q1 → PINNING.** Linking IS the existing pin (reuse, zero schema), as the pass leaned. **AND a new
  design arc opens with it: the PAGE/PLAN WORKFLOW arc at MENU — three mockups, DOUBLE PASS, under a
  MINIMUM-SETUP LAW.** **C5 (the shelf) and C6 (find from Draft) WAIT ON IT** — the geography is not
  built until the workflow that uses it is designed.
- **Q2 → CHARTER IT.** Tags DO reach the Tutor: it becomes **item 108's FIRST REQUIREMENT**, chartered
  at **TUTOR**. (This lifts the pass's architectural deferral — the wire question is answered by
  chartering it, not by postponing it.)
- **Q3 → FIND LIVES UNDER THE TUTOR'S COMPOSER** — **local, ZERO-NETWORK.** (Supersedes the pass's
  "Draft's existing Find section" lean: the door is the composer, and the no-wire posture is explicit.)
  **→ TUTOR'S FIND DESIGN PASS (FN1–FN8) RATIFIED (Fable, 2026-09-06)** — the pass that answers Q3.
  **Chat 1 merges its branch tip when TUTOR reports it** (verified per habits as usual); **Nick's words
  on the PLACEHOLDER and on SCOPE append** to that record when it lands.

**112-B DISSOLVES into C1+C2 — CONFIRMED by Nick's walk** (see the walk verdicts above): the two hands
read as one grammar, so Revise's hands are built once, as the mirror component.

## THREE RULED ITEMS — BUILT, RULED, OFFERED — 2026-09-05 (errata lane; branch `ruled-three`)

**OFFERED, NOT MERGED.** Full record: `docs/wrizo-alpha/ruled-three-offer-2026-09-05.md`. Branched
from `origin/main` @ `7d7f06f`. **`ad76e42`** (sub-label) · **`2fc7481`** (probe gains 1100) ·
**`1bbf465`** (item 109's gate) · **`40aae87`** (the AST guard) · **`d7c0e1a`** (a stray `.bak`
removed) · **`5f941dc`** (this record). **All four follow-up rulings ratified; none required a
code change** — they rule on findings the build had already surfaced.

**BOTH SETTINGS CLEAN, 71/71 each, one tree, neither stamp dirty; parked ran `--no-rebuild`
against the byte-identical bundle:**

```
SUITE RESULT: CLEAN - tree=d7c0e1a bundle=index-BxYTLPxH.js/557021b
SUITE RESULT: CLEAN - tree=d7c0e1a bundle=index-BxYTLPxH.js/557021b NO-REBUILD
```

69 files became **71**; both new ones are the cheapest in the suite — `hooks-order-ast.mjs` **1s,
no browser**; `item109.mjs` **11s**. Both **park nothing and say so in words**: neither supersedes
an assertion.

**(1) THE SUB-LABEL — `revise` → `mark`. SCOPE ACCEPTED AS DISCLOSED, NOT AMENDED.** Ruled: *the
shared MODES table is the truth and QuickSprint's Draft IS Draft — "revise" was equally false
there.* So the change reaches QuickSprint's RENDER while `QuickSprint.tsx` stays byte-identical, and
no per-surface prop was invented to keep the falsehood on the surface that had it. Two things stay
on the record: the string is **not in the lexicon** (inline in `MODES` beside three equally-inline
siblings), and "one line" and "reaches two surfaces" are both true while only the first is obvious.
Nothing parked — no harness asserts any sub-label.

**(2) THE PROBE AT 1100 — AND THE TRIO THAT CORRECTS THE CLUSTER PASS.** The frame's MINIMUM width
is now a standing matrix member (*an instrument that never visits the width where the layout law
bites cannot certify the law*). It bites unevenly: **prose −29.69px · screenplay −38.00px · board
0.00px flush**, each reproduced twice. **RULED: "pre-existing in every mode" holds as a CLASS and
fails as a NUMBER — and the board being FLUSH is the EXISTENCE PROOF of C2's target state.** ►
**BINDING-INPUT AMENDMENT (chat 1 records): C2 designs against the MEASURED TRIO, not 29.7.** C2 is
therefore closing a gap, not inventing a geometry. The KNOWN instrument is ruled *"exactly the
right one"*: keyed to **surface + width + check + the MEASURED PIXEL VALUE** within ±0.75px, so
drift, a partial fix, **or a full one** all re-red, and the owner clears the entry in the same
change that clears the defect. **Probe 62/66 green, 4 KNOWN (owned), 0 RED** — 16 new checks, four
findings that were always true and never visible.

**(3) ITEM 109 — THE GATE, AND THE MECHANISM THE SAGA LACKED. BOTH CORRECTIONS ACCEPTED.**
(a) The gate asserts **BG1's beginnings row, not the sleeping F6 invite** — *asserting a retired
behavior would gate the past*; FX15 (the Quiet Page) put the invite to sleep by default, measured
absent on a fresh profile while the beginnings row is present. (b) ► **CHARTER AMENDMENT: the
load-bearing property is the COLD DOCUMENT LOAD.** `app.goto()` navigates to a URL differing only
in its HASH, which is a SAME-DOCUMENT navigation — proven with a sentinel planted on `window` that
**SURVIVES** it. Ten files reach that door and none has ever mounted the app at it, which is exactly
why a mount-time fault shipped green three times. Ruled *"the mechanism the whole three-reopen saga
lacked"*; **headful stays an honest opt-in.** IT CAN FAIL, demonstrated: against a deliberately dead
door (an origin serving a bare `<div id="root">`) the gate fails **6/9** with `paper:null`,
`rootKids:0` — the exact tree-blanking signature. `WS_HEADFUL=1` and `WS_TARGET_URL` are real and
**verified** (the headful run passes 9/9 and records `headful:true` on its own face), neither
default. No defect was found that reproduces headful and not headless, and none was claimed.

**(4) THE AST HOOK-ORDER GUARD — REGISTERED as *the discriminator law applied to a guard about
guards*.** It nearly shipped as a decoration: the first run read `arrowForms: 0` and a clean census,
which looks like success and is not — **both blind spots are EMPTY in the tree today** (the line
scanner's "exactly one arrow definition" is `const Crumb = (<div …>)`, a JSX ELEMENT, not a
function), so the census exercises NEITHER new path and would read clean whether the guard worked or
did nothing. Four fixtures make it real: the ARROW shape flags (`Panel`/`useState`, arrowForms 1),
the MULTI-LINE-return shape flags (`Surface`/`useEffect`), a clean control stays 0 (without it a
detector that flagged everything would pass), and a nested-CALLBACK control stays 0 (one verdict,
one claim). Census **157 components/hooks across 150 files, zero violations**; TypeScript was already
a devDependency so the parser cost no new one. `hooks-order.mjs` untouched and still passing —
additive, nothing parked; if the two ever disagree, that disagreement is itself a finding.

**NOT DONE, deliberately:** no fix to the 1100 overhang (ruled out of scope, owned by the cluster
pass; reported, not gated); no per-surface sub-label prop; no suppression beyond the keyed,
measured, drift-sensitive one; no merge and no deploy.

## ITEM 120 — R6 BIRTH-FROM-DEFAULTS NEVER REACHES THE UNBORN ROUTE (fix-class) — OPENS 2026-09-03

**OPENS (Fable, from the errata wave's measurement, 2026-09-03).** R6's **birth-from-defaults** — the
page-defaults COPY at creation (M2's ruling) — **does NOT reach the UNBORN route**, the ordinary way a
page is made. **MEASURED by the errata lane, not read:** M2's own ruling is bypassed on the ordinary
birth path. **Pre-existing** — outside the errata wave's brief, so surfaced not fixed there (see the
errata records above: *"► SURFACED, NOT FIXED — R6's BIRTH-FROM-DEFAULTS DOES NOT REACH THE UNBORN
ROUTE"*). **Fix-class, owed to the next FIX window.** The outdent partner (E3's SEAM 1) and the
Screenplay-collision seam remain **HELD FOR NICK** (recommendations on file in the errata offer;
neither blocked this merge). Registry: next free **121**.

## ITEM 124 — THE BOARD HAS NO TEXT OF ITS OWN (fix-class) — OPENS 2026-09-07

**OPENS (Fable, 2026-09-07).** Retire **the board's own text leg on the Tutor wire** — **BD4's census
found it rides today.** Under the three-space canon a board is a container and holds no writing, so
**the Counsel on a board reads the CONTAINED CARDS**, never a board-level text of its own.

## ITEM 127 — THE TYPED FACE, AND THE FREE WRITE MENU ROSTER — OPENS 2026-09-07

**OPENS (Fable, 2026-09-07).** Free Write **"both acts like a typewriter and looks typed"** (Nick) —
**a typewriter FACE for Free Write's text, PER-THEME** (Plateau's default a monospace typewriter);
**the theme arc supplies the faces.** **THE TYPED FACE APPLIES TO TYPEWRITER *ON* ONLY; with
Typewriter OFF the page uses its own chosen face.**

**✗ WITHDRAWN 2026-09-19 (Fable named the wrong document): item 127 has NO Draft typewriter clause and
STANDS.** The marker below is withdrawn as to 127. The rulings item 171 supersedes are **FX2 S2 and the
doorway wave's clause 3** — marked at clause 3 in this file. Item 171's new condition on Free Write's
toggle (no ink) is recorded at 171, not as a supersession of 127. The marker is kept as written, for what
it said and why it was wrong.

**⚠ SUPERSEDED IN PART 2026-09-19 by ITEM 171 — the roster line's `Typewriter on/off` is now AVAILABLE ONLY
ON A TEXT PAGE WITH NO INK** (selecting Ink deactivates it; any ink on the page forbids reactivating it).
The roster below is kept as written. *(Chat 1 could find no separate "typewriter can be turned off"
clause for DRAFT in this item's text — see *ITEM 171* for exactly which rulings it supersedes.)*

**FREE WRITE MENU ROSTER, ruled (final form, after Nick's confirm):**
**Typewriter on/off · when OFF, B/I/U + FONT · INK — nothing else.**

**THE FONT QUESTION — RAISED AS A CONFLICT, RESOLVED BY NICK THE SAME DAY.** Chat 1 refused to record
the roster's first form as *"ruled"* because it placed **FONT inside Free Write** against a **standing
law** carrying Nick's own reason. **Nick's confirm (2026-09-07): B/I/U + FONT in Free Write "only
when Typewriter is OFF" — "yes".** **The analog law's FONT clause is NOT REVERSED; it is SCOPED**, and
is **parked in the immutability form beside the law itself** (see the band). **The resolution is the
point: the conflict was surfaced, not smoothed over, and the founder settled it in one relay.**

## ITEM 110 — COUNT +1 (the menus downloads) — 2026-09-07
History of ITEM 110: [2026-08](ledger/2026-08.md) <!-- c13-3 -->

**Five untracked docs** landed in the primary checkout's `docs/menus/` (Nick's downloads from the
MENU desk: the Ink pass, its three mockups, `item121-ink-build-brief.md`) **during an in-flight
deploy.** **Same mechanism as every prior item-110 stray: bytes arriving in the shared staging
checkout by a route that is not a merge.** Fable **enumerated and authorized** them for
tree-clean-at-upload; **chat 1 instead RECONCILED them away before the upload** — each was
**blob-identical (md5) to what CC-MENU landed at `2b8e5b4`**, so they were **duplicates**, deleted,
and local `main` fast-forwarded so the same bytes ride **TRACKED**. **The tree went BARE rather than
ENUMERATED — strictly better under the clean-tree law.**

**A SECOND DOOR, NAMED: `2b8e5b4` WAS PUSHED STRAIGHT TO `main` BY CC-MENU.** **Fable's standing
restatement, on the record: CC lanes push their BRANCHES; merges to `main` are chat 1's, EVEN FOR
DOCS — and `main` MUST NOT MOVE UNDER A DEPLOY.** It was harmless **only** because it was **docs-only
and a true fast-forward**, both of which chat 1 **verified before continuing, not after** (`apps/`
untouched; `6d7cdec` an ancestor). **The verification is the reason it is a note and not an
incident.**
## ITEM 128 — THE ANCESTOR-WALK INVARIANT (charter amendment) — 2026-09-07
History of ITEM 128: [2026-09](ledger/2026-09.md) <!-- c13-3 -->

**The charter gains: AN ANCESTOR WALK AT EVERY WRITE.** A board is a **recursive container**, so
without it, nesting A into B and later B into A admits a **CYCLE** — and every reader afterward
(rendering, membership, the Counsel reading contained cards) either **loops forever or silently
truncates.** **Checked at WRITE time, not read time: a cycle admitted once is a cycle every
traversal must defend against forever.**

## TOOLS TAKES ITEM 130 — 2026-09-09
History of ITEM 130: [2026-09](ledger/2026-09.md) <!-- c13-3 -->

**TOOLS owns item 130** (the cascade strip's unreachable right ~54% — **`DeskFrame.tsx` is its
territory**) **and the narrow shell's "INK" → "Pen" rename.** **The `item121-ink` branch belongs to
the INK lane; TOOLS does not continue it.**

## ITEM 131 — THE PW1 ERRATA (three, founder-confirmed live) — OPENS 2026-09-09

**BOARDS CONNECTED IS FOUNDER-CONFIRMED LIVE** at **`39eacae` · railway `479adc19`.** Nick walked it
on production and returned **three errata.** **Fix-class, PW1's own errata branch, and it takes the
box AFTER FIX** in the standing order.

**(a) CONDITION-BOARDS ARE LISTED AS CONNECTIONS — A CANON VIOLATION, and the most serious of the
three.** The three-space canon already rules, on this ledger: **"Shelf and Trash are displays of a
CONDITION (loose; deleted), NOT places."** The Plan panel's subject is **the containers that HOLD the
page** — so a condition can never appear there. **This is not a rendering bug; the panel is answering
a different question than the canon asks it to answer.**

**✓ RELEASED 2026-09-22 — Nick's 3C: reading (a) PREVAILS IN SUBSTANCE** (rows, not arrangement). This item's
text and the arrangement law below are RELEASED from founder review and stand as ratified. See *3C — SHELF
AND TRASH AS SORTABLE ROWS*, below.

**⚠ UNDER FOUNDER REVIEW 2026-09-19 — Nick's new ruling *"Shelf and Trash should be Default Boards"*
(Fable's reading; verbatim pending) may reverse the ruling below.** The text below is held INTACT; see
*SHELF AND TRASH AS DEFAULT BOARDS*.

**NICK'S RULING ON (a), and it names TWO surfaces, not one:** **the Shelf is NEVER shown as a board.**
**Condition-boards are excluded from "Boards connected" AND from the Structure lens's connection**
**line.** **RULED — errata #1 proceeds as ordered.**

*(The second surface is the part a fix scoped to the reported symptom would have missed: the erratum
was walked on the Plan panel, but the same wrong membership feeds the Structure lens. **The canon is
about what a condition IS, so every surface that answers "which containers hold this page" inherits
the exclusion.** A builder fixing only the panel would ship the violation again through the lens.)*

**(b) STALE NO-PROJECT COPY.** Superseded wording surviving on the no-project path.

**(c) A MEANING-CHANGING CRUMB TRUNCATION.** **The distinction is the whole erratum: a truncation that
ELIDES is a cosmetic limit; a truncation that CHANGES THE MEANING is a defect.** The crumb tells a
writer where they are, and a location that reads as a different location is worse than no location.

**WHY THE SUITE DID NOT CATCH (a), recorded plainly rather than excused.** It passed `pw1.mjs`'s 33
checks, both legs of a merge suite, a deploy pair, and Fable's review at the load-bearing hunks.
**None of that could have caught it: no check encodes "the Shelf is not a place."** The harness
verifies BEHAVIOUR — that the listed boards render, persist and route — and the panel did all of that
correctly **with the wrong members in the list.** **A canon violation is a claim about MEANING, and
meaning is exactly what a green suite cannot certify.** This is the same shape as item 130, where
every harness clicked a control that no human pointer could reach: **the instrument answered the
question it was asked, and the question was not the one that mattered.**

**THE FOUNDER WALK REMAINS THE ONLY INSTRUMENT FOR THIS CLASS.** Item 118 (c), item 130 and now
131 (a) were each found by a person using the product, and each had passed everything else.

**CARRIED, NOT CLOSED: the FRAGMENTS DUPLICATE OBS still stands.** It survives this ship unresolved
and is not folded into these three.

## BAND — THE BOX IS HELD BY A RUNNING SUITE, NOT BY AN ANNOUNCEMENT — 2026-09-13

**An announced turn NOT BEGUN yields to a lane that is READY.** **Re-announce the yielded turn when
that lane asks for it.**

**THE CASE THAT EARNED IT:** FIX's turn was announced at the Batch One stamp and **never started** —
no `133`/reveal/naming branch reached `origin` at all — while **TOOLS sat ready at `cd37c03`, already
merged onto `main`.** **An announcement is a grant, not a lock**, and a grant nobody has acted on
should not idle a free box.

*(Note what this does NOT loosen: the turn still comes BY ANNOUNCEMENT, never by quiet — a ready lane
asks and is granted, it does not simply take. The rule decides WHO may be granted a free box, not
whether a grant is needed.)*

## ITEM 136 — S0 ACCEPTED AS THE SCHEMA PLAN — 2026-09-13
History of ITEM 136: [2026-09](ledger/2026-09.md) <!-- c13-3 -->

**ACCEPTED for Fable review AT ITS BATCH:** **`title` text, NULLABLE, NO DEFAULT** · **boot-time
add-column (THE TENTH)** · **four server whitelist edits** · **SQL `null` → JS `undefined`** · **LWW
unchanged.**

**THIS IS A SCHEMA ADDITION AND IT CARRIES THE STANDING SCHEMA LAW: it STOPS for Nick's word.** Its
own batch, Fable review scope, and the STOP is structural — nobody has to remember it at build time.

**RULED BY FABLE, FLAGGED FOR NICK'S VETO: (4) = (a).** **An empty commit UNSETS `title` and the
STAND-IN RETURNS; WHITESPACE-ONLY IS EMPTY.** **The stand-in IS `boardName()`'s rule — first non-empty
line, trimmed, 60 cap — ONE FUNCTION for pages and boards.** *(That single-sourcing is what makes the
thirty derivations tractable, and it is `one fact, one derivation` applied before the field exists.)*

**KNOWN LIMIT — TO BE STATED IN 136's OFFER, NOT GUARDED: a pre-136 tab that pushes a record after the
deploy NULLS ITS TITLE.** **The app is served fresh on every load**, so the window is narrow. *(Stating
a limit instead of guarding it is the right call when the guard would cost more than the exposure —
but it only works if the limit is WRITTEN DOWN, which is why it rides the offer.)*

## ERRATA — WAVE 2's PAIR IS ITEM 139's FIRST LIVE PROOF — 2026-09-15
History of ITEM 139: [2026-09](ledger/2026-09.md) <!-- c13-3 -->

**Pair at `ad8b55d`, pre-flight ZERO, quiet box, token `errata-wave2-20260915`.** **It rides 55 MIGRATED
FILES, m1's park and its successor** — **and it is the first pair to run with `WS_BOX_TURN` enforced in
`withHarness`.**

**RECORDED IN ADVANCE, AS BEFORE: if this pair reds IN THE RUNNER rather than in the code, it is THE
RUNNER's red — diagnosed as such, not charged to the wave.** *(Naming it beforehand is what stops an
instrument's defect being billed to whoever happens to be holding the box when it fires.)*

**ON ERRATA's STAMP: INK's B6 announcement, pre-committed — no ask.**
## ITEM 142 — STYLUS PAST THE PAPER'S EDGE — OPENS 2026-09-16

**OPENS. ORIGIN: item 126's offer.** **The harness CANNOT drive a pen beyond the sheet, so the
lost-gesture class is UNPROVEN FOR STYLUS.** **ROUTED TO NICK's TABLET SITTING.**

*(The mouse half is proven by five checks and a mutation test; the stylus half is proven by nothing,
because no instrument in the house can reach it. This is the founder-sitting class again — a gap no
suite can close — and it is named now so the stylus is not assumed to share the mouse's verdict.)*

## ITEM 108 — NICK'S RULINGS ON THE FOUR QUESTIONS — 2026-09-16
History of ITEM 108: [2026-08](ledger/2026-08.md) · [2026-09](ledger/2026-09.md) <!-- c13-3 -->

**✅ PRIMARY TEXT RECEIVED 2026-09-16 — Nick, VERBATIM. It REPLACES the summary below, which is kept
only as the record that the entry carried a summary for a time:**

> 1. Hold confirmed 2. Since Cards can be made into any size, have Card thumbnails match the
> proportion of each card individually. 3. Accepted 4. Skip it, but one small change to the Card tools
> menu: Instead of a heading that says 'Tags,' make the 'Add a Tag' button a '+' sign, and add a
> '-' that will 'Remove a Tag.' And add a third option that shows the list of existing tags in a
> scrollable list. These options should exist for every tool strip menu (Page, Card, Board)

**SUPERSEDED MARKER, kept:** **⚠ PRIMARY TEXT NOT IN CHAT 1's BLOCK.** Fable's relay states Nick's four rulings are **in the PLAN
desk's block, verbatim**, to be recorded as primary text there. **What reached chat 1 is FABLE's
SUMMARY, recorded below AS a summary.** **The verbatim text lands with the PLAN desk's offer; until then
this entry carries no founder words.** *(Recorded this way rather than paraphrased into quotation
marks, because a summary set in quote-marks is indistinguishable later from the founder's own text.)*

**RECORDED BY SUBJECT, NOT BY NUMBER.** The questions reached Nick numbered one way (hold-vs-reflow ·
card silhouette · FN1's source list · mockup C) and the rulings came back labelled Q-1, Q-3, Q-4 and
"mockup C" — **no Q-2, and the card question now carries the number 3.** **A number that resolves to a
different question in each document is a landmine; the subject is not.**

**FABLE's SUMMARY:**
- **BOARD FILTER — HOLD.** Cards **hold position** under a filter; they do not reflow.
- **CARD THUMBNAILS MIRROR EACH CARD'S OWN PROPORTION.** **An AMENDMENT to the thumbnail law, NOT an
  exception:** the canonical shapes are RULED (**board wide, page tall**), and **a card has no canonical
  shape because the writer chose it.** *(An exception would say "cards break the law." An amendment
  says the law was always about kinds whose shape is fixed by the house — and a card's shape is fixed
  by the writer, so honouring it IS the law.)*
- **FN1's SOURCE-LIST SHAPE — ACCEPTED.** **FN1 holds UNCONDITIONALLY today**, and **a remote source
  arrives as a CONSENTED CHANNEL** — the pattern FN8 already set.
- **MOCKUP C — SKIPPED.**

## ITEM 143 — CHAT 1's TWO FINDINGS RATIFIED INTO IT — 2026-09-16
History of ITEM 143: [2026-09](ledger/2026-09.md) <!-- c13-3 -->

- **THE "Tags" HEADING MAY NOT EXIST IN CODE.** **The brief FINDS it before retiring it**; if it lives
  only in a mockup, that part is **pure addition**. **`pageFaceAddTag: 'Add a tag'` is the term to
  build on.**
- **TAG ADD/REMOVE IS WRITTEN FOUR TIMES OVER** (`BoardEditor`, `ScriptEditor`, `JournalEntry`,
  `PageEditor`) **and is MERGED INTO ONE HANDLER as part of 143** — **the `boardName` precedent**; the
  alternative is building three controls four times.

## ITEM 147 — THE PARK COUNT AS A CHECK — OPENS 2026-09-16

**OPENS. ROUTED TO ERRATA.** It carries three things:

**(1) ITEM 87's LATENT DEFECT — confirmed by chat 1 at the line, and sharper than "hardcoded."** The
file's parked verdict line reads:

> `ITEM87 PARKED: PASS (0 checks) — ... item 87 parks nothing ... The empty list is the evidence, not an
> omission.`

**— while the file RUNS FOUR `pok()` CALLS.** The prose was TRUE when written; **four parks were added
later (clause 1, 2026-08-17) and the summary was never updated.** **It now asserts its own emptiness AS
EVIDENCE over a list that is not empty.**

**WHY IT CANNOT REPORT A FAILURE:** the runner reds a file ONLY on a verdict line matching `/\bFAIL\b/`,
a non-zero exit, a timeout, or no verdict. **A verdict line that always says PASS can never match.** The
file DOES dump the four checks' real `pass` values as JSON just above — **so a failing park would be
PRINTED and never COUNTED.** **All four pass today: LATENT, not active.**

**(2) CD2's 13 → 10, EXPLAINED.** **(3) THE 17 FILES THAT PRINT NO PARKED LINE, made distinguishable
from files that genuinely have nothing to park.** *(A silent file and an empty file are identical in a
log — the no-blank-stamp law, one level down.)*

## ITEM 148 — ERRATA's SURVEY WIDENS THE GAP — 2026-09-16
History of ITEM 148: [2026-09](ledger/2026-09.md) <!-- c13-3 -->

> *Epigraph: the guard's own author wrote a seam the guard cannot see.*

**THREE AXES, NOT ONE:** the gap runs along **VERB** (only four matched), **FILE** (the guard opened ONE
file) and **SHAPE** (a namespace's verb lives on its member). **41 seams across 23 files — the guard read
ONE of the 23.**

**`wrizoBible` FOUND UNWRAPPED, writing through `saveProject` from a file the guard never opened.**
**`wrizoPairing` AND `wrizoBible` ARE BOTH NOW WRAPPED.** *(chat 1's namespace catch — the verb on the
member — is carried in 148.)*

## ITEM 149 — THE PARKED-RECORDS AUDIT IS OUTSIDE THE ROSTER — OPENS 2026-09-16

**OPENS. Routed to ERRATA.** **`audit-parked-records.mjs` EXITS 1 ON `main`** from four `NO_KEY` entries —
**and it is NOT IN THE SUITE ROSTER, so NO PAIR HAS EVER SHOWN IT.** **THE ROSTER GAP IS THE DEFECT.**

**Confirmed by chat 1:** the file lives at `scripts/audit-parked-records.mjs`, **not** `scripts/harness/`,
and `run-suite` enumerates only `harness/`. **A red that nothing runs is indistinguishable, from every
stamp, from a green.**

*(The coverage law made concrete: a scan of zero files is not a clean result. Here it is an AUDIT of
zero runs — an instrument that has been reporting failure the whole time, to nobody.)*

## ITEM 150 — 37 PARKED CHECKS PASS A CONSTANT `true` — OPENS 2026-09-16

**OPENS. Routed to ERRATA.** **37 parked checks pass a CONSTANT `true`.** **A PARK THAT CANNOT FAIL
CERTIFIES NOTHING — item 87's disease AT SCALE.**

*(Item 87's verdict LINE could not say FAIL; these park CHECKS cannot either. Item 147 fixes the line for
one file; item 150 is the same defect in the assertions themselves, across 37 of them. A guard, in the
sense INK defined — a check that cannot fail on today's code — is honest only when it is DECLARED as one.
These are not declared; they are counted as evidence.)*

## ITEM 146 — OFFERED — 2026-09-16
History of ITEM 146: [2026-09](ledger/2026-09.md) <!-- c13-3 -->

**`item146-rhizome-seed`: offer at `57c4c66`, tip `ace6f76`** — verified by chat 1: **the one commit past
the offer is DOCS-ONLY** ("the ratified design point stated so no reader simplifies it").

**Its product code is the read-only seam and nothing else:** `RhizomeField.tsx` gains an effect installing
`window.__wrizoRhizomeField`, returning `sessionStart` and the built geometry.

**CHAT 1 CHECKED THAT 148 CAN ACTUALLY SEE IT — because a plan that assigns an entry nothing enforces is
not a plan.** The seam has a **double-underscore prefix** and lives in a **component**, not
`persistence.ts`. A pattern starting `\bwrizo` would NOT match it (`_` is a word character, so there is
no boundary). **148's inverted enumerator handles both:** it matches `_{0,2}wrizo` and accepts the
`(window as ...).` cast via `\)\s*\.` — and **run against 146's actual line it returns
`["__wrizoRhizomeField"]`.** **So 146's EXEMPTION ENTRY will be enforced. ERRATA had already built for
this shape.**

## BAND — A RULING THAT LANDS MID-BUILD REOPENS THE SWEEP — 2026-09-17

> **A RULING THAT LANDS MID-BUILD REOPENS THE SWEEP — A SWEEP CERTIFIES THE TREE IT WAS RUN ON.** (PW2)

*(PW2's diagnosis of its own red, registered by Fable: Nick's zone amendment arrived after PW2's sweep
had run, and renamed a label two older files assert. The sweep was right about the tree it read.)*

## ERRATA — STOOD DOWN, THREE OFFERS PENDING — 2026-09-17

**ERRATA stood down** with `147 @ 4bab0ff`, `148 @ 41f8b7c` and `146 @ 57c4c66` offered and unpaired.
**Items 149 and 150 stay routed as chat 1 recorded:** 149 is buildable browserless whenever ERRATA
returns; 150 starts after 147 lands.

**OPEN, ROUTED TO FABLE: 147's pair is next after VW1 and needs ERRATA present.** If ERRATA is not back
when VW1 clears, chat 1 proposes PW2's re-stamp goes ahead of it — the two share no file (147 touches
`item147.mjs` and `item87.mjs`; PW2's fix touches `pw1.mjs` and `ab4.mjs`), and PW2 lands before
either of ERRATA's seam-table branches in both orders. **Not acted on without a ruling.**

## ITEM 152's COST, MEASURED — 2026-09-18
History of ITEM 152: [2026-09](ledger/2026-09.md) <!-- c13-3 -->

**TOOLS HIT THE ESCAPE-COLLAPSE TWICE IN ONE BUILD.** **The second broke a file and `node --check`
caught it. The FIRST MATCHED ZERO TIMES WITH NO ERROR** — a silent no-op found only by comparing raw
bytes against an empty result. **FOURTH AND FIFTH INSTANCES OF THE CLASS IN THREE DAYS.**

**ADDED TO 152's SPEC: the check must catch the SILENT form, not only the crashing one — the silent
form is the COMMON one, and no syntax check sees it.**

> **AN ESCAPE EATEN IN A PIPELINE EITHER BREAKS THE FILE OR MATCHES NOTHING — ONLY THE SECOND IS
> SILENT.**

*(The crashing form is self-reporting, eventually — `node --check` or a runtime throw. The silent form
reports nothing at all: a guard that should have matched, didn't, and a clean run is indistinguishable
from a guard that was never needed. This is the same shape as item 141's classifier: a population of
zero proves nothing without a coverage number beside it.)*

**FABLE, ON FILE WITH 152: THE TWO INSTANCES WERE CAUGHT BY DIFFERENT HABITS, NOT THE SAME ONE.**
`node --check` caught the LOUD instance (a broken string). **The SILENT one — a needle matching zero
times — was caught by comparing raw bytes against an empty result, a SEPARATE habit.** Recording them
together would imply a syntax check covers the silent form — **precisely the false confidence 152
exists to remove.**

**THIRD BAND LINE FOR 152, beside the byte check:**

> **AN EMPTY RESULT IS A FINDING, NOT AN OUTCOME — A NEEDLE THAT MATCHED NOTHING IS INVESTIGATED
> BEFORE IT IS BELIEVED.**

*(The byte check catches the CAUSE; this catches the SYMPTOM when the cause slips past — an empty
match can come from more than a corrupted escape, so the habit of investigating it stands on its own,
not merely as 152's downstream effect.)*

## ITEM 155 — UNVERIFIED ACTS — OPENS, PARKED — 2026-09-18

**OPENS, PARKED. Harness → TOOLS.** Two shapes, neither ruled:
- **SHAPE B: IGNORED `evalJs` RESULTS — 1,443 naive matches.**
- **SHAPE E: ACTION WITHOUT A PRECEDING PAGE-STATE CHECK — 30 hits, 4 GENUINE screenshot cases in
  `fx4`, `fx5`, `fx8`, `item126`.**

**TOOLS DECLINED TO REPORT 1,443 AS A FINDING** because most are verified DOWNSTREAM and separating
them needs PER-SITE JUDGMENT rather than syntax — **THE MISCOUNTING TRAP REFUSED ON ITS OWN WORK.**
**PARKED WITH THE NUMBERS AND THE REASON; NOTHING BUILT UNTIL A SHAPE IS RULED.**

> **A NUMBER YOU CANNOT DEFEND PER SITE IS NOT A POPULATION — REPORT IT AS UNSWEPT, NOT AS A FINDING.**

*(The inverse of the census laws already on record: those said a static count undercounts what depends
on order or hides inside a string. This one says the SAME instinct that catches an undercount can
produce an OVERCOUNT if applied to raw matches without judging each — 1,443 is real as a grep result
and worthless as a finding until someone looks at each one.)*

## TOOLS' NEXT — ITEM 154 — 2026-09-18
History of ITEM 154: [2026-09](ledger/2026-09.md) <!-- c13-3 -->

**Next, per Fable's order: item 154** (the 134 in-string `evalJs` sites — two-pass parser, boundary
census first, byte-comparison verification). **NO BOX GRANT ISSUED** — building the parser and taking
the boundary census are browserless, the same standing as item 149's. Box stays idle. **Item 155 stays
PARKED — no action.**

## ITEM 156 — `bm1.mjs`'s STALE RACE COMMENT — OPENS 2026-09-19

**OPENS, in place of a re-flag. Harness/comment-scoped. NO PAIR.** `bm1.mjs:26` still reads "a race in
the READ, not a defect in the product" — describing a mechanism **item 129 already fixed through the
seam**, so the comment now points the next reader at a race that no longer exists.

**ROUTED to whoever takes `bm1` next, OR FOLDED INTO 147** — 147 already touches park lines across
files, so it costs nothing extra to carry one comment fix along with it. Chat 1's call to make when a
lane is assigned either.

> **A FLAG CARRIED IN A CONVERSATION IS LOST AT THE NEXT BOUNDARY — IF IT MATTERS, IT GETS A NUMBER.**

*(Chat 1 dropped this once, across a context boundary, by carrying it as prose rather than a ledger
item. The fix is structural, not a promise to remember better: give it a number and it survives any
boundary the same way every other open item does.)*

**✓ CLOSED 2026-09-19 — WITH A REASON, NOT AS UNRECOVERABLE.** PLAN DESK's closure is CONFIRMED by Fable:
the nuance is carried into the tag-colour foundation's §4b. See *PLAN DESK's CLOSURE*, below.

## FIX-CLASS AND FIX-DESK ITEMS — OPEN, IN ORDER — 2026-09-19

**157 — INK SHEET COVERS THE PAGE (INK, fix).** Ink is CLIPPED TO THE TEXT BLOCK's RECTANGLE, not the
paper. **Founder-ruled: the entire page surface.**

**158 — TAB INDENTS (FIX).** `Tab` on the writing surface moves BROWSER FOCUS instead of indenting a
paragraph. `Enter` is correct.

**159 — CARD POPUP STYLING DEFAULT (FIX).** The STYLING panel opens by DEFAULT on the card popup — must
be CLOSED, as it is on Page and Board — and its tab OVERLAPS the card's edge.

**160 — REMOVE OFF THE BOARD SURFACE (FIX).** The "Remove" control at the top of the board pushes the
board DOWN when a card is clicked. **Founder-ruled OFF THE SURFACE ENTIRELY — deletion moves to 168.**

**161 — TUTOR STRIP ON THE BOARD (TOOLS).** Misaligned with the board edge; its popout OVERLAPS the
edge, including its OWN TAB. **137/130's class.**

**162 — RAIL FOOT TO THE SCREEN BOTTOM (TOOLS).** Item 137 pinned Themes/Trash to the strip's foot; the
strip is `min-height: 70vh`, so the foot FLOATS mid-screen rather than sitting at the bottom.
**Founder-ruled: the VERY BOTTOM OF THE SCREEN.**

**163 — THE LOCATION LINE SAYS "IN" (PW).** The Boards Connected row shows "BOARD #2 / TEST BOARD" —
TEST BOARD is the DRAWER, read by Nick as a subtitle. **The second line takes the CAPTION FORM: "in
TEST BOARD."**

**✓ DISSOLVED 2026-09-19 — Nick scrapped board views (Fable's reading; verbatim pending).** 164 is closed
by dissolution, not answered; the probe approved below is moot.

**⚠ S0 RULED 2026-09-19, THEN OVERTAKEN THE SAME DAY:** the S0 found Q6's stickiness by elimination, not
a bug — and Fable's later reading (flagged for Nick's veto) is that item 172's board TYPES supersede the
view tabs and Q6 with them, so this question DISSOLVES rather than being answered. See *RULINGS FROM THE
FOUR S0s* and *ITEM 172*, below.

**164 — OPEN-FROM-PLAN LANDS ON OUTLINE (FIX, S0 FIRST).** Opening Board #2 from the Plan menu arrived
on the OUTLINE view, not the canvas. **MEASURE WHETHER THAT IS Q6's STICKINESS (the board's stored
view) or a WRONG DEFAULT before calling it either** — if it is Q6, the ruling goes back to Nick, since
he read it as a bug.

## PRIMARY TEXT, PENDING CONFIRMATION — Nick's IN-APP NOTES, TRANSCRIBED BY FABLE — 2026-09-19

**Applies to items 165 / 166 / 158 / 163 (the PLAN NOTE) and 159 / 160 / 167 / 168 / 161 (the CARD
NOTE).** **TRANSCRIBED BY FABLE FROM NICK's SCREENSHOTS — NOT YET HIS OWN PASTE.** Recorded as FABLE's
TRANSCRIPTION; **BECOMES PRIMARY TEXT ON NICK's ONE-WORD CONFIRMATION**, which Fable says arrives with
this relay or the next — **NO SEPARATE CONFIRMATION TOKEN IS PRESENT IN THIS RELAY**, so chat 1 records
it as still pending and will re-mark it the moment that word arrives, rather than assuming it. **Typos
and spacing are NICK's, kept verbatim** — Fable's transcription duty is to copy, not correct.

**PLAN NOTE, page 1:**

> These notes coincide with the screenshots Plan Menu 1-3. As you can see, the the Open Board popout
> is overlapping the page. It should be adjusted by percentage of the screen so that it never overlaps
> with the page. In fact, no pop-out menu should ever be overlapping the page with two exceptions: a
> right-click menu on the text or surface (which we haven't built yet), and the Card pop-up UI. Also
> note that pressing tab while on the writing surface still acts as a browser selection instead of
> creating a paragraph indent on the writing surface like it should. Pressing enter does move the line
> down correctly, though. As for the Plan menu revisions—specifically the new "Boards Connected"
> popout, a few notes: 1) Under Board #2 in the Plan Menu, it also says "Test Board" underneath it. Is
> that a second Board that's connected to "Board #2"? Because it seems to be like a subtitle or
> category for that Board. 2) Directly under Plan in the popout menu, I would like these options
> listed in this order: Create Board, Outline, Story Structure, Organize Research. Each of these
> options should open a submenu with the following options: For Create Board---Default, Worldbuiling,
> Storyboard (will probably add a few more as we go). Each of these options should show a large
> thumbnail with a sample of how these board types may differ in appearance and use with a few words
> underneath about the purpose of the board (have the Experts review all

**PLAN NOTE, page 2:**

> content-related additions I'm suggesting throughout this revised Board build); Outline—Traditional,
> Mind Map, (open to suggestions from the Experts on other kinds of outlining/brainstorming that could
> be a type of "Board."); Story Structure—two sections divided into "Storytelling" and "Screenwriting"
> with three options for each listed underneath (have the Experts choose what should go there for now
> and what the large thumbnails/descriptions should be); Organize Research—Import Sources (which opens
> a window for the user to import docs/PDFs of their research and then redirects them to a Board that
> shows all of the imported docs as Pages), Bibliography (TBD how this will interact with the
> Page/imported sources, but lets table that for now. Just put the greyed-out option in the menu as a
> placeholder). In a new subsection under the Plan menu, give the option to "Connect Board" with a
> submenu that shows all available Boards in a scrollable window when necessary (make the scroll bar
> extremely minimal). And move "Connected Boards" to here and list Boards of any kind in the popout
> sub menu that have already been connected to that Page (like it is now). 3) Tags should be listed in
> the three dot menu, and if a user clicks on one of the tags, only Boards/Pages with that same tag
> should display have the thumbnail displayed until the user de-selects the tag. If they select more
> than one, then only Boards/Pages that have both should be displayed, and so on.

**CARD NOTE:**

> Notes on what I'm seeing: The styling tab starts open when a card is opened -- it should be closed
> by default just like on the Page and Board. Also, I can't change the name "Card." I should be able
> to click on that title and rename it. Also, each new blank card should be numbered to distinguish
> them (Card 1, Card 2, Card 3...) Also, The "Remove" button at the top of the Board moves the Board
> down when a card is clicked on. That Remove option should be removed from the Board surface. If a
> User wants to delete a Board, Page, or Card, they should be able to just drag the surface into the
> trash icon in the corner. Also, we will create a right-click menu that can also include a Remove or
> Delete option. Also, notice that the STYLING tab is slightly overlapping the card edge. Lastly, the
> Tutor strip menu on the Board (which you can see in the background), is misaligned with the Board
> edge. When I open it, the pop-out menu overlaps the Board edge, including even the clickable tab
> that opens it.

**CROSS-CHECK, chat 1: the previous turn's transcribed summary (findings 1–5 and items 157–169/144)
MATCHES this fuller verbatim text on every point it summarized** — the "Test Board" subtitle reading,
the popout-percentage law and its two named exceptions, Tab-vs-indent, the styling-tab default, card
renaming and numbering, Remove's relocation plus the drag-to-trash and right-click deletion charter,
and the Tutor strip's edge misalignment including its own tab. **Nothing in the fuller text changes
any of items 157–169 or 144's amendment as already recorded — it confirms them at the source.**

## ITEM 171 — TYPEWRITER SCOPE (INK) — OPENS 2026-09-19

**OPENS. Nick's answer 5, verbatim above.** **THE RULE:** typewriter is FREE WRITE only, on TEXT pages
with NO INK. **Selecting Ink DEACTIVATES it. ANY ink on a page FORBIDS reactivating it. DRAFT AND REVISE
HAVE NO TYPEWRITER.** **Ink must be available on BOARDS and CARDS** — **S0: measure where ink is and is
not available TODAY.**

**✓ CORRECTED 2026-09-19 — Fable took the correction:** *"127 has no Draft typewriter clause; the rulings
are FX2 S2 and the doorway wave's clause 3. Fable named the wrong document."* **Item 127 STANDS. The two
superseded rulings are FX2 S2 and clause 3** — so "chat 1 MARKED ALL THREE PLACES" below reads *two*, and
the 127 marker is withdrawn in place. The paragraph is kept as written.

**WHAT IT SUPERSEDES — recorded from the ledger's own text, and chat 1 found one place where the relay's
reference does not match it:** Fable's relay says this supersedes *item 127's "typewriter can be turned
off" clause for Draft.* **Item 127's text, verbatim:** *"Typewriter on/off · when OFF, B/I/U + FONT ·
INK — nothing else"* — that is the FREE WRITE menu roster, and it says nothing about Draft. **The
DRAFT typewriter rulings live elsewhere:** FX2 S2 (*"Draft opens with typewriter ON unless the page
already holds 10+ line-equivalents"*) and its doorway-wave amendment, clause 3 (*"typewriter off on fresh
pages"*). **Chat 1 MARKED ALL THREE PLACES superseded in part, in place** (item 127's roster; clause 3 /
FX2 S2). **Fable to confirm this is the clause meant, or say which other one is.**

**IT DISSOLVES 157's (b) AND THE FADING QUESTION:** with no typewriter alongside ink there is no band to
reserve and no history to fade. **157 SHIPS AS BUILT.**

## ITEM 172 — BOARD TYPES — OPENS 2026-09-19

**OPENS. PLAN DESK charter.** Nick's answer 3, verbatim above: every board is labeled a TYPE, so a
later change to how types display is a change to a type, not a migration of boards. **THE TYPES:**
**DEFAULT** (rectangular; an open, blank, table-top surface where cards, pages, images and docs are
freely arranged and connected) · **BOOK** (the Journal IS a Book: displayed like the pages of a book,
a vertical rectangle like the Page surface; new pages become new surfaces FLIPPED THROUGH rather than
laid out at once; **CARDS are addable to a Book's pages and STAY ON THE PAGE THEY WERE ADDED TO**) ·
**BIBLIOGRAPHY** ("to be figured out later" — a unique style; GREYED OUT until built).

**THE JOURNAL IS A BOOK-TYPE BOARD. VW3's Journal-as-book IS RE-GROUNDED ON THE TYPE.**

**THE STORED FIELD:** lands in FIX's item-136 schema batch as a SECOND COLUMN beside `title`, IF the S0
says column — *one migration wave, not two.* **⚠ STANDING CONSTRAINT: any schema STOPS at chat 1 and
goes to Nick.** Fable's ruling here is on WHERE a field would land, not a schema approval.

**✓ OVERTAKEN 2026-09-19 BY A STRONGER RULING: Nick scrapped board VIEWS entirely** (Fable's reading;
verbatim pending) — see *THE FOUNDER SCRAPPED BOARD VIEWS*, below.

**FABLE's READING, FLAGGED FOR NICK's VETO:** the OPEN / STORYBOARD / OUTLINE VIEW TABS on a board are
SUPERSEDED BY TYPES — Outline and Storyboard become kinds of board per 165's submenus — and **Q6's
per-board view stickiness is superseded with them; ITEM 164's QUESTION THEREFORE DISSOLVES rather than
being answered.** **Thumbnail law gains a note: a BOOK-TYPE board displays TALL by its type.**

**✗ DISSOLVED 2026-09-19 — Nick scrapped board VIEWS entirely** (Fable's reading; verbatim pending):
**neither Reading A nor Reading B.** Both are kept below, **SUPERSEDED BY THE RULING.** Fable had sent the
question to Nick, not to the desks — *"three agreements are not a measurement"* — and he answered it by
removing its premise.

**⚠ CHAT 1 HANDS UP ONE CONFLICT, with a lean:** Nick's list is THREE types (Default, Book,
Bibliography), but Fable's reading makes Outline and Storyboard *kinds of board* too, and 165's Create
Board submenu offers Default / Worldbuilding / Storyboard (Outline: Traditional / Mind Map). **The
relation between the stored TYPE and those creation-time OPTIONS is nowhere stated.** *Reading A:* the
type set is OPEN — Storyboard and Outline are further types, and 165's options are types. *Reading B:*
the type set is Nick's three, and Worldbuilding / Storyboard / Outline are PRESETS a Default board is
born with. **Lean: A** — B leaves the retired view tabs with nothing to become, and Nick's own reason for
types ("want to display different types of boards differently") is exactly what Storyboard and Outline
are. **PLAN DESK's brief must name it; it goes to Nick if the desks read it differently.**

**⚠ SUPERSEDED IN FORM 2026-09-19 — Nick's Page-menu ruling (Fable's reading; verbatim pending)** replaces
FIX's 170 layout: 170's list BECOMES *OPEN PAGES*, FIX's branch is RE-SCOPED not discarded, and Nick's
approval of the frames *"is no longer needed in that form."* **FIX had already delivered the two frames
(`7e906d9`, 16:21).** See *ITEM 177*. The section below is kept as written.

## THE FOUNDER's PAGE, BOARD AND SPLIT-SCREEN RULINGS — FABLE's READING, PRIMARY TEXT PENDING — 2026-09-19

**NUMBERING, chat 1's rule, told to Fable so it can veto:** *a new subject gets a number; a ruling that
answers or amends an existing item is recorded UNDER that item.* **Five numbers below (177–181); seven
rulings filed under the items they belong to.**

**✓ 177 ABSORBS 170's BUILD (2026-09-20, Fable):** the merged list's heading is already "Open Pages," the
section this ruling names. What 177 still owns: the menu's order, the sorts, and the rest.

**ITEM 177 — THE PAGE MENU RESTRUCTURE (PLAN DESK) — OPENS.** Top to bottom on a Page surface:
(1) **CURRENT PAGE** with its name — editable here or in the title bar, *"Untitled" default*;
(2) **ADD TO BOARD** — a dropdown, *Create Board first*, then existing boards with their tags;
(3) **ADD TAG(S)** — existing tags visible and removable;
(4) **OPEN PAGES** — the last three created/edited, scrollable, sortable by tag, board or drawer;
(5) **PAGE SETTINGS** — today's Page Setup plus font settings (limited typefaces with an add-fonts option,
font size, line spacing);
(6) **NEW PAGE**, last.
**SUPERSEDES FIX's 170 LAYOUT: 170's list BECOMES OPEN PAGES; FIX's built branch is RE-SCOPED, NOT
DISCARDED; Nick's approval of the frames is no longer needed in that form.**

**✓ THE VERBATIM IS NOW ON RECORD, and Fable confirms all three as REAL conflicts** — restated against
Nick's own text at *THE THREE CONFLICTS, STATED AGAINST NICK's TEXT*, below.

**⚠ THREE THINGS FOR THE VERBATIM TO SETTLE — chat 1 hands them up and does not resolve them from a
summary:**
- **"Untitled" DEFAULT vs item 136.** Nick, 2026-09-13: *"my answer is 'No'"* — "Untitled" does NOT exist
  as a default name; and 167 records *"'Untitled' never appears (Nick's ruling)."* Reading 1: the
  summary's "Untitled" is only a placeholder for a page with nothing written. Reading 2: it reverses 136.
  **Until the verbatim says, 136 STANDS.**
- **"The last three ... scrollable."** A list capped at three has nothing to scroll: either it shows
  three rows at a time in a longer scrolling list, or the cap is not three.
- **PAGE SETTINGS' font controls vs the analog law's scoped FONT clause** (item 127: FONT only when
  Typewriter is OFF in Free Write) — the menu must say whether they are hidden while Typewriter is ON.

**ITEM 178 — "PAGES" IS THE TERM FOR DOCUMENTS (lexicon, sitewide) — OPENS.** His words govern: the
writer sees **"Pages"** where other apps say *document / doc / docs*; **the backend need not rename.**
**One derivation, every surface** — so the first act is a census of every string that names a document.

**✓ THE SORT HALF SHIPPED IN 170 (2026-09-20) — the PLACEMENT HALF DID NOT.** `starRank` sorts starred pages
first, ahead of every sort, in the merged Open Pages list; nothing in that diff moves the star CONTROL. See
*ITEM 170 — REVIEWED AT THE BYTES*.

**ITEM 179 — STARRING BESIDE THE TITLE — OPENS.** Starring MOVES beside the page's title, and **STARRED
PAGES SORT FIRST in any filtered list of existing pages.**

**ITEM 180 — SHELF's DRAWER GESTURE — OPENS.** An obvious control to put a Page or Board into a drawer,
**plus** dragging a thumbnail onto the **Drawers rail icon** — which OPENS the Drawers menu and lets the
writer choose while the cursor HOLDS the doc; **right-click CANCELS the hold.** *(Ties to 168: a drag onto
an icon — the Trash, the Drawers — is one gesture family; one mechanism, fix the class.)*

**✓ PLAN DESK's reading ACCEPTED 2026-09-19 (Fable): two acts, not one** — see *181 vs 116 — ABSORBED IN PART*.

**✓ RE-FILED 2026-09-19 (Fable): 181 is 116's SUCCESSOR, not new ground** — 116 was marked superseded into
165, and this is its shape. Nick's text confirms it: *Users should also be able to import images/docs onto
a Journal "board." These files should open to full size when they are double-clicked on.*

**ITEM 181 — IMPORT ONTO A JOURNAL BOARD — OPENS.** Images and docs can be imported onto a Journal board;
double-click opens them full size. **⚠ RELATION TO 116, handed up:** that is 116's shape (files placed ON a
board; a viewer on double-click), which chat 1 marked superseded-into-165 at Fable's instruction — but
165's *Organize Research → Import Sources* makes a board of imports AS PAGES, a different act. **116 is
not wholly absorbed; PLAN DESK to say which of the two survives.**

**ITEM 144 — AMENDED AGAIN — THE BOARD TAB BAR REPLACES THE VIEW TABS (PLAN DESK).** The current board is
a tab, and **"+ BOARD" beside it creates a NESTED board.** Connected and nested boards are tabs with their
title very small underneath. **The last tab is "Go Back" when the writer arrived from a page or board, and
"New Page" (auto-connected to the board) when they did not.**

**⚠ RETIREMENT HAZARD, from PW's 144 S0 — CARRY IT INTO THE TAB WORK:** `connectPage` (the nest door) and
`newPageCard` exist ONLY in the OPEN branch; `newLane` only in Storyboard; **and the sliver's copy of the
picker is NOT mode-gated.** **Retiring the view tabs retires two doors and leaves a third standing unless
each is deliberately RE-HOMED.** "+ BOARD" replaces the nest door; **the rest need homes.**

**⚠ HOLD 2026-09-19 on the MOVE clause below:** *"Cards/docs/pages/etc. should be movable back and forth
between boards"* collides with item 123's COPY-ONLY ruling. **Nobody builds a move until Nick rules** — see
*THE FOURTH CONFLICT*.

**ITEM 169 — RULED: SPLIT SCREEN.** Up to FOUR boards. **Strip menus VANISH when more than one board is
open, and those options return only at one.** Cards/docs/pages MOVE between open boards. **BOOK BOARDS
CANNOT BE OPENED CONCURRENTLY with others.** The Journal displays as the Page surface, not as a tabbed
board.

**ITEM 165 — AMENDED: CREATE BOARD PRESETS.** **Book is NOT offered** (separate Journals maybe later);
the menu's job is getting a writer creating fast, not organizing.

**ITEM 172 — RULED FURTHER:** **TYPES CANNOT CHANGE AFTER BIRTH** (172-Q, ruled). **Cards on a Book's
page: displayed and fully editable as on a board, but NO green pin.** **PAGE ARRANGEMENT IN A BOOK — not
now, recorded (PARKED clause).**

## ITEM 182 — ENTRY AMENDED — 2026-09-20
History of ITEM 182: [2026-09](ledger/2026-09.md) <!-- c13-3 -->

**Amended to Fable's wording, premise corrected: item 140 refuses a MISMATCHED token — the failure that
actually cost runs. A HOLDER CHECK GUARDS A CASE THAT HAS BEEN HIT ONCE** (FIX's 2026-09-19 pair), **at NO
COST, and whose VECTOR IS ALREADY CLOSED** by the token-out-of-the-ledger practice change. **STILL OPEN,
LOW** — routed to TOOLS after 161/162.

## OPEN, AND NOT CHAT 1's TO ANSWER — 2026-09-22

**Nick's [3] ends with a question to Fable:** *"Should I relay all of the text blocks that you haven't
received a response back from yet?"* **Recorded as OUTSTANDING so it is not lost in the consolidation —
it is Fable's to answer, and chat 1 notes only that a consolidated block which supersedes unreceived
blocks cannot itself tell him which ones were unreceived.**

**QUEUE UNCHANGED OTHERWISE. Experiment 1's lanes slot in on the proposal above.** **PW's corrected tree
`1bda06d` is STILL NOT ON `origin`** — and PW's own band now names the rule it is standing on.

## ITEM 194 — `.click()` SKIPS THE HIT-TEST IN item9192 — OPENS — 2026-09-22

**OPENS. TOOLS' class.** **PW found `item9192.mjs` drives the sliver with `.click()`, which SKIPS
HIT-TESTING** — **item 130's concealment surviving inside a PASSING harness.**

*(This is item 151's population arriving from the other side. 151 gated every COORDINATE dispatch behind
a hit-test; a `.click()` never needed one, because the DOM will dispatch it onto a covered element
without complaint. A green check that presses through an occluder is the exact thing 151 was built to
make impossible — and it was never in 151's census, because 151 counted coordinate dispatches.)*

## ITEM 176's FOURTH RED — THE PRODUCT, NOT THE ROUTE — 2026-09-23
History of ITEM 176: [2026-09](ledger/2026-09.md) <!-- c13-3 -->

**PW's diagnostic MEASURED the refusal — `{"found":false,"why":"occluded","by":"wz-strip-item"}` — and
FALSIFIED ITS OWN WAKE-CHROME THEORY in the same run: one grip, a real rect, chrome NOT receded,
`pointer-events: auto`.** **On a board at 1280, 15 OF THE SLIVER GRIP's 16px SIT UNDER THE STRIP and
hit-test to it.**

**CHAT 1 CONFIRMED BOTH CAUSES ON `main`, AND THEY ARE LIVE IN PRODUCTION** — `0` product files have
changed since the deploy (`283013e` → `1459c2a`), so what is on `main` is what writers have:
- **`index.css:2792` — `.desk-frame-stage { … isolation:isolate }`** seals the stage, **so nothing inside
  it can outrank the strip.**
- **`index.css:3136` — `--sliver-paper-pad: 0px`** on the board variant **pulls the grip into the strip's
  band.**

**THE RULING: THE STOP RULE DID ITS JOB — PW STOPPED PATCHING. THE ROUTE IS NOT REDESIGNED.** **It is the
WRITER's OWN DOOR, and it found a REAL DEFECT. Rerouting around it would HIDE THE BUG — the one outcome
worse than a red.** **176 waits on the fix, then re-runs its pair THROUGH THE SAME DOOR.**

> **A STOP RULE STOPS THE PATCHING, NOT THE FINDING. WHEN THE RED IS THE PRODUCT, KEEP THE ROUTE AND FIX
> THE PRODUCT.**

*(Chat 1 wrote the stop rule as one act — "stop patching AND redesign the route" — and the second half was
wrong. A route that keeps failing is either a bad instrument or a good instrument pointed at something
broken, and the rule as written could not tell the difference. Marked at its own entry rather than
quietly amended.)*

**REOPEN, DON'T REFILE:** **red 3's diagnosis is FALSIFIED** — its "fixture that never woke the chrome"
cannot be the cause, because the chrome was awake. **Red 1's "collapsed sliver's door" MAY BE THIS SAME
DEFECT.** **BOTH MARKED REOPENED, NOT CONFIRMED** — *an explanation that a later measurement kills does
not get to stay on the shelf as history; the red goes back to unexplained.*

## ITEM 196 — e1's DOWNLOAD RACE — OPENS — 2026-09-23

**OPENS. OWNER INK — which runs dry after its two pairs. HARNESS-ONLY, so it MERGES ON CHAT 1's
VERIFICATION.**

**e1's FOUR OFFLINE DOWNLOAD CHECKS FAILED ON THE PARKED LEG ONLY** — the same bundle passed in default.
**They READ THE DOWNLOADS DIRECTORY WHILE CHROMIUM IS STILL WRITING A `.crdownload` FILE. FIXTURE, NOT
PRODUCT.**

**THE FIX IS A LAW ALREADY ON THE BOOKS: WAIT ON OBSERVABLE STATE — the final file PRESENT, the
`.crdownload` GONE — NEVER ON ELAPSED TIME.** *(The same law the minifier episode wrote: a wait that
depends on elapsed time is a wait that can be optimised away or outrun.)*

## ITEM 197 — 0-BYTE-LOG TIMEOUTS — OPENS, UNOWNED — 2026-09-23

**OPENS, OPEN AND UNOWNED FOR NOW.** **`item84` TIMEOUT in pair 4 with a 0-BYTE DEFAULT LOG** — the parked
leg passed 57 on the IDENTICAL BUNDLE. **The same class as pair 1's `fx5`/`item83e`.**

**PW's attribution to environment BY BUNDLE IDENTITY IS SOUND — but a SECOND OCCURRENCE MAKES IT A
PATTERN.** **A 0-BYTE LOG IS AN INSTRUMENT THAT NEVER STARTED.** **WHOEVER NEXT SEES ONE CAPTURES WHY
BEFORE ATTRIBUTING IT.**

*(Chat 1 met this exact shape hours ago in its own hands: `grep -P` returned `0 lines / 0 files` and had
never run, because `-P` is unavailable in this locale and a `2>/dev/null` ate the reason. **A zero from a
thing that never started is indistinguishable from a clean result — unless someone keeps the stderr.**
That is the capture this item is asking for.)*

Registry: next free **198**.


























## TOOLING STATUS — for any fresh session's orientation
- GitHub connector: READ-ONLY (Fable reviews via read pipe; write grant
  remains Nick's open call — amended canon would land as commits).
- Desktop Commander: chronically unstable (fresh-restart-then-degrade);
  reviews run via GitHub reads, deliverables via container files.
- CC sessions launch FROM THE REPO ROOT (`writer-studio`) or the
  permissions allowlist doesn't govern.
- AGENTS.md rules ratified 2026-07-11: harness scenarios persist as
  committed artifacts; config changes propose-never-ship (2026-07-12:
  `.vscode/settings.json` auto-approve expansion ratified post-hoc as a W1
  exception — see item 5 / `docs/w1-review-fable.md` R4; the rule stands
  for future changes).
- Per-ticket harness scripts exist from J4 forward (`scripts/harness/`);
  J3/VW predate the rule (no backfill).
- **ONE CHECKOUT PER AGENT — ratified 2026-07-16 (Fable), citing this
  same day's CD1.1-fold incident (item 26) as the trigger.** Concurrent
  sessions never share a working tree. Uncommitted edits sitting in a
  tree another session can `git checkout` out from under are now a LAW
  VIOLATION, not just a risk — this happened twice in one day on this
  exact pair of tickets (CD1.1's fold vs. HB1's build), the second time
  even after the first collision had already been caught and flagged.
  Each concurrent agent gets its own `git worktree` off the same repo
  (same remotes, fully separate working trees, no collision surface) —
  never a re-clone. To add one: `git worktree add ../<name> <branch>`
  from the repo root (the branch must not already be checked out
  elsewhere — switch it out first if it is). `git worktree list` shows
  every live worktree. HB1 now builds at `../wrizo-hb1` on
  `hb1-threshold`; CD1's session keeps the original checkout
  (`writer-studio`) on `main`. Any future third concurrent agent gets
  its own worktree the same way before it writes a single file.
78. **FX17-S4 — fit to content (the board seen whole).** **OPENED — 2026-07-30
    (chat 6), on Fable's categorical ruling that FX17's S4 YIELDS.** Authority SV23, carried
    out of the P2 wave's §FX17 (`p2-wave.md`) with S1-S3 shipped as P2b. Post-vacation.
    UI/harness only; zero schema, zero server. **Scope is the MINIMAL reading of Nick's
    ask** — "as far out as needed to see the entire board" is fit-to-content, NOT a
    general zoom UI; a zoom slider is a feature and is not this item.
    **THE MECHANISM, preserved verbatim as Fable ordered (chat 6's S4 design, unbuilt):**
    fit-to-content wants no new coordinate system. Introduce a transient `viewScale` and let
    `pageWidthPx` be `base x viewScale`. Because every box's x/y/w/h is ALREADY a fraction
    of `pageWidthPx`, and because the drag delta divides by that same value, the whole board
    — positions, sizes, and the pointer math — scales uniformly and stays consistent
    for free. Fit factor is
    `min(1, availClientH / ((maxBottom + 0.08) * base), clientW / (maxRight * base))`; never
    above 1, because zooming IN is the zoom UI that waits. **NO CSS transform** — that
    would desynchronise pointer->board coords, which is precisely where FX17 S1's bug lived.
    **NO touching `canvasOverrideW`** — that is a PERSISTED document property, and
    overwriting it would make "zoom" silently mean "resize", mutating what the writer made
    (the same principle as *a limit stops; it never relocates*).
    **THE OPEN DECISION, for Nick's hardware — do not pre-empt it:** WHERE the control
    lives. `board-action-row` is selection-gated and cannot host an always-available view
    control. The always-present candidate is `board-mode-strip`, but BM1 ruled *"doors are
    doors, modes are modes"* and a view control is neither — placing it there spends a
    ratified law. The alternative is the sliver's instrument foot (FX3 S5's home for
    instruments), a larger change than the minimal reading implies. Chat 6 escalated rather
    than choose; Fable recorded it here as Nick's call.
    **DoD:** the whole board can be seen at once, and no ratified chrome law is spent doing
    it.
82. **The Spread hydration reds (`j4` + `j5`) — and the order-dependent family beside
    them.** **OPENED — 2026-07-31 (chat SC2-successor), on Fable's order.** *(Numbered 82
    as ruled; 79/80/81 are unclaimed on `main` at open time and presumed in flight in
    other lanes — a gap is safer than a collision across six lanes.)* **This item exists
    because a full suite on CLEAN `main`, with zero SC2 in the tree, is RED at both
    settings on the eve of the freeze.**
    **ANNOTATION — APPEND-ONLY, 2026-07-31 (chat 6, on Fable's order; the entry above
    stands unrewritten). THIS FINDING IS UNDER PROVENANCE REVIEW, AND ITS CONTROL DID NOT
    REPRODUCE.** Re-run at the control SHA this entry names — tree `9b30273`, served bundle
    **`index-CubIOguU.js`** (523,769 bytes), rebuilt immediately before running, committed
    runner, glob 52, both settings serially, contamination guard satisfied (no
    `--ignore-foreign`; no CONTAMINATED/REFUSED/ABORTED line on either sweep): **52/52
    CLEAN unset AND 52/52 CLEAN parked.** All five named reds passed — `j5` PASS 37 (and
    5x total, four of them standalone unset, against "failed every unset run, in-suite and
    isolated"); `j4` PASS 24 unset / 28 parked; `b2-1` PASS 28 (+5 standalone parked runs
    green, so 77(b) does not live in the file alone); `th2` PASS 42 both; `fx6` PASS 37
    both. **THE CONTROL'S OWN IDENTITY IS THE PROBLEM, NOT THE OBSERVER:** the sole
    identifier it records (a tree SHA) provably does not pin what runs — see item 77(c) —
    and this control's served bundle is UNRECOVERABLE (that worktree's `dist-web` was built
    01:36, *after* the 00:48-01:18 window, and its hash was recorded nowhere). **This does
    NOT close item 82:** "not reproduced" is not "does not happen", and DF1.1's law binds —
    clearance evidence must scale to the observed rarity, and one sweep per setting cannot
    prove a flip family absent. The reds remain real observations. Full report, including
    two REFUTED hypotheses preserved as spent (helper-injection timing; stale-browser
    reattachment across the second `withHarness` a parked run performs) and chat 6's own
    correction of an earlier over-claim, at `docs/wrizo-alpha/item82-diagnosis-chat6.md`.
    **Item 62's parked merge offer should not be unblocked on this annotation alone** —
    that is Fable's and Nick's call, not this lane's.
    **THE CONTROL, of record.** Tree `9b30273` (byte-identical to `a0ec245` under
    `apps/`), committed runner, glob 52, both settings serially, contamination guard
    satisfied honestly (no `--ignore-foreign`, zero foreign browsers at start):
    **51/52 unset — `j5.mjs` NOVERDICT. 51/52 parked — `th2.mjs` FAIL 2/42. NOT CLEAN
    BOTH.**
    **THE DETERMINISTIC ONE — `j5`, and it is the item's spine.** `waitFor timed out: lens
    row` at `j5.mjs:178`; the diag shows the app rendering **its own empty state** — "No
    loose pages yet — pages you write in the Journal will spread out here." That string is
    React conditional rendering on DATA, so the Spread had zero pages in state; CSS cannot
    produce rendered text, which is what structurally exonerated SC2's `index.css` (its
    only file with global blast radius) before any control was run. `j5` failed **every**
    unset run — in-suite and isolated, on BOTH trees.
    **THE SHARED ROOT.** `j4` fails at `j4.mjs:84`, `document.querySelector('[data-page-id
    ="..."]').click()` on **null**, with `.spread-select-toggle` already mounted and the
    entry present in localStorage. Both files use the **same** raw-localStorage vehicle
    (seed shape `source:'page', origin:'journal'`, then "reload to hydrate"), differing
    only in how many reloads precede the Spread read. That points at a **hydration race**
    — `getNotebookPages` reads an in-memory cache that re-hydrates on load, and a read
    landing before hydration renders the empty state — rather than a filter. PB1's +65
    lines in `persistence.ts` sit on that path; PB1 touched **neither** harness, and its
    51/51 green was measured at its branch tip `af47582`, **before** its merge into main
    at `e8ae17d` — the combined-tree gap SC1's merge-order hazard was written about.
    Mechanism named, NOT settled.
    **TWO MECHANISM QUESTIONS FOR WHOEVER TAKES THIS (Fable, 2026-07-31 — questions, not
    verdicts).** (1) `j4`'s shape — chrome mounted, localStorage populated, cell absent —
    is **DF1.1 species 2's exact signature, "chrome as the wrong observable," in a file
    DF1.1 never touched.** Supporting datum from the control: on main-parked `j4` fails
    *differently again* (`Failed to read the 'localStorage' property from 'Window': Access
    is denied for this document`, `j4.mjs:296`), so **`j4` carries at least two distinct
    failure modes.** (2) `j5`'s diag shows the lens row absent **together with** the empty
    state, which contradicts DF1.1's "chrome mounts unconditionally" note: with zero pages
    the lens row may not mount at all, which would make it a **consequence** of the empty
    spread rather than an independent symptom.
    **`fd57ee6` IS NOT THE ANSWER — checked, because it would have been the easy one.**
    The SC lane's own pre-rebase `j5` closure is an ancestor of **both** `a0ec245` and the
    SC2 head (`merge-base --is-ancestor` TRUE for each; it landed via DF1.1's merge
    `e2b6945`). **Both sides of the control contain the fix**, so this red is not that
    class resurfacing and cannot be mis-attributed on its absence. It is a **fourth
    species, or something `fd57ee6` never addressed.**
    **THE ORDER-DEPENDENT FAMILY, noted alongside item 77 pending mechanism.** These
    **flip between PASS and FAIL on an UNCHANGED tree**, which is why no code-level revert
    can explain them and why the memo-revert instrument was resequenced behind the
    control: **`fx6`** — "walking back a SECOND step … restoring the literal hyphens":
    `pass:true detail:"Hello--world "` unset, `pass:false detail:"Hello—world "` parked,
    same tree, same run; **`b2-1`** — parked NOVERDICT, `ReferenceError: __click is not
    defined` at `b2-1.mjs:110`, **exactly item 77(b)'s named signature**, reproduced after
    28 passing checks; **`th2`** — parked FAIL 2/42, "crossing the goal fires the
    celebration" → `false` (the brass-colour check failing as its consequence), while
    passing **42/42 unset in the same control** — celebrate-once state surviving across
    files; **`j4`** itself. Time-dependence was tested and is NOT supported by this run:
    all six branch observations fall inside one local day (2026-07-31, 00:48–01:18 MDT),
    no midnight or month rollover was crossed, and the two failure sets move in
    **opposite** directions along the time axis, which no monotonic date effect can
    produce. An August-side run remains a genuinely different test.
    **WHY THIS IS NOT A FLAKE LIST.** The known-flake list is EMPTY after DF1.1, and both
    "passes in isolation" and "the machine was quiet" are retired as clearance arguments.
    Every red here is therefore real until diagnosed. **DoD:** each red root-caused and
    fixed or lawfully parked, and a full suite green at both settings on `main` — which is
    also what unblocks item 62's parked merge offer.
    **FIX 2 — S0 ATTRIBUTION, PROVEN — 2026-08-01 (chat 6), on Fable's re-tasking
    after a stamped `j5` recurrence (SC2's fifth suite: parked, NEW site `:482`,
    Spread POPULATED with one seeded row absent). NO PATCH YET; attribution first.**
    **VERDICT: HARNESS MECHANICS, NOT PRODUCT RISK.** `j5`'s `makePage` does NOT use
    the app's save path — it is a raw read-modify-write on the journal-entries key
    (`j5.mjs:135` read, `:141` write) from the Desk; the app seam
    `window.wrizoCreateJournalPage` (`persistence.ts:680`) exists and is used by seven
    other harnesses, and `j5` never calls it. **PROVEN ON THE BOX, not named:**
    injecting a row exactly as `makePage` does and then navigating to `/journal`
    BEFORE reloading (what `j5` does at `:468`) destroys it within 100ms —
    `after inject n=1 hasRow=true` → `0ms true` → `100ms FALSE`, with `n` staying 1
    because the row is REPLACED. `JournalBoardGate` (`App.tsx:52-56`) mints the system
    board via `getOrCreateSystemBoard` → `saveJournalEntry` → `upsert` →
    `scheduleFlush` → `flush()`, and `flush()` serializes `cache[name]` WHOLESALE
    (`persistence.ts:170`) from a cache hydrated ONCE at module init
    (`persistence.ts:43-60`) and never re-read — no `storage` listener exists anywhere
    in `apps/desktop/src`. **THE IMMUNITY ARGUMENT:** every product write reaches
    storage THROUGH the cache, so a real writer's page is never invisible to a flush;
    only a fixture writing behind the cache's back can be erased. **IT ALSO EXPLAINS
    `j5`'s OTHER RED:** the A–D seeds share the exposure (inject `:145-148`,
    `goto('/journal')` `:161`, reload only `:173`) — when the 300ms `FLUSH_DELAY` wins
    that race the Spread renders "No loose pages yet", the exact 2026-07-25 symptom;
    when the reload wins they survive. **One mechanism, both symptoms, race-timed by a
    300ms debounce — which is why it flips on an unchanged tree.** `AGENTS.md:62-71`
    was obeyed in spirit and broken in ORDERING: seed off a flush surface, *reload from
    there*, THEN navigate.
    **SUPERSESSION — SC2's hypothesis stands VERBATIM.** Its "partial hydration, a
    stale-snapshot read racing landing writes" was **productively wrong**: the right
    race, the wrong side of the cache. The read is not stale; the WRITE is erased. It
    aimed the readers correctly and is left unrewritten.
    **CENSUS (Fable's item 3): 47 of 52 harness files contain raw writes to
    `writer-studio-journal-entries`; 7 use the seam** (ab3, b1, b2, fx1, th2, w1, w2).
    The count is APPROXIMATE (the pattern also matches generic `setItem(key, …)` lines)
    and **raw write ≠ exposure** — exposure needs a raw write AND a navigation to a
    flush surface BEFORE the re-hydrating reload; which of the 47 qualify is per-file
    work NOT done here. **`j4` IS NOT ATTRIBUTED BY THIS:** it uses the identical
    vehicle (`j4.mjs:63-66`) but the CORRECT ordering — it reloads at `j4.mjs:68`
    immediately, before navigating — so this mechanism does not explain it and **`j4`
    remains UNATTRIBUTED.** Recorded as a negative result, because the tempting move was
    to let the fix claim it for free.
    **ALSO FOUND:** `j5.mjs:311` asserts `makePage -> wrizoCreateJournalPage`, which is
    FALSE — a comment that answers the deciding question WRONGLY, and would tell an
    auditor this is product risk. Corrected with the fix.
    **FIX (b) APPROVED by Fable** (route `makePage` through the seam; it removes the
    mechanism rather than dodging the timing) **— not yet built.** Full report:
    `docs/wrizo-alpha/item82-diagnosis-chat6.md`.
    **FIX 1 — BUILT + VERIFIED; MERGE OFFERED — 2026-08-01 (chat 6), on Fable's
    re-tasking after SC2's fourth suite characterized the family.** Branch
    `item82-fix1-celebration-gate` @ **`7fd337c`** (WIP marker `4f12cb5` above it —
    empty, tree object identical, changes no code). HARNESS-ONLY: zero `src`, zero
    schema, zero server, zero deps. **THE SPECIES IS CONFIRMED AND THE DEFECT IS IN
    THE CHECKS.** The lead (m4/th2 both assert evental celebration paint without
    gating on the animation that reverts it) was a hypothesis; it is now reproduced.
    **THE MECHANISM, QUANTIFIED ON THE BROWSER'S FRAME CLOCK BEFORE ANYTHING WAS
    CHANGED** — the flare's real trajectory at 1366×768: `dt=0ms op 0.000`,
    `dt=30ms op 0.067`, `dt=46ms op 0.206`, … peak `0.620` (exactly the 14%
    keyframe), … `dt=961ms op 0.029`, `dt=1011ms op 0.012`, `dt=1027ms op 0.008`.
    **22% of the window sits at or below the 0.1 that `m4.mjs` asserted must be
    EXCEEDED** — roughly the first 40ms and last 120ms of a 1100ms animation. A
    100ms poll landing anywhere in that 22% failed a check about a product behaving
    perfectly. `th2`'s exposure is the same species without the threshold: it waited
    for `.mode-pfill.celebrate`, a class alive for only CELEBRATE_MS (1100ms), so one
    poll cycle stalling past that window under load misses it entirely and reports
    *"crossing the goal fires the celebration: false"*, taking the brass-colour check
    down as a consequence — item 82's th2 symptom exactly.
    **THE FIX is DF1.1's tu2 discipline applied to paint instead of to a timer:**
    record the event's whole life IN THE PAGE, on the browser's own clock, recorder
    installed BEFORE the trigger, then assert against the RECORD — so nothing depends
    on the harness looking at the right instant. `m4` keeps the PEAK opacity (the
    animation's designed maximum, not an arbitrary phase) and reads the schedule from
    `getAnimations()`; **the threshold RISES 0.1 → 0.5** (designed peak 0.62), so the
    bar got STRICTER while the flakiness went away, because it is measured where the
    value actually lives. A NEW check asserts the schedule itself — `wz-goal-flare`,
    1100ms, from the browser. `th2` keeps the SETTLED background. Every original check
    name preserved verbatim; nothing weakened, so **no park is owed**. m4 42 → 43
    checks; th2 42, unchanged.
    **OWNED:** `m4.mjs` is chat 6's own file and the 0.1 was chat 6's own number,
    chosen when M4's flare was built and sitting 22% inside the animation's
    sub-threshold band. This is not a correction of someone else's work.
    **A MISTAKE THE HARNESS CAUGHT, recorded because it is the point:** the first
    version of the th2 recorder captured the colour at FIRST SIGHT of the class and
    went red with `rgb(166, 255, 61)` — lime. `.mode-pfill` carries
    `transition: background .35s ease`, so `.celebrate` does not switch the fill to
    brass, it ANIMATES it over 350ms; the original waitFor was implicitly waiting that
    out and the rewrite had discarded it. R1 has real diagnostic power and proved it
    on this lane's own regression.
    **VERIFICATION (stamped, per 77(c)): DEFAULT `SUITE RESULT: CLEAN — tree=7fd337c
    bundle=index-CubIOguU.js/523769b` and PARKED `SUITE RESULT: CLEAN — tree=4f12cb5
    bundle=index-CubIOguU.js/523769b`, 52/52 each, zero FAIL/TIMEOUT/NOVERDICT, no
    contamination line.** (The halves carry different tree SHAs because the WIP marker
    was pushed between them; the identical bundle hash proves the same software.)
    **SCOPE BOUNDARY — BINDING (Fable):** *"defect in the checks, not the product"* is
    PROVEN **for `m4` and `th2` ONLY**. **`j4`, `j5`, `b2-1` and `fx6` remain
    UNATTRIBUTED** — check-versus-product is genuinely open for each, and the family
    must not inherit the species' verdict. That would be the same overreach shape as
    calling `j5` deterministic off four consecutive failures, which this arc has
    already paid for once.
    **AUGUST-SIDE READING (the desk's rider): this is the FIRST August-side suite.**
    Item 82's six observations all fall inside 2026-07-31; these sweeps ran
    2026-08-01T19:11:45Z → 19:58:00Z, crossing the month boundary they never did.
    Both settings CLEAN, so **date-math is weakened further — but not killed**, and
    the honest qualifier is that most harness date usage is month-agnostic
    `toISOString()` fixture stamping; the real exposure is day-offset arithmetic
    (tu1/tu2's "untouched for days" nudges), so a green count of 52 is broad evidence
    rather than a targeted test. A red appearing August-side that never appeared
    July-side would put date-math back on the table — and would now arrive naming its
    own tree and bundle.
    **CORRECTION — 2026-07-31, SAME LANE, ON NEW EVIDENCE. THE "DETERMINISTIC ONE" FRAMING
    ABOVE IS FALSIFIED; IT IS LEFT STANDING VERBATIM AND CORRECTED HERE, NOT REWRITTEN.**
    A fourth suite of record at `9503515` — run in a COORDINATED quiet window under the
    provenance discipline (bundle `index-DSrJF9Jz.js`, SC2-only markers `script-sequence` +
    `script-page-number` proven present in both bundles before the run) — came back
    **53/53 CLEAN at `HARNESS_PARKED` unset**, with **`j5` PASS (37 checks)** and **`j4`
    PASS (24 checks)**. `j5` is therefore **NOT deterministic.** The earlier claim
    generalised from four consecutive failures; four consecutive failures of a race are
    still a race, and the word was too strong for the evidence.
    **THIS IS NOT EXPLAINED BY CONTENTION, WHICH WAS CHECKED BEFORE THE CORRECTION WAS
    WRITTEN.** `run-suite.mjs` aborts VOID if a foreign harness browser appears mid-run;
    the original suite of record (53 files) and the clean-`main` control (52 files) both
    ran their full lists WITHOUT voiding, so both were measured on a quiet box. The
    reds were real observations on a quiet machine; what was wrong was the CLASS assigned
    to them, not the sightings.
    **THE ITEM IS THEREFORE ONE FAMILY, NOT TWO.** `j4`, `j5`, `b2-1`, `fx6`, `th2` and
    `m4` are all **order/timing-dependent races**; item 82 has no deterministic spine and
    the hydration-race mechanism named above now covers `j4`+`j5` as members of the family
    rather than as a separate class. **`m4` joins as the sixth witness** (parked FAIL 1/42:
    "S4 (Bar): the flare is ORANGE … at a real (non-zero) opacity" measured `opacity:"0"`,
    while passing 42/42 unset **in the same run**) — and `m4`+`th2` are plainly the SAME
    species: both assert **evental celebration paint that reverts**, and both were caught
    mid-fade. That pairing is the most tractable lead in this item and is where a
    successor should start: an assertion that races an animation it does not gate on is a
    defect in the CHECK, not necessarily in the product — the reciprocal of the lane
    practice that a timing claim carries a correctness gate.
    **WHAT SURVIVES THE CORRECTION UNCHANGED:** clean `main` was observed RED at both
    settings (51/52 unset, 51/52 parked) on a quiet box, so the freeze-eve finding stands;
    nothing was ever attributed to SC2; and `fd57ee6` is still an ancestor of both control
    trees, so it is still not the answer.
    **→ FIX 1 MERGED — 2026-08-01 (chat 1), merge `c228c4b`.** The DO-NOT-MERGE marker
    `4f12cb5` honored-through per the 77(c) precedent (Fable-ratified): **verified** empty,
    tree object identical to the fix `7fd337c` (tree `7574bd9`), so the merged tree IS the fix
    (stamped 52/52 CLEAN both settings). Harness-only (`m4.mjs` +104, `th2.mjs` +71); no
    re-verification owed, browserless. **m4/th2 attributed to the checks; `j4`, `j5`, `b2-1`,
    `fx6` remain UNATTRIBUTED** (the family does not inherit the species' verdict). SC2's merge
    sequence keys on this.
    **→ REVIEWED, GREEN (2026-08-01), Fable** — `docs/wrizo-alpha/item82-fix1-review-fable.md`;
    VERDICT PASS. Defect documented where it lived (m4's frame-clock trajectory, th2's .35s
    settled-value trap); recorders install BEFORE the trigger, the harness reads the RECORD;
    m4 threshold 0.1→0.5 at the designed peak (`getAnimations()`); one check added, every
    original name preserved, strengthened in place, no park owed. OBS (non-urgent): th2's
    opening comment says "MutationObserver" but the impl is an rAF sampler — one-word fix, next touch.
    **→ FIX 1 CONFIRMED IN SITU BY SC2'S FIFTH SUITE OF RECORD — 2026-08-01, tree `fd6713a`
    (SC2 rebased onto `6ec5a85`, fix 1 beneath), bundle `index-DSrJF9Jz.js/529099b`,
    coordinated window.** `m4` PASS **43** checks (42→43, the added recorder check) and `th2`
    PASS **42**, **green in BOTH passes.** The species is retired from the family by
    observation, not by inheritance. **Result: 53/53 CLEAN unset; 52/53 parked — `j5`
    NOVERDICT.** No merge offer: the gate is green at BOTH settings and it was not met.
    **THE ROOT AS RECORDED ABOVE IS REFINED BY THIS OCCURRENCE — PARTIAL, NOT EMPTY.** This
    item's mechanism paragraph names a hydration race producing an EMPTY spread ("No loose
    pages yet"). That is the shape of the earlier sightings; it is **NOT** the shape of this
    one, and a successor reading only the paragraph above would chase the wrong thing.
    Failure site is **`j5.mjs:482`, not `:178`** — `waitFor timed out: spread row j5-src-7
    present, then clicked` — and the diag shows the Spread **POPULATED**, lens row and
    controls present:
    `buttons:[… "Close","Your order","Newest","All","Text","Ink","Text+ink","☆ Starred",`
    `"Alpha text only.1","A sketch2","Delta has both.3","Golf comes first in the`
    `notebook.4","Hotel comes second in the notebook.5"]` — five rows rendered, **`j5-src-7`
    absent.** Zero checks emitted before the throw (buffered JSON → NOVERDICT).
    **THE SHARPER HYPOTHESIS FOR FIX 2:** the cache does not fail to hydrate, it hydrates a
    **STALE SNAPSHOT** — a Spread read racing seed writes that are still landing, so the
    EARLIER pages appear and the LATER ones do not. That subsumes the empty-spread sightings
    as the degenerate case (read lands before write 1) and explains why one file fails at
    DIFFERENT SITES on different runs: the race can bite anywhere in the seed sequence, and
    the site merely records where it bit. Empty vs partial is one mechanism at two amplitudes,
    not two defects.
    **`j4`, `b2-1`, `fx6` STAY UNATTRIBUTED AND QUIET — NOT RETIRED.** None of them reproduced
    in the fifth suite; that is an absence of evidence and nothing more. They are not cleared,
    not parked, and not to be cited as fixed by fix 1 — the family does not inherit the
    species' verdict in either direction. **`j5` is fix 2's target.**
    **→ FIX (b) BUILT + VERIFIED; MERGE OFFERED — 2026-08-17 (SC-chain lane). Branch
    `item82-fixb-j5-seam`, code commit `bc6f53c`, parented at `main` @ `7abd1e7` (the
    fw2 merge `a18115c` beneath it).** **→ MERGED `e9ea36c` (2026-08-17, chat 1, on
    Fable's merge order + Nick's "Merge it"): the merged `apps/` tree is BYTE-IDENTICAL to
    the stamped `bc6f53c` (55/55 both settings, bundle `index-Ch4juzEe.js`); ITEM 100
    opened, registry next free 101. NO DEPLOY — merge on green; fix (b) rides the next
    ship (P2c) on Nick's word.** `j5`'s `makePage` now seeds THROUGH
    `window.wrizoCreateJournalPage`, so the row enters the cache and no flush can erase
    it — the mechanism REMOVED, not out-timed, which is what Fable's (b)-over-(a) ruling
    asked for. The seam gained an optional `JournalPageSeed` (`id` / `text` / `createdAt`
    / `strokes`) — exactly the four things it minted for itself and `j5` therefore could
    not use. **CENSUS, and it is why this is small: `createJournalPage` has ZERO call
    sites in `apps/desktop/src`** — reachable only through the window seam (the two other
    mentions are comments naming it as Catch's model). The product blast radius is EMPTY,
    not merely small. Every field optional, every fallback the old expression, `strokes`
    set only when seeded so an unseeded row stays byte-identical. **`updatedAt` is
    deliberately NOT seedable and not faked** — `upsert` stamps it, and neither of the
    file's orderings reads it (`notebookKey` is `orderIndex ?? createdAt`; the Spread's
    "Newest" lens sorts `createdAt`), so ordering is unchanged by construction. Zero
    schema, zero server, zero deps.
    **THE MECHANISM RECORD GAINS ITS TRIGGER — the append Fable ordered, and the piece the
    paragraphs above named only as "the next flush of that collection."** The flush is not
    incidental to this file's navigation; `/journal` fires it two ways. (1) MOUNTING it
    mints/reconciles the Journal system board (`JournalBoardGate` →
    `getOrCreateSystemBoard` → `saveJournalEntry` → `scheduleFlush`), a 300ms debounced
    write of `journalEntries`. (2) **UNMOUNTING it calls `flushNow()` UNCONDITIONALLY —
    the bare call in the effect's cleanup, OUTSIDE the
    `boxesRef.current !== lastSavedRef.current` guard that gates the `visibilitychange`
    path immediately above it; `BoardEditor.tsx:983` at tree `bc6f53c`.** Cited by ANCHOR
    as well as by line on purpose: it was `:982` when this lane measured it on 2026-08-03,
    and fw2's merge moved it one line (a single import at `BoardEditor.tsx:11`) without
    touching the effect. A line number is measured at a head and does not survive an edit
    above it. `flush(name)` writes ONE collection; `flushNow()` writes EVERY collection.
    Both serialize the cache WHOLESALE over rows the cache has never held.
    **THE ARITHMETIC, which is why the item flipped on an unchanged tree.** `app.goto`
    sleeps 200ms (`runtime-verify.mjs`); the mount's flush lands at 300ms; and
    `scheduleFlush` does **NOT re-arm** (`if (flushTimers[name] !== null) return` — the
    timer is 300ms from the FIRST write, not the last). A fixture that seeded raw and then
    navigated to `/journal` therefore had roughly **80ms** to get its reload in. Win that
    race and the pages survive; lose it and they are erased by a write the fixture never
    made. **That one window produces BOTH recorded symptoms, and the amplitude is simply
    how many rows had already been rehydrated into the cache when the flush landed** —
    A–D erased at the first navigation gives the empty Spread and "No loose pages yet"
    (the 2026-07-25 sighting); the same window one slice later takes E alone, with A–D and
    G,H already cached, giving the POPULATED Spread missing exactly `j5-src-7` at
    `j5.mjs:482` (the fifth suite of record). **The "empty vs partial is one mechanism at
    two amplitudes" hypothesis recorded above is CONFIRMED, and the amplitude now has a
    CAUSE** rather than being a description of it.
    **THE FILE'S THREE OTHER RAW WRITES WERE CHECKED AND MOVED, under the seeding law's own
    clause** (*"any edit to one of the 47 raw-writing harness files checks that file's own
    exposure before it lands"*). All three were exposed; all three now seed from the Desk
    and reload BEFORE navigating (the original M1 ordering rule), with every navigation
    they performed KEPT and moved after the reload, and nothing asserted changed. **The
    star/tag patch was not optional:** post-fix, A–D are safe in the cache but that patch's
    `starred`/`tags` would have become the flush's NEW casualty — fix (b) would have traded
    a page-loss race for a lens-flag race, and a seam page carrying a raw amendment is the
    half-migrated shape the law forbids. The StoryPlan seed is narrower and recorded as
    such (a scheduled `flush(name)` writes one collection, so the board's flush never
    threatened `writer-studio-story-plans`; only a `flushNow()` does).
    **TWO COMMENTS FALSIFIED AND CORRECTED IN PLACE** (prose, not committed assertions — no
    park owed): *"Navigate away from the entry view FIRST"* (there has been no entry view
    since FX14 S2, and the `/journal` it fled to is the hazard), and a `waitFor` labelled
    **`'Journal Board (safe pre-seed landing)'`** — which named the hazard as the refuge,
    and under which the board seed had been running inside a ~40ms margin. The B1 park
    sweep's own navigation is KEPT; only the seed steps off it.
    **`j5.mjs`'s `makePage -> wrizoCreateJournalPage` COMMENT IS TRUE AGAIN, BY
    CONSTRUCTION** — annotated rather than silently repaired, so the record shows it was
    false from FX14 S2 until this fix, that item 82's own diagnosis caught it, and that the
    fix moved the CODE back rather than weakening the CLAIM.
    **VERIFICATION (stamped, per 77(c)): DEFAULT `SUITE RESULT: CLEAN — tree=bc6f53c
    bundle=index-Ch4juzEe.js/525431b` and PARKED `SUITE RESULT: CLEAN — tree=bc6f53c
    bundle=index-Ch4juzEe.js/525431b`, 55/55 each, zero FAIL/TIMEOUT/NOVERDICT, no
    contamination line, committed runner, rebuilt immediately before running, no
    `--ignore-foreign`.** Identical tree AND bundle across both halves. `j5` PASS **37**
    in both. Standalone repeats scaled to the observed rarity per DF1.1's law: **8/8 unset
    + 8/8 parked at this head, plus 11/11 unset + 10/10 parked at `85a094c` — 37
    consecutive standalone runs across both heads, zero verdict failures.**
    **THE PRE-REBASE STANDALONES CARRY, AND THE CARRY IS MEASURED RATHER THAN ARGUED**
    (Fable's ruling, 2026-08-17): `git diff 85a094c bc6f53c -- apps/desktop/src/store/
    persistence.ts apps/desktop/scripts/harness/j5.mjs` returns **EMPTY (0 lines)** —
    fix (b)'s two files are byte-identical across the rebase, so fw2 never touched this
    mechanism and the earlier rarity evidence describes the same software path. The 16 runs
    at the new head are additional, not a replacement; the carry does not have to bear the
    claim alone.
    **A FIRST STAMPED PAIR WAS DISCARDED RATHER THAN CITED, and it was GREEN.** It ran at
    tree `85a094c` (**54/54 CLEAN both settings**, `j5` PASS 37 both). **Sequence, stated
    exactly because the ruling that reached this lane assumed a different one:** the pair
    had already RUN TO COMPLETION before fw2's merge was detected — the discovery came from
    the fetch performed immediately after reading its stamps, so there was no running sweep
    left to abort and none was aborted. What was spent is ~90 minutes of box time whose
    output cannot be cited; what was NOT spent is any evidence claimed at a stale head. That
    stamp named a tree fw2 was not in — the unfalsifiable identity 77(c) exists to close —
    so it is recorded here as a green observation and is **not** the offer's evidence.
    **Re-running was not ceremony: fw2 changed `BoardEditor.tsx` (+92), the very surface
    this mechanism turns on, and the rebuild proves the software genuinely differed**
    (bundle `index-Cj7zbELe.js` → `index-Ch4juzEe.js`). Checked before re-running rather
    than assumed: fw2's hunks land at lines 11, 1160 and 2184 and leave the unmount cleanup
    intact, so the mechanism stands and only its citation moved.
    **ONE BOOT CRASH IS RECORDED RATHER THAN SWALLOWED, because the known-flake list is
    EMPTY and "it passed on the retry" is a retired clearance argument.** The first
    standalone attempt of the day died in 2s BEFORE any check ran:
    `EBUSY … open '…\ws-runtime-verify-<pid>\DevToolsActivePort'`. The mechanism is legible
    in shared infra and is NOT this fix's: `readCdpPort` (`runtime-verify.mjs:281-289`)
    polls `existsSync` and then calls `readFileSync` **with no `try`/`catch`**, so a read
    landing while the browser still holds that file dies instead of polling again. It is a
    DIFFERENT species from DF1.1's stale-profile-dir root cause (that one is a fresh process
    finding an OLD port file; this is a fresh dir whose file is mid-write), and the one-line
    cure is obvious — but `runtime-verify.mjs` is shared infra, and patching it
    mid-verification would taint this lane's own provenance. **Recorded unfixed and
    unclaimed; a ticket is owed to whoever owns the harness floor.** It did not recur in 37
    subsequent standalone runs or in any of the four sweeps. **→ OPENED AS ITEM 100 on
    Fable's ruling (2026-08-17); see its own section in this ledger's top matter. It is NOT
    a member of item 82's family** — it produces a boot crash with a stack trace and never a
    check verdict, so it cannot be a hidden explanation for any of this item's reds.
    **SCOPE HELD.** The star/tag patch and the seed Board row are **still raw writes** —
    neither has a seam to migrate to (`starred`/`tags` are an AMENDMENT to an existing row
    and no `wrizo*` seam exposes one; the seed Board is a `pageType:'board'` page with
    pre-seeded `boxes`, and `createBoardPage` is neither exposed nor takes boxes).
    Authoring those seams is **item 85 phase 2's** work and is not smuggled in here. The
    census is NOT re-derived — chat 6's 47-of-52 keeps its caveat verbatim; this build
    qualifies exactly one file. **`j4`, `b2-1` and `fx6` STAY UNATTRIBUTED** — `j4` uses the
    identical raw vehicle with the CORRECT ordering (reloads at `j4.mjs:68` before
    navigating), so this mechanism still does not explain it, and it inherits nothing from
    this fix in either direction. **NO PARK IS OWED:** every check name preserved verbatim,
    nothing weakened, count unchanged (37 live + 3 parked).
    **WHAT THE GREEN PAIR DOES AND DOES NOT DO.** It closes `j5`'s attributed mechanism —
    the one member fix 2 proved — and nothing else. **It does not close item 82.**

    **SIGHTING APPENDED — `m3`, three data points, from the MENUS lane (item 83),
    2026-08-27.** Not a park and not a clearance: reported here because it is this
    family's signature and this lane has no standing to rule on it.
    **The assertion:** *"the saturated live ground ROAMS — its rendered extent reaches
    near all four stage margins"* — the Rhizome's ambient growth layer.
    **The three runs, on code that never touched the rhizome:** 2026-08-04 run 1 PASS;
    2026-08-04 run 2 **FAIL**, identical bundle, same box, minutes apart; 2026-08-05
    (S4, merged tree) PASS. An assertion on an ANIMATED extent that alternates between
    runs of the same bytes is exactly the order/timing-dependent species this item
    characterized (m4, th2, j4, j5, b2-1, fx6).
    **DELIBERATELY NOT CLEARED.** The known-flake list is empty by DF1.1, and both
    *"it passed in isolation"* and *"the machine was quiet"* are retired as clearance
    arguments — so two greens around one red do not settle it. What the menus lane can
    say is narrower and is all it says: **nothing in the menus wave touches the rhizome**
    (proven by diff), so this red is not the wave's and the wave inherits nothing from
    it in either direction. Whether the assertion should pin an animated extent at all,
    or should measure the roam over a window instead of at an instant, is item 82's
    question to answer, not this lane's.

85. **The raw-write remediation — harness seeding migrates to the app's seams.**
    **OPENED — 2026-08-01 (chat 6), on Fable's word, from item 82 fix 2's proven
    mechanism.** Post-vacation. Harness-only in phase 2; phase 1 is analysis.
    **THE SEED — chat 6's census, with its caveat carried VERBATIM because the caveat
    is the load-bearing part: 47 of 52 harness files contain raw writes to
    `writer-studio-journal-entries`; 7 use the app seam** (ab3, b1, b2, fx1, th2, w1,
    w2). *"The raw-write count is APPROXIMATE — the pattern also matches generic
    `setItem(key, …)` lines whose key is bound elsewhere — and should be re-derived per
    file before anyone acts on it. Raw write ≠ exposure. Exposure requires BOTH a raw
    write AND a navigation to a flush-handler surface (or any `flushNow()`) BEFORE the
    re-hydrating reload. Determining which of the 47 are exposed is per-file work and is
    NOT done here."*
    **WHY IT EXISTS:** `persistence.ts` hydrates its cache ONCE at module init, never
    re-reads it, and no `storage` listener exists in `apps/desktop/src`; `flush()`
    serializes that cache WHOLESALE. A row written to localStorage after boot is
    therefore invisible to the app and is ERASED by the next flush of that collection —
    from ANY source, including one the fixture never touched. Proven at item 82 fix 2
    (a Desk-injected row destroyed within 100ms by `JournalBoardGate` minting the system
    board). A real writer is immune, because every product write reaches storage THROUGH
    the cache; this is a harness-only hazard, which is why it survived this long.
    **TWO PHASES, in order.** **Phase 1 — QUALIFICATION, per file:** for each of the 47,
    determine whether it is actually EXPOSED (raw write + a flush-surface navigation or
    `flushNow()` before the rehydrating reload). Produce a qualified list; the census
    count is a starting set, never a defect list. **Phase 2 — MIGRATION, batched:** move
    qualified files to the seam, so the mechanism is removed rather than the timing
    dodged (item 82 fix 2's own ruling: (b) over (a)).
    **QUALIFICATION MAY ATTRIBUTE OTHER ITEM-82 MEMBERS — but EVIDENCE PER MEMBER, NEVER
    INHERITANCE.** `fx6` or others may turn out to be exposed and thereby explained.
    They are NOT explained until their own exposure is demonstrated. Precedent set at fix
    2: **`j4` uses the identical raw vehicle (`j4.mjs:63-66`) and is NOT attributed** —
    its ordering is correct (it reloads at `:68`, immediately, before navigating), so the
    mechanism does not explain it and `j4` remains unattributed. That negative result is
    the standard this item holds itself to.
    **GUARD UNTIL IT LANDS:** `AGENTS.md`'s seeding law gained its successor on the same
    date — *seeding goes through the app's seams, never raw storage* (the ordering rule
    kept verbatim above it, this mechanism as its reasoning). New seeding goes through
    seams, and any edit to one of the 47 checks that file's exposure before it lands.
    **DoD:** every exposed harness seeds through a seam; the census re-derived exactly;
    each item-82 member either attributed on its own evidence or explicitly left open.
88. **The Page-panel filing incident — affordance illegibility, and three defects
    under it.** **OPENED + S0 RESOLVED AT THE EVENT LEVEL — 2026-08-02 (chat 6), on
    Fable's trip-critical order. ZERO DATA LOSS.**
    **THE EVENT (production, Nick's laptop):** on a NEW EMPTY page, opening the Page
    icon's panel and clicking "Poop" did not navigate — it toasted *"Filed to Poop."*
    Poop was then findable in neither Journal, Shelf, panel, nor the Everything export
    (111 pages, zero mentions).
    **RESOLUTION: "Poop" IS A BINDER, AND IT EXISTS.** A whole-store console search
    (`Object.entries(localStorage).filter(([k,v]) => v.toLowerCase().includes('poop'))`)
    returns **`['writer-studio-projects']`** and one project object — screenshot on
    file. Every negative is explained without loss: a binder lives in Drawers, not
    Journal or Shelf; and the Everything export walks PAGES, so a binder's NAME would
    never appear in it. **The production Postgres query was CANCELLED as unnecessary**
    — recorded as NOT RUN rather than inconclusive.
    **A NEAR-MISS WORTH RECORDING:** the Railway CLI reachable from this lane's
    worktree was linked to project `fabulous-essence` / service `pandoras-box` — an
    unrelated production system — while the primary checkout had NO link at all. A
    `railway run` issued without checking would have injected another product's
    production credentials. `railway status` has no project flag, so retargeting
    requires `railway link`, which mutates shared CLI state; this lane declined to do
    that unilaterally and reported instead.
    **(i) THE SURFACE IS CONFIRMED:** `CascadePanels.tsx:249-253` composes the Page
    face as `<PageFace subject={subject} />` (the Port/Pin verbs) followed by
    `<PlacesPanel entry={subject.entry} />` (the filing targets); the toast string is
    PlacesPanel's own (`PlacesPanel.tsx:66`). One panel — and the clicked row was a
    filing TARGET, not a navigation door, which is the whole incident.
    **88 — AFFORDANCE ILLEGIBILITY (the parent; REDESIGN routes to the MENUS ARC,
    items 83/84):** a list of binder names inside the current page's panel reads as
    "places I can GO" and is in fact "places I can PUT THIS". Nothing distinguishes a
    door from a destination. The redesign belongs to the menus arc because this panel
    is their chrome; only the defects below belong to the fix wave.
    **88a — NO VALIDATION ON THE FILING TARGET (defect → wave).** `setPageHome`
    (`persistence.ts:1380-1389`): anything not `'shelf'|'loose'|'journal'` is assigned
    straight to `entry.projectId` as "a binder id", with NO existence check. A page
    given a projectId matching no live binder is invisible to EVERY enumerator — not
    the Journal (`projectId == null` filter), not any binder's page list, not the
    Shelf. **A code-level YES to the question of whether a filing mutation can render a
    row invisible to everything including export.** Not the cause here (Poop is a real
    binder), but a live hazard on its own.
    **88b — THE LYING TOAST (defect → wave).** `PlacesPanel.tsx:63-67` — `fileTo`
    calls `setPageHome`, then `flushNow()`, then toasts `Filed to ${label}.`
    UNCONDITIONALLY. `setPageHome` early-returns when `getJournalEntry` misses, which
    is exactly the case for an UNBORN page under PB1 (an unborn row deliberately never
    enters the store). So on a new empty page — the incident's own condition — the
    toast reports a filing that never happened. Success is not conditioned on success.
    **↑ THAT DIAGNOSIS IS FALSIFIED — 2026-08-03 (fix lane). Kept verbatim above and
    corrected here, per the park-never-rewrite discipline.** `getJournalEntry` does NOT
    miss on an unborn page: it **falls through to the unborn slot** (its own tail,
    `return unbornSlot && unbornSlot.id === id ? clone(unbornSlot) : null`). The entry IS
    found, and the old code mutated it and handed it to `saveJournalEntry` — which put it
    in the cache, marked it dirty, and scheduled it to disk. **Filing an unborn page never
    no-opped and the toast never lied: it BIRTHED AN EMPTY PAGE through a side door**,
    bypassing `birth()`, leaving `setUnbornEntry(null)` uncalled (the slot kept holding
    the same id), and minting exactly the `text: ''` litter PB1 exists to prevent. The
    real defect was worse than the recorded one and in the OPPOSITE direction — a WRITE
    where the record alleged a no-op. Found because `item88.mjs` was written to the
    RECORDED mechanism and went red on the first run against the FIXED build: the harness
    falsified the brief, which is the whole reason a scenario is written before it is
    trusted.
    **88c — THE BINDER-RENDER GAP (defect → wave; ONE READ OUTSTANDING).** Poop does
    not render in Drawers, and the enumeration does not explain it: `getProjects()`
    (`persistence.ts:219-221`) filters only `!p.deletedAt`, and `DrawersTree.tsx:36-37`
    renders orphans (no drawerId, or a dead one) under an unsorted group with NO
    kind/type filter — so a live binder SHOULD appear. Two possibilities remain, with
    different fixes: Poop carries `deletedAt` (a DELETION path, not a render gap), or
    it renders and was not recognised (a LEGIBILITY gap). **Settled by one console line
    on Poop's own record — id/title/kind/type/drawerId/deletedAt/createdAt/updatedAt —
    not yet run.** Related, visible in the same tree: **UNTITLED-BINDER LITTER** —
    `createBinder` (`persistence.ts:249-253`) writes the literal string `'Untitled'`
    when given an empty title, so any path calling it without a name mints an
    indistinguishable binder. A census line over `writer-studio-projects` is owed.
    **TWO WAVE FINDINGS FROM THE ADDENDUM, independent of Poop:** Trash items are
    UNINSPECTABLE (nothing opens when clicked), and Trash renders NO DATES.
    **INTERIM RULE (relayed to Nick; in force until the affordance is redesigned): the
    Page panel is off-limits.**
92. **The New-page-card that never lands — S0 PROVEN, unbuilt.** **P1 (S12) — MECHANISM
    ESTABLISHED, NO PATCH — 2026-08-03 (fix lane).** Nick's S0 was owed before any patch;
    it is paid here, and **the hypothesis in the sitting log is not supported.**
    **NOT the cause: "Plan may have minted a second board."** `onAddPageCard`
    (`BoardEditor.tsx:1162-1166`) genuinely creates a real row AND pins it — the act is
    not a store-level no-op. And the door is **absent on system boards**
    (`beginningDoors`, `:1704`: `isSystemBoard ? [] : (...)`), so `reconcileSystemBoard`'s
    stale-pin removal — which really does delete pins whose page stops qualifying — cannot
    reach it: BoardEditor's reconcile effect returns early for user boards (`:935`).
    **THE ACTUAL MECHANISM — a stale-local-state overwrite, and the codebase already
    names the law it breaks.** `pinPageToBoard` writes the BOARD's row **in the store**.
    BoardEditor holds its cards in local React state (`const [boxes, setBoxes] =
    useState(() => initialEntry?.boxes ?? [])`, `:658`) which is initialized ONCE and, on
    a user board, never re-read — the `subscribe()` that would refresh it is inside the
    system-board-only reconcile effect. `onAddPageCard` never calls `setBoxes`. So the
    component's `boxesRef.current` still holds the PRE-PIN array, and the next save from
    that instance writes it back over the pin: the unmount cleanup (`:981`,
    `if (!unbornRef.current && boxesRef.current !== lastSavedRef.current)
    saveBoardBoxes(id, boxesRef.current)` followed by `flushNow()`) fires on the very
    `navigate('/page/:id')` that door performs, and the debounced autosave (`:964`) does
    the same after any later interaction. **The card is written and then erased by the
    surface that created it.**
    **The convention this violates is already documented, three hundred lines above the
    offending call.** `BoardEditor.tsx:665-676` (B3 S3) states it verbatim: deck cards are
    appended "via the SAME setBoxes path any other card creation already uses —
    BoardEditor's own existing debounced autosave effect persists them, exactly like
    onAddCard above. **A direct saveBoardBoxes call here instead would race that same
    debounced autosave (the harness seeding/flushNow race this project has already
    diagnosed once, generalized)**." `onAddPageCard` is the one card-creating door that
    reaches around `setBoxes` into the store — the identical race, in the product this
    time rather than a harness.
    **FIX SHAPE (unbuilt, for the next lane):** route the new card through `setBoxes` like
    every sibling door, or re-read the board after `pinPageToBoard` and `setBoxes` the
    result before navigating. **NOT patched here** — the fix is small but it is a P1
    behind two P0s, and this lane will not ship a board mutation it cannot also put a
    stamped suite behind.
    **RELATED, found in the same trace and NOT the same bug (worth its own ticket):**
    `getJournalEntry` returns null for SOFT-DELETED rows (`persistence.ts:1545`), so
    trashing a plan board makes its page's `planBoardId` pointer dangle, and the next flip
    re-mints (`getOrCreatePlanBoard`, `:1616-1620` — "Pointer dangles (board hard-gone) —
    fall through and re-birth below", which also fires for merely soft-deleted). **That IS
    a genuine second-plan-board path** — the sitting log's instinct was sound, just aimed
    at the wrong symptom.
    **ALSO FOUND, and it makes 91 and 92 likely ONE fix:** `birth()` accepts
    `opts.pinToBoardId` and `UnbornSurface.birthWith` threads it through — but **NO call
    site anywhere supplies it** (the only four `birthWith(` callers pass content only).
    The capability is dead code, and `UnbornDescriptor`/`unbornHref` have no pin field to
    carry it, which is exactly the seam Nick's item-91 verdict asks for ("a New Page
    carrying the board's binder/pin descriptor via `unbornHref`"). Building 91's descriptor
    is what would make 92's door able to say "born pinned here" in one act.
87. **The New Page's defaults — a ruled default AMENDED, not flipped.** **P1 (S3) —
    BUILT, `tsc` CLEAN, ***NOT VERIFIED*** — 2026-08-03 (fix lane, wave 2). DO NOT MERGE
    with the 91+92 wave.** Fable's box schedule closed the browser window before
    `item87.mjs` could run even ONCE: there is no harness result, no falsification run and
    no suite, so under "stamps on every claim" this item has no claim to make. It waits on
    this branch, in its own commit, for a window. Reclassified on 2026-08-03 as a
    REVERSAL of a ruled default owing a full pass with parked assertions; this is that
    pass, and the parks turned out to be none — which is a finding, not a shortcut.
    **CLAUSE 1 — "New Page lands in Draft," built ADDITIVELY (Fable's ruling 4).** The
    obvious patch — flip PageEditor's default so a loose-origin page opens in Draft —
    would have REVERSED **CD1 S8 (A7)**, which opens loose pages in Free Write on purpose
    to match the front-door posture, and which **Arrival's own Write door rides on**. A
    New Page and the Write door produce the SAME loose-origin surface, so origin cannot
    tell them apart; only the DOOR knows which it is. So the descriptor gains
    `mode` (`?mode=draft`) and **the door declares the room it opens**: `PagePanel`'s New
    Page and the board→Page door say Draft, every silent door keeps today's behaviour
    byte-for-byte, and CD1 S8 stands UNREVERSED. The writer's own remembered per-page
    mode still outranks the door — a door's opinion is about a page that does not exist
    yet, so it can never overrule a page the writer has already set. `item87.mjs` S1(c)
    is the CONTROL that proves Arrival's Write door was not collateral damage.
    **CLAUSE 2 — "Free Write hides Structure presets": ASSERTED, NOT FIXED.** The S0 read
    found it already true — PageEditor hands the sliver `kind: 'freewrite'` in Free Write
    (`PageEditor.tsx:633-653`) and `Sliver.tsx:346` renders the Structure section only
    under `content.kind === 'draft'`. Writing a fix for a clause that already holds would
    have been a change with no defect under it and a green check proving nothing. S2 locks
    the behaviour in from BOTH sides (absent in Free Write, still present in Draft) so a
    later sliver change cannot quietly undo it. **The clause did not reproduce; recorded
    rather than silently "fixed."**
    **⚠ SUPERSEDED IN PART 2026-09-19 by ITEM 171 — DRAFT HAS NO TYPEWRITER.** Nick: *"typewriter mode should
    not be available in either Draft or Revise mode."* The FX2 S2 ruling this clause amends ("Draft opens
    with typewriter ON unless the page already holds 10+ line-equivalents") and the clause itself are kept
    as written below, and are moot for Draft.
    **CLAUSE 3 — "typewriter off on fresh pages," an AMENDMENT to FX2 S2 at exactly one
    point.** FX2 S2 ruled "Draft opens with typewriter ON unless the page already holds
    10+ line-equivalents," reasoning that the line-following fade helps someone starting
    and hinders someone editing. An EMPTY page seeds 0 line-equivalents, so it fell on the
    ON side **by arithmetic rather than by intent** — and a page with nothing in it has no
    lines to follow, which is the state Nick objected to. Only the empty case moves; the
    threshold rule is untouched wherever it still applies, asserted directly (S3(b): a
    ~3-line Draft page still opens ON) and independently proved by `fx2.mjs`'s own
    unchanged ~3-line check.
    **PARKS: NONE OWED — and every candidate was checked one by one rather than assumed.**
    Two structural reasons. (i) **Free Write never seeds:** `PageEditor` calls
    `seedTypewriterDefault` ONLY when the opening mode is Draft, so a fresh Free Write
    page takes the global default and is untouched by clause 3 — that covers `fx2.mjs`
    (both halves of "a fresh Free Write page opens with typewriter ON"), `hb2.mjs`
    ("Open with NO last surface degrades to a fresh Free Write page ... typewriter on")
    and `b1.mjs`'s cross-reference. (ii) `fx1.mjs`'s "a fresh prose page has typewriter ON
    by default" runs on a MANUSCRIPT chapter, which opens in Free Write by the `pageType`
    branch — case (i) again. And clause 1 parks nothing **because it is additive**:
    `ab3.mjs`/`cd1.mjs`'s "origin:'loose' opens in Free Write by default" records stay
    literally true. **Had this been built as the flip it first looked like, all of those
    would have needed parking — the empty park list is evidence the shape was right.**
    **A GAP FOUND BY READING, BECAUSE RUNNING WAS UNAVAILABLE.** `modeKey` is written
    ONLY by `switchMode` (`PageEditor.tsx`), i.e. only on an explicit choice — so the
    door's Draft was never persisted. The descriptor lives in the ADDRESS and birth
    rewrites the address to `/page/:id`; the row is loose-origin; so the NEXT visit would
    fall through to CD1 S8's rule and reopen the writer's Draft page in **Free Write**.
    "New Page lands in Draft" would have been true exactly ONCE. Closed by persisting the
    door's choice once the page is a ROOM (`!unborn`) — which keeps PB1 intact, since an
    abandoned door still writes nothing and a reload mints a fresh unborn id (persisting
    earlier would litter localStorage with keys for pages that never existed). The
    `saved` guard means it can never overwrite a choice the writer has made. **This is
    the kind of defect a harness run finds; a careful read found it instead, which is
    what a browser freeze leaves available.**
    **VERIFICATION — DONE, 2026-08-17 (the doorway ship). 8/8 GREEN; 4/8 RED against the pre-fix
bundle.** `scripts/harness/item87.mjs` ran for the FIRST TIME on this date, 13 days after the
code was written. Clause 1 (S1 a/b/d) and clause 3 (S3a) are red pre-fix; both CONTROLS pass on
BOTH builds — Arrival's Write door still opens Free Write (CD1 S8/A7 unreversed, not collateral
damage) and a Draft page that already holds work still opens typewriter-ON (FX2 S2 amended at the
EMPTY case only).
**CLAUSE 2 IS NOW PROVEN NON-REPRODUCING BY MEASUREMENT, not by reading.** S2 passes on the
pre-fix bundle too — Free Write already showed no Structure presets. The 2026-08-03 call to
ASSERT it rather than "fix" it was right, and is now backed by a measurement instead of an
argument.
**THE FIRST RUN FOUND A FIXTURE BUG IN THIS FILE — which is exactly why "BUILT, NOT VERIFIED"
was the honest label and not a formality.** S3(b) seeded its page with a RAW `localStorage`
read-modify-write, which is precisely the seeding race **AGENTS.md's own harness law forbids**:
`wrizoCreateJournalPage` writes the CACHE and flushes on a ~300ms debounce, so the raw write
clobbered the row, the page was GONE after the reload, and the run landed on Arrival and timed
out with NO verdict. Written during the browser freeze and never executed, so nothing caught it
for 13 days. **Repaired by seeding through the app's own write path** (type one short sentence —
1 line-equivalent, the same side of the 10-line threshold the original three lines tested), and
the check's name was corrected to match what it now measures rather than left describing a
fixture that no longer exists.
**→ SCOPE CHANGED BY NICK — 2026-08-17 (Fable relay, DOORWAY BRIEF ADDENDUM).** Nick amended
    the DESIGN: **clause 1 (the Draft-default door) is SUPERSEDED** by a New Page chooser coming
    via the menus arc. It is **HELD, not deleted** — the built work stays on
    `fw2-boards-and-defaults`, and its four assertions PARK in `item87.mjs` with records
    byte-frozen. **A superseded DESIGN parks exactly as a superseded ruling does**; there is no
    live successor named, because the successor is a design that does not exist yet.
    **WHAT SHIPS from item 87 in the doorway wave: clause 3 (typewriter OFF on a fresh page —
    Nick's sitting verdict, untouched by the amendment) + clause 2's assertion.** The descriptor's
    `mode` field, `PageEditor`'s door-mode read and its persistence effect, and the two doors that
    declared `?mode=draft` are all removed from the shipping subset; `structure` (item 104) is
    unaffected and stays.
    **THE 8/8 VERIFICATION STANDS AS EVIDENCE FOR THE WHOLE BRANCH** (Fable's ruling), including
    the held clause — it is what proves the held work is sound rather than abandoned. The shipping
    subset re-stamps at 4 live checks + 4 parked.
    **ONE FINDING FROM CLAUSE 1 IS OWED FORWARD TO THE CHOOSER, and is parked with it rather than
    lost:** a door-made choice that is never persisted is true exactly ONCE, because birth rewrites
    the address away. Whatever the menus arc builds will meet that same wall.
91+92. **The board's Page door, and the card that survives.** **P1+P1 (S11+S12) — BUILT
    + VERIFIED — 2026-08-03 (fix lane, wave 2).** One fix, because one S0 proved one
    subject: a page made FROM a board must end up linked TO that board, and stay linked.
    **S0 CORRECTION, append-style — the entry above stands, this amends it (Fable's
    ruling 1).** That entry says the stale-boxes erasure fires "on the very `navigate`
    that door performs." **Too strong.** `lastSavedRef = useRef(boxes)`
    (`BoardEditor.tsx:741`) is initialized to the SAME array as `boxes`, so on a board
    with no local edit the unmount guard `boxesRef.current !== lastSavedRef.current` is
    FALSE and the stale write never happens. The erasure requires an **outstanding
    unsaved edit inside the 2000ms autosave window** (`AUTOSAVE_MS`). That is not a
    contrived race — it is a writer's ordinary rhythm: place a card, and within two
    seconds reach for New Page Card. **The first draft of `item9192.mjs` asserted the
    erasure on a CLEAN board and PASSED against the pre-fix bundle** — proving nothing,
    and saying so. Staging the real precondition turned it red exactly as it should:
    `pins=[]` with `kinds=["text"]`, the stale array writing back the plain card and
    nothing else.
    **THE STAGED CATCH — why staging exists.** Reproducing that precondition also
    falsified THIS LANE'S OWN FIRST FIX. The first version assigned the store's array as
    local truth (`setBoxes(updated.boxes)`). But at the moment that door is used the
    STORE is a strict subset of what the writer sees — the diagnostic printed
    `boxesInStore = []` while the board displayed a card — so that fix would have
    preserved the pin and **silently discarded every unsaved card on the board**. One
    loss traded for another, and it would have shipped green against a clean-board
    scenario. **RATIFIED SHAPE (Fable):** append the pin to `boxesRef.current`, never a
    store read as local truth — "this component's own live boxes, not a fresh store
    read," in the deck-wizard comment's own words (`BoardEditor.tsx:665-676`, the law
    this door reached around). `S1b (c)` now asserts the unsaved card survives too.
    `pinPageToBoard` still BUILDS the box (it owns stacking placement, the idempotent
    already-pinned check, the self-pin/system-board guards); only the telling-the-
    component half was missing. `boxesRef.current` is assigned directly, not merely via
    `setBoxes`, because it is assigned during RENDER and this handler batches its update
    with a `navigate` that unmounts — there may be no further render, and the unmount
    guard reads the REF. `lastSavedRef` is deliberately left alone so that guard still
    writes the merged array on the way out.
    **ITEM 91 — reproduced verbatim.** On the Journal board, PAGE → gave `hash=#/`: the
    Wrizo landing, exactly Nick's S11. `backTo` is `'/'` for a system board
    (`BoardEditor.tsx:1678`), so the Board's one universal control ejected the writer out
    of the room. CD4 S1 reasoned an exit was honest for a permanently-unpaired board;
    **Nick overruled it**, and this is the successor.
    **THE KIND-SPLIT (RATIFIED, Fable's ruling 2) — "auto-linked back" is not one
    thing, and getting it wrong is invisible until a card vanishes:** a **USER** board's
    membership is AUTHORED, so the link is a PIN carried on the descriptor (`?pin=`) and
    applied by `birth()`, with the board's binder riding along (Nick's "binder/pin
    descriptor"); a **SYSTEM** board's membership is DERIVED and never authored (A16),
    and `reconcileSystemBoard` DELETES any pin whose page does not qualify — a pin there
    would be erased on the next reconcile, which is item 92's own defect — so the honest
    link is MEMBERSHIP (Journal takes journal-origin, the Shelf takes loose, and the
    board adopts it by itself); **TRASH** has no creatable membership and keeps the old
    exit, named rather than left to be rediscovered.
    **THE DEAD SEAM IS NOW LIVE.** `UnbornDescriptor` gains `pinBoardId`, serialized as
    `?pin=`; `birth()` reads `opts.pinToBoardId ?? d.pinBoardId`, so all four existing
    `birthWith` callers are UNTOUCHED and still inherit it. The pin rides the ADDRESS, so
    it survives a reload of the unborn surface — a page opened from a board, left, and
    returned to is still born pinned to that board. The door itself writes nothing: PB1
    survives item 91 (asserted, S2(c)).
    **VERIFICATION — `scripts/harness/item9192.mjs`, 16 checks, PROVEN TO BITE:** 10/16
    FAILED against the pre-fix bundle, 16/16 with the fix. Two CONTROLS pass on both
    builds and are labelled as such — the clean-board case (S1, which is why the first
    draft proved nothing) and Trash's preserved exit (S4) — so the file cannot be
    satisfied by a change that simply rewires every door.
    **PARKS — item 91 reverses a ruled default (CD4 S1), so assertions PARK with
    originals quoted and successors named, never silently flipped. THREE files, not
    two.** `b2.mjs`'s Shelf backTo check is re-pointed live and parked **generation 2**
    (its CD4-era park text quoted whole inside the new record name); `bm1.mjs`'s "on an
    UNPAIRED board travels to the FX10 named return (leaves the board)" is parked with
    its record byte-frozen — genuinely falsified, and for the right reason: the new
    address CONTAINS the board id as `?pin=`, so the writer no longer leaves the board
    behind, they take it with them. **`cd4.mjs` was the one this lane MISSED** on its
    first sweep (a grep for the door selector found b2 and bm1; cd4 asserts the same exit
    TWICE — the Shelf cold-load path and the unpaired-loose path) and its park section
    was documented as "an empty no-op by design," so it had no `pok` scaffolding at all.
    **The full suite is what found it**, at `[14/55] NOVERDICT` — the argument for
    running the whole suite rather than the files you think you touched. All three parked
    sections re-verified GREEN (b2 4/4, bm1 2/2, cd4 2/2, item9192 1/1).
    **TOOLING NOTE, learned the expensive way and worth a standing habit:** stopping a
    suite mid-run (`TaskStop`) ORPHANS its harness browsers, and the next run — ANY
    lane's — is then refused by the dirty-machine guard. `run-suite` self-heals only its
    OWN profile dir on the way in, so nothing reaps another run's leftovers. Recovery
    stayed lawful and is the pattern to reuse: the profile dir encodes the launching node
    PID (`ws-runtime-verify-<pid>`), so the 9 orphans were all traced to owner `25312`,
    **confirmed dead** — belonging to no live run, therefore not another lane's in-flight
    work — and killed BY EXACT PID. Never `--ignore-foreign`, never a by-name sweep.
    Cheaper still: let a doomed run finish.
    **SUITE — unparked `55/55` CLEAN**, `tree=e519854+7dirty
    bundle=index-Cib2nzSw.js/525306b` (`item9192.mjs :: PASS (16 checks)`), plus `tsc`
    clean. **PARKED: `54/55`, NOT CLEAN — one NOVERDICT (`j4.mjs`), and this lane is NOT
    clearing it.** `j4.mjs` threw `SecurityError: Failed to read the 'localStorage'
    property from 'Window'`. **The known-flake list stays EMPTY because the mechanism is
    NAMED, not excused:** `j4.mjs`'s PARKED block calls `localStorage.clear()` as its
    FIRST act, before any navigation — the only fixture in the suite that does — and
    `withHarness` does not navigate, it LAUNCHES the browser at `${base}/#/`
    (`runtime-verify.mjs:675`). Until that initial load commits, the document is still
    `about:blank` and localStorage on it throws exactly this. Every other fixture
    (`freshDesk`, everywhere) navigates first. **Pre-existing and untouched by this diff**
    — nothing in this wave goes near `j4`'s subject — and the UNPARKED run of the
    IDENTICAL bundle had `j4` green minutes earlier, which is the signature of a race
    rather than a product change. **Fixed here** by navigating first, matching every other
    fixture; **that fixture fix is itself UNRUN** (the box schedule closed the window).
    **So the parked stamp for 91+92 is OWED, not claimed** — both settings get re-run the
    moment a window opens, and the merge offer says so rather than presenting a half-stamp
    as a whole one.
    **↑ THE OWED STAMP IS NOW PAID — 2026-08-04, post-deploy-stamp, slot 1.** Re-run on a
    CLEAN, NAMED tree (branch `fw2-offer` @ `dad280e`, item 87's code deliberately absent
    so the stamp describes exactly the software being merged): **unparked `55/55` CLEAN
    and parked `55/55` CLEAN, both `tree=dad280e
    bundle=index-Cib2nzSw.js/525306b`** — no `+Ndirty` suffix, and the SAME asset hash as
    the earlier runs, which is itself the proof that item 87's code is not in the offered
    bundle. **`j4.mjs` PASSED parked**, so the navigate-first fixture fix is no longer
    unrun — the first-parked-act race is closed by exercise, not by argument.
    **ONE INCIDENT ON THE WAY, ATTRIBUTED AND NOT INHERITED:** the menus lane reported
    (record: `docs/menus/incident-2026-08-04-s4.md`) that an S4 cleanup error killed a
    browser belonging to this lane's first parked attempt. Its `e1` leg was left with a
    live node child and no browser — it would have hung to timeout and read red. **That
    run was ABANDONED and restarted rather than reported with an excused red**: chat 1
    merges on these stamps, and "54/55 with one red we agreed to disregard" is a worse
    thing to merge on than a clean 55/55. The restart cost the same wall-clock as waiting
    for the bad result and re-running one leg. **`e1` passed on the clean re-run**,
    confirming the red would indeed have been spurious. Stopping that run orphaned
    NOTHING (its browser was already dead); the full owner-liveness check was run anyway
    rather than assumed.
    **REGISTERED BY FABLE (2026-08-03):** the honest half-stamp ships as described; this
    diagnosis is entered as the **first-parked-act race species** (a fixture touching
    `localStorage` before its first navigation, racing the browser's launch load). Two
    boundaries recorded WITH it, because a species is only useful if its edges are drawn:
    **(a) THE b2-1 CONVERGENCE IS A HYPOTHESIS, NOT AN ATTRIBUTION** — same pre-commit
    window, different symptom, and its own probe is owed before anything is attributed to
    it. **This lane's data constrains it and is offered as evidence, not as a verdict:
    `b2-1.mjs` returned PASS (28 checks) in ALL SIX suite runs this lane executed —
    unparked and parked, across four distinct bundles** (`index-iOcJ71l_`,
    `index-CThKwy6K`, `index-Cib2nzSw` ×2 settings). So no b2-1 symptom is visible from
    here; whoever runs the probe should know that this window's runs do not reproduce it.
    **(b) THE ORIGINAL j4 RED (`:84` null-click, HARNESS_PARKED unset) STAYS
    UNATTRIBUTED** — the species does not inherit backwards, and this lane adds nothing to
    it either way: **that failure was never observed in any run this lane made.** j4
    returned PASS in four of this lane's five runs that reached it; the single red is the
    `:297` parked-block SecurityError diagnosed above, at a different line, a different
    setting and a different symptom.
    **ITEM 97 NOT RIDDEN — DECLINE ACCEPTED (Fable's ruling 3).** It did not fall out of
    this read (this diff touches `BoardEditor` and `unbornPage`, not
    `getOrCreatePlanBoard`), and it carries a product question — restore the trashed
    board, or re-mint and clear the pointer — that is Nick's, not a build call. Stays
    open, post-vacation.
88a+88b. **The filing target is validated; the unborn page stops being born by a side
    door.** **P0 (S5) + P1 (S6) — FIXED — 2026-08-03 (fix lane).** Closes 88a and 88b as
    a pair, because both live in `setPageHome` and one return value fixes both.
    **88a (the P0), as recorded and CONFIRMED:** `setPageHome` assigned ANY string that
    was not `'shelf'|'loose'|'journal'` straight to `entry.projectId` with no existence
    check. A page whose projectId names no live binder is invisible to EVERY enumerator —
    not the Journal (`projectId == null`), not any binder's page list, not the Shelf
    (`belongsOnShelf` excludes filed pages), not the "Everything" export. **Fix:** the
    target must name a LIVE binder via `getProject()` — the app's own definition, and the
    same one `getProjects()` uses to build the list every UI offers, so any target a
    writer could actually pick is still accepted. A deleted binder is refused for the
    same reason a nonexistent one is: filing into it orphans the page just as completely.
    **Refusals write NOTHING** — a filing that cannot be honoured leaves the page where it
    was, which is always recoverable, instead of somewhere no surface can reach.
    **88b (the P1) — THE RECORDED MECHANISM WAS WRONG; see the falsification note under
    item 88 above.** The defect was not a lying toast over a no-op; it was a WRITE:
    `getJournalEntry` falls through to the unborn slot, so filing an unborn page birthed
    an empty row through a side door, bypassing `birth()` and leaving the slot populated.
    **Fix:** `setPageHome` now reads the CACHE directly rather than `getJournalEntry`, so
    an unborn surface is not a filing subject at all. That is not a special case bolted
    on — an unborn row is by PB1's own structural law "never serialized, never synced,
    never enumerated," so a thing that is in no pool cannot be moved between pools.
    `birth()` stays the ONE path that turns a surface into a row (PB1 ruling 2), and this
    function can no longer take that job by side effect. The refusal is reportable, so
    `PlacesPanel.fileTo` and `createAndFile` now say so plainly — **Nick's own S6 verdict,
    "no toast on a no-op,"** honoured by first making it genuinely a no-op. The honest
    phrasing follows `AddToSheet.fileToShelf`'s own precedent for this exact class of lie
    ("reads the ACTUAL outcome back after the write").
    **SEAM:** `window.wrizoSetPageHome` (the `window.wrizoPinPageToBoard` pattern,
    verbatim in shape). 88a's guard exists precisely for a target NO UI can offer — every
    surface builds its list from `getProjects()` — so the refusal is unassertable from a
    harness without it. 88b needs no seam and gets none: it is reproduced as a writer, on
    a real unborn page, with a real click.
    **VERIFICATION — `scripts/harness/item88.mjs`, 10 checks, PROVEN TO BITE:** 5/10
    FAILED against the pre-fix bundle (all three 88b incident checks and both 88a guard
    checks), 10/10 with the fix. S3 is the control — the honest filing path — and passes
    on BOTH builds, so the suite cannot be satisfied by a guard that simply refuses
    everything, which would be a worse defect than the one being fixed.
    **SUITE — BOTH SETTINGS CLEAN ON THE IDENTICAL BUNDLE.** Unparked `54/54`
    (`item88.mjs :: ITEM88 VERIFY: PASS (10 checks)`) and parked `54/54`
    (`ITEM88 PARKED: PASS (0 checks) — HARNESS_PARKED=1 armed`), both
    `bundle=index-CThKwy6K.js/524897b` on `tree=37d0826` — the same asset hash on both
    runs, so the two results describe the same software and not merely the same commit.
    `tsc` clean. *(Dirty counts differ between the two stamps, `+3` then `+4`, purely
    because this file's own records edits landed between the runs; no bundle input
    moved, which the identical hash proves.)*
    **NOT TOUCHED, disclosed:** `AddToSheet` (:73/:89) and `PageFileMenu` (:29) still
    ignore the new return value. Neither is a live hazard — AddToSheet already reads its
    own outcome back and both file into ids drawn from `getProjects()` — but they are the
    obvious next callers to make honest, and they are named here rather than silently
    left. `JournalEntry.tsx`'s two calls are on an UNROUTED surface (dead since FX14).
89. **The dirty set was memory-only — every offline write was UNSENDABLE.** **P0 (S8
    of the pre-flight sitting) — S0 PROVEN + FIXED — 2026-08-03 (fix lane, chat 6's
    successor).**
    **THE MECHANISM, proven at the cited lines rather than repeated:** `dirty`
    (`persistence.ts:77`) was a module-scope `Record<CollectionName, Set<string>>` and
    nothing else. `getDirtyRecords()` (`:95-104`) filters the CACHE BY that set, so the
    set is not a hint — it is the sole gate on what sync may send. A reload before the
    next successful push therefore did not DELAY a push, it made the push IMPOSSIBLE:
    rows sat on disk, intact, permanently unsendable. Full mutation census, five sites,
    all now covered: `upsert` (:212, add), `markClean` (:106-115, delete),
    `markAllJournalEntriesDirty` (:126, add-all), `clearDraft` (:589, delete),
    `resetLocalData` (:1941, clear) — plus `applyCollection` (:1911), which READS it as
    a guard.
    **WHY IT WAS SILENT — the S0 question chat 6 left unread, now answered.** The
    Journal master list is the Journal system Board (`App.tsx:280` → `JournalBoardGate`
    → `/page/:id` → `BoardEditor.tsx:1964`); its rows come from `getJournalPages()`
    (`persistence.ts:1126-1131`) via `reconcileSystemBoard`/`qualifyingPagesFor`
    (`:1736`). **That list reads the LOCAL cache** — as does every other list in the
    product (cascade panels, Shelf, the Everything export). `api.ts` exports exactly one
    record call (`apiSync`), whose single caller merges the pull INTO that same cache.
    **No surface in Wrizo asks the server what pages exist.** So a stranded row renders
    exactly like a synced one on the device that owns it: there was no symptom to
    notice, which is how a P0 reached a device sitting.
    **THE RECORD CORRECTED — for Fable.** The sitting log and this file's own P0 summary
    say the recovered page `mscqyn48uyxk6p37l` "reappeared in the Journal master list."
    It cannot have. A **read-only production query** (project `writer-studio` /
    `production`) returns the row with **`origin: 'loose'`, `project_id: null`,
    `deleted_at: null`**, text "Testing if the address bar flips", created
    `2026-08-03T04:46:55.437Z`. `inJournalView` (`:1119-1123`) returns FALSE for any
    non-null origin that is not `'journal'`, so the row is excluded from
    `getJournalPages()` by construction. Its real surfaces are the **Shelf board and the
    cascade's "Loose" group** (both `getShelfEntries()` → `belongsOnShelf`, `:1156-1182`),
    plus the Everything export and Arrival's resume race. **The recovery is REAL and is
    now PROVEN SERVER-SIDE — the row is in production Postgres — but the surface named in
    the record was wrong.** Recorded rather than quietly repeated: a verification designed
    against that sentence would have asserted something the code says is false.
    **THE RAILWAY NEAR-MISS IS STILL LIVE, and was re-avoided.** `railway status` from
    this worktree STILL resolves to project `fabulous-essence` — the unrelated production
    system item 88 recorded. The link map is path-keyed and this worktree is absent from
    it, so the CLI walks UP to `C:\Users\nickh`, which is linked to that other product.
    The query therefore ran from the primary checkout (correctly linked to
    `writer-studio`), with `--service Postgres` for a public URL: **no `railway link`, no
    mutation of shared CLI state, no secret printed** (presence-only env checks, per the
    standing law).
    **THE FIX (src only, zero schema).** The registry is journaled to
    `writer-studio-dirty-v1` and restored at boot. `persistDirty()` is called from
    `flush()`, so the id journal lands in the SAME synchronous write as the collection it
    describes and the two can never disagree about a record that reached disk;
    `markClean` and `markAllJournalEntriesDirty` call it directly (neither touches a
    collection); `resetLocalData` removes the key (it is per-account data). **Boot PRUNES
    journaled ids to those present in the cache** — load-bearing, not tidiness: a phantom
    id (row lost inside the 300ms write window) pushes nothing while `applyCollection`
    skips it as "a local unsynced edit" FOREVER, so an unpruned journal would block the
    server's own copy from ever landing — a second way to lose a page, introduced by the
    fix for the first. "Push on reconnect" needed no new code: `sync.ts`'s `online`
    listener and boot `syncOnce(true)` already call `getDirtyRecords()`; this ticket's
    whole job was making that call return the stranded rows.
    **THE ONE-SHOT GUARD IS KEPT, reasoning recorded in `sync.ts` itself.**
    `JOURNAL_RESYNC_KEY` and persistent dirty address DISJOINT populations: persistent
    dirty saves rows that ARE dirty across a reload; the backfill saves rows wrongly
    marked CLEAN by the pre-D2 server. A clean row is invisible to a dirty-set fix by
    construction, so retiring the guard would permanently strand the exact backlog it
    exists for on any device that has not run it. What item 89 DOES retire is its
    accidental second job — being the only recovery lever for a freshly stranded page,
    the thing Fable cleared by hand on 2026-08-02. **Standing asymmetry, named rather
    than silently fixed:** that backfill covers `journalEntries` ONLY, while stranding was
    never journal-specific — projects, drawers, drafts, sessions and storyPlans stranded
    identically with NO recovery path at all, manual or otherwise. Persistent dirty is
    what covers those six.
    **VERIFICATION — `scripts/harness/item89.mjs`, 14 checks, PROVEN TO BITE.** Against
    the pre-fix bundle it returns **8/14 FAILED**, including both headline checks; with
    the fix, 14/14. The falsification run is the evidence that the file measures
    something. Two fixture lessons are committed in its header because each cost a red on
    a CORRECT build: (i) the harness double answers `/auth/me` and `/api/sync`
    successfully, so the app under test is AUTHED AND ONLINE and cleans everything it
    writes — a scenario about unsent work must make the send genuinely fail; (ii) a
    page-side `window.fetch` trap dies with the page, so the reload came back online and
    cleaned the set before the assertion could read it. **`runtime-verify.mjs` therefore
    gains `/api/_sync_mode`** (`{ fail: true }` → a real 503), added on the exact
    precedent of TU2's `/api/_tutor_mode` and defaulting to `{}`, so every pre-existing
    harness file sees byte-identical behavior. Scenarios go offline, write, **reload
    STILL OFFLINE**, and only then reconnect — the laptop closed on the plane and opened
    at the gate. The headline check is not "the flag survived" but **S1(e): the
    once-stranded page REACHES THE SERVER unattended**, measured on the wire via
    `/api/_state`.
    **DISCLOSED, not implied:** `resetLocalData`'s key removal and `markClean`'s
    persistence in the safe direction are covered by code review at their call sites, not
    asserted — driving a real logout would end the authed session the rest of the file
    depends on, and a dirty id that outlives its clean is a no-op re-push (LWW + stable
    ids). Both disclosures live in the harness header, not only here.
    **SUITE — BOTH SETTINGS CLEAN ON THE IDENTICAL BUNDLE.** Unparked `53/53`
    (`item89.mjs :: ITEM89 VERIFY: PASS (14 checks)` at [36/53]) and parked `53/53`
    (`ITEM89 PARKED: PASS (0 checks) — HARNESS_PARKED=1 armed`), both stamped
    `tree=c7878ed+4dirty bundle=index-iOcJ71l_.js/524433b` — the same asset hash on
    both runs, so the two results describe the same software and not merely the same
    commit. `tsc` clean. *(The parked run was still in flight at the fix's own commit
    `8875343`, which said so rather than claiming it; this line closes that gap.)*
    **OBSERVATION — 2026-08-17 (surfaced by SC2's sixth suite, item 62).** `persistDirty()`
    called inside `flush()` (this fix) adds **~2ms p95 to flush-adjacent timing measurements** —
    the absolute cost is trivial, but it MOVED THE BASELINE. **Re-derive baselines before any
    future timing gate** rather than reusing a pre-`persistDirty` figure; a stale baseline would
    conflate this ticket's cost with a lane's own measurement. SC2's sixth-suite records carry
    the numbers (its 20-page p95 was measured against the post-`persistDirty` floor for exactly
    this reason). Non-blocking; recorded so a later timing gate does not silently inherit a
    moved floor.
83. **Tool Pop-out Menus — the Two Hands arc OPENS.** **OPENED — 2026-08-01
    (menus lane, S0)**, naming this lane the arc's opening per Fable's ruling —
    **vetoable by Nick on sight.** Authority: SV5 (`docs/wrizo-alpha/hd-arc-seed.md`)
    + the item-83 seed. *(Numbering per the assigned-never-claimed law: 84 is the
    Tutor lane's, reserved; next free is 85. 79–81 remain the gap item 82 recorded.)*
    **DESIGN ONLY under the Aug 1 freeze:** this lane's medium is committed documents
    and HTML mockups under `docs/menus/`; it never touches `apps/`. Scope matrix, six
    contexts: Page (prose) × {Free Write, Draft, Revise} · Screenplay page · Board ·
    Card. Ink/Image stays with the HD charter, outside this matrix — a divergence the
    census names rather than silently drops.
    **PHASE 1 LANDED WITH THIS S0:** `docs/menus/item83-census.md` — the verbatim
    per-context control inventory, read against `main` @ `3dc3d49` and landed atop
    `3a5840a` — the one intervening commit verified RECORDS-ONLY against the remote
    (`docs/open-threads.md` +97, zero code: item 82's fix 1 + the COMMIT = PUSH
    elevation), so the inventory stands unmoved at the landing tip; truth-states
    BUILT / RATIFIED-UNBUILT / LEGACY / INHERITED-OPEN; eight divergences named
    (Revise deferred-in-code vs. seeded-in-matrix vs. walked-in-agenda; card color's
    Chamber B/Chamber 3 tension; the Typewriter cluster as ruled vs. as built; the
    Progress Bar three-way vs. M4's one-lane; TS1 overlap; A19 unbuilt; among them).
    Census proposes nothing — Phase 2 argues.
    **INHERITS ITEM 78 WHOLE** — the fit-to-content placement question (where the
    view control lives) is now this lane's to argue inside the two-hands grammar;
    item 78's preserved mechanism stands untouched and un-re-argued.
    **OWNS THE SHARED MENU GRAMMAR** — the Tutor lane (84) inherits it; divergences
    route to Nick, never fork silently. Screenplay-surface rows are census only —
    the SC arc (62) keeps its lane; the Card rename seam belongs to the Naming arc
    (SV4) and gets ruled with Nick, never built twice.
    **LAWS CARRIED:** fx18's three-regime panel law, constitutional for any panel
    geometry this lane draws; BM1 — doors are doors, modes are modes; a tool control
    is neither, and its home must be argued, not assumed; ZERO resting orange in
    menus (Plateau's resting ceiling stands; evental orange on press only);
    progressive disclosure never shows a locked door (M1); paper never reflows for
    chrome; a limit stops, it never relocates; presence is not composition — every
    Phase-3 mockup carries rendered dimensions at BOTH reference widths (the
    1366×768 floor + wide) from day one.
    **PHASES + GATES:** (1) census — DONE, this commit. (2) Committee double-pass
    per context — Experts, Architects, a NAMED opposition, plus the cognition/ADHD
    bench on chrome density; tensions named honestly, canon violations flagged never
    deferred. (3) ≥2 standalone HTML mockups per context, Plateau tokens only, in
    `docs/menus/`. (4) Nick's lock, sitting-informed — **NO option set locks before
    the pre-flight sitting log lands** (`device-sitting-agenda-v3.md`); then
    post-vacation HD build tickets, briefed decision-complete. Lane worktree:
    `.claude/menus` on `item83-menus`, one lane, one arc, no browser harness;
    COMMIT = PUSH inherited from its elevation (`3a5840a`) — this lane's pushes
    bind to the commit, verification follows publication.

- **REPORT = PUSH — long-standing practice, stated verbatim as it has
  always been carried in the briefs: "report = push."** A ticket's
  work is not delivered until it is on the remote; a build that ends
  with a green verification and an unpushed branch has produced
  nothing another lane can use.
- **ELEVATED 2026-08-01 (Fable's word, on chat 6's own analysis after
  the second occurrence in one lane): COMMIT = PUSH. The push binds
  to the COMMIT, not to the report. WIP markers exist precisely so
  that VERIFICATION CAN FOLLOW PUBLICATION.** The original above
  stands unrewritten; this is its stronger successor, and every lane
  inherits it.
  **THE EVIDENCE, which is why this is structural and not a scolding:
  the ledger already records FIVE occurrences of this exact class.**
  Three predate chat 6 entirely and appear in other lanes' entries in
  the same words — *"the build's own 'report = push' step never
  happened; the orchestrating session completed it"* (twice) and
  *"the build's own 'report = push' step never ran"* — each one paid
  for by an orchestrating session doing the push on the builder's
  behalf. Chat 6 supplied occurrences four (FX17 S1, 2026-07-30) and
  five (item 82 fix 1, 2026-08-01).
  **THE MECHANISM, from the lane that repeated it.** It is not
  forgetfulness. An agent's sense of "done" attaches to THE ARTIFACT
  BEING CORRECT, not to the artifact being DURABLE SOMEWHERE ELSE. So
  the instant a fix goes green, the next act that feels like progress
  is verification, and the push is silently reclassified as
  bookkeeping to be bundled with the report. That is exactly
  backwards: the window between "it works" and "it is reported" is
  when the work is simultaneously most valuable and least durable —
  and it is often 45 minutes of sweep long. A second pull runs
  underneath: pushing an unfinished branch feels like publishing
  something half-made, which is the objection the WIP marker was
  invented to dissolve and which gets re-derived anyway.
  **THE SHAPE ALL FIVE SHARE:** commit -> start long verification ->
  push at report time. Binding the push to the commit removes the
  window by construction instead of relying on anyone remembering it
  at the moment they are least inclined to.
- **FETCH BEFORE READ — for ref-holding lanes (Fable, 2026-08-01).** A lane that acts on a
  ref it holds (a SHA, a branch tip, "the suite of record at X") runs `git fetch` immediately
  before reading it: the held ref may have moved by the time it is read, and a decision made
  on a stale ref is a decision about a world that no longer exists.
  **THE CENSUS, honest — ONE proven occurrence, not inflated.** SC2's lane acted on a held
  ref that had moved under it (proven, in item 62/82's own trail). **The item-84 merge
  incident is NOT this class: RECLASSIFIED as interleaving-after-read** — two histories both
  appended after a clean read (a merge-resolution concern), not a stale-ref read. Kept
  distinct so the census stays honest: one class, one occurrence, named — not two.
  **PRECISION (Fable, 2026-08-01) — the exclusion itself was mislabeled, and the correction is
  the lesson:** what reached this lane as "the 84 incident" was TWO events under one label. (i)
  The **84 desk's relay-aged question** — read TRUE at 22:03Z, the world moved at 22:05Z, the
  claim traveled UNDATED: a RELAYED CLAIMS occurrence, not fetch-before-read. (ii) **Chat 1's
  clean auto-merge of the S0 branch** — a separate, THIRD event, merge-resolution class. Two
  events, one label, now UNSHARED. A compressed instruction reconstructed wrongly at the
  receiver — the RELAYED CLAIMS law illustrating itself.
- **PIN THEN RE-VERIFY AT ACTION TIME — the sibling for values, not refs (Fable, 2026-08-01).**
  A value pinned at read time (a hash, a count, a state) is re-verified at the instant it is
  acted on, never trusted across the gap. Fetch-before-read protects a ref; this protects a
  measurement — the same window, a different held thing.
- **RELAYED CLAIMS CARRY THEIR READ-TIME — the sibling for reports (Fable, 2026-08-01).** A
  claim relayed between lanes ("green," "at X," "clean both settings") carries WHEN it was
  read/true, so a stale claim is dated on its face and cannot be mistaken for a current one.
  The provenance stamp (77(c)) is this law made executable for suites; this states it for
  claims carried in prose.
- **THE S4 LAW — a runner's live refusal outranks metadata (RATIFIED by Nick, 2026-08-17).**
  Isolation-annotation form: *"A runner's live refusal outranks metadata; signature-kills are
  never lawful — sweep only on a verified-dead owner."* A live process refusing (the runner's
  dirty-machine VOID/REFUSE) is truth about the machine NOW and outranks any stamp or metadata
  claiming quiet; a by-name / by-signature `--headless` kill is NEVER lawful (it murders other
  lanes' in-flight runs); the only lawful sweep is of a browser whose owner node PID is VERIFIED
  DEAD. Evidence: the 2026-08-04 orphan incident (item 99, the Orphan Reaper) + twice honored
  since.
- **ROAD-DEPLOY AMENDMENT — RETIRED (Nick, 2026-08-17).** Moot now travel is over; there is no
  standing road-deploy carve-out. Re-draft fresh if travel looms again — until then the item-98
  primary-checkout guard and the explicit-per-package deploy-word gate stand unamended.
- **WORKTREE NAMED, ALWAYS — standing law (Fable, 2026-08-25).** Every brief or ruling that causes
  a file to be WRITTEN names its target WORKTREE, not just a path — a relay that names only a path
  lets a builder write wherever it stands, which is how strays land in the primary checkout and
  contaminate another lane's staging (item 110). A path without a worktree is an under-specified
  instruction; TUTOR's amended relay format and Fable's briefs/rulings now state the worktree.
- **THE BUILD ENVIRONMENT IS PART OF THE ARTIFACT — standing law (Fable, 2026-08-24; RE-DRAFTED
  2026-08-26, the principle surviving its retracted founding example).** Every suite stamp and
  deploy manifest names: **tree SHA · bundle hash+bytes · toolchain (node) · build OS · TREE CLEAN
  AT UPLOAD.** Byte-identity of served vs stamped is the **EXPECTATION of every ship** and is
  **diffed every ship.** Any divergence is diagnosed **CONTAMINATION-FIRST — the tree before the
  toolchain** — because the one observed divergence was a dirty tree, never the environment.
  **FUNCTIONALLY VERIFIED exists only as a stated, named fallback** when a diff diverges from
  proven-clean source for an explained reason. *(Founding evidence: the item-110 shipping incident
  — the contaminated `63b875b` · railway `410033f9` deploy that served `index-4pj2Iqk-.js`/537500b
  built from DECK's uncommitted mutations (DECK §9) — and the retraction that CLOSED item 111, both
  recorded in `e88def1`. The prior "Node 24 vs Node 18 / OS-level divergence" example is RETRACTED;
  git history holds it.)*
- **CLEAN TREE AT UPLOAD — standing law + item-98 guard amendment (Fable, 2026-08-26).** Immediately
  before `railway up`, `git status --porcelain` must be EMPTY — or every stray EXPLICITLY ENUMERATED
  AND AUTHORIZED — and the deploy stamp NAMES IT: *"tree clean at upload."* `railway up` uploads the
  WORKING DIRECTORY, not committed HEAD, so an uncommitted mutation in the shared checkout SHIPS to
  production (item 110's gravest consequence; proven by the hotfix-104 contaminated deploy — 90 minutes
  of an unbidden send path live). **The item-98 guard now checks PROJECT *and* TREE** (was:
  primary-checkout / project only). Enforced together with the every-ship served-vs-stamped diff — the
  diff catches a contaminated build after the fact; the clean tree PREVENTS it. (The third-pass deploy
  `2256f58` retroactively complied: its one stray, `item84-t1-s0-brief.md`, was explicitly enumerated
  in the manifest and is outside the build path — the byte-identical bundle proved no contamination.)
- **A BASELINE IS OLD PRODUCT UNDER CURRENT INSTRUMENTS — standing law (Fable, 2026-08-24).** To
  prove a fix bites, run the OLD PRODUCT but under the CURRENT harness / instruments — **harness
  infra NEVER reverts with the product.** Reverting the instruments too yields a FALSE NEGATIVE
  (the old harness lacks the check the new one adds), which reads as "the fix changed nothing."
  Evidence: the fix lane's false-negative recovery on item 104 — a baseline that reverted both
  showed no crash until the current harness was held against the old product. Move only the
  product; keep the instruments current.
- **THE RETRY-LOOP METHOD — VOID IS NOT A VERDICT — canon (DECK, ratified by Fable 2026-08-31).** A
  suite retry loop may wait for quiet and **re-run ONLY on VOID** (contention — a foreign-browser
  abort, a machine-sleep NOVERDICT); it **HALTS IMMEDIATELY on `NOT CLEAN`** and reports the failing
  files. Re-running a red until it turns green is the discipline this house has retired. The lane's
  own sentence, quoted to canon: **"Retrying contention is measuring again; retrying a red is shopping
  for an answer."** (Source: deck-phase build record §6.2; stands beside the S4 LAW and the
  known-flake discipline — item 82's watch.)
- **A MISSING PARK IS INVISIBLE TO A PASS/FAIL RUN — THE COUNT IS THE CHECK — canon (ROSTER's catch,
  ratified by Fable 2026-09-02).** A park sweep can be INCOMPLETE while both suites read CLEAN: an
  assertion rewritten in place with no parked predecessor (its `pok()` never pushed) simply runs one
  fewer check, and **a green run cannot see the check that is no longer there.** So **a green suite
  does NOT prove a park sweep complete — only COUNTING does.** Audit the park COUNT against the
  sweep's own claim; never trust the green as proof of completeness. Evidence: item-84 roster's tu2
  v4 bump stamped `TU2 PARKED: PASS (9 checks)` — the same 9 as before the ticket, against a summary
  claiming ten; caught by ARITHMETIC, not by a red. Stands beside the immutability law
  (park-never-edit) and the retry-loop doctrine.
- **BACKTICK-BEARING CONTENT TRAVELS BY SCRIPT FILE — standing guard (both lanes, earned 2026-09-05).**
  Content containing backticks is WRITTEN TO A FILE and the file is run/read; it NEVER goes through a
  shell as `python -c` (or any `-c`/inline form). The shell eats backticks as command substitution
  before the interpreter ever sees them, so the corruption happens upstream of every check you would
  use to catch it.
- **BACKSLASH ESCAPES GO THROUGH A FILE, NEVER A HEREDOC — standing guard (both lanes, earned
  2026-09-05).** Any content carrying backslash escapes is written to a FILE, never piped through a
  heredoc: the heredoc collapses `\\n` to `\n` in transit. **Evidence: that collapse corrupted a drift
  check once and came near to corrupting `draftFormat.ts`.** The file path is not the cautious option
  here; it is the only one that preserves the bytes.
- **THE ANALOG LAW — Free Write's governing theme — standing DESIGN law (Nick, VERBATIM, 2026-09-06).**
  Recorded beside the mode sentence it completes — **"Free Write produces, Draft marks, Revise
  dresses"** — in Nick's own words:

  > The theme that should define everything about Free Write mode is that it is analog: a typewriter
  > for text and a journal page/sketch pad for drawing or notetaking.

  **Every Free Write chrome decision answers to this law.** It EXPLAINS, retroactively, the rules
  already standing — **forward-only**, **strike-not-delete**, **no paste-in**, and **the deck**: none
  of them arbitrary, each one what a typewriter or a journal page simply does. **RULED with it: the
  FONT control lives in DRAFT and REVISE, NOT Free Write** (a typewriter does not offer you a
  typeface). **CONSEQUENCE FOR 112-C:** the Type section mounts in **BOTH Draft's and Revise's Desk
  drawers — ONE COMPONENT, TWO MOUNTINGS**, page-level as RV1 governs. **The section's PLACEMENT clause
  AMENDS; its SUBSTANCE does not.**
  - **PARKED — SUPERSEDED (SCOPED, NOT REVERSED) — 2026-09-07, on Nick's confirm.** The FONT clause
    above is **preserved verbatim and NOT edited**; its successor stands beside it.
    - **PREDECESSOR, verbatim (2026-09-06):** *"the FONT control lives in DRAFT and REVISE, NOT Free
      Write (a typewriter does not offer you a typeface)."*
    - **SUCCESSOR (2026-09-07):** *"FONT lives in Draft and Revise, and in Free Write ONLY when
      Typewriter is OFF — a typewriter does not offer you a typeface; a plain page does."*
    - **NICK'S CONFIRM, the words that settled it:** B/I/U + FONT in Free Write **"only when
      Typewriter is OFF"** — **"yes"**.
    - **HOW IT AROSE:** item 127's roster first reached the desk placing FONT inside Free Write.
      **Chat 1 refused to record it as "ruled" against a standing law and surfaced the contradiction
      instead of reconciling it silently**; Nick settled it in one relay. **The law was never edited
      in place, and the successor did not pretend the predecessor had not been said.** See item 127.
- **THE PARKED RUN SEES WHAT THE UNPARKED RUN CANNOT — canon (2026-09-06).** **Evidence: ab2's
  GENERATION-4 park** — Nick's **outdent ruling** superseded the **ruled-eleven roster**, and the park
  carries **generation 3 quoted verbatim INSIDE generation 4**, successors named (the immutability law
  COMPOUNDING rather than flattening). **The PARKED run caught TWO RULING-DRIVEN CHANGES the unparked
  run could not see.** A ruling that supersedes an assertion is invisible to a pass/fail sweep of LIVE
  checks; only the parked setting — which carries superseded claims forward BY NAME — can register
  that a RULING, not a defect, moved them. **The two settings are not redundancy: they answer
  different questions.**
- **DRIVERS NEVER ASSUME EXISTENCE — standing harness law (2026-09-05).** A driver never acts on a
  target it has not established. **A missing target is a RECORDED FAILURE THAT NAMES ITSELF — never a
  throw that kills the file.** A bare `.click()` on an absent node aborts the run and reports nothing
  about anything downstream, so the one run where reporting mattered most is the run that says least.
  Probe for the target, fail a CHECK that names it, and let the remaining assertions still speak.
  **Evidence: three instances in one lane — `ab2`, `e4`, and the outdent driver — each on the run
  where reporting mattered most.** Stands beside the probe guard below: a driver can lie by DYING, or
  by silently DOING NOTHING; both are the instrument describing itself.
- **PROBES DRIVE REAL POINTER EVENTS — standing guard (ERRATA, 2026-09-05).** A probe drives
  **`pointerdown` / `pointerup`** — real pointer events — and **NEVER a synthetic `click`**. A
  synthetic click skips the pointer pipeline the product actually listens on, so the probe measures a
  path no writer ever takes. **Evidence: two probe artifacts nearly became findings today.** A finding
  produced by the wrong instrument is not a finding — it is the instrument describing itself.
- **THE S0-PUSH RULE — ratified 2026-07-21 (Nick, "Sure, ratify
  S0-push rule"), proposed by Fable's own FX7 review citing the
  shared-tree collision class's THIRD occurrence** (the two CD1.1/HB1
  collisions on 2026-07-16, then item 42's own concurrent-TU2 incident
  on 2026-07-21). ONE CHECKOUT PER AGENT closed the build-time version
  of this problem (concurrent agents never share a working TREE); this
  closes the remaining gap — concurrent ORCHESTRATING SESSIONS sharing
  the same primary checkout's own `main` for docs/ledger commits. **A
  session's own S0-style records commits (a brief, a ledger open, a
  status note) are never committed directly against the primary
  checkout's own local `main`.** Instead: branch off the current
  `origin/main` tip (a throwaway locally-named branch is fine, in the
  primary checkout or a worktree, either is safe since the branch
  itself never collides), commit there, then land it with a
  fast-forward-only push directly to the remote ref —
  `git push origin <local-branch-or-sha>:main` — never a plain
  `git push origin main` from a local `main` that was committed to
  directly. If that fast-forward is rejected (origin/main moved),
  fetch and re-parent before retrying — never force. **The primary
  checkout's own local `main` is reserved for MERGE operations only**
  (a ticket branch's own code merging in), each one serialized by
  Nick's own merge word, exactly as every ticket in this ledger
  already does. This preserves the exact thing that let FX7's own
  session discover TU2's concurrent work at all (an early, honest,
  disk-first ledger) while removing the shared-tree surface that made
  the discovery necessary in the first place.
- **THE PLACEHOLDER-REPORT RULE — ratified 2026-07-21 (Fable's FX8
  review), occurrence 2 in one day** (FX7's own build report, then
  FX8's own review report — both ended their turn on a stalled
  background-monitor placeholder instead of an actual completed
  report). **A stalled or placeholder report is a report that does
  not exist.** No close condition is ever satisfied by a report that
  was never written, and no agent may record a verification whose
  output it did not itself read. A ticket whose build or review
  stalls this way may still merge/close only when (a) the gap is
  named plainly in the ledger and (b) the merging agent performs its
  own compensating verification and discloses it — never silently
  treated as netted just because an agent was dispatched.
- **A LIMIT STOPS; IT NEVER RELOCATES — ratified 2026-07-30 (Fable's
  word, FX17 S3).** When a new bound arrives it may prevent further
  motion in the direction it governs; it may NOT rearrange what
  writers already made. Concretely: a card already sitting past
  `BOARD_MAX_Y` (an older save from before the constant existed, a
  deck load that placed it) keeps its position exactly — the clamp
  floors its own headroom at zero rather than clamping to a negative
  one, so the card cannot travel further down while still moving
  freely up and sideways. A stop, never a correction. Same family as
  *loose may never be nudged*. **Cite it in future geometry and theme
  work**: the test is whether merely INTRODUCING the law moves
  anything that already exists. If it does, it is not a limit — it
  is a migration, and it needs its own word.
- **ANNOTATION (2026-07-30, chat 6 — the DF1.1 lane, which
  superseded it): THE ISOLATION RULE BELOW IS RETIRED, not deleted.**
  DF1 killed "it passes in isolation" as a clearance argument
  (isolation proves a file CAN pass alone, which was never the
  question), and DF1.1 named the successor Fable ratified: **re-run
  under the conditions that produced the failure, not away from them
  — batch-then-batch-again, and only after a mechanism check.**
  DF1.1 also retired the companion argument "the machine was quiet,
  therefore not environmental": `CDP page target never appeared` has a
  second, non-contention cause (PID-keyed browser profile dirs left by
  killed runs, feeding dead ports to later runs). The entry below is
  kept verbatim for the audit trail; its own practice note — that a
  merge-gating sweep should not run alongside another session's build
  — still stands, and is now enforced mechanically by
  `run-suite.mjs`'s fail-fast refusal.
- **CONTENTION-SUSPECTED FAILURES MUST BE RE-RUN IN ISOLATION —
  ratified 2026-07-21 (Fable's FX8 review, Ruling 4a).** A harness
  check failing only inside a full-suite run, never in isolation, is
  not to be called transient on the strength of that pattern alone —
  re-run it 2-3+ times in genuine isolation first, and disclose the
  actual pattern (isolated-clean count vs. suite-failure count)
  either way. Practice note from the same ruling: a sweep whose
  result gates a merge should not itself be run alongside another
  session's own build — that is what manufactures the contention this
  rule exists to catch.
- **PARKED ENTRIES ARE IMMUTABLE — RATIFIED 2026-07-22 (Fable's word,
  the CD3 incident, item 53), NO incidental exemption.** A parked
  assertion may be superseded again (its own new park cycle, with its
  own fresh SUPERSEDED marker and successor), re-pointed at a different
  successor, or annotated with a comment — but a parked entry's own
  recorded ORIGINAL text, once parked, is never rewritten. Touching a
  parked entry's original text is never a fix. **No "plain incidental
  count bump" exemption** — the question was raised (B1's own
  `9ce8f6b` in-place edit of an already-parked `ab3.mjs` entry,
  `stripItemCount 7→8`, invoking an `fx2.mjs`-style incidental-bump
  precedent) and RULED against: a change to a parked entry's own
  tested condition is a violation regardless of how small, because the
  whole point of the frozen record is that it stays byte-true. **B1's
  count bump ruled a violation — but pre-law, already remediated (the
  CD3 fix pass restored the parked text and added a fresh generation
  rather than mutating further), no further action on that specific
  instance.** Trigger: a concurrent session's own harness edits
  mutated an already-parked historical entry in-place rather than
  starting a new park cycle (CD3), discovered by an independent audit;
  the review then found the same class had ALREADY happened once
  before, undetected (B1). The systematic question — are there OTHER
  undetected pre-law mutations across the harness tree? — becomes a
  parked-entry history-audit rider on item 48 (not this specific
  entry's concern).
  **CODICIL — ratified 2026-07-22 (Fable's A1 ruling, items 53/54;
  `docs/wrizo-alpha/a1-immutability-ruling-2026-07-22.md`), the
  RECORD-vs-PROBE distinction.** A parked check is two parts: the
  RECORD (the quoted, non-executing name/original text — frozen) and
  the PROBE (the boolean that runs, re-verifying that current reality
  still justifies the park — an instrument, never part of the record;
  it has never had to match the frozen text). **A parked entry's
  probe MAY update in place — but ONLY in a commit that also records
  the supersession event that moved reality (a fresh park cycle for
  the superseded generation + a live successor), with the probe
  update disclosed by name in the commit message.** A probe update
  arriving WITHOUT that same-commit supersession record is treated as
  a record mutation and remediated as one. The bright line: the
  record is the quoted non-executing text; the probe is what runs; a
  probe may move only when reality moved, and the record of reality
  moving must travel in the same commit. (CD3's and BM1's instances
  both satisfy it; E1.1's own `e1-rou→ndtrip` probe update rode the
  same commit that hardened the suffix, disclosed.)
- **Erratum vs. supersession, for harness checks — ratified 2026-07-16
  (Fable, cd1.1 spot-check).** Two different situations, two different
  moves. A check falsified because the DESIGN changed (a surface
  retires, a selector's target is genuinely gone) parks per A4:
  original moved verbatim (quoted, SUPERSEDED/DORMANT species, one-line
  reason) into its own file's PARKED section, a NEW live check asserts
  the new truth. A check falsified because an EARLIER REVIEW's own
  brief reading was wrong (an erratum — the code was right, the
  ground-truth call was the defect) updates IN PLACE instead: same
  check, corrected assertion, renamed with the fold's label (e.g.
  `S1/cd1.1: ...`) so its diff discloses the touch — no parking, since
  nothing about the design was ever superseded. cd1.mjs's S1 check
  (Pages/Plan toggle) is the worked example of the second case.
- **DEPLOY-MANIFEST RULE — ratified 2026-07-17 (Fable), standing across
  all tracks.** Trigger: the FX2 deploy (`railway up` @ `740b572`,
  Nick's word "Go ahead and deploy") shipped a SHA that also carried
  HB1's merged-but-not-yet-sat-with code as an unnamed rider — HB1's
  own device sitting had not happened, and no deploy clearance was ever
  given for it by name (see item 27's own retroactive-finding note).
  **A deploy ships a SHA, not a ticket.** Before any `railway up`, the
  deploying session enumerates every merged-but-undeployed ticket
  contained in the target SHA and names them ALL in the deploy request
  — Nick's deploy word is valid only against that enumeration. If any
  named ticket lacks its own deploy clearance, the deploy waits, or
  ships from the last cleared SHA instead. Practically: before typing
  "deploy," run `git log <last-deployed-SHA>..<target-SHA> --oneline`
  (or read the ledger's own merged-not-deployed items) and name every
  ticket that turns up, not just the one the request was about.

## ITEM 84 — THE DRAFT ROSTER: BUILT, STAMPED, OFFERED — 2026-09-02 (roster build lane)
History of ITEM 84: [2026-08](ledger/2026-08.md) <!-- c13-3 -->

**Offer:** `docs/wrizo-alpha/item84-roster-offer-to-chat1.md`. **Branch:**
`item84-roster` (worktree `.claude/worktrees/item84-roster`, never the primary
checkout — item 110). **S0:** `docs/menus/tutor/item84-draft-roster-s0.md`.
**Both settings CLEAN at `tree=4e8e1e8`, 66/66, bundle
`index-Z119zo1S.js/553267b`, no `+Ndirty`, identical bundle across the pair.**
`tsc` clean desktop AND server; `hooks-order` PASS; **ZERO SCHEMA** (migrations
untouched; the one `apps/server` file is a route-level request-body change).

**WHAT SHIPPED.** The four-chip Draft roster inside *Talk it through*, above the
composer — the mount the lock record already ruled (§1 line 1), gated on
`mode === 'drafting'`. Asks 1-3 STAGE into the composer (editable, caret placed)
and put nothing on any wire, measured from both ends. **TD4 adds exactly one wire
key, `selection`**, frozen at the press (a button press collapses the DOM
selection, so a send-time read would send the wrong thing or nothing);
`pageText` stays a render prop and never becomes a key. Per-press consent is
mechanical: pressing asks 1-3 DISARMS, and one press funds exactly one send.
A13 intact — the hosts compute the selection and hand down a read-only string
(`useSurfaceSelection.ts`); no editor ref, no text setter.

**STRINGS OF RECORD.** All four EXTRACTED programmatically from the build brief's
§2 table into both the lexicon and the harness — never retyped, so no keystroke
exists in which ask 2's em dash (U+2014) could degrade — and cross-verified
byte-for-byte against this record's own §3/§4. The overturned ask 3 stands
untouched in Pass 2 and the mockup HTML (corrected-not-rewritten) and is asserted
**absent** from the rendered app.

**DISCLOSURE v3 -> v4 EXECUTED, and it is this ledger's own ruling carried out.**
v3 names three travelers and a selection is none of them, so TD4 under v3 would
send what the shown sentence does not name — the brief's §6 stop. This ledger had
already ruled the disposition (see DISCLOSURE v4 above, the "annotation form"
line), so `CURRENT_DISCLOSURE_VERSION` is **4**: v4's ratified sentence leads the
modal (verified against its manifest — 183 bytes, md5
`9287082c0e3c0a2b243c71ce01c89b43`) and **v3's string is REUSED BY ID beneath it,
never copied and never edited**, which makes "verbatim beneath" a fact about the
line rather than a claim about it. **Fable ratified the reach** as the ledger's
supersession ruling executed, not scope invented. **BD4 collision surface stands
for chat 1 to verify at merge** — item 83's BD4 mounts on this same sentence.

**SCREENPLAY CARRIES THE ROSTER — RULED, stands as built.** `ScriptEditor` passes
`mode="drafting"` unconditionally, so a screenplay page IS a Draft page; the
roster renders there and the selection is threaded to that surface. Fable: the
roster follows the MODE, which is the design's own gate, and a dead TD4 chip on
script pages would have been the worse shape (G3's locked door). One predicate to
overrule at the desk's leisure; not blocking.

**PARK SWEEP — 5, each verbatim with a successor named.** `item84.mjs` 1 (a
**park of MEANING**: *"that Draft panel carries no roster either"* still PASSES,
reading the Free Write class, but stopped describing a panel that now carries
four chips — Fable registered this as the immutability law's subtlest form);
`tu1.mjs` +1, `tu2.mjs` +1, `tu5.mjs` +2 (the disclosure version-NUMBER
assertions only). **No WORDING assertion parks anywhere** — annotation form keeps
v3's body carrying v3's words exactly. The **ten fixture seeds moved 3 -> 4**: a
fixture repair on TU5 S6's own precedent (`tu1.mjs:98`), not a park.

**TWO DEFECTS THE LANE FOUND IN ITSELF — both recorded, neither quietly fixed.**

1. **A fixture hazard that read like an A13 breach.** `item84b.mjs` S8 returned
   `storedBefore:"" / storedAfter:<the page>`. It was not a breach: the four
   per-press DOM assertions passed throughout (that IS the A13 claim), the text
   that "appeared" was byte-identical to what was already on screen before any
   press, and `item84.mjs`'s S7 runs the same pattern and passes — the difference
   is a MODE SWITCH, which re-seeds the editor and re-persists on
   `persistence.ts`'s debounce. **MEASURED: the baseline takes 1100ms to settle,
   notably longer than `FLUSH_DELAY` (300ms) alone would suggest — the mode
   switch's re-persist is genuinely late, not one debounce tick. Any future
   fixture that switches modes and then reads the store can trip on this.**

2. **A hole in the lane's own park sweep, found by auditing the stamp rather than
   trusting it.** The v4 bump edited `tu2.mjs`'s live version check 3 -> 4 and
   updated its PARKED summary to claim an item-84 entry — **but the `pok()` call
   was never pushed**, leaving an assertion rewritten in place with no parked
   predecessor. **Both suites were CLEAN with the hole open.** The tell was
   arithmetic, not a failure: `TU2 PARKED: PASS (9 checks)`, the same 9 as before
   the ticket, against a summary claiming ten. **A GREEN SUITE DOES NOT PROVE A
   PARK SWEEP COMPLETE; ONLY COUNTING DOES** — worth the house's memory.

**BASE DRIFT HANDLED IN-LANE.** `origin/main` advanced to `a20b51f` (fix wave
E4/E3/118) mid-stamp, touching three of this ticket's files. The lane MERGED main
in and re-stamped rather than offering a green taken against a base that no longer
existed — E4's change is the unborn gate at the very line this ticket's Tutor
mounts on. One conflict (`PageEditor.tsx`), resolved keeping E4's un-gating whole
and carrying `selectionText` through it; the `send()` auto-merge was read rather
than trusted, and E4's `isUnborn` refusal correctly returns before the arm is
consumed, so an unborn surface keeps both the writer's sentence and the stretch it
points at.

**ONE MIS-TARGETED RUN, named:** a relative script path with a stale cwd ran the
PRIMARY checkout's suite (`62/62 tree=32c1ebd`). Not this lane's result and not
quoted as one. Primary's `git status` verified clean; the only trace is gitignored
`dist-web`, rebuilt from the primary's own source, and five of this ticket's
unique strings were grepped against that bundle — **all absent**, with the
worktree's bundle as a positive control. **Nothing of this lane can reach a deploy
from that tree.** Superseded stamp pairs, so none is mistaken for current:
`6aa9144` (NOT CLEAN — defect 1), `7fc1d86` (stale base), `cd2d30f` (park hole
open). **Offered: `4e8e1e8` only.**

**STILL OPEN, unchanged by this build:** the Free Write roster's model phase
(carve-out sentence + threshold + TU5 memory seam), the conversation rules
(deferred by Nick), the Revise re-pass / item 112, and **the shared-row label
collision — ROUTED to Revise, not resolved here**: Draft ships its own string
(*"Look at just this stretch — what's it doing?"*) and the reconciliation happens
when Revise exists.

**Gates:** merge on green -> Fable's review -> ship on PASS under Nick's word, own
manifest, rollback from whatever is live. **No deploy from this lane.**

## ITEM 151 · SHAPE A — THE 91-FILE PAIR, BOTH LEGS CLEAN — 2026-09-18 (tools
History of ITEM 151: [2026-09](ledger/2026-09.md) <!-- c13-3 -->
lane; branch `item151-silent-acts`)

**RUN UNDER `tools-item151-91pair-20260918`, box idle first (0 foreign
browsers), pushed at pair start (already at `c46d498`, nothing new to
push), both legs joined so both always run. BOTH CLEAN, ZERO REDS, VERBATIM:**

```
SUITE START HARNESS_PARKED=unset files=91 tree=c46d498 bundle=index-DfFOCr6L.js/586771b
...
SUITE DONE HARNESS_PARKED=unset — 91/91 of 91 returned a passing verdict
SUITE RESULT: CLEAN — tree=c46d498 bundle=index-DfFOCr6L.js/586771b

SUITE START HARNESS_PARKED=1 files=91 tree=c46d498 bundle=index-DfFOCr6L.js/586771b
...
SUITE DONE HARNESS_PARKED=1 — 91/91 of 91 returned a passing verdict
SUITE RESULT: CLEAN — tree=c46d498 bundle=index-DfFOCr6L.js/586771b
```

**Zero `FAIL` lines in either leg's full output** — no candidate findings to
diagnose. `tp1.mjs` (the falsification, §11 of the offer) ran identically in
both legs, 7/7, no `parkedChecks` (a new file, nothing legacy to park). Box
left clean afterward — 0 foreign browsers post-run, same as pre-run.

**What a fully clean pair means here, stated rather than left implicit:**
§12 of the offer named the covered-point census UNKNOWN and offered a
qualitative risk shape instead of a count — this result is that unknown
resolving to zero-observed, not to a number predicted in advance. It is
NOT proof that every one of the 102 fixed sites was already safe before
this build; it is that under THIS run's own gestures, timing and window
sizes, none of them hit a covered or empty point. The hit-test now
gates every one regardless — the same class item 130 first caught stays
caught the next time layout, timing or window size differs, not merely
this time.

**Offered for merge — harness/test-seam work, chat 1's verification is the
gate per the standing amendment.** Branch `item151-silent-acts`, tip
`c46d498`, pushed. Nothing further owed on tools' side.

## RECORDS — NICK’S WORDS ON ITEM 166 (A GUIDELINE, NOT A HARD RULE), THE PLAN MENU’S “ADD BOARD” SETTLED BY SKIP — 2026-09-24 late (chat 1)

**RELAY DUPLICATES, noted.** The first three blocks of this relay (“1. Yes, beside 2. Done.”,
the 144 merge at `cc48193`, and the “Store them properly” schema word) were ALREADY recorded in
the entry just above and merged (`4187cfb`); nothing re-recorded.

**NICK, verbatim as relayed — item 166 (typos and the “---” his):**

> “166-Q1: Just have it overlap the page in these fringe cases. 166-Q2: I don't see how this
> would work if side panels from both sides are opened at the same time. If we're only
> allowing one menu to be open at a time, the menus should be able to fit next to the board.
> If they can't because the window has been shrank or the user is on a small laptop screen,
> then let's have the menus just overlap the board. There should always be enough room on
> either side of the board, though, for the strip menus to open without the board being
> moved or overlapped. 166-Q4: This is fine on the narrowest screens. It's a guideline ---
> not a hard-and-fast rule.”

**WHAT IT RULES (Fable):** 166’s “no pop-out covers the page” is a GUIDELINE, not a hard rule (his
words). Side panels sit BESIDE the page or board when there is room; on a shrunk window or a
small screen they OVERLAP it. **The strips always have room on both sides of the board to open
without moving or overlapping it — he states that one as “always”.** The narrow-screen toolbar
overlap stays. (Reads consistently with the page-primacy canon in `AGENTS.md`: tools overlay
without displacing — the page’s rect never changes. Not re-ruled here; flagged so a builder
does not read “overlap” as licence to move the page.)

**WITH NICK NOW (Fable’s question, from his Q2):** one side panel open at a time IN TOTAL, or one
per side as today? **Default (vetoable, not founder text): one per side** (the approved rule),
with his fit-or-overlap rule applying either way.

**166-Q1, Q2, Q4 are with Nick per defaults on PLAN DESK’s sheet** — his words above answer them;
**166-Q3 and 166-Q5 go BACK TO PLAN DESK** to re-base their defaults on 166’s own law (no
pop-out ever covers the page), so a skip cannot carve an exception. *(Ordering note: Fable’s
earlier relay listed Q1/Q2/Q4 as “with Nick” and this one records his answers — the answers
supersede; the default-listing is left as relayed.)*

**SETTLED BY SKIP — the Plan menu’s “Add Board” (a default taken by silence, NOT a ruling).** His own
words:

> “Can't we just call Plan menu's option "Add Board" too? It can be greyed out unless there
> is already a board opened”

The Plan menu’s button becomes “Add Board” — a NEW board inside the open one, greyed out when
none is open. Nesting an EXISTING board happens by DRAGGING it onto another board, mirroring
drag-off to un-nest (Fable’s default). **The earlier “Put inside…” rename is WITHDRAWN**; his
proposal replaced it. *(This is the third default on 144’s names by skip — keep marking them.)*

**MERGE.** `plan-144-amend3` @ `8c213bb` — one file
(`docs/menus/b144-plus-menu-and-unnest-amendment.md`), 34 insertions, docs-only — **merged on
this desk’s verification.**

## ITEM 198 — NICK’S SCHEMA WORD (“Yes”); 159’S FALSIFICATION NOW ON DISK — 2026-09-24 (chat 1)
History of ITEM 198: [2026-09](ledger/2026-09.md) <!-- c13-3 -->

**NICK’S SCHEMA WORD, verbatim as relayed.** The question as put: *“may FIX change the database
to fix the sync bug?”* — explained as: each of the six storage tables gains one new column where
the server records when it received each change; devices pull by the server’s clock; missed
writing is repaired; nothing visible to him. Fable recommended yes. His answer:

> “Yes”

**It covers FIX’s S0 shape** (`item198-s0` @ `94ae43f`): `synced_at timestamptz not null default
now()` on the six tables. **Nothing writes until FIX’s build clears Fable’s byte review.** *(A
schema word: it stopped here and is recorded as his.)*

**198 does NOT wait for 136’s and 172’s schema wave** — it is a data-loss fix. **When it clears
review, the batch is proposed at once, with whatever else is merged by then** (Fable).

**MERGED, on verification.** `item198-s0` @ `94ae43f`: `docs/menus/item198-sync-cursor-s0.md` +
`apps/desktop/scripts/sync-incremental-pull-proof.mjs` (398 insertions). **Fable called it docs;
one file is a script, so I read it:** a standalone, browserless measurement (real `sync.ts`
router bundled to the OS temp dir, a fake pool, two real client-store instances, no box turn, no
DB, no browser); **referenced by no roster and no `package.json`**, and `git diff --stat
5603d52 HEAD -- apps/desktop/src packages` is empty — **no product file touched.** I did NOT run it.
**And `item159-falsification-evidence` @ `3abc134`** (`docs/evidence/item159/`, 7 files, +114).

**159’S FALSIFICATION — NOW ON DISK, and checked against the report.** Old code
(`0c8838c+1dirty`, `index-BDZr-D5R.js/588012b`): **`ITEM159 VERIFY: FAIL — 6/9 failed`**, with S1
(“the ticket”), S1’s grip, S2, **S3 the overlap**, S4 and S5 red — **matching what FIX reported
(6 of 9, S1 and the S3 overlap among them)**. New code (`e31b43a`): PASS 9, both legs. **FIX’s own
README says plainly** that the old-code tree stamp reads `+1dirty` because `item159.mjs` was
overlaid onto a main checkout (the file does not exist on main), that a first `--only` attempt
matched zero files (a vacuous pass, excluded), and that only two of the six reds are independent
falsifiers. **The `*.log` gitignore hid the runner logs; they are `.log.txt`** (the memory
note’s hazard, met again).

**RECONCILED:** my earlier entry (“FIX-reported, not on disk — owed before Fable’s review”) is
discharged; left as written.

## RECORDS — THE TRASH’S TWO CONTROLS, SECTIONED ROWS, VW2’S LOOK HELD — 2026-09-24 (chat 1)

**RULED (Fable): the Trash’s two controls are both “Delete Permanently”** — his own words named it for
single items and for the entire bin (ledger: 168-Q1, above), so the “Empty Trash” rival is STRUCK, not
asked. **The bin’s confirm follows VW4’s form:** in place at the Trash foot, never a modal, with a
lawful count. **VW4’s “no per-item permanent delete” is SUPERSEDED by his words** (VW4’s brief is
left as written, marked at its head by PLAN DESK).

**RULED (Fable): Shelf and Trash rows are SECTIONED — Boards, Pages, Cards.** That satisfies both his
2026-09-13 “section off Boards from Pages” and his 3C rows; nothing to ask.

**HELD:** the Shelf-ledge vs Trash-well LOOK waits until VW2 is scheduled to build; Fable draws the two
frames then. **Still with Nick:** item 201’s `purged_at` (no default).

**MERGE.** `plan-vw2-rows` @ `496c20d` — 4 docs files under `docs/menus/`, +198, by fetched SHA; it
also carries **a correction PLAN DESK made to its own item-201 design** (33 lines added to
`b168-rulings-and-item201-delete-permanently.md`) — **I did not read that correction; it is docs, and
the `purged_at` design stays with Nick regardless.**

## ITEM 201 — NICK’S SCHEMA WORD (“1. Yes”) — 2026-09-24 (chat 1)
History of ITEM 201: [2026-09](ledger/2026-09.md) <!-- c13-3 -->

**NICK’S SCHEMA WORD, verbatim as relayed.** The question as put: *“May Wrizo add one column so
“Delete Permanently” sticks on every device?”* — explained as: a permanent delete wipes the item’s
content but keeps a small “permanently deleted” marker every device learns and respects; pages need
one new column, cards need none; Fable recommended yes. His answer:

> “1. Yes”

**It covers `purged_at` on `journal_entries`**, per PLAN DESK’s design (`plan-168-delete-permanently`
@ `87eae9a`): the row stays, the server blanks its content, and the mark never reverses. **Nothing
writes until the builder’s S0 shape report and Fable’s byte review.** **Builder: FIX, after 198’s
cursor refinement and 184.** *(A schema word: it stopped here and is recorded as his; this closes the
“WITH NICK” line in the entry above — left as written.)*

**ALSO THIS TURN:** the `plan-vw2-rows` merge (`496c20d`) and its rulings are on the ledger above.

## ITEM 181 — NICK’S SCHEMA WORD (“181: Yes”), HIS VETO OF 180-Q2, ITEM 203 REGISTERED — 2026-09-24 (chat 1)

**NICK’S SCHEMA WORD, verbatim as relayed.** The question as put: *“May Wrizo add one new table to store
your photos on its server?”* — explained as: he keeps the original, it shows on every device, and it
arrives as a CARD (supplemental material), never inside his writing; the alternative (shrinking photos
into pages) would break sync past its size limit; Fable recommended yes. His answer:

> “181: Yes”

**It covers `user_files` (bytea first)**, per PLAN DESK’s pass (`plan-181-file-pass` @ `55d29e1`), **and the
folded-in images item.** **Nothing writes until the builder’s S0 shape report and Fable’s byte review.**
Builder: assigned later; images were planned after Experiment 1. *(A schema word — a NEW TABLE, which
is the case the standing law names — recorded as his.)*

**FOLD, recorded plainly:** the “writer’s own images” item registered on 2026-09-24 in the entry
“NICK’S WORDS ON THE WORD FOR PAGE LINKS, CONNECT BOARD…” **was registered there WITHOUT A NUMBER — my
omission**; it never took one. It is the same storage as 181, so **it FOLDS INTO 181: one question, one
item.** No number is spent on it.

**NICK’S VETO of Fable’s 180-Q2 default, verbatim as relayed:**

> “Instead of “Put in a drawer,” let’s go with “File Page.””

**The button reads “File Page”.** (Fable’s default “Put in a drawer…” is superseded; it was a default,
his word is a ruling.)

**RULED / STRUCK (Fable):** **180-Q1 is STRUCK, not asked** — the standing default from the handoff: on a
tablet a carried page cancels by tapping anywhere that isn’t a drawer (PLAN DESK’s visible “stop
carrying” button is a design detail on top). **FABLE’S DEFAULTS, VETOABLE, NOT founder text:** **180-Q3**
the Drawers menu stays open after a page lands · **181-Q2** a dropped photo becomes a file card on the
page you’re on · **181-Q3** photos first; PDFs through Import Sources. *(180-Q2’s default is the one
above he vetoed.)*

**ITEM 203 — `/sync`’S 5 MB REQUEST-BODY LIMIT — REGISTERED, OWNER FIX** (`index.ts:19`, PLAN DESK’s find).
Measure the largest realistic push (heavy ink, a long offline stretch) against it, and whether a
refused sync is VISIBLE to the writer. *(Reported, not measured by this desk.)* Registry: next free **204**.

**MERGES.** `plan-180-carry-pass` @ `fde98fc` (1 docs file, +150) and `plan-181-file-pass` @ `55d29e1`
(1 docs file, +166) — docs-only, merged by fetched SHA on this desk’s verification.

## RECORDS — 204 PART 2 RULED (harper.js), PW’S STRIP AUDIT RULED, ITEM 205 REGISTERED, THE BOX ORDER CHANGES — 2026-09-24 (chat 1)

**Batch Six live: recorded (Fable). Nick repeats his two-device check now** — his result, when it comes,
goes on the record; none is on it yet.

**RULED (Fable) — ITEM 204 PART 2:** the grammar engine is **harper.js (slim), Apache-2.0**, run in a WORKER,
**loaded only when Revise is entered and cached**; style / readability / enhancement rules OFF; **the colour map
comes from the RULE (spelling/typo → red, the rest → olive)**; **a per-writer dictionary is required.** **The
browser’s built-in checker exposes no ranges to JS, so once harper lands it owns BOTH colours and the native
checker goes off.** **INK’s one-liner (`revise-spelling` @ `cbd4dc6`) is the INTERIM red until then; its branch
is item 204 part 1** — not merged; not yet offered to this desk. **The 7.7 MB web download is accepted
(Revise-only, cached).** *(A new dependency — ruled by Fable under the ticket; Nick’s standing law that grammar
and spelling are never AI is met: harper is a rule engine, not a model.)*

**RULED (Fable) — PW’S STRIP AUDIT:** **(a)** page-setup chips are settings, excepted · **(b)** the
Prose→Screenplay Structure verb is RETIRED by item 184 (FIX, `11b93b0`, awaiting its run), per his ruling —
no exception needed · **(c)** board-strip tools are out of this slice; PLAN DESK states the board reading
later · the typewriter toggle sits with the settings gear, excepted as a setting.

**ITEM 205 — REGISTERED (Fable):** **forward lock and the writing goal move behind ONE Page settings row** —
its own item, **not Experiment 1.** No owner. Registry: next free **206**.

**BOX ORDER CHANGES (Fable), superseding the order in the entries above:** after TOOLS’ 195 → **FIX’s
formatting screenshot run (short) → FIX’s 158 → FIX’s 160** → as queued. **160 now follows 158** (it was
ahead of it before; 160 still gates 144’s merge and 201’s UI). **The writing surface comes first.** The grant
names TOOLS for 195 and has not changed.

## ITEM 207 — NICK’S RULINGS ON FONTS (Q1, Q2, Q3, Q5), THE MINIMAL-INTERFACE LAW; 206’S FIX ORDER; 204 PART 2’S CEILING — 2026-09-24 (chat 1)

**NICK’S WORDS ON FONTS, verbatim as relayed (Q1, Q2, Q3 and Q5 as put):**

> “Q1: We also need Times New Roman, add to Atkinson Hyperlegible a more standard sans serif
> like Arial. Q2: Have Free Write show all fonts that have been added previously, too, but
> do not include an option in Free Write to add new fonts. That feature should only be
> available in Draft and Revise mode. Q3: Cards should default to the everyday font, but the
> font options should be available in the Card's tool strip menu, but the interface should
> be as minimal as possible (same goes for all strip menus). Q5. Let's make font size
> adjustable with a "+" and "-" symbol that also moves the font size number. The number
> should be able to be manually adjusted, too, though, because sometimes writers are
> following style guides with precise font styles/sizes. Leave the manual number selector
> off of the Free Write options, though. Keep that just a plus/minus with no number
> displayed. The steps on the +/- should start at 11 and go up and down in one point
> increments with limits: lower limit should be 6pt, and the upper limit should be 18 at
> which point fonts should get larger in 2pt increments up to 30, and then 4pt increments up
> to some reasonable limit (120pt, maybe?)”

**RECORDED AS RULINGS (Fable).** **His Q2 and Q3 SUPERSEDE PLAN DESK’s defaults** (no font choice in Free
Write; no per-card fonts): Free Write SHOWS fonts already added but offers no way to add new ones (that
lives only in Draft and Revise); cards default to the everyday font, with font options in the Card’s
tool strip menu. **Times New Roman is required; a more standard sans like Arial joins Atkinson
Hyperlegible.** **Size:** “+”/“−” with the number moving with it, the number also typeable (style guides),
**no number in Free Write** (plus/minus only); steps start at 11 in 1pt increments, floor 6pt, up to 18,
then 2pt increments to 30, then 4pt increments to a limit he leaves open (“120pt, maybe?”).

**A STANDING LAW, in his words: “the interface should be as minimal as possible (same goes for all strip menus)”.**

**WITH NICK — one wrinkle, no ruling yet:** 4pt steps from 30 land on **118, never 120**. **Default
(vetoable, not founder text): “+” tops out at 118; a typed size may go to 120.** **Q4 (uploading font
files) WAITS until uploads are next.** **“Card-level fonts: none in v1” was FABLE’s framing, NOT his —
and his Q3 says card font options DO exist in the card’s strip menu; PLAN DESK reconciles.** **Fonts 207-Q1,
Q2, Q3, Q5 were with Nick and are now answered above.**

**RULED (Fable), 206’s FIX ORDER:** FIX’s order, with one change — step 1 adds his #10: **styled text
RENDERS in every mode (Free Write and Revise included); only the styling TOOLS stay where they were
ruled. Rendering is not styling.**

**RULED (Fable), 204 PART 2:** harper’s CEILING is recorded — **no pronoun-case rule exists (“between you
and I” is never caught).** “Style off” is built as a read-time drop on `lint_kind()`; “Miscellaneous”
maps to olive. **TUTOR writes the engine half of the build brief; PLAN DESK designs the writer-facing
half** (the dictionary, the dialect, where suggestions appear).

**MERGES, by fetched SHA, verified:** `plan-207-fonts` @ `3bfb70a` (3 docs files, +224) ·
`item204-part2-s0` @ `5ef55e0` (1 docs file, +331) · `item-writing-s0` @ `b4c3da3` (the audit doc +
`apps/desktop/scripts/writing-engine-audit.mjs`, +138; **I read that the script writes only to the OS
temp dir and no roster or `package.json` references it; I did not run it**). **Fable’s note: the box
order in `e8b7101` stands; no further reorders except for a live defect.**

## RECORDS — A STOP IS A TREE KILL; ITEM 208 REGISTERED; users.proofing’S SCALAR STAMPS; TOOLS’ TWO-RUN TURN — 2026-09-24 (chat 1)

**RATIFIED (Fable), from FIX’s stop: STOPPING A RUN IS A TREE KILL** — runner, its harness children, their
browsers. **A task stop on a background chain does not reach grandchildren.** **The stop is confirmed by 0
runners and 0 harness browsers, MEASURED, before “box free”.** (This desk measured exactly that before
granting `d4dc32e`.)

**ITEM 208 — `reapOrphans` REPORTS “FAILED TO KILL” FOR A PROCESS THAT HAD ALREADY EXITED — REGISTERED
(small; owner: whoever holds the reaper).** Re-check liveness before calling a kill failed, so its report can be
read as fact. *(FIX’s sweep reported “one reaped, nine failed” and the recheck read 0 — recorded above.)*
Registry: next free **209**.

**RULED (Fable), 204 part 2 — AN AMENDMENT to the approved `users.proofing` shape (PW, `63c0895`):** the
scalars carry stamps — **`dialectAt` and `ignoredAt`, optional, later wins, the same rule as words; an absent
stamp loses to a present one.** **Same column, no schema change.** Found by PW’s round trip (K4): without it a
writer could never save a dialect. **The stamps are device clocks; a skewed clock can win a scalar, and that is
named with the residuals.**

**BOX (Fable):** after FIX’s `d4dc32e` pair, **TOOLS’ turn names TWO runs in sequence — 195’s pair, then
`item207.mjs` with the chars-per-line re-measure** — then FIX’s 160 → PW’s Experiment 1 run → the rest. **The
grant names FIX and is unchanged.**

## NICK’S RULING ON THE INDENT LOOK (TAB = FIRST LINE); ITEM 209 REGISTERED — 2026-09-25 (chat 1)

**NICK, verbatim as relayed** (answering the indent-look question: A first line only · B the whole paragraph as a
block):

> “Tab question: A. Let's add a keystroke shortcut where TAB + "1" indents the whole
> paragraph. All Tab keystrokes should keep indenting the text further, too, even if it has
> already been indented once.”

**RECORDED AS RULINGS (Fable):**
1. **Tab = first-line indent (A), one level per press, repeatable** (“All Tab keystrokes should keep indenting the
   text further, too, even if it has already been indented once”).
2. **ITEM 209 — TAB + “1” INDENTS THE WHOLE PARAGRAPH, one level per press — REGISTERED, owner FIX, riding with 206
   step 3.** It needs **a new stored token — a text-grammar change, NOT a schema change — read through the one
   reader** (`markRuns.ts`). Registry: next free **210**.

**DEFAULTS, VETOABLE, NOT founder text (Fable):** Shift+Tab removes one first-line level; Shift+Tab+1 removes one
block level. Draft and Revise; **Free Write on a blank line only** (the forward law). **The rail’s indent arrow stays
the same act as Tab; no new control** (his minimal-interface law).

**A NOTE FOR THE BUILDER, mine, not a ruling:** what is live since Batch Seven is 158’s Tab — which per its own
comment indents “one leading tab on every line of the paragraph”, i.e. the WHOLE-PARAGRAPH look (B), not the
first-line look he has now chosen (A). **So this ruling changes what a live Tab does.** *(From the source I pasted
to Fable; I have not re-checked it against the running app.)*

## ITEM 211 — NICK’S RULING: “A” (MARKERS NEVER SHOW) — 2026-09-25 (chat 1)

**THE QUESTION AS PUT TO NICK (as relayed by Fable):**

> “(A) Never show. The page always looks like a finished book page. You change styles only
> with the buttons, the right-click menu and shortcuts, like in Word. (B) Show only while
> your cursor is inside a styled word. That's how it works now, and it lets you edit the
> marks by hand. I recommend A. Default: A.”

**HIS ANSWER, verbatim:**

> “A”

**RECORDED AS A RULING (Fable):** **markers never show — on the page in EVERY mode and on cards — and
reveal-at-caret is RETIRED.** **Hand-editing markers goes with it, as the question said.** *(This settles the
“two readings” I flagged on the 211 entry: reading (1), Fable’s, is Nick’s. The default and his answer
agree; it is his word, not a default taken by skip.)* **FIX’s S0 shape report comes to Fable BEFORE any build;
if it calls for a NEW EDITOR MODEL, it goes to Nick in plain words first.** *(Fable’s own conditions.)*

**A NOTE, mine:** this changes what is LIVE (Batch Seven): the
reveal-at-caret Nick saw in his screenshot is shipped behaviour, so 211 is a behaviour reversal of a shipped
design, not a bug fix in the narrow sense.

## STANDING RULE ADOPTED; BATCH EIGHT PINNED TO 13cd415 EXACTLY; ITEM 217 (revise-spelling); ITEMS 218–219 REGISTERED; ci-browserless-checks HELD — 2026-09-30 (chat 1)

**STANDING RULE, ADOPTED: every grant this desk writes opens its reply with “→ <LANE>: grant written —
<run>”**, so Nick can pass it straight on. *(TOOLS’ 207b grant, written last turn, may be sitting unseen;
Fable has pinged TOOLS through Nick. Going forward every grant in this session follows the rule; earlier
ones in this thread did not all carry the arrow line — not restated retroactively.)*

**BATCH EIGHT, CORRECTED: it takes 204’s storage half at `13cd415` EXACTLY** (“rebuilt on its own branch off
`origin/main`”) — **NOT the branch’s current tip.** **PW’s two ENGINE commits, `ff2d227` (harper in a
worker behind Revise) and `bb65223` (the falsification found three instrument defects, not product ones),
now sit on the SAME branch and are NOT in the batch.** *(Verified: both are on `origin/item204-proofing-
storage`, past `13cd415`.)*

**ITEM 217 — `revise-spelling` @ `cbd4dc6`** (the browser’s own spell-check, on in Revise only) — its number,
given per Fable’s instruction (the branch’s own commit message called it “item number pending from chat
1”). Registry: next free **218**.

**ITEM 218 — PRODUCTION RUNS NODE 18, END-OF-LIFE SINCE APRIL 2025** (`railway.json` → Nixpacks →
`engines.node “18.x”`) — REGISTERED, owner this desk (config), scheduled AFTER Batch Eight. **Move
`engines.node` and `.nvmrc` to 22.x in their own small batch, with a box pair and the usual rollback; fold
in whatever Cloud’s security review adds.**

**ITEM 219 — `tsconfig`’S `moduleResolution: "node"` → `"bundler"`** (PW’s finding; harper’s exports map) —
REGISTERED, small, unowned.

Registry: next free **220**.

**`cursor/ci-browserless-checks` @ `23c7a3a` — HELD, NOT MERGED.** Checked the workflow file: **neither of
the two edits Fable named (least-privilege `permissions:`, the Node version read from the same source
production uses) is in it yet.** Advisory, `.github` + `docs/ci/README.md` only — **merges on verification
once both land.**

## THE TRIP, RECORDED; NICK’S WORD ON ITEM 195 — 2026-10-05 (chat 1, on Fable’s relays)
History of ITEM 195: [2026-09](ledger/2026-09.md) <!-- c13-3 -->

**THE TRIP (Fable’s relay, recorded as relayed).** Cursor’s PR #7 was merged by Nick to `main` as `4d3c84e`
(hidden marks with editing rules, strip/drawer/settings tweaks, 56 parks); Fable reviewed it as FIX and cleared it.
**Nick’s word, verbatim: “I am very happy with these revisions and one to ship them now”.** Cursor’s `d8fee5b` /
`b6f6c80` (mode tabs clustered right) landed on `main` **unreviewed** (both verified ancestors of `main` this
session). **No deploy happened from the trip:** production is still Batch Eight (Nick’s Railway attempts left Root
Directory restored empty; Batch Eight rebuilt and Active — per the relay, not re-observed by this desk yet).

**NICK’S WORD ON ITEM 195 (Fable’s relay).** The question as put: “On narrow board screens the grip has to give way
somewhere. Should it (A) overlap the page edge slightly, or (B) overlap the strip slightly? Default: B. The page
stays untouched, by your ‘the page is primary’ rule.” **His answer, verbatim: “Item 195: Yes, B”.**

**RULING: when both cannot hold, the sliver grip never overlaps the paper; it may overlap the strip. The
page-primacy law wins over strip clearance.** 195 rides a later batch, after TOOLS rebuilds it.

**ORDERS, in sequence (Fable):** (1) a chunked pair (≤20 files per chunk, both legs) on `main` @ `4d3c84e` — Cursor’s
VM failed `cd2`, `m1`, `s1`, `th1`, `th2`, `w1`, `w2` and the K10 CI script, so any reds are read per file for the
owners; clean → deploy on Nick’s word above, rollback = the current Batch Eight deploy. (2) Batch Nine re-planned onto
`main` AFTER that ships: `escexit` (FIX resolves its `spellCheck` conflict with 217) + INK’s single integrated branch
(`server-hardening` `b9d3db2`, `sync-integrity`, `a11y-signin`, `a11y-tutor-live-region`), then its pair; **Fable byte-reviews
the auth and sync hunks at assembly.** (3) TOOLS’ storage step 2 durability experiment (`f0ca6e0`) as a short use.
(4) WITH NICK, ~20 minutes: one restore drill (fresh `restore-drill` service from the latest R2 backup, row counts
compared, then deleted); delete Postgres-Bduk; confirm writer-studio-app’s `DATABASE_URL` references the private Postgres
variable (NAME only), then remove Postgres’s public TCP proxy.

## THE SET-PASSWORD SCRIPT (BRANCH, FOR FABLE’S REVIEW) AND ITEM 230 — 2026-10-06 (chat 1, on Fable’s relay)

**THE NEED (Fable, relay):** Nick does not know his password and there is no reset flow. **Asked:** an owner-run script
`apps/server/scripts/set-password.mjs`, run by Nick himself via `railway run`; hidden prompts, password entered twice,
`MIN_PASSWORD_LENGTH` (8), bcrypt at auth.ts’s cost; update `users` for that email (`and not is_guest`); print only
“updated” or “no such account”; never echo the email, the password or `DATABASE_URL`; delete that user’s `session` rows;
its own branch, Fable’s review first; then ONE paste-ready line for Nick; the same pattern for the smoke account if
Nick says yes.

**BUILT: branch `set-password-script` @ `a1f4526` (pushed as a branch; NOT on `main`, NOT deployed, no production
database touched).** Two files: `apps/server/scripts/set-password.mjs` (145 lines) and a DB proof
`apps/server/scripts/harness/set-password-db.mjs`. **Choices to review:** (1) the email is read visibly (so a typo is
catchable) and never printed back; the password is hidden, asked twice, and refused under 8 characters; both are read from
the keyboard only — never argv, never env, never a file or log; (2) `BCRYPT_COST = 12` and `MIN_PASSWORD_LENGTH = 8`
mirror `auth.ts` (and the proof asserts they still do); (3) **`and not is_guest` is applied only if the column exists —
`is_guest` is NOT in `main`’s schema (guest login has not shipped), so the literal query would have errored today**; (4) the
password update and the session delete (`delete from session where sess->>’userId’ = $1`, connect-pg-simple’s table; skipped
if the table is absent) are ONE transaction; (5) errors print a short code only, never a driver message (it can carry a
host name); (6) **`railway run --service Postgres` is required** — `writer-studio-app`’s `DATABASE_URL` is a private
`.railway.internal` host that a laptop cannot reach, while the Postgres service exposes `DATABASE_PUBLIC_URL` (presence and
host KIND checked only, no value printed; `railway run --service Postgres` was confirmed to inject it). The script prefers
`DATABASE_PUBLIC_URL`, falls back to `DATABASE_URL`. **That public proxy is the one the after-trip task removes — once it
is removed this route needs a different path (a one-off job inside the project); say so before removing it.**

**PROOF (browserless, a REAL throwaway Postgres via `embedded-postgres`, no dependency added to this repo): 12/12:** known
email → “updated”; the new password verifies and the old does not; that user’s sessions are gone while another user’s and
an anonymous one remain; the other account untouched; unknown email → “no such account” with nothing deleted; a guest is
never changed once `is_guest` exists; a database with no `session` table still updates; a failing session delete rolls the
password back (one transaction); the helpers and the mirrored constants. **NOT proven by this desk:** the interactive
hidden-typing prompt (it needs a terminal; this desk has none), so Nick’s first run is its first terminal run — every
failure path prints “Nothing was changed”; and if `railway run` does not hand the script a terminal it refuses with a clear
message rather than reading a visible password. **No mutation test was run on the script.**

**ITEM 230 (registered; backlog, LATER): “Forgot password?” by email** — needs an email service (none exists). Registry
next free: **231**.

**WAITING ON:** Fable’s review of `a1f4526`; then this desk merges it to `main` (it is a file in the repo, not shipped
behaviour, but `railway up` would carry it, so it rides the next deploy under the ship gate) and gives Nick ONE line
and plain steps. The smoke-account use of the same script waits on Nick’s yes.

## CORRECTION: INK’S guest-client-walk GRANT WAS USED (14/14); AN OPEN QUESTION ON 3 BROWSER PROCESSES; FIX’S WINDOW GRANTED — 2026-10-08 (chat 1)

**The entry above (“CLEARED, NEVER USED”) was WRONG — this desk’s second miss of the same kind.** Fable (relay): **INK’s grant was USED:
the walk ended `02:49:09Z`, 14/14 passing, and INK tore the rig down right after — which is why the ports were empty at `03:19Z`.**
The grant was written `02:48:06Z`, so the walk ran inside ~63 seconds of it. This desk’s check looked for LIVE processes,
listeners and recent pushes; a finished run leaves none of those, and INK had not pushed its evidence yet. **Pending: INK’s
walk START time, to put beside the grant’s write time.** *(Rule, sharpened: an absence of processes is not evidence of non-use;
before logging “unused” ask the grantee or look at its own evidence output.)* The grant was open ~31 minutes after a ~1-minute
use; the 30-minute rule did its job on a box that was in fact idle, but the record it produced said the wrong thing.

**OPEN QUESTION (Fable): 3 `ws-runtime-verify` processes were seen around INK’s launch (~`02:47Z`). Whose?** If no lane claims them
they are recorded as **“unclaimed”**. *(This desk observed none: its 02:48 grant write found 0 browsers, and its earlier 02:30Z
sighting was a single `b101.mjs` node process. ~02:47Z is before the grant write, so they are not this desk’s and not inside
the grant; answer expected from INK.)*

**NEXT GRANT (Fable): FIX’s ONE WINDOW — rhizome legs + shots, templates light reshoot. Its commits are verified by this desk on
origin: `97f95c3` (on `cursor/plateau-rhizome-goal-4b92`: “Rhizome: the first goal crossing after a page opens flashes; park m2’s
burst check…”) and `194174c` (on `page-templates-move`: “Page templates frames: set the THEME, not only the page tone — light =
Flux’s lig…”).** GRANTED `2026-10-09T03:46:21Z` (9:46 pm MT), grant file read first (absent), box idle (0 harness processes, 0
browsers); 30-minute check-in due 10:16 pm MT — this desk will look at FIX’s branches AND for finished-run evidence before clearing.
**PAIRS AFTER THAT: templates → rhizome → B11 (after INK’s evidence push) → drafts (`56d1e3c`).**

## (151) A DATA CHANGE, NOT CODE: ALL THEMES OPEN ON NICK’S OWN ACCOUNT FOR TESTING — the local tool is built and self-tested; Nick runs it — 2026-10-24 (chat 1)

**Order (Fable, Oct 24, URGENT): Nick needs every theme open on his account for testing. DATA change only: no code, no deploy, no box. The server’s `GET /theme-unlock` already ORs `users.themes_opened` (a jsonb map) into `open` (checked in `sync.ts`: `open[id] = wordsWritten >= threshold || !!themesOpened[id]`). The tool must live outside the repo (public), take the database address from Nick’s own terminal and never print it, find the user by an email Nick types, MERGE `{plateau, machina, flux, nomad, volant: true}` into `themes_opened` (never remove anything), have a dry run that runs first, and print only `themes_opened` before/after and `words_written`; a low `words_written` against his real writing (Machina’s threshold is 100) is flagged as a possible counter bug.**
**BUILT, outside the repo (this desk’s local ops folder, never committed; nothing in it holds an address, an email or a credential):** a node script plus a PowerShell wrapper in the same shape as the incident-review kit (hidden prompt for the address, a visible prompt for the email, `-DryRun` switch, every variable cleared in a `finally`). The script opens ONE transaction; verifies the `users` table has `id`, `email`, `themes_opened` and `words_written` (otherwise it stops: wrong database or older schema); prints how many users the database has (production had 14 on Oct 22; a very different count means the wrong database) — a count, no identifier; matches the email case-insensitively and stops on zero or more than one match; prints the matched row’s `words_written` and `themes_opened` BEFORE; a DRY RUN prints what the real run would write and ROLLS BACK; the real run is `themes_opened = coalesce(themes_opened, ‘{}’) || {the five keys: true}` (jsonb `||` sets those keys and nothing else), then checks that exactly one row was touched, that every key that was there is still there, that no key outside the five changed and that `words_written` is unchanged — any failure ROLLS BACK — and only then commits. It prints the email, the name and the id NOWHERE.
**SELF-TEST (throwaway embedded Postgres; no credential, nothing remote): 13 checks PASS** — dry run changes nothing (the whole table byte-identical) and prints before and would-be-after; the real run merges the five keys and keeps a custom key, `words_written` and the name untouched; an existing `flux: false` becomes true and nothing else moves; no other row changes; a NULL `themes_opened` becomes the five keys; a second run is harmless; two matching users stop with code 5, an unknown email with 4, a database without the column with 3, no email with 2; the output never contains the email, name or an id; the low-words flag fires (12 < 100) and is absent for an account with 4,000 words. My first self-test run had one red, my own test expecting the keys in the order I wrote them; Postgres returns jsonb keys in its own order, so the check now compares them as sets (the tool was right).
**NOT RUN against production: it needs Nick’s hands (the address and his email are his to type).** Nick’s sequence: the dry run first, then the real run; the result (the THEME lines, which carry no secret) and `words_written` come back to Fable. If `words_written` is far below what Nick has really written, that is a candidate COUNTER BUG for a ticket (the client-reported delta in `sync.ts` is the only writer of the counter).

## (168) BUG-LIST #33 — FIX's caret-reset finding — 2026-10-31 (chat 1)
**"The editor moves the caret back to the end of the text ~0.2 s after a keystroke, so Ctrl+Home or a click right after typing is undone." Owner FIX (FIX adds the repro).** Numbered at Fable's order (Oct 31, train-12g clear; one-liner supplied by Fable). Not part of #12g: no product change is claimed for it.

## (170) #13 STEP 1, SECOND HALF — NINE FULLY-MERGED LEFTOVER BRANCHES DELETED; PRs #2/#4 NAMED; CONTRACTS COMMIT AND c13-2-map HELD — 2026-10-31 (chat 1)
**Order (Fable, Oct 31):** step 1 cleared (169); also delete the leftovers fully in main: `tools-12c-r2`, `tools-12d-fit-icon`, `tools-12e-width-gate`, `account-tools-r3`, `-r4`, `tools-11-intake-r2`, `tools-11-mark-files`, `smoke-account-tools`, `typewriter-fade-order`; KEEP every `ci/actions-harness*`.
**Done:** each branch re-checked against `origin/main` immediately before the delete (all nine: ahead 0, `git cherry` plus-count 0, so no archive tag needed); 9 of 9 deleted, 0 failed. Tips in `docs/evidence/c13-step1-branch-cleanup/deleted-leftovers.tsv`. Remote heads now **476**. The five `ci/actions-harness*` (`ci/actions-harness`, `-r`, `-r2`, `-r3`, `-r4`) kept.
**Open PRs (untouched):** #2 `cursor/machina-theme-644d` "Skin Machina onto the current desk" (Cursor, Sep 29, stale); #4 `cursor/wrizo-build-rules-644d` "Record Cursor build rules for Wrizo" (Cursor, Sep 30, stale).
**Held:** (1) `docs/contracts/` commit: the newest `Downloads\identity-draft0.md` on disk (saved 23:17 local) is labelled **rev b**, not rev c, and `Downloads\export-v1-draft0.md` is still byte-identical to rev a (committed in `dadb7196`); nothing committed until the real rev c / export rev b are saved. (2) `c13-2-map` (`origin/c13-2-map` `06f0b5d4`): merge waits on POLISH adding the recede wording; `docs/MAP.md` line 12 only says "the recede rule" today. (3) train-12h: waits on FIX's caret-reset tip with the extra checks (full pair + box list + caret-reset x2, typewriter-fade, typewriter-glide-keys, blank-page-click, empty-line-caret, fx5 x3).

## (172) #13 STEP 4 (c13-4-docs-fold) MERGED; identity rev e COMMITTED — 2026-11-01 (chat 1)
**Contracts:** `4c1ada81` — `docs/contracts/identity-draft0.md` = `Downloads\identity-draft0-reve.md` (md5 `edb61893...`; rev e adds 5b, the "at the desk" presence signal), verbatim.
**Step 4 (Fable, Nov 1: cleared):** POLISH `c13-4-docs-fold` @ `2bae8561` merged `--no-ff` onto main `4c1ada81` as `52185d97`. 57 files, docs only except one script: 47 moves into folders (e.g. `docs/th2-review-fable.md` -> `docs/reviews/`) with link rewrites, plus `apps/desktop/scripts/c13/c13-4-fold.mjs`. No product, server or package change. Proof on the merged tree: `c13-4-fold.mjs check --ref HEAD^1` **PASS** (47 moves; 104 links already broken at the ref, not new); `c13-2-links.mjs` **PASS** (9 pages, 212 paths, 0 missing). Note: the fold check run bare against the merged HEAD fails by design (it reads the pre-fold paths from `--ref`).
**Pending:** `Downloads\read-home.md` (Wrizors) -> `docs/read/read-home.md` verbatim, md5 to report; not on disk yet.

## (173) TRAIN #12h (FIX caret-reset-r2 8cf12706, ALONE) CLEARED ON train-12h, MERGED @ 51d45fc6 (records tip 3a738225) AND DEPLOYED — DEPLOY #12h (48f1335f) LIVE AND VERIFIED — BUG-LIST #33 FIXED — 2026-11-01 (chat 1)
**Order (Fable, Nov 1):** train-12h = FIX `caret-reset-r2` `8cf12706` on main `defbca64`; proof = Actions full pair + the box list + `caret-reset` x2, `typewriter-fade`, `typewriter-glide-keys`, `blank-page-click`, `empty-line-caret`, `fx5` x3; green -> ship. Ship word after the control report: "train-12h: SHIP 51d45fc6. The fx5 red (1/24 vs 21/21 on the control) isn't attributable to the caret change; the jump class lives in 12g's engine, already live, and FIX gets the 2-line step cap now as train-12i."
**What shipped (`docs/evidence/train12h-51d45fc6/MANIFEST.md`):** one clean merge. A caret the writer moved is no longer put back at the end of the text by the next render (the writer-moved note is cleared in `handleInput`, every text path). Product code, ONE file: `apps/desktop/src/components/ForwardOnlyEditor.tsx` (+25). Harness: new `caret-reset.mjs` (27 checks). No server, migration or package change.
**Proof:** `tsc` x2 0, `seed-guard` 36. Actions run **41293780212**: default 228/235 (the 7 non-OK the capture tools), parked 227/235 (the 7 + `b2-1`, which passed on rerun at the train tip and on main, and 5/5 parked on the box). Box (18 files), stamp `tree=51d45fc6 bundle=index-hzRgs52S.js/958221b`: parked CLEAN 18/18; default 17/18, the one red `typewriter-glide-keys` 6/8 (K1 premise: the glide had already ended), 5/5 PASS on the train tree and 5/5 on the `train-12g` control afterwards. `caret-reset` PASS 27/27 on every run (default + parked, x3), `blank-page-click`, `empty-line-caret`, `typewriter-fade`, `cd2` PASS. `fx5` x3 per leg: default 3/3, parked 2/3 with ONE red (round 1, S1(a) first-engage, `maxStep` 444); 15 attribution runs on the train tree after it all PASS 57; the control `train-12g` (main's product code) 21/21. Not attributed to the caret change (Fable); FIX owns the step cap as train-12i.
**Deploy:** pushed main `3a738225` (records tip over `51d45fc6`; `git diff 51d45fc6 3a738225 -- apps` empty), one `railway up --service writer-studio-app --ci` from the primary checkout on a clean tree, no retries. **STAMP: `git 51d45fc6` (records `3a738225`) · `railway 48f1335f`.** Live (`docs/evidence/deploy-12h-48f1335f/`): `/healthz` 200 `index-hzRgs52S`; `/auth/me` 401; `/auth/signup-status` `{"open":false}`; the served bundle `index-hzRgs52S.js` 958221 bytes, md5 `6e9231b1...` IDENTICAL to the tested train-12h build; `smoke-login.mjs` **PASS 6/6**.
**Rollback target (ratcheted):** `git 2b06e484 · railway 54492996` (deploy #12g). **Box:** 09:35Z-11:19Z (train-12h list, controls, attribution batches); released, grant file gone.
**#13 merges the same turn (all cleared by Fable):** step 3 `c13-3-ledger-r2` `f15c9af4` -> `285b5928` (this file now keeps 71 open sections; 714 closed ones are verbatim in `docs/ledger/2026-07..11.md`; `c13-3-ledger.mjs check --ref 7cbf8b28` PASS, the three planted mutants FAIL; the 33 cuts and why: `docs/ledger/open-list-cuts.md`); step 4b `c13-4b-law3-parks` `8df3c60b` -> `3214fce8` (law 3's cross-theme checks parked verbatim, harness files only); step 4c `c13-4c-evidence` `04ad76fb` -> `857d05ec` (`docs/evidence/` leaves the current files, 2833 files, recoverable from history; the manifest `docs/cleanup/c13-4c-evidence-removed.tsv`). Product tree unchanged by all three (`git diff 3a738225 HEAD -- apps/desktop/src apps/server` empty). Checks on the merged main: `c13-3-ledger check` PASS, `c13-2-links` PASS (212 paths), `seed-guard` 36. NOTE: `c13-4c-evidence.mjs verify` run on the merged tree FAILS (94) by design of the combination: it compares against its own base `defbca64`, so step 3's and 4b's changes read as "outside the step", and the two new evidence dirs below are tracked. Two evidence dirs made after the cut stay in `docs/evidence/` (`train12h-51d45fc6`, `deploy-12h-48f1335f`); Fable to say whether per-deploy evidence keeps being committed there.
**Open:** `Downloads\read-home.md` -> `docs/read/read-home.md` (not on disk); train-12i (FIX, the fx5 first-engage jump); bug-list #33 (168) is fixed by this deploy.

## (174) TRAIN #12i (FIX typewriter-stall-cap-r1 619f666b, ALONE) CLEARED ON train-12i, MERGED @ 38105480 AND DEPLOYED — DEPLOY #12i (832823d7) LIVE AND VERIFIED; FOUR #13 BRANCHES MERGED; EVIDENCE RULE CHANGED — 2026-11-01 (chat 1)
**Order (Fable, Nov 1):** train-12i = FIX `typewriter-stall-cap-r1` `619f666b` on main `2f01ea27`; proof = the full pair + the box list + `typewriter-stall`, `typewriter-glide-keys`, `fx5` x3, `typewriter-fade`, `typewriter-page`, `caret-reset`; green -> ship. Then merge (all cleared) `c13-4b-fx1-addendum` `13bff96a`, `c13-4c-evidence-ignore` `aa58bbe7`, `c13-4d-links-r` `4e9fc471`, `c13-5-style-probe` `3079ce86`. Evidence: from now on only the text logs, under `docs/evidence/box-logs/`; `harness.yml` also goes on `ci/actions-harness`.
**What shipped (`docs/evidence/box-logs/train12i-38105480/MANIFEST.txt`):** the typewriter's catch-up step is capped at 2 lines (`MAX_STEP_LINES` in `useTypewriterFade.ts`, +6/-2): a backlog past the 1 s cap is paid in more steps, never a bigger one (the fx5 S1(a) first-engage jump, 444 px, 1 run in 24 at 12h). New `typewriter-stall.mjs` (4 checks); `typewriter-glide-keys.mjs` types two sentences. One clean merge, no server/migration/package change.
**Proof:** `tsc` x2 0, `seed-guard` 36. Actions run **41343696470**: default 229/236, parked 229/236, the 7 non-OK the capture/probe tools on both legs (no regressions). Box (18 files), stamp `tree=38105480 bundle=index-CE6uLLXE.js/958242b`: default CLEAN 18/18, parked CLEAN 18/18; `typewriter-stall` + `typewriter-glide-keys` two extra rounds per leg all PASS; `fx5` x3 per leg 6/6 PASS (57). Box turn 19:50Z-20:19Z, released.
**Deploy:** main pushed `97775d2b` (records tip over `38105480`; `git diff 38105480 97775d2b -- apps` empty), one `railway up --service writer-studio-app --ci` from the primary checkout on a clean tree, no retries. **STAMP: `git 38105480` (records `97775d2b`) · `railway 832823d7`.** Live (`docs/evidence/box-logs/deploy-12i-832823d7/`): `/healthz` 200 `index-CE6uLLXE`; `/auth/me` 401; `/auth/signup-status` `{"open":false}`; the served bundle 958242 bytes, md5 `24521cb3...` IDENTICAL to the tested train-12i build; `smoke-login.mjs` **PASS 6/6**.
**Rollback target (ratcheted):** `git 51d45fc6 · railway 48f1335f` (deploy #12h).
**#13 merges the same turn:** `c13-4b-fx1-addendum` `13bff96a` -> `8bf1a5f6`; `c13-4c-evidence-ignore` `aa58bbe7` -> `80dd6751`; `c13-4d-links-r` `4e9fc471` -> `452a9c85`; `c13-5-style-probe` `3079ce86` -> `02720d7f`. Product tree unchanged by all four. Checks on the merged main: `c13-4c-evidence.mjs ignore` PASS, `c13-4d-links.mjs check` PASS, `c13-2-links` PASS, `seed-guard` 36. NOTE: `c13-4c-evidence-ignore` has a later commit `4fc41529` (`verify` takes `--ref`, tool only) that was NOT in the cleared sha and was not merged; held for Fable's word.
**Evidence rule (Fable):** only text logs are committed, under `docs/evidence/box-logs/` (the rest of `docs/evidence/` is gitignored). Train-12h's logs moved there (`train12h-51d45fc6`, `deploy-12h-48f1335f`; its two `.md` files renamed `.txt`, no images were tracked). `harness.yml` with the box-logs path rule is on `ci/actions-harness` (`b21e923d`).
**Open:** `Downloads\read-home.md` -> `docs/read/read-home.md` (not on disk); `4fc41529` awaiting Fable's word; POLISH starts step 6.

## (175) #13: c13-4c-evidence-ignore 4fc41529 MERGED; read-home.md AND export-v1 rev c COMMITTED; SECOND-SPLASH CENSUS (from source) — 2026-11-01 (chat 1)
**Merged (Fable cleared, Nov 1):** `c13-4c-evidence-ignore` `4fc41529` (`verify --ref`, tool only) -> `dd1f4d2d`. Docs-only commits, verbatim, md5 checked blob vs file: `docs/read/read-home.md` (md5 `2af904ba2ea4adfff2d260d0f920bf7f`, `734017e5`) and `docs/contracts/export-v1-draft0.md` rev c (md5 `ace02125ff915a73f726eb7b89d0ea3e`, adds section 8b, the publish call; `c29ae19d`). Main `c29ae19d`, pushed; product tree unchanged (`git diff 38105480 HEAD -- apps/desktop/src apps/server` empty). `c13-2-links` PASS, `c13-4d-links check` PASS. Not deployed (no product change; production stays `git 38105480 · railway 832823d7`).
**Second-splash census (read from source on main `c29ae19d`; no browser run):** `Arrival` is mounted at `/` in `App.tsx` for EVERY theme and nothing in `Arrival.tsx`, `App.tsx`, `Splash.tsx` or `index.css` branches on the theme to skip it, so all three registered themes (Arbor/`plateau`, `flux`, `machina`) still show the separate doors screen (Write / Open / Sign in) after the opening splash. Only the mark differs (`WrizoMark.tsx`: Flux draws its own wordmark, the others the Arbor PNG), and the doors are held invisible (`data-splash-hold`) while the splash runs. Measured live today for only two of the three: `splash.mjs` covers `plateau` and `flux`; `machina` has no live check of the doors. A box-run probe over all three is available on request.

## (176) RULING (Fable, Nov 1): ARRIVAL RETIRES IN EACH THEME'S REDESIGN SHIP — 2026-11-01 (chat 1)
Arrival (the separate Write / Open / Sign in screen) retires in each theme's redesign ship: Arbor, Machina, Flux S5. Sign-in AND sign-up (with the invite code) stay reachable from each splash's Sign in door, with a check per theme; `splash.mjs` gains Machina then. No live probe wanted for the census (175). Next for chat 1: step 6's full pair when POLISH asks.

## (177) #13 STEP 6 (c13-6-css-split 2d021e8b) CLEARED AND MERGED @ d2b7f699; c13-5-probe-origin 06401428 MERGED @ 92918c93 — 2026-11-01 (chat 1)
**Order (Fable, Nov 1):** merge `c13-5-probe-origin` `06401428` (cleared); step 6's full pair on `c13-6-css-split` `2d021e8b` and the style probe main-vs-step (must be IDENTICAL); `rhizome-latency` does not count for step 6 (bundle byte-identical, main flaps the same way, ticket 150); clean -> merge step 6.
**Result (`docs/evidence/box-logs/c13-6-9816d75c/MANIFEST.txt`):** train `9816d75c` = main `92918c93` + the step. `tsc` x2 0, `seed-guard` 36. The step's whole `dist-web` is BYTE-IDENTICAL to main's (JS `index-CE6uLLXE.js` 958242 bytes, CSS `index-9tSY3ofi.css` 267073 bytes). Actions run **41362278324**: 229/236 on both legs (the 7 capture tools). Box (15 files) stamp `tree=9816d75c bundle=index-CE6uLLXE.js/958242b`: default CLEAN 15/15; parked 14/15, the one red `rhizome-latency` B and C (2/14), not counted per the ruling. **Style probe main vs step: `C13-STYLE COMPARE: IDENTICAL`** (2198 selectors, 589 matched, the same on both). Box turn 23:29Z-23:53Z, released.
**Merged:** `c13-5-probe-origin` -> `92918c93`; step 6 -> `d2b7f699`. Not deployed (a byte-identical bundle; production stays `git 38105480 · railway 832823d7`).

## (178) TRAIN #12j (POLISH c13-12f-sprout-invite-r 8e45c060, ALONE) CLEARED ON train-12j, MERGED @ 622df16e AND DEPLOYED — DEPLOY #12j (4fe238f5) LIVE AND VERIFIED; c13-6-map-link e8341b5f MERGED — 2026-11-02 (chat 1)
**Order (Fable, Nov 2):** merge `c13-6-map-link` `e8341b5f` (cleared); 12f = `c13-12f-sprout-invite-r` `8e45c060` (on `34151ccd`): the full pair (PageEditor changed); clean -> merge and ship as #12j with the usual live checks.
**Merged:** `c13-6-map-link` -> `b3442837` (`c13-2-links` PASS, 218 paths). 12f -> `622df16e` (main fast-forwarded to the tested train tip).
**What shipped (`docs/evidence/box-logs/train12j-622df16e/MANIFEST.txt`):** the Sprout code goes (`useFirstLineInvite.tsx` deleted; PageEditor, JournalEntry, BeginningsRow, deskLexicon and two CSS files trimmed); the sprout-invite harness rewritten. Bundle `index-CzG0YU_r.js` 955927 bytes (was `index-CE6uLLXE.js`). No server, migration or package change.
**Proof:** `tsc` x2 0, `seed-guard` 36. Actions run **41409246019**: default 230/237, parked 230/237, the 7 non-OK the capture/probe tools; 12f's own checks, fx16, item109, page-size and page-templates PASS on both legs. Box (20 files), stamp `tree=622df16e bundle=index-CzG0YU_r.js/955927b`: default CLEAN 20/20; parked 19/20, the one red `rhizome-latency` check B (flash median 25.7 vs rest 20.6 ms, budget 5 ms; 1/14), the ticket-150 flapper. Controls (same file, train vs main's build `c13-main`, same product code as main): alone, parked x6 each, 12/12 PASS; the whole parked list x2 each, 4/4 CLEAN. In-list parked: train 1 red of 3, main's bundle 1 red of 3 (step 6). Not attributed to 12f. Box turns 07:54Z-09:04Z, released.
**Deploy:** main pushed `e99ace5c` (records tip over `622df16e`; `git diff 622df16e e99ace5c -- apps` empty), one `railway up --service writer-studio-app --ci` from the primary checkout on a clean tree, no retries. **STAMP: `git 622df16e` (records `e99ace5c`) · `railway 4fe238f5`.** Live (`docs/evidence/box-logs/deploy-12j-4fe238f5/`): `/healthz` 200 `index-CzG0YU_r`; `/auth/me` 401; `/auth/signup-status` `{"open":false}`; the served bundle 955927 bytes, md5 `e950e802...` IDENTICAL to the tested train-12j build; `smoke-login.mjs` **PASS 6/6**.
**Rollback target (ratcheted):** `git 38105480 · railway 832823d7` (deploy #12i).

## (179) #13 STEP 7 (c13-7-css-comments-r b32c673e) AND TICKET 150 (rhizome-latency-stable-r1 01c3ae52) CLEARED TOGETHER AND MERGED; EXPORT-V1 REV D COMMITTED — 2026-11-02 (chat 1)
**Order (Fable, Nov 2):** ONE full pair on both; clean -> merge both, no deploy; then export-v1 rev d as a docs-only commit.
**Result (`docs/evidence/box-logs/c13-7-and-t150-53c517bf/MANIFEST.txt`):** train `53c517bf` = main `047345a1` + both merges. `tsc` x2 0, `seed-guard` 36. The tree's whole `dist-web` is BYTE-IDENTICAL to the live #12j build. Actions run **41546718460**: 231/238 on both legs (the 7 capture tools). Box (21 files, with the new `rhizome-latency-mutant`), stamp `tree=53c517bf bundle=index-CzG0YU_r.js/955927b`: default CLEAN 21/21, parked CLEAN 21/21; `rhizome-latency` PASS 15 checks (the new guard) and the mutant PASS 6 on both legs. Box turn 23:37Z-00:08Z, released.
**Merged:** step 7 -> `0f5edc0d`; ticket 150 -> `53c517bf`. `docs/contracts/export-v1-draft0.md` rev d verbatim, md5 `71516d8c0abafaae68bb2a9f44ff6de7` (blob checked). Checks on the result: `c13-2-links` PASS, `c13-4d-links check` PASS, `seed-guard` 36. Not deployed; production stays `git 622df16e · railway 4fe238f5`.

## (180) TRAIN #12k (TOOLS tools-14-size-box 8d1fe490) HELD — item126 RED, ATTRIBUTED TO THE CHANGE; run-suite RED-RULE CONFIRMED — 2026-11-03 (chat 1)
**Order (Fable, Nov 2):** train-12k = `tools-14-size-box` `8d1fe490` on `5119bdf0`: full pair + box list + `size-box` / `item207` / `item207-core`; run `flux-screens` WITH an output dir on main and the train; green -> ship #12k. Also confirm run-suite counts a crash / no-verdict file as RED.
**run-suite (confirmed from source, `run-suite.mjs` ~375-414):** a file with no verdict line is `NOVERDICT`, a timeout `TIMEOUT`, a slept machine `SLEPT`, any non-zero exit or failed check `FAIL`; every status but `OK` is in `bad`, so the suite reads `NOT CLEAN` and exits 1. `flux-screens` printed no verdict in a run-suite sweep because it REQUIRES an output dir argument (exit 2 without one); run directly with one it prints `FLUX-SCREENS: PASS (12 surfaces shown)` on main and on the train.
**Result (`docs/evidence/box-logs/train12k-e976d8a1-HELD/MANIFEST.txt`):** train `e976d8a1`, bundle `index-DOEyWNrv.js` 956110 bytes, `tsc` x2 0, `seed-guard` 36. Box (24 files) default CLEAN, parked CLEAN; Actions run **41587471573** 231/239 per leg (the 7 capture tools) PLUS **`item126.mjs` FAIL on both legs** (1/42: "a double-click on BARE TEXT still SELECTS A WORD", selected a space). Control: item126 alone passes on main `5119bdf0` (Actions run 41589714606; box 2/2 on the main-equivalent) and fails on the train (Actions run 41589752859; box 2/2). Reading: the check double-clicks at a fixed offset (left+30, top+8); a page now BORN at 11 pt puts a space there. **Not shipped; no merge; production stays `git 622df16e · railway 4fe238f5`.** Awaiting Fable: TOOLS parks the check and adds a successor that finds a word by position, or the ticket is revised. Box released.

## (181) TRAIN #12k R2 (TOOLS tools-14-size-box-r2 e4289ad9) HELD — hooks-order-ast RED (a hook below an early return in PageEditor) — 2026-11-04 (chat 1)
**Order (Fable, Nov 3/4):** train-12k = `tools-14-size-box-r2` `e4289ad9` on `fd1f9f1b`; the same proof list + `size-words` and `item126`; green -> ship #12k.
**Result (`docs/evidence/box-logs/train12k-r2-6b941a90-HELD/MANIFEST.txt`):** train `6b941a90`, bundle `index-C0nBce9r.js` 956916 bytes, `tsc` x2 0, `seed-guard` 36. `item126` (the successor) PASS, `size-box` / `size-words` / `item207` / `item207-core` PASS, box (26 files) CLEAN both legs, `flux-screens` PASS (12 surfaces) on main and the train. **RED: `hooks-order-ast.mjs` FAIL 1/7 (Actions run 41846184435, default leg): `PageEditor.tsx` `PageEditorView` calls `useRef` (r2's new `heldSelRef`) at line 1052 below the early return at line 827** — a rules-of-hooks violation introduced by r2 (the first 12k pair passed this check). Also unattributed: `guided-add-scenes-part2` FAIL 1/74 on the PARKED leg only (Flux dark Storyboard door), PASS on default. **Not shipped; no merge; production stays `git 622df16e · railway 4fe238f5`.** Awaiting TOOLS' fix (hoist the ref above the early return) as r3. `read-home.md` (newest Downloads md5 `67ac583f...`) queued for the docs commit after #12k.

## (182) #13 STEP 8 (c13-8-css-themes 38755d93) MERGED; READ-HOME DRAFT 3b COMMITTED — 2026-11-04 (chat 1)
**Merged (Fable cleared, Nov 4):** `c13-8-css-themes` `38755d93` -> train-c13-8 `e99e20f9` (tree `3bf79d8d`), main fast-forwarded to it; theme rules move into `src/styles/themes/{flux,machina,arbor}.css`. **Proof** (`docs/evidence/box-logs/c13-8-3bf79d8d/`): tsc x2 0, seed-guard 36; Actions run 41886039489 default 231/238, parked 231/238, the usual seven capture/probe tools the only non-OK; box 15 files default CLEAN, parked CLEAN; style probe vs main's build `C13-STYLE COMPARE: IDENTICAL` (2188 selectors, 589 matched). **Bundle NOT byte-identical to main's:** JS same except the CSS name it references, CSS 266044 bytes (main 266008). **Not deployed** (awaiting Fable on whether a CSS-only reorder ships; production stays `git 622df16e · railway 4fe238f5`). Docs-only: `docs/read/read-home.md` draft 3b (md5 `ed07d6a0e18b5ed930e3c067ca4d129f`, `f079d49e`), not 3a. `#12k` still HELD for TOOLS' r3 (hooks-order-ast).

## (183) TRAIN #12k r3 (TOOLS tools-14-size-box-r3 982127fb) CLEARED ON train-12k-r3, MERGED @ 3da9e780 — SHIPPING AS #12k — 2026-11-04 (chat 1)
**Order (Fable, Nov 4):** train-12k = `tools-14-size-box-r3` `982127fb` (CLEARED), the same proof list; green -> ship #12k, which now also carries step 8's CSS (36 bytes) and read-home 3b. **Proof** (`docs/evidence/box-logs/train12k-r3-d45f5679/`): tsc x2 0, seed-guard 36, hooks-order-ast PASS 7 (the r2 red is fixed); Actions run 41899933336 default 233/240, parked 233/240, the usual seven capture/probe tools the only non-OK; box 26 files default CLEAN, parked CLEAN; flux-screens PASS (12 surfaces) on main's build and on the train. Bundle `index-C_y5ece8.js` 956918 bytes md5 `abc97e3b78ffbdfd73bdb0c1e1598f31`. The deploy result follows in the next entry.

## (184) DEPLOY #12k (719bd9d8) LIVE AND VERIFIED — 2026-11-04 (chat 1)
**STAMP: `git 3da9e780` (records `bee02e3f`+) · `railway 719bd9d8`.** One `railway up --service writer-studio-app --ci` from the primary checkout on a clean tree on main, no retries. Carries TOOLS `tools-14-size-box-r3` `982127fb` plus step 8's CSS and read-home 3b. Live (`docs/evidence/box-logs/deploy-12k-719bd9d8/`): `/healthz` 200 `index-C_y5ece8`; `/auth/me` 401; `/auth/signup-status` `{"open":false}`; the served JS 956918 bytes md5 `abc97e3b...` and CSS 266044 bytes md5 `17814d7d...` both IDENTICAL to the tested train-12k-r3 build; `smoke-login.mjs` **PASS 6/6**. **Rollback target (ratcheted):** `git 622df16e · railway 4fe238f5` (deploy #12j). Closes #12k (held at r1 on item126, r2 on hooks-order-ast).

## (185) FIX rhizome-latency-fine-r1 (150b) ccd3d366 MERGED — 2026-11-04 (chat 1)
**Merged (Fable cleared, Nov 4):** `rhizome-latency-fine-r1` `ccd3d366` via train-150b `bfbc6357` (harness only: `rhizome-latency.mjs`, `rhizome-latency-mutant.mjs`); main fast-forwarded to it. Box list (26 files) default CLEAN 26/26, parked CLEAN 26/26, both rhizome files PASS on both legs (`docs/evidence/box-logs/t150b-bfbc6357/`). Bundle identical to production's; **not deployed**. Production stays `git 3da9e780 · railway 719bd9d8`. **Open:** ARBOR `harness/url-search-optin` `338f1d79` (touches `runtime-verify.mjs`) — Fable accepted the opt-in explanation; merge after ARBOR's browserless check lands + a clean box list; POLISH step 9 branches as their reader legs come back clean.

## (186) #13 STEP 9, REST (c13-9-ts-comments-rest ef883117) MERGED; THREE STEP 9 BRANCHES CONFLICT, STORE NOT CLEARED; rhizome-latency-mutant IS RED ON MAIN ON ACTIONS — 2026-11-04 (chat 1)
**Merged (Fable cleared, Nov 4):** `c13-9-ts-comments-rest` `ef883117` via train-c13-9 `d5d48ecc` (tree `7b06f233`). Source comments only: dist-web byte-identical to production's; tsc x2 0, seed-guard 36, link checks PASS, `c13-9-ts-comments check` PASS with all five plants FAIL. **Not deployed** (production stays `git 3da9e780 · railway 719bd9d8`). **Conflicts with main (predate #12k), POLISH rebases:** components `8618c18f` (TypeControl.tsx), pages `e56dcf0a` (PageEditor.tsx), board `6a2cd218` (BoardEditor.tsx). Store `a2c6f7f6` (persistence.ts conflict; Fable: not cleared, POLISH rebases). POLISH owes attribution of the seven reds it calls "same on base" (item163, two sync proofs, typing-latency-readers, writing-engine-audit, writing-format-proof, arrival-signin) before step 9 closes.
**Finding:** `rhizome-latency-mutant.mjs` (new with 150b) FAILS on Actions on main itself (control, same file alone: main default PASS / parked FAIL 1/11; train default FAIL 2/11 / parked PASS) — it was never on `ci-box-only.txt`. Fable: add it to the box-only list on `ci/actions-harness` as a records commit (FIX confirms); from now on a box-only clear includes checking the list Actions reads. Evidence `docs/evidence/box-logs/c13-9-rest-7b06f233/`.

## (187) rhizome-latency-mutant.mjs ON THE BOX-ONLY LIST; identity-draft0 REV F COMMITTED — 2026-11-04 (chat 1)
**`ci/actions-harness` `268cdaf1`:** `rhizome-latency-mutant.mjs` added to `apps/desktop/scripts/ci-box-only.txt` (Fable, Nov 4; FIX confirms). Checked live: dispatching the file on Actions now stops in the plan step ("rhizome-latency-mutant.mjs is on the box-only list: run it on the Windows box", run 41939209193). Rule from Fable: a box-only clear includes checking the list Actions reads. Docs-only: `docs/contracts/identity-draft0.md` rev f (adds 3b, the account-deleted event), md5 `83216d18015ee9a30cbb42a888981bbe`, `4023cea6`, blob md5 checked, link checks PASS. **read-home draft 3c NOT committed:** `Downloads\read-home.md` is still 3b (md5 `ed07d6a0...`, already committed); the 3c file (md5 `588abdc2...`) is not on disk.

## (188) #13 STEP 9 CLOSED: THE FOUR -r3 BRANCHES MERGED (components a1e4a0ec, pages 788cf5fb, board 305bed60, store 287caeae) — 2026-11-04 (chat 1)
**Merged (Fable cleared in advance, Nov 4):** the four `-r3` re-cuts, in sequence, via train-c13-9b `2c11b0d7` (tree `c9a0770f`); main fast-forwarded to it. Proof (`docs/evidence/box-logs/c13-9-r3-c9a0770f/`): each alone and in sequence dist-web byte-identical to production's, step check PASS (154 files, 760 histories moved), links PASS, tsc x2 0, seed-guard 36; Actions run 41948202686 default 232/239, parked 232/239, only the usual seven capture/probe tools non-OK. **Not deployed** (production stays `git 3da9e780 · railway 719bd9d8`). `rest-r2` dropped; old `rest` `ef883117` was merged earlier. **Still owed by POLISH:** attribution of the seven reds it calls same-on-main (turn 9 bisect). **Next:** ARBOR `harness/url-search-optin` `fe7380d8` on a clean box list -> merge; then ARBOR runs its own vine latency turn.

## (189) ARBOR harness/url-search-optin fe7380d8 MERGED — 2026-11-04 (chat 1)
**Merged (Fable cleared, Nov 4):** `harness/url-search-optin` `fe7380d8` (`WS_URL_SEARCH` opt-in in `runtime-verify.mjs` + `url-search-optin-unit.mjs`) -> `650f9a74`. Box list (26 files) on the opt-in train `201d3b4e` default CLEAN 26/26, parked CLEAN 26/26; unit proof PASS 6; dist-web byte-identical (`docs/evidence/box-logs/arbor-url-search-optin-201d3b4e/`). Not deployed. **Box released** (02:10Z); ARBOR runs its vine latency turn itself through box-take (`WS_URL_SEARCH='?arbor2=1'`, rhizome-latency + the 150b wrapper on its r20 build). Owed by POLISH: attribution of the seven reds.

## (190) FIX rhizome-arbor-premise-r1 5acc11e0 MERGED — 2026-11-05 (chat 1)
**Merged (Fable cleared, Nov 4):** `rhizome-arbor-premise-r1` `5acc11e0` (harness only: `rhizome-latency.mjs`'s flash premise gets an Arbor branch). Box list (26 files) on its train `b9fe652d` default CLEAN 26/26, parked CLEAN 26/26; bundle identical to production's; `ci-box-only.txt` on `ci/actions-harness` (`268cdaf1`) confirmed to list both rhizome files (`docs/evidence/box-logs/fix-arbor-premise-b9fe652d/`). Not deployed. FIX's open note (B2 +5.7 ms under `?arbor2=1`) is ARBOR's to read.

## (191) #13 STEP 10 a/b/d + TOOLS MERGED (tree ffb6f141); ticket #45 (b2-1); url-search-optin-unit red on main — 2026-11-05 (chat 1)
**Merged (Fable, Nov 5):** 10a `bfbfba2a`, 10b `8e02369c`, 10d `67566cd5`, tools `19436701` (+ the MAP.md recede-rule commit `19e7b3d7` it carries) via train-c13-10 `8f73ae78` -> main `adc1ce0a`. Splits only: Tutor.tsx, types/index.ts, CascadePanels.tsx become barrels over new files. dist-web not byte-identical (module order) so: Actions pair run 41979315159 + style probe IDENTICAL (2188 selectors); split checks, links, tsc x2, seed-guard pass (`docs/evidence/box-logs/c13-10-abd-tools-ffb6f141/`). Not deployed (production stays `git 3da9e780 · railway 719bd9d8`; the bundle differs only in module order, ships with the next deploy).
**Reds in the pair:** `b2-1.mjs` parked: a page-eval crash in `seedProjectWithPlan` after all checks passed, 0 of 4 solo reruns reproduce it; known intermittent (Fable: one miss Nov 1 too) — **ticket #45 for FIX**, did not hold the merge. `url-search-optin-unit.mjs` U1 fails on main itself (ARBOR's guard compares the driver to the merge base; I merged the opt-in on the box list + the branch's unit run and did not re-run it on main): **ARBOR fixes it, clear on red-first.**
**Next (Fable):** 10c (its lane + snapshot), 10f's check, 10e (on its full pair), then INK's 10g (full pair). Docs: identity-draft1-tech-v2 (md5 `55185c4b...`) over docs/contracts/identity-draft1-tech.md.

## (192) ARBOR url-search-optin-unit FIXED (harness/url-search-optin-unit-r2 f295d636 MERGED) — 2026-11-05 (chat 1)
**Merged:** `harness/url-search-optin-unit-r2` `f295d636` (one harness file; U1 parked verbatim + SUPERSEDED, successor U1b + liveness U1L). Red first on main `bb80eb94` (run 41991020737, FAIL 1/6), green on the branch (run 41991053522, PASS 9); reproduced locally PASS 9. This closes the red I left on main at (189)/(191): `url-search-optin-unit` now passes on main. Evidence `docs/evidence/box-logs/arbor-url-search-unit-r2-f295d636/`. Not deployed. Lesson (mine): a new harness merged on a branch-relative anchor must be re-run on the merged main before I report clean. ARBOR's Arbor latency turn (B2 x3 under `?arbor2=1`) is ready; the box has been POLISH's since 07:47Z.

## (193) #13 STEP 10c (lexicon split) + 10f (check) MERGED — 2026-11-05 (chat 1)
**Merged (Fable, Nov 5):** 10c `375dbc48` and 10f `ab09253f` via train-c13-10c `ed5e5845` (tree `3412cd9c`) -> main `fe9aadf2`. deskLexicon.ts splits into `store/lexicon/`; 10f closed as `c13-10f-wordcount.mjs`. Actions pair run 41992979180 default 233/240, parked 233/240 (only the usual seven non-OK); style probe IDENTICAL (2188 selectors); lexicon check PASS (938 keys x 4 readings), split-check PASS with the 18-line allow list, wordcount PASS, links PASS, tsc x2, seed-guard 36. New checks re-run on the merged main (the Nov 5 rule) and pass; the lexicon check's `--base` must stay the pre-split sha `01ae2fbc`. Evidence `docs/evidence/box-logs/c13-10c-10f-3412cd9c/`. Not deployed. **Next:** 10e (the full pair, once on origin), then INK's 10g (full pair); FIX's #45 shared-driver fix comes with the full pair + the box list.

## (194) #13 STEP 10e (c13-10e-settings 5962de81) HELD: flux-v2 LX2 red on progressDrawer — 2026-11-05 (chat 1)
Train-c13-10e `5aee25e4` (tree `16e61318`) pair (run 41997981439): 232/240 both legs, the usual seven non-OK plus **`flux-v2.mjs` FAIL 1/158 on both legs: LX2 "1 still name an Arbor noun: progressDrawer"** — 10e's new lexicon key reads 'Drawer' in every theme (Fable's ruling), but flux-v2 requires every Arbor noun to be overridden under Flux. flux-v2 was green on main (run 41992979180), so the red is 10e's. **Not merged.** Awaiting Fable: a Flux override for the key, or LX2's allow list / park + successor. Evidence `docs/evidence/box-logs/c13-10e-5aee25e4-HELD/`. Production unchanged.

## (195) #13 STEP 10g (INK c13-10g-board feaf4dcd) HELD: card-resize-axis reads a moved constant; seams A0; 10e still on its box turn — 2026-11-05 night (chat 1)
**10g not merged.** Train `825458fd` (tree `2e58eb38`) pair (run 42028542851): 232/240 both legs; beside the usual seven, `card-resize-axis.mjs` crashes on both legs (`could not read MIN_PIN_H out of components/BoardEditor.tsx`: the constant moved to `board/geometry.ts`; the harness reads the file by path, not srcText). It passed in the 10e pair, so it is 10g's; INK's readers check (9/9) missed it. INK told: re-sweep readers by behaviour, new tip, park `c13-10-seams-check` A0 (a split branch's own MODULE_PARTS entry makes A0 red; not in the pair). Evidence `docs/evidence/box-logs/c13-10g-2e58eb38-HELD/`.
**10e (583c7930) state:** pair run 42011585496: 233/240 parked, 232/240 default; LX2 fixed; one extra `pw1.mjs` miss (default only, 2/41: S5 and the survey-back target "absent"); `pw1` passes alone 8/8 (main x2 legs, train x2 legs, train default x3 more) — a driver-timing miss under pair load, #45's family (Fable's call). Box: FIX has held the grant since 10:33Z; my `rhizome-latency` 10e + main-control turn (3 rounds each) is queued behind it (4 h wait). Not merged yet.
**Order told to lanes:** me (10e) -> INK (10g, after a clean pair) -> FIX #45 -> ARBOR.

## (196) #13 STEP 10e (POLISH c13-10e-settings 583c7930) MERGED — 2026-11-05 night (chat 1)
**Merged (Fable, Nov 5):** train-c13-10e2 `5865d77d` (tree `c2951672`) -> main `45a5d93b`; `git diff train HEAD -- apps` empty. LX2 parked with successor LX2b (allow list names exactly `progressDrawer`). Actions pair run 42011585496: default 232/240, parked 233/240 (usual seven non-OK; one extra `pw1.mjs` default-only miss, 8/8 green alone on both trees, filed with #45's family). Box `rhizome-latency` on 10e AND a main control in one quiet turn (14:49Z-15:04Z, 3 rounds x both legs): 6/6 PASS on each tree, so Fable's rule is met. Merged-tree re-run: lexicon `--new progressDrawer=Drawer` PASS 9, wordcount PASS 7, links PASS. Evidence `docs/evidence/box-logs/c13-10e-r2-5865d77d/`. Box released 15:03Z.
**Next:** INK's 10g board snapshot turn (told "INK go"), then FIX #45, then ARBOR. 10g's pair (run 42032846988) is already clean.

## (197) #13 STEP 10g (INK c13-10g-board 50abca01, the BoardEditor split) MERGED — 2026-11-05 night (chat 1)
**Merged (Fable, Nov 5):** train-c13-10g3 `60198005` (tree `170aa419`: main `1edfc778` + 10g, so 10e sits underneath) fast-forwarded into main. INK's earlier train (`17afbaa5`, before 10e) had its own clean pair (run 42032846988) and box turn; I re-cut on current main and re-ran: Actions pair run 42057424875 default 233/240, parked 233/240 (usual seven only; card-resize-axis PASS 16, pw1 PASS 41); split check PASS 11 (base = main), readers PASS 13, seams PASS 16 both legs, links PASS, tsc x2, seed-guard 36. INK's box turn (15:15Z-15:39Z): board snapshot IDENTICAL (2188 selectors, 13 screens x 5 skins), 25/25 CLEAN both legs, item138 ok.
**Two reds on main, not 10g's (control: identical on 1edfc778 and the 10g tree):** `typing-latency-readers-guard.mjs` FAIL 2/5 (entry and read name `words.textContent`; the file is now `components/board/useRailLinkDrag.ts`, was BoardEditor.tsx) and `item163-drawer-line-proof.mjs` CLAIM 0 FAIL 2 (cascadePlanNoDrawer/cascadePlanRelationOwn differ by theme: lexicon overrides landed). Both stay open on the red-on-base list for Fable to assign; INK offered to take them. Evidence `docs/evidence/box-logs/c13-10g-60198005/`.
**Box:** released by INK 15:39Z; FIX holds the next turn (#45), then ARBOR.

## (198) POLISH's attribution of the six reds on main (relayed Nov 5; POLISH's claim, bisected Nov 4, not re-measured by chat 1) — 2026-11-05 night (chat 1)
None is caused by a #13 product change, per POLISH; each is the first-red commit and the merge that brought it to main:
- `sync-chunked-push-proof`: 37567654 (word-diet; merge 79a48182, Oct 14): K10a/K10b pin the old "too large to sync" copy.
- `sync-incremental-pull-proof`: 560eda8c (Drafts integrity (B); merge a56c90ae, Oct 9): its fake database does not handle collection+id keyed queries; on today's main it also lacks delete-for-good's `purged_at` select.
- `writing-engine-audit` and `writing-format-proof`: bee287a7 (font-span 1/3; merge 42ce580c, Oct 16): the bundled engine now pulls font CSS (esbuild has no .woff/.woff2 loader); the format proof copies draftDecoration.ts without ./fontRoster.
- `arrival-signin-capture`: two breaks (the suite never sets WS_ANON=1, since 8bbea2c7 Oct 6; with it set, it stalls at the logout sheet because word-diet 37567654 shortened the sheet text and line 75's regex was not updated). It is also one of the usual seven NOVERDICT capture tools in the Actions pair.
- `c13-6-css-split`: claim (1) is step 6's one-time proof, red by design since step 7; claim (2) is red because step 8's `c13-8-css-themes.mjs` reads index.css raw on purpose. POLISH offers a small branch running only (2) with that tool exempt, or to drop it from the standing list. Awaiting Fable's call.
Still red on main and unassigned: `typing-latency-readers-guard`, `item163-drawer-line-proof` claim 0 (see 197). Standing rule "a red on base is still a red": these stay listed until each is fixed or parked by its owner.
**POLISH's next:** c13-10h-persistence f4de6df3 and c13-10j-script 6b79a824 (cut from 8aae0c76; both merge cleanly into 2ab77791); 10i waits for Fable's hook list. They need the full pair on the merged tree before I merge, and Fable's clearance.

## (199) FIX #45 (b2-1-crash-r2 e82bd95f, harness only) MERGED; #46 noted — 2026-11-05 (chat 1)
**Merged (Fable, Nov 5):** train-fix45 `8e8c5942` (main `6ea4007f` + `b2-1-crash-r2`) fast-forwarded into main. `runtime-verify.mjs` now registers the page helpers for every new document, which closes b2-1's intermittent `__click` crash; `helpers-survive.mjs` is the new check (PASS 4, both legs). Actions pair run 42073202577: default 234/241, parked 234/241, only the usual seven non-OK. FIX's one parked FAIL (`guided-add-scenes-part2`) is a flake per Fable, logged as **#46**. Evidence `docs/evidence/box-logs/fix45-b2-1-crash-r2-8e8c5942/`.
**Box order (Fable, Nov 5):** ARBOR (told "ARBOR go") -> POLISH's turns (21 = 10j, 22 = guided-w3 re-run) -> my 10h save/sync pair -> TOOLS ~90 s. INK's Flux S1 box turn (`flux3/s1-mount`, off 6ea4007f) is not yet slotted; INK waits for Chat 1's go, which waits for Fable's order.

## (200) ARBOR's vine latency turn (r21, ?arbor2=1) — RED, not attributed — 2026-11-05 (chat 1; ARBOR's report, not re-measured; logs in ARBOR's `Downloads\arbor-latency-r21-night\`, not committed)
Box turn 17:18:07Z-18:00:40Z (lane ARBOR, released by token). Control = main `6ea4007f` (bundle index-BYV01fuU.js); Arbor = local `ac19960e` (r21 `d45043c4` + main's rhizome-latency.mjs verbatim; bundle index-Dyo6lZD9.js; never pushed). rhizome-latency: control-1 16/17 (C red: fade 31.5 vs rest 25.3 ms); control-2 PASS 17/17; arbor-1 14/17 (rest ~72 ms median, the guard voids its attempts as "box stalls"); arbor-2 13/17 (B2 red 75.2 vs 60.2); arbor-3 13/17 (B2 red 75.0 vs 66.4); mutant TIMEOUT at 900 s. ARBOR's read: the Arbor build types ~2.5x slower at rest under ?arbor2=1; r20's turns ran in the night room (~03:00Z), this one in the day room, so r21-vs-room is unattributed. Fable decides. Box free for POLISH's turns (21 = 10j, 22 = guided-w3).

## (201) #13 STEP 10j (POLISH c13-10j-script 6b79a824) MERGED; 10h, FIX guards, INK S1, ARBOR queued — 2026-11-05 (chat 1)
**Merged (Fable, Nov 5, cleared in advance):** train-c13-10j-p `7d53e1ed` (tree `ddb731e5`) -> main by a `--no-ff` merge (main had the docs-only v3 tech-doc commit on top); product tree equals the tested train. Actions pair run 42092903087: default 234/241, parked 234/241, only the usual seven non-OK. Split check PASS 9 (train and merged); scrollbar-flush-source PASS 24 on merged. Bundle not byte-identical (module order only), so the second branch applied: the style probe IDENTICAL is **POLISH's** (turn 21, parent 8aae0c76 vs tip, 2,188 selectors); I did not re-run it. Evidence `docs/evidence/box-logs/c13-10j-7d53e1ed/`.
**Also this stretch:** docs-only `identity-draft1-tech.md` v3 (md5 `50a9610e…`, blob checked) at `946f9115`. 10h (`524326c7`, train `9b892447`): pair run 42092876746 clean (234/241 both legs); my 37-file save/sync box turn taken 19:36:54Z, running. FIX `polish-red-guards-r2` `1fb52203`: six of seven guards green on train `4a99a9d5` and red on main (red-first), originals parked verbatim or real fixes; pair run 42097701342 and a merged-tree box-list run still owed; `arrival-signin-capture` is the seventh (browser). Box order (Fable): me (10h) -> TOOLS (~90 s) -> INK S1 (`flux3/s1-mount` `2031b238`, pair 42081061694 clean 237/244) -> ARBOR (r21 attribution turn, day runs before 01:50Z local-clock cutoff; second short turn after 02:00Z).

## (202) FIX polish-red-guards-r2 d4bb2af8 MERGED; 10h control turn; 10i RED; TOOLS' links-surface — 2026-11-06 (chat 1)
**Merged (Fable):** train-guards3 `b15cde4a` (main `8d56e13e` + r2 `d4bb2af8`) fast-forwarded into main. Seven stale guards green (readers guard, item163, both sync proofs, engine audit, format proof, plus logout-flush kept green); each red-first on main; originals parked verbatim or real fixes. Two of FIX's own misses caught on the way: r2's first tip broke `logout-flush` F3 (text anchor), and 10j had moved two classified reads. Pair run 42101331712: 234/241 both legs, usual seven. Evidence `docs/evidence/box-logs/polish-red-guards-r2-b15cde4a/`. This closes the red-on-base list from (198) except `c13-6-css-split` (POLISH: drop or keep claim (2) only; Fable's call) and the stale-looking `arrival-signin-capture` (now a capture that runs, no verdict line).
**10h (524326c7, train `9b892447`):** pair 42092876746 clean (234/241 both). My 37-file box turn (19:36-20:30Z): 36/37 on each leg; default leg's `rhizome-latency-mutant` red on its M0 control (check C, fade 32.6 vs rest 24.3), parked leg's `rhizome-latency` red on C (30.9 vs 25.8); every other file OK. Fable approved a control turn (rhizome-latency x3, 10h vs parent `3bc58305`, both legs); queued, not yet run. TOOLS released the box 23:58Z.
**10i (f0560d0b, train `b5563d92`):** pair 42098847143 default 233/241, parked 233/241: the usual seven plus `typewriter-page.mjs` FAIL on BOTH legs. 10i touches `usePageTypewriter`; not merged. Attribution (same file on main) pending.
**TOOLS' turn (23:57-23:58Z), relayed:** `links-surface` on main reads 30/33 (the ink checks red; the click driver, plain-click-is-caret and no-navigate guards green). Not re-measured by me; needs an owner.

## (203) #13 STEP 10h (POLISH c13-10h-persistence 524326c7, the persistence split) MERGED — 2026-11-06 (chat 1)
**Merged (Fable):** train-c13-10h-m `82eecdeb` (main `1913849e` + 10h) fast-forwarded into main. Actions pairs clean on both trees (runs 42092876746 and 42136675164: 234/241 both legs, usual seven). Persistence check 6, split 9, readers guard 5, tsc x2, seed-guard 36. The 37-file save/sync box turn was 36/37 on each leg; both reds were the ticket-150 C margin, and the approved CONTROL turn (rhizome-latency, 10h vs parent `3bc58305`; 5 valid 10h runs, 4 valid parent runs; every red is check C, 10h 2/5 and the parent 2/4) says the parent reds the same way, so 10h merges per Fable. Round 1's first three control runs were refused by the runner (FIX's killed run left browsers; it cleared itself). Evidence `docs/evidence/box-logs/c13-10h-524326c7/`.
**Box rules (Fable, Nov 5):** a lane takes the box only on Chat 1's "go"; whoever stops a run kills that run's browsers before releasing and says so. **Order:** 10h control (done 00:24Z) -> INK S1 (turn 00:27-00:39Z, 4/4 PASS: flux3-s1 31, page-rect 14, layer 36, latency 15; branch `flux3/s1-mount` 2031b238; train `010510e5` pair 42138518141 running) -> ARBOR day (go sent ~00:41Z) -> POLISH turn 23 (gates 10i `acff8f0e`; its r2 pair 42133994283 is clean, 234/241) -> FIX (coarse-C baseline) -> ARBOR night (after 02:00Z).

## (204) FLUX S1 (INK flux3/s1-mount 2031b238) MERGED behind ?flux3=1; ARBOR's r21 attribution; 10i state — 2026-11-06 (chat 1)
**Merged (Fable):** train-flux3-s1 `010510e5` into main by `--no-ff` (main had 10h meanwhile; disjoint files; tsc x2, seed-guard 36, readers guard 5, persistence 6, links re-run on the combination). Actions pair run 42138518141: 238/245 both legs, usual seven. INK's box turn 00:27-00:39Z on 2031b238: flux3-s1 31, page-rect 14, layer 36, latency 15, all PASS. Flag-gated; not deployed. Evidence `docs/evidence/box-logs/flux3-s1-010510e5/`.
**ARBOR's day turn (00:40:25Z-00:56:20Z, relayed; its logs in `Downloads\arbor-latency-r21-attribution\`):** main 1913849e 17/17 then 16/17 (C margin); r21 ac19960e 14/17 (rest median 62 ms); r20 e7ba60a2 17/17 (rest 25.6); r21 with shade+breeze off eb7e591f 16/17 (B2 red 25.5 vs 18.3; rest 25.1). ARBOR's read: the pergola copies r21 added cause the slowdown, a smaller B2 cost remains. Fable decides next. Night turn (main control, r21 night, main control) after 02:00Z on my go.
**10i (c13-10i-pageeditor tip 9fab1817 = acff8f0e + main a5204318):** pair on r2 train 94bceab2 clean (run 42133994283, 234/241); final-tree train `c84a2d48` pair dispatched; POLISH's turn 23 (snapshot + 104-file lane + readers guard) running since ~00:57Z, expected end ~02:30Z. Cleared in advance by Fable. Order: POLISH 23 -> FIX (coarse-C baseline) -> ARBOR night.

## (205) Pairs on merged main (10h + S1) and on 10i's final-tree train — both clean — 2026-11-06 (chat 1)
Run 42140995806 on main `1b0aa811` (10h and S1 together): default 238/245, parked 238/245, only the usual seven non-OK. Run 42140649682 on train-c13-10i-r `c84a2d48` (main `a5204318` + 10i tip `9fab1817`; product equals the tip): default 234/241, parked 234/241, only the usual seven. 10i still waits for POLISH's turn 23 (snapshot, 104-file lane, readers guard; running since ~00:57Z, expected end ~02:30Z). Evidence `docs/evidence/box-logs/flux3-s1-010510e5/pair-main-1b0aa811/` and `docs/evidence/box-logs/c13-10i-c84a2d48/`.

## (206) #13 STEP 10i (POLISH c13-10i-pageeditor 9fab1817, the PageEditor split) MERGED; pw1 red attributed to the parent — 2026-11-06 (chat 1)
**Merged (Fable, cleared in advance):** train-c13-10i-m `ccb891de` (main `4c10fe48` + one `--no-ff` merge of 9fab1817; no conflicts) fast-forwarded into main and pushed. Conditions met: Actions pair on the final-tree train c84a2d48 (run 42140649682, 234/241 both legs, usual seven); POLISH's turn 23 (01:00:16Z-02:56:17Z): snapshot IDENTICAL, readers guard PASS at the tip, 104-file lane with only red-on-parent reds plus one pw1; on the merged tree: split check (--allow) PASS 11, readers guard PASS on both legs, seams 17 on both legs, links, tsc x2, seed-guard 36. Evidence `docs/evidence/box-logs/c13-10i-c84a2d48/` (MANIFEST.txt).
**pw1 (the one red not on the parent in turn 23):** my distribution turn 02:58:38Z-03:16:28Z, pw1 x5 per leg on tip and parent, alternating: tip 10/10 clean; parent 9/10 — its one red (round 2, parked) is the same two checks (S5 and the survey-back target absent) as POLISH's tip red. So it is the S5 driver's fixed sleeps missing under box load, present on the parent; not 10i's. Flake list left alone (Fable's to rule). Owner for the S5 driver wait: POLISH, if Fable wants it.
**Pair on the merged main** (10h + S1 + 10i): run 42155791436 dispatched after the merge to confirm; result in a later entry. POLISH may cut step 11 from main.
**Box:** FIX go sent 03:16Z+ (coarse-C baseline; ~2.5-3 h); ARBOR night turn then pergola-fix run (&arbor2room=day, main control in the same turn) follow, each on my go.

## (207) Pair on merged main with 10i (10h + S1 + 10i) — clean — 2026-11-06 (chat 1)
Run 42155791436 on `ccb891de` (main `4c10fe48` + 10i): default 238/245, parked 238/245, only the usual seven capture/probe NOVERDICT tools on each leg. No pw1 miss on either leg. Evidence `docs/evidence/box-logs/c13-10i-c84a2d48/pair-merged-ccb891de/`.
**FIX's coarse-C baseline (box 03:17:29Z-03:34:25Z, relayed):** rhizome-latency on main `8d56e13e` (+ FIX's inert RL_MUTANT_FADE_MS knob, `3cc3bcf8`): check C RED 8/8 (fade median 33.5-35.8 ms vs 24.8-25.8 at rest), all 16 other checks green; 25-40% of fade keys >=38 ms vs 0% in the control. Earlier C records: `8aae0c76` 6/6 green (10e control, Nov 5 14:49Z), `6ea4007f` mixed (ARBOR, 17:18Z). FIX proposes one interleaved turn on `8aae0c76`, `6ea4007f`, `8d56e13e` (4 runs each, ~25 min a tree). Held for Fable. Data on FIX's side: `flap-main/` in its scratchpad.
**Box state:** ARBOR night turn running on my go (~03:36Z); then ARBOR pergola-fix run; then INK S2 (5 jobs; INK's pair on 76b141f5 running). FIX's second go held.

## (208) Night box turns: ARBOR's pergola-fix and keycost, INK's S2 and its wheel red, POLISH's step 11 — 2026-11-06 (chat 1)
**ARBOR night turn (03:35:56Z-03:55:43Z, relayed; logs in `Downloads\arbor-latency-r21-attribution\turn-night.log.txt`):** main `97261feb` 16/17 with check C red (fade 35.2 vs 25.7), then again 16/17 C red (34.4 vs 24.8): the same red FIX saw. Pin probe PASS 6/6 twice (the day room under `&arbor2room=day`, bitmap copies in step). The r21 fix pinned to day (`61e06dc4`): 14/17, rest median 46.3 ms (r21 was 62), B2 red 42.8 vs 35.4. The fix with the edge fade off (`b3cf2256`): 14/17, rest 46.9, B2 PASS. r21 unpinned at night (`ac19960e`): 16/17, rest 25.2, B2 red 26.4 vs 19.5. Reading: the fix helps but is not enough.
**CORRECTION (ARBOR):** the day turn's "r20 day 17/17 (`e7ba60a2`, rest 25.6)" in (204) is VOID: that tree predates main's `338f1d79` (WS_URL_SEARCH in runtime-verify), so `?arbor2=1` never reached the page and the run measured the app without Arbor. (204) left as written; this entry supersedes the r20 line. Standing, flag on: r21 62 ms at rest; r21 shade off 25 ms.
**Keycost turns (measurements, not verdicts):** 03:56:37Z-03:57:20Z: the bitmap copies cost ~1.4 ms a key, the live pergola ~10 ms, mostly style recalc. 04:17:30Z-04:19:27Z (`8fe894e7`, invalidation tracking): fix tree `6eaef9c8` pinned to day: 24.6 ms main thread per key, 1156 elements restyled (shade off 16.0 / 333); r20 `21a9d337` with the flag, Always day: 22.1 ms / 1303 (shade off 16.6 / 526). ARBOR's reading: after the fix r21 costs what r20 costs; the remainder is r20's own live pergola (room + page copy), ~800 SVG elements restyled per key while its opacity fades, which predates r21. Fable decides what to do about it.
**FIX's coarse-C baseline** is in (207). Fable's call pending on FIX's interleaved control (`8aae0c76`, `6ea4007f`, `8d56e13e`, 4 runs each). ARBOR's main controls tonight (two reds on `97261feb`) agree with FIX: C reads red on current main.
**INK's S2 (Stack + hologram; Sequence), `flux3/s2` `76b141f5`, bundle `index-C7CY2rGS.js`:** Actions pair 42157255195 (read by me): 239/246 both legs, the usual seven. Box turn 03:59:45Z-04:16:48Z: flux3-s2 PASS 36/36 (budget control 16.60 ms, Stack 16.65, limit 18.26), page-rect 14/14, layer 36/36, latency 15/15; flux3-s1 FAIL 1/31 on D2-WHEEL's premise (12 wheel notches, board scrolled 0). Follow-up turn 04:22:03Z-04:31:32Z, interleaved: S2 31/31, main `fcfd30f2` 31/31, S2 31/31 (same bundle, byte-identical). Tally for the wheel premise: S2 1 red in 3 box runs (2 green on Actions); main 0 of 1. NOT called a flake and not attributed (one main run is not a distribution); the flake list stays empty. On record unattributed. S2 is with Fable for clearance; not merged.
**POLISH step 11 (dead-code cut):** branch `c13-11-dead` cut at `97261feb`, empty; park list and scope questions with Fable; probe branch `c13-11-probe` `b6404f4d` NOT for merge (adds nine default-leg files and `b2` on parked, each reading a deleted file/export/lexicon key; Actions probe run 42157470270 vs base 42160745449). No box use yet.
**Box:** free since 04:31:40Z. Held: FIX's second go (Fable's call). Open: `links-surface` 30/33 on main (needs an owner), `c13-6-css-split`, the C red on main (stable), ARBOR's next step, the S5 driver's waits in pw1.

## (209) FLUX S2 (INK flux3/s2 76b141f5) MERGED behind ?flux3=1; links-surface is NOT on main; box order; no deploy until C is attributed — 2026-11-06 (chat 1)
**Merged (Fable, cleared):** train-flux3-s2 `2280bb22` (main `967fc495` + one `--no-ff` merge of 76b141f5) fast-forwarded into main and pushed. Ten files, +1110/-5, all under the flag: `src/flux3/` (FluxStack, stackView, FluxSchema, flux-v3.css), one line in BoardEditor.tsx, four in ShowAs.tsx, two lexicon words (`flux3ViewStack` Stack, `flux3ViewHologram` Hologram), two harness files (flux3-s2 and its frames script). Checks on the merged tree: tsc desktop 0, tsc server 0, seed-guard 36, build:web `index-BiBie43a.js`, readers guard 6 checks on both legs, seams 17 on both legs, links, wordcount 7, persistence 6. The pair on the merged main is running (run 42166159175); result in the next entry. Evidence for S2 itself: INK's pair 42157255195 (239/246 both legs, usual seven) and its box turns (see (208)).
**Two #13 tool checks read red on main, and read red on main WITHOUT S2 (same failing checks, controlled on `ccb891de`'s apps tree):** `c13-10c-lexicon` (--base 01ae2fbc) 3/8: the key list reads 938 vs 946 on main (S1's seven flux3 words and progressDrawer undeclared; S2 makes it 948); the lexicon tool takes one `--new` per run as far as I could make it, so I did not go green with all ten. `c13-10g-readers` (--base d1ede8e9) 4/13 on both trees: it was PASS 13 at the 10g merge (ledger 197), so a later merge moved a reader count (10h/10i/10j/S1 are the candidates). Neither is S2's. Owners: POLISH for the #13 tools if Fable wants them green.
**links-surface (Fable's question):** it is NOT on main. `links-surface.mjs` and `links-core.mjs` exist only on branch `tools-links-checks` (4ecb9a5f "harness only, red on main by design", 94d678a5), which was never merged; `git ls-files` on main has neither. The "30/33 on main" in (202) was TOOLS running that branch's file against main's build, red by design until the links build lands. Nothing to park. (202) and (208) said "red on main"; they are corrected here.
**Box order (Fable):** FIX's C control first (go 05:00Z; FIX took the box at 05:00:44Z: rhizome-latency on `8aae0c76`, `6ea4007f`, `8d56e13e`, interleaved, 4 runs each) -> ARBOR's part-2 latency measurement (fix `9d11b058`, tree `7d53bda0`; queued, no go) -> others as asked.
**Deploy:** none. Fable: no deploy until C is attributed; then #12l = the #13 batch so far (10e/g/h/i/j + S1/S2 behind the flag + the guards), shipped once main is clean. Production stays `3da9e780 · 719bd9d8`.

## (210) S2 pair clean; FIX's C control (box noise); ARBOR part 2 (bar not met); the standing list: 11 green, none pending — 2026-11-06 (chat 1)
**Pair on merged main with S2 (`2280bb22`, run 42166159175):** default 239/246, parked 239/246, only the usual seven. Evidence `docs/evidence/box-logs/flux3-s2-76b141f5/` (MANIFEST.txt: INK's S2 turn and its flux3-s1 wheel follow-up, the wheel red still unattributed and not a flake).
**FIX's C control (box 05:00:44Z-05:25:49Z; `docs/evidence/box-logs/c-control-fix-0511/`):** rhizome-latency, 12 runs interleaved, default leg. Mean C shift (fade median minus the fast control): `8aae0c76` +8.3 ms (red 3/4, C2 red twice), `6ea4007f` +8.2 (red 4/4), `8d56e13e` +7.0 (red 3/4); budget +5. B green on all. Fade keys >=38 ms: 16-45% on every tree, the control 0%. FIX's verdict: box noise (the old tree reds like the new one; no commit to bisect). Nothing about C changed; whether C counts as attributed for the deploy gate is Fable's call. Fable's order for the C verdict: box noise -> ARBOR next, then POLISH step 11, then the pw1-s5-waits distribution.
**ARBOR part 2 (box 05:26:59Z-05:41:25Z, relayed; `Downloads\arbor-latency-r21-attribution\turn10.log.txt`):** fix tree `7d53bda0` (pushed `9d11b058` + guard copy, local; `index-BXNVq0bm`), main `af59dc84` (`index-BiBie43a`). Main control 17/17 first run, 16/17 last (C red 34.0 vs 25.9). Pin probe 6/6 twice. arbor2-sleep 4/5 (S1 failed its own premise: instrument under review). Fix pinned to day FAIL 4/17 (rest 51.1; B 61.0 vs 51.1; B2 60.2 vs 36.8). Fix at night FAIL 2/17 (B ok; B2 36.3 vs 21.5; C fade max 119.8). Keycost 24.1 ms/key, ~1156 elements restyled per key, unchanged by part 2. Verdict (ARBOR): Fable's bar is NOT met; the flash copy's own mask made B2 worse and will be reverted.
**The standing list (Fable, Nov 5 night):** `c13-6-css-split` swapped to its `standing` mode (POLISH `889d2a43`, merged; PASS, four plants FAIL). `apps/desktop/scripts/c13/c13-standing.mjs` (new) runs the green #13 checks in one command: links (c13-2, c13-4d), css-split (standing), seams (default and parked), 10b readers (--base d1ede8e9), 10f wordcount, 10h persistence (--base 1913849e), the typing-latency readers guard. Then TOOLS' `c13-10c-lexicon` (`f0cfa915`; docs/cleanup/c13-10c-new.txt declares progressDrawer, S1's seven words, S2's two; bare run 18/18; a planted wrong word goes red, restored green) and POLISH's `c13-10g-readers --standing` (`f1fda590`; the `--base` mode stays as 10g's one-time proof; the red was two causes: item163's new built pattern unnamed in COMPOSED since the red-guards train, and S1's mount moving board lines), hand-merged with TOOLS' change in c13-standing.mjs. Main `ed251275`: **11 green, 0 pending.** One-time proofs that need a base or file list (split checks, ledger/fold/evidence, comment moves) and the browser-only style snapshot stay off the list. Rule from now: every #13 check green on main joins the list in the commit that turns it green.
**links-surface:** not on main (see (209)); nothing to park.
**Box:** POLISH turn 24 (step 11, `c13-11-dead` tip `fed019ac`, plus the pw1-s5-waits `6af46154` distribution in the same slot) on my go (~05:45Z); step 11 and S5 waits merge only on Fable's clearance. Held: FIX's change to C (Fable's call).

## (211) DEPLOY #12l (c1c4386d) LIVE AND VERIFIED — 2026-11-06 (chat 1)
**STAMP: `git 19dd51b0` (tree `644bae71`; records above it) · `railway c1c4386d`.** Fable cleared it ("C is ATTRIBUTED: box state"; ship main 19dd51b0 from the primary checkout). The #13 batch since #12k (steps 3-9, 10a-10j, the guards) + Flux S1/S2 behind `?flux3=1` (off by default) + TOOLS' lexicon declarations and POLISH's standing checks (harness only). Step 11 and FIX's C stabiliser are not in it. Server: zero change, so no migration and no backup proof; no dependency or config change. One `railway up --service writer-studio-app --ci` from the primary checkout on a clean tree on main, after reading status.railway.com (no incident). Attempt 1 (background shell) printed "No linked project found" and exited in one second before any upload (no deployment created); the same single command from the foreground shell then deployed. Cause of attempt 1 not established; noted for the next deploy: run `railway up` from the foreground shell.
**Live (`docs/evidence/box-logs/deploy-12l-c1c4386d/`):** `/healthz` 200 `index-BiBie43a`; `/auth/me` 401; `/auth/signup-status` `{"open":false}`; served JS 989291 bytes md5 `3b4a5b1e...` and CSS 266044 bytes md5 `17814d7d...` both IDENTICAL to the tested build (the CSS is also byte-identical to #12k's); `smoke-login.mjs` **PASS 6/6**. **Rollback target (ratcheted):** `git d45f5679` (tree `3da9e780`) · `railway 719bd9d8` (#12k; now REMOVED in the list, so a rollback is a fresh `railway up` of d45f5679). Closes #12l.
**Box order (Fable):** POLISH turn 24 (step 11 + the pw1-s5-waits distribution, running since ~05:46Z) -> ARBOR's diagnostic (15-25 min; r20 + pin, all-bitmap test build, main controls) -> FIX's C stabiliser proof (rhizome-c-stable-r1 `199a2168`, harness only, ~70 min: RL_REF from 4 main controls, judged runs interleaved, M0-M4). Step 11 rides the next deploy.

## (212) POLISH turn 24: step 11 (dead-code cut) and the S5-waits distribution — clean, NOT merged — 2026-11-06 (chat 1)
**Turn 05:46:08Z-06:57:04Z (relayed; logs in `docs/evidence/box-logs/c13-11-turn24/`):** step 11 tip `c583a2d1` (main `ed251275` merged in, `index-CLsXtnQv.js`) vs the parent `ed251275`: snapshot IDENTICAL; dead check 9/9 (CSS = main minus 172 dead rules); readers guard PASS (18 reads, was 24); c13-standing 11 green (c13-10h-persistence's API claim parked verbatim, successor `--gone` + `c13-11-exports.txt`); 47-file lane CLEAN on both legs. Actions pairs on the parks and the parks plus deletions: 238/245 both legs (the same seven as main); `guided-add-scenes-part2` parked red once on the delete tip (ticket #46), then 20/20 PASS in Fable's distribution (x5 on the tip and x5 on main `97261feb`, both legs). **Awaiting Fable's merge clearance**; it rides the next deploy (not in #12l).
**pw1-s5-waits (`6af46154`):** the hardened driver 10/10 PASS 41 and its parent `af59dc84` 10/10 PASS 41, interleaved, one build for both. The parent did not red this time (1/10 in my Nov 6 distribution), so it shows no regression and cannot show the fix. Awaiting Fable's clearance.
**Box:** ARBOR's diagnostic running (go sent 06:57Z), then FIX's C stabiliser proof (rhizome-c-stable-r1 `199a2168`), then INK's S3 (7 jobs; `flux3/s3` `bc3f1ce9`; pair 42175030696 running). Production: #12l `c1c4386d` (ledger 211).

## (213) Step 11 and pw1-s5-waits MERGED; pair clean; ARBOR's diagnostic; S3 re-cut — 2026-11-06 (chat 1)
**Merged (Fable, Nov 6: "CLEARED to merge: step 11 c583a2d1 and pw1-s5-waits 6af46154. Step 11 rides the next deploy (no deploy tonight)"):** train-step11 `e174ba6f` (main `cf1503ee` + `--no-ff` merge of `c13-11-dead` `c583a2d1` + `--no-ff` merge of `pw1-s5-waits` `6af46154`; both clean) fast-forwarded into main and pushed. tsc x2 0, seed-guard 36, build:web `index-CLsXtnQv.js` (the same bundle POLISH's turn 24 measured), c13-standing 11 green. Actions pair on `e174ba6f`, run 42179098556: default 239/246, parked 239/246, only the usual seven; `pw1` PASS 41 on both legs (watch S5 on the standing runs, per Fable). Evidence `docs/evidence/box-logs/c13-11-turn24/pair-main-e174ba6f/` (with POLISH's turn 24 in (212)). Not deployed: production stays #12l `c1c4386d`, so step 11 and the S5 waits ride the next deploy.
**ARBOR's diagnostic (06:58:00Z-07:10:38Z, relayed; `Downloads\arbor-latency-r21-attribution\turn11.log.txt`):** main `af59dc84` (`index-BiBie43a`) 16/17, C red (box state), twice; r20 + the pin, pinned to day (`9965443d`, `index-BjfCQgcL`): FAIL 4/17 (rest 46.1; B 51.6 vs 46.1); the all-bitmap TEST build pinned to day (`a6b2341b`, `index-Bdl0N_zw`, never shipped): PASS 17/17 (rest 24.7). Reading: the day-room red is r20's own live blurred shade; only the all-bitmap build is green. Per Fable a LOOK trade for Nick; Nick ruled B, so ARBOR's next turn (the shade swap + the flash-mask, `4a9e80ab` = `arbor/r21-shade-swap` `cac724e1` + guard copy; main control `af59dc84`) is queued after INK's S3 and must start before 13:20Z (the night run needs the night room).
**INK's Flux S3 (`flux3/s3`) re-cut:** INK's first pair on `bc3f1ce9` (run 42175030696) was 239/247: the usual seven plus `th-machina-source` FAIL 2/94 (default leg). My control, browserless: main `e174ba6f` PASS 94; main + S3 FAIL 2/94 (M19's step-11 successor and its mutant: S3's DeskInstrument edit wrapped the bar gate M19 reads). S3 on main also read two more standing-list reds (the readers guard: an unclassified `textContent` read in `flux3/FluxDoc.tsx`; the lexicon: five undeclared words). INK fixed all three on tip `b14a74ca` (the gate verbatim, the gutter reads the editor's model, the five words declared); re-cut on a fresh train: th-machina-source PASS 94, c13-standing 11 green, tsc x2 0, seed-guard 36, build `index-D66sXPPn.js`. A full Actions pair on `b14a74ca` is running (run 42179792158). INK's 7-job box turn follows FIX's; S3 merges only on Fable's clearance (not cleared yet).
**Box:** FIX's C stabiliser proof (go ~07:12Z, ~70 min; controls on the shipped bundle `index-BiBie43a.js`) -> INK S3 (~35 min) -> ARBOR's swap turn (20-30 min). Held for Fable's word: nothing.

## (214) FIX's C stabiliser proof — green on the whole bar; branch NOT merged — 2026-11-06 (chat 1)
**Box turn 07:11:32Z-07:40:30Z (relayed; `docs/evidence/box-logs/c-stabiliser-proof-fix-0711/`):** `rhizome-c-stable-r1` `199a2168` (harness only; guard hash 96a4378c): C (median, p95) and C2 (cost) are judged against the fade's reference shift, the same turn's main control (RL_REF from at least 3 main control logs) plus the old slacks; max <=100 stays; a stalled fast control voids a run. Reference: 4 main controls on the shipped bundle `index-BiBie43a.js`, RL_REF c 7.9 / p95 17.3 / c2 3.2. Judged runs: 14/14 PASS 17/17 (main-tip, 8aae0c76, 6ea4007f); the OLD fixed +5 would have failed C on 10 of them (shifts 5.1-9.8 ms). Mutants 14/14: M1 (40 ms) red on B, C, B2, C2; M2 (150 ms stall) C red; M3 (15 ms) B2 and C2 red; M4 (+10 ms per fade key) C2 RED while C stays green (the frame clock hides it). FIX's two notes: natural fade max reached 91 and 95 ms against the 100 ms ceiling (close); M4 is caught by C2 alone.
**Chat 1's review of the branch:** clean merge onto main (`git merge-tree`), three harness files (rhizome-latency.mjs, rhizome-latency-mutant.mjs, new rhizome-latency-ref.mjs), but the old C/C2 assertions and the within/fine definitions are REPLACED, not parked verbatim (house rule: park, never edit). Asked FIX to park the originals behind a SUPERSEDED marker before clearance. Merges only on Fable's clearance.
**Box:** INK's S3 turn started 07:41Z (7 jobs, ~35 min), then ARBOR's swap turn.

## (215) FLUX S3 (INK flux3/s3 b14a74ca): proofs in, NOT merged; FIX's stabiliser cleared on read — 2026-11-06 (chat 1)
**S3 (`docs/evidence/box-logs/flux3-s3-b14a74ca/MANIFEST.txt`):** INK's first pair (`bc3f1ce9`) had a real red, `th-machina-source` FAIL 2/94 (S3's DeskInstrument edit wrapped the bar gate M19 reads), plus two standing-list reds on S3 (an unclassified textContent read in FluxDoc.tsx; five undeclared lexicon words); INK fixed all three on `b14a74ca`; fresh train: th-machina-source 94, c13-standing 11 green, tsc x2 0, seed-guard 36, build `index-D66sXPPn.js`. Full pair on `b14a74ca` (run 42179792158): parked 240/247, default 239/247 = the usual seven plus `ab4.mjs` NOVERDICT (10 s, no verdict); ab4 alone on Actions passes on both legs on S3 (run 42185493483) AND on main (run 42185496962): an early Actions miss, not S3's; the flake list stays empty. INK's box turn 07:45:52Z-08:07:05Z: flux3-s3 33/33, s2 37/37, s1 31/31 (the wheel premise GREEN, no recurrence), page-rect 14/14, layer 36/36, latency 15/15, glitch-meter 28/28. S3 waits for the Wrizors' review, then Fable.
**FIX's stabiliser:** Fable asked for the per-run numbers; sent (14/14 judged runs 17/17, M0-M4, turn 07:11:32Z-07:40:30Z, ledger 214); `rhizome-c-stable-r1` `635be6c3` is comment-only above the tested `199a2168` (I diffed it: zero removals, executable code identical, 14/14 replaced lines parked verbatim). Cleared to merge on Chat 1's read if the numbers hold, per Fable; awaiting Fable's reading of them.
**Box:** ARBOR's swap turn (`d80d4197`, `arbor/r21-shade-swap` `744e1059`: the 200 ms compositor cross-fade; main control `af59dc84`) go sent 08:07Z; nothing else queued.

## (216) ARBOR's swap turn (the 200 ms compositor cross-fade): latency green at night, one A+ red by day — 2026-11-06 (chat 1)
**Turn 08:07:57Z-08:22:04Z (relayed; `Downloads\arbor-latency-r21-attribution\turn12.log.txt`; released by token, nothing stopped):** main `af59dc84` (`index-BiBie43a`) PASS 17/17 twice; swap build `d80d4197` (`arbor/r21-shade-swap` `744e1059` + guard copy, local, `index-BSQJ7z7N`). arbor2-swap 4/8: W3/W4c — the drift is paused while writing (r19's rule), which conflicts with Nick's "drift keeps moving", handed up; W5 swap key median 28.3 vs 13.5 shade-off; W8 0.02% of pixels over 9 levels against a 0.01% line. Latency, swap build pinned to day: 16/17, only A+ red (rest p95 50.4, max 69.7); B 26.1 vs 26.1, B2 28.6 vs 27.9, C 28.1 vs 26.7, C2 19.0 vs 26.5, all PASS. At night: PASS 17/17 (B 25.8 vs 25.6, B2 20.6 vs 18.1, C 25.5 vs 25.2). Pin probe PASS 6/6 twice. Nothing of it is on main; the decisions (the drift rule, W5/W8, the A+ rest noise) are Fable's and Nick's.
**Box:** free since 08:22Z; nothing queued.

## (217) FIX's C stabiliser MERGED (`rhizome-c-stable-r1` 635be6c3); pair on merged main clean; S3 waits for the Wrizors — 2026-11-06 (chat 1)
**Merged (Fable: "CLEARED to merge ... 10/10 judged runs green on 3 trees; mutant verify 14/14"):** train-cstable `387c4010` (main `5c619e90` + one `--no-ff` merge of `635be6c3`; clean) fast-forwarded into main and pushed. Harness only: rhizome-latency.mjs, rhizome-latency-mutant.mjs, new `scripts/rhizome-latency-ref.mjs`; the old C/C2 budgets are parked verbatim above their successors. Checks: `node --check` on all three, seed-guard 36, c13-standing 11 green, the browserless part of rhizome-latency PASS 5. (The mutant file has no browserless mode: under `BROWSERLESS_ONLY=1` it reads 5/5 FAIL on this tree AND 4/4 on the pre-merge tree, nothing runs; its real result is FIX's box turn, 14/14, ledger 214.) I pushed in the same command chain as that check rather than after it; no browser ran. Actions pair on `387c4010`, run 42190431823: default 239/246, parked 239/246, only the usual seven. Evidence `docs/evidence/box-logs/c-stabiliser-proof-fix-0711/pair-main-387c4010/`. From now a latency turn gives rhizome-latency an RL_REF (rhizome-latency-ref.mjs from >=3 same-turn main control logs); without one it uses its default and says which. Not deployed (production #12l `c1c4386d`; step 11 and the stabiliser ride the next deploy).
**S3 (`b14a74ca`)** is CLEARED by Fable behind the flag once (1) the pair is clean and (2) the Wrizors' frame review has no blocker. (1): pair 42179792158 had `ab4.mjs` NOVERDICT as an eighth non-OK on the default leg; ab4 alone passes on both legs on S3 and on main (ledger 215): read as an Actions miss. (2): no Wrizors review exists yet (INK: none on disk, it comes through Nick; INK asked Nick). Not merged until it lands.
**Box:** ARBOR's day re-run (swap build `d0d07ae9` x3 interleaved with main `af59dc84`, plus the flash-mask result; go sent ~08:30Z).

## (218) ARBOR's day x3 turn: A+ reds ONLY on the swap build — 2026-11-06 (chat 1)
**Turn 08:50:22Z-09:15:00Z (relayed; `Downloads\arbor-latency-r21-attribution\turn13-swap-key-samples.txt`; released by token, nothing stopped, 0 browsers):** main `af59dc84` (`index-BiBie43a`, kept for continuity; the guard copy is main `8aae0c76`'s, no stabiliser) PASS 17/17 four times; the swap build `d0d07ae9` (`arbor/r21-shade-swap` `0877c01b`, product `744e1059`, local, `index-BSQJ7z7N`) pinned to day, 3 runs: 15/17 (A+ and B2 red, B2 27.3 vs 21.5), 16/17 (A+ red), 16/17 (A+ red); B, C, C2 pass in all three. arbor2-swap 7/8: W2c red (the cross-fade begins a frame or two after the key's own frames: the chrome's signal lands on React's commit; it lands correctly 320 ms later); W5b pass (swap keys 25.5-28.7 ms); W8b pass (0.009%). Pin probes 6/6 at both ends. Reading (ARBOR): A+ reds only on the swap build; every key over 50 ms sits in the first six keys of a burst (positions 0-5; 50-85 ms), the swap window; main has none. Next step is Fable's and Nick's.
**Box:** free since 09:15Z; nothing queued.

## (219) ARBOR's THE LAST FRAME turn (the cut): bar missed on A+ and B2; S3-r2 ready — 2026-11-06 (chat 1)
**Turn 09:27:23Z-09:53:02Z (relayed; `Downloads\arbor-latency-r21-attribution\turn14*.txt`; released by token, nothing stopped, 0 browsers):** main `84a66bd6` (`index-CLsXtnQv`, its own merged stabiliser guard), the cut build `f62fb5b2` = `arbor/r21-shade-cut` `00e3cd6d` + main's rhizome-latency.mjs and rhizome-latency-ref.mjs verbatim (local, `index-CdzITl6t`). Pin probes 6/6 twice. arbor2-swap 8/10: W1d, W2d (cut within 100 ms), W3c, W4e, W5b, W6c, W7, W8b pass; W9/W10 red on an INSTRUMENT fault (the chrome faded between the two shots on a zoomed page), to be parked, no look verdict from them. Main 1-3 (default reference) PASS 17/17 each -> RL_REF c 4.8 / p95 11.3 / c2 1.6 (runs 3); main 4-6 with RL_REF PASS 17/17. The cut build pinned to day, with RL_REF: 15/17 (A+ and B2 red, 32.3 vs 21.3), 16/17 (A+ red), 16/17 (A+ red); C and C2 PASS in all three. Reading (ARBOR): Fable's bar is missed on A+ (3/3) and B2 (1/3); the slow keys are now each burst's FIRST key only (the swap key, 51-65 ms when over the line, most 30-48), not the cross-fade's five. Next step is Fable's.
**INK's S3-r2 (`flux3/s3-r2` `ed49c7a0`, the Wrizors' 1920 idle-glitch blocker):** each glitched word keeps its own Range and follows it every frame; a second bug the new check caught (the glitch also took words from the page's chrome) is fixed; only FluxIdleGlitch.tsx and the harness changed since s3. Actions flux3-s3 38/38 on both legs; PLACE at 1366/1920/2000 glyph rect = word rect (+-1 px); MUT-FOLLOW caught. My fresh train: th-machina-source PASS 94, c13-standing 11 green, tsc x2 0, seed-guard 36, build `index-Dt7qx1Ho.js`. INK's full pair running (run 42196525993); its flux3-s3-only box turn (~4 min) go sent 09:53Z. NOT merged: Fable's clearance after the Wrizors re-review the new 1920 frames.
**Box:** INK's s3-r2 turn running; nothing else queued.

## (220) FLUX S3-r2 (INK flux3/s3-r2 ed49c7a0): proofs in, NOT merged — 2026-11-06 (chat 1)
INK's box turn 09:55:44Z-09:59:28Z (bundle `index-Dt7qx1Ho.js`, the same as my train build): flux3-s3 PASS 38/38 (the glyph rect equals the word rect +-1 px at 1366/1920/2000, as the word appears and after the page moves under it; MUT-FOLLOW caught; the box's own 1920 idle frame shows the glyphs on "juliet"). My fresh train: th-machina-source 94, c13-standing 11 green, tsc x2 0, seed-guard 36. Full pair run 42196525993: default 240/247 (the usual seven); parked 239/247 = the usual seven plus `ab3.mjs` FAIL (exit 1, AB3 verdict line absent); ab3 alone on Actions passes both legs on S3-r2 (run 42199711404) and on main (run 42199715841): a miss under load, not S3-r2's. Second single-file Actions miss in the S3 series (ab4 in (215)); both pass alone on both trees; flake list stays empty; pattern noted for Fable. Evidence `docs/evidence/box-logs/flux3-s3-r2-ed49c7a0/`. S3 merges only on Fable's clearance after the Wrizors re-review the 1920 frames. Box free; nothing queued.

## (221) Flux S3-r2 MERGED (be09012a); pair on merged main: default clean, parked has one extra red (flux3-latency 1/15), controlled; #12m HELD on the "clean" condition — 2026-11-06 (chat 1)
**Merged (Fable, Nov 6: "S3-r2 ed49c7a0 is CLEARED to merge behind ?flux3=1 once (1) the Wrizors pass s3-r2 and (2) pair 42196525993 reads clean"):** (1) the Wrizors passed s3-r2 (idle glitch: glyphs sit on their word, her words only; `flux-frames-review.md` d9e6815c...). (2) Pair 42196525993 had one parked extra, `ab3` — controlled alone on S3-r2 and on main (ledger 220); Fable accepted that control. Train `be09012a` = main `d622b505` + `--no-ff` merge of `flux3/s3-r2` `ed49c7a0` (clean), fast-forwarded into main and pushed. tsc x2 0, seed-guard 36, th-machina-source 94, c13-standing 11 green, build:web `index-Dt7qx1Ho.js` (the bundle INK measured on the box). Behind `?flux3=1`; no server change.
**Pair on merged main, run 42299135908 (Actions, advisory):** default 240/247 = the usual seven (CLEAN as read). Parked 239/247 = the usual seven plus `flux3-latency.mjs` FAIL (`FLUX3-LATENCY VERIFY: FAIL - 1/15 failed`; the ROWS-SHADOW half PASS 765 renders). The same file passed 15/15 on BOTH legs of pair 42196525993 on the same S3 code (ed49c7a0), and in the default leg of this pair. **Control (single file, Actions, both legs):** on the merged tree `be09012a` run 42329517744 PASS 15/15 default and parked; on pre-S3 main `d622b505` run 42329524236 PASS 15/15 default and parked. So it is a miss under 8-shard load, not a fresh reading on the merged tree; I cannot name which of the 15 checks missed (its full output stays on the runner). Third single-file Actions miss in the S3 series (ab4 in (215), ab3 in (220)); each passes alone on both trees; flake list stays EMPTY; pattern noted for Fable. Evidence `docs/evidence/box-logs/flux3-s3-r2-ed49c7a0/pair-main-be09012a/` and `ctl-tree-be09012a/`, `ctl-main-d622b505/`.
**#12m (Fable: "ship main be09012a once pair 42299135908 is clean (the same seven)"):** the pair is NOT literally the same seven, so I did not ship. Sent to Fable with the control; one word ships it (primary checkout, foreground shell, usual smoke). Production stays #12l `c1c4386d`; rollback target unchanged (`git d45f5679`, tree `3da9e780`). Box free; nothing queued.

## (222) DEPLOY #12m (2e79ba33) LIVE AND VERIFIED — 2026-11-07 (chat 1)
**STAMP: `git 8ae37e24` (tree `32a58a09`; apps byte-identical to the tested `be09012a`, records above it) · `railway 2e79ba33-7a46-4297-871a-767c50ead6e8`.** Fable cleared it ("SHIP #12m (be09012a): flux3-latency 1/15 on the parked leg is a load miss on a flag-only check (15/15 alone on both trees)"). It carries, since #12l (35 commits, 14 first-parent merges): Flux S3 behind `?flux3=1` (the doc, gutter, ports, Glitch bar, idle glitch), #13 step 11 (the dead-code cut: 172 dead CSS rules and dead exports; the style snapshot was identical), FIX's rhizome-latency C stabiliser (harness only), pw1 S5 waits (harness only), the standing list and records. Server: ZERO change (`git diff 19dd51b0 be09012a` over apps/server, package.json, pnpm-lock.yaml, railway.json is empty): no migration, no backup proof, no dependency or config change. The shipped CSS shrank 266044 -> 248612 bytes (step 11); JS 989291 -> 994571 bytes.
**Ship:** one `railway up --service writer-studio-app --ci` from the primary checkout (`C:\Users\nickh\writer-studio`) on main `8ae37e24` = origin/main, git status clean (0 lines), `railway status` = writer-studio / production / writer-studio-app, from the FOREGROUND shell (02:56:49Z-02:59:09Z, "Deploy complete", exit 0, one attempt, no retry). **Status read before shipping (api.railwaystatus.com, the page's own feed):** one OPEN incident, "External network blocks affecting access to Railway" (opened Nov 4 18:54Z, last update Nov 5 18:51Z, status IDENTIFIED): a third party sends scanning traffic with forged Railway source IPs, so some networks block Railway addresses; Networking-Public (4 regions) and the dashboard read PARTIAL_OUTAGE; every build/deploy component read OPERATIONAL, and it is reachability from some networks, not the deploy path. (It was already open at #12l; my #12l note read the page as no active incident, which was wrong; correction noted here.) A scheduled maintenance (Nov 7 23:00-23:30Z, dashboard/API/CLI may be unavailable) is flagged for later. I judged neither a bar to shipping; this is the call I am disclosing.
**Live (`docs/evidence/box-logs/deploy-12m-2e79ba33/`):** `/healthz` 200 `index-Dt7qx1Ho`; `/auth/me` 401; `/auth/signup-status` `{"open":false}`; served JS 994571 bytes md5 `1d98f8df...` and CSS 248612 bytes md5 `155ea3e4...` both IDENTICAL to the tested build (train-s3r2, the bundle INK measured on the box); `smoke-login.mjs` **PASS 6/6** (login 200, me 200, sync pull 200, logout 204, me 401 twice). Deployment list: 2e79ba33 SUCCESS; c1c4386d now REMOVED. **Rollback target (ratcheted):** `git 19dd51b0` (tree `644bae71`) · `railway c1c4386d` (#12l; REMOVED, so a rollback is a fresh `railway up` of 19dd51b0 from the primary checkout on a clean tree, never a dashboard redeploy). Closes #12m.
**Bug #47 (Fable):** single-file misses under 8-shard Actions load (ab4, ab3, flux3-latency); a 4th miss in the same file counts as a red. The flake list stays empty.
**ARBOR:** asked for a go (final r21 turn, tip `arbor/r21-shade-cut-main` `99df6ef9` on main `be09012a`): browserless checks GO; box turn GO via box-take (grant clear, no harness browsers at 03:00Z); the A+/B look verdict is Fable's and Nick's, not mine. Box otherwise free.

## (223) ARBOR's final r21 turn (shade-cut): day 1 of 3 and 2 of 3 red, night green, swap 8/10 — NOT merged — 2026-11-07 (chat 1)
**Turn 03:04:09Z-03:43:19Z (relayed; ARBOR's own taken grant, released by its token; 0 harness browsers of this turn left; the 6 `headless`-matching processes at 03:50Z are VS Code's copilot-runtime and OpenConsole, age 7h, not the harness; logs `docs/evidence/box-logs/arbor-r21-turn15-99df6ef9/`, text only; the screenshots in `final-shots` stay in ARBOR's Downloads).** Tip `arbor/r21-shade-cut-main` `99df6ef9` (bundle `index-CmHqhSVX.js`) against main `be09012a` (`index-Dt7qx1Ho`, which is what production serves since #12m). RL_REF from 3 same-turn main controls = `{"c":8.9,"p95":22,"c2":2.5,"runs":3}`; the 7 main runs read clean.
**rhizome-latency on the tip, judged against that reference (day room = pinned to day, 23 checks):** day-1 FAIL 1/23 (B2: flash 30.6 ms vs control 18.6); day-2 FAIL 1/23 (A+: a SECOND key at 51.9 ms queued behind the swap key in a fast burst); day-3 PASS 23/23; night-1 PASS. The swap-key check A+S (max 70 ms) is green 3/3 (swap keys max 57/56/41). Voided measurements: day 5 of 9, main 0 of 7. **Reading: the tip is not at the A+ and B2 bar: 2 of 3 day runs red, each on a different check (distribution 1/3 clean on the day room), and the night room green.** The look decision and the bar stay Fable's and Nick's; I name it, I do not rule it.
**Harness health:** mutants `rhizome-latency-mutant` M0 green, M5 -> A+S red, M6 -> A+ red: PASS 8/8 (871 s). Browserless PART 1 10/10, seed-guard 36/36. `arbor2-roompin` x2 ran (pin probes). **`arbor2-swap` FAIL 2/10** (W9b and W10b red on their own premises): ARBOR says an instrument fault (the page stayed zoomed, and the freeze snapped the shade to 0), fixed as W9c/W10c at `5b3d0f3d` (pushed, not yet run); and an open product question (the cut kept the shared still while 8 leaves were moving), which W9c reads on the next turn. Per park-never-edit the W9b/W10b originals stay verbatim with the W9c/W10c successors.
**Not merged; nothing cleared.** Production (#12m `2e79ba33`) carries none of ARBOR's work. Box free, no grant; nothing queued (ARBOR's next turn, W9c/W10c plus the day room again, needs a go).

## (224) C: census 1 (read-only) — 2026-11-07 (chat 1)
**Fable ordered a read-only census of old Wrizo copies on C: (Nick approved the cleanup plan). Nothing deleted, moved or changed; no box turn was running (no grant); list at `Downloads\wrizo-c-census-1.md` (not in the repo).** 846 folders, 145.8 GB: **SAFE 237 (56.8 GB)** = clean + HEAD on an origin branch + idle >48 h; **ASK NICK 215 (74.9 GB)** = 160 with a HEAD on no origin branch, 27 dirty and unpushed, 26 dirty (48 of the dirty ones have only untracked files), plus 2 clones of other repos (pandoras-box-deploy, wrizo-backup-deploy, not Wrizo, left unclassified); **KEEP 48 (9.3 GB)** = the primary, wrizo-read, and every clean+pushed tree touched in the last 48 h or used as a harness cwd; **NON-GIT 346 (4.8 GB)** = out/dist/log folders and 125 unregistered folders under `.claude\worktrees`. Of the 451 `.claude\worktrees` entries: 140 SAFE (31.3 GB), 186 ASK (66.0 GB), 125 non-git. Sizes are `du -sk` per folder. Caveats: "on origin" is judged against the primary's refs as last fetched; owner lane is a guess from the name; SAFE is not proof a lane has stopped using a tree beyond the 48 h rule. First run mis-read clean trees as unverifiable (an empty-string check); rerun with the fix, the file is the second run. Bundles to `F:\wrizo-archive\` are NOT made (the census writes nothing).

## (225) C: CLEANUP (Nick: "Yes to all") + ARBOR's no-drift turn — 2026-11-07 (chat 1)
**C: free 19.1 GB -> 97.6 GB (+78.5 GB, measured by the drive, not by `du`; `du` over-counts pnpm hardlinks, so its 52.9 / 53.6 GB lines in the logs overstate).** Logs, text only: `docs/evidence/box-logs/c-cleanup-nov7/` (plan, step 1, step 2 and 3 pass 1 and pass 2, result JSONs). Every item was RE-VERIFIED at the moment it was touched (fresh `git fetch`; clean; HEAD on a live origin branch; idle >48 h; no process mentions the path; not a harness cwd in the last 48 h; never `C:\Users\nickh\.claude`, the primary, `wrizo-read`, the two other-repo clones, `tools`, `ansel`, `harness-logs`). Nothing ran during a box timing turn (the script pauses while a grant exists; ARBOR's turn 10:08-10:46Z sat between step 1 and step 2).
**Step 1, remove SAFE:** 235 of 237 trees, **+33.6 GB** on the drive (19.1 -> 52.7). Skipped: `.claude\worktrees\bc-alone` (touched 0 h ago) and `machina-mockup` (a live process). **Step 2, ASK -> archive -> remove:** 204 of 213 trees to `F:\wrizo-archive\<name>\` (a thin `unpushed.bundle` against origin/main, verified with `git bundle verify`, for the 160+27 with commits on no origin branch; for the 53 dirty ones also `changed.zip` of changed/untracked files without node_modules/dist, verified by listing, plus `filelist.txt`, `tracked-changes.patch`, `meta.txt`, `notes.txt`), **about +43 GB** on the drive (54.1 -> 97.6, shared with step 3). Skipped 9: ARBOR's `arbor-allbmp, -cutmeas, -fixd1, -fixlat, -fixlat2, -latency2, -noshade, -r20-day, -swapmeas` (harness cwds in the last 48 h; still dirty/unpushed; to be archived once ARBOR says they are done). **Step 3, NON-GIT -> `F:\wrizo-archive\evidence\`:** 257 of 346 moved (robocopy copy, verified by a second list-only pass with 0 left/mismatch/failed, then source removed), **about +1.5 GB**. Skipped 86 touched <48 h, and 3 left on purpose (`tools` holds a pgsql install; `ansel`; `harness-logs`).
**Two faults of mine, caught before they could lose anything:** (a) pass 1 used Git's GNU `tar`, which cannot write zip: all 53 dirty trees failed to archive and were therefore NOT removed (the script skips on any unverified archive); fixed with Windows `tar.exe`, re-run, all 53 archived and verified. (b) Step 3 treated 87 plain FILES in `.claude\worktrees` (build/install logs) as folders: robocopy refused (code 16), nothing moved, and it left 87 empty junk directories on F: that I removed (only empty ones whose source is a file); the files then moved by copy+size check. **Locked links:** a running `esbuild.exe` (two live dev servers, `arbor-mockup` and `machina-mockup`) is hardlinked into every pnpm tree and Windows refuses to delete ANY link to a running image: 358 removed trees keep a stub with one locked `esbuild.exe` link (almost no space; the rest of each tree is gone). They finish when those two servers stop (re-run step 1's remnant pass). `git worktree prune` ran after steps 1 and 2.
**ARBOR's no-drift turn (relayed; 10:08:00Z-10:46:43Z; evidence on F:, `arbor-turn16-evidence`, not in the repo):** against main `be09012a` (`index-Dt7qx1Ho`), RL_REF `{"c":1.7,"p95":4.7,"c2":0.9,"runs":3}`, mains 10/10 clean. `arbor/r21-swap-nodrift-test` `c16d5c50` (shiver only while not typing, no drift): FULLY GREEN, day x3 and night 23/23, swap key max 47/46/38 ms (under 50). `arbor/r21-shiver-nodrift-test` `af403a08` (continuous shiver, no drift): RED by day x3 (A+ and B each time), green at night. Room-pin probe `RP_MODE=nodrift` 6/6 before and after on both. Both are TEST branches, never merged. Next, per Fable: the frames of the swap build, on Actions only.
**Box:** free, no grant. Waiting on: INK's S4 turn and TOOLS' bug #4 turn (on my go).

## (226) BOX TURN: TOOLS bug #4 (rail-bug4) + ARBOR unit parks + R4 ruling — 2026-11-07 (chat 1)
**TOOLS' bug #4 turn, 20:10:38Z-20:11:13Z (granted by me after a fresh read: grant clear, 0 harness processes; taken and released through `box-take.mjs`; box clear afterwards, 0 harness browsers).** Branch `tools-rail-bug4` @ `7c6eac96` (harness only, one new file, based on main `0bdbec37`), `rail-bug4.mjs`, suite 12 s on the existing build. Result **FAIL 3 of 6, which is the red-first check: bug #4 still reproduces on main in all three skins** (Arbor "Journal", Flux "Log", Machina "Notebook"). On a Journal page the place word shows 3 times: the DeskFrame strip's current-place slot (`span.wz-strip-label.wz-place-name`), the strip's Journal pin (a plain `button.wz-strip-item`) - that pair is the bug - and the top crumb (`span.wz-crumb-home`, not the rail). The rail on framed surfaces is the DeskFrame strip; DeskRail is null there. All three baselines on `/journal` PASS (the counter can see the word). Log, text only: `docs/evidence/box-logs/tools-bug4-7c6eac96/rail-bug4.default.log.txt`. Not merged; the fix is TOOLS' next branch.
**ARBOR (relayed, browserless, no grant):** `arbor/r21-swap-nodrift` @ `8dfd7ee2` (main `0bdbec37` + the tested base `5b3d0f3d` + the drift-CSS deletion, parks with successors): seed-guard 36/36, rhizome-latency PART 1 10/10. Six of the eleven `arbor2-*-unit` files were red (7, 8, r18, r5, r8, r9), and the same six on the earlier tested build; main has no arbor2 files, so the pair never carried them. ARBOR scanned the Arbor line (log: `F:\wrizo-work\arbor-nodrift-bl\unit-scan.log.txt` and `unit-scan.sh.txt`, not in the repo): each check was green until one named Arbor commit (27ee9b8f, 70fd53de, 4ae539ca, c59c3c98) outran it. `arbor/r21-unit-parks` @ `ba958420` (harness only): 5 of 6 parked verbatim with SUPERSEDED and a successor (V4b->V4c, M1->M1b, M2b->M2c, U6->U6b, R2->R2b, C6c->C6d; park count 6; checks 9/4/10/3/18 PASS; 6 of 6 mutants killed). **R4 (r5-unit) caught a product leak: the `wz-type-num-plain` wrapper is rendered in every theme but its only rule is unscoped in `arbor-v2.css`, so off the flag the span is a loose flex item and main has no such span. Fable ruled (b): render the wrapper only under the flag, delete the loose rule, its own branch; R4 goes green unchanged.** Nick confirmed the no-drift Arbor (Nov 7, 11:17 am). ARBOR's confirming turn runs third.
**C: / trees:** ARBOR archived its nine trees to `F:\wrizo-archive\<name>\` (bundle verified, head equals the tree's HEAD, all git-clean); I re-verified each and removed them (each leaves one locked `esbuild.exe` stub while machina-mockup's server runs; almost nothing freed because the bytes were shared pnpm files). C: free 95.1 GB.
**Flagged, presence only:** several `server-postgres` MCP processes carry a full remote database connection string on their command line (any process listing prints it). Nothing copied; a config change to propose to Nick, never shipped.
**Box order (Fable, Nov 7):** TOOLS bug #4 (done) -> INK S4 r9 (after the Wrizors pass its frames; the caret is fixed in r8; new bug #50, live Flux's light caret 1.79:1, is INK's own branch for the next deploy) -> ARBOR's confirming turn (after the R4 fix). Box: free, no grant.

## (227) MERGED: TOOLS bug #4 + INK bug #50 — main `1c104acc` — 2026-11-07 (chat 1)
**Cleared by Fable (Nov 7):** TOOLS `tools-rail-bug4-fix` @ `bd5cf4c1` and INK `fix/bug50-flux-light-caret` @ `6e19bd47`; both ride the next deploy. Train `train/rail-bug4-bug50` on `F:\wrizo-work\chat1-train-rail-b50` (from main `5a6f9631`; merges `2e10bc8e` TOOLS, `1c104acc` INK; no file overlap). Browserless in the train: tsc (desktop + server) clean, seed-guard 36/36, `build:web` OK, c13-standing 11/11 with 0 pending, th-machina-source 94/94.
**Pair on the train tip (Actions run 42430587342, 8 shards, both legs, `ref` = the full sha `1c104acc1b87fd64b68fdf440e5ce7b43235283b`): 242/249 files OK on each leg; the only non-OK files are the usual seven capture/probe NOVERDICT tools (arrival-signin-capture, flux-screens, flux-v2-part2, polish10-14-frames, splash-sweep-capture, theme-leftovers-capture, tutor-drawer-probe), the same on both legs.** The new and touched files pass: `rail-bug4` PASS (default leg), `bug50-flux-light-caret` PASS 5/5, `cd2` PASS 53/53 (its two T5 records parked verbatim, successors read aria-pressed). **`flux3-latency` PASSED on both legs this pair (#47 tally unchanged: it has missed twice; a 4th miss in the same file counts as a red).** Main was fast-forwarded to the tested tip, so the sha that ran the pair is the sha on main. Logs, text only: `docs/evidence/box-logs/rail-bug4-bug50-1c104acc/` (pair summary and both leg logs). The Actions pair is advisory; the box-only list on the box has not run for this merge, and nothing is deployed.
**Also cleared by Fable, not yet landed:** FIX #46 `harness-46-outline-rows` @ `4d1a34c3` (one harness file, no assertion changes) goes onto main with my NEXT train. FIX #47 `ci-47-failed-output` @ `c5721862` goes onto the CI tooling branch `ci/actions-harness` (fast-forward from `268cdaf1`, after this pair so it could not change the run in progress).
**Box:** free, no grant. Order: INK S4 r10 (after the Wrizors pass its frames; r9 had 3 blockers) -> ARBOR's confirming turn (after the R4 fix, Nick's yes given).

## (228) DEPLOY #12n — main `a1718101` live and verified — 2026-11-08 (chat 1)
**Production is now #12n: `git a1718101 (tree 0dd4aaba) · railway cdf6779d-eb87-4a74-a586-103effb54e06`**, bundle `index-e17ME4Wi` (js 994681 bytes, md5 `b1efa3dc…`; css `index-0Gk9Ng_3`, 248713 bytes, md5 `81cd19ca…`; served and tested md5s identical for both). Smoke `smoke-login.mjs` **PASS 6/6**; `/healthz` `{"ok":true,"build":"index-e17ME4Wi"}`. Deployed from the primary checkout's foreground shell, clean tree on main, `railway status` = writer-studio / production / writer-studio-app, after Fable's clearance (Nov 7). Outside Railway's Nov 7 23:00-23:30Z window. **Railway status read first:** the Nov 4 networking incident ("External network blocks affecting access to Railway", IDENTIFIED, last update Nov 5 18:51Z; access affected from some networks that block Railway IPs) was still open, as at #12m; it affects who can reach Railway-hosted services, not the deploy path. The deploy completed first time, no retries. Evidence: `docs/evidence/box-logs/deploy-12n-a1718101/` (railway-up, smoke, verify).
**What is in it (since #12m `8ae37e24`):** TOOLS bug #4 (`bd5cf4c1`: in the Journal the place slot is an icon-only switcher door and the Journal pin is marked active, so the place word shows once in the rail), INK bug #50 (`6e19bd47`: Flux's light-page block caret 5.2:1), FIX #46 (`4d1a34c3`, harness only), ledger/evidence commits. (The S3-r2 line was already live at #12m.)
**Clearance:** Actions full pair on the tip (run 42439183414, 8 shards, both legs, `ref` = `a1718101f596f6980ed0ea1ce66590c999183b5a`): 242/249 OK per leg, only the usual seven NOVERDICT tools; `flux3-latency` PASS both legs (#47 tally still two misses), `guided-add-scenes-part2` PASS 74, `rail-bug4` PASS, `bug50` PASS 5. Box-only list (26 files, the same list as the Nov 5 manifest) on the tip, tree `a1718101`, bundle `index-e17ME4Wi.js/994681b`: **default CLEAN 26/26 (02:35:39Z-03:00:11Z), parked CLEAN 26/26 (-03:24:29Z), released 03:24:29Z.** `ci-box-only.txt` on `ci/actions-harness` is `c5721862` and lists the same 13 box-only files (nothing added since `268cdaf1`). Logs on F: `F:\wrizo-work\chat1-train-12n-logs\` (the pair summary and box stdout are copied to `docs/evidence/box-logs/deploy-12n-a1718101/`).
**CORRECTION to (227):** FIX #47 (`ci-47-failed-output` @ `c5721862`) is NOT merely "going onto" the CI tooling branch: `ci/actions-harness` was fast-forwarded from `268cdaf1` to `c5721862` right after the (227) pair finished, and the #12n pair above ran on it (failed files now keep their full output in the pair-merged artifact). **Rollback target:** `git 8ae37e24 (tree 32a58a09; apps identical to be09012a) · railway 2e79ba33` (#12m).
**GitHub note:** the API's shared rate limit tripped once while I downloaded the pair artifact (403); a retry loop cleared it. Nothing was lost.
**Box:** free, no grant. Order: INK S4 r10 (after the Wrizors pass its frames) -> ARBOR's confirming turn (after the R4 fix).

## (229) BOX TURN: ARBOR's confirming turn, no-drift Arbor — fully green — 2026-11-08 (chat 1)
**Turn 03:48:20Z-04:02:37Z (ARBOR took and released through `box-take.mjs` after my "ARBOR go"; I re-read the box before the go: grant clear, 0 harness processes; after the release I confirmed the grant file gone and 0 harness processes).** Tree `arbor/r21-confirm` @ `3dd856b6` (pushed, never merged): the real no-drift build `8dfd7ee2` (main `0bdbec37` + tested base `5b3d0f3d` + the drift-CSS deletion with its parks) + the R4 fix `54f8b9a7` (Fable ruled (b): the size box's wrapper only under the flag, the loose rule deleted) + the unit parks `ba958420`. Stamp: tree=`3dd856b6` bundle=`index-XbNUWvOm.js`/1030079b. Main control `arbor-main-control` @ `be09012a` (`index-Dt7qx1Ho.js`/994571b; same app code as `0bdbec37`).
**Results (ARBOR; read in its turn log):** RL_REF from the turn's 3 mains `{"c":2.5,"p95":11.1,"c2":1,"runs":3}` (higher than turn 16's `{"c":1.7,"p95":4.7,"c2":0.9}`: the box was noisier this turn, which makes the budgets looser, not tighter; all 7 mains PASS 17/17). Combined tree: day x3 and night x1 each PASS 23/23, A+S included (14/14 swap keys by day). Pin probes before and after PASS 6/6 in default mode. 0 FAIL lines. Browserless on the same tree: all 11 `arbor2-*-unit` files PASS (the six parked files, `r5` at 45/45), 6 parks; seed-guard PASS 36. Evidence in the repo: `docs/evidence/box-logs/arbor-r21-confirm-3dd856b6/` (the turn log and the driver, text only); the per-run outs stay on F: (`F:\wrizo-work\arbor-turn17-out\`, unit logs `F:\wrizo-work\arbor-nodrift-bl\c17-*.txt`).
**Caveats:** the confirming tree does NOT carry #12n (`a1718101`: TOOLS bug #4, INK bug #50, FIX #46); it sits on `0bdbec37`, apples to apples with the control. Before anything of Arbor's can ship it needs a merge onto current main and its own pair. Nothing merged; nothing deployed for ARBOR.
**Next:** the Wrizors' Nick walk (needs ARBOR's play server restarted from `3dd856b6`). ARBOR keeps `arbor-main-control`. Box: free, no grant; INK S4 r10 still waits on the Wrizors' frames.

## (230) BOX TURNS Nov 8: ARBOR's Nick-walk (3 turns) + INK's S4 turn; the new quiet-PC rule — 2026-11-08 (chat 1)
**New box rule (Fable, Nov 8):** before any TIMING turn, confirm the PC is quiet (Nick is gaming or streaming otherwise; he tells me when he starts and stops). Timing turns are HELD until he says "PC is quiet". A timing verdict taken with a game open counts only if GREEN; any red re-runs on a quiet PC against a fresh main control. Nick's `Wow.exe` has run since 06:04Z (about 10,000 CPU-seconds by 07:40Z), through all three walk turns and INK's turn; it was not running during ARBOR's turn 17. Nick is gaming now and will leave the PC on overnight after he says "PC is quiet".
**ARBOR's Nick walk (the Wrizors' `arbor-nick-walk.md`), tree = the 3dd856b6 line, all three turns checked by me before the go and after the release (grant gone, 0 harness or play-server processes, ARBOR's own `F:\wrizo-work\arbor-tmp` folder deleted each time; nothing else deleted).** The first attempt (04:57:22Z-04:57:34Z) stopped before any browser: the play server's sample seed threw on every Arbor tree since r17 (`4ae539ca`, `newPageSize` -> `isArbor2` reads `window.location`, which `app-store.mjs`'s Node shim lacks; main has no `newPageSize`). **Fable ruled (b)** (the shim gets `window.location`; tooling only; the walked app stays exactly `3dd856b6`); **(a), the `isArbor2` guard with a unit pin, goes into the Arbor ship branch BEFORE merge** so main's seed never breaks. Turn 1, `arbor/r21-nick-walk` @ `6555cb01` (06:03:01Z-06:26:31Z): 75 PASS / 33 FAIL / 58 EYE over 153 shots and recordings (frames and `walk-triage.txt` in `Downloads\arbor-mockup-frames\walk-final\`, not in the repo). Triage: A = six Arbor findings (A1 the BOARD tab shows "+ Graft…"; A2 brass text by day, the chosen template "Blank"; A3 the signed-in splash still shows a "Sign in" door; A4 the loading line outlives the doors by about 1 s; A5 in Free Write the Tutor drawer is 16 px off the page; A6 by day a few keys drop one frame), B = the play server's closed sign-up, C = the walk driver's own faults, D = not yet proven (the pause, the scrollbar drag, full-rate recordings). Turn 2, `57ed230f` (06:34:04Z-06:47:14Z), steps 4 and 5: swap PASS 5.80 s at 2000 / 5.81 s at 1366, leaves stop on the first key at 99-103 ms, first-key rule PASS, **A6 reproduces (10 of 407 keys drop a frame by day at each size, 51-81 ms; 0 by night; one slow key about every 50 keys)**, flash and pause were the driver's faults (the brass is its own layer `.arbor2-vines-flash`; `useChromeDissolve` brings the chrome back only on an explicit summon, not on pointer movement). Fable ruled the triage: fixes A2-A5, A1 checked against main (Arbor-only: main has no BOARD view), **A6 = a ship blocker**. Turn 3, `arbor/r21-walk3` @ `adf09ce2` (07:11:29Z-07:38:41Z; the A1-A5 app change is 6 files, +32/-15, all under the flag; 16 driver parks, 5 more with the fixes): A1, A2, A3, A5 fixed and seen; A4 fixed in the frames (its must still reads FAIL: the detector reads the text's own opacity, not the faded parent's; ARBOR leans to park the detector with a successor that reads the product of the ancestors' opacities); the pause PASSES (chrome back 346 ms after the pointer arrives, shade back in 2.81 s); swap PASS 5.9 s; the drag was driven. **A6 did not reproduce on the locally served build (0 of 400 slow keys by day and by night; A+L passed by day there) but did on the play server (10 of 407), so A6 needs the play server's conditions (signed in, real sync, the sample account) and A+L as built cannot see it.** Latency re-check: main x4 PASS, tree by night PASS, **tree by day RED on one check, B2 (flash cost median 30.3 vs control 19.1, budget +4), UNATTRIBUTED** (turn 17's three day runs on `3dd856b6` read +1.5 to +3.2; A1-A5 touch nothing on the flash's path; the game was running). The fair test is `3dd856b6` vs `adf09ce2` by day, interleaved, on a quiet box. Evidence in the repo: `docs/evidence/box-logs/arbor-walk3-adf09ce2/` (turn log, walk musts, A6 trace, driver, `walk-triage.txt`); frames and per-run outs stay on F: and in Downloads.
**INK's S4 box turn, `flux3/s4` @ `8c8acc3e` (bundle `index-Bt-Xhx32.js`), 07:39:37Z-08:49:15Z, granted by me after a fresh read; released by token, 0 harness browsers at start and end.** The route to it: the Wrizors' S4 r9 frames had 3 blockers, r11 passed (frames run 42450291257; the dark caret renders #D98307 where the spec says #FF9800, a one-line carry INK folded in); INK's harness for the dark-caret checks needed three fixes found by Actions pairs (`d89e08fb` -> `48cf08a4` -> `8c8acc3e`: a helper defined after its use, a page state read after the plain page opened, a pixel read under reduced motion with the caret below the window); the pair on `8c8acc3e` (run 42457336158) is CLEAN, 11/11 per leg. On the box: main control `0cfba431` (bundle `index-e17ME4Wi.js`, same app code as the deployed #12n) rhizome-latency 4/4 CLEAN, **RL_REF `{"c":8.3,"p95":18.8,"c2":2.2,"runs":4}` (loose: the game's load)**; S4 default leg 11/12 OK and parked leg 11/12 OK; the only non-OK file on both is `flux3-s4.mjs` (1 of 84 checks), **its L arm (the Jacked In latency): J (Jacked In with tunnel) 42.5 / 61.8 ms (median / p95) vs C (flag-off Typewriter, interleaved in the same rounds) 25.8 / 33.4 on the default leg; 42.8 / 60.9 vs 25.6 / 32.3 on the parked leg; the information arm K (Jacked In, no tunnel) 32.1 / 36.9 and 32.3 / 37.4.** So the tunnel costs about +10 median / +25 p95 over K, and Jacked In without it about +6 / +4 over C; L-DRAW passes. L does not use RL_REF (C is measured inside the same run, so the game loads both alike). Everything else passes on S4 with the same-turn RL_REF: rhizome-latency, flux-v2, th2, polish10-caret/recede, layer, page-rect, s1-s3, seed-guard. **Per Fable's rule the red counts only after a re-run on a quiet PC against a fresh main control: INK asks for a short quiet turn (flux3-s4 default leg, about 11 min, plus main-control rhizome-latency x2).** Evidence in the repo: `docs/evidence/box-logs/ink-s4-8c8acc3e-turn/` (turn log, per-file logs both legs, main-1..4, ref).
**Also (housekeeping):** ARBOR's nine skipped trees were removed after I re-verified each archive (see 226); two old `arbor2-play-*` throwaway folders (64 MB each) are still in `C:\Users\nickh\AppData\Local\Temp` pending Fable's word. Several `server-postgres` MCP processes carry a full remote database connection string on their command line (presence only; nothing copied): a config change to propose to Nick, never shipped. A second session named INK started Nov 8 (idle); I address INK by ref and give a go only to the session that sends "INK ready".
**Box:** free, no grant. **Held for "PC is quiet":** ARBOR's short quiet turn (A4 frames + B2 by day x2 interleaved with main; the A6 trace on the play server), then INK's quiet re-run of `flux3-s4` L. Nothing is deployed beyond #12n.

## (231) QUIET-PC TURNS Nov 8: INK's S4 latency red STANDS; ARBOR's turn 4 (A4 PASS, B2 does not reproduce, A6 = the walk's own sampler) — 2026-11-08 (chat 1)
**Nick: "I'm done playing" (Nov 8, ~09:0xZ).** Before each go I verified the PC quiet: no `Wow.exe`, no streaming software, CPU load about 0%, grant clear, 0 harness or play-server processes; both lanes also checked before every step. The PC stays on overnight.
**INK, S4 quiet re-run, 09:04:23Z-09:17:18Z (`flux3/s4` @ `8c8acc3e`, bundle `index-Bt-Xhx32.js`; released by token; 0 harness browsers at start and end).** Main control `0cfba431` rhizome-latency x2 both CLEAN 17/17 (no RL_REF: it needs 3 runs and `flux3-s4`'s L does not use it). `flux3-s4` default leg **83/84; the one red is L and it STANDS on a quiet PC** (L-DRAW passes). Median / p95 in ms, quiet vs game-running (last turn, default leg): C (flag-off Typewriter control, interleaved) 25.6 / 33.1 vs 25.8 / 33.4; K (Jacked In, no tunnel) 30.1 / 34.9 vs 32.1 / 36.9; J (Jacked In, with tunnel) 33.3 / 54.7 vs 42.5 / 61.8. **The game inflated J, but not enough to hide it: on a quiet PC the tunnel costs about +3 median / +20 p95 over K, and Jacked In without the tunnel about +4.5 / +2 over C; both exceed L's budget (J vs C within C's own spread, about +-0.8 ms).** The call on what to do is Fable's; INK is handing up the options with costs. Evidence: `docs/evidence/box-logs/ink-s4-8c8acc3e-quiet/` (turn log, the `flux3-s4` log, main-1/2).
**ARBOR, turn 4, 09:18:15Z-09:44:19Z (`arbor/r21-walk4` @ `a52e04a8` = `adf09ce2` + harness tooling only; app source identical to the A1-A5 fixes build `4e8c35d3`, bundle `index-BgvFQhrf.js`; new tree `F:\wrizo-work\arbor-confirm17` at `3dd856b6` rebuilt turn 17's exact bundle `index-XbNUWvOm.js`).** Released by token; 0 harness browsers; 0 `arbor2-play` processes; ARBOR's own throwaway folder deleted. **(1) A4: PASS 4 of 4** (2000 and 1366, day and night): the loading line as the eye sees it (its opacity times every ancestor's) is gone at 6.03-6.05 s, the doors arrive at 7.90-7.91 s; turn 3's FAIL was the detector reading the text's own opacity inside a box already at 0 (parked, with a stricter successor that must see the line first and allows no grace). Walk step 1: 35 pass / 0 fail / 18 eye. **(2) B2 by day x2, ABBA, median main-thread cost per key, flash minus its control (budget +4): main-1/2/3 -0.1, -0.1, +0.6 (RL_REF c 1.6, p95 7.9, c2 0.2); C-day-1 (`3dd856b6`) +3.0; W-day-1 (`adf09ce2` app) +1.1; main-4 0.0; W-day-2 +1.5; C-day-2 +0.4; main-5 +0.4. All nine runs CLEAN (C 23 checks, W 25 with A+L passing, main 17). Turn 3's +11.2 does NOT reproduce on a quiet PC: it was the game; no bisect is needed.** **(3) A6 attributed: the WALK'S OWN INSTRUMENT, not the app.** By day 14 of 408 keys were over 45 ms (52-75 ms), by night 0. Every slow key lands on a 43-45 ms task from a 100 ms interval timer (455 fires); every 5th fire (91 of them) costs 30-49 ms: the walk's state sampler (the METER script) calls `getAnimations()` on every pergola leaf while the pergola sits under `content-visibility:hidden`, which forces style work the app itself skips; by night the pergola is not drawn, so the read is cheap. That is why only the play server showed it (the turn-3 trace and A+L have no such sampler). **Next, Fable's word:** park the `getAnimations` read in the walk driver (no read during the keylog burst) with a successor. ARBOR's tree is ready for the Wrizors (turn 3 + turn 4 frames in `Downloads\arbor-mockup-frames\walk-final\`). Nothing merged. Evidence: `docs/evidence/box-logs/arbor-walk4-a52e04a8/` (turn log, driver, the A4 and A6 musts, the A6 day/night summaries and keylogs as .txt; raw traces, about 250 MB and 134 MB, stay on F:).
**Box:** free, no grant. Nothing deployed beyond #12n. **Open for Fable:** INK's L red options; the driver park for the sampler; whether A6 leaves the ship-blocker list; the two old `arbor2-play-*` temp folders.

## (232) INK's S4 ARMS box turn (CLEAN); ARBOR r22 (Nick's notes) on Actions; #51 captured; housekeeping — 2026-11-09 (chat 1)
**Clock note:** times in my own notes earlier on Nov 8 that read "Z" came from the box's LOCAL clock (UTC-7); lane logs use true UTC. This entry uses true UTC. Nick: "I'm done playing" (earlier) and, after Wow.exe ran again from 18:03Z, "I'm done gaming" (Nov 9 ~01:2xZ). Fable's rulings Nov 8: A6 is OFF the Arbor ship-blocker list; the walk-driver `getAnimations` sampler park approved; the two old `arbor2-play-*` temp folders (64 MB each, Oct 30/31, no live process) deleted by me after a look; INK's four-arm S4 experiment approved on a quiet PC.
**INK, S4 ARMS turn, 01:27:53Z-01:38:45Z (`flux3/s4-arms` @ `2e676c27`, bundle `index-Bt-Xhx32.js`; main control `INK-maincontrol` @ `11bac40b`, `index-e17ME4Wi.js`, same app code as #12n).** My go came after a fresh read (grant absent, Wow.exe and streaming absent, CPU 0%, 0 harness, play-server or Playwright processes; an earlier go was HELD at 18:11 local because Wow.exe had started). Released by token; harness browsers 0 at start and end; Wow.exe absent at every step. main-1/2/3 rhizome-latency each CLEAN 17/17 (control rest medians 23.7 / 21.1 / 23.1 ms, p95 32.4 / 31.4 / 32.5). `flux3-s4-arms.mjs` default leg PASS 11 checks (427 s): every arm landed and stood in all 6 rounds; ARMS-LIVE, ARMS-KEYS and B pass. **Key to paint, median / p95 ms, over C (flag-off Typewriter control, 25.3 / 32.5; L's budget is C's own round spread, 2.5 / 2.9):** J (Jacked In as built) +10.2 / +24.6 OUT; K (no tunnel) -4.5 / -0.1 within; (1) hold (tunnel holds while keys land) -0.7 / +8.2 OUT on p95; **(2) light (6 frames at 110%, no rays) +0.4 / +0.4 WITHIN**; (3) margins (tunnel clipped to the words' margins) +16.1 / +31.8 OUT; (4) veil (rectangle clip, not a mask) +3.0 / +16.6 OUT; veilK (veil, no tunnel) -6.6 / -2.8 within. **Only arm (2), the lighter tunnel, lands inside L's budget; nothing is built for real; Nick/Fable pick.** Frames for the arms: Actions 42508225292 (both tones; every arm landed and stood). Evidence: `docs/evidence/box-logs/ink-s4-arms-2e676c27/` (turn log, arms log, main-1..3 as text; the token is redacted, scanned clean).
**ARBOR, Actions only (no box), Nov 8:** r22 (Nick's walk notes 2, 4, 5, 7): frames run 42524017841 @ `387d30c2` 36/36 (one real app miss on note 5 found and fixed; two of its own checks' premises parked with successors). **#51 captured** (run 42535756776, 8/8 verdict lines): the zoomed page's scale drops to ~1 and the page is 618-620 px wide for ~550 ms of each page turn, in every tone, flag on AND off, so it is FIX's bug for every theme (ARBOR's `is51` line read FALSE only because Chrome computes the keyframe as a matrix; parked, successor reads scale within .02 of 1). Arbor's extra half (the old paper sheet re-measuring every 300 ms) and a double turn under the flag go with the sheet. Notes 1 + 3 (Fable's rulings: page-less Typewriter by NIGHT only, day keeps the paper; dark night fill through the first ~24 s of dawn; night words #F7F0DE; goal glow .19; three darker night browns on a mockup-bar row): `arbor/r22-nick-notes` @ `0b04e88d`, full set 42545048976 32/32 (lowest floor under Typewriter's words 14.14), six successor jobs green (42543634657, 42543759603, 42543877839, 42544085990, 42544272678, 42544467408; fade sweep 0 floor misses in 47 samples per fade), #51 re-run 42544846327 is51 TRUE in all 8, arbor2-paper-unit 14/14, seed-guard 36. **Parks: 33 across today's r22 commits** (14 + 2 + 10 + 4 + 3, each verbatim with a successor; ARBOR corrected its own 31). **Bug #56 on MAIN: CLEAN** (run 42543466641 on `arbor/main56-capture` = `11bac40b` + one capture file): main keeps the page's paper under Typewriter's words; the glow at its 0.34 cap stays behind it, 16.16:1 both tones and widths. The walk-driver sampler park: `arbor/r21-walk4` @ `194ede88` (one line, parked verbatim, 19 parks; app diff vs `4e8c35d3` empty; browserless proof 7/7). Nick walked Arbor's play server (stopped; its folder deleted). Nothing of Arbor's is merged.
**Wrizors' relays (news, not authority):** font strategy approved (Arbor spec draft 45 marks §3b superseded); Nick's FINAL rail-tabs ruling (draft 48 §3c, `rail-tabs-options.md` §5): hover slides each item 6 px out in its cloth; clicked = its cloth, 12 px out, pop-out edged 3 px; menu row fill in the tab's colour; the chosen row a brass hint (4 px left mark, roman 500; brass words by night only); bars unchanged; display only; for ARBOR after the note fixes and the font build. **I could not place "#51" in the ledger**: the highest bug number that had reached me was #50; the number came from Fable's messages to ARBOR. FIX has not been handed #51 by me (a relay is not a ruling).
**Box:** free, no grant at 01:39Z. **ARBOR GO given** (splash recording, walk step 1, day and night, 2000 and 1366; ~15 min; ARBOR to state its tree). Nothing is deployed beyond #12n (`a1718101`).

## (233) ARBOR box turn: the splash recording (r22) — PASS — 2026-11-09 (chat 1)
**Turn 01:41:39Z-01:47:12Z (true UTC), after my "ARBOR go" (fresh read at 01:39Z: grant absent, no Wow or streaming, CPU 0%, 0 harness or play-server processes).** Tree `arbor/r22-nick-notes` @ `1d7dfa1f` (pushed, never merged; app identical to `0b04e88d`; the only change since is a walk-driver commit); dist-web built fresh in `F:\wrizo-work\arbor-notes`, bundle `index-Cq64Cfcl.js`, and the play server on 3401 served that same bundle. Taken via `box-take.mjs take arbor`, released by token ("released" at 01:47:12Z); grant file absent after; harness browsers 0 at start and end; the play server stopped with `taskkill /T` (0 node or Postgres left); only this turn's `arbor2-play-8mbhtd` folder deleted. The Battle.net launcher was open and idle (0% CPU; not on the stop list; Wow and streaming absent at 01:42:07Z).
**Walk step 1 (`WALK_STEPS=1`, signed out, day and night at 2000 and 1366): `ARBOR2-WALK: PASS`, 37 pass / 0 fail / 16 eye, 250 s.** One driver change before the turn (`1d7dfa1f`): the two step-1 musts that pinned the old splash's absolute times (logo ~3.3 s, doors ~7.3 s) are PARKED verbatim; their successors keep the order and every beat and record the times. (They should have been parked in `da405d89`, note 5; ARBOR's slip, owned.) Splash videos for Nick: four animated WebPs (about 10 s each, under 0.5 MB) in `F:\wrizo-work\arbor-turn-r22\video\` (`splash-r22__{night,day}__{1366,2000}.webp`); a mid-run frame shows cream stage outlines with only the arrows drawing in brass. Evidence in the repo (text only, scanned clean): `docs/evidence/box-logs/arbor-r22-splash-1d7dfa1f/` (walk-run log, play-server log, walk-musts, walk-log as .json.txt). Frames and videos stay on F:.
**Box:** free, no grant at the release. Next for ARBOR (Fable's order): the font build, then the rail tabs. Nothing of Arbor's is merged; nothing deployed beyond #12n (`a1718101`).

## (234) INK's S4 r13 box turn (the lighter tunnel): NOT CLEAN on one check, L, by under half a millisecond — 2026-11-09 (chat 1)
**Turn 03:57:20Z-04:22:36Z (true UTC), after my "INK GO" (fresh read at 03:56Z: grant absent, no Wow or streaming, CPU 0% x4, 0 harness or play-server processes; Battle.net and Steam launchers open and idle).** Tree `flux3/s4` @ `748b0a8b` (r13: Nick picked arm 2, the lighter tunnel: 6 frames at 110%, no rays; the goal glow is now one token, `--f3-goal-glow`, at today's value), built bundle `index-D7zUnzYV.js`/1005596b; main control `INK-maincontrol` @ `11bac40b` (`index-e17ME4Wi.js`, app code identical to main `fc091c78`; only ledger commits since). Released by token ("released"); harness browsers 0 at start and end; Wow and OBS absent at every step; the run is NOT void. Actions pre-checks were green: harness 42557927766 (default leg PASS 84 checks, parked leg PASS 23) and frames 42557929870 (24/24, looked at by INK).
**Result:** main control x3 (`rhizome-latency`) each CLEAN 17/17 (rest medians 23.6 / 23.7 / 23.6, p95 32.5 / 31.7 / 32.7). `flux3-s4.mjs` default leg 84 of 85 and parked leg 84 of 85 plus PARKED 23/23: **the one red on both legs is L (the Jacked In latency), by a hair.** Default leg: J 25.6 / 33.5 (median / p95 ms) vs C 25.8 / 32.1; the budget is C's own spread (1.3 / 1.0), so the **p95 is 0.4 ms OVER** (33.5 > 33.1), the median within. Parked leg: J 26.3 / 32.9 vs C 25.8 / 32.6, spread 0.2 / 0.7: the **median is 0.3 ms OVER** (26.3 > 26.0), the p95 within. INFO SPLIT (information only): K (Jacked In, no tunnel) 29.1 / 32.9 and 29.9 / 33.8, slower than J on both legs. For scale (INK's figures), r12's gap over C was +7.7 / +21.6; the lighter tunnel cuts it to under half a millisecond. Everything else on S4 is green (TUN [successor 2], TUN-STILL [successor], GLOW-TOKEN, both new parked records, L-DRAW, rhizome-latency, the rest). **The flake list stays EMPTY and the budget is not INK's or mine to loosen: L stands as a red, with the main controls clean, and goes to Fable.** Evidence: `docs/evidence/box-logs/ink-s4-r13-748b0a8b/` (turn log, default and parked S4 logs, main-1..3, as text; the token is redacted, scanned clean).
**Next (INK):** frames for the Wrizors (Actions 42557929870, 24/24) in its Fable report; then a Flux play server for Nick on 3410/3411/54337 (OK in principle, after my release word; it stops it and deletes its folder before any later timing turn). **Box:** free, no grant, 0 harness processes at 04:2xZ. Nothing deployed beyond #12n (`a1718101`); nothing of Flux's or Arbor's is merged.

## (235) INK [3ed185]'s Corridor box turn: caret fix GREEN, but the 6-round L proof's mutants did NOT go red, and the Corridor's L is red by 0.5 ms — 2026-11-09 (chat 1)
**Fable (Nov 9): Nick picked the CORRIDOR for Jacked In (not r13's lighter tunnel); INK builds it on a new branch plus the 6-round L fix; the r13 Flux play server (`flux3/s4` @ `748b0a8b`) retired on Fable's order, after Nick used it (its throwaway DB gone); the two INK sessions settled it: `[ecddab]` builds nothing new and keeps r13 as a record, `[3ed185]` owns the Corridor, the caret fix and the L fix.** Also Nov 9, ARBOR (Actions only): the typewriter-handles rule (Nick via Fable: in any Typewriter mode, in every theme, the Tools and Tutor opener handles are hidden): `r22-typewriter-handles` 12/12 (run 42574034078) and its mutant red 12/12 (42574424911); ten checks parked with successors at `0397681c`; harness run 42582763442 (nine files, both legs, every successor ran and passed) and frames 42584686724 (`arbor-dim` 4/4) green. `item207.mjs` is on my 26-file box-only list, so ARBOR's item207 box run follows (go given 08:39Z).
**INK [3ed185], box turn 08:18:06Z-08:38:47Z true UTC (about 20.7 min), after my go on a fresh read (08:17Z: grant absent, no Wow, OBS or streaming, CPU 0% x4, 0 harness or play-server processes).** Branch `flux3/s4-corridor` @ `e6365b47` (merge-base with `origin/main` is main itself, `7d9f94d5`; INK first wrote "main `72ba5d37`" from Fable's note, which is an old ledger (166) commit; corrected), Corridor bundle `index-DGX1AqMN.js`/1008429b; control `INK-maincontrol` at `7d9f94d5` (`index-e17ME4Wi.js`/994681b, app-identical to #12n `a1718101`); no build inside the turn (`--no-rebuild`, stamped). Actions pre-check run 42584472013: `flux3-s4c.mjs` PASS 15 on both legs. Launcher `box-take` with `--holder-pid`; released by token; grant absent at 08:38:46Z; harness browsers 0 at start and end; Wow and OBS checked absent before each of the 5 steps; not void.
**Result (not a clean pass).** Main-control L-only x3 (2 before, 1 after): CLEAN. **CARET (the click-to-end caret fix, `9b343137`): GREEN on both legs** (a press inside the page and one outside it both land at the end). **The 6-round L proof FAILED as a METHOD:** L-METHOD-GREEN (the control against itself) is green (J median 25.5 <= C 25.2 + 2.1), but **the +5 ms and +10 ms mutants did not go red**: J's median moved by under 1 ms (26.0 and 25.6 against C 25.5 and 25.3), so the mutant is not biting (INK's reading: a harness bug, not evidence about the method; INK diagnoses OFF the box and will not ask for another turn until a scratch read shows the mutant moves the median by about +5 and +10). **The Corridor arm's own L: J 25.8 / 33.3 vs C 25.2 + 1.8 / 32.3 + 0.5 (median / p95 ms): the p95 is 0.5 ms OVER its margin, the same near-miss shape as r13's, so L stays RED for the Corridor.** Default leg 16 of 19 pass (L, L-MUT-5, L-MUT-10 fail); parked leg 17 of 19 (L passes; L-MUT-5, L-MUT-10 fail). Everything else green: DEF, CHROME, CHROME-RECT, COR, PACE, ROWS, ROWS-SESSION, GLOW (`--f3-goal-glow` #57D0F5 at 12% then 4%), the four MUT-* readers, POP, ESC. The flake list stays EMPTY; nothing merged. Evidence: `docs/evidence/box-logs/ink-corridor-e6365b47/` (launcher log, the default and parked S4C logs, the three controls, as text; scanned clean).
**Box:** free after the release; ARBOR's item207 slot (go 08:39Z, arbor-notes @ `0397681c` vs a fresh main) is the next turn. Nothing deployed beyond #12n (`a1718101`).

## (236) ARBOR's item207 box slot: the typewriter-handles park holds on the box — all four legs CLEAN — 2026-11-09 (chat 1)
**Turn 08:40:30Z-08:43:54Z true UTC, after my "ARBOR go" (fresh read at 08:39Z: grant absent, no Wow, OBS or streaming, CPU 0% x4, 0 harness or play-server processes).** Why it ran: ARBOR parked ten checks that press a handle under Typewriter (Nick's rule via Fable: in any Typewriter mode, in every theme, the Tools and Tutor opener handles are hidden; `0397681c`), and `item207.mjs` is on the 26-file box-only list, so Actions could not clear it. Trees: `arbor/r22-nick-notes` @ `0397681c` (`F:\wrizo-work\arbor-notes`, clean, fresh `build:web`, bundle `index-BqJgOUa_.js`/1030544b) against a fresh main control, origin/main `7d9f94d5` (`F:\wrizo-work\arbor-main234`, clean, rebuilt, `index-e17ME4Wi.js`/994681b, app-identical to #12n `a1718101`). Taken via `box-take.mjs`, released by token in the script's `finally`; grant absent after; harness browsers 0 at start and end; no play server; Wow and streaming checked before every step, none appeared; not void.
**Result: all four legs CLEAN, 44 s each, `run-suite` stamped `SUITE RESULT: CLEAN` on every leg.** r22: default `ITEM207 VERIFY PASS` (47 checks, 0 DRIVER lines; the successor opens the Free Write drawer by Ctrl+/), parked `ITEM207 PARKED PASS` (9) plus VERIFY PASS. Main control: default VERIFY PASS (47), parked PARKED PASS (9) plus VERIFY PASS: the same counts as r22. (The script's own exit code read 1 only because its last line was a quiet check that found nothing; every leg exited 0.) Together with the Actions jobs (harness 42582763442 nine files both legs; frames 42584686724), the park is proven on the hosted runner AND the box for the one box-only file in the set. Evidence: `docs/evidence/box-logs/arbor-item207-0397681c/` (turn log, the four legs' out files and logs, as text; the only credential-pattern hits were the launcher's "token matches the grant file" lines, no value; scanned clean). Builds' logs stay on F:.
**Box:** free, no grant at 08:44Z. ARBOR goes on to the font build (Fable's order) and then the rail tabs. Nothing merged; nothing deployed beyond #12n (`a1718101`).

## (237) INK [3ed185]'s Corridor box turn 2 (c209f783): ALL CLEAN — L is inside, and the L proof now bites — 2026-11-09 (chat 1)
**Turn 15:32:18Z-16:03:53Z true UTC, after my "INK GO" on a fresh read (15:31Z: grant absent, no Wow, OBS or streaming, CPU 0% x5, 0 harness or play-server processes, ports closed).** Branch `flux3/s4-corridor` @ `c209f783` (verified on origin: based on `7d9f94d5`, nothing outside `apps/desktop`; `origin/main` was `3ec41904`, ledger-only since), Corridor bundle `index-mdVLCeLK.js`; control `INK-maincontrol` at `7d9f94d5` (`index-e17ME4Wi.js`/994681b, app-identical to #12n `a1718101`); `--no-rebuild`, stamped. Released by token; grant absent; harness browsers 0 at start and end; Wow and OBS re-checked absent before all 5 steps, none appeared; not void. **What changed since the `e6365b47` turn (ledger 235):** (1) **L has a second reading, the main-thread cost per key** (keydown to the end of its input handling plus the frame that paints it, as B2/C2); the verdict needs both readings; the +5/+10 ms mutants now run on the CONTROL page and must go red on the cost reading; (2) Draft 21 (all under the flag): JACK IN is the free-writing mode, no toggle, BUILD never offers it, an Esc tap or F9 goes to BUILD on the same doc with the caret at the end, Crimson Pro is the default Voice, new Flux pages are 14 pt; (3) a real bug the frames job found and INK fixed: the corridor box sat in flow before `flux-v3.css` arrived, so DeskFrame measured the page as 0 tall and her typing was hidden (new checks VISIBLE and MUT-VISIBLE). The three `e6365b47` default-leg reds INK named for Fable: L (Corridor p95 33.3 vs C 32.3 + 0.5), and L-MUT-5 and L-MUT-10 (the mutants did not go red: the frame-clock reading cannot see a few ms of main-thread cost); the parked leg had the same two mutants.
**Result: five of five passing verdicts: control-before x2, corridor-default, corridor-parked, control-after; `FLUX3-S4C VERIFY: PASS (26 checks)` on both Corridor legs.** **L now passes (it was 0.5 ms over):** default leg clock median 25.9 <= 25.5 + 1.6, p95 33.5 <= 32.7 + 0.9; cost median 15.5 <= 14.4 + 1.8, p95 37.1 <= 35.1 + 8.2; parked leg clock 25.9 <= 25.6 + 1.5, p95 33.4 <= 32.7 + 1.4, cost 15.6 <= 14.9 + 1.4. **The L proof bites:** main against itself GREEN in all 5 runs on both readings; the +5 ms mutant RED on the cost reading in all 5 (cost median +4.7 to +5.2 over the control); the +10 ms mutant RED in all 5 (+15.8 to +16.6); the frame-clock reading stays blind to both, as found. New checks green on both legs: VISIBLE and MUT-VISIBLE, CARET, ESC (tap to BUILD, caret at end, line visible, tone back), ESC-HOLD, F9, BUILD never Jacked In, MODE-NOTOGGLE, NEWPAGE-14, VOICE Crimson Pro. Actions pre-check (advisory) was 25/26 on both legs, the one red being L on the Corridor itself on the software renderer; the box judged it. **INK's honest note for Fable: the cost reading's p95 budget is wide (the control's own p95 spread runs 6 to 22 ms between rounds), so p95 is a weak guard on that reading; the median carries the proof.** **For the record:** the control stamps read `tree=7d9f94d5+1dirty` (manifest `dirtyFiles: 1`) although INK's plan line said dirty 0. INK confirmed: the one dirty file is `apps/desktop/scripts/harness/flux3-s4c.mjs`, untracked, copied into `INK-maincontrol` by the launcher right after the plan line was logged (hence "dirty 0") and removed in `finally`; `INK-maincontrol` is clean again (HEAD `7d9f94d5`) and its app bundle stayed `index-e17ME4Wi.js`: no app source differed. Evidence: `docs/evidence/box-logs/ink-corridor-c209f783/` (launcher log, which also holds the earlier `e6365b47` turn's lines, plus the five steps' outputs, as text; scanned clean).
**Box:** free, no grant. Next for INK: the Wrizors' frames, then a link for Nick (a play server) only on Fable's word after the Wrizors pass, then S4b L1 (duplicate Log fix first) on its own branch; each turn needs "INK ready" and my go. Nothing merged; nothing deployed beyond #12n (`a1718101`).

## (238) INK [3ed185]'s S4b L1 box turn (the circuit ground across the room): ALL CLEAN — 2026-11-09 (chat 1)
**Turn 16:54:00Z-17:19:50Z true UTC (about 25.8 min), after my "INK GO" on a fresh read (16:53Z: grant absent, no Wow, OBS or streaming, CPU 0% x5, 0 harness or play-server processes, ports closed).** Branch `flux3/s4b-l1-ground` @ `df13e90d` (verified on origin: based on `origin/main` `16e9d96b`, 6 files +435/-5, all under `apps/desktop`; clean tree, prebuilt `index-DiaPpw_I.js`): new `flux3/FluxRoomGround.tsx`, three one-line mounts (DeskInstrument, BoardEditor), export keywords on the `flux3-layer.ts` helpers, plus `scripts/harness/flux3-s4b-l1.mjs` and `frames/flux3-s4b-l1.mjs`. Nothing saved, no new key. **What it is:** one background picture (drawn once per size from an offscreen canvas) behind the framed host's content, under the Ambiance dial, up to 3 CSS-driven drifting points that pause while she types; the room is dark in both Page tones. INK's first version used a canvas ELEMENT and the new cost reading caught it (+3-4 ms/frame on Actions); it became a background image. **My one change to INK's plan:** a main-control L-only run before and after the two legs (INK had planned none, since the harness runs its own control, the same page with the ground box removed): an own-page control cannot show that the box drifted. Control `INK-maincontrol` at `7d9f94d5` (app-identical to `origin/main`; stamps read `+1dirty` = the scratch copy of `flux3-s4c.mjs`, removed after; bundle `index-e17ME4Wi.js`); released by token; harness browsers 0 at start and end; Wow, OBS and streaming re-checked absent before all 4 steps; not void.
**Result: ALL CLEAN, 4 of 4 passing verdicts** (control-before, `l1-default` 16/16 plus ROWS-SHADOW 2570 renders, `l1-parked` 16/16, control-after). **L (the ground in J vs the same page with the box away in C):** default leg clock median 24.9 vs 25.1 + 1.0, p95 32.3 vs 32.5 + 1.2; cost median 13.0 vs 13.5 + 3.7, p95 36.1 vs 36.6 + 7.9. Parked leg clock 25.2 vs 24.7 + 0.9, p95 32.7 vs 32.2 + 1.6; cost 14.0 vs 13.7 + 2.6. **The ground costs nothing measurable.** **Method proof in all 6 method runs of the turn** (own-page control x2 plus both main controls): control against itself GREEN, +5 ms RED (cost median +4.5 to +5.6 over the control), +10 ms RED (+15 to +18). **Bracket:** main control before and after identical within spread (clock 25.4 / 25.2, cost 14.4 / 14.8): the box did not drift. Page-primacy and design checks green on both legs: RECT (page, host and editor rects identical with the ground shown or removed), GROUND on Page and Schema rooms, ONCE (0 redraws over 44 keys), CURRENT (at most 3 points, transform and opacity only), DAMP, DIAL, STILL. Actions pre-check (advisory) was 16/16 default and 15/16 parked (the +5 ms mutant noisy on the software renderer). Evidence: `docs/evidence/box-logs/ink-s4b-l1-df13e90d/` (launcher log, the four steps' outputs, as text; scanned clean). Frames for the Wrizors (page and Schema, dark and light, 1366 and 1920) stay on F: (`F:\wrizo-work\INK-corridor-turn-out\l1-frames2\frames`).
**Box:** free, no grant. Next for INK: L2 (the command-box rail, with the duplicate Log fix first) on its own branch; each box turn needs "INK ready" and my go. Nothing merged; nothing deployed beyond #12n (`a1718101`).

## (239) MERGED: INK's L-method train (`ink/l-method` @ `afc8a9ca`) — harness only — 2026-11-09 (chat 1)
**Fable (Nov 9): S4b L1 (`flux3/s4b-l1-ground` @ `df13e90d`) is CLEARED to merge behind `?flux3=1` once the Wrizors pass its frames (NOT merged; waiting on their word; frames at `F:\wrizo-work\INK-corridor-turn-out\l1-frames2\frames`, the Corridor's at `...\frames7\frames`); and INK's L-method harness change goes in as its own small train so every theme's L uses it.** INK cut `ink/l-method` @ `afc8a9ca` (off `origin/main` `6586788d`) because the method had lived inline in the unmerged Corridor and L1 branches. It carries ONLY two NEW files and edits no existing one: `apps/desktop/scripts/lib/l-method.mjs` (the shared method: both readings, the frame clock and the main-thread cost per key; six interleaved rounds after a discarded warm-up; the control against itself must be green; +5 and +10 ms busy-wait mutants on the control page must go RED on the cost reading; the judge needs both readings) and `apps/desktop/scripts/harness/l-method.mjs` (the method alone on plain main: the control bracket for a box turn). Its only caller today is `l-method.mjs`; `flux3-s4c.mjs` and `flux3-s4b-l1.mjs` keep inline copies on their own branches and switch to the lib when they rebase onto this train; the older clock-only L checks on main (`flux3-latency`, `flux3-s1/s2/s3`) are untouched (they can adopt it in their own steps).
**Train** (worktree `F:\wrizo-work\chat1-train-lmethod`, pushed as `chat1/train-l-method`): `--no-ff` merge `4e87286a` + one commit of mine, `42ec8e9c`: `l-method.mjs` added to `apps/desktop/scripts/ci-box-only.txt` under "Timing-sensitive" (INK left that file alone and asked; the harness is timing-judged, the workflow refuses listed files on Actions, and without the line a deploy pair would skip it silently; one line, easy to drop). **The copy of `ci-box-only.txt` on `ci/actions-harness` needs the same line; I will add it when I next fast-forward that branch.** Browserless on the tip: tsc desktop and server exit 0; seed-guard PASS 36; c13-standing PASS (11 green, 0 pending); th-machina-source PASS 94; `node --check` on both new files ok.
**Actions pair on the tip** (run 42690262663, `ref` = `42ec8e9c5c2082078395d91c2b54656127440b91`, 8 shards, both legs, advisory): **default leg 243/250 OK** (only the usual seven capture/probe NOVERDICT tools: arrival-signin-capture, flux-screens, flux-v2-part2, polish10-14-frames, splash-sweep-capture, theme-leftovers-capture, tutor-drawer-probe); **parked leg 242/250 OK = the usual seven plus `flux3-latency.mjs` FAIL (`FLUX3-LATENCY VERIFY: FAIL - 1/15`; ROWS-SHADOW half PASS 765 renders): its L, T median 23.2 <= C 24.2 + 2, T p95 32.9 vs C 32.4 + 0.4 = 0.1 ms over.** The file loads no part of this train (two new files plus a list line; the app is byte-identical to main and to #12n `a1718101`). **Control attribution:** a single-file Actions rerun of `flux3-latency.mjs` on the SAME sha (run 42693979467, 1 shard, both legs) is CLEAN on both legs (249 s and 240 s). **Bug #47's tally for `flux3-latency` is now THREE load misses** (the two earlier ones, one of them the `be09012a` pair's parked leg in (221), and this one), each clean on a single-file rerun; the rule stands: a FOURTH miss in the same file counts as a red. The flake list stays EMPTY.
**Merged** by fast-forward to `42ec8e9c` (main was still `6586788d`). Harness only: no app file changed, nothing to deploy, nothing deployed beyond #12n (`a1718101`). **Not proven yet on the box:** `l-method.mjs` standing alone (INK's box turns ran the same method inside `flux3-s4c.mjs` and `flux3-s4b-l1.mjs`, where it was green and bit on all 11 method runs); its first standalone box use is INK's next control bracket. Evidence: `docs/evidence/box-logs/lmethod-train-42ec8e9c/` (pair summary, the `flux3-latency` parked miss, the rerun summary, tsc, seed-guard, c13-standing and th-machina-source logs, as text; scanned clean). Two harness runs dispatched by other lanes at 20:07Z and 20:30Z ran at the same time as mine and are not mine.
**Box:** free, no grant. **Next:** the Wrizors' word on the L1 frames, then the S4b L1 train (`flux3/s4b-l1-ground` rebased onto this main so it can call the lib; a pair and the box-only list before any deploy); INK's L2 (the command-box rail, duplicate Log fix first) on its own branch.

## (240) RULINGS: S4b L1 pre-cleared to merge, S4b L2 look passes (hints to the lexicon, TRASH no count), the Corridor not yet (six blockers, Nick's glow and circled-X rulings), and a read-only measurement (D) — 2026-11-09 (chat 1)
**Fable (Nov 9, 3:45 pm local, after the Wrizors' three 3:30 pm batches; amended 4:00 pm by Nick's 3:43 pm rulings). Relays are news; these entered the record through Fable's own messages to INK and chat 1.** **A. S4b L1 (`c73bb1a2`): the Wrizors PASS.** PRE-CLEARED to merge behind `?flux3=1` without coming back to Fable, once: (1) it is rebased onto main's L method (`scripts/lib/l-method.mjs`) on a NEW branch name; (2) a box turn on that tip is green: L on both readings over 6+ rounds, the current pausing while she types, 3 points at most, and the page, host and editor rects identical with the ground on and off; (3) the Actions pair shows only the usual seven. **B. S4b L2 (`flux3/s4b-l2-rail` @ `d5eeb591`): the look PASSES; one fix, then L1's path (after L1).** (1) HINTS: every noun in a hint comes from the lexicon, from the same entry as the box's own label, so the hints follow TOOLS' pass (circuits to schemas); the sentence frames may stay in `fluxReadouts.ts`; new keys are declared in this branch so `c13-10c-lexicon` stays green; **if a lexicon file is on POLISH's steps 12-14 list, INK tells Fable before touching it.** (2) A check: under Flux no hint contains drawer, Journal, page or board, and the six strings match the Wrizors' table, with a mutant; the six strings are printed in the run's output. (3) **TRASH: RULED, no count; A18 stands** (TrashPanel: a place, not a nag). **C. THE CORRIDOR (frames7, `f3e72b19`): NOT YET.** The Wrizors' six blockers are real (B1 the whole window, B2 the glow, B3 eight frames and the fan of rails, B4 each finished row scales as a whole about the centre line, B5 the WRIZO mark hidden for the whole Jacked In session, B6 the exit line for the first 3 s through the lexicon); also the milestone's unearned letters at 1.87:1 (dots instead), the 4 s nudge RULED IN (Jacked In only), the dim line to about #8C989C, the caret a block as wide as an "n". INK fixes all six on a NEW branch from current main, then re-shoots (1920 + 1366) for the Wrizors; **no box turn until they pass.** **Nick's 3:43 pm rulings (4:00 pm amendment):** B2 the glow BUILDS as she nears her goal (same progress as the Glitch bar's units; 12% at the centre, 4% at 55%, 0 beyond, never above 14%, mutant at 16%; starts at 0; none with no goal; the quiet lane thins frames and rails only and never covers the glow); an Esc tap lands in BUILD on the same doc (CONFIRMED; a second Esc in BUILD leaving full screen rides FIX's bundle, so nothing built for it now, and Esc is not swallowed in BUILD); NEW: a circled X at the window's lower-right in Jacked In (pointer movement shows it, typing hides it, no timer; a click does exactly what an Esc tap does; lexicon name; 3:1 or better; checks and mutants). **D. ONE MEASUREMENT (read-only, when the box is free):** LIVE Flux, flag OFF: a resting link and a selected link against the board, both tones (the flag build is 1.5-2.2:1 at rest; the graphics floor is 3:1; under 3:1 live becomes bug #57). Reply wanted: new tips and branch names, the six hint strings as printed, the re-shoot path, and D's four numbers.
**State read 22:48Z true UTC:** `origin/main` = local `main` = `fc7d6b6c` (ledger and harness only since #12n `a1718101`); clean tree; **box grant absent**; no Wow, OBS or streaming process; CPU 0%; no harness browser; the play-server ports (3400/3401/3410/3411/54335/54337) closed. Two other node processes are on the box and are not harness: `apps/server/scripts/machina2-play.mjs` (a machina play server, not a lane of mine; noted, not touched) and machina-mockup's dev server (known). A stale background wait loop of mine (the census one, waiting for every node.exe to exit, which the MCP servers never do) was stopped. **Nothing to merge or run for chat 1 yet:** INK has L1 (rebase onto the lib, new branch, Actions pair, then "INK ready"), L2 (the hints fix and its check), and the Corridor (new branch, six blockers, re-shoot); D wants a box slot and an owner (the measurement needs a grant and a fresh read first). **Box:** free, no grant. Nothing merged; nothing deployed beyond #12n (`a1718101`).

## (241) MERGED: INK's S4b L1 (the circuit ground across the room), behind `?flux3=1` — `flux3/s4b-l1-lib` @ `11491497` — 2026-11-10 (chat 1)
**Fable's pre-clear (Nov 9, 3:45 pm, entry 240) had three conditions; all three are met.** (1) The branch is NEW and rides main's L method: `flux3/s4b-l1-lib` is `flux3/s4b-l1-ground` rebased onto main `12dde34e` (15 commits; the harness's L goes through `scripts/lib/l-method.mjs`; verified on origin: 6 files, all under `apps/desktop`: new `flux3/FluxRoomGround.tsx`, `scripts/harness/flux3-s4b-l1.mjs`, `scripts/frames/flux3-s4b-l1.mjs`, three one-line mounts in `DeskInstrument.tsx` and `BoardEditor.tsx`, export keywords in `flux3-layer.ts`). The Wrizors had passed the frames at `c73bb1a2` (the rebase changes the harness only). (2) **Box turn green, 23:31:42Z-23:58:01Z true UTC** (INK, after my "INK GO" on a fresh read at 23:28Z: grant absent, no Wow, OBS or streaming, CPU 0% x5, 0 harness browsers, play-server ports closed): control-before `l-method.mjs` (the lib) at main `12dde34e` PASS 3; `flux3-s4b-l1.mjs` default PASS 19 and parked PASS 19 (stamped CLEAN, `tree=11491497`, `--no-rebuild`; ROWS-SHADOW 2570 renders both); control-after PASS 3. **L on the box, default leg:** the control against itself GREEN (clock J 24.9 <= C 25.3+1.3, cost 13.8 <= 13.6+1.0); the ground: clock median 25.6 <= 25.3+1.1, p95 32.8 <= 32.9+2.2, max 33.5 <= 100; cost median 12.9 <= 13.0+1.8, p95 35.7 <= 35.6+17.8; the +5 ms mutant RED on cost (18.3 vs 13.8+1.2), +10 ms RED (33.2 vs 13.4+3.0). The pause-while-typing, 3-points-at-most and page/host/editor rect-equality (ground on or off) checks are among the 19. Released by token in `finally`; grant absent after; harness browsers 0 at start and end; Wow and OBS re-checked before every step. (3) **Actions pair on the branch (run 42715609812, advisory):** default leg 244/251, only the usual seven NOVERDICT tools; parked leg 242/251: the usual seven plus **two load misses, `flux3-latency.mjs` (`FLUX3-LATENCY VERIFY: FAIL - 1/15`) and `guided-add-scenes-part2.mjs` (4/73)**; INK re-ran both plus `flux3-s4b-l1` alone on the branch (run 42719540579): all PASS.
**The 4th `flux3-latency` load miss (bug #47) and its attribution.** My rule (entry 239) said a FOURTH miss in this file counts as a red, so I attributed it rather than waiving it. The file's T arm is Flux plus `?flux3=1` on a page route, and L1's ground mounts under that flag, so it could have been a real signal. **Control attribution:** (a) two single-file parked-leg reruns on Actions at 00:18Z, ONE ON THE L1 TIP (run 42727257030, ref `11491497`) AND ONE ON MAIN (run 42727261755, ref `12dde34e`): both `FLUX3-LATENCY VERIFY: PASS (15 checks)`, 243 s and 251 s (a second pair dispatched together was cancelled by the workflow's concurrency rule; those two cancelled runs are not evidence); (b) my own box turn **00:01:16Z-00:17:49Z true UTC** (lane `chat1`, `box-take` with `--holder-pid`, released by token, grant absent after, browsers 0 at start and end): main control and the L1 tip interleaved, default leg, two rounds each: **ctrl 1, L1 1, ctrl 2, L1 2: all four `FLUX3-LATENCY VERIFY: PASS (15 checks)` and `SUITE RESULT: CLEAN`** (245-247 s each; stamps `tree=12dde34e` and `tree=11491497`). **The turn then went VOID for the parked leg: `Wow.exe` appeared at 00:17:49Z (Nick began gaming), my launcher stopped and released before the parked runs.** The default-leg runs all finished before Wow appeared. So the parked leg of `flux3-latency` has no box reading; its reading is the two hosted reruns above, plus INK's earlier clean rerun. **Reading:** the miss is hosted-runner load under the 8-shard pair, as the three before it were (same file, same leg-shape: parked, a clock margin missed by a fraction of a millisecond, clean alone on the same sha, and clean on main too); it is not L1. **The tally for bug #47 is now FOUR in `flux3-latency` (all parked leg or load shape); attributed, not waived, and the threshold itself is worth Fable's eye (four misses in one file, each clean on a single-file rerun and clean on main, says the hosted pair's load margin for this file is thin, whichever branch is under test).** `guided-add-scenes-part2` 4/73 parked: not in #47's tally before this entry; clean alone on the same sha; noted for #47 as a load miss.
**Merged** `--no-ff` into main as `256e060b` (merged tree `1f124c45` = the tested tip's tree; main was `12dde34e`, so nothing else moved). Browserless on the tip (worktree `F:\wrizo-work\chat1-train-l1-lib`, branch `chat1/train-l1-lib`): tsc desktop and server exit 0; seed-guard PASS 36; c13-standing PASS (11 green, 0 pending); th-machina-source PASS 94. **Behind `?flux3=1` only: no app behaviour changes with the flag off. Nothing to deploy now; nothing deployed beyond #12n (`a1718101`).** Evidence: `docs/evidence/box-logs/ink-l1-lib-11491497/` (INK's launcher log and the five step outputs) and `docs/evidence/box-logs/chat1-l1-attribution-11491497/` (my launcher log, the four default-leg runs, the two Actions reruns' verdict lines, the pair summary, the browserless logs; all text, scanned clean).
**D (INK's read-only measurement, same turn, live Flux flag OFF, 1400x900, rendered pixels, the line vs the board beside it):** DARK resting 2.59:1, DARK selected 8.33:1, LIGHT resting 1.39:1, LIGHT selected 1.99:1 (graphics floor 3:1). By Fable's rule that is **bug #57**: light (both states) and dark resting are under the floor on the LIVE build. The script is `scripts/harness/live-link-contrast.mjs` on `ink/d-link-contrast` @ `36bd0efc` (not merged, not for the box list). Handed to Fable for the call; I filed nothing past this record.
**Also pending, not mine to rule:** L2 (`flux3/s4b-l2-rail` @ `3e2be49c`: hints now read from the lexicon entries, no new keys, 22 checks on Actions) waits on the Wrizors confirming the six printed strings; the Corridor r2 (`flux3/s4-corridor-r2` @ `a034e5f2`: Actions 59 checks, the re-shoot at `F:\wrizo-work\INK-corridor-turn-out\r2-c\`, 12 screens at 1920 and 1366) waits on the Wrizors; **no box turn for either until they pass.** The Corridor adds three lexicon keys (`flux3JackedExit`, `flux3JackedNudge`, `flux3JackedLeave`) in the same files as POLISH's #13 steps 11-12 (`terms.ts`, `canonical/chrome.ts`): different keys, only a neighbouring-line conflict is possible at merge.
**Box:** free, no grant at 00:18Z; a game is open (Nick), so no timing turn until he stops. Nothing deployed beyond #12n (`a1718101`).

## (242) RULINGS Nov 9 (7:15, 7:30, 7:40 pm), L2 PRE-CLEARED, and the two read-only measurements: link contrast = bug #57 candidate, caret contrast CLEAN — 2026-11-10 (chat 1)
**Fable (Nov 9, 7:15 pm):** both rebases noted (L2 `e95d6883`; Corridor r2 `f7eba329`); no box turn until the Wrizors pass; the ground gate (no room ground while jacked) ACCEPTED as the design, but the Corridor needs before it merges: a check plus mutant (ground off while jacked, back with its current running after Esc), the rows visible all through the leave, and the cause written down; L1 on main stays as it is; two read-only measurements owed (live Flux link, and the live typing caret on the light page in Machina and Arbor; under 3:1 becomes bug #57 / #58). **7:30 pm:** the Wrizors confirmed L2's six hint strings on `e95d6883`, so **L2 is PRE-CLEARED to merge behind `?flux3=1` on L1's conditions** (the rebased tip, a green box turn that includes L, the pair showing only the usual seven; chat 1 runs it); the Corridor r2-c is NOT YET (one blocker: the exit X is missing from the 1366 shot) and, to match Flux draft 23, needs the X's ground fill, 14 px arms and hint, the glow after a goal (hold, then 40%), the idle line's switch and its two rules, plus shots of the lime earned letters, how the pop shot was made, and the faint top-left dot at 1.3:1 (explain or remove); re-shoot as r2-d at 1920 and 1366 and tell the Wrizors; no Corridor box turn until they pass. **7:40 pm, NICK RULED (7:26 pm): "Jacked In" becomes "Wire In" everywhere in Flux**: only visible words change (branch, check and file names stay), through the lexicon in the Corridor's r2-d, with a check that no visible Flux string contains "jack" plus a mutant; the Wrizors send the exact strings.
**INK's item 3 (Corridor r2, `flux3/s4-corridor-r2` @ `26637f07`, Actions `flux3-s4c` PASS 65 checks twice):** GROUND-GATE and GROUND-BACK and DECOMPILE checks, each with a mutant. **Two causes, and a correction (INK's words, not mine):** (1) the red hidden behind the ground gate was not the ground (gated and ungated tips each failed 1 run in 3; in 4 of 10 probe runs the decompile was refused because the idle glitch's own flashes held the flash budget when she paused, and the 700 ms retry could be refused again); fixed with a 200 ms retry, and a refused decompile turn no longer cuts the fade. (2) The cut on leaving: the decompile's follow loop removed every word it could not re-place in the BUILD layout (about 90 ms after the Esc tap); such words now stand where they were and fade with the rest. Frames of the leave at `F:\wrizo-work\INK-corridor-turn-out\r2-d\`. Not merged; no box turn.
**Measurement D (live Flux, flag off, 1400x900, rendered pixels; INK, in the L1 turn, entry 241):** dark resting 2.59, dark selected 8.33, light resting 1.39, light selected 1.99 (floor 3:1): bug #57 for light (both states) and dark resting, Fable's call. **The caret measurement (item 5), INK's one-step read-only turn 02:36:27Z-02:36:46Z true UTC** (after my "INK GO" on a fresh read at 02:35Z: grant absent, no Wow, OBS or streaming, CPU 0% x5, 0 harness browsers, ports closed; `ink/caret-contrast` @ `fbf19fa7` = main `dcaf614e` plus one script, dirty 0, bundle rebuilt at that tree; released by token; grant absent after; browsers 0 at start and end): **LIVE build, flag off, LIGHT page, the browser's own caret (caret-color = the text ink): ARBOR computed 13.65:1 (rgb(43,32,20) on page rgb(243,237,225)), rendered 13.6:1 over 6 shots; MACHINA computed 17.21:1 (rgb(19,22,28)), rendered 17.18:1 over 6 shots. Both far over 3:1: NO bug #58.** Evidence: `docs/evidence/box-logs/ink-caret-contrast-fbf19fa7/` (launcher log and the step output, as text; scanned clean).
**L2 pair:** I dispatched the full pair on `flux3/s4b-l2-rail` @ `e95d6883` (based on main `dcaf614e`; 8 shards, both legs, advisory) at 02:36Z, run 42743953193; its verdict goes in the next entry. INK writes the L2 box launcher (main-control `l-method.mjs` before and after; `flux3-s4b-l2.mjs` default and parked) and says "INK ready"; I give the go on a fresh read once the pair is in and the box is quiet. **Box:** free, no grant after 02:36:46Z. Nothing merged in this entry; nothing deployed beyond #12n (`a1718101`).

## (243) S4b L2 (`flux3/s4b-l2-rail` @ `e95d6883`): box turn NOT GREEN on the default leg's L by 0.5 ms, and the pair is NOT the usual seven (`polish10-14` P4/P5 are stale) — NOT merged — 2026-11-10 (chat 1)
**Fable's 7:30 pm pre-clear needs three things: the rebased tip, a green box turn that includes L, and a pair showing only the usual seven. Two of the three failed on this tip; nothing is merged.** **Box turn 02:38:27Z-03:04:21Z true UTC (INK, about 26 min), after my "INK GO" on a fresh read (02:37:49Z: grant absent, no Wow, OBS or streaming, CPU 0% x5, 0 harness browsers, no run-suite process, ports closed):** tree `flux3/s4b-l2-rail` @ `e95d6883` (stamped CLEAN, `--no-rebuild`; base = main `dcaf614e`; origin/main since is ledger and evidence only); control `INK-maincontrol` at `fbf19fa7` (= main `dcaf614e` plus one script). Released by token; grant absent after; browsers 0 at start and end; Wow and OBS checked before every step; not void. Control-before and control-after (`l-method.mjs`, the lib) both PASS 3 and agree. **Parked leg: `FLUX3-S4B-L2 VERIFY: PASS (26 checks)`, L green on both readings** (clock median 25.7 <= 25.4+1.4, p95 32.3 <= 32.5+1.4; cost 14.8 <= 14.4+3.0, p95 37.5 <= 37.3+17.8), mutants red, control green. **Default leg: `FAIL - 1/26`, the one failure is L: clock median 25.7 <= 25.0+1.4 ok, clock p95 33.0 vs C 31.9 + 0.6 = 32.5, OVER by 0.5 ms; max 78.7 <= 100 (one slow key); the cost reading is GREEN (median 14.5 <= 14.3+1.7, p95 36.8 <= 37.1+2.0);** the method checks held (control against itself green; the +5 ms and +10 ms mutants RED on cost). The control's own round-to-round p95 spread was only 0.6 ms. By the standing rule (a red means something is wrong; measure the distribution) I do not call it variance, and I have asked INK for two more back-to-back default-leg runs on the final sha with the control bracket; if the clock-p95 miss repeats on the same reading it is the rail's, and goes to Fable with the arms.
**The pair on `e95d6883`** (run 42743953193, advisory, 8 shards, both legs, dispatched 02:36Z): default 244/252 and parked, each with the usual seven NOVERDICT tools **plus `polish10-14.mjs` FAIL 5/11 on BOTH legs** (P4, P5, their two mutants, and the "all 5 mutations landed" count 3/3). **Deterministic, not load; the cause is L2's own change:** P4 and P5 are source-regex readers of `PlaceBlock.tsx` that pin `title={fullPath}` with `const fullPath = theme === 'flux' && drawer ? rackReadout(name) : name;` and the visible label `{name}`; L2 deliberately changed the title to `reading ? reading.hint : fullPath` and the Journal label to UNFILED. This is the park-never-edit case: INK parks P4/P5 and their mutants in `polish10-14.mjs` (original verbatim, SUPERSEDED, a successor that pins the same invariants on the new source for both the flag-off path and the flag path, with its own mutants), a harness-only commit that gives a new sha, then one fresh full pair and the repeat box turn on it. INK dispatches nothing on Actions meanwhile (concurrency cancels overlapping dispatches).
Evidence: `docs/evidence/box-logs/ink-l2-e95d6883/` (INK's launcher log and the four step outputs, the pair summary, the failing `polish10-14` default output, as text; scanned clean). **Box:** free, no grant after 03:04:21Z. Nothing merged; nothing deployed beyond #12n (`a1718101`).

## (244) MERGED: INK's S4b L2 (the command-box rail), behind `?flux3=1` — `flux3/s4b-l2-rail` @ `99121796` — 2026-11-10 (chat 1)
**Fable's 7:30 pm pre-clear (entry 242): the rebased tip, a green box turn that includes L, the pair showing only the usual seven; the Wrizors confirmed the six hint strings on `e95d6883`.** The first tip (`e95d6883`) failed two of the three (entry 243); this is the sha after the fix. **Tip `99121796`** = `e95d6883` plus ONE harness-only commit (diff from it: `polish10-14.mjs` only; src byte-identical): P4 and P5 and their two mutants parked verbatim as SUPERSEDED comments, successors P4b/P5b plus four mutants on `PlaceBlock.tsx`'s new source (flag off: title = fullPath and the Journal door icon alone, bug #4; flag on: the readout hint, UNFILED, the place name; the label never the RACK path), the mutation count now 7 (stated in the file header); Actions `polish10-14` PASS 13 (7/7 mutants landed and killed). Based on main `dcaf614e`; 7 files, all under `apps/desktop`: four app files (`Cascade.tsx`, `PlaceBlock.tsx`, `flux-v3.css`, `fluxReadouts.ts`), the new `flux3-s4b-l2.mjs` harness and frames, and `polish10-14.mjs`.
**Fresh pair on `99121796`** (run 42747636152, advisory, 8 shards, both legs): **245/252 on each leg, and the non-OK files are exactly the usual seven** (arrival-signin-capture, flux-screens, flux-v2-part2, polish10-14-frames, splash-sweep-capture, theme-leftovers-capture, tutor-drawer-probe; NOVERDICT capture/probe tools). `polish10-14.mjs` and `flux3-latency.mjs` are green on both legs. **Repeat box turn 03:10:44Z-03:36:37Z true UTC (INK, about 26 min), after my "INK GO" on a fresh read (03:10:16Z: grant absent, no Wow, OBS or streaming, CPU 0% x5, 0 harness browsers, no run-suite process, ports closed):** tree `99121796` (dirty 0, `--no-rebuild`, stamped), control `INK-maincontrol` at `fbf19fa7` (= main `dcaf614e` plus one script); released by token; grant absent after; browsers 0 at start and end; Wow and OBS checked before every step; not void. control-before and control-after (`l-method.mjs`) PASS 3 each; **`flux3-s4b-l2.mjs` DEFAULT leg run 1 PASS 26/26 and run 2 PASS 26/26.** L, both readings, both runs: run 1 clock median 25.1 <= 25.6+1.9, p95 32.7 <= 32.5+1.0 (inside, 33.5), max 34.3; cost 14.7 <= 14.9+2.1, p95 37.5 <= 37.4+3.2; run 2 clock median 25.2 <= 24.7+1.0, p95 32.6 <= 32.1+1.9, max 34.9; cost 14.8 <= 14.6+1.8, p95 37.1 <= 37.2+2.0; control against itself green and the +5 / +10 ms mutants RED on cost in both. (INK first wrote "over by 0.2 ms" for run 1 in error and corrected it: the verdict line is PASS on both readings.) The PARKED leg stands as measured in the first turn (`e95d6883`, 26/26, L green; src identical).
**The distribution of the default-leg clock p95, three runs:** J p95 33.0 (first turn, `e95d6883`; RED by 0.5 against a 0.6 ms allowance, with one slow key, max 78.7 ms) / 32.7 / 32.6 (this turn); J medians 25.7 / 25.1 / 25.2; what moved was the CONTROL's p95 (31.9 / 32.5 / 32.1) and its round-to-round spread, the allowance (0.6 / 1.0 / 1.9). Reading (INK's, which I accept): a tight allowance plus one slow key in J on the first run, not a repeating cost of the rail; the miss did not repeat in two further runs on identical source. **I report all three and claim no more than that: this is a measured distribution, not a waiver.**
**Merged** `--no-ff` into main as `970b7eaf` (main was `ffcfab2f`, ledger and evidence only since L2's base; the merged app tree is byte-identical to the tested tip: `git diff` of `apps` against the tip is empty). Browserless on the tip (worktree `F:\wrizo-work\chat1-train-l2`, branch `chat1/train-l2`): tsc desktop and server exit 0; seed-guard PASS 36; c13-standing PASS (11 green, 0 pending); th-machina-source PASS 94. **Behind `?flux3=1` only: nothing changes with the flag off. Nothing to deploy now; nothing deployed beyond #12n (`a1718101`).** Evidence: `docs/evidence/box-logs/ink-l2-repeat-99121796/` (INK's launcher log and four step outputs, the pair summary, the browserless logs; text, scanned clean). The first turn's evidence stays at `ink-l2-e95d6883/` (entry 243).
**State:** L1 and L2 are on main behind the flag; the Corridor r2 (`flux3/s4-corridor-r2`, draft-23 tip `05e3edba`, Wire In rename and the 1366 X in progress) waits on its r2-d re-shoot and the Wrizors; no Corridor box turn until they pass. **Box:** free, no grant after 03:36:37Z. Nothing deployed beyond #12n.

## (245) THE CORRIDOR r2 (`flux3/s4-corridor-r2` @ `41d03a41`): the Wrizors PASS and Fable CLEARS its box turn, but the box turn is RED on L (a real cost, +4-5 ms a key) and the pair carries seven more reds — NOT merged — 2026-11-10 (chat 1)
**Fable (Nov 9, 9:00 / 9:10 / 10:10 pm):** the Corridor's 6:35 pm conditions are MET (GROUND-GATE, GROUND-BACK and DECOMPILE with mutants; both causes written down); Nick's wording: leaving is "Unplug", the exit X reads Unplug / Unplug (Esc), the entry line WIRED IN · ESC TO UNPLUG; the glow and the X approved as drawn (draft 23). **10:10 pm: the Wrizors PASS r2-g @ `41d03a41`, no blockers; it is CLEARED for its box turn and PRE-CLEARED to merge behind `?flux3=1` once: the box turn on that tip is green, L included (both readings, 6+ rounds); the pair shows only the usual seven; and the turn's checks cover the X's hint "Unplug (Esc)" and focus ring, the idle line's switch and its two rules, and "no visible Flux string contains jack".** A carry for INK, not blocking: at 1366 the full glow reads #091C23 at her line, nearer 75% than 100% (say why or fix before Flux ships). **L2's merge (`970b7eaf`) STANDS** (Fable 9:10 pm; P4/P5 parking accepted). **BUG #57 CALLED** (live Flux board links under 3:1: light 1.39 resting and 1.99 selected, dark 2.59 resting): Nick approved the colours (dark resting `#3A8FA5`, selected `#00C2FF` unchanged; light resting `#35859E`, selected `#00719C`; Flux spec §4 "Link colours", draft 27); INK opens `bug57-live-board-links` (live-only, no flag, a contrast check reading drawn pixels on the line's centre, the old colour as the mutant) AFTER the Corridor's box turn, and shoots both tones for Nick; it rides the next deploy. No bug #58 (the caret is clean). **The box, in order:** the Corridor's turn; then ARBOR's light-page caret under L and `rhizome-latency` (a drawn caret, one update per key; required before Arbor ships). Also FYI: Nick approved the Flux splash (v5; door words COMPOSE · LOG IN · RESUME), S5 work after the Corridor.
**Box turn 05:08:27Z-05:41:29Z true UTC (INK, about 33 min), after my "INK GO" on a fresh read (05:07:19Z: grant absent, no Wow, OBS or streaming, CPU 0% x5, 0 harness browsers, no run-suite process, ports closed):** Corridor `41d03a41` (dirty 0, `--no-rebuild`, stamped; `main` `ba8d8c78` is an ancestor), control `INK-maincontrol` at `ba8d8c78`. Released by token; grant absent after; browsers 0 at start and end; Wow and OBS checked before every step; not void. Control-before and control-after `l-method.mjs` PASS 3 each. **`flux3-s4c.mjs` FAIL 1/78 on BOTH legs; the one failure is L, on both readings. Default leg (05:13:35-05:25:01Z): control against itself GREEN (clock 25.8 <= 26.3+2.4, cost 16.1 <= 16.1+2.9); the Corridor: clock median 31.3 vs C 25.8+1.1 (+5.5 ms), p95 50.6 vs 33.2+1.1, max 67.4; cost median 20.2 vs 15.9+1.2 (+4.3 ms per key), p95 52.5 vs 37.7+4.8; the +5 / +10 ms mutants RED as designed. Parked leg: clock median 29.7 vs C 26.9+4.9, p95 51.0 vs 36.1+11.1; cost median 18.3 vs 16.6+5.0, p95 50.2 vs 40.1+19.0; control against itself green.** All 77 other checks PASS on the default leg, including the X's hint and focus ring, the idle switch and its rules, WIRE-IN-WORDS and the ground-gate/decompile checks. **This is a real per-key cost, not variance** (INK's reading, which I accept: the r2 Corridor is about 4-5 ms a key heavier than the r13 tunnel that missed by under 0.5 ms). Per Fable's B3 rule ("if L goes red, send the arms and their costs; don't thin the look"), INK prepares the ARMS (the frames' layers, rails, lane, glow and will-change, each removed in turn on the control page's key path) as a box probe for the next grant, and fixes what the arms point at; **the look is not thinned without Fable.**
**The pair on `41d03a41`** (run 42760083315, advisory, 8 shards, both legs): **239/253 on each leg: the usual seven PLUS seven files red that the main-based L1/L2 pairs did not have** (so they come from this branch). INK's triage (one cause each; I have read the outputs, and the fixes are INK's): (1) `caret-reset.mjs` 19/27 and (5) `item126.mjs` 2/46 (C4/C5, a double-click selects a word): **REGRESSION**: the click-to-end rule in `ModeStage.onPaperPress` ran for every theme's Typewriter, so a click on a word put the caret at the end and killed double-click select; fix: only Flux Jacked In (`fluxJack`) gets it. (2) `drawer-toggles.mjs` 6/34, (4) `typewriter-scope-source.mjs` 5/16, (6) `item207-core.mjs` 1/58: **REGRESSION OF FORM**: source pins on `const typewriterOn = mode === 'drafting' && ... settings.typewriter`, Sliver's `formatLocked`/`typewriterOn`/`off` lines and the Typewriter button's `{typewriterAvailable && (`; INK rewrote them; fix: restore the lines verbatim and carry the Flux override as a separate derived const and a css hide. (7) `page-templates-r2.mjs`: **REGRESSION**: `pageDefaults.ts` imports `theme.ts` (react) and the harness bundles it with a stub react; fix: read the theme from the document attribute. (3) `flux3-page-rect.mjs` 1/14 (P1, cell "flag on light Free Write 1366x768"): **DELIBERATE**: under `?flux3=1` Flux Free Write is Jacked In (Wire In), always dark; park P1 verbatim with SUPERSEDED and a successor (flag-on Free Write = dark and typewriter; Draft cells keep the asked tone) with its mutant. INK also notes the lesson (same as `polish10-14` in entry 243): run the browserless source-pin files locally before the next sha. `caret-reset`, `item126` and `item207-core` are on the box-only list, so INK confirms them against a main control on the box too.
**So nothing merges on `41d03a41`.** The path: INK fixes the seven reds (and parks P1), finds and fixes what the arms point at for L, then a NEW sha: a fresh full pair showing only the usual seven AND a green box turn including L on both legs; ARBOR's Actions jobs run first on the shared workflow (INK tells me before it dispatches). Evidence: `docs/evidence/box-logs/ink-corridor-r2-41d03a41/` (launcher log, the four step outputs and the pair summary; text, scanned clean). **Box:** free, no grant after 05:41:29Z. Nothing merged; nothing deployed beyond #12n (`a1718101`).

## (246) THE CORRIDOR: the seven pair reds are CLOSED on `59b0028a` (Actions 11/11, both legs); INK's ARMS probe finds no single arm that removes the L cost — NOT merged — 2026-11-10 (chat 1)
**Fixes (INK, `flux3/s4-corridor-r2` @ `59b0028a`, on top of `41d03a41`, entry 245):** main's pinned lines restored verbatim (ModeStage `typewriterOn`, Sliver `formatLocked`/`typewriterOn`/`off` and the toggle's line, the gear's Typewriter row; the `freeWriteTypewriter` wrapper deleted; the Flux free-writing mode is a separate `typewriterRun`); the click-to-end rule is gated to Flux Jacked In (`fluxJack`), which fixes `caret-reset` and `item126`'s double-click; `pageDefaults.ts` reads `data-theme` off the document; `flux3-page-rect` P1 parked verbatim with SUPERSEDED, successor P1b and mutant MUT-P1b (flag-on Free Write reads dark and Typewriter running; the other cells keep the asked tone). **Actions run 42764145391 (one dispatch, both legs, 11 files): 11/11 OK on both legs, CLEAN:** `caret-reset` 27/27, `item126` 46, `item207-core` 58 default and 64 parked, `drawer-toggles` 34, `typewriter-scope-source` 16, `flux3-page-rect` 15, `page-templates-r2` 134, `flux3-s4c` 74, `flux3-s4b-l1` 15, `flux3-s4b-l2` 22, `polish10-14` 13. `caret-reset`, `item126` and `item207-core` are on the box-only list and still need their main-control confirmation on the box. The merge also needs a fresh FULL pair on the final sha. **Harness workflow arbitration (new):** the workflow's concurrency cancels overlapping dispatches across lanes (two of mine were cancelled in entry 241); I now serialise: ARBOR and INK each hold until I say "ACTIONS GO", one dispatch at a time.
**ARMS PROBE box turn 05:45:33Z-06:15:16Z true UTC (INK, about 30 min), after my "INK GO" on a fresh read (05:45:10Z: grant absent, no Wow, OBS or streaming, CPU 0% x5, 0 harness browsers, no run-suite process, ports closed):** `ink/cor-arms` @ `96b1b0e2` (= `59b0028a` plus the one script `scripts/harness/flux3-s4c-arms.mjs`; src identical); information only (no merge rides on it); three steps; released by token; grant absent after; browsers 0 at start and end; Wow and OBS checked before each step; not void. **J = the page with that piece removed, C = the page with the Corridor box removed. Clock (frame clock), J minus C at the median:** full +8.0; no-rails +8.6; no-frames +6.9; no-lime-and-brass +7.7; no-glow +8.4; no-lane +9.1; no-ground-bg +11.0; no-will-change +10.1; no-containment +8.3; frames-still +7.0; rails-and-frames-only +8.0 (p95 excess 0.5 to 19.5). Control against itself GREEN in all three steps; the +5 and +10 ms mutants RED on cost. **My reading, no more: the clock excess of about 7 to 11 ms is present in every arm, so it comes from something that stays in all of them (the always-on per-key path), not from one of the layers removed; no-frames and frames-still cut it least (to about +7), and no-ground-bg and no-will-change are worse.** **The cost column is not usable yet:** in this probe C's cost median is about 35 ms (the control against itself reads 35.4 / 35.3) and J about 17, so J minus C is -16 to -20 in every arm, whereas in the real turn (entry 245) C cost was about 16 and J 20.2, and C clock was about 25 here 19: the probe's control page is not the real L's control page. I asked INK to explain that and to design the next probe around the always-on work (one piece at a time); nothing else is concluded and the look is not thinned without Fable.
Evidence: `docs/evidence/box-logs/ink-corridor-arms-96b1b0e2/` (launcher log and the three step outputs; text, scanned clean). **Box:** free, no grant after 06:15:16Z. ARBOR's `arbor/r22-ship` jobs on Actions: `arbor2-*` set run 42762670044 and the caret-L pre-check run 42763575150 (ARBOR's reports), `arbor2-1` PASS 35/35 on `bc33de6e` (run 42765454357); ARBOR's box turn is next once it says ready. Nothing merged; nothing deployed beyond #12n (`a1718101`).

## (247) ARBOR's box timing turn on the ship tip (`arbor/r22-ship` @ `bc33de6e`): caret-under-L GREEN three times, `rhizome-latency` DAY red on 1 of 3 (A+), the mutant file and `arbor2-swap` red — NOT cleared — 2026-11-10 (chat 1)
**Fable (Nov 9, 10:10 pm): the box order is the Corridor's turn, then ARBOR's light-page caret under L and `rhizome-latency` (a drawn caret, one update per key); required before Arbor ships.** **First attempt VOID (06:16:52Z-06:16:59Z true UTC, ARBOR's launcher bug):** it parsed the token as the whole rest of `box-take`'s line, every `run-suite` step refused at once (`token-mismatch`, exit 3), nothing ran, harness browsers 0 before and after, and its release failed the same way, leaving a stale `arbor` grant with a gone holder (pid 49744). **I cleared it at 06:17Z** (verified first: holder pid gone, 0 harness browsers, no run-suite process; `box-grant.mjs` `clearGrant`; my grant to clear as Chat 1). ARBOR fixed the launcher (token = first word, `tokenMatches` before any step, the first SUITE REFUSED stops the turn) and proved it offline; I read the fix. **Second attempt: turn 06:18:37Z-07:25:00Z true UTC (about 67 min), after my "ARBOR GO" on a fresh read (06:18:05Z: grant absent, no Wow, OBS or streaming, CPU 0% x5, 0 harness browsers, no run-suite process, ports closed):** ship tree `arbor/r22-ship` @ `bc33de6e` (clean, prebuilt `index-B1u4JCOf.js`; based on main `ba8d8c78`, merged, plus the light-page caret and fix, the `isArbor2` guard (a) with its unit pin, the caret-L file, `arbor2-1` N1e parked to N1f); main control `df125819` (`F:\wrizo-work\arbor-main234`, prebuilt `index-B9fpcTSq.js`; app-identical to current main). Released by token; grant absent after; Wow and OBS checked before every step; not void. No play server (the walk is a later, separate turn).
**Green:** `arbor2-roompin` pin before and after PASS; **`arbor2-caret-latency.mjs` PASS 10/10 three times (default twice, parked once; 218-219 s each, ROWS-SHADOW 585 renders)**; main-control `rhizome-latency` PASS 17 checks, 7 of 7 runs; ship `rhizome-latency` DAY run 1 PASS 25 and run 2 PASS 25, NIGHT PASS 25, DAY parked PASS 25; `arbor2-keycost` and `arbor2-sleep` exit 0. **Red, three, none called variance:** (1) **ship `rhizome-latency` DAY run 3: `FAIL - 1/25`, check A+ ("the rest baselines")**: the control-fast burst max 70.9 ms, with over-50-ms keys listed (burst 7, key 3, 70.9 ms, a day-swap key) that the file treats as a box stall and re-measures; control median 25.2 / p95 32 ms, control-fast 25.9 / 35.1, the A block 26.2 / 33.5 (the numbers around the stall are normal). Main passed 7 of 7, ship DAY 2 of 3. (2) **`rhizome-latency-mutant` on the ship tree: `FAIL - 4/20`**: M0 ("all green") red, M5 and M6 red on A+ again; M1-M4 landed and went red as designed (the mutant file has no main-tree run to compare with). (3) **`arbor2-swap`: `FAIL - 2/10`, W9c (the last frame, mid-shiver) and W10c (the last frame, at rest)**: pixel-difference checks, not timing (ledger 3796 recorded W9b and W10b red on their own premises on an earlier tree; whether these are the same two, renamed, is ARBOR's to say). ARBOR owes me, per red: the cause (a real ship cost on the DAY swap key, or a stall the harness should have re-measured, and why the re-measure did not clear it) and the next measurement it proposes (for instance DAY x6 ship against main, and the mutant on a main tree). The ship cannot be cleared on this turn.
**ARBOR's account (its words, not my findings; it arrived after my read and agrees with the numbers):** caret L, run 1: T median 25.2 <= C 25.2+1.1, p95 32.6 <= 32.5+1.6, the 12 ms mutant median 26.9 / p95 34.9 (caught); run 2: T 25.7 <= 25.4+1.1, p95 33.0 <= 32.4+0.9, mutant 27.1 / 34.5; parked: T 25.1 <= 25.4+1.9, p95 32.7 <= 32.6+0.9, mutant 26.2 / 34.0 (caught on p95); the drawn caret costs +0.0 / +0.3 / -0.3 ms median and +0.1 to +0.6 ms p95. **Honest margin (ARBOR): the 12 ms mutant is caught by only 0.6 to 2.5 ms, because its busy-wait runs on `selectionchange`, which mostly lands after the frame (about 1.5 ms of the measured key).** Ship DAY 3: only the A+ premise failed; of 4 measurements #2 was clean and #1, #3, #4 were voided by control-key stalls (control-fast max 62.4 / 54.2 / 70.9 ms; keys typed at rest before the goal, no flash, no fade), every verdict B, C, B2, C2 and A+L PASSED, and the same window (06:32-06:41Z) voided a measurement in main-5 too (183 s against 57-67 s); ARBOR attributes it to box stalls, five of six ship runs clean on the same bundle. Mutant file: M1-M4 landed and went red; M0 (nothing injected) exit 1 with B, C, B2, C2 all PASS and the A+ stall pattern (1621 s total); M5 A+S red as meant but A+ also red; M6's landing premise is marginal on this box (the injected 35 ms put second keys at 42-45 ms, outside its 50-70 window; on turn 15, Nov 6, it landed only because 2 of 14 keys reached 53 and 54). Main's `rhizome-latency` has no A+S / A+L, so the main control is not apples to apples; ARBOR offers pre-caret r22 (`0397681c`) as the clean control. **Swap:** W9c and W10c premise "on an unzoomed page" but the page measured `zoom:true`: an empty page now opens in Typewriter's zoom since r22 / main; a driver premise, not the caret; ARBOR fixes the driver to leave Typewriter first and re-runs on Actions. **My reading:** the caret L is clean (three greens, +0.0 to +0.3 ms); the A+ reds are stall-voided measurements in one run of six and in the mutant file, with a same-window stall on main, which is evidence for stalls but not yet a closed attribution: a decision on whether the ship clears is Fable's, and the clean control run (pre-caret `0397681c` DAY x3 against ship DAY x3, same grant) is the measurement that would close it.
Evidence: `docs/evidence/box-logs/arbor-r22-ship-bc33de6e/` (the turn log, every step's output, the full failing outputs, and the void attempt's log; text, scanned clean). **Box:** at 07:25:56Z free, no grant; INK's arms round 2 (`ink/cor-arms` @ `06c20fd5`, information only) took it at once (go on a fresh read at 07:25:56Z). Nothing merged; nothing deployed beyond #12n (`a1718101`).

## (248) INK's ARMS ROUND 2 (the Corridor's L cost) — information only; the real control this time — 2026-11-10 (chat 1)
**Box turn 07:26:39Z-07:53:53Z true UTC (INK, about 27 min), after my "INK GO" on a fresh read (07:25:56Z: grant absent, no Wow, OBS or streaming, CPU 0% x5, 0 harness browsers, no run-suite process, ports closed):** probe tree `ink/cor-arms` @ `06c20fd5` (= `59b0028a` plus the probe and throwaway localStorage switches `wrizo-arms-off`; never a merge candidate). Released by token; grant absent after; browsers 0 at start and end; Wow and OBS checked before each of the 3 steps; not void. **What changed from round 1 (entry 246), by INK's account:** round 1's C was the Jacked In page with only the Corridor box removed (still zoomed, veiled, with the compile layer and hints), which is not `flux3-s4c`'s control; round 2's C is the REAL control (`open()` copied from `flux3-s4c`: Flux, flag off, Typewriter on), and every J arm is Jacked In with ONE thing removed. **Control against itself green in all three steps** (clock 25.3 <= 25.4+1.6, 25.5 <= 25.4+1.6, 25.5 <= 25.4+1.1; cost 14.9 <= 15.2+1.6, 15.4 <= 14.1+1.4, 15.5 <= 15.2+2.1).
**J minus C (median / p95), clock then cost, in ms:** full +1.4 / +7.9 and +2.8 / +7.6; no-mask +0.8 / +2.5 and +1.6 / +1.5; no-pace +0.6 / +5.5 and +1.3 / +4.3; no-compile +2.8 / +10.9 and +1.8 / +6.6; no-hints +4.9 / +10.9 and +3.5 / +4.9; no-caretn +3.5 / +12.0 and +2.7 / +8.8. **Four arms flip to a different regime: no-box (-6.7 / -0.4 clock, +19.1 / +7.1 cost), box-empty (-7.8 / -1.1, +17.9 / +5.3), box-empty-transparent (-6.9 / -0.9, +19.9 / +7.7) and bare-jacked (-8.8 / -2.5, +18.5 / +3.6)** (J clock about 17-19 ms and J cost about 33-35 ms, the same regime round 1's box-less control showed: with the opaque full-window box gone the stage behind it is painted again, INK's reading). **My reading, no more:** (1) the "full" arm here reads +1.4 ms clock / +2.8 ms cost at the median, much smaller than the +5.5 / +4.3 of the real turn (entry 245), so the probe has NOT reproduced the real excess at the median, though its p95 excess (+7.9 clock, +7.6 cost) points the same way as the real turn's (clock p95 +17); (2) the single-piece arms sit inside +0.6 to +4.9 ms of each other, which is within the noise of one 4-arm step (the control's own spread is 1.1 to 2.1 ms), so none of them isolates the cost; (3) the box-less arms are in another regime and are not comparable. I have asked INK for its reading and the next probe; nothing else is concluded, the look is not thinned without Fable, and the Corridor still has no green L.
Evidence: `docs/evidence/box-logs/ink-corridor-arms2-06c20fd5/` (launcher log and the three step outputs; text, scanned clean). **Box:** free, no grant after 07:53:53Z. ARBOR's next turn (rhizome-latency DAY x6 ship against main x6, the mutant file on pre-caret r22 and the ship with M6b, the swap driver fix; about 75 min) waits for ARBOR's two fixes. Nothing merged; nothing deployed beyond #12n (`a1718101`).

## (249) INK's ARMS ROUND 3: the Corridor's L cost is the VEIL'S MASK — full against no-mask, three each, interleaved, the real control — 2026-11-10 (chat 1)
**Box turn 07:55:51Z-08:18:29Z true UTC (INK, about 23 min), after my "INK GO" on a fresh read (07:55:02Z: grant absent, no Wow, OBS or streaming, CPU 0% x5, 0 harness browsers, ports closed; a short build-tool node process seen at 07:55Z had exited by the next read, and ARBOR confirmed it was its own `tsc`/install/build, finished before the go; ARBOR was told no builds during the turn):** probe tree `ink/cor-arms` @ `033241f7` (verified on origin; = `59b0028a` plus the probe and its throwaway switches; never a merge candidate); C = the REAL control (`flux3-s4c`'s `open()`: Flux, flag off, Typewriter on). Released by token; grant absent after; browsers 0 at the end; Wow and OBS checked before each step; not void. The control against itself was GREEN in both steps (clock 25.7 <= 25.9+1.6, p95 32.7 <= 32.7+0.6; and 25.7 <= 25.3+2.3).
**Result, J minus C in ms (clock median / p95 ; cost median / p95), three runs of each arm, interleaved:** **full: +2.2 / +9.5 ; +2.4 / +10.8; +1.8 / +6.9 ; +2.6 / +7.1; +1.8 / +6.2 ; +2.6 / +4.9. no-mask: -0.6 / +0.6 ; +0.4 / +0.8; +0.8 / +1.0 ; +1.2 / +1.8; +0.4 / +1.3 ; +1.0 / +0.0.** **The full arm carries +1.8 to +2.2 ms at the median (p95 +6.2 to +9.5) on the clock and +2.4 to +2.6 on cost, in all three runs; the no-mask arm sits inside the control's own spread on both readings in all three (clock median -0.6 to +0.8, p95 +0.6 to +1.3; cost +0.4 to +1.2).** The same variant is the only single arm that closed the gap in round 2 (entry 248), so the effect holds across two turns. **The always-on cost is the veil's mask-image on the editor** (INK's reading: it forces the editor onto an offscreen mask surface repainted on every key, stacked with the Typewriter band's own mask on the column). One honest note: the median excess here (+1.8 to +2.2 ms) is smaller than the +5.5 ms the real `flux3-s4c` turn read on this same tip (entry 245), so the probe confirms WHERE the cost is, and the size has to be re-judged by the real L after any fix; the real L turn is the judge, as always. Nothing about the look changes: INK proposes a fix that keeps it (the veil without an offscreen mask repainted every key, for instance per-row opacity set when a line ends as the rows already are, or one mask merged with the Typewriter band's), and the DESIGN is Fable's call before INK builds it.
Evidence: `docs/evidence/box-logs/ink-corridor-arms3-033241f7/` (launcher log and the two step outputs; text, scanned clean). **Box:** free, no grant after 08:18:29Z. ARBOR's next turn (about 75 min) waits for its final sha. Nothing merged; nothing deployed beyond #12n (`a1718101`).

## (250) ARBOR's box turn 2 on the ship (`arbor/r22-ship` @ `d8ee4198`): the mutant file GREEN on both trees, but the ship DAY has one A+L red and one void against main's none — goes to Fable; swap W9c still red on a pose choice — NOT cleared — 2026-11-10 (chat 1)
**Turn 08:51:17Z-10:20:38Z true UTC (ARBOR, about 89 min), after my "ARBOR GO" on a fresh read (08:50:52Z: grant absent, no Wow, OBS or streaming, CPU 0% x5, 0 harness browsers, no build or run node, ports closed):** ship `arbor/r22-ship` @ `d8ee4198` (clean, `index-BvRu7Uyp.js`; the final tip with brown B's parks and the two fixes), main control `fc5bd353` (clean, `index-B9fpcTSq.js`; nothing under `apps/` changed since `df125819`), pre-caret `arbor/r22-precaret-m6b` @ `881697c8` (0397681c plus the instrument commit; `index-BqJgOUa_.js`). Released by token; grant absent after; Wow and OBS checked before every step; not void. **What it was for (ARBOR's proposal, my conditions in entry 247): the A+ reds of turn 1 were attributed by ARBOR to box stalls, and I asked that the ship's void count be measured per tree in the same windows.**
**(a) `rhizome-latency` DAY, ship against main, alternating, 9 main runs and 6 ship runs:** main PASS 17/17 in all 9, **0 voided measurements out of 1 in every run (control-fast max 33.3 to 34.1 ms)**; ship DAY: run 1 voided 1 of 3 measurements (fast max 51.0 / 42.1 / 40.3) and PASSED; **run 2 FAILED 1/25: A+L, the long burst (Fable's ruling A6, Nov 8): 400 steady keys, every key after the swap key at most 50 ms, 1 over (key 207 at 63.6 ms; rest median 26.9, p95 33.7; swap key 36.2)**, with 0 of 1 voided (fast max 41.9); runs 3-6 PASSED with 0 of 1 voided (fast max 44.7 / 38.7 / 41.4 / 38.6). **So the ship voided more than main in the same windows (1 against 0) and its control-fast max ran about 5 to 17 ms above main's, and one ship run failed A+L; main is not a like-for-like tree (a plain plateau page with no Arbor room), which is why ARBOR proposes pre-caret against ship as the clean split.** By my condition (2) this goes to Fable with the numbers: it is not called a stall. ARBOR's own reading is that it is not the caret (caret-L measured the drawn caret at +0.0 / +0.3 / -0.3 ms median in turn 1).
**(b) The mutant file, M6b in both trees:** pre-caret `881697c8` `RHIZOME-LATENCY-MUTANT VERIFY: PASS (20 checks)` (1884 s); ship `d8ee4198` PASS (20 checks) (1741 s), line for line the same: M0 all green; M5 A+S red with A+ green; **M6b LANDED, A+ red, A+S green (its landing premise prints PASS on both)**. The turn-1 instrument faults (M6's marginal landing; the stall-voided M0 and M5) are therefore closed on the box by M6b and a quieter window. **(c) `arbor2-swap` (ship, DAY): FAIL 1/10:** the driver fix holds (zoom:false on both; W10c PASS now); **W9c still red on its own premise: the cut chose "shared still" instead of a pose** (want a shiver with 8 leaves moving; over 9 levels on 0.0654% of pixels against a 0.01% bar; the controls clean: same 0, shade 16.7%); the same behaviour W9b saw on Nov 7 (ledger 3796): a pergola-swap pose-choice behaviour open since then, not the caret and not the scrollbar. Pin before and after PASS 6/6. **Since the turn the ship tip moved to `ccede3ef`** (two harness-only commits cherry-picked after it: `ed62673f`, the r5/r8/r9 contrast reader ignores a gradient that does not cover its element, because since bug #4 the active rail item holds the "Journal" label and the reader mistook the 3 px olive ribbon for the ground; `ccede3ef`, brown B's token parks in r5/r8; attributed by r5 before and after the merge, Actions 42785415201 green and 42785538439 red, and r5/r8 green after on 42794379810 and 42794893540); no app code changed, so the bundle is unchanged.
**Open for Fable (the ship's clearance is his call, not mine):** (1) the ship's A+L red and its extra void against main, with the numbers above, and ARBOR's proposed clean split (pre-caret DAY xN against ship DAY xN, interleaved; the same Arbor room with and without the caret); (2) swap W9c's pose choice, open since Nov 7. Evidence: `docs/evidence/box-logs/arbor-r22-ship-d8ee4198/` (the turn log with the per-tree void counts, every step's output, the full A+L failure and the swap output; text, scanned clean). **Box:** free, no grant after 10:20:38Z. INK's round 4 (clip-only, clip-band) and the veil design wait on Fable. Nothing merged; nothing deployed beyond #12n (`a1718101`).

## (251) RULINGS Nov 10 (1:45 and 1:50 pm): the box queue (Nick's PC in use), the VEIL MASK does not ship, ARBOR's ship NOT CLEARED with the three-tree turn ordered, caret-under-L PASSES — 2026-11-10 (chat 1)
**Fable (Nov 10, 1:45 pm, to chat 1): Nick's PC is IN USE (WoW) from now; the box turns queue (ARBOR's three-tree turn, then INK's round 4) and none starts until Nick says "PC is quiet"; cloud jobs may go ahead.** I relayed it to both lanes; Actions dispatches stay serialised through me. **1:50 pm, to INK and chat 1 (Fable read ledger 245 to 249 and arms round 3 himself; the lanes' reports had not reached him): THE VEIL RULING: the mask does not ship** (L is not waived: full look, clock p95 38.8 against 32.6 and a worst key of 61 ms; mask off: green); INK builds the same fade WITHOUT a mask, something set once when a line is finished that costs nothing per key (each row's own opacity, say); round 4 measures it on the box, both legs; shoot it at 1920 and 1366 beside r2-g for the Wrizors (the look is not thinned without the Wrizors and Nick; if no mask-free build holds both the look and L, INK brings Fable the two best with frames and costs); INK owes one line on what the veil is and what she would see without it; bug #57's branch still waits behind this. **To ARBOR and chat 1:** brown B, the logo and the pergola at 1.5x B ACCEPTED (4b, 4c and item 5 closed; the brown-B parks with successors; 4a closes when the ship's night Typewriter frame at rest, both widths, is in `r23-for-wrizors`); RULED (i) lift B's drawer ground just enough to reach 6.0 L*, (ii) one dark page, B's, in both rooms; **THE CARET UNDER L: PASSES** (one line owed: why a 12 ms-a-key mutant fails by only 0.6 to 2.5 ms, i.e. what the check cannot see); **RHIZOME-LATENCY: the ship is NOT CLEARED** (the 63.6 ms key stands until attributed, not averaged away; main is the right reference for the law, since it is what writers have today, and "no Arbor room on main" says where to look, not an excuse); **NEXT TURN, by day, interleaved, main as the bracket, 4+ runs each: T0 before the caret (old pergola), T1 `bc33de6e` (caret, old pergola), T2 the ship tip (caret, pergola 1.5x, B); per tree: voids, A+L reds, control-fast max; if only T2 carries the tail, look at how the larger shade leaves on her first keys (a cut, or one flat layer); the look at rest stays.** **W9c: Nick's Nov 7 ruling is the design** (the still picture fades in over about 200 ms on her first key, then nothing in the shade moves): W9c must sample from 250 ms after the first key to the end of the burst (0.01% bar) with a mutant where the leaves keep moving; if today's W9c samples inside the 200 ms it is parked with that successor, and if leaves move after 250 ms the build is fixed; **from now on a red that stands more than a day comes to Fable that day.** The rail "Journal" 1:1 reds: ARBOR's before/after-the-merge run decides; park with a true-background successor, or fix. Back to Fable: the three-tree turn's lines, W9c's answer, the drawer hex.
**State at 20:44Z true UTC (Fable's "1:45 / 1:50 pm" are local, UTC-7):** `origin/main` = local `main` = `24adde60`; grant absent; the box is queued, not running; nothing merged since L2 (`970b7eaf`); nothing deployed beyond #12n (`a1718101`). **The queue:** (1) ARBOR's three-tree turn (T0 pre-caret, T1 `bc33de6e`, T2 the ship tip `ccede3ef` or later, main bracket, 4+ runs each; needs clean built trees on F:); (2) INK's round 4 (the mask-free veil, both legs, plus the two frames sets); both need Nick's "PC is quiet", my fresh read and the lane's "ready" with shas. The Corridor's final merge needs the mask-free build, a new sha, a fresh full pair at the usual seven and a green box turn with L; bug #57 (`bug57-live-board-links`) waits behind it. **Box:** free, no grant.

## (252) THE VEIL WITHOUT A MASK (INK) on Actions, and ARBOR's r13 red attributed to the clock (UTC day against night) — no box run; nothing merged — 2026-11-10 (chat 1)
**INK's build (Fable's 1:50 pm veil ruling, entry 251):** `flux3/s4-corridor-r2` @ `515b821f` (= `59b0028a` plus one css change in `flux-v3.css` and one harness check in `flux3-s4c.mjs`): **design A**, a rect clip (`clip-path: inset(calc(100% - 2lh) 0 0 0)`, a paint clip, not an offscreen surface) keeping the last two lines plus a static band (`::after`, bottom 1lh, height 1lh, the ground at 1 - dim = .40) so the line above reads at .60 over the ground (about `#8C989C`); both written from the editor's OWN box exactly as the mask was, so they ride the last line with nothing set per key or per line; the mask rule and its token are gone (the VEIL check asserts `mask-image: none`). **This departs from Fable's literal wording ("set once, when a line is finished": each row's own opacity); INK's reason is that a paragraph can wrap over many visual lines, so per-row opacity would show a whole wrapped paragraph where the veil shows two lines; row-opacity stays as a cost arm in round 4 (`ink/cor-arms` @ `3c0e996b`: clip-only, clip-band, row-opacity). It is Fable's call whether design A stands.** INK's one-line account (for Fable): the veil is the Typewriter's terminal fade, only her writing line at full strength, the line above at .60 and everything older hidden; without it her whole page of old text would stand bright behind the corridor, competing with the line she is writing and with the signal rows. One honest difference for the Wrizors: the band is an overlay, so at full glow it is about 4/255 darker than its surround across the measure and the corridor behind that one line is tinted 40% (the quiet lane already thins it); the mask gave neither. Frames for the Wrizors, beside r2-g (masked): `F:\wrizo-work\INK-corridor-turn-out\r2-h\` (13 screens, 1920 and 1366, built on `515b821f`; Frames run 42900463288, success).
**Actions, advisory, serialised by me (the harness workflow's concurrency cancels overlapping dispatches across lanes; frames.yml is a separate workflow, and I let one lane at a time use each):** harness run **42898807830** on `515b821f`, the 11 files, both legs: **10/11 files OK on each leg; the one red is `flux3-s4c` FAIL 1/76 on BOTH legs, INK's own new VEIL check** (the harness: a page just begun has 2 lines and the reader required 3: a harness bug; the long scrolled page's writing line read 147 because the reader sampled a gliding page: the Typewriter scrolls a long page for seconds after the last key). **MUT-VEIL passes** (clip removed, band removed, band too faint, clip a line too tall: all RED). INK fixed the reader (two agreeing rect reads before judging; minimum 2 lines) at `23a1dbd6`; run **42901233568** (`flux3-s4c` alone): **parked leg PASS 76/76; default leg 75/76, the one VEIL read: steady:true on all three pages; short [143, 235] ok; filled [36, 27, 20, 144, 235] ok; long [35, 22, 10, 144, 213]: the writing line peaks at 213 against the bar of 215.** I told INK not to loosen the bar to get green; INK's cause: once the page stands still the writing line is NOT dimmed (236 on the parked leg, 213 on the default), a glyph pixel's maximum red depends on where the subpixels fall, and the dim line never passes 168, so the floor was wrong, not the look; it is now 190 (separates 213 to 236 from at most 168) at `c79b4a79` (harness-only). I accept the reading and a new dispatch (`flux3-s4c` alone, both legs) judges it, with the mutants required still RED at 190. Evidence: `docs/evidence/box-logs/actions-corridor-veil-515b821f/` (the two harness summaries and the two failing `flux3-s4c` outputs; text, scanned clean).
**ARBOR's r13 red, attributed:** ARBOR's ship tip `arbor/r22-ship` @ `1f73f22f` carries Fable's 1:50 items (the drawer ground `#231811` to `#241811`, 6.00 L* against the dark page's 3.55; the three successors that pinned the old hex parked in `d62595e5`; W9c parked with successor W9d (from 250 ms after the first key, with the mutant W9d-M where the leaves keep moving), box-only, so it rides the three-tree turn; the rail "Journal" 1:1 resolved at `ed62673f`; 4a's pictures made). Its Actions frames: r23 42898847785 14/14 OK (B's drawer reads `#241811`), r22-browns-b 42899674402 4/4 OK, r13 42899266269: `r13-night-drawers` PASS everywhere but `r13-tools-fit`, `-freewrite`, `-2000` red on "nothingCut" (12 frames), one cut item, `.arbor2-pergola-drift` (the pergola's decorative shade copy in the drawer, aria-hidden, larger than its box on purpose). ARBOR pushed a reader park (`7bd19157`) before attribution, and reverted it (`ea2cbf8e`; the tree is byte-identical to `1f73f22f`). **Attribution runs, one at a time on frames.yml: A `1f73f22f` again (42901236726): 12/12 red, deterministic; B `arbor/r13-attr` @ `ff6871c9` = `d8ee4198` plus ONLY the colour commit (42901561717): 12/12 red; C `d8ee4198` itself (42901904213): 12/12 RED, though that very sha was green this morning (42779181000, 07:59Z). So it is NOT the colour: the same runner image (ubuntu-24, 20261101.360.1) and Chrome (156.0.8078.73), no commit on `ci/actions-harness` since 07:00Z; what differs is the clock: the green run was at 07:59Z, all four reds at 20:51Z to 21:07Z, and Arbor's room is by day 07:00 to 19:00 UTC; r13's tools-fit screens do not pin the room.** ARBOR does not claim the mechanism (the CSS shows the drawer's shade copy only by DAY, which would predict the opposite) and will not park on a reading; I approved ONE probe dispatch (a probe branch off `d8ee4198`, never merged: r13's own `fitCheck2` under `setRoom('day')` and `setRoom('night')`, printing the cut list, each element's display and opacity and `data-arbor2-room`), after which the check pins its room (park verbatim, successor, mutant) or it is a build question for Fable, brought to him the same day (his rule: a red that stands more than a day comes to him that day). The wider point: any check that does not pin the room can flip with the clock; I asked ARBOR to say if the probe finds others.
**Queue and state:** the box is still queued (Nick's PC in use, WoW, since Fable's 1:45 pm): ARBOR's three-tree turn first (T0 `881697c8` built; T1 `bc33de6e` in `F:\wrizo-work\arbor-t1` needs install and build; T2 the ship, needs build; the builds wait for "PC is quiet"), then INK's round 4 (`ink/cor-arms` @ `3c0e996b`, and L on the Corridor tip itself, both legs, with the main bracket). The Corridor's merge needs the veil approved by the Wrizors, a full pair on the final sha at the usual seven and a green box turn with L. Bug #57's branch waits behind it. **Box:** free, no grant. Nothing merged; nothing deployed beyond #12n (`a1718101`).

## (253) THE CORRIDOR'S VEIL on Actions (pair on `3795b8bb`: one load-sensitive read, fixed in `26e978dd`), `flux3-latency` #47's FIFTH miss attributed, ARBOR's r23 frames (two real reds to Fable) and the runner's timezone — no box run; nothing merged — 2026-11-10 (chat 1)
**Correction to entry 252:** ARBOR's probe showed the Actions runner's timezone is America/Denver (a probe on the runner printed "Tue Nov 10 2026 14:26:58 GMT-0700"), NOT UTC; so Arbor's room (DAY 07:00 to 19:00) flips at 07:00 and 19:00 DENVER time on the runner. The r13 green at 07:59Z (00:59 Denver, night) and the reds at 20:51Z to 21:07Z (13:51 to 14:07 Denver, day) therefore fit the CSS: **by DAY the drawer holds the pergola's decorative shade copy (`.arbor2-pagesh > .arbor2-pergola-drift`, aria-hidden, 1398 px wide at 3.4%), which r13's "nothingCut" counted as cut; pinned night, nothing passes the edge.** It is the ruled shade across panels, not a build question: the check's room was never pinned. **ARBOR's fix (`3c8d4e73`):** `nothingCut` parked verbatim and replaced by `nothingCutB` (the drawer's content; the aria-hidden shade copy is not content; the reader gains a `deco` field, what it collects unchanged), the three tools-fit screens now pin the DAY room (premise change, labelled), and a new mutant screen `r13-tools-fit-cut-mutant` (by day a real 900 px row in the drawer must be caught): r13 `42904409089` 24/24 green with the mutant landed and caught. **The census (ARBOR): 77 of 128 non-picture Arbor frames check screens never set or pin the room in their own body** (it over-counts: some set it in a helper); any of them reading room-dependent things flips with the runner's local time. Proposal sent to Fable (a CI change is proposed, not shipped): the frames job runs every such screen in both rooms as two legs (my lean), plus ARBOR's audit of only the screens that fail a leg, or ARBOR audits all 77 and adds pins; ARBOR holds until he rules.
**ARBOR's items 7-11 (Fable's 2:15 pm, the Wrizors' r23 read), `arbor/r22-ship` @ `34a8fb07`:** the page's shade share 3.4% to 2.8% (`395c3e1b`; the panels and bars keep 0.034, the room 0.2), the active rail label on `--text-hi`, "WORDS" on the light page `#554B3D`, the day logo `#44522E` to `#374325` (3.13:1 on shaded plaster at .7), the drawer `#241811`; parks each original verbatim with a successor (r21-shade-menus' page host, roompin P5 x2, swap's page rest checks x2, the walk's at-shade ratio, arbor2-r10-unit W3b to W3c, r16 dayLayers and r22-day-logo to the new file); `arbor2-r23-unit` PASS 4/4. **Frames, one at a time on frames.yml: (a) r23 `42905730226`: 28 ok, 6 red; (b) r21-shade-menus `42906783679`, (c) r22-day-logo `42906985857`, (d) r16-logo-rooms `42907186877`: all 4/4 green** (the day logo draws 3.59:1 on the lit plaster at the corner). **The two real reds in (a), for Fable's ruling today (no parks): RED 7, `r23-page-shade` at 1366 and 2000, light page: at 2.8% the darkest shaded paper draws (237,232,218) and the ink reads 13.95:1, above the 13.9 floor but under Fable's 14.0 bar (his `#EEE9DC` was a model; the overlap draws a step deeper); the mutant at 3.4% reads 13.83 (landed, red); ARBOR's lean: 2.5%, modelled at (238,233,219), 14.07:1. RED 8, `r23-labels` at 1366 and 2000, both tones: only "Journal", night with the drawer open, ink `#797973` on `#19110B`, 4.26:1 (the other labels clear 4.5 at the same .52 fade; night drawer-closed it reads 5.23, by day 7.98); ARBOR's lean: the active rail label at weight 500, as the font strategy already does for the crumb's current page.** Green: WORDS 5.36:1 as drawn (the `#6B5F4E` mutant reads 4.13, red), r23-night-b, r23-pergola and -2000, all the pictures; both mutants landed. The Wrizors' new frames: `F:\wrizo-work\arbor-ship-frames\r23-for-wrizors\34a8fb07\` (the 2000s named `__2000`). `34a8fb07` is not final: the T2 sha for the three-tree turn follows Fable's ruling.
**THE CORRIDOR on Actions, the full pair on `3795b8bb`** (run 42905615882, advisory, 8 shards, both legs): **parked leg 246/253 = ONLY the usual seven. Default leg 244/253 = the usual seven plus two: (1) `flux3-s4c` FAIL 1/76: INK's VEIL on the long scrolled page, ink [23, 12, 10, 143, 141] with steady:true: the writing line reads 141 (the dim level) while the short and filled pages read right; the same read passed alone (run 42904423015, 76/76 both legs). INK's triage (accepted): not the veil: under the pair's load the long page stood about 24 px short of the Typewriter's anchor (scrollTop 1602 against 1626 alone, last line top 671 against 629), and the Typewriter's OWN page-column band mask (`styles/13-desk-frame.css`, main's; the control has it) dims a line that is short of its anchor; the diagnosis itself shows the line reads 141 with the veil's band switched off too (135 to 94 either way). The fix is harness-only: the VEIL reads run with that one paint rule (`mask-image` on `.mode-pagecol[data-zoom]`) off, so the check judges the veil alone (`26e978dd`, parent `3795b8bb`, `flux3-s4c.mjs` only; the clip, the band, the 190 floor and all four mutants untouched). My note to INK, which I keep: the check then proves the veil's own look but no longer the combined look a writer sees, so its comment must say so; the combined look is what the r2-h frames show.** **(2) `flux3-latency` FAIL 1/15 on the default leg (T median 25.0 against 23.9+2.0, T p95 33.3 against 32.3+0.6 = 32.9, 0.4 ms over; no key over 100 ms): the FIFTH miss in this file (bug #47), the same shape as the four before.** Attribution, as before: single-file reruns CLEAN on BOTH legs on the Corridor tip (run 42909512884, ref `3795b8bb`) AND on main (run 42910434152, ref `426a4985`, 249 s and 244 s). The flake list stays EMPTY and I am recording the tally, not waving it: five misses in one file, each clean alone on the same sha and on main; the hosted pair's load margin for this file is thin whichever branch is under test, and the fix for the instrument (not for the branch) is Fable's to schedule.
**New full pair dispatched on `26e978dd`** (ref `26e978dd007b080fc9f247df420302664241657c`, run 42911395047, 22:06Z): its verdict goes in the next entry. **The Corridor's merge still needs:** the Wrizors' verdict on the unmasked frames (`F:\wrizo-work\INK-corridor-turn-out\r2-h\` beside `r2-g`), a pair at the usual seven on the final sha, and a green box turn with L (both readings, both legs, main bracket; INK's plan: control-before, Corridor default, Corridor parked, control-after, about 45 min; the round-4 arms only if L is red); Fable has not yet ruled whether design A (clip and static band) stands against his "set once per finished line" wording. **Box:** free, no grant. Queued, none starts until Nick says "PC is quiet" (Fable, 1:45 pm local): ARBOR's three-tree turn (T2 not final), then INK's L turn on the Corridor tip. Nothing merged; nothing deployed beyond #12n (`a1718101`).

## (254) THE CORRIDOR: the full pair on `26e978dd` shows ONLY the usual seven on both legs — the Actions leg of the merge conditions is MET; the box turn, the Wrizors' verdict on r2-h and Fable's design-A ruling remain — 2026-11-10 (chat 1)
**Full pair on `flux3/s4-corridor-r2` @ `26e978dd007b080fc9f247df420302664241657c`** (run 42911395047, advisory, 8 shards, both legs, dispatched 22:06Z, finished 22:29Z): **246/253 files OK on BOTH legs, and the non-OK files are exactly the usual seven** (arrival-signin-capture, flux-screens, flux-v2-part2, polish10-14-frames, splash-sweep-capture, theme-leftovers-capture, tutor-drawer-probe; the NOVERDICT capture/probe tools). `flux3-s4c` (the VEIL check, with the Typewriter's column mask switched off for that one read) and `flux3-latency` are green on both legs; the default-leg misses of the pair on `3795b8bb` (entry 253) did not repeat. `26e978dd` is the pair's sha; it differs from `3795b8bb` only in `flux3-s4c.mjs` (the harness; product untouched). INK holds a local comment-and-label commit (`ae33a791`: the VEIL check's comment and label now say it proves the veil's own look, not the combined look under the Typewriter's column mask, which the r2-h frames show) and a frames-only glow-100 transition fix; my rule for what may ride after the pair: a commit whose product diff (`apps/desktop/src`) is EMPTY and that touches only comments, labels or frames scripts, which I verify myself, plus a `flux3-s4c` run alone on the final tip; anything touching logic or CSS gets a fresh pair. **The Corridor's merge conditions (Fable, 10:10 pm Nov 9, amended by the veil ruling of Nov 10): (1) the pair shows only the usual seven: MET on `26e978dd`; (2) a green box turn on that tip, L included (both readings, 6+ rounds, both legs, main bracket before and after): NOT YET RUN (the box is queued, Nick's PC is in use; INK's plan: control-before, Corridor default, Corridor parked, control-after, about 45 minutes; the round-4 arms only if L is red); (3) the checks cover the X's hint "Unplug (Esc)" and focus ring, the idle line's switch and its two rules, and "no visible Flux string contains jack": in the 76 checks that pass on both legs; (4) the Wrizors' verdict on the unmasked veil (`F:\wrizo-work\INK-corridor-turn-out\r2-h\` beside `r2-g`) and Fable's word that design A (clip and static band) stands against his "set once per finished line" wording: OPEN.** Evidence: `docs/evidence/box-logs/actions-corridor-pair-26e978dd/` (the pair summary; text). **Box:** free, no grant; queued for Nick's "PC is quiet": ARBOR's three-tree turn (its T2 sha waits on Fable's two rulings: the page-shade share 2.8% against 2.5%, and the night "Journal" label's weight), then INK's L turn on the Corridor's final tip. Nothing merged; nothing deployed beyond #12n (`a1718101`).

## (255) RULINGS Nov 10, 3:45 pm (DESIGN A stands; `flux3-latency`'s timing lines go box-only; Arbor's 2.5%, weight 500 and the census), the Corridor's FINAL tip `f6dc4c84`, ARBOR's ship on Actions, FIX's audit workflow on main — no box run; nothing merged — 2026-11-10 (chat 1)
**Fable (Nov 10, 3:45 pm, to INK and chat 1): DESIGN A STANDS** (the mask-free veil, a clip with a static band: his "set once per finished line" was an example; the test is a fade that costs nothing per key and reads the same; he compared corridor-rows at 1366 in `r2-g` and `r2-h` and the rows fade the same); still required for the Corridor's merge: the box turn green on L (both readings, both legs, the main bracket) after ARBOR's turn, and the Wrizors' verdict on `r2-h` beside `r2-g`; the VEIL check's harness-only change accepted with its comment; **`flux3-latency` (bug #47, the fifth miss): the instrument is fixed, not waved: its timing lines become box-only (on Actions they print for information and gate nothing; its other lines keep gating); INK makes that harness-only change with chat 1 AFTER the Corridor's box turn; back to Fable: the sha of that change.** **To ARBOR and chat 1:** (7) the page's share 2.5%, the bar stays 14.0 as drawn, measured at both widths; (8) the rail's ACTIVE label weight 500 in both rooms, at least 4.5:1 as drawn with the drawer open (the Wrizors confirm against `font-strategy.md`); (9) and (11) PASS; (10) the day logo is with Nick as a picture (keep `#374325` built unless he says otherwise); the r13 fix (`3c8d4e73`) accepted; **THE CENSUS, RULED: (a) no Arbor screen takes its room from the clock (the frames and harness jobs set a room for every screen, day unless the screen sets its own); (b) a guard check fails any Arbor screen that sets no room (a helper counts); (c) screens that read anything the room changes (shade, bars, drawer and label colours, any contrast) run in BOTH rooms as two legs (ARBOR lists which); (d) "By the clock" keeps its own check with a faked clock**; T2 for the three-tree turn is the sha with 7 and 8 in; the turn waits on Nick's "PC is quiet", ARBOR's first, then the Corridor's. (Nick's PC is in use, WoW, since Fable's 1:45 pm: the box is queued, nothing has run.)
**THE CORRIDOR's final tip: `flux3/s4-corridor-r2` @ `f6dc4c84e1cd2bb3a702603bcd85dce87f53105c`** (chain `26e978dd` → `ae33a791` → `f6dc4c84`): the product diff against the paired `26e978dd` is EMPTY (verified: `git diff 26e978dd f6dc4c84 -- apps/desktop/src` prints nothing; two harness/frames files only: the VEIL check's comment and label, and `corridor-glow-100` setting `transition: none` before its forced opacity hold so the 1366 full-glow shot is not caught mid-rise, to be re-shot as `r2-i`); **`flux3-s4c` alone on it: PASS 76/76 on BOTH legs (run 42916548746).** The pair's sha is `26e978dd` (only the usual seven, entry 254). The box turn judges `f6dc4c84` (INK's plan: control-before, Corridor default, Corridor parked, control-after, about 45 minutes).
**ARBOR's ship on Actions (`arbor/r22-ship`), by Fable's items:** `5ca4b114` (page share 0.025; the rail's active label at a real weight-500 cut, vendored from `@fontsource/alegreya-sans` 5.2.5 whose 400s are byte-identical to ours, OFL already in the folder; `arbor2-r5-unit` R4 parked to R4b; and `arbor2-r5-unit` found red since `50f051e2` because the 4b scrollbar rules sat in an `@supports` wrapper, unwrapped; all 13 Arbor units PASS): frames r23 `42917675987`: 12 ok, 2 red; r21-shade-menus `42918215223` 4/4 green. **(8) GREEN: "Journal" at weight 500 reads 4.78:1 as drawn by night with the drawer open (5.98 closed, 8.44 by day); r23-labels and -2000, r23-scrollbar green, the mutant red as meant. (7) RED AGAIN: at 2.5% the darkest shaded paper draws (238,232,219) and the ink reads 13.98:1 at 1366 and 2000, under 14.0; measured darkest paper by share: 3.4% (236,231,218), 2.8% (237,232,218), 2.5% (238,232,219); the green channel must reach 233 ((238,233,219) reads 14.07); the ruled value has now missed its own bar twice; ARBOR's lean: 2.0%, estimated (239,233,220), 14.11:1; ARBOR builds nothing and T2 waits for Fable's word.** **THE CENSUS, built (`b8ca4310`, then `300452b6`, `fa28ee7f`):** (a) `mockup-kit` `withRoomPin(screens)` pins the browser to an Etc/GMT zone at about midday before each screen and clears it after (a screen that sets its own room still wins); all 19 Arbor frames files export through it; the check `r23-room-pin` (a page with no room under a faked midnight timezone reads NIGHT with the pin removed, DAY after `pinClock(12)`); (b) `harness/arbor2-room-guard.mjs` (browserless): coverage printed, **108 check screens set their own room, 27 take the pin's day**, its mutant red, and it caught `arbor2-shade-look.mjs`, fixed; the harness half: option (1) APPROVED by me: no shared-file change, the four Arbor harness files that do not run under the room pin (`arbor2-1`, `-4`, `-6`, `-23`) call the kit's `pinClock(app, 12)` first inside `withHarness` and `unpinClock` in a `finally`, guard G4 and its mutant hold them. **The four files with the pin, Actions, both legs: `arbor2-4` 42/42, `arbor2-6` 9/9, `arbor2-23` 13/13 (run 42919087185); `arbor2-1` first FAIL 1/35 on both legs (L3c "night: the bar keeps its own ground, the night room's brown #241912" read `rgb(25,17,11)` = `#19110B`); ATTRIBUTED by ARBOR with a pin-less run (`b8ca4310`, run 42920245934: the SAME reading, so it is brown B's, not the pin's): the brown-B sweep re-ran the frames files and not the Arbor harness files, so the red sat unseen since `d8ee4198` (last green 42765454357 on `bc33de6e`, pre-B); L3c parked verbatim, successor L3d (`#19110B`) at `fa28ee7f`: `arbor2-1` PASS 35/35 both legs (run 42919821748).** The process lesson, enforced: the final ship sha gets a FULL pair on Actions at the usual seven before the box (I dispatch it) and all 13 units and guards before every sha. r13's "nothingCut" attribution: entry 253.
**FIX's writing audit (bug #59):** FIX asked for its workflow on the default branch (a `workflow_dispatch` workflow must exist on main before `gh workflow run --ref <branch>` works). I read `.github/workflows/writing-audit.yml` from `audit/writing-1` @ `0cd5b55a` in full and landed ONE file on main (commit `88610107`): `workflow_dispatch` only (no push, pull_request, schedule or workflow_run), `permissions: contents: read`, no `secrets.*`, the third-party actions pinned to the same full SHAs as `harness.yml` (checkout, setup-node, pnpm, upload-artifact), the same Node 24.13.0 and Chrome 156.0.8078.73 pins, `TZ: America/Denver`, inputs validated and passed through env, its own concurrency group (`writing-audit-*`); no product file and no existing workflow touched; any later change to that file needs my say-so again; FIX uses no box and no grant; its report goes to me and to Fable. **Harness workflow arbitration stands:** harness.yml and frames.yml are serialised through me (overlapping dispatches cancel each other, as found in entry 241); dispatch by BRANCH name or a full 40-character sha, never a short sha (INK's run 42902567061 never ran: its checkout found no ref).
**Box:** free, no grant; queued, none starts until Nick says "PC is quiet": ARBOR's three-tree turn (T2 waits on Fable's word on item 7), then INK's L turn on `f6dc4c84`. Nothing merged since L2 (`970b7eaf`); `main` is `88610107` plus this entry; nothing deployed beyond #12n (`a1718101`).

## (256) THE ACTIONS LEG for both box-queue lanes: the Corridor r3 (`8037a9ed`) and ARBOR's T2 (`087b1bf7`) each at the usual seven; Fable's 4:50 rulings; `ci-box-only.txt` updated on `ci/actions-harness` — no box run; nothing merged — 2026-11-11 (chat 1)
**Fable (Nov 10, 4:50 pm, to chat 1): ARBOR's night legs and `110f4b42` ACCEPTED; item 7 ruled 2.0% (1.5% if it draws under 14.0); item 8 ruled; ARBOR builds both, I run the full pair on that sha, and it becomes T2. CORRIDOR: Nick ruled "I don't want the dark box": design A is WITHDRAWN; NO box turn on `f6dc4c84`; INK rebuilds; the Wrizors judge the frames; then a full pair. BOX QUEUE: ARBOR's three trees first, then the Corridor's, both on Nick's "PC is quiet" (Nick's PC is in use, WoW, since 1:45 pm local; nothing has run on the box). FIX has the go for audit session 2 on its own workflow, its finds are bugs #60 to #62. Bug #47 is reopened (the `flux3-latency` timing lines become box-only, INK's change with me after the Corridor's turn).**
**THE CORRIDOR r3 (INK; `flux3/s4-corridor-r2`): the dark box is gone.** "The dark box" = the ground-coloured band over the line above her writing line. INK's build: no band, no pseudo-element, no mask-image, nothing set per key: the editor's own text takes its colour from ONE static gradient clipped to the glyphs (`background-clip: text`) written from the editor's own box (her line `#E8F6FA`, the line above `#8F9B9E` = 6.9:1 on the ground; the rect clip that hides older lines is untouched); `96f9f42d` first (the dim never applied: the Journal editor sets its colour INLINE from the pen colour, which beats a stylesheet `color: transparent`; its first frames `r3-a-SUPERSEDED-dim-missing` are hidden from the Wrizors), fixed in `f08441ca` (one line, `color: transparent !important`, with the reason in a comment), `69ee109e` (the VEIL check also reads the editor's computed colour, plus a mutant that sets an inline `!important` colour), and the FINAL sha **`8037a9edf12394b54d4b60dfa04f44ff5b34765d`** (frames-only: the glow-100 screen waits until the writing line's top has stood still for 1.2 s). **`flux3-s4c` alone on `69ee109e`: PASS 76/76 on both legs** (run 42927363665); frames `r3-b` (run 42927367306: `F:\wrizo-work\INK-corridor-turn-out\r3-b\frames`, everything but glow-100 at 1920) and `r3-c` (run 42929663813: `...\r3-c\frames`, glow-100 at full, 1366 and 1920, on `8037a9ed`) for the Wrizors, beside r2-g, with INK's one line: the box that sat behind her words in r2-g should be gone and nothing else should have changed. **HONEST RISK (INK, for Fable): Chromium paints `background-clip: text` through a layer of the element's size, so it may cost per key what the mask did; not measured; the box turn's L is the judge; if red, INK brings two options with numbers (this build against the CSS Custom Highlight API, which cannot be set once on this editor because it rewrites its innerHTML every key).** **The full pair on `8037a9ed`** (run 42932153349, 00:32Z to 00:55Z, advisory, 8 shards, both legs): **default 246/253 = ONLY the usual seven; parked 245/253 = the usual seven plus `helpers-survive.mjs` NOVERDICT: it crashed at its first page eval (`SecurityError: Failed to read the 'localStorage' property from 'Window'`, before any check ran), a start-of-run page-state fault on the parked leg only; the same file passed on the default leg and ALONE on both legs on this tip (run 42938688033: PASS 4 checks, default and parked, 12 s and 15 s).** The Actions leg of the Corridor's merge conditions is met on `8037a9ed` (product tip `69ee109e`); the Wrizors' verdict and the box turn with L (both readings, both legs, main bracket) remain.
**ARBOR's ship, T2 (`arbor/r22-ship`):** item 7 at 2.0% (`a81d3cf8`: the darkest shaded paper draws (239,233,220), ink 14.11:1 at 1366 and 2000, run 42926004009; the mutant red) and item 8 (4.78:1 as drawn, night, drawer open); the caret line owed to Fable: the edge mutant is RED with the test-only lit sheet on (edge 1.85 on paper, 1 on brass; run 42926732153), `r22-light-caret-blink` with NO sheet proves the product caret draws and blinks (4 lit of 8 shots at 1366 and 1920) with its mutant (caret hidden) landing red (run 42927081093). **The full pair on `a81d3cf8` (run 42928277885): NOT the usual seven: 259/279 and 260/279; ARBOR triaged all 13 new files, none a product regression: stale premises from Arbor's flag-only source (drawers-p1 H1/K5/M, a11y-tutor-live-region A8, th-machina-source's pen mutant M21 gone blind when r7 added a second identical line, item207-core M9's indent anchor, url-search-optin U5 mentioning against setting: each parked verbatim with a successor and a mutant), driver/instrument faults (flux3-s3 `MUT-GUTTERWORK` never landed because the table's `(\w+)` captures missed a minified name `$V`: a LATENT BUG ON MAIN that rides ARBOR's merge, fixed with `[\w$]+`; vw1 check 7's eight driver lines picked rail items by position or text, now by `data-category`; `polish-arbor-ground-options` now prints a capture verdict), and box-only files (`arbor2-caret-latency` timing; `arbor2-keycost`, `-roompin`, `-sleep`, `-swap` run only under the box launcher's room pin, so each fails its own "the run is pinned" check on a pair, by design).** **I added `l-method.mjs` (owed since entry 239) and ARBOR's five to `apps/desktop/scripts/ci-box-only.txt` ON `ci/actions-harness` (commit `ecae3166`, 7 lines, CRLF kept; the workflow reads that copy; `main`'s copy gets them when the ship merges).** **The full pair on the new sha `855af766` (run 42935130353): 265/273 on both legs, the usual seven plus ONE: `a11y-tutor-live-region.mjs` NOVERDICT = a SyntaxError (line 186, unescaped single quotes in a single-quoted string; ARBOR's own edit, and its source-only check copy cut the file before that line); fixed in `087b1bf7` (ONE harness file, ONE line, product diff vs `855af766` EMPTY, verified), and I ran that file alone: PASS 14 checks default and the parked leg PASS (run 42938929415).** The pre-sha gate is now standing: `node --check` on every harness and frames `.mjs` the branch changes against `origin/main` (77 files, 0 bad). **T2 = `arbor/r22-ship` @ `087b1bf7`** (pair at the usual seven on `855af766` plus the verified one-line fix).
**Wider notes:** FIX's writing audit (bug #59 family) finished sessions 1 and 2 on Actions only (reader proof 14/14 live in all three themes, 46/46 browserless model; its finds, F1 to F3 and session 2's, went to Fable directly; session 3 dispatched); the `frames.yml` concurrency does not cancel across different refs (INK's and ARBOR's runs ran side by side), unlike `harness.yml`, which still cancels overlapping dispatches, so I still serialise `harness.yml`. **Box:** free, no grant; queued, none starts until Nick says "PC is quiet": ARBOR's three trees first (T0 `881697c8` built; T1 `bc33de6e` needs install and build; T2 `087b1bf7` needs build; main control moved to current `origin/main` and rebuilt at turn time; launcher `arbor-boxrun3.mjs`), then the Corridor's L turn on `8037a9ed`. Nothing merged since L2 (`970b7eaf`); nothing deployed beyond #12n (`a1718101`).

## (257) MERGED: FIX's `helpers-survive` start-race fix (harness only, one file) — bug #47's family; Fable's Nov 10 11:55 pm rulings; ARBOR's T0 rule — no box run — 2026-11-11 (chat 1)
**Fable (Nov 10, 11:55 pm, to chat 1):** AUDIT: FIX's finds are bugs #63 to #67, nothing to merge. INK'S STRAY RED (`helpers-survive.mjs`, parked leg, on `8037a9ed`): re-run that one file alone on INK's tip and on main; green alone on both = a harness miss under load (logged with bug #47's family, output kept, it does not hold the Corridor); red on INK's tip only = INK's; red on main = a main ticket for FIX. ARBOR'S TURN: T1, T2 (`087b1bf7`) and main first; T0 only if T1 carries the slow key (then it runs before the turn closes). Box queue unchanged: ARBOR's turn, then the Corridor's, both on Nick's "PC is quiet" (not yet said; nothing has run on the box since the evening of Nov 9). Back: the re-run's result; the turn's start time once Nick says the word.
**The re-run, single-file, both legs, on Actions:** INK's tip `8037a9ed` (run 42938688033): PASS 4 checks on both legs. **`main` `342df47a` (run 42977127105): default leg PASS 4 checks; PARKED leg NOVERDICT exit=1 in 1 s: RED ON MAIN, so by Fable's rule it is a main ticket for FIX and it does not hold the Corridor.** Cause (read in the file): the scenario's first statement is a raw `app.evalJs('localStorage.setItem("wrizo-first-run-complete","1")')` (about line 18) while the harness hands it a page still on `about:blank`, which throws `SecurityError: Failed to read the 'localStorage' property from 'Window': Access is denied for this document` (`runtime-verify.mjs` `evalJs`, line 445) before any check runs; the same text was in the crash on the Corridor's parked pair leg. **FIX's fix: branch `harness-helpers-survive-start` @ `530e5a61bcc519ede364c0236da40da531cad174` (from `main` `342df47a`, one file, 3 added lines, `apps/desktop/scripts/harness/helpers-survive.mjs`): the scenario polls `location.origin` (up to 10 s) until it is an http(s) origin before its first storage touch; the line that stood first follows unchanged; product diff EMPTY; `node --check` ok.** **Verification: four sequential single-file dispatches (runs 42977583993, 42977803120, 42978041053, 42978308034), both legs each: 8 of 8 leg runs PASS 4 checks (12 to 16 s each)** (the failure had been about 1 launch in 5 on the parked leg; eight clean leg runs are not proof of a zero rate, but the cause is read in the source and the wait removes it). **Merged `--no-ff` to `main`** (harness only, no app file); evidence below. **FIX's census (not fixed, per Fable's order; a text scan, not a run, none known red): of 205 harness files that use `withHarness`, 0 have a raw `localStorage` eval as the very first statement (`helpers-survive` was the one such file); by a looser test (a `localStorage` eval before any navigation in the scenario) 15 more carry the same exposure: ab2, bg1, board-context-menu, font-span, fx1, fx4, in-app-copy-format, item112a, item138, item163, item84b, page-templates, polish10-size, pw2, theme-picker; Fable decides whether they get the same wait.**
**ARBOR's launcher (`arbor-boxrun3.mjs`) now applies Fable's T0 rule in code, never by hand:** order: pin probe, main x3 (RL_REF), 5 rounds each of T1 (`bc33de6e`) and T2 (`087b1bf7`) by day in rotating order with a main bracket, THE T0 RULE, T0 (`881697c8`) x5 each followed by a main only if the rule fires, swap on T2 (W9d + W9d-M), pin probe again; T1 carries the slow key if ANY of its five runs has (a) an A+L FAIL, (b) a control-fast max over 50 ms in any attempt, or (c) no readable result; the log line names the run and the reason or says "T0 not run"; simulated offline on five cases (all clean: no T0; one A+L FAIL at 63.6: T0; one fast max of 51: T0; one run missing: T0; a max of exactly 50: no T0); `node --check` clean; the tree check still requires all four trees at their shas, clean and built; T0 is already built, so it costs no second turn.
Evidence: `docs/evidence/box-logs/actions-helpers-survive/` (the main parked-leg lines and the Corridor pair's crash output; text, scanned clean). **Box:** free, no grant; queued for Nick's "PC is quiet": ARBOR's turn first (builds first: T1 install and build, T2 build, main control to current `origin/main`), then the Corridor's L turn on `8037a9ed`. Nothing deployed beyond #12n (`a1718101`).

## (258) MERGED: FIX's #68 (one shared start-race wait in `withHarness`); the Corridor's tip takes main (`94039711`) with its own verdict; ARBOR's night-open label frames; Fable's Nov 11 12:45 am rulings — no box run — 2026-11-11 (chat 1)
**Fable (Nov 11, 12:45 am, to chat 1): the `helpers-survive` fix on `main` `47f29854` ACCEPTED; the Corridor's stray red is closed (bug #68 in his list). RULED, the 15 exposed files: FIX fixes all 15 in one harness-only branch through one shared wait, product diff empty; each file runs alone on both legs before chat 1 merges. THE CORRIDOR: the Wrizors PASS `r3-b` and `r3-c` and Fable accepts it; INK takes main into its tip so it carries the fix; chat 1 says by the train's usual rule whether that merge needs a fresh pair; its box turn follows ARBOR's. ARBOR needs one more frames run on Actions (night, a drawer open, the product and the label mutant), run when ARBOR asks, not holding the box turn. ARBOR's launcher and T0 rule accepted. Back: item 3's answer, and the box turn's start time once Nick says "PC is quiet" (not yet said).**
**THE CORRIDOR: the merge of `main` into the tip needs NO fresh pair.** INK merged (no rebase) `origin/main` `47f29854` into `8037a9ed`: **new tip `flux3/s4-corridor-r2` @ `940397113fb3c2e3aa4e1efe2c46524c769433c4`** (merge commit; tree `bb7e037f`). Verified: the product diff (`apps/desktop/src`) against `8037a9ed` is EMPTY; outside `docs/` the merge brings exactly two files, FIX's `helpers-survive.mjs` start-race fix (+3) and `.github/workflows/writing-audit.yml` (+157, new on main, never run by the harness); the merge base with main is `ba8d8c78` and main had no `src` change since. So the pair on `8037a9ed` (the usual seven, entry 256) stands for the product. By the train's usual rule I ran the Corridor's own files alone on the merged tip, both legs, one dispatch (run 42983189115, 08:00Z to 08:04Z): **`flux3-s4b-l1` PASS (50 renders), `flux3-s4b-l2` PASS (5 renders), `flux3-s4c` PASS, `helpers-survive` PASS 4 checks: 4 of 4 files on BOTH legs.** **The Corridor's final tip for its box turn is `940397113fb3c2e3aa4e1efe2c46524c769433c4`.** INK's honest risk stands: `background-clip: text` may cost per key; the box turn's L (both readings, both legs, main bracket) is the judge, behind ARBOR's turn and Nick's "PC is quiet".
**FIX's #68 (`harness-68-start-race` @ `9d962ef1c7dc133b30b9bdacff57cd3044a72123`, from main `47f29854`): ONE file, +4 lines, `apps/desktop/scripts/runtime-verify.mjs`: inside `withHarness`, after the helpers are injected and before the scenario starts, it waits (up to 10 s, returning at once when already there) for `location.origin` to be an http(s) origin, so every scenario starts on the app's own origin (the 16 files that could hit the `about:blank` `localStorage` SecurityError, `helpers-survive` and the 15 FIX listed, share one wait instead of 15 per-file edits).** FIX's gates: product diff empty, `seed-guard` 36/36, `url-search-optin-unit` 9/9, the 15 exposed files (ab2, bg1, board-context-menu, font-span, fx1, fx4, in-app-copy-format, item112a, item138, item163, item84b, page-templates, polish10-size, pw2, theme-picker) on both legs, 12 shards (run 42983479748): 15/15 OK default and 15/15 OK parked. **Because `runtime-verify.mjs` is the launcher EVERY harness file runs through, I did not accept the per-file run alone: a FULL PAIR on that sha (run 42984287596, 8 shards, both legs, 08:05Z to 08:29Z): 244/251 on BOTH legs, and the non-OK files are exactly the usual seven.** Merged `--no-ff` to `main` (one file; `node --check` ok; product diff empty). One caution recorded: a race at about 1 launch in 5 cannot be proved gone by one clean pass; the reading of the source is the proof (the page is checked before the first storage touch), and any new `SecurityError: ... localStorage` NOVERDICT on any leg reopens it.
**ARBOR (`arbor/r22-ship` @ `82f4bed29ad25db9c2250249c646e5580a3bcd71`; product diff against T2 `087b1bf7` EMPTY, one frames file `arbor2-r23.mjs`):** frames run **42984282707** (screens `r23-labels-night-open`, `r23-labels-night-open-mutant`, 1366; inputs: `screens_file`, `screens`, `widths`): **PASS in both tones: night, drawer open, the active "Journal" at weight 500 = 4.78:1, the lowest label Settings 4.68; the mutant (items 8 and 9 undone: WORDS `#6B5F4E`, the active label in the global colour at weight 400) LANDED and RED: Journal at weight 400 = 4.26 by night and 4.39 by day, WORDS 4.13 on the light page**; Fable had found `r23-labels-mutant`'s frame identical to the product's (it recoloured only WORDS and removed its own style before the closing shot); each new screen now ENDS night with the drawer open so the shot pictures what it judges; four frames with distinct md5s at `F:\wrizo-work\arbor-ship-frames\r23-for-wrizors\82f4bed2-night-open\`. **T2 in ARBOR's launcher = `82f4bed2`** (the ship worktree's tip, the same product as `087b1bf7`; the tree check matches HEAD).
**FIX's writing audit (sessions 3 and 4, Actions only, its own `writing-audit-*` group; bugs #63 to #67 per Fable):** sessions 3 and 4 finished (random writer; Free Write, card text, titles, Arbor random); finds went to Fable first, including one that loses a writer's text (a board name over 60 characters shown cut at 60 whose rename box opens on the cut name, so a second rename drops the tail); FIX's note that dispatches sharing a `ref` input share a concurrency group and cancel each other (it now gives each parallel dispatch a distinct ref) matches the harness workflow's group; the report is `F:\wrizo-work\AUDIT-writing\report.md`.
Evidence: `docs/evidence/box-logs/actions-68-and-corridor-merge/` (the #68 pair summary and the merged-tip run's verdict lines; text, scanned clean). **Box:** free, no grant; queued for Nick's "PC is quiet": ARBOR's turn first (T1 `bc33de6e`, T2 `82f4bed2`, main, T0 `881697c8` only by the rule), then the Corridor's L turn on `94039711`. Nothing deployed beyond #12n (`a1718101`).

## (259) ARBOR'S THREE-TREE BOX TURN (first box run since the Nov 9 evening): main and T1 CLEAN; T2 (the ship) carries a tail — one red run and two void-heavy runs; T0 not run by the rule; swap W8b red — NOT cleared — 2026-11-11 (chat 1)
**Nick said "PC is quiet" (09:58Z true UTC; Fable's order Nov 10, 1:45 and 11:55 pm: ARBOR's turn first, then the Corridor's).** Builds first, as non-timing work (ARBOR 09:58:42Z to 09:59:13Z; INK prepped its Corridor and control trees in the same window), then my fresh read at 09:59:41Z (grant absent, no Wow, OBS or streaming, CPU 0% x6, 0 harness browsers, no build or run node, play-server ports closed; the two long-idle node processes, `machina2-play` and machina-mockup's dev server, present on every earlier turn) and my "ARBOR GO". **Turn 10:00:05Z to 10:42:31Z true UTC (about 42 minutes), `arbor-boxrun3.mjs 82f4bed2 31a69f23 881697c8 bc33de6e`:** T2 = `arbor/r22-ship` @ `82f4bed2` (`index-CO0fJNq-.js`; same product as `087b1bf7`), main control `31a69f23` (`index-B9fpcTSq.js`), T1 = `bc33de6e` (the caret with the old pergola; `index-B1u4JCOf.js`), T0 = `881697c8` (pre-caret; built, conditional); all four trees checked at their shas, clean and built before the first step. Released by token; grant absent after; Wow and OBS checked before every step; not void. Log: `F:\wrizo-work\arbor-turn3-1000Z\turn.log.txt`.
**Per-run lines (rhizome-latency by day, 25 checks, interleaved with the main bracket):** **main x8, all PASS (17 checks), 0 voided measurements of 1 every run, control-fast max 33.2 to 34.2 ms.** **T1 (caret, old pergola) x5, all PASS, A+L PASS, 0/1 voids every run, control-fast max 36.7 / 47.3 / 35.5 / 39.1 / 36.5.** **T2 (the ship) x5: runs 1, 3 and 5 PASS with 0/1 voids (fast max 45.5 / 43.9 / 50.0); run 2 FAILED 1/25 (B2 "main-thread time per key inside the flash": the flash median 28.6 ms against the control's 21.0, 7.6 ms over the 4 ms budget, p95 45.1, max 53.3) with 3 of 4 measurements voided (control-fast max 50.2 / 70.1 / 51.8 / 39.3); run 4 PASSED but with 2 of 4 measurements voided (fast max 51.4 / 41.7 / 47.3 / 49.4); A+L PASS in all five, no slow key listed in any run.** **THE T0 RULE (Fable's, applied by the launcher's code, not by hand): "T1 does NOT carry the slow key (no A+L FAIL, no control-fast max over 50 ms, all five readable): T0 not run."** **So, by Fable's own reading of the plan ("if only T2 carries the tail, look at how the larger shade leaves on her first keys: a cut, or one flat layer; the look at rest stays"): the caret (T1) is clean; the tail is T2's, the tree with the pergola at 1.5x, brown B and the 2.0% page shade; the 63.6 ms key of Nov 10 did not recur (0 of 4000 long-burst keys over 50 ms on any tree in this turn), but T2 shows the one B2 red (the flash's cost per key) and a higher void rate (5 of 8 voided measurements in two runs) than T1 and main (0).** The tail is for ARBOR to explain with Fable's pointer (how the larger shade leaves on her first keys) before it is called cleared; I am not calling the red variance (it is B2, a cost reading, 7.6 ms over its budget in a run where the control was also loud).
**`arbor2-swap` on T2 (W9d + W9d-M, the Nov 7 ruling's design): FAIL 1/11, the one red is W8b ("the flash copy's pre-rendered mask in use, its difference from the SVG mask within twice the accepted 0.02% (the walk judges the look)")**; the W9d and W9d-M lines passed; W8b is a pixel-difference check on the flash copy's mask against the SVG mask, not a timing one. Pin probes before and after: PASS.
**ARBOR's account (its words, after the turn; it agrees with the numbers above):** pins PASS 6/6 before and after; RL_REF from main x3 = {c 3.3, p95 17.8, c2 1.2}; main 8 runs 0/8 voids; T1 5 runs 0/5 attempts voided, A+L PASS 5/5 with 0 of 2000 keys over 50 ms (rest max 34.5 to 42.5), B2 PASS 5/5 (flash median 22 to 23 against the control's 20 to 21); **T2 5 runs: 5 of 13 attempts VOIDED, A+L PASS 5/5 with 0 of 2000 keys over 50 ms (rest max 34.4 to 38.7), B2 FAIL 1/5 in the stall-heavy run 2 (its last measurement; the other four T2 B2 medians 22.5 / 21.4 / 23.2 / 23.1); the 63.6 ms key of Nov 10 was NOT reproduced on any tree.** Classification (never "flake"): (1) T2's control-key tail and voids: the same box, interleaved, with T1 at 0/5 and main at 0/8, so the signal is in T2's tree, not the box; the medians are unchanged (about 20 on both), only the tail grew; suspects are the T1 to T2 product changes (pergola 1.5x, brown B, the 4b scroll reveal, page shade 2.0%, labels and the 500 fonts); not attributed yet: it needs a BISECT turn with a mid tree at `50f051e2` (the Nov 10 builds) between T1 and T2; (2) B2's one red sits inside that same stall window and is counted with (1); (3) swap W8b creeps up across the trees (0.0045% in turn 1 at 06:18Z, 0.0382% in turn 2 at 08:51Z, 0.0421% now: 530 px over, max 223) toward its 0.04% bar (twice 0.02%) and is not attributed; ARBOR won't guess the mechanism. Both reds go to Fable today; ARBOR suggests the next turn: T1, a mid tree at `50f051e2` and T2, interleaved with main (my call on the grant; it needs Fable's word on whether the ship is held for it).
Evidence: `docs/evidence/box-logs/arbor-turn3-82f4bed2/` (the turn log with the per-run void counts, every step's output, the failing t2-day-2 and swap outputs; text, scanned clean). **Box:** at 10:43:19Z free, no grant (fresh read: CPU 0% x6, 0 harness browsers, no build or run node, ports closed); INK's Corridor L turn on `94039711` took it at once (go given 10:43Z, control at origin/main `31a69f23`, plan: control-before, Corridor default, parked, control-after). Nothing merged; nothing deployed beyond #12n (`a1718101`).

## (260) MERGED: INK's Flux S4 CORRIDOR (`flux3/s4-corridor-r2` @ `94039711`), behind `?flux3=1` — the box turn is GREEN on L, both readings, both legs — 2026-11-11 (chat 1)
**Conditions (Fable, Nov 9 10:10 pm, reshaped by his Nov 10 rulings: the veil mask does not ship, design A withdrawn on Nick's "I don't want the dark box", the r3 build accepted after the Wrizors passed `r3-b` and `r3-c`; Nov 11 12:45 am: its box turn follows ARBOR's):** (1) a box turn on that tip green, L included (both readings, 6+ rounds, both legs, main bracket before and after): **MET (below)**; (2) the pair shows only the usual seven: **MET** on `8037a9ed` (run 42932153349: default 246/253 = the usual seven; parked 245/253 = the usual seven plus a `helpers-survive` start-race crash, which was RED ON MAIN too, bug #68, and is fixed on main, entry 258); the tip `94039711` is `8037a9ed` plus a merge of main `47f29854` (product diff EMPTY; adds FIX's `helpers-survive` fix and `writing-audit.yml`), and its own four files (`flux3-s4b-l1`, `flux3-s4b-l2`, `flux3-s4c`, `helpers-survive`) are green alone on both legs (run 42983189115, entry 258); (3) the checks cover the X's hint "Unplug (Esc)" and focus ring, the idle line's switch and its two rules, and "no visible Flux string contains jack": **in the 80 checks that pass on both legs**; (4) the Wrizors' verdict: **PASS on `r3-b` and `r3-c`**, accepted by Fable (Nov 11, 12:45 am).
**The box turn, 10:43:49Z to 11:18:07Z true UTC (INK, about 34 min), after my "INK GO" on a fresh read (10:43:19Z: grant absent, no Wow, OBS or streaming, CPU 0% x6, 0 harness browsers, no build or run node, ports closed; Nick off games):** Corridor `94039711` (clean, `index-H13tydK-.js`; dist built from it, with `background-clip: text` and the new dim) against the control `INK-maincontrol` @ `origin/main` `31a69f23` (clean, `index-B9fpcTSq.js`); both `--no-rebuild`, stamped CLEAN; `box-take` with `--holder-pid`, released by token in `finally`, grant absent after; harness browsers 0 at start and end; Wow and OBS checked before every step; not void. Log: `F:\wrizo-work\INK-corridor-r3-turn-out\launcher.log.txt`. **Result: ALL GREEN: control-before `l-method.mjs` PASS 3; `flux3-s4c.mjs` default PASS 80 checks (728 s); parked PASS 80 checks (727 s), 0 FAIL (the box runs the L checks too, 80 against Actions' 76); control-after PASS 3.** **L (J = the Corridor, C = the control; median / p95 / max, ms): DEFAULT leg: clock J 26.1 against C 25.8+1.0, p95 33.3 against 32.9+1.3, max 39.7 against 100; cost J 15.7 against 15.2+1.7, p95 38.3 against 37.2+22. PARKED leg: clock J 25.8 against C 25.2+1.1, p95 32.9 against 32.2+1.6, max 39.2; cost J 16.2 against 14.5+2.7, p95 36.3 against 34.1+17.3.** The method: the control against itself GREEN in all four places (clock median / p95: control-before 25.8 / 32.5, in-leg default 25.2 / 32.2, in-leg parked 25.9 / 32.7, control-after 25.6 / 32.8); the +5 ms and +10 ms mutants RED on cost on both legs (landed: cost median 19.8 to 20.0 and 29.7 to 30.8 against C about 15). **The tightest margins, honestly: clock p95 on the default leg (+0.4 against a 1.3 spread) and cost median on the parked leg (+1.7 against a 2.7 spread); every J sits within the control's own spread, none over. `background-clip: text` costs the box no measurable latency, the risk INK named is answered by the box.** (The earlier reds in this arc, the mask's +5.5 ms in entry 245 and `background-clip`'s unmeasured risk in entry 252, are closed.)
**MERGED `--no-ff` into `main`** (Fable's pre-cleared route: behind `?flux3=1`, nothing changes with the flag off). Browserless on the tip (worktree `F:\wrizo-work\chat1-train-corridor`, branch `chat1/train-corridor`): tsc desktop and server exit 0; `seed-guard` PASS 36; `c13-standing` PASS (11 green, 0 pending); `th-machina-source` PASS 94. The merged `apps` tree differs from the tip's by exactly four lines, #68's shared wait in `runtime-verify.mjs` (landed on main after INK took its merge; harness only); the product (`apps/desktop/src`) is byte-identical to the tip. 24 files, 2019 insertions: the Corridor (`FluxCorridor`, `FluxJackedIn`, `FluxJackedHints`, `jackIn`, the block caret, `flux-v3.css`, the lexicon keys `flux3JackedExit` / `Nudge` / `Leave` in `terms.ts`, `canonical/chrome.ts` and `c13-10c-new.txt`, the harness and frames files). **Nothing to deploy now; nothing deployed beyond #12n (`a1718101`).** Evidence: `docs/evidence/box-logs/ink-corridor-r3-94039711/` (launcher log and the four step outputs; text, scanned clean) and the browserless logs there.
**State:** L1, L2 and the Corridor are now on `main` behind `?flux3=1`. **Open:** ARBOR's ship (`82f4bed2`): T2 carries a tail (entry 259; a bisect turn at `50f051e2` proposed; Fable's call); INK's `flux3-latency` timing-lines change (bug #47 reopened, box-only on Actions; cut from `main`, after the Corridor's turn: now), the Rack-to-Drive word branch (later), bug #57 (`bug57-live-board-links`, the colours ruled: dark rest `#3A8FA5`, light rest `#35859E`, selected `#00719C`) and the two #57 shots for Nick; FIX's audit (bugs #63 to #67). **Box:** free, no grant after 11:18:07Z.

## (261) MERGED: INK's bug #47 (`flux3-latency`'s timing lines box-only on Actions); bug #57 (the live board links) built and green on Actions, frames need a re-shoot — 2026-11-11 (chat 1)
**Bug #47 (Fable, Nov 10: the instrument is fixed, not waved; the `flux3-latency` timing lines become box-only: on Actions they print for information and gate nothing; its other lines keep gating). INK's branch `bug47-latency-timing-box-only` @ `c31a7d7f035261ee402e26f9ec863abe4b13c859` (cut from `main` `d60c873d`; harness only; `apps/desktop/src` diff EMPTY; three files: `lib/timing-gate.mjs` (new, 8 lines), `flux3-latency.mjs` (+14 / -3), `flux3-latency-gate.mjs` (new, browserless)).** WHAT: the timing lines are L, P3b (the frames-in-time floor) and the L half of MUT-b; on the box they gate exactly as before; when `GITHUB_ACTIONS` is `true` they print "[INFORMATION on Actions: the measure PASSED / did NOT pass; this line gates nothing here]" (plus an INFO line with the detail when it would have failed); everything else keeps gating on both machines (P1, P2, P2b, P4, P5, P6, D2, the MUT premise, B, and MUT-b's D2 half). **INK's proof (browserless): `flux3-latency-gate.mjs` PASS 11/11 (G1 the box gates, G2 Actions gates nothing but still reports what it measured, G3 the machine is read from `GITHUB_ACTIONS === 'true'`, G4 routing pins, G5 wiring) with SIX mutants all landed and red (gate ignores the machine, gate always gates, machine test dropped, L routed back through `ok()`, D2 routed through `timing()`, MUT-b loses its box half).** **My run on Actions, both legs (run 43011515743): `flux3-latency-gate.mjs` PASS 11 checks, `flux3-latency.mjs` PASS 15 checks, on default and parked; `node --check` ok on the three files.** INK's judgement call, recorded: P3b counted as a timing line (it floors frames per 1.5 s and had been parked once for runner fps); it is one word to put back, Fable's call. **MERGED `--no-ff` to `main`** (no shared launcher or workflow touched, so no full pair); the pair stops being exposed to this file's load margin (bug #47's five misses, entries 221, 239, 253 and the family). The box still gates the timing lines, which stay on the box-only side of the law (`ci-box-only` need not list it: the file runs on Actions with its other lines gating).
**Bug #57 (Fable, Nov 10: live Flux's board links under 3:1 are bug #57; Nick approved the colours, Flux spec §4 "Link colours", draft 27; INK's branch, live-only, no flag, after the Corridor's box turn).** INK's branch `bug57-live-board-links` @ `5b8d02ee6c41e0b5d01d7cd9fada224378360e31` (cut from `main` `d60c873d`; 3 files, 161 added lines: `src/styles/06-flux-v2.css` (+8, four rules, all under `[data-theme='flux']`), the harness `bug57-live-board-links.mjs` (new) and the frames `bug57-links.mjs` (new)). THE CHANGE: Flux draws a live link in dark resting `#3A8FA5`, selected `#00C2FF`; light resting `#35859E`, selected `#00719C`, at OPACITY 1 (a 1 px line at .9 mixes with the board, so the drawn colour would not be the approved one); Arbor keeps its brass (the rules are Flux-scoped, pinned by a check). **TWO FACTS INK RAISED, for Fable: (a) the ruling said "selected `#00C2FF` unchanged", but in source the live link was brass `#ff9800` in EVERY state and theme (`stroke: var(--brass)`), so dark selected is a CHANGE (orange to `#00C2FF`; dark rest also orange to `#3A8FA5`), which is what Nick's approved colours imply; (b) the thread-drag preview arm (`.board-connect-arm`) is a different mark and was left brass; whether Nick wants it blue too is not ruled.** THE CHECK: `LINK-COLOUR` (computed stroke = the approved colour, opacity 1) and `LINK-PIXELS` (read from DRAWN pixels on the line's centre: the strip across the vertical line, drawn colour = board + strip sum / stroke width, so it does not depend on where the 1 px falls; must match the approved colour within 10 and stand at least 3:1 on its board) for all four of dark/light x resting/selected; `LINK-LIVE` (flux theme, no `?flux3`), `LINK-SCOPE`, `MUT-LINK-OLD` (the old brass at .9 forced: both readers must go red in all four) and `MUT-LINK-LAW` (synthetic bad values); the fixture is measurement D's. **My run on Actions (harness run 43012369109, `bug57-live-board-links.mjs` alone, both legs): PASS 12 checks on default and parked** (its first browser run, no calibration needed). **Frames for Nick (run 43012372823, success: `F:\wrizo-work\chat1-57-frames\frames`, flux light and dark, resting and selected, 1366): I looked at two of the four: the link reads as intended (a thin blue vertical at the cards' right edge, a bright blue when selected), BUT `link-selected__flux-dark` carries a stray ORANGE DIAGONAL line from the top-left corner (under the WRIZO mark) to Card A's port: the connect-mode preview arm, drawn from a pointer parked at (0, 0), a fixture artefact that would put an orange line in the very picture meant to show the blue link; the light resting frame also shows the orange port dot at the card corner.** I asked INK to fix the FRAMES script (frames-only: park the pointer inside the board away from the cards, or leave connection mode after selecting) and re-shoot; the preview-arm colour question goes to Fable and Nick with the picture. **#57 is a live product CSS change: it needs a FULL PAIR on its final sha before it is called ready, and it rides the next deploy (Fable); not merged.**
**State:** `main` is `db5afc03` after the #47 merge plus this entry; L1, L2, the Corridor and #47 are on `main`; nothing deployed beyond #12n (`a1718101`). **Open:** ARBOR's ship `82f4bed2` (T2's tail: Fable's call on a bisect turn at `50f051e2`), #57's frames re-shoot and full pair, the Rack-to-Drive word branch (INK, after, when the Wrizors' strings arrive), FIX's audit bugs (#63 to #67), `main`'s ledger only. **Box:** free, no grant.

## (262) ARBOR's BISECT TURN 4 (T1, MID `50f051e2`, T2): the B2 red and the A+L red both appear at MID, none at T1; W8b moves between turns; MY OWN ERROR (35 s of local CPU inside the turn); MERGED: INK's bug #57 (rides the next deploy) — 2026-11-11 (chat 1)
**Fable (Nov 11, 7:50 am local): the Corridor's L turn already ran (entry 260); ARBOR's bisect turn is GO: T1, `50f051e2`, T2, interleaved with main, same launcher, W8b read on every tree; ARBOR may run up to two more bisect turns without asking Fable, naming each middle tree to me; BOTH of T2's reds STAND (the control-key tail; W8b 0.0421% against 0.04%): Arbor does not ship on `82f4bed2`, no bar moves; #47 accepted (P3b included); #57: the armed port dot and the drag arm STAY brass (her act), the tip stays `25789ab3`, full pair, rides the next deploy; and a one-line question: how many steps #13 has left and which lane holds it** (answered to Fable: steps 1 to 11 merged by Nov 6; left: step 12 (12a legacy screens, 12b testament and nudges, 12c Library slot, 12d fragments code; no branches cut on origin), 13 (captures layout), 14 (parked archive), 15 (the train and deploy, mine); POLISH holds 12 to 14 under the brief, "lanes as proposed", unconfirmed since).
**ARBOR named the middle tree before building it: MID = `50f051e2` at `F:\wrizo-work\arbor-mid`** (of the 9 product commits from T1 `bc33de6e` to T2 `82f4bed2`, the one big one: the Nov 10 builds in one commit: brown B tokens, the pergola's 1.5x placement (a transform INSIDE the blurred group, so the blur filter's region grows about 2.25x in area), and the 4b scroll reveal (document-level capture scroll and pointermove listeners); MID to T2 are small things: the drawer ground, the page's shade share 3.4 to 2.0%, the day logo, labels, a 500 Alegreya cut). MID built 14:44:56Z to 14:45:05Z (install `--frozen-lockfile` and `build:web`, `index-DAvQg2uc.js`); main control kept at `31a69f23` (`index-B9fpcTSq.js`, turn 3's reference: the 20 src files that moved since include nine non-flux ones, DeskInstrument, ModeStage, PageEditor, fontRoster, lexicon, pageDefaults, themePrefs, unbornPage, so moving it would not have been comparable; my first reason for keeping it was wrong, ARBOR's is right). My fresh read **14:54:58Z** (grant absent, no Wow, OBS or streaming, the Battle.net launcher idle and no game, CPU 0% x6, 0 harness browsers, no build or run node, ports closed) and "ARBOR GO". **Turn 14:55:22Z to 15:55:50Z true UTC (60 minutes), `arbor-boxrun4.mjs 82f4bed2 31a69f23 50f051e2 bc33de6e`; released by token; grant absent after; not void; log `F:\wrizo-work\arbor-turn4-1455Z\turn.log.txt`.**
**MY OWN ERROR, recorded: at 15:06:00Z to about 15:06:35Z (file birth times: the worktree at 08:06:00 local, `install.txt` 15:06:01Z, `tsc-desktop` 15:06:06Z, the last guard 15:06:32Z) I ran my train guards for bug #57 (a worktree, a trial merge, `pnpm install --frozen-lockfile`, tsc desktop and server, seed-guard, c13-standing, th-machina-source) on the SAME machine inside ARBOR's timing turn, breaking the rule I had given every lane (no install, build or tsc during a timing turn).** I disclosed it to ARBOR at once; my first message guessed the window as 15:02 to 15:06Z from the time I wrote it, and I corrected it with the hard stamps (35 seconds, not four minutes; the install was a cache hit). ARBOR left the turn running and judges per ATTEMPT: any attempt overlapping 15:06:00 to 15:06:35Z is compromised, the others stand; the first rounds' void-heavy `t2-day-1` (3 of 4 attempts voided) mostly ran before my work and is not blamed on it. **From now on a lane's or my own browserless guards run only before the go or after the release, never inside a turn; I will say so in every go.**
**RESULTS (rhizome-latency by day, interleaved with the main bracket; ARBOR's per-tree lines, written by the code): T1 `bc33de6e`: voids 1 of 8 attempts, control-fast max worst 48.8, A+L FAIL 0 of 5, unreadable 0. MID `50f051e2`: voids 0 of 6 attempts, control-fast max worst 47.7, A+L FAIL 1 of 5 (`mid-day-2`: 2 keys over 50 ms, key 107 at 53.8 and key 109 at 52.2), unreadable 0; and `mid-day-5` FAILED B2 (flash median 31.8 ms against the control's 20.5, bar 4 ms). T2 `82f4bed2`: voids 4 of 10 attempts (`t2-day-1` 3 of 4, `t2-day-5` 1 of 3, fast max up to 56.1), control-fast max worst 56.1, A+L FAIL 0 of 5, unreadable 0.** main: 0 voids in every bracket run (fast max about 33 to 35). **My reading: the B2 red (the flash's cost per key) now appears at MID (turn 4) and at T2 (turn 3's `t2-day-2`), never at T1 in ten runs across the two turns; the A+L tail (two keys over 50 ms) appeared at MID; the voids are T2's, and one at T1. So the tail first appears in `50f051e2`, the Nov 10 builds (pergola 1.5x placement, brown B, the 4b scroll reveal), not in the caret (T1 is clean in both turns); that is Fable's pointer and ARBOR's next split: `50f051e2` itself, pergola placement against scroll reveal; ARBOR names that tree to me before building it.** (Timing remains a distribution: a single A+L FAIL and a single B2 FAIL per five runs each, none a repeating one.)
**W8b (`arbor2-swap`, the flash copy's pre-rendered mask against the SVG mask, bar twice 0.02% = 0.04%): T1 0.0037% (46 px over, max 56), MID 0.0331% (417 px over, max 222), T2 0.0122% (154 px over, max 44): all three PASS this turn. Across the turns, T2 has read 0.0045 (turn 1), 0.0382 (turn 2), 0.0421 (turn 3, red) and 0.0122 (turn 4): it is NOT a monotonic creep; the same product reads between 0.0045 and 0.0421, so the check's number varies run to run; the bar still stands (Fable: no bar moves), and the attribution (what makes the mask differ by 530 px in one run and 154 in another) is ARBOR's to find.** The other `arbor2-swap` checks fail on T1 (2 of 10: the W9d design is on T2 only), and each tree's swap run exited 1 on checks other than W8b; ARBOR owns those lines.
**MERGED: INK's bug #57 (`bug57-live-board-links` @ `25789ab379834e6b7af2c7f4c8cc47f9dc7bf4ef`).** Conditions: the full pair (run 43041215825, 8 shards, both legs, 14:43Z to 15:05Z): **246/253 on BOTH legs, only the usual seven non-OK**; the harness alone green on both legs (12 checks, run 43012369109); frames (run 43012921400, `F:\wrizo-work\chat1-57-frames2\frames`: the stray orange preview arm gone, the blue link as approved, the armed port dot stays brass by Fable's ruling). Browserless on the trial merge of the branch on `main` (worktree `F:\wrizo-work\chat1-train-57`, tree `11c661b7`, equal to the merged tree): tsc desktop and server exit 0; `seed-guard` PASS 36; `c13-standing` PASS 11; `th-machina-source` PASS 94 (the run my error above refers to). **Merged `--no-ff` into `main`; it is a LIVE (no flag) Flux-scoped CSS change (four rules under `[data-theme='flux']`), so it rides the next deploy; nothing is deployed beyond #12n (`a1718101`).**
**INK's drive word (`flux-drive-word` @ `5161a5dc77de1ea6df8e34ca630d03237538f11f`, cut from `main` `413d34ba`), in progress:** Flux's drawer noun becomes Drive/Drives through the lexicon (19 Flux overrides, the first drive "New Drive", the rail door "Orphans" via `pageHomeLoose`, the hint words from the noun table), `c13-10c-lexicon` gets a standing-word-changes file (19 cells), 19 assertions the word falsifies parked verbatim with successors; Actions files alone on both legs (run 43044999809): `flux-v2` 159, `flux3-s4b-l2` 22, `th2` 46 all PASS; rail frames (run 43043199227, `F:\wrizo-work\INK-drive-rail-frames\frames`) for the Wrizors; **the full pair dispatched (run 43046761185, 15:17Z), its verdict in the next entry**; two knock-ons for Fable and the Wrizors: `pageHomeLoose` is also the loose page's breadcrumb label (it now reads "Orphans / The first page of the Journal."), and there is no RACK zoom-level string in the code to rename.
Evidence: `docs/evidence/box-logs/arbor-turn4-82f4bed2/` (the turn log with the per-tree and W8b lines, the step outputs; text) and `docs/evidence/box-logs/actions-57/` (the #57 pair summary and the browserless logs). **Box:** free, no grant after 15:55:50Z. Nothing deployed beyond #12n.

## (263) CORRECTION to (262): ARBOR's counts put the VOID tail at T2, not at MID; W8b is bimodal on the same build; the next bisect is MID2 `609e955e` — 2026-11-11 (chat 1)
**ARBOR's end-of-turn account for bisect turn 4 (14:55:22Z to 15:55:50Z), which corrects my reading in entry 262:** the per-attempt stamps were not recorded by RL-RAW, so ARBOR placed `t2-day-1`'s attempts by run timing (an ESTIMATE, not a stamp: 341 s, 4 attempts of about 70 s after setup) against my 15:06:00Z to 15:06:35Z window: attempt 1 (void, control-fast max 50.1) clean; attempts 2 (56.1) and 3 (52.4) POSSIBLY COMPROMISED; attempt 4 (45.9) clean; `main-4` (started 15:09:31Z) and every other run clean. Per tree, with clean counts: T1 `bc33de6e`: voids 1/8 (`t1-day-4` attempt 1; its control-fast max was 43.5, so a different control measure voided it), worst control-fast 48.8, A+L FAIL 0/5, B2 PASS 5/5; MID `50f051e2`: voids 0/6, worst 47.7, A+L FAIL 1/5 (`mid-day-2`: 2 of 400 keys over 50, at 53.8 and 52.2), B2 FAIL 1/5 (`mid-day-5`: flash median 31.8 against the control's 20.5); T2 `82f4bed2`: voids 4/10 of which 2/8 count as clean (`t2-day-1` attempt 1 at 50.1; `t2-day-5` attempt 1 at 50.6), plus the two possibly compromised; worst clean 50.6; A+L FAIL 0/5; B2 PASS 5/5. W8b: T1 PASS 0.0037% (max 56), MID PASS 0.0331% (max 222), T2 PASS 0.0122% (max 44); swap on T2: 11/11 PASS (W9d and W9d-M too); T1 and MID swap read W9c/W10c red on their own old copies (the premise parked on the ship in `1f73f22f`; not evidence). **ARBOR's reading across turns 3 and 4 (which I adopt over mine):** (1) THE VOID TAIL is T2's and NOT MID's: voids T2 7 to 9 of 21 to 23 attempts, T1 1 of 13, MID 0 of 6; MID contains the 1.5x pergola and the scroll reveal, so both Fable's pointer and ARBOR's own guess are contradicted for the voids; the cause sits between `50f051e2` and `82f4bed2` (drawer colour, the page's shade share 3.4% to 2.0%, the day logo, the labels' colour, weight 500 and its cut, the `@supports` unwrap), with no per-key mechanism named in any of them; (2) the A+L slow keys and B2 are NOT T2's: A+L 0 of 10 on T2 over two turns, seen on MID (turn 4) and on T1's product (turn 2's 63.6 ms, on `d0bdeff5`, a harness-only change over T1); B2: T2 once (turn 3), MID once (turn 4); they hit every Arbor tree sporadically, a STANDING FINDING about the flag page on this box, for Fable, not a T2 red; (3) **W8b IS BIMODAL ON THE SAME BUILD: T2 read 0.0421% (max 223) in turn 3 and 0.0122% (max 44) in turn 4; a region about 220 levels off shows up in some runs (turn 2, turn 3's T2, turn 4's MID) and not others (turn 1, turn 4's T1 and T2): it is not a property of the tree** (ARBOR will save the two shots, `ARBOR_SHOTS`, per tree to see the region). The sample sizes stay small (MID has 6 attempts; the voids are 4 per 10), and the reading is a distribution, not a proof. **For Fable: his Nov 11 ruling that both of T2's reds STAND (the control-key tail; W8b 0.0421% against 0.04%) stands on his word, and this account changes the evidence under the second one: W8b on T2 reads 0.0122% in turn 4 and the check is bimodal on one build; his call whether a bimodal check is a red on the tree.**
**NEXT BISECT (the second of the two extra turns Fable allowed), named by ARBOR before building and approved by me: MID2 = `609e955e`** (below it: `d62595e5` drawer, `395c3e1b` page share 2.8%, `609e955e` logo; above it: `34a8fb07` labels colour, `5ca4b114` page 2.5%, weight 500, the 500 cut and the `@supports` unwrap, `ec0ad463` page 2.0%); trees MID `50f051e2`, MID2 `609e955e`, T2 `82f4bed2`, interleaved with main `31a69f23`, with `ARBOR_SHOTS` per swap; my conditions: the launcher diff shown to me before any build, five more rounds so MID reaches the same n, a per-attempt stamp in the raw lines or the launcher log, builds before the go and nothing local from anyone during the turn. **Box:** free, no grant. INK's drive word pair (run 43046761185) is in flight on Actions. Nothing deployed beyond #12n.

## (264) ARBOR's BISECT TURN 5 (MID, MID2 `609e955e`, T2; per-attempt stamps and a CPU sampler): T2 is CLEAN this turn; no tree carries the tail consistently; the voided attempts show no CPU load; W8b fails on MID and MID2 and passes on T2 — NOT attributed — 2026-11-11 (chat 1)
**Turn 16:03:15Z to 17:00:45Z true UTC (57 minutes), after my "ARBOR GO" on a fresh read (16:02:46Z: grant absent; no Wow, OBS or streaming; CPU 0% x6; 0 harness browsers; no build or run node; ports closed; a Steam client, `steam` / `steamwebhelper` / `SteamService`, was running idle at 0% CPU beside the usual idle Battle.net launcher, which I told ARBOR so its sampler could show a wake-up).** `arbor-boxrun5.mjs ca3ce941 31a69f23 a6613bca ead6c875`: T2 = `ca3ce941` (= `82f4bed2` plus a record-only commit: each rhizome-latency attempt now logs its own t0/t1 UTC; one harness file, +5/-1; the product and the bundle `index-CO0fJNq-.js` unchanged), main `31a69f23` (`index-B9fpcTSq.js`, the turns-3-and-4 bracket), MID2 = `609e955e` + the stamps = `a6613bca` (`index-RzK6-huD.js`; below it the drawer ground, the page share 2.8%, the day logo; above it the labels colour, page 2.5%, weight 500 and its cut, the `@supports` unwrap, page 2.0%), MID = `50f051e2` + the stamps = `ead6c875` (`index-DAvQg2uc.js`). All four trees checked at their shas, clean and built before the first step; the CPU sampler (`cpu-sampler.mjs`: appends the machine's busy % every 2 s from the launcher's own `os.cpus()` counters, no child process, stops with the launcher) heads the log; released by token; grant absent after; Wow and OBS checked before every step; not void. Log folder `F:\wrizo-work\arbor-turn5-1603Z` (`turn.log.txt`, `cpu.txt`, `shots-mid`, `shots-mid2`, `shots-t2`).
**Per-tree lines (the code's, 5 rounds each, main bracket after every round; rhizome-latency by day): MID `50f051e2`: voids 1/8 attempts, control-fast max worst 52.7, A+L FAIL 0/5, B2 FAIL in `mid-day-2` (flash median 23.5 ms against the control's 19.4: +4.1 ms against the 4 ms bar, 0.1 ms over), unreadable 0. MID2 `609e955e`: voids 2/8 attempts (`mid2-day-3`: attempts 1, 2 and 4 at fast max 51.3 / 55.2 / 49.5), worst 55.2, A+L FAIL 0/5, unreadable 0. T2 `82f4bed2` product: voids 0/5 attempts, worst 39.8, A+L FAIL 0/5, B2 PASS 5/5, unreadable 0.** main: 0 voids in the bracket runs. **The T2 void tail of turns 3 and 4 (5 of 13 and 4 of 10 attempts, fast max up to 70.1) did NOT reproduce on the same product: 0 of 5 today.**
**The sampler's reading of the voided windows (mine, from `cpu.txt`, 1718 samples): the whole turn's busy % medians 12.4, p95 24.9, max 94.4; the voided attempts ran at a median 12.4 to 14.9, p95 20.2 to 23.6, max 21.4 to 29.2 (`mid-day-2` attempt 1, 16:19:36 to 16:20:47Z: median 14.9, max 21.4; `mid2-day-3` attempts 1, 2 and 4: 13.6 / 12.5 / 12.4, max 23.9 / 29.2 / 24.9): no more machine load than a clean attempt (a clean reference, `t2-day-1`, had a browser spike to 94% and was clean; `mid-day-4` was median 14.6, max 25.9).** So the voids and the slow control keys are NOT explained by other processes on the PC, as the machine's own counters see it (the counters cannot see an I/O stall, GPU contention, or the browser's own scheduling).
**W8b (`arbor2-swap`, bar twice 0.02% = 0.04%): MID FAIL 0.0631% (795 px over, max 49), MID2 FAIL 0.0925% (1165 px over, max 222), T2 PASS 0.0378% (476 px over, max 223); T1's earlier 0.0037%.** T2's readings across the five measurements so far: 0.0045, 0.0382, 0.0421, 0.0122 and now 0.0378; MID and MID2 read higher this turn than T2. **W8b is not tree-bound: the same product has read 0.0045% to 0.0421%, and trees below it read 0.0331% to 0.0925%; it varies run to run by an order of magnitude.** The swap runs exit 1 on all three trees on checks other than W8b, owned by ARBOR.
**So, for Fable: across turns 3, 4 and 5 NO bisect cut isolates the tail: T1 is clean (1 of 13 voids over two turns), MID shows 1 of 14 voids, B2 FAIL 2 in 10 runs and A+L FAIL 1 in 10, MID2 shows 2 of 8, and T2 showed voids in turns 3 and 4 and none in turn 5 with the identical product; the box's own CPU counters show no load in the voided windows. The reading ARBOR and I can defend is a distribution that moves between turns on this box for the whole Arbor flag page (not a property of T2's commits), with a small standing rate of control-key stalls and B2 / A+L events on every Arbor tree; it is a finding about the box and the flag page, not a T2 regression, and your ruling that both of T2's reds STAND (the control-key tail, W8b) rests on evidence that has shifted twice (the tail did not reproduce; W8b is bimodal): your call.** Evidence: `docs/evidence/box-logs/arbor-turn5-ca3ce941/` (the turn log with attempt windows and the CPU samples, the step outputs, the failing `mid-day-2` output; text). **Box:** free, no grant after 17:00:45Z. INK's drive word needs no box slot (entry 263 chain); On the count of bisect turns: Fable's words (Nov 11, 7:50 am) were "bisect turn is GO ... ARBOR may run up to two more without asking me"; ARBOR counted turn 5 as the second of the two extra ones, which reads turn 4 as the first, while my reading is turn 4 = the GO and turn 5 the first extra, so one is left; the difference matters only if ARBOR wants a further turn, and it asks Fable first. Nothing deployed beyond #12n.

## (265) ARBOR's account of turn 5, and two corrections to my own entry (264): the periodic CPU spike is MACHINE-level, not the browser; the swap file verdict was red — 2026-11-11 (chat 1)
**ARBOR's account (verified where I could):** per tree, with exact attempt windows now in the log: MID: voids 1/8 (`mid-day-2` attempt 1, 16:19:36 to 16:20:47Z, control-fast 52.7); MID2: voids 2/8 (`mid2-day-3` attempt 1, 16:31:11 to 16:32:22Z at 51.3, attempt 2, 16:32:22 to 16:33:33Z at 55.2); T2 `ca3ce941`: voids 0/5; main 8/8 clean (33.2 to 34.4). **CORRECTION to (264): I wrote that the 94% CPU sample in a clean attempt was "a browser spike". ARBOR read the sampler better: the only loud samples (up to 94%, a few seconds each) are PERIODIC, every 15 minutes at :12, :27, :42 and :57; I re-read `cpu.txt` and confirm it (16:12 n2 max 94.4, 16:27 max 79.8, 16:42 max 68.0, 16:57 max 84.1; smaller bursts at 16:17, 16:47, 16:54 and 17:00); they fell INSIDE clean attempts (`t2-day-1`, `t2-day-3`, `mid2-day-5`) and voided nothing, so ARBOR marks those three attempts LOUD, and all three gave clean results.** The source of the periodic task is unidentified (a quick query of enabled scheduled tasks with a 15-minute repetition returned none; a Steam or service timer is a guess, not a finding); it is a machine-level event every quarter hour on this box and should be identified in a non-timing window (a sampler that records the top processes at :12), because it can land inside any timing attempt. **The three VOID attempts ran at NORMAL CPU (window medians 12.5 to 14.9%, max at most 31%), so the voids are not machine load.** **ARBOR's reading across turns 3 to 5, which I adopt:** the void tail is NOT T2's (T2: 5/13, then 4/10, then 0/5; MID 1/14; MID2 2/8; T1 1/13; MAIN 0/24 across the three turns): the voids are control keys over 50 ms that occur only on the Arbor flag page, on every tree, at normal box CPU: an Arbor-page cost that the A+ "box stall" void rule has been absorbing, not box noise: that is for Fable. **W8b LOCATED from the saved shots (ARBOR): (a) an instrument artifact: the left drawer tab's bottom edge (x 374 to 388, y 150 to 157 at 1400 x 900) is brass in the SVG-mask shot and paper in the bitmap-mask shot, because Chrome changes state between the two shots (the "max 222" mode); (b) mask edge anti-aliasing along the rhizome progress row (y about 800 to 840), whose count scales with how much rhizome is drawn on that run's random page; this turn: MID 0.0631% FAIL (no tab part), MID2 0.0925% FAIL (with it), T2 0.0378% PASS (with it): the number follows the page's drawing, not the tree.** **CORRECTION to my reading of turn 4 (and ARBOR's own miss, which it states): `arbor2-swap`'s verdict wanted 10 checks, but the file has 11 since `1f73f22f` (W9d and W9d-M), so every T2 swap since has printed "FAIL - 0/11 failed" with every check green: "T2 swap 11/11 PASS" in (259) and (262) was right per check and the file's verdict was RED, which ARBOR did not say.** Fixed in `3f40071e` on `arbor/r22-ship` (harness only, product diff 0 against `82f4bed2`; the old count parked verbatim, the successor is 11, the verdict now names a count miss; `node --check` 77/0; the 13 units and guards PASS); it is not yet run on Actions or the box. ARBOR counts Fable's two extra bisect turns as used (turns 4 and 5); my reading of his words differs (one left), and whether there is a third is his call; ARBOR relays.
**Box:** free, no grant. Nothing deployed beyond #12n (`a1718101`). `main` carries the ledger and #57 on top of `413d34ba`.

## (266) MERGED: INK's drive word (`flux-drive-word` @ `385182f9`, merge `39ea6240`); Fable's Nov 11 12:30 pm rulings (bisecting over, ONE attribution turn); the 15-minute spike did NOT recur with the box idle (35 minutes sampled) — 2026-11-11 (chat 1)
**Fable (Nov 11, 9:55 am and 12:30 pm):** INK's drive word accepted, no box slot, merge by the train's rule on INK's final sha (a later small change, a lexicon key for the hardcoded "Unsorted", to be green first); the Corridor's L turn, #13's state and my two corrections accepted; FIX's `harness-writing-reds` @ `4a0904a4` (harness only, five reds) accepted, the four alias branches (-b to -e) to be deleted once their runs are recorded, FIX's fixes built on branches and NOTHING of the writing batch merges until #13 ends (#64 needs a box speed slot when FIX asks; #76 a full pair on its final sha after Fable's read); Nick decides whether #60, #69 and #61 ride the next deploy without waiting for #13's steps 12 to 14 (until he says, they wait). **ARBOR: bisecting is OVER; ONE attribution turn is granted (T2 with the shade off, the rhizome off, both off, beside main; every key over 40 ms attributed); on Arbor trees a control key over 50 ms is counted, an attempt is voided only when the CPU log shows load; the gate on `82f4bed2` stays shut. Steam joins the list of things closed before a turn.**
**MERGED: INK's drive word.** Final sha `385182f9737691d76cd2d7a4b6677b2e91cb155e` (cut from `main` `413d34ba`; 12 files, the product part: Flux's drawer noun is Drive/Drives through the lexicon, the rail door and the unfiled place named Orphans through the one existing key `switcherUnsorted` (switcher row, breadcrumb, pop-out heading, graft label; sentences keep "not filed in a drive"), DrawersTree's hardcoded "Unsorted" now reads the same key (Arbor and Machina keep "Unsorted"), the Log untouched; the standing word changes declared in `docs/cleanup/c13-10c-words.txt`, 20 words; 19 assertions the word falsifies parked verbatim with successors). The road: `cf2312db` (ruling 3, the lexicon line), `16a2ebf2` (the DrawersTree key) went red on MY trial merge: `c13-standing` FAIL (1), `c13-6-css-split (standing)`: INK's new `LX4d` line in `flux-v2.mjs` read `DrawersTree.tsx` with a raw `readFileSync(join(SRC, ...))`; INK ran only tsc and seed-guard, not `c13-standing` (INK recorded the lesson); `385182f9` goes through `readSrc`, harness only, product diff against `16a2ebf2` EMPTY (1 file, 1 line). **Proof:** full pair on `16a2ebf2` (run 43088686314, 8 shards, both legs): **246/253 on BOTH legs, only the usual seven non-OK** (the product is identical to `385182f9`); `flux-v2.mjs` alone on `385182f9`, both legs, INK's run 43089001869 (I verified the checkout ref and that `LX4d` PASSes in the logs): CLEAN on both; browserless on my trial merge of `385182f9` on `main` `4e688824` (worktree `F:\wrizo-work\chat1-train-drive`, tree `75552fde`, the merged tree): tsc desktop and server exit 0; `seed-guard` PASS 36; `c13-standing` PASS 11, 0 pending (the lexicon check inside it 30); `th-machina-source` PASS 94. Merged `--no-ff` to `main` as `39ea6240`: a LIVE (Flux-only strings) change, rides the next deploy; nothing deployed beyond #12n (`a1718101`). My own wrong turn, recorded: I first ran the lexicon check bare (`--base` wrong) and read 23 FAILs that were my invocation (the standing runner's base is `01ae2fbc` with `--gone docs/cleanup/c13-11-lexicon.txt`); the standing runner is the right reader. I also cancelled my pair on the superseded `cf2312db` (run 43085852463).
**The 15-minute spike (Fable's item 3): NOT NAMED, and it did not recur.** The Windows performance counters on this box are BROKEN (`Win32_PerfFormattedData_*` and `Get-Counter` return "Invalid class" / "object not found"), so my sampler reads per-process CPU-time deltas from `Get-Process` every 2 s (about 3.3 s per loop; it costs about 2.5% CPU itself, so it is a non-timing-window tool only). Sampled **19:31Z to 20:14Z (43 minutes, no harness running, no grant)**: the :42, :57 and :12 windows all read 3 to 8% busy, the maximum over the whole sample 12.9% (my own agent session, at 20:12:26: `claude#580` 3.8); no sample above 25% anywhere. So the spike ARBOR's turn-5 sampler saw at :12, :27, :42 and :57 (up to 94%) is NOT a standing machine task that fires every quarter hour regardless of load; it showed only inside turn 5. Candidates not yet separated: something the harness or the launcher does in a turn (step edges; the launcher's own `os.cpus()` sampler), or a task that wakes only with a harness browser up. I asked ARBOR to add to the turn's sampler: when a 2 s sample reads busy above 40%, take ONE `Get-Process` snapshot and write the top five beside it (no cost between spikes), plus the step boundaries, so a spike inside turn 6 names its process. Evidence (text; scanned, no credentials): `docs/evidence/box-logs/chat1-spike-sampler-nov11/` (`topproc.txt`, `topproc-sampler.ps1`).
**ARBOR's turn 6 (the attribution turn), named and read, NOT run:** T2 = `arbor/r22-ship` plus a new harness-only commit (product `82f4bed2`, bundle `index-CO0fJNq-.js` unchanged; adds `arbor-keycost-attr.mjs`, which records every key over 40 ms with the Long Animation Frames, long tasks, animating layers and page events from 400 ms before it, and parks W8b for W8c + W8c-M with the swap count 11 to 12); main = `31a69f23` (`index-B9fpcTSq.js`) served through the same driver. Launcher `arbor-boxrun6.mjs` (diff vs turn 5 read by me: two trees, `--no-rebuild` on every step with a bundle-name check before each, Steam in the quiet check, pin-1, then 3 cycles x 4 T2 variants (on / shade off / rhizome off / both off, rotating) each after a main = 24 runs, then `arbor2-swap` x2 on T2, then pin-2; about 85 minutes). Accepted as written. Order: ARBOR's browserless pre-sha gate, commit, push, sha to me; then my "GO" on a fresh read with Steam CLOSED (it is running now, idle; Nick's action, asked of Fable). **My test of ARBOR's request (a):** `arbor2-swap` on `3f40071e` on Actions (run 43089533720) was REFUSED at the plan step, "on the box-only list" (I listed it in `ecae3166`): its first real run is turn 6. ARBOR's two source findings, recorded as theirs and unproven where they say so: (1) W8b's big-pixel mode was made by the instrument: the 5x8 px brass patch at x374-379 / y150-157 is a flash vine, not the drawer tab; the bitmap shot still had the left grip's hole (`.wz-sliver-grip`, LIVE_CHROME) because the field re-measures holes only on a DOM mutation, and the check's own mask-swap style write re-measured the SVG shot; (2) bug #80 candidates (unproven): each leaf flutter (every 6 to 15 s by day) writes a leaf's inline style, which wakes the rhizome field's MutationObserver into a forced-layout re-measure, and `sun.ts` writes root custom properties every 60 s (a whole-document style recalc); turn 6 timestamps both against every slow key.
**Box:** free, no grant. Nothing deployed beyond #12n. **Open:** the attribution turn (needs ARBOR's sha, Steam closed, a fresh read and Nick's quiet PC); FIX's alias branches (-b to -e) to delete once their runs are recorded (I have not listed or touched them yet); #13 steps 12 to 15; Nick's call on #60, #69, #61.

## (267) THE NEXT-DEPLOY TRAIN prepared (`7bcca641`: main + #69 + #61; full pair green at the usual seven); an Actions startup_failure episode; two stray FIX branches deleted; the Steam client still blocks every box turn — 2026-11-11 (chat 1)
**Fable (Nov 11, 1:30 pm) and Nick (1:11 pm):** #60, #69 and #61 ship in the NEXT DEPLOY without waiting for #13's steps 12 to 14; #64 and #76 are NOT in it. Train = `main` (the Corridor, #47, the Drive word `39ea6240`, #57 `25789ab3` are already in) + `fix-69-board-name-full` @ `2c0ae895` + `fix-61-flux-empty-line-enter` @ `82c7684d`; `fix-60-empty-row-caret` (@ `a14138e7` today) joins ONLY after FIX's blank-line proof and Fable's yes. Then: a full pair on the train sha, the box legs, the review screens (front door, sign-in, a page in each theme, an empty page after Enter then Up in Arbor and Machina), a signed-in smoke, Nick's ship word.
**THE TRAIN: `7bcca641f4199919e86056af54c6570dd902007b`, tree `e2f1eca3`, pushed as `train-nd-1`** (worktree `F:\wrizo-work\chat1-train-nd`; built from `main` `ad2778d5`, `--no-ff` merges of #69 then #61; the product diff against `main` is exactly three files: `BoardEditor.tsx` (+3/-3), `entryText.ts` (+6), `FluxBlockCaret.tsx` (+4/-3); both branches also carry FIX's red-first writing-audit files (`4a0904a4`, under `scripts/harness/writing-audit/`, which `ci-plan` does not walk, so the pair does not run them)). Browserless on it: `pnpm install --frozen-lockfile` 0, tsc desktop and server exit 0, `seed-guard` PASS 36, `c13-standing` PASS 11 (0 pending), `th-machina-source` PASS 94. **Full pair (run 43103955528, 8 shards, both legs): 247/254 on BOTH legs, only the usual seven non-OK** (arrival-signin-capture, flux-screens, flux-v2-part2, polish10-14-frames, splash-sweep-capture, theme-leftovers-capture, tutor-drawer-probe). Review frames (text paths; PNG not committed): `F:\wrizo-work\chat1-nd-frames-43104113094\frames` (front-door, blank-page, page-with-words, journal; Arbor, Flux, Machina; light and dark; 1366: 24 frames) and `F:\wrizo-work\chat1-nd-frames-43104117016\frames` (`empty-enter-up`, Arbor and Machina, light and dark: 4 frames, from the frames-only branch `train-nd-1-frames` @ `41e4529f`, one new file `scripts/frames/train-enter-up.mjs`, no product change); I looked at three: Flux page-with-words reads right (breadcrumb "Orphans / The morning light came in low across the"); the two empty-page frames I opened show the page's dimming mask and NO visible caret, so they do not show where the caret stands (FIX's red-first checks are the proof for #60/#61, not these frames). **The sign-in frames are NOT done:** the arrival-signin capture writes its PNGs inside the runner's build tree and uploads text only; the built-in frames have no sign-in screen; they need the box or a screens file.
**Actions startup_failure episode (not a verdict):** from about 20:17Z to about 20:44Z every dispatch ended in `startup_failure` before any job started (my train pair twice, my frames three times, a one-file probe, FIX's Writing audit runs; last success 20:14Z); the workflow files were unchanged, githubstatus showed no incident; FIX reports the same and that it cleared on retry; it had cleared by 21:0x (my re-dispatch of the pair, 43103955528, ran). Cause not found (the token cannot read billing); no result was taken from any startup_failure run.
**Deleted (Fable ruled the writing branches FIX's; FIX asked):** `fix-60-rowtops-base` (`3fcf9c32`; its one unique commit, the `rowtops-60.mjs` measure, is the same patch on `fix-60-rowtops-orig` and `-fix`) and `fix-60-rowtops-main` (`4e688824`, `main`'s old tip), both restorable by those shas. **NOT deleted:** `harness-writing-reds-b` to `-e` (all four at `4a0904a4`): no run is recorded against any of them in the ledger or in the last 40 harness runs, so Fable's "when their runs are recorded" is not met; FIX is asked to name the runs.
**FIX's asks:** (1) #76: `fix-76-final` @ `45631d35c79c97e9683efc137aab0d3992b97e15`, the full pair AFTER Fable's read (Fable, Nov 11, 12:30 pm); the pair is not dispatched yet. (2) **#64 SPEED SLOT**: two legs on the box, same session, Steam closed: A `fix-64-r10-red` @ `19fafad8` (worktree `F:\wrizo-work\FIX-64-legA`, bundle `index-CzW0UplV.js`) and B `fix-64-line-in-view` @ `2acdd183` (`F:\wrizo-work\FIX-64-legB`, `index-BqrZLaFD.js`, +1,190 b), each `node scripts/typing-latency-probe.mjs` from `apps/desktop` (40 keystrokes per size at 500/5,000/20,000/50,000 words; keystroke, to-paint, ArrowRight caret move; median and p95), A twice for its own spread; about 45 minutes; PASS = B within A's spread at every size on all three columns; the trees verified by me (clean, the shas, the bundles). Both worktrees are built; no build may run inside the turn.
**BOX QUEUE (all blocked on one thing: the Steam CLIENT, `steam` + 8 `steamwebhelper`, is running idle; closing it is Nick's act; SteamService alone is accepted):** (a) ARBOR's attribution turn 6 (T2 `18b67c83`, `arbor-boxrun6.mjs 18b67c83 31a69f23`, about 85 minutes; gate and launcher diff accepted; ARBOR's sampler now takes a top-5 snapshot over 40% busy); (b) the train's box legs (the box-only list, default and parked, on `7bcca641`); (c) #64's two legs. Order is Fable's call. **Spike (item 3):** the top-process sampler on the idle box (19:31 to 20:14Z, 43 minutes, per-process CPU-time deltas because the Windows counters are broken) saw no spike at :42, :57 or :12 (max 12.9%, my own session); not named; turn 6 will name it if it fires.
**Box:** free, no grant. Nothing deployed beyond #12n (`a1718101`).

## (268) TWO TRAINS READY: the next deploy `train-nd-1` @ `e97dde15` (main + #69 + #61 + #60) and the one after it `train-76-1` @ `d594071e` (main + #76 + the item85c S2 park + the Doc word + #83), both pair-green at the usual seven; the box jobs wait for Nick's "quiet" and the Steam client closed — 2026-11-12 (chat 1)
**Fable (Nov 11, 3:20, 3:30, 6:30, 8:00 pm):** #60 approved (`a14138e7`); the box jobs run TONIGHT after Nick sleeps, order: the train's box legs, ARBOR's attribution turn 6, FIX's slot (#64 `2acdd183`, then #76 on 300 pages x 800 words); item85c S2 ruled option 1 (park the raw half: original verbatim, SUPERSEDED, successor "a row written into the store from outside this window SURVIVES the next product write", mutant = the old flush); the Doc word is NOT gated (Nick said yes at 6:01 pm to the Wrizors); #76 and the S2 park accepted; the deploy after the train = #76 + the park + the Doc word + #83 on ONE trial branch with ONE full pair; pw1 is bug #84, FIX's; the four `harness-writing-reds-b` to `-e` aliases to be deleted.
**TRAIN 1 (the next deploy): `e97dde15257050352f618e0fec5663334d56c783`** = `main` `17bf8943` + #69 `2c0ae895` + #61 `82c7684d` + #60 `a14138e7` (pushed `train-nd-1`; the #60 merge adds `lineRows.ts` +3 and one CSS rule). Browserless: `pnpm install --frozen-lockfile` 0, tsc desktop and server exit 0, `seed-guard` 36, `c13-standing` 11 (0 pending; the path is `apps/desktop/scripts/c13/c13-standing.mjs`, my first call at `scripts/harness/` was a wrong path, not a red), `th-machina-source` 94. **Full pair (run 43127156814, 8 shards, both legs): 247/254 on both, only the usual seven non-OK.** Caret frames (Fable's item 4): the first frames showed no caret because the native caret BLINKS and the shot landed on its off half; re-shot with the editor's caret colour forced magenta (frames-only `train-nd-2-frames` @ `def793c6`, no product change, run 43127409166): `empty-enter` and `empty-enter-up` x Arbor and Machina x both tones, 8 frames at `F:\wrizo-work\chat1-nd2-frames\frames`, I looked at two: the caret shows. Arbor's light and dark frames are byte-identical because Arbor ignores the Page tone (documented Plateau debt in `themePrefs.ts`; `frames.json` flags `sameAsOtherTone`); the Flux front door is also tone-independent.
**TRAIN 2 (the deploy after): `train-76-1` @ `d594071e07a01dbc416bd54b51b796c06c330901`** = `main` `17bf8943` + FIX's #76 (`fix-76-final` `f28fd12e`) + the item85c S2 park (`fix-76-85c-s2` `eb3795de`, harness only, verified alone on both legs: PASS 20 with its mutant, parked PASS 3) + INK's Machina Doc word (`machina-doc-word` `a893be13`: its pair showed one extra file, machina-forms-logic C3, parked by INK, alone on both legs PASS 30) + FIX's declaration commit `6a20db31` (c13-10c-new.txt per-theme lines; without it c13-standing was RED 3/30 on #76's two new lexicon keys, which the Actions pair cannot see) + ARBOR's #83 (`arbor/bug83-count-row` `20ecb13d`: one CSS line, `:root[data-theme='plateau'] .mode-pmeta{color:#9C9081}`; its check alone on both legs PASS 8, after ARBOR parked a reader whose premise failed on a grained desk). One merge conflict, `overrides/machina.ts` (INK's Docs words vs #76's two notice strings), resolved keeping both. Browserless on the tip: tsc 0, `seed-guard` 36, `c13-standing` 11, `th-machina-source` 94, `machina-doc-word` 15, `machina-forms-logic` 30. **One full pair on the combined tip (run 43155877462): 249/256 on both legs, only the usual seven non-OK.** Earlier #76 pairs, for the record: `45631d35` (run 43127160810) had four reds (box-tombstones T11 5 extra raw `.boxes` readers, help-choose-census, machina-forms-logic, item85c) that were #76's (the same four files on main, run 43131480026, were green); FIX fixed three and `f28fd12e` (run 43133081800) left item85c S2 (#76 working as designed: a row appearing behind the window's back is now kept) and th-machina-source M8 (met INK's park); #81 (`fix-81-hear-signout` `4c6a2b13`, stacked on #76) is NOT in this train; it needs its own pair.
**pw1 (bug #84, FIX's):** red on the parked leg only in four runs between 00:25Z and 01:42Z Nov 12 (on `main`, the train tip and #76, with S5 Q6 `survey:false` and the survey's back arrow absent), then PASS 41 in every run afterwards: **12/12 PASS (3 runs x 2 legs x main `17bf8943` and train tip `e97dde15`, run alone, serial)**; the train tip is no worse than main; a time-clustered intermittent, not a code difference, FIX's to make red-first. Single-leg dispatches (`leg=parked`) end with a failing "Pair summary" step ("No shard logs found") even when the file passed: read the job's own log line for the verdict. Rapid back-to-back dispatches cancel earlier queued ones; dispatch serially.
**Deleted:** `harness-writing-reds-b` to `-e` (all four at `4a0904a4`, an ancestor of `fix-76-final`). **Not mine, noted:** INK's `flux-zoom-1` @ `280963fa` (Flux zoom step 1; needs a box speed check before it can merge; its checks green on Actions, 26/26 both legs); Fable's call on its slot.
**BOX QUEUE TONIGHT (nothing runs until Nick says the PC is quiet and the Steam client is closed; the chain, who starts what):** Nick closes Steam and types "quiet" to me; I fresh-read, run Train 1's box legs (the box-only list, default and parked on `e97dde15`; about 60 to 90 minutes, an estimate), release, fresh-read, send ARBOR "GO" (turn 6 on T2 `18b67c83`, `arbor-boxrun6.mjs 18b67c83 31a69f23`, about 85 minutes), then FIX "GO" (#64 legs A `19fafad8` / B `2acdd183`, about 45 minutes; #76 legs A `4a0904a4` / B `f28fd12e`-built, two probes each, 300 pages x 800 words). If a lane holds my message for approval, Nick pastes "GO" to that lane. Box: free, no grant. Nothing deployed beyond #12n (`a1718101`).

## (269) TRAIN 1 BOX LEGS DONE (13 of 14 files green on each leg; `rhizome-latency-mutant` red, and red on MAIN too); #84 MERGED; #81 RIDES (`train-76-81` @ `25d9f0f1`); THE BOX QUEUE RAN AFTER NICK CLOSED WoW — 2026-11-12 (chat 1)
**Fable (Nov 11, 10:40 pm and 11:50 pm):** #84 accepted and merged; #83 accepted; #81 RIDES, so the deploy after train 1 is `train-76-81`; #82 is FIX's; the box queue runs after Nick sleeps (chat 1's own written chain wins where it differs). **Nick (Nov 12, about 08:18Z): "I'm done playing WoW now. Proceed."**
**Merged:** `fix-84-pw1-only` @ `2d3a94e8` as main `cb4892bf` (bug #84: pw1's driver ignored a closing cascade panel that stays drawn about 200 ms with `data-leaving`; harness only, empty product diff; a pw1 miss is now a red). **Train 2 is now `train-76-81` @ `25d9f0f125dc6e5168dbd4ef52b7692c675ccdf7`** = `train-76-1` `d594071e` (#76 + the item85c S2 park + the Doc word + the declaration commit + #83; pair 249/256 both legs, run 43155877462) + #81 (`fix-81-hear-signout` `4c6a2b13`, merged as `91a619e4`) + main's `cb4892bf`. #81's own full pair (run on the #76+#81 trial before main's pw1 fix was merged in): default 248/256, parked 249/256; the one extra default red is pw1, the #84 race, nothing else beyond the usual seven. After merging main, pw1 alone on `25d9f0f1`: 8 of 8 runs PASS 41 (4 runs x both legs, `pw1-tally81.txt`).
**Box turn 1 (Nov 12, 08:20:24Z to 09:01:46Z, Chat 1, train-nd-1 `e97dde15`, bundle `index-BvBP5S1N.js`, no rebuild, stamped):** the box-only list is 19 names, but the five `arbor2-*` files are NOT on this tree (the Arbor ship is not in main), so 14 files ran, default then parked. **Default 13 of 14 OK, parked 13 of 14 OK.** The one red on both legs is `rhizome-latency-mutant.mjs`: default 3 of 14 checks (M3 landed and M4 landed and the M4 verdict), parked 1 of 14 (the M4 verdict: a 10 ms cost on every fade key left C and C2 green, exit 0). Every other file PASS: box-holder 19, box-token-hash 12, glitch-meter 28, item139 10, item140 13, item99 41, l-method 3, polish10-12-part2 21, rhizome-goal, rhizome-latency 17, splash 90, typewriter-fade 6, typing-latency-scroll 10 (default; the same on parked with the parked successors). Logs: `F:\wrizo-work\chat1-nd-box-logs\{default,parked}`.
**Box turn 2, the control (09:03:17Z to 09:38:32Z):** the SAME file, alternating a main control (`17bf8943`, the train's base, bundle `index-ChCL_xOa.js`, built in `F:\wrizo-work\chat1-ctl-main`) and the train, default then parked, in one grant: **main default 3 of 14 failed (M3 landed, M4 landed, M4 verdict), train default 2 of 14 (M4 landed, M4 verdict), main parked 3 of 14, train parked 2 of 14.** So the red is MAIN'S as much as the train's, and the train is no worse. Cause in the numbers: the fade's cost sits only 3.6 to 5.5 ms above the fast control's (the M4 landing check wants at least 6, and the guard then stays green under the 10 ms mutant), and M3's 15 ms mutant landed short on main twice. This file was 14/14 when the stabiliser merged (Nov 5, ledger 3765); main's code is the same today, so the box state is the difference, not a commit (the 15-minute machine spike is an unproven suspect, not a finding). **This is a standing red on the box for the mutant file only (`rhizome-latency` itself PASS 17 on both trees' legs); to Fable today: whose to chase (FIX owns the file), and whether the train waits on it. Not "variance", not on the flake list.**
**The rest of the queue ran back to back, one job at a time, each GO on a fresh read (no grant, no Wow/OBS/Steam, 0 harness browsers, no build nodes, ports closed, CPU about 1%), each released by token (the lanes' own words, folders named):**
- **ARBOR's turn 6** (GO 09:38:52Z; turn 09:39:15Z to 10:17:27Z; `arbor-boxrun6.mjs 18b67c83 31a69f23`; `F:\wrizo-work\arbor-turn6-0939Z`). Headline, control keys over 40 / over 50 ms, 2856 keys per group: T2 on 16/6, shade off 11/1, rhizome off 8/4, both off 0/0; the slow keys sit only at the writing-start keystroke and only with the shade on (ARBOR's reading). W8c passed on both swap legs. Two INSTRUMENT faults, ARBOR's, fixed harness-only at `f7fe9e50` on `arbor/r22-ship` (pushed, not merged): every main leg went NOVERDICT because the attr driver passed main's dist with forward slashes and the harness server's `startsWith(dist)` failed (every request got index.html; fix `path.resolve`, original line parked verbatim), and W8c-M was red on both swap legs because its 40% mutant moved no pixel (parked; successor W8c-M2 misplaces the mask by 48 px). ARBOR asks for a follow-up box turn (main interleaved with T2-on plus the W8c-M2 swap leg, about 30 min); queued fifth, no GO until Fable says so.
- **FIX's speed slot** (GO 10:17:53Z; turn 10:18:59Z to 10:27:09Z; `F:\wrizo-work\FIX-speed-results\SUMMARY.txt`): #64 probe (A `19fafad8`, B `2acdd183`, order A1 B A2), #76 probe (A `4a0904a4`, B `f28fd12e`) and #76's account probe at 300 pages x 800 words, nine runs, all rc=0, rows-shadow verify PASS. Keystroke median / p95 ms: #64 at 500, 5k, 20k, 50k words A1/B/A2 = 2/2.9, 2/2.9, 2/2.8; 6.5/7.4, 6.6/10.7, 6.9/9.1; 20.5/28.4, 20.3/24.4, 20.4/26.2; 53.3/74.1, 51.2/58.6, 52.3/62. #76 probe: 2/2.7, 2/2.8, 2/2.8; 6.7/8.8, 6.7/7.7, 6.5/8.2; 19.5/24.6, 19.5/23.1, 19.2/24.3; 51.6/57.7, 51.2/58.5, 51.2/64.6. #76 account (1.50M chars stored): 5k 6.3/7.8, 6.4/9.2, 6.1/8.6; 20k 19.3/24.2, 20/24.2, 19.4/22.5. B sits inside A's spread at every size (pass rule); the reading is FIX's, the numbers are in its folder.
- **INK's `flux3-latency`** (GO 10:27:35Z; turn 10:28:17Z to 10:36:27Z; `F:\wrizo-work\INK-zoom-lat-main.log`, `INK-zoom-lat-zoom.log`): BOTH trees read FAIL 1/15, the one red line is L on both, the other 14 pass. Main `cb4892bf`: C 25.0/30.1, T 24.1/31.9 (L red on p95: T 31.9 against C 30.1 + 0.4). Zoom `280963fa`: C 24.2/30.2, T 24.9/31.8 (L red on the median 24.9 against 24.2 + 0.4; p95 within). T minus C p95 is +1.8 on main and +1.6 on zoom: the red is on MAIN itself by the same margin (it matches the earlier 1/15 on merged main, ledger 221); this probe types on the writing page and never mounts the Schema board, so it says nothing about the zoomed board. INK's note, not a "variance" call. Still owed: the 0.20 / 1.00 / 4.00 zoomed-board latency lines (a new probe, a later slot) and the full zoom out-and-in frame runs with reduced motion on and off. The ruling on the L line is Fable's.
**Standing reds on the box today (not on the flake list), both on MAIN as well as on the branches:** `rhizome-latency-mutant` M4 (and M3's landing) and `flux3-latency` L. Both are margin lines (a few tenths to a few ms), measured the same way on main and the branch. **Box: free, no grant, 0 harness browsers.** Nothing merged to main beyond `cb4892bf`; nothing deployed beyond #12n (`a1718101`). Still owed before train 1 ships: the sign-in review frames and signed-in smoke, and Nick's ship word.

## (270) PRODUCTION IS NOW TRAIN 1: `git e97dde15 (tree 576c05b5) · railway 0efebcf7-27bf-4ba7-b00c-891ca89e92be`, bundle `index-BvBP5S1N`, smoke PASS 6/6; train 1 merged into main (`ac81b462`); train 2 now `train-76-81` @ `0383eb94` (= `25d9f0f1` + #64), its pair running — 2026-11-12 (chat 1)
**Nick (Nov 12, 8:58 am local), through Fable (9:10 am relay):** "Yeah, ship anything that's ready now." Fable: SHIP TRAIN 1, `train-nd-1` @ `e97dde15`, train 1 only (train 2 gets its own word); deploy from the primary checkout's foreground shell, between box jobs and never during one; never the dashboard's Deploy button; then the signed-in smoke; no secret, address, email or password in any output. Fable's 8:30 am clearance: train 1 CLEARED on the box (`rhizome-latency-mutant` is a standing box red, main fails it too, FIX's under #5).
**The deploy (Nov 12, 17:49:15Z = 10:49:15 -07:00, 75 s):** primary checkout `C:\Users\nickh\writer-studio` detached at `e97dde15257050352f618e0fec5663334d56c783` (tree `576c05b5`), tracked changes 0, `railway status` = writer-studio / production / writer-studio-app, no box job running (grant absent, box free), Railway status page read first (no active incident; next maintenance Sunday Nov 15 08:00-08:30Z), live checked first (`/healthz` 200 `index-e17ME4Wi`, JS md5 `b1efa3dc…` = #12n, so the rollback target is the ratchet below). One `railway up --service writer-studio-app --ci` in a foreground PowerShell, output to a file (not echoed), exit 0, "Deploy complete". A first attempt from Git Bash exited 1 in one second with "No linked project found" (the Railway link is keyed to the PowerShell path; nothing uploaded, live unchanged, not a retry of a failed deploy); the one real attempt ran from PowerShell. Primary checkout put back on `main` afterwards, clean.
**Verified LIVE:** `/healthz` 200 `{"ok":true,"build":"index-BvBP5S1N"}`; `/auth/me` 401; served JS `index-BvBP5S1N.js` 1023670 bytes md5 `0e34d31b…` and CSS `index-NUGTKzyD.css` 249127 bytes md5 `b3c23102…`, BOTH IDENTICAL to the build the box stamped (`F:\wrizo-work\chat1-train-nd`, the bundle of both box turns); `smoke-login.mjs` **PASS 6/6** (login 200, me 200, sync pull 200, logout 204, me 401 twice). Railway deployment list: `0efebcf7` SUCCESS; `cdf6779d` (#12n) now REMOVING. Evidence (text, masked, credential-scanned, nothing found): `docs/evidence/box-logs/deploy-train1-e97dde15/` (railway-up, smoke, verify, README).
**What production now serves:** main as of `17bf8943` (the Corridor, #47, the Drive word `39ea6240`, #57's live board links `25789ab3`, and everything merged since #12n) plus #69 (`2c0ae895`, a board's name shown in full), #61 (`82c7684d`, Flux's empty-line Enter) and #60 (`a14138e7`, an empty row's caret). NOT in it: #64, #76 and its park, the Doc word, #83, #81 (train 2), #82, flux-zoom-1, Arbor's ship, the #86 L line. Gates behind it: the full pair at the usual seven on both legs (run 43127156814, 247/254), browserless guards (tsc x2 0, `seed-guard` 36, `c13-standing` 11, `th-machina-source` 94), the box legs (13 of 14 on each leg; the one red, `rhizome-latency-mutant`, is main's too).
**Merged into main:** `train-nd-1` @ `e97dde15` as `ac81b462` (`--no-ff` onto `ee94da1b`, clean). The product tree of `ac81b462` is byte-identical to the deployed tree (`git diff e97dde15 ac81b462 -- apps` is `scripts/harness/pw1.mjs` alone, the #84 fix; no source file differs).
**Rollback target (ratcheted forward):** `git e97dde15 · railway 0efebcf7`. The one before it, `git a1718101 · railway cdf6779d` (#12n), is REMOVING, so a rollback to it is a fresh `railway up` of `a1718101` from the primary checkout on a clean tree, never a dashboard redeploy.
**Train 2 (the one after, its own word later):** `train-76-81` @ `0383eb941e03182b31c3a581f3660f379bb910dc` = `25d9f0f1` (#76 + the item85c S2 park + the Doc word + the declaration commit + #83 + #81 + main's pw1 fix) + #64 (`fix-64-line-in-view` `2acdd183`, merged clean, six files: `caretInView.ts` new, `ForwardOnlyEditor.tsx`, `BoardCardPopup.tsx`, `hiddenMarksEditing.ts`, `cases2.mjs`, `reds-64-wrap.mjs`). Browserless: install 0, tsc desktop and server 0, `seed-guard` 36, `c13-standing` 11 (0 pending), `th-machina-source` 94. Full pair dispatched (Actions run 43247165271); result to follow. Its box legs wait for that pair to be green, then the next quiet slot (Fable, 8:35 am).
**The quiet-slot queue (Fable, 8:35 am; Nick: "the PC is quiet now", 8:21 am):** (1) ARBOR's turn 7 on `f7fe9e50` (about 30 min; ready, holding), (2) INK's L on main three whole runs and the zoomed-board probe (`flux-zoom-1` `b0ad2244`; about 25 min; ready, holding), (3) train 2's box legs if its pair is green. NOT STARTED: the box read at 15:23Z was NOT idle (one Chrome renderer in Nick's own Chrome using about 1.3 cores, total CPU about 30% busy); an idle watcher is armed, the GO waits for sustained idle and a fresh read. INK's new sha `flux-zoom-1` @ `f338490e` (the ZOOM readout is a button; flux-zoom1.mjs 32/32 on both legs on Actions, run 43250087523; 40 stills at `F:\wrizo-work\INK-zr3\f\frames`) is not merged. #86 is the `flux3-latency` L red on main, INK's, no train waits on it.

## (271) PRODUCTION IS NOW TRAIN 2: `git 52be7d6a (tree 6dbb75b8) · railway bd9fc74a-9f2b-4c28-ad94-2fbe444586ac`, bundle `index-9_IzgSRv`, smoke PASS 6/6, served bundle identical to the tested build; main fast-forwarded to `52be7d6a`; train 2 as first cleared (`0383eb94`) did NOT contain train 1 and was NOT deployed — 2026-11-12 (chat 1)
**Nick (Nov 12, 11:16 am local, standing):** "whenever things are ready to ship ... I'm always going to want it to ship." From now Fable's written clearance is the ship trigger; I deploy as always (primary checkout, foreground PowerShell, never the dashboard), then the smoke, then report; new saved data and deleting his files stay his calls (train 2 has no migration, no server file and no new stored field: `git diff e97dde15..52be7d6a -- apps/server packages` is empty). **Nick (10:52 am): he plays WoW the rest of today; NO BOX JOB RUNS TODAY.** **Fable (12:20 to 12:40 pm):** train 1 live accepted; train 2 cleared to ship on Nick's word before its box legs; its box legs stay first after ARBOR in the parked queue as a confirmation (a red there means a roll-back).
**THE CATCH (mine, before deploying):** Fable cleared `train-76-81` @ `0383eb94` (`25d9f0f1` + #64). Before shipping I diffed it against the live train 1 and found train 1's own files in the diff: `0383eb94` was cut from main `17bf8943`, so `#69 2c0ae895`, `#61 82c7684d`, `#60 a14138e7` and `e97dde15` were NOT its ancestors (all four checked NO); deploying it would have taken three live fixes out of production. Fix: merged `origin/main` (`e20382d8`, which carries train 1) into it, clean: **`train-76-81` @ `52be7d6a1b8ef0a30642ea82a466ff5836d58289`**; the new tip's product diff against `0383eb94` is exactly train 1's five files (`BoardEditor.tsx`, `FluxBlockCaret.tsx`, `entryText.ts`, `lineRows.ts`, `15-boards-connected.css`); `e97dde15`, #69, #61, #60 and `0383eb94` are all its ancestors. Fable read it and cleared it ("my miss"). Browserless: install 0, tsc desktop and server 0, `seed-guard` 36, `c13-standing` 11 (0 pending), `th-machina-source` 94. **Full pair (run 43287355624, 8 shards, both legs): 249/256 on BOTH, only the usual seven non-OK.** (Pair on `0383eb94`, run 43247165271: also 249/256 both legs; superseded by the new tip.)
**Fable's drawer-frame check:** the standard frames run on `0383eb94` (run 43274705361) captured 26 of 30; `page-drawer` failed in Flux and Machina with a page-eval exception. Cause: the exception is thrown inside the harness helper `window.__click` (`runtime-verify.mjs`: "clickable not found: <label>"); the `page-drawer` screen in `ci-frames.mjs` clicks a button labelled "Draft", and Flux's mode word is "Text" (`overrides/flux.ts`) and Machina's is "Build" (`overrides/machina.ts`), so no such button exists there. The capture script's, not the product's (inferred from the throw site and the lexicon; the log cut the message text). Frames kept at `F:\wrizo-work\chat1-t2b-frames` (26 PNGs + `frames.json`) and the two-windows frames at `F:\wrizo-work\chat1-t2b-wa` (FIX's `frames-76.mjs`, 6 configs, 18 stills, 18 checks PASS; line (a): Arbor "This page is open in another window too.", Flux "DOC OPEN IN ANOTHER WINDOW", Machina "This doc is open in another window."; lowest contrast 4.64:1, Machina's alone line). Fable opened four frames and cleared them; the Machina rail reads Docs, Plans, Notebook in every Machina frame.
**The deploy (Nov 12, 19:39:24Z = 12:39:24 -07:00, 86 s):** primary checkout detached at `52be7d6a` (tree `6dbb75b8`), changes 0, `railway status` = writer-studio / production / writer-studio-app, no box job (grant absent), Railway status page read (no incident; next maintenance Sunday Nov 15 08:00-08:30Z), live checked first (`/healthz` 200 `index-BvBP5S1N` = train 1). One `railway up --service writer-studio-app --ci` in a foreground PowerShell, output to a file (not echoed; no secret-like line), exit 0, "Deploy complete". Primary checkout put back on `main`, clean.
**Verified LIVE:** `/healthz` 200 `{"ok":true,"build":"index-9_IzgSRv"}`; `/auth/me` 401; served JS `index-9_IzgSRv.js` 1036329 bytes md5 `3afa2c2e…` and CSS `index-RTdQSZR2.css` 249742 bytes md5 `9a46eeb3…`, BOTH IDENTICAL to a `build:web` of the tested tree (`F:\wrizo-work\chat1-train-76`, built before the deploy; no box-stamped bundle for this tree yet); `smoke-login.mjs` **PASS 6/6**. Railway: `bd9fc74a` SUCCESS, `0efebcf7` (train 1) REMOVING. Evidence (text, masked, credential-scanned, nothing found): `docs/evidence/box-logs/deploy-train2-52be7d6a/`.
**What production now serves:** train 1 (#69, #61, #60, the Corridor, #47, the Drive word, #57) PLUS #76 (a second window of the same page: the quiet line, the merge notice, a board's boxes merging through one helper) with the item85c S2 park, INK's Machina Doc word (`a893be13`, the Docs/doc words), the declaration commit `6a20db31`, #83 (`20ecb13d`, Arbor's page-meta colour), #81 (a window hears another window's sign-out and goes to the sign-in door), #64 (a caret the app places brings its line into the sheet) and main's #84 pw1 fix (harness only). NOT in it: flux-zoom-1 (`f338490e`), Arbor's ship, #70, #82, POLISH's 12a/12b/12c/12d/13, the #86 L line. Gates behind it: the full pair at the usual seven (above), browserless guards (above), FIX's speed slot at `0383eb94`'s bases (B within A at every size for #64 and #76; the speed probes were not re-run on the merged tip), the frames. NOT yet done (parked, Nick plays WoW): train 2's box legs.
**Merged:** `main` fast-forwarded to `52be7d6a` (the deployed tip; `e20382d8` was its ancestor), then this record on top. **Rollback target (ratcheted forward):** `git 52be7d6a · railway bd9fc74a`. The one before it, `git e97dde15 · railway 0efebcf7` (train 1), is REMOVING, so a rollback to it is a fresh `railway up` of `e97dde15` from the primary checkout on a clean tree, never a dashboard redeploy; then `a1718101 · cdf6779d` (#12n), REMOVED.
**POLISH's pairs (Actions, advisory):** 12b `e54edc7c` (run 43278921823): 247/254 both legs, the usual seven. 12c tip `cce4ab0d` with parks `e77b0e1a` underneath (run 43278945549): 247/254 both legs, the usual seven. 12a's tip moved to `4664ee68` (Fable 12:22; two driver fixes), so my run on `553f4fb2` (43287410739) was cancelled and 12a re-dispatched: run 43289792807. 12d `b3052f16` (proof `5927c54a`): run 43289814588. 13 `a7543b4c`: run 43278967644 (queued behind other lanes). All pending at this writing. Fable: TRAIN 3 = 12a, 12b, 12c, 12d, 13 when green (c13-standing takes the union of 12a's, 12b's and 12d's `--gone` lists at merge); #70 joins after its box check; step 14: POLISH builds `c13-14-archive.mjs` and applies nothing, I run its apply mode on main after train 3 has merged (a harness-only step, then a pair; lanes told a day ahead).
**ARBOR (bug #80):** `arbor/keyfix-80` @ `d159f5a4`: arbor2-4, arbor2-1 and arbor2-8-unit PASS; new `arbor-keyflip.mjs` FAIL 3/10 on both legs (run 43277044562): KF-FLIP a real red (the largest restyle at the writing keystroke touches 1096 of about 1992 elements), KF-READ and KF-LOOK-REST ARBOR's instrument faults (parked; successors KF-READ-B, KF-LOOK-REST-B). Re-dispatched at `2e999955` (run 43288120440, default leg, attribution lines); result to ARBOR.
**FIX:** `audit-writing-dir` @ `ce196d29` (two reader fixes in `lib/probe.mjs`, empty product diff) merges to main once FIX's `s4-freewrite` and `s4-card` runs show no other verdict moved; then FIX's 10,000-word Enter case (#77) is re-run on main, which is now train 2.
**Box queue (PARKED, Nick plays WoW today; Fable 11:05):** ARBOR's follow-up turn 7 (main interleaved with T2-on plus the W8c-M2 swap leg, about 30 min, on `f7fe9e50`) · INK's one-command turn (`box-latency-turn.mjs` on `flux-zoom-1` `b0ad2244`: L three whole runs on main, the zoomed-board probe, the green-L reference tree; about 25 min) · train 2's box legs (the confirmation) · #70's speed check. Runs tonight only if Wow, OBS and Steam are closed and the PC is idle, on a fresh read and my GO. Idle watcher re-armed (4 hours; the first one timed out with Wow up). Lanes told they may work normally today, tests on Actions. Nothing deployed beyond train 2 (`52be7d6a`); nothing else merged to main.

## (272) PRODUCTION IS NOW TRAIN 3: `git c6ba924c (tree 563b7e9b) · railway 6e18bfef-0772-4f9c-8951-efd99d75b26b`, bundle `index-ZBBFec1b`, smoke PASS 6/6, served bundle identical to the tested build; train 3 merged into main (`537abc41`); audit-writing-dir merged (`0f8e4d05`); bug #77 closed; bug #80's fix built and green (ARBOR, option (a)) — 2026-11-12 (chat 1)
**Fable (Nov 12, 1:17, 1:57 and 4:00 pm):** train 3 = `train-3` @ `c6ba924c` (= `b13e00ec` + INK's one-file `flux3-s3` fix; `52be7d6a` live is its ancestor; product diff against `52be7d6a` 33 files, +76 -2720); WRITTEN CLEARANCE to ship on Nick's standing word when (a) its full pair reads only the two known files on both legs (on this train the known set is TWO, `flux-v2-part2` and `polish10-14-frames`: 13 moved the other five usual-seven capture tools to `scripts/captures/`, 252 files), (b) the doors harness is green on its tip, (c) he has looked at its frames; `reflow-open` red again means HOLD; after the deploy: merge `ink/s3-mutant-anchors` (re-verified alone, both legs), then pair `fix-74-undo-caret` @ `bb8e6c56` (cleared, no box check). (b) and (c) he met at 4:00 pm (frames `F:\wrizo-work\chat1-t3c-frames`: 38 PNGs, standard set x 3 themes x 2 tones at 1366 + `old-link-pages` and `old-link-empty` per theme, page-drawer in Arbor only; `c13-12a-doors` PASS 17 both legs).
**The pairs on this train (Actions, advisory, 8 shards, both legs):** (1) `b13e00ec` (run 43298413727): 249/252 both legs; the two known + `flux3-s3` FAIL 1/38 `MUT-GUTTERWORK (landed)` 0 matches. Cause, measured on the bundles: the mutant anchor `/=700,(\w+)=72,(\w+)=26,(\w+)=24/` matches production's `bV=700,zE=72,cc=26,SV=24` (1) but not train 3's `BG=700,pj=72,nc=26,$G=24` (0): the minifier named a constant `$G` and `\w` does not match `$`; an instrument fault that follows the bundle's identifier names, no product change. INK's fix `c6ba924c` (original parked verbatim, successor `([\w$]+)`, new anchor-landed check): `flux3-s3` alone, both legs (run 43302973303): PASS 39. (2) `c6ba924c` (run 43305909231): parked 250/252 the two known; default 249/252, the two + `reflow-open.mjs` FAIL 1/28 (F [Machina]: a card's on-screen height with late fonts 0.1434 against prompt 0.1875; font-timing) = **bug #91** (Fable). Control, `reflow-open` alone, both legs, serial: 6 runs on `c6ba924c` and 6 on main `0f8e4d05`: 12/12 leg-runs PASS 28 on each; it did not reproduce outside a full pair. (3) `c6ba924c` (run 43318572386): default the two known; parked the two + `fx1.mjs` (a driver `waitFor` timeout in `freshLoosePage` at `fx1.mjs:81` after 16 passing checks, the page stayed on the front door; no verdict line); `reflow-open` PASS both legs. Control, `fx1` alone, both legs, serial: 3 runs on `c6ba924c` and 3 on main: 12/12 leg-runs PASS 20. I HELD (not deployed) and re-ran. (4) `c6ba924c` (run 43328678221): **both legs exactly the two known files, 250/252 each**; `c13-12a-doors` PASS 17, `flux3-s3` PASS 39, `reflow-open` PASS 28, `fx1` PASS 20, `logout-flush-walk` PASS 9, `arrival-signin-walk` PASS 15. Browserless on the tip: install 0, tsc desktop and server 0, `seed-guard` 36, `c13-standing` 11 (0 pending), `th-machina-source` 94. Merge points of the trial (mine, checked by POLISH): `c13-standing.mjs` the union of the `--gone` lists (10c: 11 + 12b + 12a; 10h: 11 + 12a + 12d) and 12d's `--changes` on the readers check; the persistence barrel the union of both branches' removals (projects line: getProjects, getProject, saveProject, createProject, createBinder); `overrides/machina.ts` keeps INK's `actionDelete: 'Delete doc'` and drops `backToDrawer` (12a deletes that term).
**The deploy (Nov 12, 23:50:04Z = 16:50:04 -07:00, 88 s):** primary checkout detached at `c6ba924c` (tree `563b7e9b`), changes 0, `railway status` = writer-studio / production / writer-studio-app, no box job (grant absent), Railway status page read (no incident; next maintenance Sunday Nov 15 08:00-08:30Z), live checked first (`index-9_IzgSRv` = train 2). One `railway up --service writer-studio-app --ci` in a foreground PowerShell, output to a file (not echoed; no secret-like line), exit 0, "Deploy complete". Primary checkout put back on `main`, clean. **Verified LIVE:** `/healthz` 200 `{"ok":true,"build":"index-ZBBFec1b"}`; `/auth/me` 401; served JS `index-ZBBFec1b.js` 995473 bytes md5 `f81bb01a…` and CSS `index-CKqEkBwe.css` 244682 bytes md5 `17a58adb…`, BOTH IDENTICAL to a `build:web` of the tested tree; `smoke-login.mjs` **PASS 6/6**. Railway: `6e18bfef` SUCCESS, `bd9fc74a` (train 2) REMOVING. Evidence (text, masked, credential-scanned, nothing found): `docs/evidence/box-logs/deploy-train3-c6ba924c/`.
**What production now serves:** train 2 (train 1 + #76, the item85c S2 park, INK's Doc word, #83, #81, #64) PLUS 12a (the old project screens deleted; `/project/:id`, its four sub-routes and `/sprint` stay only as a redirect by the door ruling: the project's first page, else its Drawer's Pages pop-out, else home; `store/ambient.ts` gone), 12b (`docs/map/tutor.md` says the nudges are removed; the two `tutorNudges*` keys gone), 12c (the narrow rail's Library slot deleted), 12d (the fragments code deleted; the stored field, its type and the server untouched), 13 (the six capture/probe scripts moved to `scripts/captures/`), and INK's `flux3-s3` anchor fix (harness). NOT in it: #70 (`94ad9ba4`, waits for the box speed check), `fix-74-undo-caret` (`bb8e6c56`), `fix-63-page-turn` (the sound switch; Nick approved the sounds, FIX hands a new sha), flux-zoom-1, Arbor's ship, bug #80's fix (`arbor/keyfix-80`), `ink/s3-mutant-anchors`. **Merged:** `train-3` as `537abc41` (`--no-ff` onto `0f8e4d05`; product tree of `537abc41` byte-identical to the deployed tree, `git diff c6ba924c 537abc41 -- apps` is `writing-audit/lib/probe.mjs` alone, FIX's merge). **Rollback target (ratcheted forward):** `git c6ba924c · railway 6e18bfef`. The one before it, `git 52be7d6a · railway bd9fc74a` (train 2), is REMOVING, so a rollback to it is a fresh `railway up` of `52be7d6a` from the primary checkout on a clean tree, never a dashboard redeploy; then `e97dde15 · 0efebcf7` (train 1), REMOVED.
**Merged to main this stretch:** FIX's `audit-writing-dir` @ `ce196d29` as `0f8e4d05` (harness only; s4-freewrite 75 verdict lines each side, 34 FAIL each, identical once numbers are stripped, only the expected y 401 to 418 moved; s4-card 267 lines, 0 differ; pair run 43295019791 249/256 both legs the usual seven). **Bug #77 closed** (FIX, run 43292928994 on `660c99db`, which was train 2): BG (10,000-word page, Enter at the end and in the middle) PASS in all three themes, WB PASS in all three, TB1 to TB3 PASS in all three, WR PASS in Arbor and Machina, FAIL only in Flux (the known #78, low). I re-read FIX's logs myself.
**POLISH's pairs before the merge (all advisory):** 12b `e54edc7c` 247/254 both legs; 12c `cce4ab0d` (parks `e77b0e1a` under it) 247/254 both legs; 13 `a7543b4c` 246/248; 12d `b3052f16` 248/255 both legs; 12a `4664ee68` default 248/255, parked 247/255 with `logout-flush-walk` FAIL 2/9: POLISH's `freshSprint` waited 6 s for a clean surface that only passed when the 20 s sync tick landed inside it; control alone: main PASS 9 both legs, old 12a tip FAIL 2/9 on BOTH legs, fix `f0f22ed7` PASS 9 both legs. Step 14 (Fable, 12:30 pm): POLISH's `c13-14-archive.mjs` @ `c13-14-archive-tool` `04fe9f1f` applies nothing; I run its apply mode on main now that train 3 has merged, then `check --base <parent> --strict`, then a pair; lanes told a day ahead (NOT yet done).
**ARBOR, bug #80:** `arbor/keyfix-80` @ `473bcebb` (option (a), Fable's ruling of 4:00 pm: on the Arbor redesign ModeStage no longer writes `--fade-dur` to `<html>`; it writes to `#root` and `#arbor2-mockup-bar`; live themes unchanged; ARBOR's finding: the last whole-document restyle was the room's live shade drawing, reached only through that `<html>` write at the first key): run 43327229271, both legs, 6/6 files OK: `arbor-keyflip` PASS 21 (KF-FLIP 249 of about 2000 elements, T2 1095; MUT-KF-FLIP-ROOT red; KF-TIMING PASS, 0 elements' timings differ from T2's `<html>` write at rest, receding and returning; MUT-KF-TIMING red), arbor2-1 35, arbor2-4 42, arbor2-8-unit 4, fx10, polish10-timing. Not merged. For the Wrizors (Fable's condition 1): `F:\wrizo-work\arbor-tmp\wrizors-bug80-timings.md`, relayed through Fable. Box proof (condition 2, once the Wrizors pass): ARBOR's TURN 8, `arbor-keycost-attr.mjs` on three bundles interleaved (T2 `f7fe9e50` `index-CO0fJNq-.js`, main `31a69f23` `index-B9fpcTSq.js`, fix `473bcebb` `index-DC0sN-ki.js`), about 30 to 40 min; it replaces the parked turn 7.
**INK:** `ink/s3-mutant-anchors` @ `411a70e5` (the other five `flux3-s3` mutant anchors hardened, harness only): accepted by Fable as a harness-only merge, re-verified alone on both legs by me (run 43332377003, result below). `flux-zoom-1` @ `04b56d8f` (guard 7: a board keeps its zoom for the session) not merged, waits for its box speed check. **Bug numbers:** #91 `reflow-open` F (Machina, font timing, did not reproduce alone), #87 the sign-in frames driver (FIX), #86 the `flux3-latency` L red on main (INK), #78 Flux WR block caret (low).
**Queue, tonight (Fable's GO is already given; each job needs Wow, OBS and Steam closed, an idle PC, a fresh read and my GO):** ARBOR's turn 8 (after the Wrizors' pass) · INK's one-command turn (`box-latency-turn.mjs` on `flux-zoom-1`) · train 2's box legs (a confirmation; a red there means a roll-back; train 3 is now live on top of it) · #70's speed check. Nick plays WoW today; the idle watcher timed out twice with Wow up and is re-armed (4 hours). Open on my side: `fix-74-undo-caret` pair (run 43332397983), the anchors re-verification (run 43332377003), `fix-63-page-turn` pair when FIX hands the sha, step 14's apply.

## (273) PRODUCTION IS NOW TRAIN 4: `git 065355ba (tree a5e467d6) · railway 58622c34-eda8-46af-9f68-08ebaa0ec67b`, bundle `index-B4nQ7hia`, smoke PASS 6/6, served bundle identical to the tested build; main fast-forwarded to `065355ba`; THE CLEARANCE RULE (a clearance is spent on any failure or stray red); train 3 stays live (no roll-back) — 2026-11-13 00:36Z / Nov 12, 5:36 pm local (chat 1)
**Fable (Nov 12, 5:05 and 5:25 pm):** TRAIN 3 STAYS LIVE, no roll-back; his 4:00 pm clearance named run 43318572386 and only one hold trigger (that gap is his); that run did not meet it (a stray `fx1` red on the parked leg), so deploying on the later run 43328678221 needed a NEW written clearance, and that step was mine. His 4:35 pm hold (bug #92 = fx1's red) never reached me. **RULE FROM NOW: a clearance is spent the moment one of its conditions fails or any stray red appears in any file; report and wait for a new written clearance; roll back to `52be7d6a · bd9fc74a` only on Fable's word** (if FIX's read of #91/#92 finds train 3's own changes at fault). FIX's read is in: **#92 (fx1) is a driver race** (the front door's Write button is disabled while auth loads, so the click in `freshLoosePage` did nothing); **#91's path is untouched by train 3**; roll-back question closed. FIX hands me a small harness branch for #92 (I merge it, I do not author it). The Wrizors PASSED ARBOR's timings file: `arbor/keyfix-80` @ `473bcebb` waits only on ARBOR's turn 8. Saved as a standing rule.
**TRAIN 4 (cleared for ONE run, Fable 5:25 pm):** `train-4` @ `065355bab726dac598ac77c1341411757bc54aae` = main `0e718b6e` + `fix-74-undo-caret` `bb8e6c56` (3 commits, base `660c99db`) + `fix-63-no-animation` `570019ed` (2 commits, base `0f8e4d05`) + `ink/s3-mutant-anchors` `411a70e5` (1 commit on `c6ba924c`), merged in that order, all clean; contains `c6ba924c` and `0e718b6e`; product diff against the live train 3 = 3 files (`ModeStage.tsx`, `textUndo.ts`, `12-studio-chrome.css`). Browserless: install 0, tsc desktop and server 0, `seed-guard` 36, **`c13-standing` 11 (0 pending)**, `th-machina-source` 94. The anchors branch alone on both legs (run 43332377003): PASS 44, six ANCHOR checks PASS. **Full pair (run 43335202807, 8 shards, both legs): exactly `flux-v2-part2` and `polish10-14-frames` non-OK, 250/252 on EACH leg**, which is the clearance's condition, met on that run.
**The deploy (Nov 13 00:36:29Z = Nov 12 17:36:29 -07:00, 91 s):** primary checkout detached at `065355ba` (tree `a5e467d6`), changes 0, `railway status` = writer-studio / production / writer-studio-app, no box job (grant absent), Railway status page read (no incident; next maintenance Sunday Nov 15 08:00-08:30Z), live checked first (`index-ZBBFec1b` = train 3). One `railway up --service writer-studio-app --ci` in a foreground PowerShell, output to a file (not echoed; no secret-like line), exit 0, "Deploy complete". Primary checkout put back on `main`, clean. **Verified LIVE:** `/healthz` 200 `{"ok":true,"build":"index-B4nQ7hia"}`; `/auth/me` 401; served JS `index-B4nQ7hia.js` 995705 bytes md5 `5b46c1a4…` and CSS `index-mcGSlRf8.css` 244437 bytes md5 `30c3803b…`, BOTH IDENTICAL to a `build:web` of the tested tree; `smoke-login.mjs` **PASS 6/6**. Railway: `58622c34` SUCCESS, `6e18bfef` (train 3) REMOVED. Evidence (text, masked, credential-scanned, nothing found): `docs/evidence/box-logs/deploy-train4-065355ba/`. **Merged:** main (`0e718b6e`) fast-forwarded to `065355ba` (train 4's base was main), then this record on top. **Rollback target (ratcheted forward):** `git 065355ba · railway 58622c34`. The one before it, `git c6ba924c · railway 6e18bfef` (train 3), is REMOVED, so a rollback to it is a fresh `railway up` of `c6ba924c` from the primary checkout on a clean tree, never a dashboard redeploy; then `52be7d6a · bd9fc74a` (train 2), REMOVED.
**What production now serves:** train 3 (train 2 + 12a, 12b, 12c, 12d, 13 and INK's flux3-s3 anchor fix) PLUS #74 (`fix-74-undo-caret`, the caret after an undo; `textUndo.ts`, `ModeStage.tsx`), #63's no-animation half (`fix-63-no-animation`, the page's turn is never an animation; `12-studio-chrome.css`) and INK's hardening of the other five `flux3-s3` mutant anchors (harness). NOT in it: the sound switch (`fix-63-page-turn` @ `068ddffd`, rides train 5 on a new clearance), #70 (`94ad9ba4`, waits for the box speed check), flux-zoom-1, Arbor's ship, bug #80's fix (`arbor/keyfix-80` @ `473bcebb`, waits on ARBOR's turn 8), FIX's #92 harness branch (not yet handed). Pairs before the train: `fix-74` `bb8e6c56` on its own base (run 43332397983): 249/256 both legs, the usual seven.
**The sound switch (Fable, 5:25 pm: pair it, send one Settings-row frame per theme; rides train 5 on a new clearance):** `fix-63-page-turn` @ `068ddffd` (6 commits above `0f8e4d05`: red-first `reds-63-sound`, the switch in the left rail's Settings, the Wrizors' two sounds `arbor-page-turn.wav` and `flux-line-feed.wav`); pair run 43336880409 (result not yet read at this writing). Frames, shot on a frames-only branch `fix-63-frames` @ `d870179b` (the one `settings-row.mjs` screen on top of `068ddffd`, no product change; run 43336978890, 3/3 captured), `F:\wrizo-work\chat1-sound-frames`: the Page-turn sound row reads On in Arbor (rail label Settings), On in Flux (Config) and Off in Machina (Controls, with its Cast row above it): the defaults the red-first check pins (Arbor on, Flux on, Machina off). I opened all three.
**The queue tonight (Fable's GO is given; each job needs Wow, OBS and Steam closed, an idle PC, a fresh read and my GO):** ARBOR's turn 8 (three bundles interleaved, replaces turn 7; Fable ruled option (a) accepted at 473bcebb; it does not wait for the Wrizors' pass) · INK's one-command turn · the live tree's box legs on `c6ba924c` (in place of train 2's; train 4 now sits on top of it, so ask Fable whether the legs should now run on `065355ba`) · #70's speed check. Nick plays WoW; the idle watcher is re-armed (4 hours). Step 14's apply (POLISH's `c13-14-archive-tool` @ `04fe9f1f`) is still to schedule, lanes told a day ahead.

## (274) PRODUCTION IS NOW TRAIN 5: `git 9172c04e (tree da71d478) · railway 15b3ca60-d15d-487d-9e1d-001ba6bae7e0`, bundle `index-Cm-ju7xg`, smoke PASS 6/6, served JS, CSS and both new sound files identical to the tested build; main fast-forwarded to `9172c04e`; the sound switch (#63) and FIX's #92 harness fix are live — 2026-11-13 01:28:52Z / Nov 12, 6:28 pm local (chat 1)
**Fable (Nov 12, 5:50 and 6:15 pm):** /healthz check closed (I fetched it seven times, five spaced 3 s apart with no-cache headers plus two plain ones, all 200 and all `index-B4nQ7hia`; his first answer `index-ZBBFec1b` was his tool's cache); TRAIN 5 = main `a98990cd` + `fix-63-page-turn` @ `068ddffd` + `fix-92-write-door-wait` @ `f1df5b23` (harness only, 10 files; accepted); he looked at all three Settings-row frames: PASS. CLEARANCE FOR ONE RUN ONLY: the FIRST full pair on train 5's tip; if it read exactly `flux-v2-part2` and `polish10-14-frames` on both legs, `c13-standing` passes and the train contains `065355ba`, DEPLOY; anything else spends it. Train 5 stays AS BUILT on `068ddffd`; FIX moved `fix-63-page-turn` to `0eb8f115` (#94: one CSS line, the On/Off gap), which rides TRAIN 6 (own clearance; pair it after train 5's deploy, one Settings-row frame per theme). Tonight's box legs run on whatever is live when the queue starts. Step 14: apply after train 5's deploy, on its own commit; report the census before and after.
**TRAIN 5:** `train-5` @ `9172c04e5bd8c446cf521a6833e8539ce59efd83` = main `a98990cd` + `fix-63-page-turn` `068ddffd` (4 commits above main) + `fix-92-write-door-wait` `f1df5b23` (1 commit), merged in that order, both clean; contains `065355ba`; product diff against the live train 4: the sound switch only (`arbor-page-turn.wav`, `flux-line-feed.wav`, `assets.d.ts`, `pageTurnSound.ts`, `pageTurnPlay.ts`, `SettingsPanel.tsx`, `ModeStage.tsx`, `12-studio-chrome.css`). Browserless: install 0, tsc desktop and server 0, `seed-guard` 36, `c13-standing` 11 (0 pending), `th-machina-source` 94. **First and only full pair (run 43342173029, 8 shards, both legs): exactly `flux-v2-part2` and `polish10-14-frames` non-OK, 250/252 on EACH leg** (`flux3-s3` PASS, `fx1` PASS, `reflow-open` PASS 28). The sound switch's own pair on its old base `0f8e4d05` (run 43336880409): 248/256 both legs, the usual seven + `flux3-s3` (the `$G` regex fault INK's fix `c6ba924c` had already cured; train 5 contains it).
**The deploy (Nov 13 01:28:52Z = Nov 12 18:28:52 -07:00, 53 s):** primary checkout detached at `9172c04e` (tree `da71d478`), changes 0, `railway status` = writer-studio / production / writer-studio-app, no box job (grant absent), Railway status page read (no incident; next maintenance Sunday Nov 15 08:00-08:30Z), live checked first (`index-B4nQ7hia` = train 4). One `railway up --service writer-studio-app --ci` in a foreground PowerShell, output to a file (not echoed; no secret-like line), exit 0, "Deploy complete". Primary checkout put back on `main`, clean. **Verified LIVE:** `/healthz` 200 `{"ok":true,"build":"index-Cm-ju7xg"}`; `/auth/me` 401; served JS `index-Cm-ju7xg.js` 996714 bytes md5 `d742835b…`, CSS `index-mcGSlRf8.css` 244437 bytes md5 `30c3803b…`, and the two sound files `arbor-page-turn-BXqwEC45.wav` (25214 bytes, md5 `f92c37ef…`) and `flux-line-feed-3ge2r_ku.wav` (11678 bytes, md5 `0307f75e…`), ALL IDENTICAL to a `build:web` of the tested tree; `smoke-login.mjs` **PASS 6/6**. Railway: `15b3ca60` SUCCESS, `58622c34` (train 4) REMOVING. Evidence (text, masked, credential-scanned, nothing found): `docs/evidence/box-logs/deploy-train5-9172c04e/`. **Merged:** main (`a98990cd`) fast-forwarded to `9172c04e`, then this record on top. **Rollback target (ratcheted forward):** `git 9172c04e · railway 15b3ca60`. The one before it, `git 065355ba · railway 58622c34` (train 4), is REMOVING, so a rollback to it is a fresh `railway up` of `065355ba` from the primary checkout on a clean tree, never a dashboard redeploy; then `c6ba924c · 6e18bfef` (train 3), REMOVED. Roll back only on Fable's word.
**What production now serves:** train 4 PLUS the sound switch (#63: the left rail's Settings "Page-turn sound: On / Off", remembered per theme on the device; defaults Arbor on, Flux on, Machina off; the Wrizors' two sounds) and FIX's #92 harness fix (the front door's Write click waits for auth; harness). NOT in it: #94's CSS line (`fix-63-page-turn` @ `0eb8f115`, the On/Off gap; train 6), #70 (`94ad9ba4`, box speed check), flux-zoom-1, Arbor's ship, bug #80's fix (`arbor/keyfix-80` @ `473bcebb`, waits on ARBOR's turn 8).
**Open:** train 6 (`fix-63-page-turn` @ `0eb8f115`: pair, one Settings-row frame per theme, own clearance), step 14's apply (`c13-14-archive-tool` @ `04fe9f1f`, on its own commit after this deploy, census before and after), the box queue tonight (ARBOR's turn 8, INK's one-command turn, the live tree's box legs, #70's speed check; each needs Wow, OBS and Steam closed, an idle PC, a fresh read and my GO). The clearance rule stands (saved): a clearance is spent on any failed condition or stray red.

## (275) PRODUCTION IS NOW TRAIN 6: `git 4eeb06d1 (tree b0d05be4) · railway 39a94e18-2038-4d9d-82e3-0c0adfd2dc1a`, bundle `index-Cz1Drss5`, smoke PASS 6/6, served JS, CSS and both sounds identical to the tested build; main fast-forwarded to `4eeb06d1`; STEP 14 MERGED (`923efd1b`): 475 parked records moved to `scripts/harness/archive/` — 2026-11-13 02:43:08Z / Nov 12, 7:43 pm local (chat 1)
**Fable (Nov 12, 6:50 and 7:40 pm):** train 5 recorded (`9172c04e · 15b3ca60 · index-Cm-ju7xg`); TRAIN 6 = `fix-63-page-turn` @ `0eb8f115` (#94, one CSS line, the On/Off gap) + `fix-91-steady` @ `dfd89c21` (harness only, `reflow-open.mjs`; accepted) on main; he read `4eeb06d1` (contains `9172c04e`; product diff against live = one CSS line) and looked at all three Settings-row frames in `chat1-t6-frames`: PASS. CLEARANCE FOR ONE RUN ONLY: if full pair run 43351180567 read exactly `flux-v2-part2` and `polish10-14-frames` on both legs, DEPLOY `train-6` @ `4eeb06d1`; anything else spends it. STEP 14 (`step-14-apply` @ `43a51454`): his word to MERGE after train 6's deploy (he read the diff: 245 files, no product file, records moved to `scripts/harness/archive/`; merge even if train 6 is held).
**TRAIN 6:** `train-6` @ `4eeb06d12612f4dd28c37c83ab5a03ac14007f0e` = main `8d10bd88` + `fix-63-page-turn` `0eb8f115` (merged `d7cbd80c`; auto-merged `18-desk-rail.css`) + `fix-91-steady` `dfd89c21` (touches `reflow-open.mjs` only; no overlap with step 14's files); contains `9172c04e`; product diff against the live train 5: `18-desk-rail.css`, one line. Browserless: install 0, tsc desktop and server 0, `seed-guard` 36, `c13-standing` 11 (0 pending), `th-machina-source` 94. Earlier pair on the tip before `fix-91-steady` (`d7cbd80c`, run 43345594063): exactly the two known files on both legs. **First and only full pair on the tip (run 43351180567, 8 shards, both legs): exactly `flux-v2-part2` and `polish10-14-frames` non-OK, 250/252 on EACH leg** (`fx1` PASS, `reflow-open` PASS 28). Settings-row frames (run 43345609753, `F:\wrizo-work\chat1-t6-frames`, shot on `d7cbd80c`, product-identical to the deployed tip: the two tips differ by `reflow-open.mjs` only): On/Off gap tight in all three themes; Arbor on, Flux on, Machina off.
**The deploy (Nov 13 02:43:08Z = Nov 12 19:43:08 -07:00, 101 s):** primary checkout detached at `4eeb06d1` (tree `b0d05be4`), changes 0, `railway status` = writer-studio / production / writer-studio-app, no box job (grant absent), Railway status page read (no incident; next maintenance Sunday Nov 15 08:00-08:30Z), live checked first (`index-Cm-ju7xg` = train 5). One `railway up --service writer-studio-app --ci` in a foreground PowerShell, output to a file (not echoed; no secret-like line), exit 0, "Deploy complete". Primary checkout put back on `main`, clean. **Verified LIVE:** `/healthz` 200 `{"ok":true,"build":"index-Cz1Drss5"}`; `/auth/me` 401; served JS `index-Cz1Drss5.js` 996714 bytes md5 `d742835b…` (same bytes as train 5's `index-Cm-ju7xg.js`, a new file name only), CSS `index-CLrdYJHw.css` 244464 bytes md5 `9977ba4b…` (the one-line change), and the two sound files unchanged (`f92c37ef…`, `0307f75e…`), ALL IDENTICAL to a `build:web` of the tested tree; `smoke-login.mjs` **PASS 6/6**. Railway: `39a94e18` SUCCESS, `15b3ca60` (train 5) REMOVING. Evidence (text, masked, credential-scanned, nothing found): `docs/evidence/box-logs/deploy-train6-4eeb06d1/`. **Rollback target (ratcheted forward):** `git 4eeb06d1 · railway 39a94e18`. The one before it, `git 9172c04e · railway 15b3ca60` (train 5), is REMOVING, so a rollback to it is a fresh `railway up` of `9172c04e` from the primary checkout on a clean tree, never a dashboard redeploy; then `065355ba · 58622c34` (train 4), REMOVED. Roll back only on Fable's word.
**What production now serves:** train 5 (train 4 + the sound switch + #92's harness fix) PLUS #94 (the On/Off gap in the Page-turn sound row; `18-desk-rail.css`) and `fix-91-steady` (harness). NOT in it: #70 (`94ad9ba4`, box speed check), flux-zoom-1, Arbor's ship, bug #80's fix (`arbor/keyfix-80` @ `473bcebb`, waits on ARBOR's turn 8).
**STEP 14 MERGED (Fable's word):** `step-14-apply` @ `43a51454` (parent `61af64b7` = main `8d10bd88` + POLISH's archive tool `c13-14-archive-tool` @ `04fe9f1f`, merged) merged onto `4eeb06d1` as **`923efd1b8e7f5583b35afb3870555d736747e38c`** (`--no-ff`). **Census before:** 504 records in 127 files (5394 lines), 475 qualify (parked in a commit inside both #12n `a1718101` and train 1 `e97dde15`) in 122 files (5117 lines). **Census after:** 29 records in 18 files (277 lines), 0 qualify. The apply commit's own check, `check --base 61af64b7 --strict`: PASS (STRUCTURE 475 pointers / 475 archived records; RECORDS 504 at the base = 29 live + 475 archived since; `pok(` 357 -> 357; 5117 lines removed, every one found verbatim in an archive record; liveness: dropping one archived record is caught, and `--plant drop` goes red). On the merged tree: `check` (structure) PASS, census 29 / 0, `seed-guard` 36, `c13-standing` 11 (0 pending). Pair on the apply tip (run 43346067500): exactly the two known files on both legs, 250/252. **Diff of the merge against the deployed train 6: 245 files, 0 under `src/`; 244 under `apps/desktop/scripts/harness/` (122 harness files rewritten, 122 new `archive/*.parked.md`) and the tool `apps/desktop/scripts/c13/c13-14-archive.mjs`.** Not deployed (harness only; production still `4eeb06d1`, whose tree this does not change).
**Open:** ARBOR's turn 8 (three bundles interleaved; bug #80's fix waits on it), INK's one-command turn, the live tree's box legs (now on `4eeb06d1`), #70's speed check; each needs Wow, OBS and Steam closed, an idle PC, a fresh read and my GO; the idle watcher is armed. The clearance rule stands.

## (276) PRODUCTION IS NOW TRAIN 7: `git 1c9566c8 (tree 6cc726e7) · railway fc39f54d-26ba-4dd7-b238-ccfd94d67522`, bundle `index-Cg3TK-Bx`, smoke PASS 6/6, served JS and CSS identical to the tested build; main already at `1c9566c8` (POLISH's archive-check fix and `fix-67` merged ahead of it); `fix-67` (the Flux block on the start of the wrapped line after Down, Up or Home) is live; train 8 pair dispatched — 2026-11-13 05:32:36Z / Nov 12, 10:32 pm local (chat 1)
**Fable (Nov 12, 8:55 and 10:30 pm):** merge POLISH's step 14 fix `12250431` and `fix-67-flux-wrap-start` @ `3a0b96cb` (both done, fast-forwards on main); Wire In's return chip is hidden by design while wired in. 10:30 pm: "TRAIN 7: GO. DEPLOY 1c9566c8 now on run 43361738517" (he read `chat1-t7pair`: only the two known files on both legs; the repo contains `4eeb06d1`; product diff = `FluxBlockCaret.tsx` only). NIGHT RULE: once Nick posts "PC is quiet until morning", no deploy until the box queue has finished. TRAIN 8 = main + `fix-65-up-last-line` @ `39e083b2`: pair it tonight, it deploys in the morning on a one-run clearance from him. `fix-79-device-merge`: do NOT merge (three things owed by FIX). Box queue tonight: ARBOR's turn 8, INK's one-command turn then INK's Wire In turn (GO), the live tree's box legs, #70's speed check.
**TRAIN 7:** `train-7` @ `1c9566c8649d3fecbaa793d5ce2c1fffad97abc3` = main `12250431` + `fix-67-flux-wrap-start` `3a0b96cb` (`--no-ff`, clean); contains `4eeb06d1`; product diff against the live train 6: `FluxBlockCaret.tsx` only. Browserless on the tip: install 0, tsc desktop and server 0, `seed-guard` 36, `c13-standing` 11 (0 pending), `th-machina-source` 94. **Full pair (run 43361738517, 8 shards, both legs): exactly `flux-v2-part2` and `polish10-14-frames` non-OK, 250/252 on EACH leg.** (Correction to an earlier line of mine: run 43361752890 is INK's one-shard run, not train 7's pair.)
**The deploy (Nov 13 05:31:05Z = Nov 12 22:31:05 -07:00, 90 s):** primary checkout detached at `1c9566c8` (tree `6cc726e7`), changes 0, `railway status` = writer-studio / production / writer-studio-app, no box job (grant absent; no box turn had started), Railway status page read (no incident; next maintenance Sunday Nov 15 08:00-08:30Z), live checked first (`index-Cz1Drss5` = train 6). One `railway up --service writer-studio-app --ci` in a foreground PowerShell, output to a file (not echoed), exit 0, "Deploy complete". Primary checkout put back on `main`, clean. **Verified LIVE:** `/healthz` 200 `{"ok":true,"build":"index-Cg3TK-Bx"}`; `/auth/me` 401; served JS `index-Cg3TK-Bx.js` 997891 bytes md5 `068b73ec…` and CSS `index-CLrdYJHw.css` 244464 bytes md5 `9977ba4b…` (unchanged from train 6), BOTH IDENTICAL to a `build:web` of the tested tree; `smoke-login.mjs` **PASS 6/6**. Railway: `fc39f54d` SUCCESS, `39a94e18` (train 6) REMOVING. Evidence (text, masked, credential-scanned, nothing found): `docs/evidence/box-logs/deploy-train7-1c9566c8/`. **Rollback target (ratcheted forward):** `git 1c9566c8 · railway fc39f54d`. The one before it, `git 4eeb06d1 · railway 39a94e18` (train 6), is REMOVING, so a rollback to it is a fresh `railway up` of `4eeb06d1` from the primary checkout on a clean tree, never a dashboard redeploy. Roll back only on Fable's word.
**What production now serves:** train 6 PLUS `fix-67` (the Flux block stands on the start of the wrapped line after Down, Up or Home). NOT in it: `fix-65-up-last-line` (train 8), #70 (`94ad9ba4`, box speed check), flux-zoom-1, flux-wire-in-1, Arbor's ship, bug #80's fix (`arbor/keyfix-80` @ `473bcebb`, waits on ARBOR's turn 8).
**TRAIN 8 (pair only, no deploy):** `train-8` @ `5eb5741077db6408ccf17a748f0087d3b80975fb` = main `1c9566c8` + `fix-65-up-last-line` `39e083b2` (6 commits: the red-first `reds-65`, then `rowsVertical.ts` and 5 lines in `ForwardOnlyEditor.tsx`; `--no-ff`, clean); contains `1c9566c8`; product diff against live train 7: `rowsVertical.ts` (new) and `ForwardOnlyEditor.tsx`. Browserless: install 0, tsc desktop and server 0, `seed-guard` 36, `c13-standing` 11 (0 pending), `th-machina-source` 94. Pair dispatched: run 43372807843 (8 shards, both legs; result not yet read at this writing). It deploys only on Fable's one-run clearance in the morning.
**Lane news:** INK's `flux-wire-in-1` @ `23832eed`, full pair (run 43364725985): 252/254 on both legs, the only non-OK files the usual two (`guided-w2-part2`, `b2-1`, `m1` OK; 16 files swept; chip re-point W5/T7/T8 136/136); frames in `F:\wrizo-work\INK-wirein-frames`; its box turn waits on tonight's one-command turn and Fable's GO. An earlier pair on `e7596ef6` (run 43360656214) had read `guided-w2-part2` as a third non-OK file (251/254).
**Open:** the box queue tonight (ARBOR's turn 8, INK's one-command turn then INK's Wire In turn, the live tree's box legs now on `1c9566c8`, #70's speed check); each needs Wow, OBS and Steam closed, an idle PC, a fresh read and my GO (Wow was up at the last read, 05:30Z); the idle watcher is armed. Train 8's pair read and Fable's clearance. The clearance rule stands.

## (277) PRODUCTION IS NOW TRAIN 8: `git 5eb57410 (tree c50873c0) · railway d742b5a5-8413-471d-96e0-e208a83202b4`, bundle `index-DS7J6f8J`, smoke PASS 6/6, served JS and CSS identical to the tested build; `fix-65-up-last-line` (#65: Up from a row's first line into a wrapped row above lands on its last line) is live; main merged with `train-8`; the new rule: run a fix's own `reds-NN` on the train's tip before it deploys (until bug #96 is fixed) — 2026-11-13 06:22Z / Nov 12, 11:22 pm local (chat 1)
**Fable (Nov 12, 11:25 pm):** train 7's deploy line asked for (sent); TRAIN 8 @ `5eb57410` read (`chat1-t8pair`, only the two known files on both legs; repo contains `1c9566c8`; `rowsVertical.ts` plus 5 lines in `ForwardOnlyEditor.tsx`); "your catch is right": dispatch the audit workflow for `reds-65` on `5eb57410`. CLEARANCE: DEPLOY train 8 when `reds-65` is green in all three themes on that tip; a red spends it; if Nick has posted "PC is quiet until morning" it deploys in the morning after the box queue. RULE until bug #96 is fixed: run a fix's own `reds-NN` on the train's tip before it deploys. `fix-79-device-merge` @ `d7c2401d` accepted by him: it merges after FIX's mutant re-run is red; then train 9 on its own, needing a one-run clearance.
**Why the rule:** the pair does not run the `writing-audit/` checks, so a fix's own red-first file is never read by it. (Train 8's pair, run 43372807843, read exactly `flux-v2-part2` and `polish10-14-frames` non-OK, 250/252 on EACH leg, and `reds-65` was not among its files.)
**TRAIN 8:** `train-8` @ `5eb5741077db6408ccf17a748f0087d3b80975fb` = main `1c9566c8` (train 7) + `fix-65-up-last-line` `39e083b2` (6 commits: red-first `reds-65`, `rowsVertical.ts`, 5 lines in `ForwardOnlyEditor.tsx`); `--no-ff`, clean; product diff against live train 7: those two product files only. Browserless: install 0, tsc desktop and server 0, `seed-guard` 36, `c13-standing` 11 (0 pending), `th-machina-source` 94. **`reds-65` on the tip (`writing-audit.yml`, `--ref audit/writing-1 -f ref=5eb57410`, run 43377619161): PASS in all three themes** (plateau = Arbor, flux, machina; flag off, light, 1366). **Red control** (run 43377924278, ref `65068729` = the red-first commit, the check with no fix): **FAIL, 5 cases, in each of the three themes**, so the check can tell the fix from its absence. (A first control on main `1c9566c8`, run 43377634532, failed in each theme with "Cannot find module reds-65.mjs": main has no such file, so that run proves nothing and is not a control.)
**The deploy (Nov 13 06:20:35Z = Nov 12 23:20:35 -07:00, 83 s):** primary checkout detached at `5eb57410` (tree `c50873c0`), changes 0, `railway status` = writer-studio / production / writer-studio-app, no box job (grant absent), Railway status page read (no incident; next maintenance Sunday Nov 15 08:00-08:30Z), live checked first (`index-Cg3TK-Bx` = train 7). Nick had not posted "PC is quiet until morning". One `railway up --service writer-studio-app --ci` in a foreground PowerShell, output to a file (not echoed), exit 0, "Deploy complete". Primary checkout put back on `main`, clean. **Verified LIVE:** `/healthz` 200 `{"ok":true,"build":"index-DS7J6f8J"}`; `/auth/me` 401; served JS `index-DS7J6f8J.js` 999829 bytes md5 `6cf02da6…` and CSS `index-CLrdYJHw.css` 244464 bytes md5 `9977ba4b…` (unchanged), BOTH IDENTICAL to a `build:web` of the tested tree; `smoke-login.mjs` **PASS 6/6**. Railway: `d742b5a5` SUCCESS, `fc39f54d` (train 7) REMOVING. Evidence (text, masked, credential-scanned, nothing found): `docs/evidence/box-logs/deploy-train8-5eb57410/`. **Merged:** `train-8` into main `--no-ff` (main already carried a ledger commit above train 7's tip), then this record. **Rollback target (ratcheted forward):** `git 5eb57410 · railway d742b5a5`. The one before it, `git 1c9566c8 · railway fc39f54d` (train 7), is REMOVING, so a rollback to it is a fresh `railway up` of `1c9566c8` from the primary checkout on a clean tree, never a dashboard redeploy. Roll back only on Fable's word.
**What production now serves:** train 7 PLUS `fix-65` (Up lands on the last visual line of the wrapped paragraph above). NOT in it: `fix-79-device-merge` (`d7c2401d`, waits on FIX's mutant re-run; train 9), #70 (`94ad9ba4`, box speed check), flux-zoom-1, flux-wire-in-1 (INK's tip now `6d396233`, scripts only on top of `23832eed`; pair on `23832eed` read 252/254 on both legs, the usual two), Arbor's ship, bug #80's fix (`arbor/keyfix-80` @ `473bcebb`, waits on ARBOR's turn 8).
**Open:** the box queue tonight (ARBOR's turn 8, INK's one-command turn then INK's Wire In turn, the live tree's box legs now on `5eb57410`, #70's speed check): each needs Wow, OBS and Steam closed, an idle PC, a fresh read and my GO (Wow was up at 05:30Z); the idle watcher is armed. Train 9 (`fix-79`) after FIX's re-run. The clearance rule and the `reds-NN` rule stand.

## (278) TRAIN 9 CANDIDATE (#79, two devices one page) READS THREE NEW REDS IN THE PAIR; NOT MERGED, NOT DEPLOYED; `browserless.yml` HAS BEEN RED ON MAIN SINCE NOV 11 (writing-format-proof); the box has not run (Wow up, no night message) — 2026-11-13 07:40Z / Nov 13, 12:40 am local (chat 1)
**Fable (Nov 13, 12:05 am):** train 8 recorded; "good catch voiding your own control on main"; `fix-79-device-merge` @ `d7c2401d` CLEARED TO MERGE (mutant red on the new store); TRAIN 9 = main `5197960d` + #79, on its own: build and pair tonight on Actions, run #79's own checks (`sync-devices-79` C1 to C9, the real-app round D); DO NOT DEPLOY tonight (a sync-engine change ships in daylight after he reads the tip; one-run clearance in the morning). The box queue has his GO for every item (ARBOR's turn 8, INK's one-command turn, INK's Wire In turn, the live tree's box legs on train 8, #70's speed check); it needs only Nick's night message and a fresh idle read. #96: FIX builds the `wa-red-60` to `wa-red-79` wrappers; each must pass three times in a row on Actions before I merge it.
**TRAIN 9, first tip** (`2fb785e9`, main + `fix-79` `d7c2401d`): `c13-standing` FAIL: `c13-10h-persistence` 2/7 (the new part `syncBase.ts` named the cache; the barrel exported two extra names and did not load the part). Main is 11/11. Sent to FIX (the product is fixed, not the guard). Its pair was cancelled (stale). **Second tip** (FIX's `fix-79-device-merge` @ `e8e8d16f`; `train-9` @ `54225c1e714c43110c490947fd2b91ef0431546a` = main `5197960d` + it, `--no-ff`, contains train 8): install 0, tsc desktop and server 0, `seed-guard` 36, **`c13-standing` 11 (0 pending)**, `th-machina-source` 94. **#79's own checks on the tip: `sync-devices-79` (run 43384146237) PASS C1 to C9; `sync-open-editor-79` (run 43384261456) PASS in plateau (Arbor), flux and machina.** (A first sync-devices run was cancelled because two audits on one ref share a run group: dispatch them one at a time.) **Full pair (run 43384129869, 8 shards, both legs): 247/252 on EACH leg.** Non-OK: `flux-v2-part2` and `polish10-14-frames` (the usual two) plus THREE NEW, all from #79's `sync.ts` change: `sync-generation` and `item224a-sync-integrity` (NOVERDICT: ERR_MODULE_NOT_FOUND for the new `syncBase` module in their scratch copies) and `b101` (FAIL G5, 72/73: a source pin on `sync.ts`). FIX told; they are FIX's to fix on #79's branch (park-never-edit for G5). `fix-79` is NOT merged to main (the standing rule: a red in the pair is not a merge). Not deployed.
**`browserless.yml` red on main since Nov 11:** `scripts/writing-format-proof.mjs` fails on every push to main since the Flux Corridor merge (`37a9ccd2`, first red run on `d60c873d`, Nov 11 11:20Z; last green `31a69f23`, Nov 11 08:30Z): 22 reds, 18 greens in the last 40 runs; typecheck and build pass. Not from #79 (red on main `5197960d`). No owner yet; over a day, so it goes to Fable today. Not attributed beyond the first red commit (no control run yet).
**Lane news:** INK's Wire In tip is now `flux-wire-in-1` @ `3a403bc2` (scripts only on top of `23832eed`; product build unchanged, the 252/254 pair stands): the idle line shows 4.0 s after the last key or pointer move (4004 ms measured), never sooner than about 7.6 s after entry; W12b pins it, two landed mutants red, flag-off check 22/22 on both legs (run 43384007470); frames in `F:\wrizo-work\INK-wirein-frames2\frames`.
**Box:** the idle watcher timed out (4 h, never idle: Wow up, 16000 cpu-seconds) and is re-armed (`bmsxeae6m`). No box job has run tonight; the grant is absent. Production is still train 8 (`5eb57410 · d742b5a5`).

## (279) TRAIN 9 TIP `91382b39` IS CLEAN ON EVERY GATE (pair = the usual two, `browserless.yml` GREEN, `c13-standing` 11/11, #79's own checks PASS in all three themes); NOT merged to main and NOT deployed (daylight, on Fable's one-run clearance) — 2026-11-13 08:40Z / Nov 13, 1:40 am local (chat 1)
**Fable (Nov 13, 1:00 am):** #79's product change `d7c2401d` → `29847b61` (4 files, +11 −18) ACCEPTED; re-run the guards, #79's own checks and one full pair on the new tip. `browserless.yml` red on main: INK owns the fix. NEW GATE from now: `browserless.yml` must be GREEN on a train's tip before it deploys; train 9 takes INK's fix in first. Train 9 ships in daylight on his one-run clearance; nothing deploys tonight. The Corridor has the Wrizors' pass; its box turn is in tonight's queue.
**FIX's third tip** (`fix-79-device-merge` @ `29847b61`, harness files only on top of `e8e8d16f`, no product change): `sync-generation` (fixture writes the real `syncBase` into its scratch copy; T1 parked verbatim, T1b replaces it; S2d and a landed mutant M3; 19 → 21), `item224a-sync-integrity` (scratch copy includes `store/persistence/syncBase`), `b101` (G5 parked verbatim, G5b; B2c and a landed mutant; 73 → 75). **INK's browserless fix:** `ink/format-proof-scratch` @ `a4bf116a` (one file, `writing-format-proof.mjs`): the proof's scratch copy lacked `flux3/flag.ts` (which `fontRoster.ts` now imports), and the WORD BACKSPACE mutant's anchor was stale; both fixed by the law (SIBLINGS list; the old mutant line kept verbatim with SUPERSEDED and a successor); proof 143/143, all 30 mutants KILLED (INK's run on a throwaway branch).
**TRAIN 9 (final tip):** `train-9b` @ `91382b39453f9afc9c6aaff1058af5801f549f1e` = main `bb64db37` + `ink/format-proof-scratch` `a4bf116a` + `fix-79-device-merge` `29847b61` (`--no-ff`, both clean); contains train 8 `5eb57410`; product diff against live train 8: #79's four product files only (`persistence.ts`, `persistence/core.ts`, `persistence/syncApply.ts`, `persistence/syncBase.ts`, `store/sync.ts`). Browserless: install 0, tsc desktop and server 0, `seed-guard` 36, **`c13-standing` 11 (0 pending)**, `th-machina-source` 94. **`browserless.yml` on the tip (dispatched on the branch, run 43389527243): SUCCESS**; `writing-format-proof` 143/143. **Full pair (run 43389540143, 8 shards, both legs): exactly `flux-v2-part2` and `polish10-14-frames` non-OK, 250/252 on EACH leg.** **#79's own checks on the tip: `sync-devices-79` (run 43389553313) PASS, 20 checks, 0 failing (C1 to C9); `sync-open-editor-79` (run 43389871871) PASS in plateau (Arbor), flux and machina.** The same product tip without INK's fix (`train-9` @ `c1c742e2`): pair 43388507470 exactly the two known on both legs (250/252), `sync-devices-79` PASS (20/0), `sync-open-editor-79` PASS. (The earlier two tips read red and were held: `2fb785e9` `c13-standing` 10h; `54225c1e` pair 247/252, three #79-caused reds; ledger 278.)
**Not merged, not deployed.** Main is `bb64db37`; `train-9b` is on origin. Fable cleared #79 to merge earlier; INK's fix is the other half of the tip; I am asking him for one word to fast-forward main to `91382b39` (a lane branch is his word, not mine). Production is train 8 (`5eb57410 · d742b5a5`). **Open:** the box queue (Wow up, no night message; idle watcher `bmsxeae6m` armed), the morning clearance for train 9, #96's wrappers (each three times in a row before I merge it).

## (280) MAIN NOW CARRIES TRAIN 9 (`eb056ca3`, merge of `train-9b` @ `91382b39`); CLEARANCE TO DEPLOY IT AFTER THE BOX QUEUE; the night rule is in force; the box queue has NOT started (a Chrome renderer holds ~1.4 cores) — 2026-11-13 09:30Z / Nov 13, 2:30 am local (chat 1)
**Fable (Nov 13, 2:25 am):** Nick (2:17 am): "the PC is now quiet": the night rule is in force. Start the box queue on a fresh idle read; every item has his GO: ARBOR's turn 8, INK's one-command turn, INK's Wire In turn, the live tree's box legs (train 8, `5eb57410`), #70's speed check. INK's fix `a4bf116a` ACCEPTED (the product was fine). TRAIN 9 = `train-9b` @ `91382b39`: MERGE it into main now (a merge commit is fine). **CLEARANCE TO DEPLOY**, for runs 43389540143 (pair), 43389527243 (browserless), 43389553313 and 43389871871 on `91382b39`: deploy AFTER the box queue has finished, not before; conditions: the product tree deployed is identical to `91382b39`'s (nothing else under `apps/` on main) and smoke passes; anything else spends it. Never merge `ink/format-proof-mutants-run`.
**Merged:** `train-9b` @ `91382b39` into main as `eb056ca3` (`--no-ff`, on top of the ledger commit `94b89f83`). `git diff 91382b39 eb056ca3 -- apps` is EMPTY: the product tree on main is identical to the cleared tip's. Production is still train 8 (`5eb57410 · d742b5a5`).
**The box read (09:28Z, fresh):** grant absent; no Wow, OBS, Steam; ports 3400/3401/3410/3411/54335/54337 closed; no harness browser (20 Chromium-family processes are the system's Windows Search, DriveFS and Spotify web views); the accepted residents only (machina2-play, the machina-mockup server, the postgres MCP, Battle.net). **NOT IDLE:** the machine runs about 17 to 20 cpu-seconds per 6 s (the bar is under 6): one Chrome renderer (pid 41364, started Nov 12 8:20 am, 75758 cpu-seconds in all) takes about 1.4 cores, with other Chrome work on top. Nothing of mine is running. I close nothing myself. No GO has gone to any lane; the idle watcher (`bmsxeae6m`) is armed and fires on a sustained idle read.

## (281) PRODUCTION IS NOW TRAIN 9: `git 91382b39 (tree e14474f7) · railway 57b14ef8-f56c-4f9f-8ba7-1950822c77da`, bundle `index-Dh1AswQ2`, smoke PASS 6/6, served JS and CSS identical to the tested build; #79 (two devices, one page) and INK's format-proof fix are live; the box queue is deferred to tonight — 2026-11-13 18:50Z / Nov 13, 11:50 am local (chat 1)
**Fable (Nov 13, 11:50 am):** Nick (11:37 am): the box queue runs TONIGHT; he is playing WoW today. (1) "DEPLOY TRAIN 9 NOW": he read the repo at 11:40 am (main `eb056ca3` contains `91382b39`, nothing under `apps/` differs); gates as recorded (pair 43389540143, browserless 43389527243, sync-devices-79 43389553313, sync-open-editor-79 43389871871); smoke must pass. (2) Post "queue deferred to tonight" to all lanes. (3) TONIGHT, on Nick's night message, shortest first: ARBOR's turn 8, INK's one-command turn, INK's Wire In turn, #70's speed check, LAST the live tree's box legs (may be cut). LIMIT: if the PC is not idle within ONE HOUR of his message, say so in the relay, name the process, and do not hold the lanes.
**The deploy (Nov 13 18:42:12Z to 18:45:16Z = 11:42 to 11:45 am -07:00, 170 s):** primary checkout detached at `91382b39` (tree `e14474f7`), changes 0, `railway status` = writer-studio / production / writer-studio-app, no box job (grant absent), Railway status page read (no incident; next maintenance Sunday Nov 15 08:00-08:30Z), live checked first (`index-DS7J6f8J` = train 8). `git diff 91382b39 origin/main -- apps` was empty at the time (main `1ae645d2`). One `railway up --service writer-studio-app --ci` in a foreground PowerShell, output to a file (not echoed), exit 0, "Deploy complete". Primary checkout put back on `main`, clean. **Verified LIVE:** `/healthz` 200 `{"ok":true,"build":"index-Dh1AswQ2"}`; `/auth/me` 401; served JS `index-Dh1AswQ2.js` 1001816 bytes md5 `a5d950753a54` and CSS `index-CLrdYJHw.css` 244464 bytes md5 `9977ba4b3ff7` (unchanged), BOTH IDENTICAL to a `build:web` of the tested tree; `smoke-login.mjs` **PASS 6/6**. Railway: `57b14ef8` SUCCESS, `d742b5a5` (train 8) REMOVING. Evidence (text, masked, credential-scanned, nothing found): `docs/evidence/box-logs/deploy-train9-91382b39/`.
**Rollback target (ratcheted forward):** `git 91382b39 · railway 57b14ef8`. The one before it, `git 5eb57410 · railway d742b5a5` (train 8), is REMOVING, so a rollback to it is a fresh `railway up` of `5eb57410` from the primary checkout on a clean tree, never a dashboard redeploy. Roll back only on Fable's word.
**What production now serves:** train 8 PLUS #79 (a pull merges the other device's words into a page with unsynced edits; sync pulls before it pushes). NOT in it: #70 (`94ad9ba4`, box speed check), flux-zoom-1, flux-wire-in-1 (`3a403bc2`), Arbor's ship, bug #80's fix (`arbor/keyfix-80` @ `473bcebb`, waits on ARBOR's turn 8).
**Lanes told:** "queue deferred to tonight" sent to ARBOR, INK, FIX, TOOLS, POLISH, CC-BUILD and CC_LAB; ARBOR confirmed (turn 8 first tonight, only on my GO; its three trees are clean at `f7fe9e50`, `31a69f23`, `473bcebb` with bundles built). The idle watcher is stopped; nothing runs on the box. The last read (15:27Z) had the Chrome renderer pid 41364 at about 1.4 cores; I close nothing myself.
**Open:** tonight's box queue on Nick's night message, in Fable's order (ARBOR's turn 8, INK's one-command turn, INK's Wire In turn, #70's speed check, last the live tree's legs, now on train 9 `91382b39`); a fresh idle read before each GO; the one-hour limit from his message. #96's wrappers (each three times in a row before I merge it). The clearance rule and the `reds-NN` rule stand.

## (282) PRODUCTION IS NOW TRAIN 10: `git 6d41dd95 (tree 68514690) · railway f222d83c-513c-41f4-9da7-e0286e256bf4`, bundle `index-DZvHWA6q`, smoke PASS 6/6, served JS and CSS identical to the tested build; #62 (Up and Down keep the writer's column; Up from an empty row lands on the last line of the row above) is live; #96's wrappers `wa-red-60..79` merged to main (`bd648fc1`); ARBOR's turn 8 and INK's one-command turn are done — 2026-11-13 22:30Z / Nov 13, 3:30 pm local (chat 1)
**Fable (Nov 13, 12:50, 2:10 and 2:15 pm):** MERGE `fix-96-wa-reds-r` @ `7c3c5f19` (12 files under `scripts/`, no product file; suite 262 files); `fix-62-goal-column` @ `a89b423b` CLEARED TO MERGE: TRAIN 10 = main + #62 + FIX's `wa-red-62`; clearance (2:10 pm) for pair 43494057692, `browserless.yml` 43494061739, `reds-62` 43494066609 and the `reds-62-tw` run on the same tip: deploy if the pair reads only `flux-v2-part2` and `polish10-14-frames` non-OK on both legs, browserless green, `reds-62` and `reds-62-tw` green in all three themes. Merge `7a2810f4`'s shard-weight line (150 → the measured 380 in `wa-red-62`) into main AFTER the train. Single-file harness runs use two shards (`shards=1` breaks the summary step; bug #98). Nick (2:05 pm): off the PC for 3 to 4 hours: RUN THE BOX TURNS NOW (ARBOR's turn 8, INK's one-command turn, INK's Wire In turn, #70's speed check; the live tree's legs tonight); a deploy between two box turns, never during one; trains 11 and 12 cleared in advance on stated conditions.
**Wrappers:** `fix-96-wa-reds-r` @ `7c3c5f19` merged to main as `bd648fc1` (`--no-ff`; 12 files, all under `apps/desktop/scripts/`, 129 insertions, no product file).
**TRAIN 10:** `train-10` @ `6d41dd95db8ade840a876b4ae832fc209aeece23` = main `bd648fc1` + `fix-62-goal-column` `a89b423b` + `fix-96-wa-red-62` `6145437c` (`--no-ff`, all clean; the `wa-red-62` wrapper is not on the #62 branch, so I took it from FIX's `fix-96-wa-red-62`; FIX's final is `7a2810f4`, one line apart); contains train 9; product diff against live train 9: `rowsVertical.ts` and `ForwardOnlyEditor.tsx` only. Browserless: install 0, tsc desktop and server 0, `seed-guard` 36, `c13-standing` 11 (0 pending), `th-machina-source` 94. **Pair (run 43494057692, 8 shards, both legs): exactly `flux-v2-part2` and `polish10-14-frames` non-OK, 261/263 on EACH leg.** **`browserless.yml` (43494061739): SUCCESS.** **`reds-62` (43494066609): PASS in plateau (Arbor), flux and machina** (V03, V04, V05, V10, V11, V12 and the Flux V10 to V12 cases). **`reds-62-tw` (43515402603; dispatched late because my waiter died, not a rerun): PASS in all three themes** (Typewriter-on cases V03 to V12 and the harness cases).
**The deploy (Nov 13 22:21:40Z to 22:23:06Z = 3:21 to 3:23 pm -07:00, 86 s):** primary checkout detached at `6d41dd95` (tree `68514690`), changes 0, `railway status` = writer-studio / production / writer-studio-app, no box job (grant absent; ARBOR's turn ended 21:57:54Z and INK's 22:20:33Z, so the box was between turns), Railway status page read (fully operational, no maintenance listed), live checked first (`index-Dh1AswQ2` = train 9). One `railway up --service writer-studio-app --ci` in a foreground PowerShell, output to a file (not echoed), exit 0, "Deploy complete". Primary checkout put back on `main`, clean. **Verified LIVE:** `/healthz` 200 `{"ok":true,"build":"index-DZvHWA6q"}`; `/auth/me` 401; served JS `index-DZvHWA6q.js` 1004273 bytes md5 `f8374aef2be1` and CSS `index-CLrdYJHw.css` 244464 bytes md5 `9977ba4b3ff7` (unchanged), BOTH IDENTICAL to a `build:web` of the tested tree; `smoke-login.mjs` **PASS 6/6**. Railway: `f222d83c` SUCCESS, `57b14ef8` (train 9) REMOVING. Evidence (text, masked, credential-scanned, nothing found): `docs/evidence/box-logs/deploy-train10-6d41dd95/`. **Rollback target (ratcheted forward):** `git 6d41dd95 · railway f222d83c`; the one before it, `git 91382b39 · railway 57b14ef8` (train 9), is REMOVING, so a rollback to it is a fresh `railway up` of `91382b39` from the primary checkout on a clean tree, never a dashboard redeploy. Roll back only on Fable's word.
**BOX TURNS (Nick off the PC; every turn on a fresh idle read and my GO; no local CPU in a turn):** **ARBOR's turn 8** (21:10:59Z to 21:57:54Z; fresh read 21:10:08Z: grant absent, no Wow/OBS/Steam, ports closed, 1.9 to 2.2 cpu-s per 6 s): 18 keycost runs plus pin-1 and pin-2 all PASS, each on its own bundle (`B9fpcTSq` main `31a69f23` / `CO0fJNq-` T2 `f7fe9e50` / `DC0sN-ki` fix `473bcebb`), no void, no stop. Slow control keys of 5712 per arm (>40 ms / >50 ms): main 0/0, T2 31/5, fix 14/3; crossing keys of 984: main 26/8, T2 1/1, fix 3/0; root-style writes fix 0 in every run, T2 and main 10 in every run: the fix halves T2's slow control keys and does not reach main's 0; ARBOR is splitting the slow keys (writing start vs steady) for Fable. **INK's one-command turn** (22:00:34Z to 22:20:33Z, launcher exit 0; fresh read 21:59:40Z, 1.4 to 2.1 cpu-s per 6 s): bug #86's L on main (`INK-zoom-main` @ `cb4892bf`) 3 of 3 PASS (`FLUX3-LATENCY VERIFY: PASS (15 checks)` each), i.e. L is red in 0 of 3 runs; the `94039711` reference tree PASS (15 checks); zoomed-board lines (`INK-zoom` @ `370a97e1`): L-zoom at 0.20, 1.00 and 4.00 all PASS ("adds no latency beyond the control's own spread") but the run reads FAIL 3/14, all three the instrument: check B (the served `dist-web` was built Nov 12 16:12Z, older than the last src commit of Nov 13 02:50Z, guard 7) and MUT-z twice (the burn mutant did not lift the median, 27.8 vs 31.5 ms); INK calls the zoom reading not yet valid until it rebuilds `dist-web` on that tree and re-runs it on a box turn. By Fable's rule, 0 of 3 red means a steadier L (more rounds, bar unchanged, a mutant), not a real cost.
**Open:** INK's Wire In turn (next, fresh read and GO), #70's speed check, "box turns done" to all lanes after the fourth; train 11 (#70, cleared in advance if its check passes by FIX's bar) and train 12 (Wire In, cleared in advance if every Wire In line passes and L on main is red in at most one of its three runs: now 0 of 3); `7a2810f4`'s shard-weight line into main; the live tree's box legs tonight. The clearance rule and the `reds-NN` rule stand.

## (283) PRODUCTION IS NOW TRAIN 11: `git 73fe1d0d (main f59a26a6 + #70) · railway 58cbbed9-5907-4e08-b306-82e6fc668765`, bundle `index-DSvcewLl`, smoke PASS 6/6, served JS and CSS identical to the tested build; #70 (Free Write: a newline at the very end no longer lets the cursor line collapse) is live; box turns done, maintenance.lock deleted, keyfix-80 merged into the Arbor ship line — 2026-11-14 18:35Z / Nov 14, 11:35 am local (chat 1)
**Fable (Nov 14, 12:58 am, 1:00 am, 10:30 and 11:25 am):** Nick (12:57 am): the PC is quiet until morning; YES to deleting the one empty file `.git\objects\maintenance.lock` in the primary checkout (done, that file and nothing else) and the Arbor bar is accepted (when ARBOR's check carries it I confirm its mutant goes red; the Arbor redesign is NOT cleared to ship). TRAIN 11 = main + #70, cleared in advance on stated conditions (no box speed number needed); TRAIN 12 = main + `flux-wire-in-1` cleared in advance; ruled at 10:30 am: train 12 is built only after train 11 is live and on main; TRAIN 13 = main + #72 (`fix-72-card-select-all`) cleared in advance by content, after 11 and 12 (product diff `BoardCardPopup.tsx` only, pair, browserless, c13-standing, `reds-72` green AND exit 0 in all three themes once FIX repairs the stale Flux mutant, and I show `typing-latency-readers-guard` still goes red on a planted unlisted `innerText` read); `flux-zoom-1` stays held (no box turn until INK's Actions diagnosis).
**TRAIN 11:** `train-11` @ `73fe1d0d56fce9dc4946144e72a6b02404d4b6a8` = main `f59a26a6` + `fix-70-free-write-guard` `94ad9ba4` (`--no-ff`, clean). Product diff against live train 10: `apps/desktop/src/components/ForwardOnlyEditor.tsx` +2 −1 (the `md-eof-guard` line) and nothing else under `apps/`. Browserless: install 0, tsc desktop and server 0, `seed-guard` 36, `c13-standing` 11 (0 pending), `th-machina-source` 94. **Pair (run 43573666074, 8 shards, both legs): exactly `flux-v2-part2` and `polish10-14-frames` non-OK, 261/263 on EACH leg.** **`browserless.yml` (43573667846): SUCCESS on the tip.** **`reds-70` (43573669521): SUCCESS in plateau (Arbor), flux and machina.**
**The deploy (Nov 14 18:19:51Z to about 18:21:53Z = 11:19 to 11:21 am -07:00, about 2 min):** primary checkout detached at `73fe1d0d`, changes 0, `railway status` = writer-studio / production / writer-studio-app, no box job (grant absent, no Wow/OBS/Steam), Railway status page read (fully operational), live checked first (`index-DZvHWA6q` = train 10). One `railway up --service writer-studio-app --ci` in a foreground PowerShell, output to a file (not echoed), exit 0, "Deploy complete". Primary checkout put back on `main`, clean. **Verified LIVE:** `/healthz` 200 `{"ok":true,"build":"index-DSvcewLl"}`; `/auth/me` 401; served JS `index-DSvcewLl.js` 1004463 bytes md5 `efc6052fdffe` and CSS `index-CLrdYJHw.css` 244464 bytes md5 `9977ba4b3ff7` (unchanged), BOTH IDENTICAL to a `build:web` of the tested tree; `smoke-login.mjs` **PASS 6/6**. Railway: `58cbbed9` SUCCESS; train 10's `f222d83c` is REMOVED, as are train 9's `57b14ef8` and train 8's `d742b5a5`. Evidence (text, masked, credential-scanned, nothing found): `docs/evidence/box-logs/deploy-train11-73fe1d0d/`. **Rollback target (ratcheted forward):** `git 73fe1d0d · railway 58cbbed9`; the one before it, `git 6d41dd95` (train 10), is REMOVED, so a rollback to it is a fresh `railway up` of `6d41dd95` from the primary checkout on a clean tree, never a dashboard redeploy. Roll back only on Fable's word. Merged to main with `--no-ff`.
**BOX TURNS (Nick asleep, PC quiet; each on a fresh idle read and my GO; no local CPU in a turn):** "box turns done" was posted to every lane first; `arbor/keyfix-80` @ `473bcebb` merged into the Arbor redesign line as `arbor/r22-ship` @ `f3161e18`. **INK's Wire In turn:** PASS, 9 checks, its mutant caught (the margin is thin, 0.5 ms at p95). **INK's zoom re-run:** the three zoom lines PASS; the burn mutant MUT-z was still not red (an instrument fault in INK's zoom probe, not the zoom), so `flux-zoom-1` stays held. **FIX's Free Write baseline:** HELD, not run (the probe is not green on Actions; its bar was red there from runner noise); put to Fable. **The live tree's box legs:** not run yet (they run next, on a fresh idle read, on the tree now live).
**Open:** the live tree's box legs; train 12 (`flux-wire-in-1` @ `d59b60a8`, built now that train 11 is live and on main; conflicts go back to INK); train 13 (#72, when FIX repairs the stale Flux mutant); the planted-read check of `typing-latency-readers-guard`; ARBOR's `arbor/bar-80` mutant check; `7a2810f4`'s shard-weight line (wa-red-62 150 → 380) into main; FIX's `wa-red-70` wrapper (`fix-70-wa-red` @ `4f6f76f9`) awaits Fable's word. The clearance rule and the `reds-NN` rule stand.

## (284) PRODUCTION IS NOW TRAIN 12: `git 8995dfc1 (main 4a38d5f1 + flux-wire-in-1 d59b60a8) · railway 7f8fc0c9-126f-44f3-b74d-0fc3f2c5fca4`, bundle `index-DMU9Zfx9`, smoke PASS 6/6, served JS and CSS identical to the tested build; Wire In (the Corridor alone) is live; the live tree's box legs (train 11) are 14/14 clean on both legs — 2026-11-14 19:50Z / Nov 14, 12:50 pm local (chat 1)
**Fable (Nov 14, 10:30 am to 12:30 pm):** train 12 is built only after train 11 is live and on main (done); trains 12 and 13 stay cleared as written; the live tree's box legs are ACCEPTED, parked leg included ("a pass under load is a pass; a red under load would have been void"); tonight's order on Nick's "PC is quiet until morning": ARBOR's turn 9 (then confirm `arbor-bar-unit --plant window0` is red), FIX's Enter probe (`fix-101-enter-probe` @ `dda45208`), FIX's Free Write baseline (`fix-99-fw-latency` @ `db7d4598`), INK's zoom on `flux-zoom-1` at its tip (INK's cap numbers confirmed in writing: 8 ms median, 12 ms p95, over that the run is void); merge `fix-70-wa-red` @ `4f6f76f9` after three clean runs (harness only).
**THE LIVE TREE'S BOX LEGS (train 11, `73fe1d0d`, bundle `index-DSvcewLl.js` 1004463 b, `--no-rebuild`; fresh idle read 18:23Z: grant absent, no Wow/OBS/Steam, ports closed, 1.0 to 3.0 cpu-s per 6 s, 0 harness browsers):** the 14 files of `ci-box-only.txt`. **Default leg (18:24:00Z to 18:45:17Z): 14/14 OK, SUITE RESULT CLEAN.** **Parked leg (to 19:07:08Z): 14/14 OK, SUITE RESULT CLEAN.** Lines: `rhizome-latency` PASS 17, `rhizome-latency-mutant` PASS 14, `typing-latency-scroll` PASS 10, `glitch-meter` PASS 28, `l-method` PASS 3, `splash` PASS 90, `typewriter-fade` PASS 6, `polish10-12-part2` PASS 21, box-holder 19, box-token-hash 12, item99 41, item139 10, item140 13, rhizome-goal PASS (identical on both legs apart from the parked pointer lines). **Disclosure:** Nick started WoW (Wow, WowVoiceProxy) between the two legs (the launcher logged it at 18:45:17Z); the parked leg therefore ran with WoW up and is not a quiet-box reading. Fable accepted it: a pass under load is a pass. Grant released by token; absent afterwards. Logs (text): `F:\wrizo-work\chat1-t11-box-logs`.
**TRAIN 12:** `train-12` @ `8995dfc1c2e651e9c5bdbc6d42d5180f23946ca7` = main `4a38d5f1` + `flux-wire-in-1` `d59b60a8` (`--no-ff`, clean, no conflict). Product diff against live train 11: exactly `DeskInstrument.tsx`, `ModeStage.tsx`, `flux-v3.css`, `flux-wirein.css`, `jackIn.ts`, `wireIn.ts`, `main.tsx`, `writingSettings.ts` (8 files, +161 −145). Browserless: install 0, tsc desktop and server 0, `seed-guard` 36, `c13-standing` 11 (0 pending), `th-machina-source` 94. **Pair (run 43630430896, 8 shards, both legs): exactly `flux-v2-part2` and `polish10-14-frames` non-OK, 264/266 on EACH leg.** **INK's flag-off check `flux-wirein-flagoff`: PASS 22 checks on both legs; `flux3-s4c-flagoff` PASS 74 and `flux3-s4c` PASS 78 on both legs (green both ways).** **`browserless.yml` (43630433290): SUCCESS on the tip.** The Wire In turn's mutant was caught earlier (Fable read the log).
**The deploy (Nov 14 19:35:02Z to 19:36:02Z = 12:35 pm -07:00, 60 s):** primary checkout detached at `8995dfc1`, changes 0, `railway status` = writer-studio / production / writer-studio-app, no box job (grant absent), Railway status page read (fully operational), live checked first (`index-DSvcewLl` = train 11). One `railway up --service writer-studio-app --ci` in a foreground PowerShell, output to a file (not echoed), exit 0, "Deploy complete". Primary checkout put back on `main`, clean. **Verified LIVE:** `/healthz` 200 `{"ok":true,"build":"index-DMU9Zfx9"}`; `/auth/me` 401; served JS `index-DMU9Zfx9.js` 1004590 bytes md5 `a99813685c63` and CSS `index-BNEGRG7h.css` 253765 bytes md5 `cd08eb5c1610`, BOTH IDENTICAL to a `build:web` of the tested tree; `smoke-login.mjs` **PASS 6/6**. Railway: `7f8fc0c9` SUCCESS; train 11's `58cbbed9` REMOVING. Evidence (text, masked, credential-scanned, nothing found): `docs/evidence/box-logs/deploy-train12-8995dfc1/`. **Rollback target (ratcheted forward):** `git 8995dfc1 · railway 7f8fc0c9`; the one before it, `git 73fe1d0d` (train 11), is REMOVING, so a rollback to it is a fresh `railway up` of `73fe1d0d` from the primary checkout on a clean tree, never a dashboard redeploy. Roll back only on Fable's word. Merged to main with `--no-ff`.
**Open:** tonight's four box turns on Nick's "PC is quiet until morning" (ARBOR's turn 9, then `--plant window0`; FIX's Enter probe; FIX's Free Write baseline; INK's zoom), each on a fresh idle read and my GO, one hour limit on the idle wait; ARBOR's prep (install and build of `arbor-bar80`) runs outside any turn when I say the box is free; train 13 (`fix-72-card-select-all`, `reds-72` in three themes on exit 0 with `fix-72-flux-proof` @ `dca6f5eb`, and the planted-read check of `typing-latency-readers-guard`); `fix-70-wa-red` @ `4f6f76f9` after three clean runs; `7a2810f4`'s shard-weight line into main. The clearance rule and the `reds-NN` rule stand.

## (285) PRODUCTION IS NOW TRAIN 13: `git b3833683 (main 28f20f6f + #72) · railway 92fdf693-e94a-4511-8070-83c82663c0c8`, bundle `index-BSnOZPku`, smoke PASS 6/6, served JS and CSS identical to the tested build; #72 (select all + Backspace in a board card leaves nothing, not a stray newline) is live; `wa-red-70` merged to main (`28f20f6f`); ARBOR's `--plant window0` mutant is red — 2026-11-14 20:40Z / Nov 14, 1:40 pm local (chat 1)
**Fable (Nov 14, 10:30 am to 12:30 pm):** TRAIN 13 = main + #72, cleared in advance by content after trains 11 and 12: product diff `BoardCardPopup.tsx` only; the pair shows only `flux-v2-part2` and `polish10-14-frames` non-OK on both legs; `browserless.yml` green; `c13-standing`; `reds-72` green AND exit 0 in all three themes (FIX's stale Flux mutant repaired first: `fix-72-flux-proof` @ `dca6f5eb`, four files under `scripts/`); and I show `typing-latency-readers-guard` still goes red on a planted unlisted read. Merge `fix-70-wa-red` @ `4f6f76f9` after my usual three clean runs (harness only).
**`wa-red-70` (merged, `28f20f6f`):** `wa70-trial` = main `4276882e` + `fix-70-wa-red` `4f6f76f9` (`--no-ff`, clean; only `wa-red-70.mjs` and one shard-weight line, no product file). Three runs one after another on Actions (a same-input dispatch cancels its twin: the first parallel dispatch lost two runs to the concurrency rule, which I did not count): runs 43633089598, 43633496341 and 43633897096, each `WA-RED-70: PASS (4 run(s) green)` on the default leg and the parked pointer line on the parked leg, 1/1 files OK, both legs CLEAN. Merged to main as `28f20f6f` (fast-forward of the trial branch).
**TRAIN 13:** `train-13` @ `b383368390a25d63aee735d15607209afa7d64b4` = main `28f20f6f` + `fix-72-flux-proof` `dca6f5eb` (`--no-ff`; ONE conflict, `ci-shard-weights.txt`: two adjacent added lines, `wa-red-70.mjs 220` from main and `wa-red-72.mjs 250` from the branch; I kept both, which is the only possible reading; nothing else conflicted). Product diff against live train 12: `apps/desktop/src/components/board/BoardCardPopup.tsx` +7 −4 and nothing else under `apps/` outside `scripts/`. Browserless: install 0, tsc desktop and server 0, `seed-guard` 36, `c13-standing` 11 (0 pending), `th-machina-source` 94. **Pair (run 43634477016, ref = the tip, 8 shards, both legs): exactly `flux-v2-part2` and `polish10-14-frames` non-OK, 266/268 on EACH leg.** **`browserless.yml` (43634479218): SUCCESS on the tip.** **`reds-72` (43634515265, ref = the tip): SUCCESS in plateau (Arbor), flux and machina, script exit 0 in each: reader proof PASS (14 checks), `S04`, `K72a` (select all, Backspace, then type x: no stray newline) and `K72b` (Backspace again: still nothing) PASS, 0 of 4 cases failed in each theme.** **`typing-latency-readers-guard` (the planted read; `F:\wrizo-work\chat1-t13-plant.mjs`, on the committed tip, mutant asserted landed, restored in `finally`, tree clean afterwards):** baseline exit 0, PASS 6 checks / 15 reads classified; an unlisted `el.innerText` read appended to `BoardCardPopup.tsx` → exit 1, `UNCLASSIFIED` (line 529); an unlisted `.textContent` read appended to `store/lineRows.ts` → exit 1, `UNCLASSIFIED` (line 497); after the restore exit 0, PASS 6 checks / 15 reads.
**The deploy (Nov 14 20:24:34Z to 20:25:35Z = 1:24 pm -07:00, 61 s):** primary checkout detached at `b3833683`, changes 0, `railway status` = writer-studio / production / writer-studio-app, no box job (grant absent), Railway status page read (fully operational), live checked first (`index-DMU9Zfx9` = train 12). One `railway up --service writer-studio-app --ci` in a foreground PowerShell, output to a file (not echoed), exit 0, "Deploy complete". Primary checkout put back on `main`, clean. **Verified LIVE:** `/healthz` 200 `{"ok":true,"build":"index-BSnOZPku"}`; `/auth/me` 401; served JS `index-BSnOZPku.js` 1004604 bytes md5 `95e85ba6e726` and CSS `index-BNEGRG7h.css` 253765 bytes md5 `cd08eb5c1610` (unchanged), BOTH IDENTICAL to a `build:web` of the tested tree; `smoke-login.mjs` **PASS 6/6**. Railway: `92fdf693` SUCCESS; train 12's `7f8fc0c9` REMOVING. Evidence (text, masked, credential-scanned, nothing found): `docs/evidence/box-logs/deploy-train13-b3833683/`. **Rollback target (ratcheted forward):** `git b3833683 · railway 92fdf693`; the one before it, `git 8995dfc1` (train 12), is REMOVING, so a rollback to it is a fresh `railway up` of `8995dfc1` from the primary checkout on a clean tree, never a dashboard redeploy. Roll back only on Fable's word. Merged to main with `--no-ff`.
**ARBOR's bar check (`arbor/bar-80` @ `630976ae`, read-only on `F:\wrizo-work\arbor-turn8-2110Z`, no box):** `arbor-bar-unit.mjs` self-tests 7/7 PASS (suite-safe). `--candidate fix --plant window0`: `START_WINDOW_MS = 0`, **B1 FAIL on exactly the five keys (47.4, 41.8, 41.7, 40.1, 40.1), exit 1: the mutant is red.** Without the plant: B0, B1 (0), B2, B3 (>40: 3 vs 26; >50: 0 vs 8) pass and **B4 FAILS: UNPROVEN 4**, exit 1, because turn 8's records hold no keydown times (as ARBOR said); so on real data the mutant cannot yet show green to red; L6 shows it on synthetic data, and a turn with the new driver shows it for real (turn 9). The Arbor redesign is NOT cleared to ship.
**INK (relayed, news not authority):** MUT-z diagnosed on Actions (run 43626167023, `flux-zoom-1` @ `e7ca759b`): the clock contains the whole burn and a burn eats the frame wait, so the clock reads FASTER; INK proposes the zoom lines on `lib/l-method.mjs` with a COST reading and a cap (Fable confirmed 8 ms median, 12 ms p95, over that the run is VOID); `flux-zoom-1` tip `37e0d06b` (harness-only over `eff01442`); `ink/wirein-cost-info` @ `10819fd8` is not in Fable's order. No box turn has run for any of it.
**Open:** tonight's four box turns on Nick's "PC is quiet until morning" (ARBOR's turn 9 with its prep outside a turn, FIX's Enter probe `fix-101-enter-probe` @ `dda45208`, FIX's Free Write baseline `fix-99-fw-latency` @ `db7d4598`, INK's zoom at its tip), each on a fresh idle read and my GO, one hour limit on the idle wait; `7a2810f4`'s shard-weight line (wa-red-62 150 → 380) into main; nothing else is cleared to ship. The clearance rule and the `reds-NN` rule stand.

## (286) PRODUCTION IS NOW TRAIN 14: `git 3d34dded (main a2f71199 + reorg-rails-t14 6d5283a2) · railway 2e350bf0-35d0-49a2-abf2-81e0fe4f84e6`, bundle `index-CepzC3cX`, smoke PASS 6/6, served JS and CSS identical to the tested build; the reorg's rails (steps 1 and 2, dark behind `?reorg=1`, Machina only) are live; tonight's box turns are done (six, verdicts below); train 14's first cut spent its clearance — 2026-11-14 23:45Z / Nov 14, 4:45 pm local (chat 1)
**Fable (Nov 14, 2:55 to 3:58 pm):** Nick (2:36 pm): the PC is quiet for 6 to 8 hours, run the box turns now; the no-snag rules (a snag in one item never stops the others; a red does not stop the queue; heavy PC work only while a box turn is actually running is stopped; 10 minutes to say "ready", 30 minutes for the PC to read idle). TRAIN 14 cleared by content at exactly `1d70884a`; spent by a stray red; cleared again at exactly `6d5283a2`. Steps 3 to 6 on `reorg-rails` (`5ce30861`) are NOT cleared. TRAIN 15 (#73 = the one hunk in `09-board-card.css` @ `d57a7b19` once its card fixtures are green; #101 = the one hunk in `InkStratum.tsx` @ `a0eaea30` once its red/green Actions land AND the box shows the bar) is cleared in advance by content, built only after train 14 is live and on main.
**BOX TURNS (Nick away; each on a fresh idle read and my "turn starting"; no heavy PC work from any lane inside a turn; grant released by token each time):**
1. **FIX's #101 Enter probe** (live tree train 13, `fix-101-enter-probe` @ `dda45208`), 21:51:15Z to 22:07:31Z: take and release clean, all six runs rc 0. **Enter is OVER 100 ms on the box, so #101 goes first.** Median Enter paint (Plateau / Flux / Machina): 500 words 25/26/24 ms; 2,000: 45/44/40; 3,500: 65/58/57; 5,000: 87/74/72 (p95 112/108/102); 8,000: 191/175/160; 12,000: 275/271/243 (p95 397/385/336); 20,000: about 33; max seen 417 ms.
2. **FIX's Free Write baseline (#99)**, 22:11:35Z to 22:14:51Z: clean, rc 0 ×3. Letter paint 11.7 to 13.1 ms at 500 words, 19.5 to 20.4 at 5,000; Enter paint at 5,000 words 79 to 97 ms median (p95 114 to 152); at 20,000 both are about 32 to 35.
3. **INK's zoom** (`flux-zoom-1` @ `37e0d06b`), 22:15:43Z to 22:21:27Z: B (build fresh) PASS; `FLUX3-LATENCY-ZOOM VERIFY: PASS (32 checks)`, no VOID (the control's cost spread 0.2 ms median / 1.2 p95 against the cap 8/12); the clock gate and the cost gate PASS at 0.20 and 4.00 against Z100; D2 PASS at 0.20, 1.00 and 4.00; mutants' lifts in order +5.0, +9.9, +24.0, all caught, MUT-z caught (+24). `flux-zoom-1`'s merge is still Fable's call.
4. **INK's Wire In cost reading** (`ink/wirein-cost-info` @ `10819fd8`), 22:22:41Z to 22:26:14Z: `FLUX-WIREIN-LATENCY VERIFY: PASS (11 checks)`; L PASS (W median 25.6 <= C 25.1 + 0.8; p95 35.4 <= 32.8 + 2.9), MUT-b caught; the cost reading (information only) C 2.2/3.7, X 1.8/2.5, W 2.0/3.6, M 2.2/3.7 (the undamped-layer mutant is blind to render cost on that reading; the clock stays the Wire In gate).
5. **ARBOR's turn 9** (`arbor/bar-80` @ `630976ae`, the new driver that records every key's keydown time), 22:28:17Z to 22:59:44Z: all 14 runs PASS (pins 6/6, keycost 4/4 each). **Judge `arbor-bar-unit --candidate fix`: FAIL 2/12** (L1 to L7 ok; B0 ok, 60 starts over 60 bursts; **B1 FAIL: 82 steady keys over 40 ms, max 60.9, 64 of them in the long bursts; B2 FAIL: one start key over 65 (74.1 ms)**; B3 ok, crossing >40 ms 39 vs main 107, >50 ms 14 vs 41; B4 ok, UNPROVEN 0). Group: fix control 5712 keys, 119 over 40, 23 over 50; main 0 / 0. **`--plant window0`: FAIL 2/12, B1 rises to 91 (the 9 window keys join steady): the mutant is red on real data now.** Context: the machine was busy about twice as much as in turn 8 (fix runs averaged 19.3% vs 9.3%; main 15.3% vs 7.3%), and main's own crossing got 4× worse (107 vs 26); ARBOR sends it to Fable as a fail of Nick's bar. The Arbor redesign is NOT cleared to ship.
6. **FIX's #101 Enter A/B** (A = live train 13 + probes `fix-101-box` @ `a97aa524`; B = A + the one 3-line `InkStratum.tsx` hunk of `a0eaea30`, `fix-101-box-b` @ `db75f92d`), 23:04:39Z to 23:24:46Z, one take, arms alternating: take and release clean, all 7 runs rc 0. **No ink, Enter median / p95:** 5,000 words A 84.5/119.7 (Plateau A1), 85.7 (A2), 81.3 (Flux), 73.6 (Machina) vs **B 18.0/24.7, 19.5/26.5, 17.4/25.7**; 12,000 words A 272.6, 269.1, 265.9 vs **B 24.0, 30.3, 26.8** (p95 31.3 to 36.9); 20,000 both 31 to 34; letter at 5,000 17 to 20 ms in both. **The bar (B <= 35 ms at 5,000 and <= 60 ms at 12,000) is met.** **WITH ink (six strokes; B runs the same code path as A, canvas 739×24988 in both):** at 5,000 words Plateau A 80.5/86.0 vs B 77.4, Flux A 77.0 vs B 88.4, Machina A 78.8 vs B 94.8; at 12,000 Plateau A 266 vs B 264, Flux A 251.6 vs B 273.1, Machina A 275.3 vs B 284.4: equal on Plateau, 9 to 21 ms higher in B on single samples in Flux and Machina (A1 and A2 alone differ by 5 ms); FIX does not call it proven equal.
**Deferred:** POLISH's rail speed check (twice: its harness was not written; then its Actions trial 43649080320 found a real red, the rail re-rendered on every keystroke, 89 renders over 44 keys, so POLISH is memoizing the rail and re-trialling before it asks for a slot). Nothing else queued.
**TRAIN 14, first cut:** `train-14` @ `914875f8` = main `a2f71199` + `reorg-rails` `1d70884a` (the 16 files named; local gates green; browserless green). Its pair (run 43643612187, ref = the tip) read 266/269 on both legs: `big-projects-1a` FAILED 1/92 on both legs ("P1 the rail has NO Shelf item ... the place block, Pages and Boards come first, then Journal, then the foot") besides the two known files, while `reorg-rails.mjs` was green (21 checks): **the clearance was SPENT** (the rail change broke an existing check; train 13's pair at `b3833683` had `big-projects-1a` OK on both legs, which is the control). POLISH found the cause: P1 slices the strip from the text `const strip = (`, and the gate had been written INTO that line, so the slice found nothing; the product was right, so it fixed Cascade.tsx only (+4 −2, `reorg-rails-t14` @ `6d5283a2`, today's strip line restored verbatim and the gate at the return line) and edited no check. My two attribution runs of `big-projects-1a` alone (43648139350 on `914875f8`, 43648149729 on `a2f71199`, `leg=default`, `shards=2`) gave "No shard logs found" in the summary step (an instrument fault, not a verdict), so I did not use them. Fable cleared the second cut by content.
**TRAIN 14, second cut (deployed):** `train-14b` @ `3d34dded84d702d3d9aa183249fac6c91e7d1522` = main `a2f71199` + `reorg-rails-t14` `6d5283a2` (`--no-ff`, clean). Product diff against live train 13: exactly `Cascade.tsx`, `cascade/shared.tsx`, `index.css`, `store/deskLexicon.ts`, `store/themeLexicon.ts`, `store/lexicon/terms.ts`, `store/lexicon/canonical/chrome.ts`, `store/lexicon/overrides/machinaReorg.ts`, `styles/22-reorg-rail.css` and the seven files under `src/reorg/` (16 files, +568 −5; Cascade.tsx is +4 −2 against `1d70884a`). Browserless: install 0, tsc desktop and server 0, `seed-guard` 36, `c13-standing` 11 (0 pending; the branch adds one classified read, `reorg/railData.ts` `lettersOf`, to `c13-10f-wordcount.mjs`), `th-machina-source` 94, `typing-latency-readers-guard` 6 checks. **Pair (run 43648894441, ref = the tip, 8 shards, both legs): exactly `flux-v2-part2` and `polish10-14-frames` non-OK, 267/269 on EACH leg**; `big-projects-1a` PASS 92 and `reorg-rails` PASS 21 checks (its O1 "switch OFF is main's DOM" runs once per theme, plateau, flux and machina, inside the 21; the pair artifact keeps a passing file's one-line verdict only, and the file refuses to run a browser outside a box turn, so I did not run it a second time locally) on both legs. **`browserless.yml` (43648897189): SUCCESS on the tip.**
**The deploy (Nov 14 23:26:27Z to 23:27:38Z = 4:26 pm -07:00, 71 s):** between box turns (grant absent, FIX's turn released 23:24:46Z), primary checkout detached at `3d34dded`, changes 0, `railway status` = writer-studio / production / writer-studio-app, Railway status page read (fully operational), live checked first (`index-BSnOZPku` = train 13). One `railway up --service writer-studio-app --ci` in a foreground PowerShell, output to a file (not echoed), exit 0, "Deploy complete". Primary checkout put back on `main`, clean. **Verified LIVE:** `/healthz` 200 `{"ok":true,"build":"index-CepzC3cX"}`; `/auth/me` 401; served JS `index-CepzC3cX.js` 1016346 bytes md5 `46838b94a4c1` and CSS `index-C6tK2Am1.css` 258699 bytes md5 `da805e6de1f9`, BOTH IDENTICAL to a `build:web` of the tested tree; `smoke-login.mjs` **PASS 6/6**. Railway: `2e350bf0` SUCCESS; train 13's `92fdf693` REMOVING. Evidence (text, masked, credential-scanned, nothing found): `docs/evidence/box-logs/deploy-train14-3d34dded/`. **Rollback target (ratcheted forward):** `git 3d34dded · railway 2e350bf0`; the one before it, `git b3833683` (train 13), is REMOVING, so a rollback to it is a fresh `railway up` of `b3833683` from the primary checkout on a clean tree, never a dashboard redeploy. Roll back only on Fable's word. Merged to main with `--no-ff`.
**Disclosures:** the idle watcher passes a read only when three consecutive 6-second reads are under 6 cpu-seconds; Cursor and VS Code showed 1 to 3 cpu-s each, never a game, a build or a harness browser. GitHub's shared API limit ran out at 22:08Z until 22:19Z (every lane's `gh run watch` loops); my waiters poll once per 90 seconds, and nothing was lost. Two of my first three `wa-red-70` dispatches were cancelled by the concurrency rule (the group is the workflow ref plus the tested sha, so two dispatches of the same sha cancel each other); not counted.
**Open:** train 15 (#73 and #101; built now that train 14 is live and on main; each cleared in advance by content once its own conditions hold, the box bar for #101 is met on the box: B 17 to 20 ms at 5,000 and 24 to 30 ms at 12,000, with-ink not proven equal by single samples); POLISH's rail speed check (after its render fix and a green Actions trial); ARBOR's bar fail (Fable); `flux-zoom-1`'s merge (Fable); Steps 3 to 6 on `reorg-rails` not cleared. The clearance rule and the `reds-NN` rule stand.

## (287) PRODUCTION IS NOW TRAIN 15b: `git d1ca2adb (main 9e505b7b + #73) · railway 420fc5ec-f435-4d5c-bdc2-e43f0404498d`, bundle `index-D4ZOJdMQ`, smoke PASS 6/6, served JS and CSS identical to the tested build; #73 (a board card's top stays put as it grows) is live; `wa-red-73` merged; train 15 (with #101) spent its clearance and #101 rode out; more box turns done (INK's steadier L, bug #102 probe and layer bisect, POLISH's rail speed check) — 2026-11-15 01:10Z / Nov 14, 6:10 pm local (chat 1)
**Fable (Nov 14, 3:58 and 5:50 pm):** TRAIN 15 cleared in advance by content (#73 = the one hunk in `09-board-card.css` @ `d57a7b19`; #101 = the one hunk in `InkStratum.tsx` @ `a0eaea30` once its red/green Actions land AND the box shows the bar; either may ride alone); after INK's layer bisect post "turn done", then Nick plays WoW: NO box turns and NO local gates until he says "PC free"; "deploy 15b" (`d1ca2adb`, main + #73's one hunk) once its pair (only the two known NOVERDICTs non-OK) and `browserless.yml` are green, the deploy being light; then merge `fix-73-wa-red` @ `f3c481ec`; TRAIN 16 cleared by content: main (after 15b is live) + `reorg-rails` at exactly `3584a574`, local gates after "PC free"; queue for "PC free": ARBOR's A/B, train 16's local gates, FIX's #101 variant once Fable clears it.
**BOX TURNS, continued (each on a fresh idle read and my "turn starting"; no heavy PC work from any lane inside a turn):**
7. **INK's steadier L** (`ink/steadier-l` @ `e2d724bb`, bundle `index-BSnOZPku`), 23:40:02Z to 00:03:37Z (Nov 14/15): THREE OF THREE `FLUX3-LATENCY VERIFY: PASS (16 checks)`, exit 0, about 7.9 min each. STEADY PASS ×3 (8 rounds, 8 control rounds); the control's per-round spread: median 1.2 / 2.1 / 1.5 ms, p95 1.5 / 1.4 / 1.0; L PASS ×3 (T 25.3 <= C 25.5 + 1.2, T 25.2 <= 25.2 + 2.1, T 25.3 <= 26.1 + 1.5; p95 within; no T key over 100 ms); MUT-b PASS ×3 but the mutant is caught by D2 (its layer drew 2246 / 2219 / 2286 frames while typing), not by L ("caught by L: no"; M median 22.9 / 22.3 / 22.3 against C about 25.5, the undamped layer eats the frame wait so the clock reads lower); the line gates on either half, as before.
8. **INK's bug #102 probe** (`ink/bug102-probe` @ `69d4ed90`, scratch, information only), 00:04:28Z to 00:12:14Z: VERIFY PASS (5 checks). Clock median/p95, first frame, key-to-paint (Event Timing): C Arbor 31.6/43.6, 12.1/22.0, 40/56; Z100 Flux 30.7/42.1, 22.5/24.9, 64/88 (347 of 352 keys >= 48 ms); NOBLUR 25.0/32.1, 12.5/16.1, 56/104; NOLAYER 39.3/44.9, 20.6/23.2, 40/56 (54 late); NOBOTH 24.8/32.7, 11.9/16.1, 24/104. Two separate Flux-only costs: the blur over Flux's board holds the first frame at 22.5 ms against Arbor's 12.1 (Arbor pays about 1 ms), and the layer holds key-to-paint; the clock sees neither.
9. **POLISH's rail speed check** (`reorg-rails` @ `3584a574`, bundle `index-CXtwMrKo`), 00:14:17Z to 00:16:07Z (launcher took and released its own grant, `--holder-pid`): `REORG-RAILS-SPEED: PASS (5/5)`; R1: the rail rendered ZERO times while she typed in every round; L: R median 20.2 <= C 21.2 + 1.4 spread, R p95 31.8 <= C 32.0 + 1.5, no R key over 100 ms (R max 33.6, C max 33.6); P1 10/10 arms placed, P2 every key stored.
10. **INK's bug #102 layer bisect** (`ink/bug102-probe` @ `8d642061`, scratch), 00:38:59Z to 00:51:57Z: VERIFY PASS (5 checks), P1 80/80. The layer's key-to-paint cost is its CANVASES on screen: Flux blur-off with the layer on: 306 of 352 keys >= 48 ms, median 56; layer `display:none` 47, median 24; `visibility:hidden` 45, median 24; only the layer's canvases `display:none` 45, median 24; opacity 0 (still drawn) 281, `will-change` 258, `contain:strict` removed 334, opacity transition removed 278: none of those change it; blur ON + promoted: first frame 23.5 ms, 344 late. All turns released by token; the grant is absent.
**TRAIN 15, the first cut (spent):** `train-15` @ `b6c91e63` = main `9e505b7b` + #73 `d57a7b19` + #101 `a0eaea30` (`--no-ff`, clean; product diff exactly `InkStratum.tsx` +3 and `09-board-card.css` +4 −1; local gates green; `browserless.yml` 43653540865 green on the tip). **Pair (run 43653538648): default leg 266/270, besides `flux-v2-part2` and `polish10-14-frames`, `wa-red-62` FAILED (2 of 6 runs: `reds-62-tw` Plateau and Machina RED) and `wa-red-70` FAILED (2 of 4: `reds-70` Plateau and Machina RED); the parked leg was clean (268/270): the clearance was SPENT.** The failing checks are the reader proof's own controls ("no caret is painted anywhere on screen (looked in 12 screenshots, by forced colour and by difference)"), in the Typewriter-on runs. **Attribution (alone-runs on Actions, `wa-red-62` + `wa-red-70`, `leg=both`, `shards=2`): on the tip 43656062122: the same two RED; on main `9e505b7b` 43656076707: both PASS; on #73 alone `d57a7b19` 43656917680 (and FIX's 43657032095): both PASS; on #101 alone `a0eaea30` 43656930019 (and FIX's 43657030028): both RED; on #101's parent `a77e549f` 43657822921: both PASS.** The cause is the 3-line `InkStratum.tsx` hunk; #73 is clean. FIX is testing two variants of the hunk (v2 keeps the canvas's 2d context, v3 never touches an empty page's canvas); a new sha needs Fable's clearance again. My first attribution attempt of `big-projects-1a` (train 14) and the `leg=default` form are not used (the summary step breaks without both legs).
**TRAIN 15b (#73 alone, deployed):** `train-15b` @ `d1ca2adb644c3c8b3a28cdfdf2947a781d6aebdd` = main `9e505b7b` + `fix-73-card-top` `d57a7b19` (`--no-ff`, clean; it carries #73's harness half: `verify.mjs` `pageGrowsDown`, the runner option, K73a/b, `reds-73`, V15a-e unit tests, `reds-66`). Product diff against live train 14: `apps/desktop/src/styles/09-board-card.css` +4 −1 and nothing else under `apps/` outside `scripts/`. Browserless: install 0, tsc desktop and server 0, `seed-guard` 36, `c13-standing` 11 (0 pending), `th-machina-source` 94, `typing-latency-readers-guard` 6 checks. **Pair (run 43657897723, ref = the tip, 8 shards, both legs): exactly `flux-v2-part2` and `polish10-14-frames` non-OK, 267/269 on EACH leg** (`wa-red-62` PASS 6 runs, `wa-red-70` PASS 4 runs, `card-close-x` PASS 24, `polish10-card` PASS 30). **`browserless.yml` (43657899857): SUCCESS on the tip.**
**The deploy (Nov 15 01:00:47Z to 01:02:19Z = 6:00 pm -07:00 on Nov 14, 92 s):** no box turn running (grant absent; Nick playing: the deploy and its one `build:web` are light, Fable's word), primary checkout detached at `d1ca2adb`, changes 0, `railway status` = writer-studio / production / writer-studio-app, Railway status page read (fully operational), live checked first (`index-CepzC3cX` = train 14). One `railway up --service writer-studio-app --ci` in a foreground PowerShell, output to a file (not echoed), exit 0, "Deploy complete". Primary checkout put back on `main`, clean. **Verified LIVE:** `/healthz` 200 `{"ok":true,"build":"index-D4ZOJdMQ"}`; `/auth/me` 401; served JS `index-D4ZOJdMQ.js` 1016346 bytes md5 `46838b94a4c1` (the same bytes as train 14's JS under a new file name) and CSS `index-hJZdFG91.css` 258785 bytes md5 `3bc3201fce20` (+86 bytes, the #73 rule), BOTH IDENTICAL to a `build:web` of the tested tree; `smoke-login.mjs` **PASS 6/6**. Railway: `420fc5ec` SUCCESS; train 14's `2e350bf0` REMOVING. Evidence (text, masked, credential-scanned, nothing found): `docs/evidence/box-logs/deploy-train15b-d1ca2adb/`. **Rollback target (ratcheted forward):** `git d1ca2adb · railway 420fc5ec`; the one before it, `git 3d34dded` (train 14), is REMOVING, so a rollback to it is a fresh `railway up` of `3d34dded` from the primary checkout on a clean tree, never a dashboard redeploy. Roll back only on Fable's word. Merged to main with `--no-ff`.
**`wa-red-73` (merged on Fable's word):** `fix-73-wa-red` @ `f3c481ec` (three green runs 43654659124, 43654661236, 43654663477, `WA-RED-73: PASS (3 run(s) green)` in 300-302 s) merged `--no-ff` onto main after 15b; the merge adds exactly `wa-red-73.mjs` and the shard-weight line `wa-red-73.mjs 300`, nothing else.
**ARBOR (relayed, news not authority):** turn 9's judge, `--candidate fix`: FAIL 2/12 (B1 82 steady keys over 40 ms, max 60.9, 64 in the long bursts; B2 one start key over 65, 74.1 ms; B3 crossing >40 ms 39 vs main 107, >50 ms 14 vs 41; B0 and B4 ok); `--plant window0`: FAIL 2/12 (B1 rises to 91): the mutant is red on real data; the machine was about twice as busy as in turn 8 (fix runs 19.3% vs 9.3%). The Arbor line onto main (`arbor/ship-onto-main` @ `5a6b7f5c`): pair 43644710885, 285/292 per leg with seven reds: `flux-v2-part2` and `polish10-14-frames` red on main too; `arbor2-r5-unit` R4, `url-search-optin-unit` U5b and `vw1` check 7 red on the Arbor line alone; `arbor-keyflip` KF-LOOK-HAS-DYN-C and `polish10-hint` Flux H1 red only on the merge. The Arbor redesign is NOT cleared to ship.
**Open:** train 16 (main after 15b + `reorg-rails` at exactly `3584a574`, cleared by content: one run, full pair, `browserless.yml`, local gates after "PC free"); ARBOR's A/B, then train 16's local gates, then FIX's #101 variant (once Fable clears it), all on Nick's "PC free"; steps 3 to 6 on `reorg-rails` (`5ce30861`) are not cleared; `flux-zoom-1`'s merge and ARBOR's bar fail are Fable's. The clearance rule and the `reds-NN` rule stand.

## (288) PRODUCTION IS NOW TRAIN 17: `git 219a0925 (main db54d2c0 + #101) · railway b9fee243-91da-4593-adbc-5dd1fce3c0ac`, bundle `index-DFfmX6OY`, smoke PASS 6/6, served JS and CSS identical to the tested build; #101 (Enter on a long page no longer repaints a page-sized ink canvas: 17-20 ms against 69-93 ms at 5,000 words on the box) is live; train 16 (the reorg's rails, dark behind `?reorg=1`, Machina only) is live before it; the "PC free" box queue is done — 2026-11-15 03:50Z / Nov 14, 8:50 pm local (chat 1)
**Fable (Nov 14, 6:18 and 7:00 pm):** Nick: "PC free" (quiet for several hours). Queue in order, deploys only between box turns: (1) deploy 15b, then merge `fix-73-wa-red` (both done, entry 287); (2) ARBOR's A/B; (3) INK's canvases (#102); (4) FIX's #101 timing on `fix-101-ink-v5a` @ `3a31eb58`; (5) TRAIN 16 (`35617c69` = main + `reorg-rails` at exactly `3584a574`; Actions already green): local gates, build, deploy; (6) TRAIN 17 cleared by content, built after 16 is live: main + exactly `3a31eb58`'s one `InkStratum.tsx` hunk (+3) and its harness; conditions: the box shows Enter median <= 35 ms at 5,000 words and <= 60 at 12,000, a page WITH ink no worse than main; full pair green with `wa-red-62`, `wa-red-70` and `ink-canvas-empty` passing; `browserless.yml` green; one run.
**TRAIN 16 (deployed in the prep window, before the box turns, because every gate was met and no turn was running):** `train-16` @ `35617c69fec7b304084c3a6a2de87b00456f82a7` = main `2e58be9e` + `reorg-rails` `3584a574` (`--no-ff`, clean; POLISH's rails with its render fix and the project panels; 15 files under `src/`, +617 −47, all in `Cascade.tsx`, `cascade/shared.tsx`, `src/reorg/`, the lexicon and `22-reorg-rail.css`). Browserless: install 0, tsc desktop and server 0, `seed-guard` 36, `c13-standing` 11 (0 pending), `th-machina-source` 94, `typing-latency-readers-guard` 6 checks. **Pair (run 43661247210, ref = the tip, 8 shards, both legs): exactly `flux-v2-part2` and `polish10-14-frames` non-OK, 269/271 on EACH leg** (`reorg-rails` PASS 46 checks, `reorg-rails-speed` PASS 5, `big-projects-1a` PASS 92). **`browserless.yml` (43661249360): SUCCESS on the tip.** POLISH's rail speed check on the box (entry 287) passed 5/5. **The deploy (Nov 15 01:59:59Z to 02:00:59Z = 6:59 pm -07:00, 60 s):** primary checkout detached at `35617c69`, changes 0, `railway status` = writer-studio / production / writer-studio-app, no box job (grant absent), Railway status page read (fully operational), live checked first (`index-D4ZOJdMQ` = train 15b). One `railway up --service writer-studio-app --ci`, output to a file, exit 0, "Deploy complete". **Verified LIVE:** `/healthz` 200 `{"ok":true,"build":"index-JBbJYjYd"}`; `/auth/me` 401; served JS `index-JBbJYjYd.js` 1031719 bytes md5 `250d9a223567` and CSS `index-DJsPsndY.css` 265165 bytes md5 `2928f75768f1`, BOTH IDENTICAL to a `build:web` of the tested tree; `smoke-login.mjs` **PASS 6/6**. Railway: `cf553359-390b-4d6f-9ce2-ed5fa57300f4` SUCCESS. Evidence: `docs/evidence/box-logs/deploy-train16-35617c69/`; merged to main as `db54d2c0` (with the evidence).
**BOX TURNS, the "PC free" queue (each on a fresh idle read and my "turn starting"; no heavy PC work from any lane inside a turn; grant released by token each time):**
11. **ARBOR's A/B** (trees `bar80 630976ae`, `keyfix 473bcebb`, `main234 31a69f23`, `notes f7fe9e50`), 02:01:54Z to 02:28:17Z (fresh read 02:01:40Z: 5, 4, 4 cpu-s per 6 s; the launcher swept its own browsers and released by token): machine load quiet (fix runs 10.8% busy, main 8.0%, like turn 8; turn 9 had 19%). Control keys over 40 ms per arm (2 runs, 1904 keys each): fix 9, shadeoff 0, main 0, caretoff 6, bothoff 1; over 50 ms: 0 in every arm. **Judge: fix FAIL 1/12** (B1: 3 steady keys over 40 ms, 44.9 / 42.5 / 42, all in long burst 2; B2 ok, start slowest 47.4, the 5 slow window keys inside 50 ms; B3 ok, crossing 2 vs main 9; B4 ok); **shadeoff PASS 12/12** (start slowest 31.9, 0 steady over 40, 0 control keys over 40); **caretoff PASS 12/12** (start slowest 42.1, 0 steady; the 6 over 40 are all start or window keys); **bothoff PASS 12/12** (start slowest 30.3, 0 steady; 1 window key at 40.6); main 0 control keys over 40. **`--plant window0`: fix FAIL (B1 5), caretoff FAIL (B1 4), bothoff FAIL (B1 1); shadeoff still PASSES** (no window key over 40 for the mutant to catch). ARBOR sends two proposals to Fable. The Arbor redesign is NOT cleared to ship.
12. **INK's canvases (#102)** (`ink/bug102-probe` @ `0d4c102b`, scratch, information only), 02:29:27Z to 02:37:15Z (fresh read 02:29:16Z: 1, 2, 2): VERIFY PASS (5 checks), B PASS, P1 48/48. First frame med/p95 | key-to-paint (Event Timing) med/p95 | keys >= 48 ms of 352: C Arbor 12/22 | 40/56 | 88; ZSHIP Flux as shipped 22.6/25.7 | 64/88 | 345; NOBLUR (filter off, both canvases on) 12.4/15.9 | 56/104 | 324; LNOGCV (ground canvas hidden) 56/104 | 325; LNOMCV (motion canvas hidden) 56/104 | 332; LNOBOTH (both hidden) 12.1/16.4 | 24/104 | 46. **Neither canvas alone: only hiding BOTH removes the late keys (324 → 46, median 56 → 24 ms); the layer's canvases need to be off screen, not one of them; the clock does not see it (Z 30.8 vs C 31.6).**
13. **FIX's #101 timing** (A4 = live train 15b + probes, `fix-101-box4-a` @ `96c29a84`, bundle `index-D4ZOJdMQ`; B4 = A + `3a31eb58`'s hunk, `fix-101-box4-b` @ `7ecf21b1`, bundle `index-Bk5cWT8X`), 02:38:11Z to 03:00:37Z (fresh read 02:38:04Z: 1, 1, 1; take and release clean, release rc 0, all 7 runs rc 0, `fw-101i.mjs` at 500, 5,000 and 12,000 words, Typewriter off and on, without and with ink): **NO ink, Enter median ms:** 5,000 words Plateau A1 81.9 / 71.5 (Typewriter off / on), A2 69.3 / 72.0, **B 17.7 / 17.1**; Flux A 75.9 / 93.2, **B 18.7 / 18.0**; Machina A 71.8 / 74.5, **B 19.6 / 18.0**; 12,000 words Plateau A1 263.4 / 270.2, A2 247.1 / 244.0, **B 24.9 / 23.2**; Flux A 252.5 / 274.2, **B 26.6 / 27.1**; Machina A 264.6 / 255.7, **B 25.3 / 26.1**; the letter at 5,000 is 17-21 ms for B; B's canvas stays 1×1, A's is 739×24988. **BAR MET in all three themes (B <= 35 at 5,000, <= 60 at 12,000).** **WITH ink (six strokes; the canvas is page-sized in both arms):** 5,000 words Plateau A 73.5 / 72.9 / 71.4 / 78.1, B 70.9 / 71.5; Flux A 76.0 / 77.6, B 81.3 / 97.8; Machina A 73.1 / 74.5, B 75.8 / 70.1; 12,000 Plateau A 236-255, B 231 / 277; Flux A 250-266, B 257 / 269; Machina A 266-267, B 262 / 276: with ink B is level with A within the spread between A's own runs (A1 vs A2 differ by up to 18 ms), one cell at 97.8 against A's 77.6 (A's no-ink cell in the same run reads 93.2, so FIX reads it as noise). FIX's disclosure: the page's `data-zoom` reads "true" in BOTH the Typewriter-off and the -on arm and the numbers are the same, so the "off" arm is not shown to be an unzoomed page; what the probe shows is that the zoomed page (the only kind it saw) gained the same as everything else.
**TRAIN 17:** `train-17` @ `219a09250ba7f0ea8b1b0c412bbfe224b98a2a8a` = main `db54d2c0` + `fix-101-ink-v5a` `3a31eb58` (`--no-ff`; ONE conflict, `ci-shard-weights.txt`: two adjacent added lines, `wa-red-73.mjs 300` from main and `ink-canvas-empty.mjs 70` from the branch; I kept both; nothing else conflicted). `3a31eb58` is a0eaea30's hunk plus `canvas.style.willChange = 'transform'` (FIX's account: the reader proof's controls caught that the old page-sized canvas kept a composited layer on a zoomed Arbor and Machina page, and the 1×1 canvas of a0eaea30 had removed it, so the native caret was no longer painted in the audit's screenshots; the will-change layer restores it; the browser's mechanism is not proven; the checks are untouched). Product diff against live train 16: `apps/desktop/src/components/InkStratum.tsx` +3 and nothing else under `apps/` outside `scripts/` (scripts: the weight line and `ink-canvas-empty.mjs`). Browserless: install 0, tsc desktop and server 0, `seed-guard` 36, `c13-standing` 11 (0 pending), `th-machina-source` 94, `typing-latency-readers-guard` 6 checks. **Pair (run 43670468827, ref = the tip, 8 shards, both legs): exactly `flux-v2-part2` and `polish10-14-frames` non-OK, 270/272 on EACH leg**; `ink-canvas-empty` PASS, `wa-red-62` PASS (6 runs), `wa-red-70` PASS (4), `wa-red-73` PASS (3) on the default leg (the parked leg's pointer lines PASS). **`browserless.yml` (43670470756): SUCCESS on the tip.** FIX's own evidence on `3a31eb58`: `wa-red-62` and `wa-red-70` 43663925492, `ink-canvas-empty` 43663933094, page-size 284, ab2 27, item126 46, item121 44, polish10-page 22 (43661235628); the bisect of what the controls caught (a check-only branch passes, `fix-73` alone passes, `fix-73` + the first hunk fails, variants that change only the canvas's size or context all fail, the will-change layer passes) is FIX's.
**The deploy (Nov 15 03:34:34Z to 03:35:39Z = 8:34 pm -07:00, 65 s):** no box turn running (grant absent; FIX's turn released 03:00:37Z), primary checkout detached at `219a0925`, changes 0, `railway status` = writer-studio / production / writer-studio-app, Railway status page read (fully operational), live checked first (`index-JBbJYjYd` = train 16). One `railway up --service writer-studio-app --ci`, output to a file (not echoed), exit 0, "Deploy complete". Primary checkout put back on `main`, clean. **Verified LIVE:** `/healthz` 200 `{"ok":true,"build":"index-DFfmX6OY"}`; `/auth/me` 401; served JS `index-DFfmX6OY.js` 1031826 bytes md5 `3ced8f8b809a` and CSS `index-DJsPsndY.css` 265165 bytes md5 `2928f75768f1` (unchanged from train 16), BOTH IDENTICAL to a `build:web` of the tested tree; `smoke-login.mjs` **PASS 6/6**. Railway: `b9fee243` SUCCESS; train 16's `cf553359` REMOVING. Evidence (text, masked, credential-scanned, nothing found): `docs/evidence/box-logs/deploy-train17-219a0925/`. **Rollback target (ratcheted forward):** `git 219a0925 · railway b9fee243`; the one before it, `git 35617c69` (train 16), is REMOVING, so a rollback to it is a fresh `railway up` of `35617c69` from the primary checkout on a clean tree, never a dashboard redeploy. Roll back only on Fable's word. Merged to main with `--no-ff`.
**ARBOR (relayed, news not authority, advisory only; nothing merges):** `arbor/ship-onto-main-2` @ `e5e12a62` (Arbor line + `arbor/ship-reds` `66fa4dba` + main `9e505b7b`): full pair (run 43668413861, ref confirmed by the plan job's `I_REF`) 291/293 OK per leg, the only two non-OK `flux-v2-part2` and `polish10-14-frames`, both NOVERDICT the same way on main (run 43654558548). ARBOR's disclosure: after my "no local gates" it ran a few browserless node scripts locally (`seed-guard`, `arbor2-r5-unit`, `url-search-optin-unit`, the step 14 records proof), each under a second, no browser, install or build; it is on Actions only. `5a6b7f5c` and the Arbor redesign are untouched and NOT cleared.
**Open:** the Arbor ship (Fable's review of `e5e12a62` and ARBOR's two bar proposals); `flux-zoom-1`'s merge (Fable; INK's zoom turn PASS 32 checks, entry 286); steps 3 to 6 on `reorg-rails` (`5ce30861`) not cleared; INK's Wire In work (`flux-wire-in-1` is live as train 12; the cost reading is information); the Actions `startup_failure` cause (needs account access, still open). Box: nothing queued; the grant is absent. The clearance rule and the `reds-NN` rule stand.

## (289) Two overnight box turns, both released and recorded: ARBOR's native caret PASSES Nick's bar (12/12); INK's look B speed check is an honest RED (4 of 14); correction to (288); nothing merged or deployed; production is still train 17 — 2026-11-15 10:10Z / Nov 15, 3:10 am local (chat 1)
**Fable (Nov 14, 11:12 pm and Nick going to bed):** the PC is quiet overnight; open the prep window and run, in order: (1) ARBOR's bar turn on `arbor/native-caret` @ `1da42d73` (4 cycles against main, judged on Nick's bar), (2) INK's `blur-b-speed` on `ink/blur-b` with the big-board case (about 100 cards, the first 10 keys after opening). Nothing merges or deploys from these. **Correction to (288) "Open":** steps 3 to 6 on `reorg-rails` are NOT open: `reorg-rails` @ `3584a574` shipped in train 16 (Fable, 11:12 pm).
14. **ARBOR's bar turn** (`arbor/native-caret` @ `1da42d73`, bundle `index-nWZyaUpt` with no drawn caret; the driver tree `bar80` @ `630976ae`, main `main234` @ `31a69f23`, pins `notes` @ `f7fe9e50`), 09:22:49Z to 09:43:49Z (fresh read 09:22:33Z: 3, 2, 2 cpu-s per 6 s; launcher with `--holder-pid`, swept its own browsers, released by token; grant absent afterwards): two room pins, then 4 cycles of native and main alternating (8 keycost runs). Load normal (native runs 8.9% busy, main 7.2%). **Judge `--candidate native`: ARBOR-BAR-UNIT PASS 12/12:** B0 ok (40 writing starts over 40 bursts); B1 ok (0 steady keys over 40 ms); B2 ok (start slowest 42.2 ms, 0 over 65; the 14 slow keys are all start or window keys, max 42.7); B3 ok (crossing >40 ms 0 against main's 16; >50 ms 0 against 5); B4 ok (UNPROVEN 0). Control keys over 40 ms: native 6 of 3808, main 0; over 50 ms: 0 and 0. **`--plant window0`: FAIL 1/12, B1 red on the one window key at 42.7 ms (native-3/r2-fast key 2): the mutant is red.** Files `bar-judge.txt` and `bar-judge-window0.txt` in `F:\wrizo-work\arbor-turnNC-0922Z`. Not cleared to ship; Fable judges.
15. **INK's look B speed check** (`ink/blur-b`, harness file @ `d59c6b06`, bundle `D1Ypx7u9` fresh, src untouched since `0f86159d`; launcher `box-latency-turn.mjs --run`), 09:45:58Z to 09:54:31Z (fresh read 09:45:01Z: 5, 3, 4; released by token): **BLUR-B-SPEED VERIFY: FAIL, 4 of 14 failed (nothing waved).** PASS: BS-premise 40/40, BS-keys, BS-typed, BS-first (look B first frame median 2.0 <= filter off 2.1 + 1), BS-paint (p95 15.9 <= 17.3 + 3.8). **FAIL BS-late:** look B holds 109 of 251 logged keys late against filter off's 31 of 352 (live blur 112 of 352; Arbor look B 37/285 against Arbor live 89/337). **FAIL MUT-live:** the live blur put back is NOT caught on this run (first frame 2.3 vs 2.1 + 2; paint p95 22.5 vs 17.3 + 7.6): the live blur's first-frame penalty seen at 00:04Z and 02:29Z (22.5 vs 12.1 ms) is absent today, every arm's first frame and paint reading about half the earlier turns' (Arbor look B 5.8 here, 12 then); INK reads it as the box's frame pacing differing from the earlier turns, so the check had no cost to see. **Big board (100 cards + 24 links under `?flux3=1`, the card opened and the first 10 keys typed straight away, one every 90 ms):** PASS BG-premise, PASS BG-arrive (the snapshot 323-344 ms after the card opens), PASS MUT-slowsnap (a 300 ms serialiser: longest task 583 ms, caught); **FAIL BG-keys** (look B's worst first-10-keys first frame 282 / 19 / 272 / 274 / 275 / 22 ms: in 4 of 6 rounds the FIRST key waited 270-282 ms; the live-blur arm shows the same, 284 / 275 / 47 / 277 / 275 / 277, because it also captures); **FAIL BG-long** (the capture is ONE main-thread task of 255-267 ms; with no capture, none over 50 ms, worst first key 24-57 ms: a felt 0.27 s pause at card open on a 100-card board, as Actions read, 245-261). INK's fix `ink/blur-b-sliced` (the capture time-sliced into about 10 ms pieces, the big canvases halved) is built and verifying on Actions; it was not in the turn's tree; any further box turn waits for Fable's word. INK's proposal (Fable's call, not done): `blur-b-speed.mjs` joins `ci-box-only.txt`.
**ARBOR (relayed, advisory, nothing merges):** `arbor/native-caret` @ `1da42d73` full pair (run 43685580279) 269/276 per leg, the 7 non-OK being `flux-v2-part2` and `polish10-14-frames` plus five capture scripts that still live in `harness/` on the Arbor line (main moved them). Ship candidate `arbor/ship-candidate` @ `1d155ee2` = `ship-onto-main-2` (the Arbor line + main `9e505b7b` with the five red fixes) + `ship-reds` `9dd0b6f6` (the slow-return checks, the sun held still for keyflip's timing pass) + native-caret `1da42d73`: Actions full pair on `c7b94245` (run 43701667864) 292/294 default, 291/294 parked; the two non-OK files are the known no-verdict pair; the third, parked only, was `arbor-keyflip` KF-TIMING "recede 1 differ" (a sun leaf's random flutter between two reads; fixed in the fixture with the product's own `data-still`); `arbor-keyflip` on `1d155ee2` PASS 23/23 in both legs (run 43705155806). Browserless: `seed-guard` 36, verdict-shapes 30, url-search-optin 10, r5-unit 46, step 14 records LOST 0. Fable reviews; the Arbor redesign is NOT cleared to ship.
**FIX's note (for Fable's word):** the #101 box bar (entry 288, turn 13) was measured on train 15b plus the probes, not on the deployed tree (train 17 = train 16 + the hunk); if Fable wants the number on the deployed tree, FIX's `run-box-4.sh` with A4 rebuilt from the live sha takes about 20 minutes; only on his word.
**Disclosures:** every turn ran on a fresh idle read with the grant absent, no Wow/OBS/Steam, ports closed, no build nodes and 0 harness browsers; INK's blur tree finished building before my "turn starting"; nothing was merged or deployed.
**Open:** INK's `blur-b-sliced` (Fable decides the next turn); ARBOR's ship candidate and the native caret (Fable); `flux-zoom-1`'s merge (Fable); the #101 deployed-tree number (Fable's word); POLISH waits for Nick's walk of Cursor's prototype (the top-rail plan is on paper); FIX's #78, #93, #87, #66 wait on Fable's wording; the Actions `startup_failure` cause (needs account access). Box: nothing queued; the grant is absent. Production is still train 17 (`git 219a0925 · railway b9fee243`). The clearance rule and the `reds-NN` rule stand.

## (290) Two more box turns, both released and recorded: INK's sliced look B PASSES Fable's bar (14 of 14); ARBOR's merged tip FAILS Nick's bar (2/12); nothing merged or deployed; production is still train 17 — 2026-11-15 17:00Z / Nov 15, 10:00 am local (chat 1)
**Fable (Nov 15, 8:45 am):** Nick: the PC is quiet for a few hours. Prep window for INK's look-B turn on `ink/blur-b-sliced` @ `21e71272`, today's live blur and filter off as control arms in the same turn. Bar: (1) no task over 100 ms when the card opens on the 100-card board; (2) first 10 keys within 0.5 s of opening no slower than the live blur; (3) the whole run no more late keys than the live blur; the live-blur mutant must be caught or the turn is VOID. Later today, when ARBOR has merged onto current main and its pair is green: one box turn of Nick's bar on that merged tip (4 cycles against main, window0 plant). The #101 re-measure on the deployed tree is NOT needed. Nothing merges or deploys from these turns.
16. **INK's sliced look-B turn** (bundle `BgOnOvsu` from src `21e71272`, the time-sliced and culled capture; harness file `6e24ca7a`, Fable's bar), 15:50:15Z to 15:58:37Z (fresh read 15:46:18Z, three consecutive reads under 6 cpu-s per 6 s; released by token): **BLUR-B-SPEED VERIFY: PASS (14 of 14), exit 0, no VOID.** (1) BG-long PASS: look B's longest task at open on the 100-card board 62-64 ms (the unsliced build 255-267), the live blur 63-68, no capture 0. (2) BG-keys PASS: the first 10 keys in 0.5 s, look B's median worst first frame 33.8 ms <= the live blur's 42.1 + 5 (look B 22.1 / 24 / 33.8 / 22.4 / 48.8 / 46.6; live blur 40.5 / 47.8 / 42.1 / 37.2 / 43.3 / 34.7; no capture 31.1 / 52.5 / 26.3 / 29.3 / 41.7 / 46.8). (3) BS-late PASS: look B 110 late keys <= the live blur's 113 (of 257 / 352 logged); filter off holds 34. VOID check PASS: the live-blur mutant is caught by the late-key count (113 vs filter off 34 + 35); first frame (2.4 vs 2.1 + 2) and paint p95 (23.9 vs 17.8 + 20) did not see it today. Also PASS: BS-first (2.1 vs 2.1 + 1), BS-paint (15.7 vs 17.8 + 10), BG-arrive (the snapshot 449-522 ms after open), MUT-slowsnap caught (a 337 ms task). Capture phases (longest, ms): serialise 36-38, blob 10, SVG decode wall 82-112, draw 5-7, each paint slice 10. **What the bar does not show:** look B's late-key count (110) is the live blur's (113), not filter off's (34); the snapshot canvas itself holds key-to-paint late (the canvases bisect: any visible canvas does). INK's next step (for Fable's word; not booked): `ink/blur-b-img` @ `99091718` (off `blur-b-sliced`): no canvas anywhere in the snapshot (an SVG filter inside the SVG, sRGB, shown as an `<img>`); Actions: blur-b 44/44 (fidelity 0.4-2.1 per channel), blur-b-speed 14/14, b3, fx4, card-close-x, fx7 green; one more blur-b-speed turn (about 13 min, same controls and bar) would show whether the late-key count drops toward 34.
17. **ARBOR's merged-tip turn** (`arbor/ship-merged` @ `945c0b13` = the ship candidate `1d155ee2` merged onto current main `6d04dfad`, no conflicts; merged bundle `index-CFKOZOjd`, main's `index-DFfmX6OY`; driver `bar80` @ `630976ae`; pins `notes` @ `f7fe9e50`; its full Actions pair 43731468749: 295/297 OK each leg, only `flux-v2-part2` and `polish10-14-frames` non-OK), 16:29:15Z to 16:50:15Z (fresh read 16:28:53Z; CC-BUILD paused first, its own test run stopped at about 9% and voided by CC-BUILD; released by token, browsers swept; grant absent afterwards): load normal (merged runs 7.9-9.8% busy, main 6.8-9.8%). **Judge `--candidate merged`: ARBOR-BAR-UNIT FAIL 2/12:** B0 ok (40 starts over 40 bursts); **B1 FAIL: 3 steady keys over 40 ms (68.4, 53.9, 40.4); B2 FAIL: 1 window key over 65 (75.8)**; B3 ok (crossing >40 ms 1 vs main 13); B4 ok (UNPROVEN 0). All the slow keys sit in ONE burst, `r2-fast` (keys 2 to 4), in merged-1 and merged-2; merged-3 and merged-4 were clean. Control over 40 ms: merged 10, main 1. **`--plant window0`: FAIL 1/12 (B1 6): the mutant is red.** ARBOR is reading the slow keys' attribution; nothing merges; the Arbor redesign is NOT cleared to ship. (The same ship candidate's native-caret PASS 12/12 was entry 289; this merged tip contains it plus the Arbor line and main.)
**CC-BUILD (another project, not a box turn):** a pre-push gate for R-IV.1503(b) (the six root `tests/test_r*.py` scripts, all passed at 16:03Z; then the full backend suite, about 45 minutes) was given a GO after INK's turn; I asked it to pause at 16:26Z for ARBOR's turn, it stopped its pytest at about 9% (a single process cannot pause), and I told it to resume at 16:50Z. It does not take the grant.
**Disclosures:** my first idle read before ARBOR's turn read 8-9 cpu-s per 6 s at 16:27Z: it was my own measuring command (a `grep` and PowerShell, 7 and 1 cpu-s) plus nothing else; the nine python processes seen are long-standing (Cutzo MCP and Claude's own MCP servers, age over a day), not CC-BUILD's; the idle watcher then read three clear reads at 16:28:53Z. Nothing was merged or deployed.
**Open:** INK's `blur-b-img` turn (Fable's word); ARBOR's attribution of the r2-fast slow keys and the ship candidate (Fable); `flux-zoom-1`'s merge (Fable); POLISH waits for Nick's walk of Cursor's prototype; FIX's #78, #93, #87, #66 wait on Fable's wording; the `claude/arbor-ship-brief.md` could not be found by ARBOR or by me (it lives in Fable's chat; ARBOR asked Fable); the Actions `startup_failure` cause (needs account access). Box: nothing queued; the grant is absent. Production is still train 17 (`git 219a0925 · railway b9fee243`). The clearance rule and the `reds-NN` rule stand.

## (291) PRODUCTION IS NOW TRAIN 18: `git 62e99a67 (main 93c4e0be + #103 + the .flipping removal) · railway b9ddeaab-82b9-4750-ba7a-713ebdb0e4a4`, bundle `index-DQlweR1b`, smoke PASS 6/6, served JS and CSS identical to the tested build; the open card is readable on Machina Page: Dark (#103: 1.13:1 to 15.16:1); two more attribution and look-B box turns done and recorded; two INK harness branches merged; train 18's first clearance was spent by `flux3-s2` and renewed — 2026-11-16 05:55Z / Nov 15, 10:55 pm local (chat 1)
**Fable (Nov 15, 5:42 and 6:47 and 10:40 pm):** Nick (5:31 pm): the PC is quiet for about an hour; the box turns, in order: (1) ARBOR's attribution (merged tip `945c0b13`, native-caret build `1da42d73`, main, interleaved), (2) INK's `blur-b-img` @ `99091718` with the same controls and bar as the sliced turn. TRAIN 18 cleared by content: main + `fix-103-wa-red` @ `60cbd4f8` (product exactly the one rule in `05-machina.css`, +2 −1) + `ink/flipping-removal` @ `4cbd6d7f` (−3 lines of dead CSS); no box turn; one run; full pair green (only the two known no-verdict files non-OK; `wa-red-103` passing); `browserless.yml` green; local gates; deploy between box turns. Also merge onto main (harness only): `ink/steadier-l` @ `e2d724bb` and `ink/wirein-cost-info` @ `10819fd8`. Look B is parked (Nick picked the fog; INK builds it). Arbor ships WITHOUT a speed gate (Nick, 6:36 pm; the slow keys are bug #104); its next steps are its default-on tree, its pair, sign-in frames and the Wrizors' pass, then Fable's clearance; no Arbor box turn is needed. After the `flux3-s2` red (below): a new clearance, same content, naming my re-run pair (run 43792458673); the red becomes bug #106 (INK, later). When Nick says the PC is quiet: INK's fog turn (`fog-a-speed.mjs` on `ink/fog-a` @ `ae7b7f88`).
18. **ARBOR's attribution turn** (merged `945c0b13` bundle `index-CFKOZOjd`; native-caret `1da42d73` bundle `index-nWZyaUpt`; main `6d04dfad` bundle `index-DFfmX6OY`; driver `bar80` @ `630976ae`; pins `notes` @ `f7fe9e50`), 00:33:51Z to 00:57:31Z (fresh read 00:33:34Z: 5, 3, 3 cpu-s per 6 s; launcher `--holder-pid`; released by token; browsers swept): 3 cycles × 3 arms rotating (9 keycost runs + 2 pins). Load busier than the morning (runs 11-16.5% busy, main 13.4-16.5%). **native** (the Arbor line without main's 38 commits): **PASS 12/12** (start slowest 50.6 ms, 0 steady keys over 40, crossing 3 vs main 19); `--plant window0` FAIL (B1 3): red. **merged: FAIL 1/12**, B1: 2 steady keys over 40 ms (42.0 at merged-1/r1-fast key 22; 61.7 at merged-3/r1-fast key 2); B2 ok (start slowest 55.8), B3 ok (3 vs 19), B4 ok; `--plant window0` red (B1 8). Control keys over 40 ms in the same turn: merged 19, native 10, main 0 (merged-3 alone 11, its run was 14.4% busy). So in the same turn the merged tip is worse than the Arbor line without main's commits. The earlier merged-tip turn (entry 290): merged FAIL 2/12 (B1 3 steady keys, B2 one window key 75.8).
19. **INK's `blur-b-img` turn** (`ink/blur-b-img` @ `99091718`, bundle `BQQAOhlO`; harness file at the same commit; the sliced turn's bar and controls), 01:02:56Z to 01:11:19Z (fresh read 01:02:38Z, three consecutive reads under 6; released by token): **BLUR-B-SPEED VERIFY: FAIL, 1 of 14 failed (BS-late, by two keys).** (1) BG-long PASS: look B's longest task at open 62-68 ms (live blur 61-66, no capture 0). (2) BG-keys PASS: the first 10 keys in 0.5 s, look B's median worst first frame 33.3 ms <= the live blur's 35.5 + 5. (3) **BS-late FAIL: look B 86 late keys vs the live blur's 84** (of 196 / 352 logged; filter off 36). VOID check PASS (the live-blur mutant caught by the late-key count, 84 vs 36 + 35). Also PASS: BS-first, BS-paint (15.8 vs 16.8 + 5.5), BG-arrive (snapshot 444-482 ms after open), MUT-slowsnap (a 337 ms task). Capture phases (longest, ms): serialise 36-45, blob 9-12, SVG decode wall 79-115, each paint slice 10. Reading (INK): the IMG did not change the late-key picture: the sliced canvas read 110 vs the live blur 113 (0.97), the IMG 86 vs 84 (1.02); the control moved between turns (113 to 84), the two builds moved with it; both sit at the live blur's level, filter off (34-36) far below. By Fable's rule (img fails the bar, the sliced build ships); the look-B work is now parked (Nick picked the fog).
**Harness merges to main (Fable's word):** `ink/steadier-l` @ `e2d724bb` (bug #86, the steadier L: 8 rounds, the STEADY line; `apps/desktop/scripts/harness/flux3-latency.mjs` +10 −2; box: three of three PASS, entry (287)) and `ink/wirein-cost-info` @ `10819fd8` (the Wire In cost reading beside the clock; `flux-wirein-latency.mjs` +20 −5; box PASS 11 checks), each `--no-ff`, harness only, no conflict; main `93c4e0be`.
**TRAIN 18:** `train-18` @ `62e99a678dbfcd50e252ab50e707c3bffd13d786` = main `93c4e0be` + `fix-103-wa-red` `60cbd4f8` + `ink/flipping-removal` `4cbd6d7f` (both `--no-ff`, clean). #103 (FIX): the open card (the pop-up, `.board-popup-backdrop`, portaled to the body outside `.board-canvas`) kept the cream stock (#FBF6EA) under the dark page's light ink (#E6E9F1), 1.13:1; the dark card-token rule in `05-machina.css` now also names `.board-popup-backdrop` (words 15.16:1, eyebrow and X 5.59:1; the other five theme × tone combinations were already green); FIX's red on main's product: run 43781236012; fix: 43781301215; card fixtures green: 43781312465; `wa-red-103` (six browsers; one additive change to the shared `wa-red-run.mjs`: a step may name a `tone`, default `light`, every existing wrapper unchanged) PASS 6 runs, three in a row (53-54 s) and its red on main FAIL 1 of 6 (machina). The flipping removal (INK): 3 lines of dead CSS in `flux-wirein.css`. **Product diff against live train 17: exactly `apps/desktop/src/styles/05-machina.css` (+2 −1) and `apps/desktop/src/flux3/flux-wirein.css` (−3), nothing else.** Browserless: install 0, tsc desktop and server 0, `seed-guard` 36, `c13-standing` 11 (0 pending), `th-machina-source` 94, `typing-latency-readers-guard` 6 checks. **`browserless.yml` (43788043429): SUCCESS on the tip.**
**The first pair spent the first clearance:** run 43788040869 (ref = the tip) read 270/273 on the default leg: besides `flux-v2-part2` and `polish10-14-frames`, **`flux3-s2` FAILED 1/36** (`D2-HOLO ZERO layer draw calls while 27 keys land in the hologram's node (the board's own editor)`: `during: 1`, stored "Card B written in the hologram ok"); the parked leg was clean (271/273). Attribution (alone, `files=flux3-s2.mjs`, `leg=both`, `shards=2`): on the tip 43791715851 PASS (36 checks), on main `93c4e0be` 43791732444 PASS (36), on `4cbd6d7f` alone 43791750036 PASS (36): the red did not reproduce alone on any of them, and it was the first `flux3-s2` failure in the last eight pairs; a draw-call count of 1 is timing-sensitive under pair load, which I said and did not call variance. Fable logged it as bug #106 (INK, later) and cleared the same content again, naming my re-run. **The re-run pair (run 43792458673, ref = the tip, 8 shards, both legs): exactly `flux-v2-part2` and `polish10-14-frames` non-OK, 271/273 on EACH leg; `flux3-s2` PASS (36 checks) on the default leg (parked pointer line on the parked); `wa-red-103` PASS (6 runs).**
**The deploy (Nov 16 05:37:51Z to 05:41:07Z = 10:37 pm -07:00 on Nov 15, 196 s):** no box turn running (grant absent), primary checkout detached at `62e99a67`, changes 0, `railway status` = writer-studio / production / writer-studio-app, Railway status page read (fully operational; the maintenance window is Sunday 08:00-08:30Z, after the deploy), live checked first (`index-DFfmX6OY` = train 17). One `railway up --service writer-studio-app --ci`, output to a file (not echoed), exit 0, "Deploy complete". Primary checkout put back on `main`, clean. **Verified LIVE:** `/healthz` 200 `{"ok":true,"build":"index-DQlweR1b"}`; `/auth/me` 401; served JS `index-DQlweR1b.js` 1031826 bytes md5 `3ced8f8b809a` (the same bytes as train 17's JS under a new file name) and CSS `index-CwTdLb9a.css` 265109 bytes md5 `4e6173dbe55c`, BOTH IDENTICAL to a `build:web` of the tested tree; `smoke-login.mjs` **PASS 6/6**. Railway: `b9ddeaab` SUCCESS; train 17's `b9fee243` REMOVING. Evidence (text, masked, credential-scanned, nothing found): `docs/evidence/box-logs/deploy-train18-62e99a67/`. **Rollback target (ratcheted forward):** `git 62e99a67 · railway b9ddeaab`; the one before it, `git 219a0925` (train 17), is REMOVING, so a rollback to it is a fresh `railway up` of `219a0925` from the primary checkout on a clean tree, never a dashboard redeploy. Roll back only on Fable's word. Merged to main with `--no-ff`.
**Other lanes (relayed, news not authority):** FIX's #103 evidence as above; INK's fog (`ink/fog-a` @ `ae7b7f88`, no blur, the board's paper colour at 80% in a `::after` layer; `fog-a.mjs` 43/43 on Actions; `fog-a-speed.mjs` information on Actions; frames at `F:\wrizo-work\INK-fog-frames\frames`) waits for a quiet PC and its prep window; ARBOR's ship candidate and its two bar proposals are Fable's (Arbor ships without a speed gate, Nick 6:36 pm; slow keys are bug #104). CC-BUILD's backend gate (another project) finished GREEN at 17:35:57Z (23 baseline failures, none new) and was pushed by CC-BUILD itself.
**Disclosures:** the idle read before INK's `blur-b-img` turn first read 8, 7 cpu-s per 6 s and then three clear reads (01:02:38Z) after a watcher; my own measuring commands count in those reads; nothing else was running. Nothing from the box turns was merged or deployed; the two harness merges and the train 18 deploy were each on Fable's written word.
**Open:** INK's fog turn (when Nick says the PC is quiet; prep window first); bug #106 (`flux3-s2` D2-HOLO, INK, later); bug #104 (the Arbor slow keys); ARBOR's default-on tree, its pair, sign-in frames and the Wrizors' pass, then Fable's clearance for the Arbor ship; `flux-zoom-1`'s merge (Fable); the Actions `startup_failure` cause (needs account access). Box: nothing queued; the grant is absent. The clearance rule and the `reds-NN` rule stand.

## (292) INK's fog turn PASSES (9 checks, mutant caught); train 19's first cut spent its clearance on a local gate (`th-machina-source` M1) and the second cut (19b) is fully gated and waits for Fable's word on its sha; nothing deployed since train 18 — 2026-11-18 15:10Z / Nov 18, 7:10 am local (chat 1)
**Fable (Nov 16, 12:35 am and bedtime):** TRAIN 19 cleared by content: main + `fix-103-machina-white` @ `4b7863eb` (the `05-machina.css` rules, +3 −3); one run; full pair green (only the two known no-verdict files non-OK; `card-contrast` and `wa-red-103` passing); `browserless.yml` green; local gates; no box turn. TRAIN 20 (Arbor) cleared by content, built only after train 19 is live AND Fable posts "gate 7 passed, Nick saw the sheet": main + `arbor/ship-default` at exactly `286a1bc8`, merged with every conflict named; one run; full pair green; `browserless.yml` green; local gates; roll-back: train 19. The fog turn is NOT tonight (waits for INK's fixed fog tree); bedtime note: Nick is in bed and the PC is quiet, run INK's fog turn now (`fog-a-speed` on `ink/fog-a` @ `2d084c4c`, the live-blur mutant must be caught), send the result to Fable; trains 19, 20 and 21 keep their order.
**TRAIN 19, the first cut (spent by a LOCAL gate):** `train-19` @ `1867723de4ebb429d7066a992c9c70037d5438ab` = main `838747c5` + `fix-103-machina-white` `4b7863eb` (`--no-ff`, clean; product diff against live train 18: `05-machina.css` +3 −3 only). Local gates: install 0, tsc ×2 0, `seed-guard` 0, `c13-standing` 11/11, `typing-latency-readers-guard` 6 checks, **`th-machina-source` FAILED 93/94: "M1: every token Flux's blocks set is ALSO set by Machina's blocks": missing `--card-stock`, `--card-hairline`, `--ink-on-card`, `--ink-on-card-low`, `--ink-on-card-meta`, `--badge-on-card`** (train 18's tip passed 94). The clearance was SPENT before the pair was read. FIX's diagnosis (confirmed in the file): M1 reads the card tokens with `/^:root\[data-theme='machina'\][^{]*\.board-canvas \{([^}]*)\}/gm`, which needs `.board-canvas {` right before the brace, and the new comma lists ended in `.board-popup-backdrop {`; train 18's dark rule had the same shape but the plain light rule still carried the tokens. No check was changed: FIX put `.board-popup-backdrop` FIRST and `.board-canvas` LAST in each of the three rules (`fix-103-machina-white` @ `cbf1f785e42eee180df9d4836f354618e5d8dee5`, replacing `4b7863eb`).
**TRAIN 19b (cut and fully gated; NOT deployed):** `train-19b` @ `e32880318f62e4985de3f108073575c3c7250ecc` = main `838747c5` + `fix-103-machina-white` `cbf1f785` (`--no-ff`, clean). Product diff against live train 18: `apps/desktop/src/styles/05-machina.css` only (+4 −4). Local gates (all green): install 0, tsc desktop and server 0, `seed-guard` 36, `c13-standing` 11 (0 pending), **`th-machina-source` PASS (94 checks)**, `typing-latency-readers-guard` 6 checks. **Pair (run 43848988129, ref = the tip, 8 shards, both legs): exactly `flux-v2-part2` and `polish10-14-frames` non-OK, 271/273 on EACH leg**; `th-machina-source` PASS 94, `th-machina` PASS 42, `wa-red-103` PASS (6 runs). **`browserless.yml` (43848992320): SUCCESS on the tip.** FIX's own evidence on `cbf1f785`: `card-contrast` six configs all PASS (run 43824021036; Machina light words #141414 on #FFFFFF 18.42:1, the open card equals the board card in both page tones and in the neutral cast), `wa-red-103` PASS three times (43824030548, 43824039361, 43824048499). Fable's 12:35 am clearance named `4b7863eb`; the sha was replaced after a failed condition, so **I do NOT deploy 19b without Fable's explicit word on `cbf1f785`**; it waits.
20. **INK's fog turn** (`ink/fog-a` @ `2d084c4c`, bundle `index-CpLjzHSf`, built 2026-11-16T10:27:17Z after the last src commit 07:28:14Z, 0 dirty src files; launcher `box-latency-turn.mjs --run`; the fresh idle read at 10:28:10Z: 2, 1, 1 cpu-s per 6 s, grant absent, no Wow/OBS/Steam, ports closed, no build nodes, 0 harness browsers), 10:28Z to 10:34:50Z on Nov 16 (released by token; my "turn done" notice was delayed by a session rate limit and sent on Nov 18 from the log): **BLUR-B-SPEED VERIFY: PASS (9 checks).** Arms (first frame med/p95 | paint med/p95 | keys >= 48 ms): FB Flux fog as shipped 2.2/12.9 | 4.5/17.3 | 40 of 352; FO filter off (reference) 2.3/12.2 | 4.6/16.6 | 35 of 341; FL the live blur put back (the mutant) 2.6/20.7 | 5.1/25.1 | 151 of 352; AB Arbor fog 4.9/15.1 | 5.9/16.6 | 5 of 351; AL Arbor live blur 6.2/19.1 | 7.8/29.9 | 138 of 352. PASS: BS-premise 40/40, BS-keys, BS-typed, BS-first (fog 2.2 <= filter off 2.3 + 1), BS-paint (17.3 <= 16.6 + 5.3), **BS-late (bar 3) the fog holds 40 late keys against the live blur's 151 (filter off holds 35)**, **VOID-live-mutant: the live blur put back is CAUGHT by the late-key count (151 vs filter off 35 + 35) though not by first frame (2.6 vs 2.3 + 2) or paint p95 (25.1 vs 16.6 + 10.6)**, BS-arbor (information) the fog 4.9 / paint p95 16.6 against the live blur 6.2 / 29.9, B the build (served bundle = dist-web's, 0 uncommitted src). Log: `F:\wrizo-work\INK-fog-turn\fog-a-speed.mjs.log`. Nothing merged or deployed.
**Other (relayed, news not authority):** ARBOR's ship tree `arbor/ship-default` @ `286a1bc8` (the merged tip + the redesign ON by default in Arbor, `?arbor2=0` test-only, the mockup bar only under `?arbor2=1`, the harness pin; Fable's ruling (c), Nov 15, 10:40 pm): final Actions pair 43817508231 298/300 each leg (only the two known files non-OK), `browserless.yml` green (43817512114); gate 6: #87 (`fix-87-signin-frames` @ `7bcbbbda`) 4/4, `arbor-front-door` 5/5; gate 7: frames 22/22 (run 43814999936) plus sign-in 4/4; `arbor-redesign-groups` 7/7 both legs; the speed bar is not a gate (Nick, 6:36 pm; `r2-fast` is bug #104, the 69's triage is #105). Train 20 is built only after train 19 is live and Fable posts "gate 7 passed, Nick saw the sheet".
**Disclosures:** this session was rate-limited for about two days; the idle-watcher and wait tasks of Nov 14 to 16 were stopped by the restart; nothing was running on the box in the gap (the grant file is absent). I built 19b and ran its gates inside the prep window before INK's turn (the CPU of those gates fell before the turn started, which began on a fresh idle read).
**Open:** Fable's word on `cbf1f785` (train 19b deploy); then train 20 after "gate 7 passed, Nick saw the sheet"; train 21 (unknown to me, Fable named its place in the order); bug #104 (the Arbor slow keys), #105, #106 (`flux3-s2` D2-HOLO, INK); `flux-zoom-1`'s merge (Fable); the Actions `startup_failure` cause (needs account access). Box: nothing queued; the grant is absent. Production is still train 18 (`git 62e99a67 · railway b9ddeaab`). The clearance rule and the `reds-NN` rule stand.

## (293) PRODUCTION IS NOW TRAIN 20c: `git 2d243c17 (main 301895d2 + flux-zoom-1 d17f4f75) · railway 526bc5a6-a9d2-4be7-abcc-4dfbfae25262`, bundle `index-DJEQuGG0`, smoke PASS 6/6, served JS and CSS identical to the tested build; the Flux zoom is live (bug #78's resize, #103's Machina card and the fog are not in it); train 19b was live before it; the first and middle cuts of train 20 spent their clearances — 2026-11-18 17:30Z / Nov 18, 10:30 am local (chat 1)
**Fable (Nov 18, 8:05 am to 10:12 am):** "DEPLOY train 19b now" (`e3288031`, run 43848988129; confirm card-contrast was green in that pair); TRAIN 20 cleared by content: main (after 19b is live) + `flux-zoom-1` at exactly `9145921f`; re-cleared (9:25 am) by content at the sha INK names after its m5 fix, product files exactly `9145921f`'s, harness changes only in `card-resize-axis`, `flux3-s4b-l1`, `flux-zoom-link-colours`, `flux-zoom-links`, `flux-zoom1` (+ the m5 line); conditions: INK's verify run green, then one full pair (only the two known files non-OK), `browserless.yml` green, local gates. The fog's advance clearance on `2d084c4c` is WITHDRAWN (the Wrizors' pass 2 failed). THE #93 + #78 TRAIN cleared by content after train 20 is live: main + `fix-93-wa-red` @ `aef5330c` + `fix-78-wa-red` @ `33b66388` (product content exactly the `06-flux-v2.css` `:has` rule and the `FluxBlockCaret.tsx` resize hunk; one run; full pair green with `wa-red-93` and `wa-red-78` passing and the Flux caret fixtures green; browserless green; local gates; FIX's Actions typing numbers in hand). ARBOR: add `arbor-pause-focus` (`arbor/pause-focus` @ `c46ece9a`) to the Arbor train as a check. The Arbor train (`arbor/ship-default` @ `286a1bc8`) is ON HOLD (10:12 am) for two changes Nick ruled on the ship tree (the day room loses the dark-page option, the leaves move in gusts); Fable clears the new tip after he reads it. Box queue for Nick's next quiet window: (1) INK's `fog-a-speed` on its fog sha, after the Wrizors' pass 3; (2) ARBOR's #104 turn (the shipped tree with gusts, against no breeze).
**TRAIN 19b (deployed, Nov 18 15:05:12Z to 15:07:28Z = 8:05 am -07:00, 136 s):** `train-19b` @ `e32880318f62e4985de3f108073575c3c7250ecc` (entry 292) deployed on Fable's explicit word: primary checkout detached at that sha, changes 0, grant absent, `railway status` = writer-studio / production / writer-studio-app, Railway status page read (fully operational; read by a `web-fetch` agent because my own WebFetch tool was withdrawn that morning), live checked first (`index-DQlweR1b` = train 18). One `railway up`, exit 0, "Deploy complete". **Verified LIVE:** `/healthz` 200 `{"ok":true,"build":"index-Bp7SsCWP"}`; `/auth/me` 401; served JS `index-Bp7SsCWP.js` 1031826 bytes md5 `3ced8f8b809a` and CSS `index-B8hFEBIp.css` 265258 bytes md5 `8d29d53f36cc`, BOTH IDENTICAL to a `build:web` of the tested tree; `smoke-login.mjs` **PASS 6/6**. Railway: `19a9aeb5-390a-4482-bddb-dab2d9eafecf` SUCCESS; train 18's `b9ddeaab` REMOVING. Evidence: `docs/evidence/box-logs/deploy-train19b-e3288031/`; merged to main (`301895d2`, with the evidence). **card-contrast in that pair:** `card-contrast.mjs` is not a suite file of its own: `wa-red-103` runs it in Arbor, Flux and Machina, light and dark (six browsers), and `wa-red-103` read PASS (6 runs green) on both legs of run 43848988129; FIX's direct run on the sha (43824021036) was also six configs all PASS.
**TRAIN 20, the first cut (spent):** `train-20` @ `d0f55ec6244d96164ffaf2531d70293a1cb3fde9` = main `301895d2` + `flux-zoom-1` `9145921f` (`--no-ff`, clean; product diff against live train 19b: 9 files, +283 −22: `BoardEditor.tsx`, `useBoardGestures.ts`, `FluxSchema.tsx`, `boardZoom.ts`, `useFluxCamera.ts`, `flux-v3.css`, `flux3-layer.ts`, `store/lexicon/canonical/chrome.ts`, `store/lexicon/terms.ts`). Local gates green. **Pair (run 44332182214, ref = the tip) 274/279 on both legs: besides `flux-v2-part2` and `polish10-14-frames`, THREE files failed identically on both legs: `item141` (1/11: "no harness reads a window.wrizo* seam before a settle": `flux-zoom-link-colours.mjs` line 81, `flux-zoom-links.mjs` lines 86 and 87, `flux-zoom1.mjs` line 83), `card-resize-axis` (S1: `readsDy` false), `flux3-s4b-l1` (TAME and TAME-SCHEMA: `linkC` null); `browserless.yml` (44332187688) was red too, on `item141`.** The clearance was SPENT. Attribution: `item141` reproduced locally on the tip (exit 1) and passed on main (exit 0); `card-resize-axis` and `flux3-s4b-l1` alone on the tip FAILED (run 44339157413) and alone on main `301895d2` PASSED (16 and 15 checks, 44339188184): the zoom's content, not the pair.
**INK's fixes (harness only; the product files stay exactly `9145921f`'s):** (a) `item141`: not a missing settle: the guard's `helperBodies()` takes the first `{` after `const ev = (js) => app.evalJs(js);` as `ev`'s body, which in these files is `hashTo`'s body (it holds `location.hash =`), so every `ev(...)` counted as a navigation; INK defined `ev` with its own braces in two files and spelled the seam in the injected template of the third as `typeof window['wrizoFluxZoomTo']`; the guard's resolver itself is a bug worth a pin (INK did not touch the guard; Fable's call); (b) `card-resize-axis` and `flux3-s4b-l1`: the m5 line and TAME's bar (the FAINTER of the real link now and the old link's contrast, 2.14:1 on the dark ground, so TAME is as strict as on main: tame 1.93 < 2.14; the old drawing 3.62 >= 2.14). A middle cut (`train-20b` @ `559c9fed`, `flux-zoom-1` `c39fe312`) was cancelled by me when INK's verify run (44341703657) found `flux3-s4b-l1` TAME's red-first clause ("the reader goes RED on the old full-strength drawing, 3.62") cannot hold against the new opaque link bar (5.32). Final: `flux-zoom-1` @ `d17f4f7508d462b85737eb44827ff13f72059eb4`: net diff against `9145921f` exactly five harness files (`card-resize-axis`, `flux3-s4b-l1`, `flux-zoom-link-colours`, `flux-zoom-links`, `flux-zoom1`; 21 insertions, 6 deletions) and ZERO src. INK's verify run **44348049961** (tree `4225f23c` = train 20 + the five files, src identical): `card-resize-axis` PASS 17, `flux3-s4b-l1` PASS 15, `item141` PASS 11, `flux-zoom-links` PASS 119, `flux-zoom-link-colours` PASS 12, `flux-zoom1` PASS 34, `flux-zoom-link-contrast` PASS 40, `flux3-s1` PASS 30.
**TRAIN 20c (deployed):** `train-20c` @ `2d243c176d6f25f0b6c42812d58f546b37fba6a6` = main `301895d2` + `flux-zoom-1` `d17f4f75` (`--no-ff`, clean; product src identical to the first cut's: `git diff d0f55ec6 HEAD -- apps/desktop/src` is empty). Browserless: install 0, tsc desktop and server 0, `seed-guard` 36, `c13-standing` 11 (0 pending), `th-machina-source` 94, `typing-latency-readers-guard` 6 checks, `item141` exit 0 locally. **Pair (run 44347977220, ref = the tip, 8 shards, both legs): exactly `flux-v2-part2` and `polish10-14-frames` non-OK, 277/279 on EACH leg**; `card-resize-axis` PASS 17, `flux3-s4b-l1` PASS 15, `item141` PASS 11, `flux-zoom-link-colours` 12, `flux-zoom-link-contrast` 40, `flux-zoom-links` 119, `flux-zoom1-logic` 48, `flux-zoom1` 34, `flux3-latency-zoom` 32. **`browserless.yml` (44347983774): SUCCESS on the tip.** **The deploy (Nov 18 17:07:54Z to 17:08:51Z = 10:07 am -07:00, 57 s):** no box turn running (grant absent), primary checkout detached at `2d243c17`, changes 0, `railway status` = writer-studio / production / writer-studio-app, Railway status page read (fully operational), live checked first (`index-Bp7SsCWP` = train 19b). One `railway up`, output to a file, exit 0, "Deploy complete". Primary checkout put back on `main`, clean. **Verified LIVE:** `/healthz` 200 `{"ok":true,"build":"index-DJEQuGG0"}`; `/auth/me` 401; served JS `index-DJEQuGG0.js` 1036643 bytes md5 `f3e49ced166c` and CSS `index-B8hFEBIp.css` 265258 bytes md5 `8d29d53f36cc` (unchanged from 19b), BOTH IDENTICAL to a `build:web` of the tested tree; `smoke-login.mjs` **PASS 6/6**. Railway: `526bc5a6` SUCCESS; train 19b's `19a9aeb5` REMOVING. Evidence (text, masked, credential-scanned, nothing found): `docs/evidence/box-logs/deploy-train20c-2d243c17/`. **Rollback target (ratcheted forward):** `git 2d243c17 · railway 526bc5a6`; the one before it, `git e3288031` (train 19b), is REMOVING, so a rollback to it is a fresh `railway up` of `e3288031` from the primary checkout on a clean tree, never a dashboard redeploy. Roll back only on Fable's word. Merged to main with `--no-ff`.
**Relayed, news not authority (FIX):** #93 (the page's caret not drawn over an open rail pop-out): `fix-93-popout-caret` @ `fe3215dd` (ONE CSS rule in `06-flux-v2.css`, the `:has` rule, `.flux-block-caret{ visibility:hidden; }`; red on main in Flux only: runs 44332070337 and 44332578897; fix green 44332532181); wrapper `fix-93-wa-red` @ `aef5330c` (`wa-red-93.mjs 150`), three in a row PASS (6 runs) 44336376895, 44336391466, 44336408062, red over main 44336434008. #78 (the Flux block caret stale after a resize cycle, 20 of 20 cycles 68 px and 6 px off): `fix-78-resize` @ `9e17e002` (`FluxBlockCaret.tsx` +7 −2: a resize redraws at once and again at 150, 400 and 900 ms); wrapper `fix-78-wa-red` @ `33b66388` (`wa-red-78.mjs 240`), three PASS 44338286691, 44338305150, 44338323987, red over main 44338341886. #93's paired `:has()` cost: no gap (a forced style recalc per edit with the rule 1.3 ms and without 1.3, light; 1.0 and 1.0, dark; mean difference at most 0.1 ms; run 44346963842). #66 (at the very end of the page Shift+Right selects the invisible end marker and Left then does nothing): `fix-66-marker` @ `4a967512` (ONE hunk, `store/hiddenMarksEditing.ts` `selectionChange()`, +4); wrapper `fix-66-wa-red` @ `84e04301` (weight-only commit 500 → 630 over `aa75fe69`, which the three green runs 44347357743, 44347374241, 44347389164 and the red 44347403751 used; `wa-red-66.mjs` = reds-66b + reds-66b-card + reds-66, nine browsers, about 610-635 s): not yet cleared by Fable.
**Disclosures:** my first Railway status read for 19b and 20c came from a `web-fetch` agent (my WebFetch tool was withdrawn); the 20b pair and browserless runs were cancelled by me, not read; INK's concern that a dispatch would cancel other lanes' runs is wrong (the harness group is workflow ref + the tested sha, so only two dispatches of the SAME sha cancel each other), told to INK.
**Open:** the #93 + #78 train (cleared by content; built after this entry), then #66 once Fable clears it; the Arbor train on hold (Nick's two changes); the fog (INK's new sha after the Wrizors' pass 3; its `fog-a-speed` box turn); ARBOR's #104 turn; bug #106 (`flux3-s2` D2-HOLO, INK); `item141`'s resolver pin (Fable); the Actions `startup_failure` cause. Box: nothing queued; the grant is absent. The clearance rule and the `reds-NN` rule stand.

## (294) PRODUCTION IS NOW TRAIN 21: `git ccbb8e8e (main ee222085 + #93 + #78) · railway 9a67a3d6-d71e-491e-b958-d77d76fb673d`, bundle `index-M58QFQ27`, smoke PASS 6/6, served JS and CSS identical to the tested build; #93 (the page's caret is not drawn through an open rail pop-out in Flux) and #78 (the Flux block caret is redrawn after a resize) are live — 2026-11-18 18:00Z / Nov 18, 11:00 am local (chat 1)
**Fable (Nov 18, 9:25 and 10:12 am):** THE #93 + #78 TRAIN cleared by content, after train 20 is live: main + `fix-93-wa-red` @ `aef5330c` + `fix-78-wa-red` @ `33b66388`; product content exactly the `06-flux-v2.css` `:has` rule and the `FluxBlockCaret.tsx` resize hunk; one run; full pair green (`wa-red-93` and `wa-red-78` passing, the Flux caret fixtures green); `browserless.yml` green; local gates; FIX's Actions typing numbers in hand. #66 is NOT in this train (Fable's order: the #93 + #78 train, then #66 once cleared).
**TRAIN 21:** `train-21` @ `ccbb8e8e3253a7ba97fdc67831be7d2404ca7501` = main `ee222085` + `fix-93-wa-red` `aef5330c` + `fix-78-wa-red` `33b66388` (both `--no-ff`, clean; the wrappers sit on their fixes, so each brought its product hunk, its check file (`reds-93.mjs`, `reds-78b.mjs`) and its shard weight). **Product diff against live train 20c: exactly `apps/desktop/src/styles/06-flux-v2.css` (+3: the `:has` rule `:root:has(.wz-cascade-panel[data-visible='true']:not([data-leaving='true']), [data-menus-popout]) .flux-block-caret{ visibility:hidden; }` and its comment) and `apps/desktop/src/components/FluxBlockCaret.tsx` (+7 −2: a resize redraws the caret at once and again at 150, 400 and 900 ms; the one redraw it had ran before the layout settled); nothing else; scripts: `wa-red-93.mjs`, `wa-red-78.mjs`, `reds-93.mjs`, `reds-78b.mjs` and two shard-weight lines.** Browserless: install 0, tsc desktop and server 0, `seed-guard` 36, `c13-standing` 11 (0 pending), `th-machina-source` 94, `typing-latency-readers-guard` 6 checks. **Pair (run 44355715760, ref = the tip, 8 shards, both legs): exactly `flux-v2-part2` and `polish10-14-frames` non-OK, 279/281 on EACH leg**; `wa-red-93` PASS (6 runs), `wa-red-78` PASS (2 runs), `bug50-flux-light-caret` PASS 7, `flux-v2` PASS 161, `flux-wirein-flagoff` PASS 22, `flux3-s4c` PASS 78, `flux3-s4c-flagoff` PASS 74, `polish10-caret` PASS 24, `polish10-recede` PASS 29, `th2` PASS 43. **`browserless.yml` (44355720581): SUCCESS on the tip.** FIX's evidence for these hunks: #93 red on main in Flux only (runs 44332070337 and 44332578897), the fix green (44332532181), the wrapper three in a row PASS (44336376895, 44336391466, 44336408062), red over main 44336434008; the paired `:has()` cost run 44346963842: a forced style recalc per edit with the rule 1.3 ms and without 1.3 (light), 1.0 and 1.0 (dark), at 5,000 and 12,000 words, mean difference at most 0.1 ms (the hosted typing medians level in the dark tone and noisy in the light: one B run at 20 ms, two at 34-36, A at 27-29, so no gap); #78 on main 20 of 20 resize cycles (1366 > 1000 > 1920 > 1366) left the block caret 68 px and 6 px off, the fix reads all 100 green, both tones (run 44337542988), the wrapper three in a row PASS (44338286691, 44338305150, 44338323987), red over main 44338341886; the Flux caret fixtures green on the fix (44338457884). The Tutor's conversation box half of #78 did not reproduce (5 Backspaces, 20 rounds). Nothing needed a box turn.
**The deploy (Nov 18 17:48:25Z to 17:49:25Z = 10:48 am -07:00, 60 s):** no box turn running (grant absent), primary checkout detached at `ccbb8e8e`, changes 0, `railway status` = writer-studio / production / writer-studio-app, Railway status page read (fully operational), live checked first (`index-DJEQuGG0` = train 20c). One `railway up --service writer-studio-app --ci`, output to a file (not echoed), exit 0, "Deploy complete". Primary checkout put back on `main`, clean. **Verified LIVE:** `/healthz` 200 `{"ok":true,"build":"index-M58QFQ27"}`; `/auth/me` 401; served JS `index-M58QFQ27.js` 1036824 bytes md5 `d7bbe62862c7` and CSS `index-6B-e8gFp.css` 265387 bytes md5 `a19c08b2108b`, BOTH IDENTICAL to a `build:web` of the tested tree; `smoke-login.mjs` **PASS 6/6**. Railway: `9a67a3d6` SUCCESS; train 20c's `526bc5a6` REMOVING. Evidence (text, masked, credential-scanned, nothing found): `docs/evidence/box-logs/deploy-train21-ccbb8e8e/`. **Rollback target (ratcheted forward):** `git ccbb8e8e · railway 9a67a3d6`; the one before it, `git 2d243c17` (train 20c), is REMOVING, so a rollback to it is a fresh `railway up` of `2d243c17` from the primary checkout on a clean tree, never a dashboard redeploy. Roll back only on Fable's word. Merged to main with `--no-ff`.
**Relayed, news not authority (FIX):** #66 (Shift+Right at the very end of the page selects the invisible end marker and Left then does nothing): FIX's tweak per Fable (Nov 18) REPLACES the earlier shas: `fix-66-oneread-clean` @ `8c1a5535` (ONE hunk of `4a967512`, now reading the selection once per change: `selectionChange` hands its single `selectionEnds` read to `snapCaretHere`; `hiddenMarksEditing.ts` only, +8 −5 against main) and its wrapper `fix-66-wa-red-1r` @ `a1215902` (weight line `wa-red-66.mjs 630`); evidence: `wa-red-66` three in a row PASS (9 runs green) 44355241940, 44355255958, 44355270757 (627-756 s), fixtures green (`item211` 104 renders, `item211b`, `ab1`, `ab3`, `ab4`, `j4`, `polish10-card`, `card-close-x`; run 44355292923), `c13-standing` 11/11; the red on main is the earlier one (R05 and S66b, page and card, three themes: runs 44341743988, 44341759221; wrapper red 44347403751). Reads per keystroke on Actions (A = main + checks, F = the first fix, T = the tweak): Draft page per typed letter `Range.toString` A 12, F 14, T 12; per Shift+Arrow A 7.95, F 9.95, T 7.95; card pop-up per letter `innerText` A 5, F 6, T 5 and `toString` A 4, F 6, T 4: the tweak adds no reads (identical to main); letter paint level (Draft, 5,000 words, Plateau: A 15.1, F 15.4, T 15.1 ms). Not yet cleared by Fable; no train built.
**Disclosures:** my Railway status reads come from a `web-fetch` agent (its report is truncated before the end of the page each time, which I say here; the status text read "Fully Operational" with no incident listed); nothing else ran.
**Open:** #66 (Fable's clearance on `8c1a5535`/`a1215902`); the Arbor train on hold (Nick's two changes, then Fable's read of the new tip); the fog (INK's new sha after the Wrizors' pass 3; `fog-a-speed` box turn); ARBOR's #104 turn; bug #106 (`flux3-s2` D2-HOLO, INK); `item141`'s resolver pin (Fable); the Actions `startup_failure` cause. Box: nothing queued; the grant is absent. The clearance rule and the `reds-NN` rule stand.

## (295) PRODUCTION IS NOW TRAIN 22c, THE ARBOR SHIP: `git 1abe5e13 (main 33f1e0ca + arbor/ship-default 286a1bc8 + arbor/gusts f3f3cf92) · railway 10362b69-0ca2-4e5d-8fc0-324dd44c29d0`, bundle `index-Bfn06S-L`, smoke PASS 6/6, served JS and CSS identical to the tested build; the Arbor redesign is ON by default in Arbor (the day room has no dark-page option, the leaves move in gusts); trains 20c and 21 were live before it; the first two cuts of the Arbor train spent their clearances — 2026-11-18 20:05Z / Nov 18, 1:05 pm local (chat 1)
**Fable (Nov 18, 11:00 am, 11:55 am, 12:05 pm):** production confirmed at train 21 (his 10:53 alarm withdrawn: his reader lagged; I read `/healthz` twice with different query strings, both `index-M58QFQ27`, and Railway's active deployment `9a67a3d6`). THE ARBOR TRAIN cleared by content: main + `arbor/ship-default` @ `286a1bc8` + `arbor/gusts` @ `e3328d9a` (and the check `arbor/pause-focus` @ `c46ece9a`, which is inside gusts), every conflict named (none); re-cleared at exactly `arbor/gusts` @ `f3f3cf92` (product: `286a1bc8` + `e3328d9a`'s four files + the `themePrefs.ts` observer fix `9ff62d82`, over current main, nothing else); conditions: ARBOR's eight-file Actions run green on both legs; then one full pair (only the two known files non-OK; `arbor-default-on`, `-front-door`, `-redesign-groups`, `-pause-focus`, `-page-tone`, `-gusts` passing); `browserless.yml` green; local gates; "the Wrizors' PASS stands: deploy on that run"; train-22c @ `1abe5e13` CLEARED (12:05 pm). THE #66 + #85 TRAIN cleared by content, after Arbor is live: main + `fix-66-wa-red-1r` @ `a1215902` + `fix-85-wordcount` @ `e23e0f9f` (product exactly the one-read hunk and `entryText.ts` + `wordCount.ts`; one run; full pair with `wa-red-66`, `perkey-whole-page`, `polish10-wordcount` passing; browserless; local gates). Box queue: ARBOR's four-arm #104 turn, and INK's fog turn after the Wrizors' pass 3.
**The first cut (spent on a LOCAL gate):** `train-22` @ `540eea7192588b494ad4cd419a73121d70fc19b7` = main `33f1e0ca` + `286a1bc8` + `e3328d9a` (`c46ece9a` already inside; NO merge conflicts; product content exactly as Fable listed): tsc ×2, `seed-guard` 36, `th-machina-source` 94, readers guard 6 green, **`c13-standing` FAIL (1): `c13-10f-wordcount` "NO PRIVATE COPY: every word-splitting expression in src (7 across 376 files) is on the list": unlisted `arbor2/folderTabs.ts:13` (`const offTabs = () => (document.documentElement.getAttribute('data-arbor2-off') ...`) and `arbor2/shoots.ts:41`.** ARBOR: both read the Mood switch list (`<html data-arbor2-off>`, a space-separated list of switch names), not words; the red predated the page-tone and gusts work (`folderTabs.ts` carries its line unchanged since `286a1bc8`); fix: two KNOWN entries with reasons in `c13-10f-wordcount.mjs` (`arbor/gusts` @ `75d7b631`, scripts only). I cancelled my superseded runs on `540eea71`.
**The second cut (spent on a PAIR):** `train-22b` @ `4c93e9c960c944eef423bb0dbcdcb2888036f61c` = main `33f1e0ca` + `286a1bc8` + gusts `75d7b631` (no conflicts; local gates all green, `c13-standing` 11/11; `browserless.yml` 44365322156 green on the tip). **Pair (run 44365317556, ref = the tip) 304/312 on BOTH legs: besides `flux-v2-part2` and `polish10-14-frames`, six more failed on both legs: `arbor-native-caret` (4/9; its parked leg the PARKED pointer line), `arbor2-6` (1/9), `bg2` (1/22; parked leg its PARKED line), `flux-wirein-latency` (1/11), `flux-zoom1` (1/34: `MUT-homeNoop`, the mutant lands 0 anchors), `flux3-latency` (1/16).** The six Arbor checks themselves passed (`arbor-default-on` 7, `arbor-front-door` 5, `arbor-gusts` 6, `arbor-page-tone` 10, `arbor-pause-focus` 3, `arbor-redesign-groups` 7). ARBOR's own pair on the ship-merged tip had been clean at main `6d04dfad`, before the zoom, #103, #93, #78 and trains 20c and 21 landed: these were interactions with current main and the gusts' day-room change. ARBOR's fixes on `arbor/gusts` @ `f3f3cf92` (`origin/main` merged in first): (1) `bg2` S1: a REAL PRODUCT BUG of ARBOR's (the page-tone observer reset `data-page` to the SAVED tone on every theme change, so a raw flux + `data-page=dark` became light; now it writes `data-page` only when Arbor's day-room force starts or stops, `themePrefs.ts`); (2) `flux3-latency` and `flux-wirein-latency` P1: driver fix (arm C wrote its own address with `replaceState('/')`, skipping the harness pin, so it ran the redesign by day with no dark page; it now carries `?arbor2=0`, Fable's ruling (c), as reorg-rails; P1 unchanged); (3) `arbor-native-caret`: P, C1, C2 and C5 parked verbatim for Pb, C1b, C2b and C5b with a new mutant M4 (the old dark-by-day rule; every caret already as ruled; the counts changed: by day the page in force is light, so 5 light cases and 2 dark); (4) `arbor2-6` L1f parked for L1g (one gust clock) with mutant M-L1g (the stagger restored and put back: 94 distinct delays restored, then put back to 1); (5) `flux-zoom1` `MUT-homeNoop`: the anchor regex `\w+` never matched the minifier's `$X`; identifier slots now `[\w$]+` (the other anchors of that file still use `\w+` and could break the same way on a future build: for its owner). ARBOR's eight-file run **44373604123: all eight files OK in the default AND the parked leg** (`arbor-native-caret` 10/10, `arbor2-6` 10/10, `bg2` 22/22, `flux-wirein-latency` 11/11, `flux-zoom1` 34/34, `flux3-latency` 16/16, `arbor-page-tone` 10/10, `arbor-gusts` 6/6).
**TRAIN 22c (deployed):** `train-22c` @ `1abe5e138b8cf161e28e0209a918cbb5e015ef35` = main `33f1e0ca` + `286a1bc8` + gusts `f3f3cf92ae` (`--no-ff`, NO conflicts; `origin/main` was already merged into gusts). Product diff against the last cut: `themePrefs.ts` only (+11 −4). Browserless: install 0, tsc desktop and server 0, `seed-guard` 36, `c13-standing` 11 (0 pending), `th-machina-source` 94, `typing-latency-readers-guard` 6 checks. **Pair (run 44375793878, ref = the tip, 8 shards, both legs): exactly `flux-v2-part2` and `polish10-14-frames` non-OK, 310/312 on EACH leg**; `arbor-default-on` PASS 7, `arbor-front-door` PASS 5, `arbor-gusts` PASS 6, `arbor-page-tone` PASS 10, `arbor-pause-focus` PASS 3, `arbor-redesign-groups` PASS 7. **`browserless.yml` (44375799203): SUCCESS on the tip.** **The deploy (Nov 18 19:39:26Z to 19:40:24Z = 12:39 pm -07:00, 58 s):** no box turn running (grant absent), primary checkout detached at `1abe5e13`, changes 0, `railway status` = writer-studio / production / writer-studio-app, Railway status page read (fully operational), live checked first (`index-M58QFQ27` = train 21). One `railway up --service writer-studio-app --ci`, output to a file (not echoed), exit 0, "Deploy complete". Primary checkout put back on `main`, clean. **Verified LIVE:** `/healthz` 200 `{"ok":true,"build":"index-Bfn06S-L"}`; `/auth/me` 401; served JS `index-Bfn06S-L.js` 1074509 bytes md5 `93aab1464240` and CSS `index-CPtwwN__.css` 267816 bytes md5 `6c1c87c5311d`, BOTH IDENTICAL to a `build:web` of the tested tree; the Arbor brand images are served (`/brand/arbor2/wrizo-logo-night.png` 200 image/png 79413 bytes, `/brand/arbor2/splash-base-r18.png` 200 image/png 216102 bytes); `smoke-login.mjs` **PASS 6/6**. Railway: `10362b69` SUCCESS; train 21's `9a67a3d6` REMOVING. Evidence (text, masked, credential-scanned, nothing found): `docs/evidence/box-logs/deploy-train22c-1abe5e13/`. **Rollback target (ratcheted forward):** `git 1abe5e13 · railway 10362b69`; the one before it, `git ccbb8e8e` (train 21), is REMOVING, so a rollback to it is a fresh `railway up` of `ccbb8e8e` from the primary checkout on a clean tree, never a dashboard redeploy. Roll back only on Fable's word. Merged to main with `--no-ff` (42 files in `apps/desktop/src` plus the Arbor brand images and the Arbor evidence files).
**Relayed, news not authority:** FIX's sign-in pop-out `fix-popout` @ `066c46b9` (11 files, +297 −46: `Arrival.tsx` the sign-in and sign-up stages become one panel `.wz-popout` over the splash picture; the 18+ tick on the create-account face (unticked, the submit shows `Wrizo accounts are for writers 18 and older, for now.` and calls no endpoint, state in the component only); the lexicon (17 keys), `09-board-card.css` +54, `signin-popout.mjs`, `wa-red-popout.mjs 90`; the source-shape checks `arrival-signin` C1 C2 C3 C5c G2 G3 G6 and `a11y-signin` A2 ×2 PARKED per the law; evidence: `signin-popout` six configs 5/5 (run 44379697572), the #107 mutant red 44379718050, `wa-red-popout` three PASS 44380738885, 44380757077, 44380774421, red over main 44380797984; frames at `F:\wrizo-work\FIX-reports\signin-popout-frames\`, 24 PNGs; built from Fable's relay and the concept image because the spec file never reached FIX; the #87 driver `fix-87-signin-frames` @ `7e4e7a37` needs merging into `ci/actions-harness`; FIX flags that Arbor's ship edits `Arrival.tsx` too, so the pop-out's merge needs a look from whoever lands second): NOT cleared; no train built. FIX's #85 (`fix-85-wordcount` @ `e23e0f9f`: `firstPlainLine` reads lines one at a time, `wordCount` remembers the last text; red on main P2 3,275 ms and P4 749 ms, green 3 ms and 0 ms; letter paint at 50,000 words 70-120 ms before, 31-35 ms after; JS per key 53-84 ms before, 11.2 ms after) is in the #66 + #85 train. INK's fog turn waits for the Wrizors' pass 3. ARBOR's slip: a stray `import()` in a local one-liner at 18:46:29Z tried to start a harness run of `flux-zoom1` and the launch guard refused it (`no-token-exported` in `~/.wrizo/box-launches.log`); no browser started.
**Disclosures:** the Railway status page was read by a `web-fetch` agent each time (its report is truncated before the end of the page; it reads "Fully Operational", no incident or maintenance listed); I cancelled my own superseded runs on the first cut; nothing ran on the box.
**Open:** the #66 + #85 train (cleared; built next); the sign-in pop-out (Fable's clearance, a conflict look against the Arbor `Arrival.tsx`, the `fix-87-signin-frames` merge into `ci/actions-harness`); the fog (INK's sha after the Wrizors' pass 3, then its `fog-a-speed` box turn); ARBOR's four-arm #104 box turn; bug #106 (`flux3-s2` D2-HOLO, INK); `item141`'s resolver pin (Fable); the Actions `startup_failure` cause. Box: nothing queued yet (Nick's quiet window decides); the grant is absent. The clearance rule and the `reds-NN` rule stand.

## (296) PRODUCTION IS NOW TRAIN 23: `git ba779438 (main 6d4edb51 + #66 + #85) · railway d897b126-0b0e-4865-a3a1-8a5d519fe61e`, bundle `index-B2nyWMlm`, smoke PASS 6/6, served JS and CSS identical to the tested build; #66 (Shift+Right at the very end of the page no longer selects the invisible end marker, so Left works) and #85 (the page's title and word count no longer read the whole page on every key: letter paint at 50,000 words 70-120 ms before, 31-35 ms after, on Actions) are live; the Arbor ship (train 22c) was live before it — 2026-11-18 20:40Z / Nov 18, 1:40 pm local (chat 1)
**Fable (Nov 18, 11:55 am and 12:50 pm):** THE #66 + #85 TRAIN cleared by content, after Arbor is live: main + `fix-66-wa-red-1r` @ `a1215902` + `fix-85-wordcount` @ `e23e0f9f` (product exactly the one-read hunk and `entryText.ts` + `wordCount.ts`; one run; full pair with `wa-red-66`, `perkey-whole-page`, `polish10-wordcount` passing; browserless; local gates); "Train 23 (`ba779438`) deploys on the cleared conditions"; the sign-in pop-out gets its own clearance once FIX sends the merged tip. Arbor's live line was confirmed by Fable on `/healthz` (`index-Bfn06S-L`).
**TRAIN 23:** `train-23` @ `ba7794381cd67a99e21f4b4e81869d58fd66fcfc` = main `6d4edb51` + `fix-66-wa-red-1r` `a1215902` + `fix-85-wordcount` `e23e0f9f` (both `--no-ff`, NO conflicts; the wrappers sit on their fixes, so each brought its product hunk, its checks and its shard weight). **Product diff against live train 22c: exactly `apps/desktop/src/store/hiddenMarksEditing.ts` (+13 −3: `selectionChange` hands its single `selectionEnds` read to `snapCaretHere`; a selection whose plain-text ends are equal but whose range is not collapsed (it holds only the guard character) is collapsed where it stands), `apps/desktop/src/store/entryText.ts` (+10 −1: `firstPlainLine` reads lines one at a time and returns the first with anything to read, the same answer as `plainLines(text)[0]`) and `apps/desktop/src/store/wordCount.ts` (+9 −1: remembers the last text counted and its answer, still the one counter), nothing else.** Browserless: install 0, tsc desktop and server 0, `seed-guard` 36, `c13-standing` 11 (0 pending), `th-machina-source` 94, `typing-latency-readers-guard` 6 checks. **Pair (run 44383051586, ref = the tip, 8 shards, both legs): exactly `flux-v2-part2` and `polish10-14-frames` non-OK, 312/314 on EACH leg**; `wa-red-66` PASS (9 runs, 635 s), `perkey-whole-page` PASS (5 checks), `polish10-wordcount` PASS 7/7, `item211` PASS (104 renders), `item211b` PASS, `wa-red-72` PASS (3 runs). **`browserless.yml` (44383056577): SUCCESS on the tip.** FIX's evidence on these: #66 red on main (R05 and S66b, page and card, three themes: runs 44341743988, 44341759221; wrapper red 44347403751), the one-read fix green, `wa-red-66` three in a row PASS (9 runs) 44355241940, 44355255958, 44355270757; reads per keystroke on Actions (main = A, the first fix = F, the tweak = T): `Range.toString` per letter A 12, F 14, T 12; the tweak adds no reads (identical to main). #85: the profile at 50,000 words showed two functions called from the page's render over the whole page on every key (the TITLE ~16-25 ms and the WORD COUNT ~14-24 ms); the check `perkey-whole-page.mjs` red on main (P2 3,275 ms, P4 749 ms; run 44368575628), green on the fix (P2 3 ms, P4 0 ms; 44368562047); letter paint median Draft main | fix at 50,000 words: Arbor 70.0 | 34.2, Flux 120.2 | 34.5, Machina 72.9 | 31.1 (Free Write keeps its own whole-page decorate on every key, not touched here); JS per key at 50,000 words 53-84 ms before, 11.2 ms after.
**The deploy (Nov 18 20:26:11Z to 20:27:05Z = 1:26 pm -07:00, 54 s):** no box turn running (grant absent), primary checkout detached at `ba779438`, changes 0, `railway status` = writer-studio / production / writer-studio-app, Railway status page read (fully operational), live checked first (`index-Bfn06S-L` = train 22c). One `railway up --service writer-studio-app --ci`, output to a file (not echoed), exit 0, "Deploy complete". Primary checkout put back on `main`, clean. **Verified LIVE:** `/healthz` 200 `{"ok":true,"build":"index-B2nyWMlm"}`; `/auth/me` 401; served JS `index-B2nyWMlm.js` 1074791 bytes md5 `0f9f80c2e3ba` and CSS `index-CPtwwN__.css` 267816 bytes md5 `6c1c87c5311d` (unchanged from train 22c), BOTH IDENTICAL to a `build:web` of the tested tree; `smoke-login.mjs` **PASS 6/6**. Railway: `d897b126` SUCCESS; train 22c's `10362b69` REMOVING. Evidence (text, masked, credential-scanned, nothing found): `docs/evidence/box-logs/deploy-train23-ba779438/`. **Rollback target (ratcheted forward):** `git ba779438 · railway d897b126`; the one before it, `git 1abe5e13` (train 22c, the Arbor ship), is REMOVING, so a rollback to it is a fresh `railway up` of `1abe5e13` from the primary checkout on a clean tree, never a dashboard redeploy. Roll back only on Fable's word. Merged to main with `--no-ff`.
**Disclosures:** the Railway status read came from a `web-fetch` agent (its report is truncated before the end of the page; "Fully Operational", no incident or maintenance listed); no box turn ran; nothing else changed.
**Open:** FIX's sign-in pop-out (`fix-popout` @ `066c46b9`; Fable's own clearance once FIX sends the merged tip against the Arbor `Arrival.tsx`; the `fix-87-signin-frames` @ `7e4e7a37` merge into `ci/actions-harness`); the fog (INK's sha after the Wrizors' pass 3, then its `fog-a-speed` box turn); ARBOR's four-arm #104 box turn; bug #106 (`flux3-s2` D2-HOLO, INK); `item141`'s resolver pin (Fable); the Actions `startup_failure` cause. Box: nothing queued (Nick's quiet window decides); the grant is absent. The clearance rule and the `reds-NN` rule stand.

## (297) PRODUCTION IS NOW TRAIN 24: `git ee3b7111 (main a82b0c6b + arbor/canvas b0449000) · railway 0081f819-1df5-48e0-a68e-7f65cc536556`, bundle `index-CkTw2FEj`, smoke PASS 6/6, served JS and CSS identical to the tested build; the canvas words (Arbor and Machina lexicon overrides) are live; `fix-87-signin-frames` is merged into `ci/actions-harness` — 2026-11-18 21:55Z / Nov 18, 2:55 pm local (chat 1)
**Fable (Nov 18, 1:45 pm):** THE CANVAS TRAIN cleared by content: main + `arbor/canvas` @ `b0449000` (product exactly the lexicon files: `overrides/arbor.ts`, `overrides/machinaAndArbor.ts`, the `deskLexicon.ts` import line, `themeLexicon.ts`); one run; full pair green (only the two known files non-OK; `arbor-canvas` passing); browserless; local gates. "Please merge FIX's `fix-87-signin-frames` @ `ebd33f91` into `ci/actions-harness` (harness only). The pop-out isn't cleared yet; it's back with FIX for 5 spec fixes." Train 23 confirmed live on `/healthz` (`index-B2nyWMlm`).
**`ci/actions-harness` (my branch; Fable's word):** `fix-87-signin-frames` @ `ebd33f91` merged `--no-ff` onto `ecae3166` (a merge of exactly one file, `apps/desktop/scripts/ci-frames.mjs` +53 −2: the frames driver presses the sign-in door by its class, settles on the pop-out and does not count the tick box as typed text; `node --check` passes); `ci/actions-harness` is now `1df31042`. No workflow file changed.
**TRAIN 24:** `train-24` @ `ee3b7111bd1cd29ae87bcc44dfc7dfc2e7db7386` = main `a82b0c6b` + `arbor/canvas` `b0449000` (`--no-ff`, NO conflicts). **Product diff against live train 23: exactly `apps/desktop/src/store/lexicon/overrides/arbor.ts` (new, +50), `overrides/machinaAndArbor.ts` (new, +8), `store/deskLexicon.ts` (the import line), `store/themeLexicon.ts` (+4) (4 files, +63 −1); scripts: `harness/arbor-canvas.mjs` (+90).** Browserless: install 0, tsc desktop and server 0, `seed-guard` 36, `c13-standing` 11 (0 pending), `th-machina-source` 94, `typing-latency-readers-guard` 6 checks. **Pair (run 44396276632, ref = the tip, 8 shards, both legs): exactly `flux-v2-part2` and `polish10-14-frames` non-OK, 313/315 on EACH leg**; `arbor-canvas` PASS (8 checks). **`browserless.yml` (44396282167): SUCCESS on the tip.** **The deploy (Nov 18 21:40:33Z to 21:41:31Z = 2:40 pm -07:00, 58 s):** no box turn running (grant absent), primary checkout detached at `ee3b7111`, changes 0, `railway status` = writer-studio / production / writer-studio-app, Railway status page read (fully operational), live checked first (`index-B2nyWMlm` = train 23). One `railway up --service writer-studio-app --ci`, output to a file (not echoed), exit 0, "Deploy complete". Primary checkout put back on `main`, clean. **Verified LIVE:** `/healthz` 200 `{"ok":true,"build":"index-CkTw2FEj"}`; `/auth/me` 401; served JS `index-CkTw2FEj.js` 1076081 bytes md5 `8335469cbe7d` and CSS `index-CPtwwN__.css` 267816 bytes md5 `6c1c87c5311d` (unchanged from trains 22c and 23), BOTH IDENTICAL to a `build:web` of the tested tree; `smoke-login.mjs` **PASS 6/6**. Railway: `0081f819` SUCCESS; train 23's `d897b126` REMOVING. Evidence (text, masked, credential-scanned, nothing found): `docs/evidence/box-logs/deploy-train24-ee3b7111/`. **Rollback target (ratcheted forward):** `git ee3b7111 · railway 0081f819`; the one before it, `git ba779438` (train 23), is REMOVING, so a rollback to it is a fresh `railway up` of `ba779438` from the primary checkout on a clean tree, never a dashboard redeploy. Roll back only on Fable's word. Merged to main with `--no-ff`.
**Disclosures:** the Railway status read came from a `web-fetch` agent (truncated before the end of the page; "Fully Operational", no incident or maintenance listed); no box turn ran.
**Open:** FIX's sign-in pop-out (`fix-popout` @ `066c46b9`, back with FIX for 5 spec fixes; then Fable's clearance and a conflict look against the Arbor `Arrival.tsx`); the fog (INK's sha after the Wrizors' pass 3, then its `fog-a-speed` box turn); ARBOR's four-arm #104 box turn; bug #106 (`flux3-s2` D2-HOLO, INK); `item141`'s resolver pin (Fable); the Actions `startup_failure` cause. Box: nothing queued; the grant is absent. The clearance rule and the `reds-NN` rule stand.

## (298) PRODUCTION IS NOW TRAIN 26b: `git 593ed3c5 (main 89603652 + reorg-rail-saved 1ba2831e) · railway e968d492-88c4-4aa3-af28-6a231c7a1bad`, bundle `index-C_lD8ill`, smoke PASS 6/6, served JS and CSS identical to the tested build; the reorg rail's saved state is live WITH A SERVER MIGRATION (`users.rail jsonb`, `box_pictures`; proved by a read-only probe: the Railway CLI lost its project link after the deploy); train 25b (#108 + #109) was live before it; two harness-only merges to main (`bug106`, `tame-ceil-fixed`) and two to `ci/actions-harness` (`fix-87-signin-frames`) — 2026-11-19 02:15Z / Nov 18, 7:15 pm local (chat 1)
**Fable (Nov 18, 4:35 pm to 6:05 pm):** TRAIN 25b (`7e21c8d0`) CLEARED by content (main `e606f3aa` + `arbor/bug108-count-row` @ `070c442e` + `arbor/bug109-tone-pause` @ `bccbb13a`; product exactly train 25's, `arbor-v2.css` +11 and `themePrefs.ts` +15 −4; one run; full pair green with `arbor-bug108`, `arbor-bug109`, `bug83-count-row`, `arbor-page-tone` passing; browserless; local gates); train 25 (`7674d4fb`) spent. TRAIN 26, THE RAIL, cleared by content after 25b is live, deploy in daylight with Nick awake, never during a box turn: main + `reorg-rail-saved` @ `566ecb10` (product exactly the 11 product files of `7c392372`; one run; full pair green with `reorg-rail-saved` 35/35, `reorg-rails` 46/46, `reorg-rails-speed` 5/5; browserless; local gates; `rail-sql.mjs` PASS on the tip, built server first, `EMBEDDED_PG_FROM` as POLISH did, TMP and TEMP on `F:\wrizo-work\chat1-tmp`; after deploy smoke 6/6, `/healthz` and the migration in the start log; roll-back = 25b by a fresh deploy, the new column and table stay null and empty). 26b (`593ed3c5`) cleared (6:05 pm) after POLISH's five harness fixes (`1ba2831e`). Nick was awake and playing (5:28 pm), no box turn. Harness: merge to `ci/actions-harness` `fix-87-signin-frames` @ `55079fe3` and `25fe371b`; merge to main, harness-only, one commit each, after train 26 is live, `ink/bug106-say-what-drew` @ `d543ad04` (`flux3-s2.mjs`) and `ink/tame-ceil-fixed` @ `94d2a0fd`.
**TRAIN 25 (spent) and 25b (deployed):** `train-25` @ `7674d4fb` (main `e606f3aa` + bug108 `2e53f3f8` + bug109 `bccbb13a`; no conflicts; local gates green; `browserless.yml` 44406425561 green) read 314/317 on both legs: **`arbor-page-tone` FAIL 2/10 (T3 "night x saved light: the page drawn light" drawn dark, bg `rgb(7,3,0)`; M1 mutant red in dayxdark and nightxlight only)**: the clearance was SPENT. Attribution (alone on Actions, matched by I_REF): main `e606f3aa` PASS 10 (44415510621), bug109 alone `bccbb13a` PASS 10 (44415533511), bug108 alone `2e53f3f8` FAIL 2/10 (44415558664), the tip FAIL 2/10 (44415485306). ARBOR: the cause is the CHECK'S DRIVER, not the product: `arbor-page-tone` opened Free Write, the zoomed Typewriter page, which is page-less by night by design (r22), so its drawn-page clip landed on the count row's cream plate, the strip #108 removes; the driver now switches to Draft first, every assertion unchanged (`arbor/bug108-count-row` @ `070c442e`; ARBOR's run 44416857929: page-tone 10/10, bug108 6/6, bug83 8/8). `train-25b` @ `7e21c8d0003246ba685dd36f69be5afb1a5fb0de` = main `e606f3aa` + bug108 `070c442e` + bug109 `bccbb13a` (NO conflicts; product src identical to train 25's: `git diff 7674d4fb HEAD -- apps/desktop/src` empty; against live train 24: `arbor-v2.css` +11, `themePrefs.ts` +15 −4). Browserless: install 0, tsc ×2 0, `seed-guard` 36, `c13-standing` 11 (0 pending), `th-machina-source` 94, readers guard 6. **Pair (run 44417498197, ref = the tip): 315/317 on EACH leg, only `flux-v2-part2` and `polish10-14-frames` non-OK**; `arbor-bug108` PASS 6, `arbor-bug109` PASS 5, `bug83-count-row` PASS 8, `arbor-page-tone` PASS; **`browserless.yml` 44417502232 SUCCESS on the tip.** **Deploy (Nov 19 00:02:08Z to 00:03:25Z = Nov 18, 5:02 pm -07:00, 77 s):** grant absent, primary checkout detached at `7e21c8d0`, changes 0, Railway status page read (fully operational), live checked first (`index-CkTw2FEj`), exit 0, "Deploy complete"; **verified LIVE:** `/healthz` 200 `index-dzu2RK_k`, `/auth/me` 401, JS `index-dzu2RK_k.js` 1076293 bytes md5 `d819d1d20397` and CSS `index-CPtwwN__.css` 267816 bytes md5 `6c1c87c5311d`, both identical to a `build:web` of the tested tree, smoke **PASS 6/6**; railway `d29a2af0-e156-4f87-8a73-4e0c3125ba69` SUCCESS. Evidence: `docs/evidence/box-logs/deploy-train25b-7e21c8d0/`; merged `--no-ff` (main `89603652`).
**TRAIN 26 (spent) and 26b (deployed):** `train-26` @ `27ef8fb57ffc04c2e205682c6887bb575127c620` = main `89603652` + `reorg-rail-saved` `566ecb10` (no conflicts; local gates green; `rail-sql.mjs` PASS 10 with the server built, `EMBEDDED_PG_FROM=C:/Users/nickh/wrizo-read/package.json`, TMP and TEMP on `F:\wrizo-work\chat1-tmp`; `browserless.yml` 44426381965 green) read 310/317 on both legs: five NEW files red: **`box-tombstones` FAIL 1/32 (T11: raw `.boxes` reads in `reorg/railMemory.ts` (1) and `reorg/railSaved.ts` (18) not accounted for); `guided-add-scenes` X1, `guided-w5` X1 FAIL and `guided-w1`, `item224a-sync-integrity` NOVERDICT, all "Cannot find module './railRoutes'"** (their loaders compile the server's `sync.ts`, which now imports `./railRoutes` for `purgeRailDrawer`): the clearance was SPENT. POLISH fixed the HARNESS side only, product unchanged since `7c392372`: the four loaders copy the real `rail.ts` and `railRoutes.ts` into their scratch folder beside `wordCount.ts` (no assertion changed); the 19 reads are the rail record's own `boxes` map (Projects' letters, colour, picture keyed by Project id), not a board's cards, so `railMemory.ts` and `railSaved.ts` entered the T11 baseline with that reason (the guard and its mutants unchanged, nothing parked). `train-26b` @ `593ed3c590645c8d32075cddd348fe5b3c9d69ce` = main `89603652` + `reorg-rail-saved` `1ba2831e` (NO conflicts; product src and server src identical to train 26: only five harness files, +8). **Product diff against live train 25b: exactly `BoxSettings.tsx`, `railMemory.ts`, `railSaved.ts` (new), `railSavedKey.ts` (new), `store/persistence/syncApply.ts` (client) and `index.ts`, `migrate.ts`, `rail.ts` (new), `railRoutes.ts` (new), `sync.ts` (server), plus `apps/server/scripts/harness/rail-sql.mjs`** (944 insertions, 33 deletions). **The migration is additive:** `alter table users add column if not exists rail jsonb` (no default, no CHECK, no backfill: null on every existing writer) and `create table if not exists box_pictures (user_id uuid references users(id), drawer_id text, sha text, mime text, bytes bytea, picked_at timestamptz, primary key (user_id, drawer_id))`; the server also compares-and-swaps `users.rail` (409 on a stale base) and purges a Project's pin, box and picture when the Project is deleted (`sync.ts` → `purgeRailDrawer`). Local gates on the tip: install 0, tsc desktop and server 0, `seed-guard` 36, `c13-standing` 11 (0 pending), `th-machina-source` 94, readers guard 6, **`rail-sql.mjs` PASS (10 checks: S1 to S4 and six landed mutants, each turning its case red)**, **`reorg-rail-saved.mjs` PASS (35 checks, 0 failing; it is a writing-audit file, browserless, not a suite file, so I ran it locally on the tip)**. **Pair (run 44432711561, ref = the tip): 315/317 on EACH leg, only `flux-v2-part2` and `polish10-14-frames` non-OK**; `box-tombstones` PASS 32, `guided-add-scenes` PASS 72, `guided-add-scenes-part2` PASS 74, `guided-w1-part2` PASS 87 (`guided-w1` its PARKED pointer line), `guided-w5` PASS 74, `guided-w5-part2` PASS 108, `item224a-sync-integrity` PASS 15, `reorg-rails` PASS 46, `reorg-rails-speed` PASS 5; **`browserless.yml` 44432715280 SUCCESS on the tip.** **Deploy (Nov 19 01:39:54Z to 01:41:41Z = Nov 18, 6:39 pm -07:00, 107 s):** Nick awake (Fable: 5:28 pm, playing; no box turn), grant absent, primary checkout detached at `593ed3c5`, changes 0, Railway status page read (fully operational), live checked first (`index-dzu2RK_k` = train 25b), exit 0, "Deploy complete". **Verified LIVE:** `/healthz` 200 `{"ok":true,"build":"index-C_lD8ill"}`, `/auth/me` 401, JS `index-C_lD8ill.js` 1084531 bytes md5 `43bc1bd27a1d` and CSS `index-CPtwwN__.css` 267816 bytes md5 `6c1c87c5311d` (unchanged), both identical to a `build:web` of the tested tree, smoke **PASS 6/6**; railway `e968d492-88c4-4aa3-af28-6a231c7a1bad` SUCCESS, train 25b's `d29a2af0` REMOVING. **THE MIGRATION IN THE START LOG, and what I could and could not read:** the first `railway logs` read after the deploy returned the line `Writer Studio server listening on :8080` and no error line; the next `railway logs`, `railway status` and `railway deployment list` calls (a minute later) all failed with "No linked project found. Run railway link", i.e. the Railway CLI lost its project link in the primary checkout's session right after the deploy. I did NOT re-link (an unrelated project is one `railway link` away: the Oct 22 lesson); this is for Fable and Nick (CLI local state, not production). So the start log could not be read to its migration line; **instead a read-only probe with the smoke account** (`F:\wrizo-work\chat1-rail-probe.mjs`, status codes only): `GET /api/rail` with no cookie **401** (the route exists behind `requireAuth`); login 200; `GET /api/rail` signed in **200 with body keys `rail`** (the `users.rail` column was read: the migration ran); `GET /api/box-picture/<none>` signed in **404** (`box_pictures` was queried, no row); logout 204. Evidence (text, masked, credential-scanned, nothing found): `docs/evidence/box-logs/deploy-train26b-593ed3c5/`. **Rollback target (ratcheted forward):** `git 593ed3c5 · railway e968d492`; the one before it is `git 7e21c8d0` (train 25b, REMOVING): a rollback to it is a fresh `railway up` of `7e21c8d0` from the primary checkout on a clean tree, never a dashboard redeploy, and **needs the Railway CLI link restored first** (the new column and table stay, null and empty). Roll back only on Fable's word. Merged to main with `--no-ff` (main `efca0a84`).
**Harness merges (Fable's words, Nov 18):** to `ci/actions-harness` (my branch; it holds only the workflows and the CI scripts `ci-plan`, `ci-merge`, `ci-frames`, because `harness.yml` checks out the tested sha for every harness file): `fix-87-signin-frames` @ `ebd33f91` earlier (entry 297), then @ `55079fe3` (`apps/desktop/scripts/ci-frames.mjs` +19: the pop-out frame states `signin-focus`, `signup-error` (the 18+ line), `signup-ticked`; `ci/actions-harness` `911209c4`) and @ `25fe371b` (`ci-frames.mjs` +15: `signup-short` and `signup-error-short`, 1366 × 560; `ci/actions-harness` `d2dff130`); each `node --check` clean, no workflow file changed. **To MAIN, harness-only, one commit each** (Fable's "merge it to main", 5:35 and 5:55 pm; my earlier question, since a copy of `flux3-s2.mjs` on `ci/actions-harness` could never run, was answered that way): `ink/bug106-say-what-drew` @ `d543ad04` → merge `a23f314b`, touches only `apps/desktop/scripts/harness/flux3-s2.mjs` (+79 −24: the bug #106 follow-up: before the first key the layer must be QUIET, 800 ms without a layer draw or an interaction; INK's verify run 44415578529: `flux3-s2` PASS 38 default and 39 parked, `MUT-KEEPBUSY` red as required) and `ink/tame-ceil-fixed` @ `94d2a0fd` → merge `0c33a614`, touches only `apps/desktop/scripts/harness/flux3-s4b-l1.mjs` (+11 −1: TAME-CEIL and MUT-CEIL, the bar at the fixed ceiling, then a comment-only commit: the old link reads 2.14:1; INK's run 44429808132 green on both legs). Both `node --check` clean; no product file.
**Disclosures:** Railway status reads came from a `web-fetch` agent each time (truncated before the end of the page; "Fully Operational", no incident listed); the production probe above was a read-only use of the smoke account (announced here, as chat 1 owns production probes); two of my attribution runs of `box-tombstones` and the four sync loaders on the tip and on main (dispatched while POLISH fixed them) were not needed and were not read.
**Open:** the Railway CLI link in the primary checkout (needs a deliberate re-link by someone who can confirm the project: not mine to guess); the fog train (cleared by content after its box turn and train 26 live: main + `ink/fog-a` @ `b11eea1c`; product exactly `BoardEditor.tsx` +4 −2 and `09-board-card.css`); the box: ARBOR's full four-arm #104 turn, then INK's `fog-a-speed` (pass 3 has PASSED), on Nick's "box is quiet" with a fresh idle read; FIX's sign-in pop-out (three small fixes with FIX; not cleared); POLISH's remaining rail steps; bug #104 (the Arbor slow keys); `item141`'s resolver pin (Fable); the Actions `startup_failure` cause. Box: nothing queued; the grant is absent; Nick awake and the PC busy. The clearance rule and the `reds-NN` rule stand.

## (299) PRODUCTION IS NOW THE FOG TRAIN: `git 0c028eed (main 1629c9dd + ink/fog-a b11eea1c + INK's arbor-v2.css fix) · railway b4597bee-8243-47ab-94f1-e58d8d7fc2d8`, bundle `index-CZS0nPWO`, smoke PASS 6/6, served JS and CSS identical to the tested build; the board behind an open card takes the board's paper colour at 80% (no live blur) on every theme; ARBOR's four-arm #104 box turn and INK's fog-a-speed turn ran and are recorded; correction to (298): the Railway CLI link was never lost, Git Bash reads it under another path form — 2026-11-19 17:59Z / Nov 19, 10:59 am local (chat 1)
**Fable (Nov 19, 12:45 am and 11:00 am):** Nick's quiet word (12:39 am: "the PC is now quiet"); START THE BOX: ARBOR's FULL four-arm #104 turn (`6f6babed` / driver `630976ae`), then a fresh idle read and INK's `fog-a-speed` on `b11eea1c`; if it passes its bar and mutant, build and deploy the fog train; merge nothing to main during the box turns. Then, at 11:00 am: **FOG TRAIN CLEARED on `0c028eed`** (`train-fog2` = main `1629c9dd` + `ink/fog-a` @ `b11eea1c` + INK's 2-line `arbor-v2.css` fix; product exactly `BoardEditor.tsx`, `09-board-card.css`, `arbor-v2.css` (+19 −6); deploy on pair run 44497769386 (317/319, the two known files) + browserless 44497774186 + the local gates; NO speed re-turn: the fix only changes which paper colour the veil's wrapper takes on Arbor's dark page; after: smoke, `/healthz`, the live line; roll-back 26b). The pop-out train (27) is cleared by content but waits for FIX's mapping sha (`fix-popout-m` @ `faf31654`) and the Wrizors' PASS on v15, deploys in daylight with Nick awake; POLISH's server gate (`b97111cc`) goes right after it.
**THE BOX TURNS (fresh idle read first: grant absent, no Wow/OBS/Steam, 3 consecutive 6-second reads under 6 cpu-seconds at 07:58Z, 0 harness browsers, ports closed, no build or run nodes; the first read took 15 minutes to see three quiet windows):**
- **ARBOR's #104 turn, 07:58:33Z to 08:28:53Z (30 min 20 s)** via ARBOR's `arbor-boxrun104.mjs 6f6babed 630976ae` (the Node launcher; it takes the grant through `box-take.mjs --holder-pid`, releases by token in `finally`; I read it before running it). OUT `F:\wrizo-work\arbor-turn104-0758Z` (`turn.log.txt`, `cpu.txt`, one folder per run, `bar-judge-*.txt`). All 12 runs exit 0, the served bundle `index-DM1L3nR6.js` every run, no VOID, no STOP. **GROUPS (3 runs each; control 2856 keys, crossing 492; ">40 / >50" in ms):** shipped control 2 / 0, crossing 1 / 0; warm control 2 / 0, crossing 1 / 0; gustlive control 11 / 5, crossing 0 / 0; today control 1 / 0, crossing 9 / 8. **JUDGES (`arbor-bar-unit.mjs`):** shipped PASS (12 checks; B1 0 over 40, B2 0 over 65, B3 crossing 1 vs main's 9 over 40 and 0 vs 8 over 50, B4 UNPROVEN 0); warm PASS (12); **gustlive FAIL 2/12** (B1: 3 keys over 40 ms outside the start window: 49.1 at gustlive-2/r1-fast, 40.8 at gustlive-2/r4-fast, 48 at gustlive-3/r4-fast; B2: one key 70.2 ms at gustlive-3/r3-fast); the `window0` plants all exit 1 (the mutant is caught: shipped 2 keys over 40, gustlive 8). Verdict lines handed to ARBOR at "turn done" and listed in this entry because Fable did not receive them.
- **INK's fog-a-speed on `ink/fog-a` @ `b11eea1c`, 08:31:17Z to 08:37:53Z (6 min 36 s)** via `box-latency-turn.mjs --out F:\wrizo-work\INK-fog-turn2 --run "F:/wrizo-work/INK-fog::fog-a-speed.mjs"` (a fresh idle read at 08:31:04Z first): `BLUR-B-SPEED VERIFY: PASS (9 checks)`; FB (Flux, fog as shipped) first frame 2.2/7.5, paint 4.5/10.3, late keys (>= 48 ms) 30 of 313; FO (filter off, the reference) 2.2/10.1, 4.5/12.4, 36 of 314; FL (the live blur put back, the mutant) 2.5/21.5, 5/25.1, 103 of 352; AB (Arbor, fog as shipped) 5.2/7.9, 6.2/9.1, 4 of 340; AL (Arbor, live blur) 2.3/18.6, 3.5/20.6, 57 of 352; the mutant is caught (paint p95 25.1 vs 12.4 + 12.2, late keys 103 vs 36 + 35); build `index-C-uJuYYm.js` = dist-web, `dirtySrcFiles=0`, `stale=false`. Released, grant absent. "Turn starting" went to the lanes a minute after each launch had already begun (ARBOR's at 07:58:33Z, INK's at 08:31:17Z); disclosed to Fable.
**THE FOG TRAIN:** `train-fog` @ `ba55761b` = main `1629c9dd` + `ink/fog-a` `b11eea1c` (no conflicts; local gates green; browserless 44489344782 green) read 293/296 default and 316/319 parked: **`fog-a.mjs` FAIL 2/56 on BOTH legs (run 44489340589): FA1 [plateau/dark] the fog's colour `rgb(16,12,9)` against the board's paper `rgb(243,237,225)` and FA4 [plateau/dark] the 80% share −0.80/−0.94/−1.16 (`pxOpen [18,15,13]`)**: the clearance was SPENT. Attribution by `fog-a.mjs` alone on Actions, matched by the plan job's I_REF: the branch tip `b11eea1c` PASS 56 on both legs (44496300895), the train tip `ba55761b` FAIL 2/56 on both (44496288430). INK proved the cause in source (not #103, as I had guessed): Arbor's redesign (train 22c, `arbor-v2.css`) has a dark-plateau rule that sets `--paper` back to cream on `:is(.board-canvas, .board-canvas-wrap, ...)`, and the fog veil is `.board-canvas-dim::after`, a wrapper OUTSIDE those, so it kept the room's dark paper: a dark veil over a cream board. The fix is two lines in `arbor-v2.css`: `.board-canvas-dim` added to that `:is()` list (plus a comment). `train-fog2` @ `0c028eedfdb4f82dd43c4373a667dd8e54e5ed01` = main `1629c9dd` + INK's clean merge `35b22668` of `ink/fog-a` + the one fix commit (main is an ancestor; no conflicts). **Product diff against live train 26b: exactly `BoardEditor.tsx` (+4 −2), `09-board-card.css` (+13 −3), `arbor-v2.css` (+2 −1); +19 −6.** Browserless: install 0, tsc desktop and server 0, `seed-guard` 36, `c13-standing` 11 (0 pending), `th-machina-source` 94, `typing-latency-readers-guard` 6 checks. **Pair (run 44497769386, plan job tested sha = the tip, 8 shards, both legs): 317/319 on EACH leg, only `flux-v2-part2` and `polish10-14-frames` non-OK**; `fog-a` PASS 56, `b3` PASS 71, `fx4` PASS 42, `fx7` PASS 43, `card-close-x` PASS 24, `arbor-canvas` PASS 8 (default; the parked leg identical). **`browserless.yml` (44497774186): SUCCESS on the tip.**
**The deploy (Nov 19 17:57:48Z to 17:59:04Z = 10:57 am -07:00, 76 s):** no box turn running (grant absent), primary checkout detached at `0c028eed`, changes 0, `railway status` = writer-studio / production / writer-studio-app (read from PowerShell), Railway status page read (fully operational; Builds and Deployments 100% today), live checked first (`index-C_lD8ill` = train 26b). One `railway up --service writer-studio-app --ci`, output to a file (not echoed), exit 0, "Deploy complete". Primary checkout put back on `main`, clean. **Verified LIVE:** `/healthz` 200 `{"ok":true,"build":"index-CZS0nPWO"}`; `/auth/me` 401; served JS `index-CZS0nPWO.js` 1084584 bytes md5 `f8e01ef60f76` and CSS `index-CFjm4f6A.css` 268136 bytes md5 `405d7a22af8a`, BOTH IDENTICAL to a `build:web` of the tested tree; `smoke-login.mjs` **PASS 6/6**. Railway: `b4597bee` SUCCESS; train 26b's `e968d492` REMOVING. Evidence (text, masked, credential-scanned, nothing found): `docs/evidence/box-logs/deploy-train-fog-0c028eed/`. **Rollback target (ratcheted forward):** `git 593ed3c5 · railway e968d492` (train 26b, REMOVING): a fresh `railway up` of `593ed3c5` from the primary checkout on a clean tree, never a dashboard redeploy; the 26b migration (`users.rail`, `box_pictures`) is additive and stays. Roll back only on Fable's word. Merged to main with `--no-ff`.
**CORRECTION TO (298) AND THE RAILWAY LINK:** the Railway CLI did not lose its link. The "No linked project found" I read after train 26b came from a Git Bash shell (the path form `/c/Users/...`); the CLI keys the project link by the directory path, so the same checkout reads as linked from PowerShell (`C:\Users\...`) and unlinked from Git Bash. Measured twice: from PowerShell, `railway status` = writer-studio / production / writer-studio-app and `railway deployment list` shows the deploys; from Git Bash in the same directory the CLI reports no link. **Every deploy command and every `railway` read must run from PowerShell.** Nothing was re-linked, at any point. Fable's re-link ruling (Nov 18, 8:15 pm) was answered with that confirmation (Nov 18, 10:15 pm: CONFIRMED).
**Harness merges to `ci/actions-harness` (Fable's words; my branch; harness only, `ci-frames.mjs` each time, no workflow file changed, `node --check` clean):** `fix-87-signin-frames` @ `0461c670` (+17: the pointer parked after a screen settles; `signin-short` and `signin-error-short` at 1366 × 560) → `cb058d8e`; @ `83e0bd8e` (+1: a frames row records the window's real height) → `f5c61119`; @ `e1592221` (+9: `signin-error1-short`, its stub answers with a plain object) → `3bbc8b19`.
**Disclosures:** the Railway status read came from a `web-fetch` agent (read in full, two passes); no box turn ran during the deploy; a Git Bash `railway status` printed "No linked project found" once more at the start of the deploy and was not acted on (see the correction).
**Open:** the sign-in pop-out train 27 (build on `fix-popout-m` @ `faf31654` only after the Wrizors' PASS on v15; deploy today while Nick is up, on the 12:45 am conditions including opening the front door in each theme after deploy; ARBOR's `arbor-v2.css` changed under it by the fog fix, a conflict look is part of the build), then POLISH's server gate `b97111cc`; ARBOR's #104 reading of the verdict lines above (gustlive FAIL 2/12, shipped and warm PASS); bug #105, #106 (harness fix merged); `item141`'s resolver pin (Fable); `flux-zoom`/zoom live (train 20c); the Actions `startup_failure` cause. Box: nothing queued; the grant is absent. The clearance rule and the `reds-NN` rule stand.

## (300) PRODUCTION IS NOW THE SIGN-IN POP-OUT TRAIN: `git 03f19972 (main 52398700 + fix-popout-m 3b5d1e2d) · railway 43ac4404-1a9d-486f-bf72-d7f989006fa2`, bundle `index-CkYTKve9`, smoke PASS 6/6, served JS and CSS identical to the tested build; sign-in and sign-up are a small panel over the splash picture in every theme (the front door opens it in Arbor, Flux and Machina: probed live, DOM only); fog-a's runner-clock flake fixed (`ink/fog-a-room-pin` merged to main) — 2026-11-19 21:14Z / Nov 19, 2:14 pm local (chat 1)
**Fable (Nov 19, 11:40 am to 2:20 pm):** the pop-out train GO on main + `fix-popout-m` @ `af49e124`; its first cut `2c79e352` spent its clearance (below) and was NOT deployed; re-cut after FIX's fixes (the F1 rules moved into `arbor-v2.css`, the TK6 colour, main merged in) on main + `fix-popout-m` @ `3b5d1e2d` (product exactly nine files; one run; full pair green with only the two known files non-OK and fog-a reading 62; audit; browserless; local gates; deploy after the Wrizors' PASS on v16, in daylight, Nick up, no box turn; after: smoke 6/6, `/healthz`, the front door in each theme opens the panel, DOM only; roll-back = the fog train `0c028eed`). The Wrizors posted PASS on v16 at 1:50 pm (`claude/wrizors/signin-popout-pass-v16.md`: "PASS, no REAL"); deploy order at 2:20 pm. Then POLISH's server gate (`b97111cc`), then Free Write (`84b86162`). Harness: merge `ink/fog-a-room-pin` @ `cb66576f` to main, one file (Fable read the diff, ACCEPTED).
**THE FIRST CUT (spent) AND THE FOG-A FLAKE:** `train-popout` @ `2c79e352` = main `8a74ee0c` + `af49e124` (no conflicts; the appended pop-out block in `09-board-card.css` did not touch the fog's lines; local gates green; browserless green) read 317/322 on both legs (run 44589243018, I_REF `2c79e352`): **`arbor2-1` FAIL 1/35 (F1 "flag OFF: no arbor2 rule in any stylesheet": `{"flag":null,"bar":false,"rule":true}`), `flux-v2` FAIL 1/161 (TK6 "a green-grey tier is still in a Flux block"), `fog-a` FAIL 2/56 (`MUT-outside [plateau/light]` and `MUT-outside-power`, 2 of 3 light skins)** beyond the two known: SPENT. Attribution by the three files alone on Actions, matched by I_REF: main `8a74ee0c` `arbor2-1` PASS 35 and `flux-v2` PASS (44596257349), `af49e124` alone `arbor2-1` and `flux-v2` FAIL the same way (44597133417): FIX's, both fixed in the re-cut; `fog-a` FAIL 2/56 on main (44596257349), on `0c028eed` (44597091172) and on the tip, though it had PASSED 56 on `0c028eed` that morning (INK's 44497112430 and my pair 44497769386) and on `b11eea1c` twice (44496300895, and again 44597919888 at 19:26Z). **Cause (INK, proven red-first): Arbor's ROOM follows the runner's clock (`data-arbor2-room`), and the plateau skins' stage behind the board is the room's: at night dark (veil-off pixel [51,50,49], the outside-veil mutant moves the share to 2.07/2.23/2.51, caught); by day the stage is the paper's own cream (veil-off [117,117,114]) and the outside veil paints the same pixels as the inside one (0.80/0.81/0.84), so the mutant's pixel half is blind. Product bytes never changed.** The fix, harness only, `fog-a.mjs` +7 −2: `ink/fog-a-room-pin` @ `cb66576f` pins the room with Arbor's test-only `?arbor2room=night` (never stored) and adds FA-ROOM (56 → 62 checks); red-first run 44598656953 (ROOM='day', scratch branch, never merged) FAIL 2/62 on both legs, green run 44598662981 PASS 62. **Merged to main on Fable's word: `52398700`** (one file, `--no-ff`).
**THE RE-CUT AND THE DEPLOY:** `train-popout2` @ `03f19972861e4307dcb4b37843109e60eacd3755` = main `52398700` + `fix-popout-m` `3b5d1e2d` (no conflicts). **Product diff against live train fog: exactly `Arrival.tsx` (+185 and the matching deletions), `SplashMark.tsx`, `store/api.ts`, `lexicon/canonical/settings.ts`, `overrides/flux.ts`, `terms.ts`, `09-board-card.css` (+118), `arbor-v2.css` (+4, the moved rules), `docs/cleanup/c13-10c-new.txt`; 9 files, +327 −37.** Browserless: install 0, tsc desktop and server 0, `seed-guard` 36, `c13-standing` 11 (0 pending), `th-machina-source` 94, `typing-latency-readers-guard` 6 checks. **Pair (run 44606899057, plan job tested sha = the tip, 8 shards, both legs): 320/322 on EACH leg, only `flux-v2-part2` and `polish10-14-frames` non-OK**; `wa-red-popout` PASS (6 runs), `arbor-popout` 10, `arbor-front-door` 5, `arrival-signin` 110, `a11y-signin` 16, `arbor2-1` 35, `flux-v2` PASS, `fog-a` 62. **Writing audit (run 44606986216, `signin-popout.mjs`, plateau/flux/machina × light/dark at 1366): all six PASS** (arbor 33, flux 38, machina 49 checks). **`browserless.yml` 44606921419: SUCCESS on the tip.** **The deploy (Nov 19 21:13:14Z to 21:14:12Z = 2:13 pm -07:00, 58 s):** no box turn running (grant absent), primary checkout detached at `03f19972`, changes 0, `railway status` = writer-studio / production / writer-studio-app (from PowerShell), Railway status page read (fully operational), live checked first (`index-CZS0nPWO` = the fog train). One `railway up --service writer-studio-app --ci`, output to a file, exit 0, "Deploy complete". Primary checkout put back on `main`, clean. **Verified LIVE:** `/healthz` 200 `{"ok":true,"build":"index-CkYTKve9"}`; `/auth/me` 401; served JS `index-CkYTKve9.js` 1089735 bytes md5 `548e5830a2b4` and CSS `index-DDLHmlxj.css` 279107 bytes md5 `f519e5156d37`, BOTH IDENTICAL to a `build:web` of the tested tree; `smoke-login.mjs` **PASS 6/6**. Railway: `43ac4404` SUCCESS; the fog train's `b4597bee` REMOVING. **THE FRONT DOOR IN EACH THEME (Fable's after-check; `F:\wrizo-work\chat1-frontdoor-probe.mjs`, headless Chrome on a throwaway profile under `F:\wrizo-work`, DOM only: no account typed, nothing submitted, no write):** plateau, flux and machina each: `<html data-theme>` equals the theme, the front door's Sign in door is present, pressing it opens the pop-out (stage `signin`, two fields, heading; panel 396 × 288, 396 × 305 and 416 × 220 px): **PASS 3 themes**. Evidence (text, masked, credential-scanned, nothing found): `docs/evidence/box-logs/deploy-train-popout-03f19972/`. **Rollback target (ratcheted forward):** `git 03f19972 · railway 43ac4404`; the one before it is the fog train `git 0c028eed` (railway `b4597bee`, REMOVING): a fresh `railway up` of `0c028eed` from the primary checkout on a clean tree, never a dashboard redeploy, from PowerShell. Roll back only on Fable's word. Merged to main with `--no-ff`.
**Disclosures:** the Railway status read came from a `web-fetch` agent (read in full; no incident or maintenance text; per-component labels not readable); the front-door probe is a production read from this PC (headless Chrome, announced here, chat 1 owns production probes) and ran twice (once to see it, once for the evidence file); I ran my fog guards script once by mistake while on the pop-out branch (it only overwrote that script's own local logs); no box turn ran.
**Open:** POLISH's server gate (`server-adult-gate` @ `b97111cc`: `auth.ts` +8, `adult-gate.mjs`, three scripts gain `adult: true`; full pair, browserless, local gates, adult-gate passing) next, then FIX's Free Write train (`fix-freewrite-perkey` @ `84b86162`, product exactly the `ForwardOnlyEditor.tsx` hunk; full pair with `freewrite-perkey` F1–F4, `arbor-keyflip` 24 and the 14 sweep files), each after the one before is live, Nick up; bug #105, #106; `item141`'s resolver pin (Fable); the Actions `startup_failure` cause. Box: nothing queued; the grant is absent. The clearance rule and the `reds-NN` rule stand.

## (301) PRODUCTION IS NOW THE SERVER GATE TRAIN: `git 6221b97c (main d324b2dc + POLISH's server-adult-gate b97111cc) · railway 2258b870-13c7-461d-b3e2-2d13e4e50503`, client bundle unchanged (`index-CkYTKve9`), smoke PASS 6/6; the server now refuses a sign-up that does not say the person is an adult (`/auth/register` answers 400 `adult_required` unless the body has `adult: true`), proved live — 2026-11-19 22:26Z / Nov 19, 3:26 pm local (chat 1)
**Fable (Nov 19, 12:45 am and 2:20 pm):** cut POLISH's server gate train (main + `server-adult-gate` @ `b97111cc`) on its 12:45 am conditions (full pair, browserless, local gates, adult-gate passing), deploy while Nick is up, one at a time after the pop-out train, and report; FIX's Free Write (`84b86162`) after that.
**THE TRAIN:** `train-gate` @ `6221b97c575d7a8403bd80a95ffa7d8ceb67beef` = main `d324b2dc` + `b97111cc` (no conflicts). **Product diff against the live pop-out train: exactly `apps/server/src/auth.ts` (+8: the 400 before the email and password checks).** The rest is harness: new `adult-gate.mjs`, `delete-for-good-e2e.mjs` and `item224-server-hardening.mjs` send `adult: true`, `docs/reviews/evidence/a11y/audit.mjs` (+1 −1). No client change (the live pop-out client already sends `adult: true`, so real sign-ups are unaffected), no migration. Local gates: install 0, tsc desktop and server 0, `seed-guard` 36, `c13-standing` 11, `th-machina-source` 94, `typing-latency-readers-guard` 6 checks, `adult-gate` PASS 6 (its mutant lands and is caught), `item224-server-hardening` PASS 64. **Pair (run 44617232183, plan job tested sha = the tip, 8 shards, both legs): 320/322 on EACH leg, only `flux-v2-part2` and `polish10-14-frames` non-OK.** **`browserless.yml` 44617250422: SUCCESS on the tip.**
**The deploy (Nov 19 22:24:51Z to 22:26:13Z = 3:25 pm -07:00, 82 s):** no box turn running (grant absent), primary checkout detached at `6221b97c`, changes 0, `railway status` = writer-studio / production / writer-studio-app (PowerShell), Railway status page read by a `web-fetch` agent (Fully Operational, no incident text in the part read; the page was truncated before its end), live checked first (`index-CkYTKve9` = the pop-out train). One `railway up --service writer-studio-app --ci`, output to a file, exit 0, "Deploy complete". Primary checkout put back on `main`, clean. **Verified LIVE:** `/healthz` 200 `{"ok":true,"build":"index-CkYTKve9"}`; `/auth/me` 401; served JS 1089735 bytes md5 `548e5830a2b4` and CSS 279107 bytes md5 `f519e5156d37`, identical to the tested build (client unchanged); `smoke-login.mjs` **PASS 6/6**. Railway: `2258b870` SUCCESS; the pop-out train's `43ac4404` REMOVING. **The gate itself, live:** one production probe from this PC, announced here (`F:\wrizo-work\chat1-gate-probe.mjs`, copied into the evidence): `POST /auth/register` with an EMPTY body, which the gate answers before email or password are read, so nothing can be created: **400 `{"error":"adult_required"}`: GATE LIVE PASS.** Evidence (text, masked, credential-scanned, nothing found): `docs/evidence/box-logs/deploy-train-gate-6221b97c/`. **Rollback target (ratcheted forward):** `git 03f19972 · railway 43ac4404` (pop-out train, REMOVING): a fresh `railway up` of `03f19972` from the primary checkout on a clean tree, never a dashboard redeploy, from PowerShell. Roll back only on Fable's word. Merged to main with `--no-ff`.
**Disclosures:** the Railway status read came from a `web-fetch` agent (truncated page); one live write-path probe (an empty register body, answered 400, nothing created); no box turn ran.
**Open:** FIX's Free Write train (`fix-freewrite-perkey` @ `84b86162`, product exactly the `ForwardOnlyEditor.tsx` hunk; full pair with `freewrite-perkey` F1–F4, `arbor-keyflip` 24 and the 14 sweep files) next, one subject, Nick up; bug #105, #106; `item141`'s resolver pin (Fable); the Actions `startup_failure` cause; POLISH's remaining rail steps. Box: nothing queued; the grant is absent. The clearance rule and the `reds-NN` rule stand.

## (302) PRODUCTION IS NOW THE FREE WRITE TRAIN: `git 83729970 (main 41ff5aea + FIX's fix-freewrite-perkey 84b86162) · railway 2aa073e8-7869-45fd-b7d1-ec5e641cecba`, bundle `index-BabZ_lwZ`, smoke PASS 6/6, served JS and CSS identical to the tested build; ARBOR's page-break box turn ran and is recorded — 2026-11-19 23:18Z / Nov 19, 4:18 pm local (chat 1)
**Fable (Nov 19, 3:55 pm and 4:20 pm):** FIX's Free Write train cleared by content (product exactly the `ForwardOnlyEditor.tsx` hunk; full pair with `freewrite-perkey` F1–F4, `arbor-keyflip` 24 and the 14 sweep files; browserless; local gates; deploy only before or after a box turn, never during; weekend deploys any hour, never during a turn). Nick's PC quiet until about 5:15 pm: ARBOR's page-break probe box turn GO once the train's local gates finished, after a fresh idle read.
**THE TRAIN:** `train-fw` @ `837299700e1f345811ee283c82a4ba2f3d9d41a1` = main `41ff5aea` + `84b86162` (no conflicts). **Product diff against the live gate train: exactly `ForwardOnlyEditor.tsx` (+23 −13 region).** The rest is harness (`freewrite-perkey.mjs`, `freewrite-perkey-measure.mjs` new, `arbor-keyflip.mjs`). No server change, no migration. Local gates: install 0, tsc desktop and server 0, `seed-guard` 36, `c13-standing` 11, `th-machina-source` 94, `typing-latency-readers-guard` 6 checks. **Pair (run 44628774836, plan job tested sha = the tip, 8 shards, both legs): 322/324 on EACH leg, only `flux-v2-part2` and `polish10-14-frames` non-OK**; `freewrite-perkey` PASS 6/6, `freewrite-perkey-measure` PASS, `arbor-keyflip` PASS 24. **`browserless.yml` 44628778761: SUCCESS on the tip.**
**ARBOR's PAGE-BREAK BOX TURN, 23:08:35Z to 23:10:15Z (1 min 40 s; two 48 s runs; launcher `arbor-boxrun-pagebreaks.mjs 1526f042`, read by me first):** a fresh idle read at 23:08:11Z first (3 reads under 6 cpu-seconds, no Wow/OBS/Steam), grant absent, 0 harness browsers, no build or run nodes, ports closed; "turn starting" went to ARBOR at 23:08:40Z, a few seconds after the launcher began (disclosed as the earlier turns' lines were). Both runs exit 0, `PB-PROBE: DONE`, no STOP or VOID, token matched the grant, released, grant absent after; suite CLEAN on bundle `index-CZS0nPWO.js`, ROWS-SHADOW PASS. OUT `F:\wrizo-work\arbor-turnpb-2308Z\turn.log.txt`. **Lines (key-frame ms: n, median, p90, max, over40, over50):** `open-draft-50000` zoom false, rows 686, scale 1; `open-freewrite-50000` **zoom true**, rows 0, scale 1.6, edW 462, w 1366 (both runs). Draft pb-1: base 160, 16.4, 18.1, 36.9, 0, 0; sync 120, 16.3, 17.7, 30.6, 0, 0 (work med 0.3, max 0.7); idle 120, 16.3, 17.8, 24.7, 0, 0 (work n 3, 0.2). Draft pb-2: base 16.5, 17.9, 35.5, 0, 0; sync 16.4, 17.8, 25, 0, 0 (work 0.3, 0.5); idle 16.3, 17.5, 29, 0, 0. Free Write pb-1: base 160, 49.1, 50.5, 99.9, 160, 29; sync 120, 49.1, 50.3, 50.9, 120, 16 (work 0.4, 0.7); idle 120, 49.1, 50, 51.3, 119, 11 (work n 3, 0.2). Free Write pb-2: base 160, 49.3, 50.7, 67.1, 159, 33; sync 120, 49.3, 50.6, 52.5, 120, 23 (work 0.4, 0.7); idle 120, 49.3, 50.7, 51.3, 119, 28. The page-break work costs 0.2–0.7 ms in every arm; ARBOR reads it for Fable. Verdict lines went to ARBOR at the end of the turn.
**The deploy (Nov 19 23:17:32Z to 23:18:31Z = 4:17 pm -07:00, 59 s):** the turn had ended and released (grant absent), primary checkout detached at `83729970`, changes 0, `railway status` = writer-studio / production / writer-studio-app (PowerShell), Railway status page read by a `web-fetch` agent (fully operational, no incident text; the page was truncated at its end), live checked first (`index-CkYTKve9` = the gate train). One `railway up --service writer-studio-app --ci`, output to a file, exit 0, "Deploy complete". Primary checkout back on `main`, clean. **Verified LIVE:** `/healthz` 200 `{"ok":true,"build":"index-BabZ_lwZ"}`; `/auth/me` 401; served JS `index-BabZ_lwZ.js` 1090155 bytes md5 `e20e1e846b10` and CSS `index-DDLHmlxj.css` 279107 bytes md5 `f519e5156d37`, BOTH IDENTICAL to a `build:web` of the tested tree; `smoke-login.mjs` **PASS 6/6**. Railway: `2aa073e8` SUCCESS; the gate train's `2258b870` REMOVING. Evidence (text, masked, credential-scanned, nothing found): `docs/evidence/box-logs/deploy-train-fw-83729970/`. **Rollback target (ratcheted forward):** `git 6221b97c · railway 2258b870` (gate train, REMOVING): a fresh `railway up` of `6221b97c` from the primary checkout on a clean tree, never a dashboard redeploy, from PowerShell. Roll back only on Fable's word. Merged to main with `--no-ff`.
**Disclosures:** the Railway status read came from a `web-fetch` agent (truncated page); my announced "turn starting" trailed the launch by seconds; no box turn ran during the deploy; the Actions API dropped a connection once while my waiter ran (it retried).
**Open:** the next train, batched under Fable's weekend rule (up to 3 branches, each read and cleared by Fable and green on its own, one full pair on the combined tip): main + `strip-no-help` @ `87eca99e` (cleared by content: `ModeStrip.tsx`, `13-desk-frame.css`, two rulings pages) + `fix-ink-enter` once Fable clears FIX's #111 on it; the LAST deploy is Monday 10:00 am (Nick's deadline Monday 12:00 pm MT), the reorg's finished parts switched ON in Machina at that deploy, and the roll-back point written to `what-is-live.md` right after it; bug #105, #106; `item141`'s resolver pin (Fable); the Actions `startup_failure` cause; POLISH's remaining rail steps. Box: nothing queued; the grant is absent. The clearance rule and the `reds-NN` rule stand.

## (303) PRODUCTION IS NOW TRAIN A: `git 146f9f48 (main 4252b09f + strip-no-help 87eca99e + fix-ink-enter 636901e4) · railway ef8f7395-8299-4f8a-8425-6f0a0ff64644`, bundle `index-DaKt1WrM`, smoke PASS 6/6, served JS and CSS identical to the tested build; the first batched (two-branch) train under Fable's weekend rule — 2026-11-20 02:11Z / Nov 19, 7:11 pm local (chat 1)
**Fable (Nov 19, 6:05 pm):** BATCHED TRAIN A cleared by content: main `4252b09f` + `strip-no-help` @ `87eca99e` + `fix-ink-enter` @ `636901e4` (name any conflict); product exactly `ModeStrip.tsx`, `13-desk-frame.css` and the two rulings pages, plus `InkStratum.tsx` and `18-desk-rail.css`; one run; full pair green with only `flux-v2-part2` and `polish10-14-frames` non-OK; `strip-no-help` 26, help-buttons' successor, `ink-foot` 28, `ink-enter` 7, `item126` 49; browserless; local gates; deploy any hour, never during a box turn. `what-is-live.md` lives only in the Project (Fable keeps it): report each deploy and Monday's roll-back point to him. Next (train B, dark): `reorg-front-menu` once POLISH recaptures its switch-off snapshot on train A's main.
**THE TRAIN:** `train-a` @ `146f9f4864ddd3d35151023dd1eb224ffca8226d`: no conflicts. **Product diff against the live Free Write train: exactly `ModeStrip.tsx` (48 lines changed), `13-desk-frame.css` (−2), `docs/rulings/components-ModeStrip.md` (+2), `docs/rulings/css-desk-frame.md` (+2), `InkStratum.tsx` (43 lines changed), `18-desk-rail.css` (+2).** The rest is harness (`strip-no-help`, `help-buttons`, `ink-foot` and `-measure`, `ink-enter` and `-measure`, `item126`). No server change, no migration. Local gates: install 0, tsc desktop and server 0, `seed-guard` 36, `c13-standing` 11, `th-machina-source` 94, `typing-latency-readers-guard` 6 checks. **Pair (run 44653189923, plan job tested sha = the tip, 8 shards, both legs): 327/329 on EACH leg, only `flux-v2-part2` and `polish10-14-frames` non-OK**; `strip-no-help` PASS 26, `help-buttons` PASS 22, `ink-foot` PASS 28, `ink-enter` PASS 7, `item126` PASS 49. **`browserless.yml` 44653192888: SUCCESS on the tip.**
**The deploy (Nov 20 02:10:15Z to 02:11:20Z = 7:10 pm -07:00 Nov 19, 65 s):** no box turn running (grant absent), primary checkout detached at `146f9f48`, changes 0, `railway status` = writer-studio / production / writer-studio-app (PowerShell), Railway status page read by a `web-fetch` agent (fully operational, no incident or maintenance text; the page was truncated at its end), live checked first (`index-BabZ_lwZ` = the Free Write train). One `railway up --service writer-studio-app --ci`, output to a file, exit 0, "Deploy complete". Primary checkout back on `main`, clean. **Verified LIVE:** `/healthz` 200 `{"ok":true,"build":"index-DaKt1WrM"}`; `/auth/me` 401; served JS `index-DaKt1WrM.js` 1090665 bytes md5 `6b5e90b79b4f` and CSS `index-BG1OKmnD.css` 279146 bytes md5 `711150d2a72d`, BOTH IDENTICAL to a `build:web` of the tested tree; `smoke-login.mjs` **PASS 6/6**. Railway: `ef8f7395` SUCCESS; the Free Write train's `2aa073e8` REMOVING. Evidence (text, masked, credential-scanned, nothing found): `docs/evidence/box-logs/deploy-train-a-146f9f48/`. **Rollback target (ratcheted forward):** `git 83729970 · railway 2aa073e8` (Free Write train, REMOVING): a fresh `railway up` of `83729970` from the primary checkout on a clean tree, never a dashboard redeploy, from PowerShell. Roll back only on Fable's word. Merged to main with `--no-ff`.
**Disclosures:** my first attempt at cutting train A chained `git rev-parse` into the checkout with `&&` and then merged with `;`, so one merge (`fix-ink-enter`) landed on my local `train-fw` branch in the train worktree: local only, never pushed, reset to `origin/train-fw` (`83729970`) before I re-cut train A from fresh main; the live Free Write train and every pushed ref were untouched. The Railway status read came from a `web-fetch` agent (truncated page). No box turn ran during the deploy. **ARBOR's disclosure (its message, checked against `~/.wrizo/box-launches.log`):** nine box launch attempts between 01:43Z and 01:46Z on Nov 20 from `arbor-pb-build` (`flux3-s3`, `flux-v2`, and six `wa-red-popout` runs), all refused because no token was set (no token fingerprint in any row); the grant was never taken and is absent; ARBOR will run only browserless files and ask me before any browser run.
**Open:** train B (dark): FIX/POLISH's `reorg-front-menu` once POLISH recaptures its switch-off snapshot on train A's main, possibly riding with INK's Typewriter and ARBOR's page breaks when Fable clears them (up to three branches, each read and cleared by him and green on its own, one full pair on the combined tip); the LAST deploy is Monday 10:00 am (Nick's deadline Monday 12:00 pm MT) with the reorg's finished parts switched ON in Machina, and the roll-back point reported to Fable for `what-is-live.md`; bug #105, #106; `item141`'s resolver pin (Fable); the Actions `startup_failure` cause; POLISH's remaining rail steps. Box: nothing queued; the grant is absent. The clearance rule and the `reds-NN` rule stand.

## (304) PRODUCTION IS NOW TRAIN B: `git b84cd77e (main cbbffef3 + reorg-train-b 72090d01 + fix-backmenu 4e40b4e0 + fix-flux-zoom1-anchors ca0759ac) · railway 9df604a3-5628-4cd4-9823-5c0e6a9d8eda`, bundle `index-B_quI-kK`, smoke PASS 6/6, `GET /api/prefs` = 200, served JS and CSS identical to the tested build; the reorg's top rail, part moves and back menu ship OFF behind the switch; the migration added `users.prefs` — 2026-11-20 14:51Z / Nov 20, 7:51 am local (chat 1)
**Fable (Nov 19, 7:55 pm to Nov 20, 7:55 am):** train B cleared by content, re-cut twice on red gates, then `train-b3` @ `626d8a7b` cleared (11:20 pm) and, on Nov 20 at 7:55 am, `fix-flux-zoom1-anchors` @ `ca0759ac` read (flux-zoom1.mjs only, identifier slots `\w+` to `[\w$]+`, no assertion touched) and cleared: "DEPLOY train-b4 @ b84cd77e NOW (no box turn running). After it: GET /api/prefs = 200 (status only); report sha, railway id, bundle. Then train C on its clearance." Next after C: train E (main + `machina/look` @ `b53d45c5` + `arbor/room-pref` @ `6d81be20`), cleared by content after the Wrizors' frames pass and Nick's look.
**THE TRAIN:** `train-b4` @ `b84cd77e4ad7833d9c20d04ef012c9e17a09bc6b`: `train-b3` (main + `reorg-train-b` + `fix-backmenu`; the `fix-backmenu` merge keeps both sides at three additive spots: `index.css`, `terms.ts`, `c13-10c-new.txt`) plus `fix-flux-zoom1-anchors` (clean). **Product diff against the live train A: the reorg top rail (`TopRail`, `PartMoves`, `PartsList`, `frontTabs`, `partsSeam`, `useReorg`, `23-reorg-top.css`), the back menu (`backMenu/*`, `split/*`, `prefsSaved`, `23-reorg-back.css`, `ConnectionsDrawerPanel`, `Tutor`), edits to `BoardEditor`, `ScriptEditor`, `Sliver`, `PagePanel`, `PageEditor`, `index.css`, the lexicon `chrome.ts` and `terms.ts`, `pageDefaults.ts`, `types/page.ts`; SERVER: `prefs.ts`, `prefsRoutes.ts`, `index.ts` (+3), `migrate.ts` (+6) — a migration adds `users.prefs` jsonb at boot (additive; train A ignores the column, so a roll-back needs no database step).** The reorg surfaces are behind the switch and OFF for everyone but Machina. **Gates:** the first cut was red three ways (Windows `tsc` case collision `assetGroups.ts`/`AssetGroups.tsx`, `c13-10c-lexicon` 20 undeclared keys, `reorg-backmenu.mjs` reading `window.wrizoTheme` before a settle): FIX fixed it. The second pair (`train-b2`) was red on `box-tombstones` T11, `drawers-p1` K5b, `flux-v2` LX2b, `revspell` S1, `scrollbar-flush-source` T5, `flux-zoom1` anchors and, on the parked leg only, `guided-add-scenes-part2`: attributed by alone runs at main, `reorg-train-b` and `fix-backmenu` (POLISH and FIX fixed their own), and the parked `guided-add-scenes-part2` red did NOT recur on `train-b3` or `train-b4` (one-off on `train-b2`, not explained, recorded). `train-b3` was red on `flux-zoom1` alone (the mutant anchors landed 0 on minified names): FIX's harness-only branch. **Final tip:** pair run 44693724555 (plan job tested sha = the tip, 8 shards, both legs) 333/335 on EACH leg, only `flux-v2-part2` and `polish10-14-frames` non-OK; `flux-zoom1` PASS 34, `item141` PASS 11, `reorg-backmenu` PASS 38, `revspell`, `scrollbar-flush-source` 24, `reorg-part-moves` OK. `browserless.yml` 44693728317 SUCCESS. `reorg-prefs-saved` (writing-audit 44699793520) PASS. Local: install 0, tsc desktop and server 0, `seed-guard` 36, `c13-standing` 11 (with `c13-10c-lexicon`), `th-machina-source` 94, `typing-latency-readers-guard` 6 checks.
**The box queue (Nov 19 night, Nick: "the PC is quiet for at least an hour"):** POLISH's `typing-latency-scroll` on its combined reorg branch and ARBOR's `typewriter-fade` on `arbor/page-breaks` @ `f7b991c2` each ran as their own turn on a fresh idle read, via their Node launchers (read by me first), and both ended clean; the exact verdict lines are in the lanes' reports (typewriter-fade PASS is Fable's condition for train C). The grant was released after each and absent for the deploy.
**The deploy (Nov 20 14:50:13Z to 14:51:20Z = 7:50 am -07:00, 67 s):** no box turn running (grant absent, checked twice), primary checkout detached at `b84cd77e`, changes 0, `railway status` = writer-studio / production / writer-studio-app (PowerShell), Railway status page read by a `web-fetch` agent (fully operational, no incident or maintenance text; the page was truncated at its end), live checked first (`index-DaKt1WrM` = train A). One `railway up --service writer-studio-app --ci`, output to a file, exit 0, "Deploy complete". Primary checkout back on `main`, clean. **Verified LIVE:** `/healthz` 200 `{"ok":true,"build":"index-B_quI-kK"}`; `/auth/me` 401; served JS `index-B_quI-kK.js` 1129183 bytes md5 `bbd68cb981c1` and CSS `index-DTISMxly.css` 292475 bytes md5 `802529584b90`, BOTH IDENTICAL to a `build:web` of the tested tree; `smoke-login.mjs` **PASS 6/6**; **`GET /api/prefs` = 200** (smoke account: login 200, prefs 200, logout 204; status codes only, nothing else read or printed; probe `F:\wrizo-work\chat1-prefs-probe.mjs`). Railway: `9df604a3` SUCCESS; train A's `ef8f7395` REMOVING. Evidence (text, masked, credential-scanned, nothing found): `docs/evidence/box-logs/deploy-train-b-b84cd77e/`. **Rollback target (ratcheted forward):** `git 146f9f48 · railway ef8f7395` (train A, REMOVING): a fresh `railway up` of `146f9f48` from the primary checkout on a clean tree, never a dashboard redeploy, from PowerShell. Roll back only on Fable's word. Merged to main with `--no-ff`.
**Disclosures:** the Railway status read came from a `web-fetch` agent (truncated page); the earlier cuts of train B had two local-only slips of mine (a chained `git rev-parse` that skipped a checkout on trains fw and A, recorded in (303); nothing pushed from them); one stray INK `reorg-parts-unit.mjs` run broke the quiet before the first box turn and I waited it out and took a fresh idle read; the unexplained one-off parked-leg red on `train-b2` is noted above. No box turn ran during the deploy.
**Open:** train C (cleared by content after B is live): main + `ink/freewrite-typewriter` @ `e1ccf0c7` + `arbor/page-breaks` @ `f7b991c2`; both touch `ModeStage.tsx`, so ARBOR resolves it on a combined branch, then one full pair (two known only), browserless and local gates; then train E (`machina/look`, `arbor/room-pref`) on Fable's clearance by content; the LAST deploy is Monday 10:00 am (Nick's deadline Monday 12:00 pm MT) with the reorg's finished parts switched ON in Machina, and the roll-back point reported to Fable for `what-is-live.md`; bug #105, #106; `item141`'s resolver pin (Fable); the Actions `startup_failure` cause; POLISH's `reorg-new-doc` and remaining rail steps; FIX's `fix-scroll-jump`. Box: nothing queued; the grant is absent. The clearance rule and the `reds-NN` rule stand.

## (305) PRODUCTION IS NOW TRAIN C: `git 09f04209 (arbor/train-c = main cb25b7a1 + ink/freewrite-typewriter e1ccf0c7 + arbor/page-breaks f7b991c2 + ARBOR's fixes and parks + INK's parks efde3402, 25b3adb0) · railway 484d447c-c664-4052-803e-ed5051bf9732`, bundle `index-j8sHizIK`, smoke PASS 6/6, `GET /api/prefs` 200, served JS and CSS identical to the tested build; Free Write is the Typewriter, page breaks and the page count "p. 1 of 1" ship; train B's ledger (304) records the deploy before it — 2026-11-21 04:51Z / Nov 20, 9:51 pm local (chat 1)
**Fable (Nov 20, 8:55 pm and 9:45 pm):** `arbor/train-c` @ `09f04209` READ and CONTENT CLEARED (pergola's gust hosts through `liveQueryAll`: the hidden measure copy WAS moving an out-of-step breeze; `wa-red-63` S1/S2/S4 parked with Letter-page successors and a mutant). DEPLOY C on a green pair (only the two known files non-OK), green browserless, green local gates. RULED: no wait for the typing-speed box check (Nick, Nov 15: the bar is not a ship gate); it runs on the live tip at the next quiet window and Fable rules on the numbers. If the "foreign harness browsers MID-RUN" abort hit a third time, bring its cause, not a retry (it did not).
**THE TRAIN:** `arbor/train-c` @ `09f042097a4a4d9231b1b70639b38de277d32d7a`, ARBOR's combined branch (the only conflict was `index.css`, both imports kept). **Product diff against the live train B: 29 files, +947 −113:** the page-break layer (`usePageBreaks`, `pageBreaks`, `pageMarks`, `pageMeasure`, `PageCount`, `23-page-breaks.css`, `lineRows`), the Typewriter / Free Write sweep (`ModeStage`, `useTypewriterFade`, `DeskInstrument`, `RunStrip`, `Sliver`, `WritingIncentives`, `FluxGlitchBar`, `writingSettings`), the liveDom guard (`store/liveDom.ts`, `arbor2/paper.ts`, `arbor2/pergola.ts`) and the lexicon. No server change, no migration.
**How it got green (the red trail):** the first pair on the `877963f0` tip was red; controls attributed each file: main alone green on all 12 first-round reds; main + INK's typewriter alone red on exactly `reorg-backmenu` SP11, `ink-foot`, `reorg-front-menu` (INK's, parked or recaptured); main + ARBOR's page-breaks alone red on `bug83-count-row`, `empty-line-caret`, `m3`, `m4`, `tu1`, `item112a`, `page-templates-r2`, `polish10-recede`, `typed-literal`, later `wa-red-63` (ARBOR's; the hidden measure copy and the retired sheet-height count). Ruled by Fable: a red that only meets one of Nick's rulings is parked verbatim with a successor and a mutant by its owner; any other red is a product fault fixed in product (`liveDom` takes a minimal root, `paper.ts`'s `.ts` import, the guard's seam read, the pergola's hosts). Four successor tips (`5e820dbb`, `9eb8cdbe`, `110b3e53`, `09f04209`) each got a read before a pair. **Final pair, run 44863078820 (plan job tested sha = the tip, 8 shards): DEFAULT leg 340/340 files, only `flux-v2-part2` and `polish10-14-frames` non-OK; PARKED leg 298/340, because shard 5/8 aborted before `ab3.mjs` ("SUITE ABORTED: 6 foreign harness browser(s) appeared MID-RUN"); the 42 unrun files were run on the parked leg alone (run 44866798736, suite tree 09f04209): 42/42 OK.** `browserless.yml` 44863081339 SUCCESS (and 44852664283 on `9eb8cdbe`). Local: install, tsc desktop and server, `seed-guard`, `c13-standing`, `th-machina-source`, the readers guard and `build:web` all 0.
**The box turn (Fable's grant 6:45 to 7:30 pm MT; run 01:45:47Z to 01:46:28Z on `877963f0`, bundle `index-wMLN4_Gn`; my launcher `F:\wrizo-work\chat1-boxrun-c-typing.mjs`, read by me first; a fresh idle read at 01:45:34Z; "turn starting" posted to INK, ARBOR, POLISH, FIX; grant released and absent; "box turns done" posted):** `typing-latency-scroll` PASS 10 checks (27 s), `typewriter-fade` PASS 6 checks (10 s; history glide settled 438 ms). Neither prints key latencies, so there are no numbers against the 40 ms and 65 ms bar; Fable ruled the bar is not a ship gate; the ms-bar check (`rhizome-latency`, the `flux3-latency` family) runs on the live tip at the next quiet window.
**The deploy (Nov 21 04:50:37Z to 04:51:41Z = 9:50 pm -07:00, 64 s):** no box turn running (grant absent), primary checkout clean and detached at `09f04209`, `railway status` = writer-studio / production / writer-studio-app (PowerShell), Railway status page read by a `web-fetch` agent (fully operational, no incident or maintenance text; the page was truncated at its end), live checked first (`index-B_quI-kK` = train B). One `railway up --service writer-studio-app --ci`, output to a file, exit 0, "Deploy complete". Primary checkout back on `main`, clean. **Verified LIVE:** `/healthz` 200 `{"ok":true,"build":"index-j8sHizIK"}`; `/auth/me` 401; served JS `index-j8sHizIK.js` 1142645 bytes md5 `520143d90345` and CSS `index-C3KVT34g.css` 293827 bytes md5 `00e31e7b0ff3`, BOTH IDENTICAL to a `build:web` of the tested tree; `smoke-login.mjs` **PASS 6/6**; `GET /api/prefs` 200 (status only). Railway: `484d447c` SUCCESS; train B's `9df604a3` REMOVING. Evidence (text, masked, credential-scanned, nothing found): `docs/evidence/box-logs/deploy-train-c-09f04209/`. **Rollback target (ratcheted forward):** `git b84cd77e · railway 9df604a3` (train B, REMOVING): a fresh `railway up` of `b84cd77e` from the primary checkout on a clean tree, never a dashboard redeploy, from PowerShell. Roll back only on Fable's word. Merged to main with `--no-ff`.
**Disclosures:** the Railway status read came from a `web-fetch` agent (truncated page). The "foreign harness browsers appeared MID-RUN" abort has now hit twice on hosted runners (default shard 3 at `card-held-italic.mjs` on the `5e820dbb` pair, parked shard 5 at `ab3.mjs` on this pair); each left a leg short of files and each time I ran the unrun files alone; the cause of the foreign browsers is not yet found and Fable asked for it, not a retry, on a third. The shared GitHub API quota was drained to zero once this session (several lanes' wait loops, mine included: two of my waiters read the rate-limit error as "completed"); Fable's rule (one check per wait, 120 s or more apart) now stands and my waiters follow it. Two of my first control runs failed at the planning step because the older trees lack files; I rebuilt controls as main plus each component branch (`ctl-c-ink` a508156c, `ctl-c-pb` 63645d3f, pushed as branches). No box turn ran during the deploy.
**Open:** train D (cut as `train-d5` @ `59c7ae45` = main + `reorg-parts-ui` @ `04feade2` + `ink/s1-parts-bypass` @ `f7993b01` + cherry-pick `ce5c10c9`; pair running); train E (`fix-writing-goal` @ `c6fbcbf9` + `machina/look` @ `c207bd2e`); POLISH's docs-recent, docs-session, plain-tracker; the restyle stack with the Doc column (guard holds on Postgres 16, Fable); the ms-bar latency check on the live tip at the next quiet window; the third-abort cause; bug #105, #106; `item141`'s resolver pin; the Actions `startup_failure` cause; `tutor`'s `JSON.stringify(null)` pattern (owed after the trip). Monday's last deploy is by 10:00 am (Nick's deadline Monday 12:00 pm MT); what-is-live.md is Fable's. Box: nothing queued; the grant is absent. The clearance rule and the `reds-NN` rule stand.

## (306) PRODUCTION IS NOW TRAIN D: `git 9727761e (main 2556db13 + reorg-parts-ui 04feade2 + ink/s1-parts-bypass 00d3b8d1 + slot glue ce5c10c9 + fix-flux3-s2-anchors 000a8e5a) · railway d5721ab7-4989-4009-b8ad-fee8106e7ac0`, bundle `index-NYeZKZuu`, smoke PASS 6/6, `GET /api/prefs` 200, served JS and CSS identical to the tested build; the Parts UI, Publishing and FINALIZE ship OFF behind `?reorg=1` in Machina — 2026-11-21 08:01Z / Nov 21, 1:01 am local (chat 1)
**Fable (Nov 20, 10:45 pm to Nov 21, 12:35 am):** D cleared in pieces by content (`reorg-parts-ui` @ `04feade2`, `ink/s1-parts-bypass` @ `00d3b8d1`, then `fix-flux3-s2-anchors` @ `000a8e5a`: "DEPLOY D8 @ 9727761e on green flux3-* files"); D's conditions: c13-standing first, the other local gates green, a pair with only `flux-v2-part2` and `polish10-14-frames` non-OK, green browserless. Weekend rule widened Nov 21, 12:10 am: a train may carry up to FIVE branches (a stack counts as one), each read by Fable and green on its own, one full pair on the tip.
**THE TRAIN:** `train-d8` @ `9727761e1254c9f3064166df66789dafd35a548a` = main `2556db13` (train C live) + `reorg-parts-ui` @ `04feade2` + `ink/s1-parts-bypass` @ `00d3b8d1` (carries `ink/reorg-finalize` `bf5a551d`, `ink/reorg-publish` `83a019b2`, `ink/reorg-sections` `5b06fa24`) + cherry-pick `ce5c10c9` (POLISH's slot glue; NOT the trial commit `2d3a7ba4`) + `fix-flux3-s2-anchors` @ `000a8e5a`; kept both sides in `Sliver.tsx` and `PageEditor.tsx` (INK's union from `6ef8895e`), lexicon `chrome.ts` and `terms.ts`, `c13-10c-new.txt`. **Product diff against live train C: 19 files, +1446 −78** (Parts UI and Front-menu tools, FINALIZE and Publishing, the Sliver/PageEditor union, lexicon and CSS, `types/page.ts`). No server change, no migration; the reorg surfaces are OFF everywhere but Machina's `?reorg=1`.
**How it got green:** D4's first pair was red (`reorg-parts-ui` J4/N1 = POLISH's fixture, fixed `04feade2`; `reorg-publish-live` F5 = INK's Blob hook; `board-context-menu` S1 = INK's `softDeleteEntry` in `parts.ts`, Fable ruled B: two named bypasses). **My miss:** the D5 pair was green but I had not read D5's local gates, where `c13-standing` was red (`c13-10g` COMPOSED-LISTED: INK's built pattern `'export function ' + name`); caught on D6, fixed by INK in `00d3b8d1` (two literals). D7 pair (run 44873327967, plan job tested `8753fb48`, 345 files, both legs): clean but `flux3-s2` MUT-HOLD (mutant landed 0: the minifier named a handler `$`, the anchor's `\w+` missed; controls main and D5 PASS, D7 FAIL alone: runs 44876801757, 44876803530, 44876805444); FIX widened the 12 slots in `000a8e5a` (FIX's proof run 44877550273: 38 checks, six mutants landed). D8: the 12 `flux3-*` files, both legs, tree `9727761e` (run 44881320895): all OK. browserless on D7 (44873329604) SUCCESS. Local on D8: install, tsc desktop and server, `seed-guard`, `c13-standing`, `th-machina-source`, readers guard, `build:web` all 0.
**The deploy (Nov 21 08:00:45Z to 08:01:42Z = 1:00 am -07:00, 57 s):** no box turn running (grant absent), primary checkout clean and detached at `9727761e`, `railway status` = writer-studio / production / writer-studio-app (PowerShell), Railway status page read by a `web-fetch` agent (fully operational, no incident or maintenance text; truncated at its end), live checked first (`index-j8sHizIK` = train C). One `railway up --service writer-studio-app --ci`, exit 0, "Deploy complete". Primary checkout back on `main`, clean. **Verified LIVE:** `/healthz` 200 `{"ok":true,"build":"index-NYeZKZuu"}`; `/auth/me` 401; served JS `index-NYeZKZuu.js` 1172335 bytes md5 `46d578cea8d5` and CSS `index-CtkNuwpQ.css` 301834 bytes md5 `1fb235869746`, BOTH IDENTICAL to a `build:web` of the tested tree; `smoke-login.mjs` **PASS 6/6**; `GET /api/prefs` 200 (status only). Railway: `d5721ab7` SUCCESS; train C's `484d447c` REMOVING. Evidence (text, masked, credential-scanned, nothing found): `docs/evidence/box-logs/deploy-train-d-9727761e/`. **Rollback target (ratcheted forward):** `git 09f04209 · railway 484d447c` (train C, REMOVING): a fresh `railway up` of `09f04209` from the primary checkout on a clean tree, never a dashboard redeploy, from PowerShell. Roll back only on Fable's word. Merged to main with `--no-ff`.
**Disclosures:** the missed `c13-standing` on D5 (above); my first dispatch of the D8 `flux3-*` run silently created no run and I re-dispatched 35 minutes later (run 44881320895); no browserless run on D8 itself (D8 differs from D7 only by one harness file; D7's browserless is green); the Railway status read came from a `web-fetch` agent. No box turn ran during the deploy.
**Open:** train E (five, ruled: `fix-writing-goal` `c6fbcbf9`, `machina/look` `c207bd2e`, `fix-plan-to-part` `069972c0` (+ `fix-presets-board`), `fix-sprint-back` → `fix-feedback-lenses` `ffa1e0c9`, `sprint-no-menus` `7deea60b` after POLISH's G3 park); train F (`arbor/reorg-restyle` new tip, `reorg-assets-plus` `106ea2bf`, `ink/reorg-before-export` `27a0c4af`, `arbor/reorg-drag` after the tile-and-bar fix, INK's picker and Sup/Sub once read); then search → replace, docs-recent → docs-session → plain-tracker, `fix-scroll-jump`, ARBOR's split Board, INK's footnotes; the switch-over last before Monday 10:00 am (Nick's deadline Monday 12:00 pm MT); the ms-bar latency check on the live tip at the next quiet window; the third-abort cause (the foreign-browsers abort has hit twice); bug #105, #106; `item141`'s resolver pin; the Actions `startup_failure` cause. Box: nothing queued; the grant is absent. The clearance rule and the `reds-NN` rule stand.

## (307) PRODUCTION IS NOW TRAIN E: `git 5ade6014 (main b873d04d + fix-writing-goal-e 66a03042 + machina/look 998cf01d + fix-plan-connected-e 85c21a2f + fix-feedback-lenses-e b3c45303 + sprint-no-menus 9fc6afd9) · railway e68e468b-76bd-440c-abdc-1f988a9128ff`, bundle `index-DrZv_Efo`, smoke PASS 6/6, `GET /api/prefs` 200, served JS and CSS identical to the tested build; the Writing goal, Machina's look, the Plan's connected Boards, the Feedback lenses with Find, and Sprint without menus ship — 2026-11-21 20:04Z / Nov 21, 1:04 pm local (chat 1)
**Fable (Nov 21, 1:00 pm):** "machina/look @ 998cf01d (fog-a pins Machina's room to night; fixture only): CLEARED. train-e7 @ 5ade6014: E6's pair COUNTS as E7's (delta = fog-a.mjs; fog-a 62/62 both legs on E7; browserless green; product bytes identical). DEPLOY E7 now." Earlier content clearances: `sprint-no-menus` 9fc6afd9 (10:25 am); `machina/look` a5b1f25d, `fix-plan-connected-e` 85c21a2f, `fix-feedback-lenses-e` b3c45303 (11:15 am), with the Find field's spell-check ruled on (browser default, no census line) and two w2 passes against two fails ruled enough to cut.
**THE TRAIN:** `train-e7` @ `5ade6014c33e375c0f6b8edc739729e78dad42d7` = main `b873d04d` (train D live) + `fix-writing-goal-e` @ 66a03042 + `machina/look` @ 998cf01d + `fix-plan-connected-e` @ 85c21a2f + `fix-feedback-lenses-e` @ b3c45303 + `sprint-no-menus` @ 9fc6afd9; kept both sides in lexicon `chrome.ts` and `terms.ts`, `23-reorg-back.css`, `c13-10c-new.txt`. **Product diff against live train D: 77 files, +5494 −67.** No server change, no migration.
**How it got green (the red trail):** the first cut (E5 `59092bbc`, accepted on E4's pair) was never deployed: E4's pair (run 44884405204) finished red on both legs: `arbor-keyflip` KF-SCAN-HAS (machina-v2.css `:has()` with a universal subject, ARBOR), `box-tombstones` T11 (raw `.boxes` reads in BackPlan.tsx, BoardEditor.tsx, searchFind.ts, FIX), `revspell` S1 (SearchMenu.tsx hardcoded `spellCheck`, FIX; the commit `9843d562` was POLISH's Find, carried in FIX's lenses branch), and `w2` on the parked leg only (`caret=null`; control: red on fix-feedback-lenses-e 0b8495e6 alone, runs 44930110558, 44931283916; 22/22 on main, `fix-writing-goal-e`, `fix-plan-connected-e` and on the reorg-search commit alone; green twice on b3c45303, runs 44931209232, 44931536172, where the cause was NOT found, so Fable ruled the E6 pair the test). Owners fixed in successors (a5b1f25d, 85c21a2f, b3c45303). **E6's pair (run 44934821926, tree 30a9bb32, both legs, 8 shards): `fog-a` 2/62 plus the two known files; `w2`, `arbor-keyflip`, `box-tombstones` and `revspell` green.** Controls, `fog-a` alone: `machina/look` a5b1f25d red; main, `fix-plan-connected-e`, `fix-feedback-lenses-e`, `sprint-no-menus` green (runs 44938967122, 44938974044, 44938981096, 44938987997, 44939002075). ARBOR then showed the **same bytes `c207bd2e`, which passed in E4's pair at 08:2xZ, fail alone at 19:13Z (run 44939687309)**: Machina's room follows the clock (Nick's Nov 1 ruling, day 07:00 to 19:00), by day the light room's stage is the paper's colour and MUT-outside's pixel half cannot see the layering. **Fixture-only fix `998cf01d` pins the room to night** (no assertion changes); `fog-a` 62/62 on both legs on E7's tip (run 44940528950, tree 5ade6014) and on 998cf01d (ARBOR, 44940445582); E7 differs from E6 by that one harness file. browserless: E6 (44934819635) and E7 (44940531039) SUCCESS. Local on E6 and E7: install, tsc desktop and server, `seed-guard`, `c13-standing` (read first), `th-machina-source`, the readers guard (`apps/desktop/scripts/typing-latency-readers-guard.mjs`; my first call used a wrong path and I re-ran it) and `build:web` all 0.
**The deploy (Nov 21 20:03:37Z to 20:04:50Z = 1:03 pm -07:00, 73 s):** no box turn running (grant absent), primary checkout clean and detached at `5ade6014`, `railway status` = writer-studio / production / writer-studio-app (PowerShell), Railway status page read by a `web-fetch` agent (fully operational, no incident or maintenance text; truncated), live checked first (`index-NYeZKZuu` = train D). One `railway up --service writer-studio-app --ci`, exit 0, "Deploy complete". Primary checkout back on `main`, clean. **Verified LIVE:** `/healthz` 200 `{"ok":true,"build":"index-DrZv_Efo"}`; `/auth/me` 401; served JS `index-DrZv_Efo.js` 1208705 bytes md5 `ae0113252bd4` and CSS `index-BjO6sAzF.css` 308834 bytes md5 `6b316ac6b834`, BOTH IDENTICAL to the tested `build:web`; four lazy chunks compared, identical; `smoke-login.mjs` **PASS 6/6**; `GET /api/prefs` 200 (status only). Railway: `e68e468b` SUCCESS; train D's `d5721ab7` REMOVING. Evidence (text, masked, credential-scanned, nothing found): `docs/evidence/box-logs/deploy-train-e-5ade6014/`. **Rollback target (ratcheted forward):** `git 9727761e · railway d5721ab7` (train D, REMOVING): a fresh `railway up` of `9727761e` from the primary checkout on a clean tree, never a dashboard redeploy, from PowerShell. Roll back only on Fable's word. Merged to main with `--no-ff`.
**Typing numbers (Fable's ruling, Nov 21, 10:25 am):** steady typing is well inside 40 ms; the fade's p95 45.1 ms goes on the bug list (Nov 15: not a ship gate); no roll-back. Harness debts for after the weekend: `rhizome-latency` prints each burst's first key against 65 ms, and the box launcher keeps `WS_URL_SEARCH` so `arbor2-keycost`'s pin holds.
**Disclosures:** two of my first `w2` controls collided (ARBOR's same-sha dispatch cancelled my `c207bd2e` run; I skipped that control, the lenses branch reproduced the red alone); the Railway status read came from a `web-fetch` agent (truncated page); the foreign-browser abort did not recur on E4 or E6. **Harness-clock risk:** Machina's room follows the clock, so a Machina file that does not pin it can read differently by day and night; the next pairs run at other hours, and any red that appears there gets the same-bytes control first. No box turn ran during the deploy.
**Open:** train F (cut as `train-f2` @ `234bbc39` = INK's `ink/reorg-before-export-f`: the F1 merge of ink/reorg-footnotes 63a4a366, arbor/reorg-restyle b452c5e5, reorg-assets-plus 106ea2bf, arbor/reorg-drag 65e5b482 plus ink/reorg-before-export 27a0c4af; content cleared 11:45 am; local gates green; merge main into it for fog-a's pin, then one full pair); train G (`fix-sprint-consultant-f` f0518fcd, split-edit, POLISH's search/replace/find and docs stack, `fix-scroll-jump`); the switch-over last before Monday 10:00 am (Nick's deadline Monday 12:00 pm MT); Doc column guard (Postgres 16) with the restyle stack; harness debts (above); `item141`'s resolver pin; the Actions `startup_failure` cause; bug #105, #106; `tutor`'s `JSON.stringify(null)` pattern (after the trip). Box: nothing queued; the grant is absent. The clearance rule and the `reds-NN` rule stand.

## (308) PRODUCTION IS NOW TRAIN F: `git f7dc2548 (train-f3 7d7c0d93 + POLISH df1cbe74 + INK 04a9c246 + ARBOR fcf79914 + f4-c6) · railway f0201a97-e5ab-4cd6-b9c5-df74cf6fb0cb`, bundle `index-wU94p37u`, smoke PASS 6/6, `GET /api/prefs` 200, served JS and CSS identical to the tested build; the reorg's Parts, Assets, drag, restyle, Sup/Sub, picker, footnotes and endnotes, Before You Export and the Doc column ship, the Machina reorg surfaces still behind `?reorg=1` — 2026-11-21 22:20Z / Nov 21, 3:20 pm local (chat 1)
**Fable (Nov 21):** 11:45 am "train-f2 @ 234bbc39: READ, CONTENT CLEARED"; 1:00 pm "TRAIN F's base is train-f2 ... merge main into it (no rebase) for fog-a's pin"; 1:15 pm "train-f3 @ 7d7c0d93: deploy on clean, as ruled"; 2:20 pm "F's fixes READ, CONTENT CLEARED: POLISH df1cbe74 (with c5e82ac6), INK ink/train-f-fixes @ 04a9c246 (with 01565c58), ARBOR fcf79914 ... Cut F's successor as train-f3 + those three once their named runs are green; local gates c13-standing first, then one full pair; deploy on clean."
**THE TRAIN:** `train-f5` @ `f7dc2548579458e2aeb406b0e32250aee471e1a9` = `train-f3` @ 7d7c0d93 (= INK's `ink/reorg-before-export-f` 234bbc39 = E6 + `ink/reorg-footnotes` 63a4a366 [the stack: picker, Sup/Sub, footnotes] + `arbor/reorg-restyle` b452c5e5 + `reorg-assets-plus` 106ea2bf + `arbor/reorg-drag` 65e5b482 + `ink/reorg-before-export` 27a0c4af, with main (train E and ledger 307) merged in, no rebase) + `reorg-assets-plus` df1cbe74 (carries c5e82ac6) + `ink/train-f-fixes` 04a9c246 (carries 01565c58) + `arbor/f-fixes` fcf79914 + `arbor/f4-c6` f7dc2548 (harness only, 5 lines). Additive conflicts kept both sides in the first cut (the footnotes, restyle and assets-plus merges: `23-reorg-back.css`, `23-reorg-top.css`, `c13-10b-changes.txt`, `c13-10c-new.txt`, lexicon `terms.ts`, `Tutor.tsx`, `unbornPage.ts`, `PartsList.tsx` imports, and the `flux-v2.mjs` key table by union); INK resolved the before-export collision in product (nine files). **Product diff against live train E: 87 files, +6852 −215. SERVER CHANGE: 3 files, +31 −4: `migrate.ts` adds ONE additive nullable jsonb column `projects.doc_settings` (`add column if not exists`, the tutor recipe, no default, no CHECK), `sync.ts` carries it in the projects upsert as the 16th parameter with a coalesce guard (an older device cannot wipe it; a true SQL null when absent), `wordCount.ts`.** Nick's yes (A) and Fable's guard proof on Postgres 16 are on record; the old build ignores the column, so rolling back to E is safe.
**How it got green (the red trail):** the first F pair (run 44944613263, train-f3 7d7c0d93, both legs) was red: board-context-menu S1 and its two Parts mutants, drawer-toggles T3c and T7, item141, page-links (S mutant), reorg-asset-colours C6, reorg-b-parts T1, reorg-parts-drag D1, scrollbar-flush-source T5 and its mutant; browserless red on item141, writing-format-proof, sync-incremental-pull-proof K1 [projects]. **Layer controls** (E6 + each layer in turn, pushed as `ctl-f-p1..p4`, runs 44949155955 to 44949185796) attributed each: INK's stack (K1: the Doc column's coalesce upsert, modelled in the proof; S1: the footnote-carrying rewrite of joinPart/undoSplit moved the mutant anchors; T3c: footnotes commit b7e74752's import and a line in writingGoal.ts, first mis-attributed by me to ARBOR, corrected by ARBOR; writing-format-proof: the proof's scratch copy lacked ../reorg/flag and ../reorg/footnotes, then four checks hid behind that error and read the new `sup`/`sub` marks), ARBOR's restyle and drag layers (T5: two `::-webkit-scrollbar` rules outside the one `@supports` exception, the only PRODUCT fix, removed; C6: the clock again, the slot A tag drawn while the room's colours eased, fixture waits for the dark room and prints "C6 ROOM"; T1 and D1 meet `sprint-no-menus` since Sprint draws no list now, parked verbatim with T1-B and D1-B and mutants; T7: the TEXT tab's new format rows sit inside the same fieldset, parked with T7-B), POLISH's assets-plus (item141: the `window.wrizoDocSettings` probe read before a waitFor; page-links: the Doc-level X is a second `requestDelete`, the mutant's lazy span ran into it, parked with a scoped successor). All parks keep the original verbatim with SUPERSEDED, a successor and a mutant. **F5's pair (run 44951659860, plan job tested f7dc2548, both legs, 8 shards, 384 files each): only `flux-v2-part2` and `polish10-14-frames` non-OK on both legs, no abort. browserless run 44951662011 SUCCESS.** Local: `c13-standing` (read first) and `seed-guard` 0 on f5, install, tsc desktop and server, `th-machina-source`, the readers guard and `build:web` 0 on train-f4 (identical product bytes to f5).
**The deploy (Nov 21 22:19:31Z to 22:20:37Z = 3:19 pm -07:00, 66 s):** no box turn running (grant absent), primary checkout clean and detached at `f7dc2548`, `railway status` = writer-studio / production / writer-studio-app (PowerShell), Railway status page read by a `web-fetch` agent (fully operational, no incident or maintenance text; truncated), live checked first (`index-DrZv_Efo` = train E). One `railway up --service writer-studio-app --ci`, exit 0, "Deploy complete". Primary checkout back on `main`, clean. **Verified LIVE:** `/healthz` 200 `{"ok":true,"build":"index-wU94p37u"}`; `/auth/me` 401; served JS `index-wU94p37u.js` 1261554 bytes md5 `85b3c7a11f8b` and CSS `index-_5ELh6pX.css` 325962 bytes md5 `9c43227c5f69`, BOTH IDENTICAL to the tested `build:web`; `smoke-login.mjs` **PASS 6/6** (the server booted, so the boot migration ran); `GET /api/prefs` 200 (status only). Railway: `f0201a97` SUCCESS; train E's `e68e468b` REMOVING. Evidence (text, masked, credential-scanned): `docs/evidence/box-logs/deploy-train-f-f7dc2548/`. **Rollback target (ratcheted forward):** `git 5ade6014 · railway e68e468b` (train E, REMOVING): a fresh `railway up` of `5ade6014` from the primary checkout on a clean tree, never a dashboard redeploy, from PowerShell; the nullable column stays and is harmless. Roll back only on Fable's word. Merged to main with `--no-ff`.
**Disclosures:** my first attribution of drawer-toggles T3c went to ARBOR and was INK's (corrected the same hour); my message to ARBOR carried one garbled clause ("all fail on E6 alone? NO") that did not change its meaning; I asked in two reports whether the migration needed a backup-proof step and Fable answered with "deploy on clean", which I read as the answer (the column is additive, nullable and ignored by the previous build); the Railway status read came from a `web-fetch` agent (truncated page). **Harness-clock rule stands:** Machina's room follows the clock, and C6 was the second file to need the night pin. No box turn ran during the deploy.
**Open:** train G (Fable's 3:15 pm list: `machina/logo-wrizo` 03456b1c, `arbor/reorg-scale` 80d281cf, ARBOR's split stack `reorg-split-edit` dcf21c01 → `reorg-split-full` f4e604f4, INK's export stack d6feb241 → `bx-plan-rows` dbc1bb76 + `colour-hex` 35327c07, `fix-sprint-consultant-f` f0518fcd; five at most, my proposed five: logo, scale, split stack, INK's stack, consultant; POLISH's search → replace → front-find to H); the switch-over last before Monday 10:00 am (Nick's deadline Monday 12:00 pm MT); INK's FLUX piece 1 (the `themeGate.ts` seam, awaiting Fable's go); harness debts (rhizome-latency's first-key print, the launcher keeping `WS_URL_SEARCH`); `item141`'s resolver pin; the Actions `startup_failure` cause; bug #105, #106; `tutor`'s `JSON.stringify(null)` pattern (after the trip). Box: nothing queued; the grant is absent. The clearance rule and the `reds-NN` rule stand.

## (309) PRODUCTION IS NOW TRAIN G: `git 4ef8418a (main 05c04439 + machina/logo-wrizo 03456b1c + arbor/reorg-split-full f4e604f4 + ink/reorg-bx-plan-rows dbc1bb76 + ink/reorg-colour-hex 35327c07 + fix-sprint-consultant-f f0518fcd + g1-lexicon, g2-fixes, consultant-g) · railway 53cbd17e-82f9-4894-bfd9-b1dc656c9444`, bundle `index-TFQDhS-p`, smoke PASS 6/6, `GET /api/prefs` 200, served JS and CSS identical to the tested build; the logo, the split with edit and full screen, Before You Export's attach and Plan-rows line, colour by hex and the Sprint Consultant ship — 2026-11-22 01:02Z / Nov 21, 6:02 pm local (chat 1)
**Fable (Nov 21):** 3:30 pm "TRAIN G, RULED: logo-wrizo @ 03456b1c · split-edit dcf21c01 → split-full f4e604f4 · export-assets d6feb241 → bx-plan-rows dbc1bb76 · colour-hex 35327c07 · fix-sprint-consultant-f @ f0518fcd"; 3:43 pm "arbor/g1-lexicon CLEARED"; 4:56 pm "G3 (4ef8418a): READ and CLEARED: d8ff8c95 ... and 7203c6de ... Deploy G3 on a clean pair 44961972103 + browserless 44961974226. Primary checkout, foreground shell, no dashboard button"; 6:00 pm "Good stop on the Railway login ... GO for G3 once `railway status` reads writer-studio / production / writer-studio-app."
**THE TRAIN:** `train-g3` @ `4ef8418a6f80646776a5b3f3a8e624d958d8c328` = main `05c04439` (train F live) + `machina/logo-wrizo` 03456b1c + `arbor/reorg-split-full` f4e604f4 (carries split-edit dcf21c01) + `ink/reorg-bx-plan-rows` dbc1bb76 (carries export-assets d6feb241) + `ink/reorg-colour-hex` 35327c07 + `fix-sprint-consultant-f` f0518fcd + ARBOR's `arbor/g1-lexicon` 4ffbe4a9 (declares `reorgSplitFull` and `reorgFullBack`) + `arbor/g2-fixes` d8ff8c95 + FIX's `fix-sprint-consultant-g` 7203c6de; kept both sides in lexicon `terms.ts`, `c13-10c-new.txt` and `23-reorg-back.css`. **Product diff against live train F: 55 files, +3399 −106. SERVER CHANGE: one file, `apps/server/src/tutor.ts` +89 (`POST /tutor/sprint-prompt` for the Sprint Consultant); no migration, no schema change.**
**How it got green:** G1 (`e03d13d3`) failed `c13-standing` (c13-10c-lexicon 3/412: split-full's two new canonical keys undeclared in `c13-10c-new.txt`; red on ARBOR's own tip too), fixed by `arbor/g1-lexicon`. **G2's pair (run 44957322645, tree 4ffbe4a9, both legs, 395 files) was red** on `box-tombstones` T11 (a raw `.boxes` read in `reorg/split/SplitBoard.tsx`), `guided-w3` NT1 (the same file), `logout-flush` D3-ALL (a third flush-registry caller, `useBoardSave.ts`, the split's board save) — all ARBOR's split code — and `flux-v2` LX2b (`reorgSprintTravels`, a Machina-only Back-menu note that LX2b read as an Arbor noun, FIX's); I attributed by the failing checks and file names, no layer controls. ARBOR's `d8ff8c95` (`.concat` for the spread, `promptToShow` for the placeholder, D3-ALL parked verbatim with D3-ALL-B and D3-SplitBoard) and FIX's `7203c6de` (one KEEP-list line with its reason) cleared them; Fable read both. **G3's pair (run 44961972103, plan job tested 4ef8418a, both legs, 8 shards, 395 files each): only `flux-v2-part2` and `polish10-14-frames` non-OK on both legs, no abort. browserless run 44961974226 SUCCESS.** Local on G3: `c13-standing` (read first), `seed-guard`, install, tsc desktop and server, `th-machina-source`, the readers guard and `build:web` all 0.
**The deploy (Nov 22 01:01:08Z to 01:02:14Z = 6:01 pm -07:00, 66 s):** **the first pre-deploy check at about 6:00 pm failed: `railway status` and `railway whoami` both read "Unauthorized. Please run `railway login` again."** (production had been deployed with that CLI session at 3:19 pm). I stopped before `railway up`, did not log in, did not try a token or any workaround, did not re-link, put the primary checkout back on `main`, and told Fable; Nick ran `railway login` himself. After it: no box turn running (grant absent), primary checkout clean and detached at `4ef8418a`, `railway status` = writer-studio / production / writer-studio-app (PowerShell), live checked first (`index-wU94p37u` = train F), the Railway status page read by a `web-fetch` agent earlier that hour (fully operational, no incident or maintenance text; truncated). One `railway up --service writer-studio-app --ci`, foreground PowerShell, exit 0, "Deploy complete". Primary checkout back on `main`, clean. **Verified LIVE:** `/healthz` 200 `{"ok":true,"build":"index-TFQDhS-p"}`; `/auth/me` 401; served JS `index-TFQDhS-p.js` 1281541 bytes md5 `0c4f7b089e88` and CSS `index-CcqDrkIr.css` 329749 bytes md5 `0ef41e5cf009`, BOTH IDENTICAL to the tested `build:web`; `smoke-login.mjs` **PASS 6/6**; `GET /api/prefs` 200 (status only). Railway: `53cbd17e` SUCCESS; train F's `f0201a97` REMOVING. Evidence (text, masked, credential-scanned): `docs/evidence/box-logs/deploy-train-g-4ef8418a/`. **Rollback target (ratcheted forward):** `git f7dc2548 · railway f0201a97` (train F, REMOVING): a fresh `railway up` of `f7dc2548` from the primary checkout on a clean tree, never a dashboard redeploy, from PowerShell. Roll back only on Fable's word. Merged to main with `--no-ff`.
**Disclosures:** I dispatched G3's pair before Fable's read of `d8ff8c95` and `7203c6de` (Fable: "Dispatching before my read was fine"); the G2 reds were attributed by names, not controls (ARBOR and FIX confirmed with runs 44961838620 and FIX's own); the Railway CLI login lapse (above); the status-page read came from a `web-fetch` agent (truncated page). Nick's `quiet` word arrived through Fable at 6:02 pm: the typing check on the live tip is the next step (not a ship gate), then train H.
**Open:** the typing check on the live tip (Nick quiet, Fable's 6:02 pm); train H (`train-h2` @ 52ddd82f trial-cut on train-g3: `arbor/reorg-scale` 0c8df64d, `machina/brass-chosen` 615cf77a, POLISH's `reorg-front-find` 99b3c3c7 with `fix-h1-front-find-key`, `ink/flux-reorg-seam` at 2173fe0c piece 1 only, plus `arbor/colour-b` 44cbb0ef per Fable's 6:00 pm; merge main in, c13-standing first, one full pair; send Fable any resolution in `23-reorg-top.css` or `docSettings.ts`); train I (tutor guard, paste escapes, Fable's list to come); the switch-over a9c5b4a0 last (confirm its sync gates read the themeGate Machina column first); Monday's deadline 12:00 pm MT; INK's Flux parked at 599af54d and moving to Arbor's reorg; harness debts; `item141`'s resolver pin; the Actions `startup_failure` cause; bug #105, #106; `tutor`'s `JSON.stringify(null)` pattern. Box: grant absent. The clearance rule and the `reds-NN` rule stand.

## (310) PRODUCTION IS NOW TRAIN H: `git ad8a5999 (train-g3 4ef8418a + main + arbor/reorg-scale 0c8df64d + machina/brass-chosen 615cf77a + reorg-front-find 99b3c3c7 + ink/flux-reorg-seam AT 2173fe0c + arbor/colour-b 44cbb0ef + the three H4 fixes) · railway b130dd7f-77d8-4df0-9c09-59417c1e3fe2`, bundle `index-Ykdlobu3`, smoke PASS 6/6, `GET /api/prefs` 200, served JS and CSS identical to the tested build; the chrome scale, the brass choice, Find and Replace, the Flux seam (piece 1, every cell off) and colour by scheme ship, no server change — 2026-11-22 04:39Z / Nov 21, 9:39 pm local (chat 1)
**Fable (Nov 21):** 6:00 pm "Train H, final, five branches: arbor/reorg-scale 0c8df64d · machina/brass-chosen 615cf77a · POLISH reorg-front-find 99b3c3c7 · ink/flux-reorg-seam AT 2173fe0c (piece 1 only, NOT the tip) · arbor/colour-b 44cbb0ef ... c13-standing first, then one full pair. Send me any merge resolution in 23-reorg-top.css or docSettings.ts"; 9:40 pm "H5 (ad8a5999): READ. Page-rect: PARK (the page sits lower by exactly the bar's growth above 1366; a layout at a size, not a move; the Wrizors passed it). DEPLOY H5 now: primary checkout, foreground shell, no dashboard button."
**THE TRAIN:** `train-h5` @ `ad8a599907882265192d631701da33f1d232420d` = `train-g3` 4ef8418a + main (ledger 309) + `arbor/reorg-scale` 0c8df64d + `machina/brass-chosen` 615cf77a + POLISH's `reorg-front-find` 99b3c3c7 (with `fix-h1-front-find-key` 52ddd82f declaring `reorgFrontFind`) + `ink/flux-reorg-seam` AT 2173fe0c (piece 1 only) + `arbor/colour-b` 44cbb0ef + POLISH `fix-h4-polish` 4563897c + INK `ink/train-h4-hooks-order` 9f1de9f3 + ARBOR `arbor/train-h4-fixes` 882eac85. **Product diff against live train G: 47 files, +2217 −72. No server change, no migration.** The conflicts: additive CSS (`23-reorg-back.css`, `23-reorg-top.css`) kept both sides; colour B against 5b's attach in `docSettings.ts` and `records.ts` composed by me BY HAND and sent to Fable (DocSettingsPatch and the seam carry both `attach` and `colourScheme`; the composed DocSettings type is two lines; the declared line in `c13-10b-changes.txt` replaced); one of my merge repairs: the merged `23-reorg-top.css` lost colour B's `/* ===` comment opener, which broke the build ("Unclosed bracket"), I put it back.
**How it got green:** H1 failed `c13-standing` (one undeclared key `reorgFrontFind`; POLISH 52ddd82f). H4 (`3ab78c73`) had all local gates green after my repairs; **its pair (run 44973956599, 402 files per leg, no abort) was red**, attributed by the failing checks and file names, no layer controls: `reorg-rails` G1/G2 (1920 and 2000) and `reorg-part-moves` A3 (the page's rect off against on: the scale's taller bar, 12.3 px at 1920, 14.3 at 2000; ARBOR's), `reorg-parts-ui` G1/G2, `reorg-b-words` B2, `reorg-b-parts` R2 (colour B: the colour list now ends in a "Colour..." opener; the here bar is brass), `revspell` S1 (spellCheck={false} in ColourPicker's hex input and SearchMenu's replace field, both removed by the Find ruling), `reorg-assets-plus` D1 (the reader matched the DocSettings type on one line: the composition was right, the reader parked with a whole-type successor), `hooks-order` (a TEXT scan read `themeHas`'s return above `useTheme`; INK's AST guard 7/7 showed the hook order was never at risk; reordered). ARBOR parked the page-rect checks with successors and mutants (tops move by the bar's growth ±1 px, nothing else moves more); **Fable ruled PARK**. **H5's pair (run 44978610625, plan job tested ad8a5999, both legs, 8 shards, 402 files each): only `flux-v2-part2` and `polish10-14-frames` non-OK, no abort. browserless run 44978613103 SUCCESS.** Local on H5: `c13-standing` (read first), `seed-guard`, install, tsc desktop and server, `th-machina-source`, the readers guard and `build:web` all 0.
**The deploy (Nov 22 04:38:26Z to 04:39:22Z = 9:38 pm -07:00, 56 s):** no box turn running (grant absent), primary checkout clean and detached at `ad8a5999`, `railway status` = writer-studio / production / writer-studio-app (PowerShell), Railway status page read by a `web-fetch` agent (fully operational, no incident or maintenance text; truncated), live checked first (`index-TFQDhS-p` = train G). One `railway up --service writer-studio-app --ci`, foreground PowerShell, exit 0, "Deploy complete". Primary checkout back on `main`, clean. **Verified LIVE:** `/healthz` 200 `{"ok":true,"build":"index-Ykdlobu3"}`; `/auth/me` 401; served JS `index-Ykdlobu3.js` 1298509 bytes md5 `87498e07997d` and CSS `index-VI5b9Ihd.css` 340996 bytes md5 `4426da9e7980`, BOTH IDENTICAL to the tested `build:web`; `smoke-login.mjs` **PASS 6/6**; `GET /api/prefs` 200 (status only). Railway: `b130dd7f` SUCCESS; train G's `53cbd17e` REMOVING. Evidence (text, masked, credential-scanned): `docs/evidence/box-logs/deploy-train-h-ad8a5999/`. **Rollback target (ratcheted forward):** `git 4ef8418a · railway 53cbd17e` (train G, REMOVING): a fresh `railway up` of `4ef8418a` from the primary checkout on a clean tree, never a dashboard redeploy, from PowerShell. Roll back only on Fable's word. Merged to main with `--no-ff`.
**Box turns (Nov 21, 6:02 pm and 6:54 pm words; Nick quiet), both with fresh idle reads (three under 6 cpu-sec per 6 s), the grant absent, no harness processes, "turn starting" posted to INK, ARBOR, POLISH and FIX and "box turns done" after:** (1) 01:17:01Z to 01:21:33Z, the typing check on the LIVE train G (4ef8418a, bundle index-TFQDhS-p), `rhizome-latency` three times (each 25/25) and `glitch-meter` (28/28): rest median 22.4 / 23.3 / 21.7, p95 32.4 / 31.5 / 31.2, max 32.5 / 32.0 / 32.5; flash median 25.2 / 25.7 / 25.9, p95 32.1 / 31.8 / 32.2, max 34.9 / 33.5 / 33.6; fade median 27.6 / 28.0 / 25.9, p95 50.2 / 50.9 / 44.1, max 80.9 / 59.3 / 59.5; the swap key 0 of 12 bursts over 70 ms on every run; the harness does not yet print each burst's first key against 65 ms (Fable's debt). Fable: steady p95 32.4 is inside the bar, the fade p95 44 to 51 stays on the bug list, not a ship gate. (2) 02:21:51Z to 02:30:16Z, `flux3-current.mjs` (FIX's L method) on `fix-flux-current` 65e4ba9d (bundle index-Ch5iZ2CT): 28 of 29; the L check red on the frame clock's median alone (14.7 ms against the control's 13.5 + 0.5; p95 29.3 and max 33.2 inside, the cost median 22.9 against 23.2 + 1.9 and p95 34.9 inside, the control-against-itself and both mutants passed); FIX's newer tip 81a1ff2b is the next box turn.
**Disclosures:** my first H pair waiter watched another lane's run (the wrong id) and returned early (I found my run by its tested ref, 44973956599); my first reading of INK's hooks-order red as a real hook-order fault was wrong (a text-scan false positive, INK's AST guard held); the box turn for `flux3-current` took 8.4 minutes against the 5 I said; a hand composition of two branches (`docSettings.ts`, `records.ts`) and one repair of a merged stylesheet are mine, and went to Fable to read; the status-page read came from a `web-fetch` agent (truncated page).
**Open:** the box turn for `fix-flux-current` 81a1ff2b (if the PC stays quiet); train I (Fable's 9:40 pm list: `fix-tutor-guard` 18141bd8, `fix-paste-escapes` 80beb472, the Arbor stack [INK gate 3ce807fa → ARBOR rail a5f6b4e8 → box swatches 19b82d96 → top e4d8d531, + INK front 0cc1e764; Tutor.tsx's folded `<BeforeExport entry={entry} />` needs `onShowPlan`], POLISH `flux3/s4b-l5` 8ad821a2 after POLISH confirms, `fix-flux-current` 81a1ff2b after its box turn); the switch-over last (the reorg ON by default in MACHINA ONLY; Arbor and Flux keep `?reorg=1` until all six of a theme's cells are on; confirm its sync gates read the themeGate Machina column first); Monday's last deploy 10:00 am (Nick's deadline 12:00 pm MT); harness debts (rhizome-latency's first-key print, the launcher keeping `WS_URL_SEARCH`); `item141`'s resolver pin; the Actions `startup_failure` cause; bug #105, #106; `tutor`'s `JSON.stringify(null)` pattern. Box: grant absent. The clearance rule and the `reds-NN` rule stand.

## (311) PRODUCTION IS NOW TRAIN I: `git 192973ef (main e67cc257 + fix-tutor-guard 18141bd8 + fix-paste-escapes 80beb472 + INK's Arbor stack ink/train-i2-fixes 40e0f469 + ARBOR arbor-box-cream a963dda9 + arbor-reorg-top 1046656b + POLISH flux3/s4b-l6t 66baa18d + fix-i2-port-livebox 34ece53a + arbor-canvas-settle 192973ef) · railway c1f753d2-85ae-4f4a-afce-b34713f1736c`, bundle `index-CqMekb8O`, smoke PASS 6/6, `GET /api/prefs` 200, served JS and CSS identical to the tested build; the tutor guard (a server change), paste escapes and the Arbor reorg's Back menu, Front menu, split, Publish, rail and top ship, every Arbor and Flux cell still off in the table — 2026-11-22 16:35Z / Nov 22, 9:35 am local (chat 1)
**Healthz + bundle for Fable: `/healthz` 200 `{"ok":true,"build":"index-CqMekb8O"}`; JS `index-CqMekb8O.js` 1310312 B md5 `9195bb2ecbcb`; CSS `index-Bv9QYvm6.css` 416408 B md5 `56a9680b20b3`.**
**Fable (Nov 21, 11:20 pm to Nov 22, 9:35 am):** train I confirmed (11:20 and 11:21 pm), I2 (11:55 pm: INK's wash tip `881d578b` and POLISH `flux3/s4b-l6t` `66baa18d` replace the earlier tips), I3's fixes cleared (1:25 am: `3f482907`, `34ece53a`), I4 (1:25 am: ARBOR `arbor-box-cream` `7f2d220a`, `arbor-reorg-top` `1046656b`), `dae64617` read and cleared (1:40 am), and the overnight conditions (2:53 am, 2:58 am, given in advance: arbor-keyflip green, a pair clean on both legs including `w2` on the parked leg, browserless green, no product change beyond those tips); 9:35 am: "192973ef READ (harness only: a soft settle on data-arbor2 before K1; assertion unchanged): CLEARED. DEPLOY I7 (192973ef) now. Primary checkout, foreground shell, no dashboard button; healthz + bundle in the ledger."
**THE TRAIN:** `train-i7` @ `192973ef5f06040e95f636c0f02fa126cbfb4fe9` = main `e67cc257` (train H live) + `fix-tutor-guard` 18141bd8 + `fix-paste-escapes` 80beb472 + INK's `ink/train-i2-fixes` 40e0f469 (carries the wash tip `881d578b`, `3f482907`, `dae64617`) + ARBOR's `arbor/arbor-box-cream` a963dda9 (carries `7f2d220a`, rail-on `68e060fa`) + `arbor/arbor-reorg-top` 1046656b + POLISH's `flux3/s4b-l6t` 66baa18d + `fix-i2-port-livebox` 34ece53a + ARBOR's `arbor/arbor-canvas-settle` 192973ef (harness only). My resolutions: `themeGate.ts` took INK's pass-1 side for both blocks (the preview door, `themeHas` false for the classic Plateau) with ARBOR's `plateau: { ...ALL_OFF, rail: true }` merged on top and the hook-first fix kept; `Tutor.tsx` carries `<BeforeExport entry={entry} onShowPlan={...} />` plus INK's `arbor2 && !back` panel condition; `reorg-b-parts.mjs` kept both T1 successors (the expected count 17); the `ReorgRail` and `TopRail` imports keep both sides. **Product diff against live train H: 66 files, +4716 −72. SERVER CHANGE: `apps/server/src/sync.ts` +12 −6 (`fix-tutor-guard`: a true SQL null for the tutor jsonb instead of the string 'null') and a new harness `tutor-guard-db.mjs`; no migration.**
**How it got green (the red trail):** I2's pair (run 44996116158) was red on 11 files: `item141` (INK's four live files, also in browserless), `scrollbar-flush-source` T5, the back and front css units' COVER (twins for H's new search rows and colour-B selectors), `arbor2-1` F1, `reorg-b-parts` (17 checks against a hard-coded 16, my kept-both merge of two T1 successors), `drawers-p1`, `box-tombstones` T11 (POLISH's `PortPreview` raw `.boxes` read) and `arbor-keyflip`. Layer controls (runs 45000061211, 45000067701, 45000074847) put every one but T11 in INK's first layer, none in ARBOR's. **The longest was `arbor-keyflip` KF-FLIP and KF-FLIP-SP: a keystroke restyled 895 of 1930 elements (46%, bar 25%), red in every layer from INK's first Back menu sheet.** INK's first fix (`dae64617`, the stage `:has()` removed) did not clear it; INK's bisect on Actions (one dispatch per variant) named the cause: two Arbor `::highlight(wz-search)` rules written with a root-attribute ancestor. A `::highlight()` rule has a universal subject, so the document depends on the root's attributes and the first key's `data-wz-writing` flip restyled it; it failed without `?reorg=1`, every Arbor writer paid it. Fix `40e0f469`: bare rules with the colours on custom properties, KF-FLIP 895/1928 to 278/1928 (about 14%), guarded per sheet. I5's pair also had `reorg-arbor-rail-live` A14 (the check hard-coded a word INK's pass had changed; ARBOR parked it as A14-B) and `w2` on the parked leg once (`caret=null`; alone it passed on I2, I3, I4, I5; green in I6 and I7; Fable's rule: I6's pair was the test). I6's pair had `arbor-canvas` K1 on the parked leg once (`{"arbor":null}`: the harness read `data-arbor2` before the app set it; alone it passed on I6 and I5): ARBOR's soft settle `192973ef`. **I7's pair (run 45014715083, plan job tested 192973ef, both legs, 8 shards, 425 files each): only `flux-v2-part2` and `polish10-14-frames` non-OK on both legs; no abort; `arbor-keyflip` 24 checks on both legs; `w2` and `arbor-canvas` green on the parked leg. browserless run 45014716910 SUCCESS.** Local on I6 (product bytes identical to I7): `c13-standing` (read first), `seed-guard`, `hooks-order`, install, tsc desktop and server, `th-machina-source`, the readers guard and `build:web` all 0.
**The deploy (Nov 22 16:34:27Z to 16:35:30Z = 9:34 am -07:00, 63 s):** no box turn running (grant absent), primary checkout clean and detached at `192973ef`, `railway status` = writer-studio / production / writer-studio-app (PowerShell), Railway status page read by a `web-fetch` agent (fully operational, no incident or maintenance text), live checked first (`index-Ykdlobu3` = train H). One `railway up --service writer-studio-app --ci`, foreground PowerShell, exit 0, "Deploy complete". Primary checkout back on `main`, clean. **Verified LIVE:** `/healthz` 200 `{"ok":true,"build":"index-CqMekb8O"}`; `/auth/me` 401; served JS and CSS byte-identical to the tested `build:web`; `smoke-login.mjs` **PASS 6/6**; `GET /api/prefs` 200 (status only). Railway: `c1f753d2` SUCCESS; train H's `b130dd7f` REMOVING. Evidence (text, masked, credential-scanned): `docs/evidence/box-logs/deploy-train-i-192973ef/`. **Rollback target (ratcheted forward):** `git ad8a5999 · railway b130dd7f` (train H, REMOVING): a fresh `railway up` of `ad8a5999` from the primary checkout on a clean tree, never a dashboard redeploy, from PowerShell. Roll back only on Fable's word. Merged to main with `--no-ff`.
**Box turns (Nov 22, Nick quiet):** `flux3-current.mjs` (FIX's L method) on `fix-flux-current`: `65e4ba9d` (02:21:51Z to 02:30:16Z) and `81a1ff2b` (04:41:40Z to 04:50:06Z) each 28 of 29 and 30 of 31 (the L check red on the frame clock's median alone, over by 0.7 and 1.4 ms, cost level; the instrument sound), and **`beeec039` (09:48:24Z to 09:56:48Z, bundle index-DHi35jol): PASS 33 checks, L GREEN** (clock J median 12.9 against 12.8 + 1.4, p95 30.5 against 30.4 + 3.1; cost median 20.7 against 20.9 + 2, p95 34 against 35.4 + 2.2), Fable: logged, PASSED. Each turn had a fresh idle read (three consecutive under 6 cpu-sec per 6 s), the grant absent, no harness processes, "turn starting" and "box turns done" posted to INK, ARBOR, POLISH and FIX.
**Disclosures:** I wrongly read INK's `hooks-order` red as a real hook-order fault (a text scan; INK's AST guard held); the first I-train pair waiter I started watched a wrong id once; my first reading of two reds in I1 as ARBOR's was corrected by the layer controls; I held I7's deploy for Fable's read of `192973ef` although the overnight conditions held, which cost about four hours; a hand-built keep-both merge of two T1 successors made `reorg-b-parts` count 17 against 16 (INK fixed the count); the status-page read came from a `web-fetch` agent.
**Open:** the box queue Nick's 9:36 am quiet window (to about 12:30 pm), in Fable's order: (1) ARBOR's reorg-on `arbor-keyflip` (`arbor/keyflip-pin` 53ec353c, the launcher pin; I run it; it must pass before Arbor goes default-on at K); (2) FIX's #53 box speed check (`fix-53-open-settles`, when its neighbours are green); (3) INK's #90 numbers (`ink/typing-cost`: keyflip-live, typing-growth); (4) ARBOR's #100; (5) the typing check on the live tip (`rhizome-latency` three times and `glitch-meter`), again after J if time allows. Train J (cut from I7, five, all read and cleared): POLISH `fix-machina-keyflip` e69637a0 (ruled A: ship the highlight fix as its own item, bar relaxed to the highlight's share), `fix-flux-scroll` 222d9681, `fix-flux-current` beeec039 (its box turn passed), POLISH `plain-tracker` 40beaaa2 → `session-shared` 2c4abf22, ARBOR 21db912a; local gates, one pair, deploy on clean; tell ARBOR when J is cut. K, the switch-over: not cleared; Fable reads POLISH's rebuild Monday morning before 10:00 (it also carries POLISH 3929c89b and FIX 160baf2d #49 once read); Monday's deadline 12:00 pm MT. Harness debts, the `item141` resolver pin, the Actions `startup_failure` cause, bug #105, #106, the `tutor` JSON.stringify(null) pattern (now fixed by `fix-tutor-guard`). The clearance rule and the `reds-NN` rule stand.

## (312) PRODUCTION IS NOW TRAIN J: `git e3294cda (main 1eb0b7d1 + fix-52-reduced-hold f4dbd445 + fix-flux-scroll 222d9681 + POLISH session-shared 2c4abf22 + ARBOR 21db912a + INK ink/typing-cost-gate 534bcf66 + typing-growth park 4820ed75 + FIX fix-j2-open a84ee446, fix-j3-tip eb13d1a8, fix-j4-settle bba5eab3) · railway 47a0558b-ee96-43b1-a674-b6bd11b3151f`, bundle `index-C4x--RzW`, smoke PASS 6/6, `GET /api/prefs` 200, served JS and CSS identical to the tested build; how a page opens (#53, #48, the open settle), reduced motion (#52), the session in DOCS with the plain tracker, the chrome's `--fade-dur` off `<html>` (#90) and ARBOR's top ship, no server change — 2026-11-23 05:00Z / Nov 22, 10:00 pm local (chat 1)
**Healthz + bundle for Fable: `/healthz` 200 `{"ok":true,"build":"index-C4x--RzW"}`; JS `index-C4x--RzW.js` 1320240 B md5 `2e21c55e296a`; CSS `index-DAxpP04m.css` 421487 B md5 `cfee2103627e`. Roll-back point: train I, `git 192973ef · railway c1f753d2`.**
**Fable (Nov 22):** 2:30 pm J cut (five, all read and cleared); 3:20 pm "J2 e75f0d9b: DEPLOY on a clean pair (incl. w2 and arbor-keyflip) + browserless. INK's column rule is INFO, not a gate"; 6:20 pm "J3 3352b2e0: FIX a84ee446 READ, CLEARED. DEPLOY on a clean pair"; 9:20 pm "J5 e3294cda: FIX eb13d1a8 + bba5eab3 READ, CLEARED ... DEPLOY J5 on a clean pair. Standing clearance: further FIX tips confined to the open settle (caretInView.ts, PageEditor's open, fullTrip.ts) deploy on a clean pair without waiting for me."
**THE TRAIN:** `train-j5` @ `e3294cda24107b1bbee0926aca2cde8945dea406` = main `1eb0b7d1` (train I live + ledger 311) + `fix-52-reduced-hold` f4dbd445 (carries `fix-53-open-settles` 9c25511e) + `fix-flux-scroll` 222d9681 + POLISH `session-shared` 2c4abf22 (carries `plain-tracker` 40beaaa2) + ARBOR `arbor-reorg-top` 21db912a + INK `ink/typing-cost-gate` 534bcf66 (carries 66ee1a8b and POLISH's `fix-machina-keyflip` 6accf9b6) + INK `typing-growth-park` 4820ed75 + FIX `fix-j2-open` a84ee446, `fix-j3-tip` eb13d1a8 and `fix-j4-settle` bba5eab3. My resolutions: `Sliver.tsx`'s goal foot (POLISH's session-shared hides it under the reorg's Front menu in every theme; train I's live code carried INK's named GOAL bar): foot kept only in the live Arbor, hid in Machina and Flux (INK returns it to `!reorgFront` in K); `index.css` both imports. **Product diff against live train I: 44 files, +2153 −66. No server change, no migration.**
**How it got green (the red trail, four pairs):** J2's pair (run 45074938639, 435 files) was red on `typing-growth` (INK's red-first harness, which fails by design and rode in with the gate tip; parked by INK as `ink/typing-growth-park`) and on five files that I placed with cumulative layer controls (runs 45080233433, 45080240854, 45080248482, 45080255900) in FIX's two branches: `polish10-hint` H1 from `fix-52` (the hint rode the 33 px scroll of the clipping `.mode-page`), and from `fix-flux-scroll`: `reorg-b-assets` H1 (a page resting at the foot cannot move +40), `pagebreaks` C6 (a long Draft page now opens at its caret at the END, Fable's #48, so the first key typed at the head scrolls and the marks redraw 150 ms later), `page-open-scroll` SC1/SC3 and `flux3-s4b-l4` CLEAR (`openCaret` measured the caret's need as if the scroller sat at 0). **FIX first read `pagebreaks` C6 as not its own because my controls at the POLISH and Arbor layers were cumulative; the step that isolates it (run 45080240854, `fix-flux-scroll` alone) put it in FIX's branch; I told FIX.** J3's pair (run 45088879186, 435 files): only `flux3-s4b-l4` CLEAR at 1920 and 2560 (FIX's "settle ends when something else scrolls" rule ended the re-judging about 80 ms after the open, the browser's scroll anchoring moves the scroller as rows lay out). J4's pair (run 45102448051): that fixed, but `reorg-split-full` F1, F2, F6 went red (the settle still ran when the split opened and when the way back restored her scroll). **J5's pair (run 45109495315, plan job tested e3294cda, both legs, 8 shards, 435 files each): only `flux-v2-part2` and `polish10-14-frames` non-OK on both legs; no abort; `arbor-keyflip` 24 checks, `w2`, `typewriter-open-settles` and `reorg-split-full` green on both legs. browserless run 45109498380 SUCCESS.** Local on J5: `c13-standing` (read first), `seed-guard`, `hooks-order`, install, tsc desktop and server, `th-machina-source`, the readers guard and `build:web` all 0.
**The deploy (Nov 23 04:59:39Z to 05:00:56Z = 9:59 pm -07:00, 77 s):** no box turn running (grant absent; CC-BUILD's heavy backend suite was running on the machine, an unrelated lane), primary checkout clean and detached at `e3294cda`, `railway status` = writer-studio / production / writer-studio-app (PowerShell), Railway status page read by a `web-fetch` agent (fully operational, no incident or maintenance text; truncated), live checked first (`index-CqMekb8O` = train I). One `railway up --service writer-studio-app --ci`, foreground PowerShell, exit 0, "Deploy complete". Primary checkout back on `main`, clean. **Verified LIVE:** `/healthz` 200; `/auth/me` 401; served JS and CSS byte-identical to the tested `build:web`; `smoke-login.mjs` **PASS 6/6**; `GET /api/prefs` 200 (status only). Railway: `47a0558b` SUCCESS; train I's `c1f753d2` REMOVING. Evidence (text, masked, credential-scanned): `docs/evidence/box-logs/deploy-train-j-e3294cda/`. **Rollback target (ratcheted forward):** `git 192973ef · railway c1f753d2` (train I, REMOVING): a fresh `railway up` of `192973ef` from the primary checkout on a clean tree, never a dashboard redeploy, from PowerShell. Roll back only on Fable's word. Merged to main with `--no-ff`.
**Box turns (Nov 22/23, Nick quiet at Fable's word, each with a fresh idle read of three consecutive reads under 6 cpu-sec per 6 s (one needed a second try: a steady 7.7), the grant absent, no harness processes, "turn starting" and "box turns done" posted):** (1) ARBOR's reorg-on `arbor-keyflip` (`arbor/keyflip-pin` 53ec353c, the pin in my launcher's env): PASS 24 on both legs, KF-FLIP 249/1886 (13% against 25%), the reorg pieces confirmed on by ARBOR from `reorg-part-arrows` in the traces; (2) `bug100-goal-crossing` (69d486ed): PASS 14, no crossing cost; (3) FIX's #53 (`fix-53-open-settles` 9c25511e): all six files PASS (`typewriter-open-settles` 9/9, `typing-latency-scroll`, `typewriter-fade`, `rhizome-latency` twice, `flux3-latency`); (4) INK's #90 (control 09ebb602 against stack 87d93ba6): the box matches Actions: Machina first-key restyle 974 to 210 of 269, Flux 442 to 387 of 415, the `<html>` write gone (KL-TIMING green), `machina-keyflip` PASS 5; (5) the typing check on live train I (`rhizome-latency` three times and `glitch-meter`): steady rest/flash p95 31.5 to 32.8 ms, swap key 0 of 10, 12, 12 bursts, the fade p95 44.5 / 63.5 / 34.7 (max up to 82), glitch-meter PASS 28; (6) INK's `typing-growth` (333c7285, red-first, fails by design): busy median 500 to 50,000 words Draft letter 12 to 28, space 10.2 to 29.9, enter 10.6 to 21.5; Free Write letter 11.4 to 30.1, space 14.1 to 61.1, enter 0.3 to 12.3; Free Write p95 at 50k 47.4 letter, 67.3 space; (7) FIX's #110 (`fix-110-space-cost` 37dfbf48 against its parent b7de4520): the html write per Space at 50k 253,722 bytes to 31, selection time per Space 20.9 to 8.6 ms, key-to-frame median Space 96.6 to 88.8, Enter 96.3 to 85.7, but the LETTER 76.7 to 81.5 at 50k and 24.7 to 27.3 at 20k (one run each; FIX's `fix-110-letter` b272dc24 follows), `rhizome-latency` fade p95 40.3 (control) against 50.3 and 39.1; (8) ARBOR's #100 attribution (`bug100-rhizome-fade`, 3988f501): PASS 7, the five dearest fade keys 22.9 to 36.6 ms, no long animation frame; (9) FIX's currents (`fix-flux-current` beeec039): PASS 33, L green (and 65e4ba9d, 81a1ff2b red on the frame-clock median by 0.7 and 1.4 ms).
**Disclosures:** a pre-deploy `railway status` failed with "Unauthorized. Please run railway login again." on Nov 21 evening (train G); I stopped and Nick logged in. I said `pagebreaks` C6 was FIX's from controls that were cumulative; FIX first disagreed and I put the isolating step in the message. I dispatched my own pair waiters on a wrong run id once (found by tested ref). ARBOR ran `flux-v2.mjs` locally (Nov 23 04:34Z); the launcher refused the browser (no token), no browser ran. CC-BUILD (the ARTEMIS lane) ran heavy backend suites on this machine; I posted no box turn during them. The status-page read came from a `web-fetch` agent (truncated page).
**Open:** train K (cut on J live, cleared by Fable: INK `ink/train-k-arbor` 1ce37994 [ARBOR's k-arbor 960802da, POLISH's switch-over 534f9b8d, INK's six flips, `REORG_DEFAULT_ON.plateau`, `arbor-keyflip-reorg`] + FIX `fix-k-stack` 83390f85 [#49 160baf2d, R1, R3, P3-mode, R4] + POLISH 3929c89b; deploy on a clean pair incl. `w2`, `arbor-keyflip`, `arbor-keyflip-reorg`, `reorg-switchover` + browserless; the reorg goes ON by default in Machina and Arbor; a merge conflict beyond these tips: stop and send it to Fable); train L on K live (INK 333c7285 ruled in, `fix-flux-current` beeec039, ARBOR 7367b11b and FIX b272dc24 each only after its box turn passes: ARBOR rhizome-latency three times with the fade p95 at 40 ms or under, `arbor2-swap`, the A/B; FIX `space-enter-cost` with the letter at the control's level); then M and N (Flux, `claude/flux-live-plan.md`); the typing check on the live tip after K; the SCRIPT lane (independent screenwriting review, Actions only) may ask whether the box is free; Monday's deadline 12:00 pm MT is passed or at hand; harness debts; `item141`'s resolver pin; the Actions `startup_failure` cause; bug #105, #106. Box: Nick not quiet until about 11:15 pm; grant absent. The clearance rule and the `reds-NN` rule stand.

## (313) PRODUCTION IS NOW TRAIN K, THE SWITCH-OVER: `git 86800d79 (main 9fbd3bab + INK ink/train-k-arbor 1ce37994 + FIX fix-k-stack 83390f85 + POLISH 3929c89b + INK's format-proof imports) · railway 759d9ec7-1dd9-4d3c-b93c-e33b1ad820ee`, bundle `index-mrsLlXNO`, smoke PASS 6/6, `GET /api/prefs` 200, served JS and CSS identical to the tested build; the reorg is ON by default in Machina and Arbor (Flux keeps `?reorg=1`), no server change — 2026-11-23 06:00Z / Nov 22, 11:00 pm local (chat 1)
**Healthz + bundle + smoke for Fable: `/healthz` 200 `{"ok":true,"build":"index-mrsLlXNO"}`; JS `index-mrsLlXNO.js` 1321950 B md5 `b328741d95e3`; CSS `index-BrGQBHQL.css` 424220 B md5 `1ebe34943719`; `smoke-login.mjs` PASS 6/6. Railway id `759d9ec7-1dd9-4d3c-b93c-e33b1ad820ee`. Roll-back point: train J, `git e3294cda · railway 47a0558b`.**
**Fable (Nov 22):** 3:28 pm "K is now THREE items"; 6:20 pm "K, all READ and CLEARED (no wait for me): INK ink/train-k-arbor 1ce37994 + FIX fix-k-stack 83390f85 + POLISH 3929c89b, cut on J3 live. DEPLOY on a clean pair incl. w2, arbor-keyflip, arbor-keyflip-reorg, reorg-switchover + browserless. A merge conflict beyond these tips: stop and send it to me. The reorg goes ON by default in Machina and Arbor"; 10:10 pm "K1 10029169: deploy on a clean pair (45115435309) with browserless (45115437776) green, as cleared. Replace All on a screenplay is a known gap on K (no words lost). It doesn't block K."
**THE TRAIN:** `train-k2` @ `86800d790a6932167329e7ebc220f5dc6c124b00` = `train-k1` 10029169 + INK's `ink/k1-format-proof-imports` 86800d79 (harness only: `writing-format-proof.mjs`). `train-k1` = main `9fbd3bab` (train J live + ledger 312) + `ink/train-k-arbor` 1ce37994 (ARBOR's `arbor/k-arbor` 960802da: top flip, pass 7, Session/Recent dress; POLISH's `reorg-switchover` 534f9b8d; INK's pass-6 NITs: Merge, Nest/Unnest, the kind menu in sentence case, FORMAT's Pages Kind row retired in Arbor, `Sliver.tsx`'s foot back to `!reorgFront` in every theme; `plateau: { ...ALL_ON }`, `REORG_DEFAULT_ON.plateau = true`; `arbor-keyflip-reorg.mjs`) + `fix-k-stack` 83390f85 (#49 160baf2d, R1 next-Part focus, R3, R4 replace keeps focus, P3-mode the Split tail opens in the mode it was split from) + POLISH `flux3/s4b-l6t-name` 3929c89b. All three merges were conflict-free (nothing to send Fable). **Product diff against live train J: 53 files, +1354 −124. No server change, no migration.**
**How it got green:** the K1 pair (run 45115435309, plan job tested `10029169`, both legs, 8 shards, 443 files each): ONLY `flux-v2-part2` and `polish10-14-frames` non-OK on both legs; no abort; `arbor-keyflip` and `arbor-keyflip-reorg` 24 checks each, `reorg-switchover` 9, `w2` and `typewriter-open-settles` green on both legs. Local gates on K1 all 0 (`c13-standing` read first). **K1's browserless (run 45115437776) was RED on `scripts/writing-format-proof.mjs`: esbuild "Could not resolve './theme'"** (INK's Arbor stack made `draftDecoration.ts` import `./theme`; the proof's hand-kept copy list had fallen behind for the fourth time). INK's harness-only fix `86800d79`: the bundle is the real tree (esbuild follows every import itself, a mutant is one `onLoad` override), the old `load()` parked verbatim; the proof passes 143/143 and 30 of 30 mutants die. **Browserless on K2 (run 45120943804): SUCCESS.** K2's local build is byte-identical to K1's, so K1's pair is K2's pair; local gates on K2 all 0.
**The deploy (Nov 23 05:58:50Z to 05:59:56Z = 10:58 pm -07:00, 66 s):** no box turn running (grant absent; CC-BUILD's second heavy backend suite was running on the machine, an unrelated lane, and an upload does not touch it), primary checkout clean and detached at `86800d79`, `railway status` = writer-studio / production / writer-studio-app (PowerShell), Railway status page read by a `web-fetch` agent (fully operational, no incident or maintenance text; truncated), live checked first (`index-C4x--RzW` = train J). One `railway up --service writer-studio-app --ci`, foreground PowerShell, exit 0, "Deploy complete". Primary checkout back on `main`, clean. **Verified LIVE:** `/healthz` 200; `/auth/me` 401; served JS and CSS byte-identical to the tested `build:web`; `smoke-login.mjs` **PASS 6/6**; `GET /api/prefs` 200 (status only). Railway: `759d9ec7` SUCCESS; train J's `47a0558b` REMOVING. Evidence (text, masked, credential-scanned): `docs/evidence/box-logs/deploy-train-k-86800d79/`. **Rollback target (ratcheted forward):** `git e3294cda · railway 47a0558b` (train J, REMOVING): a fresh `railway up` of `e3294cda` from the primary checkout on a clean tree, never a dashboard redeploy, from PowerShell. Roll back only on Fable's word. Merged to main with `--no-ff`.
**Also this evening:** `ci/actions-harness` @ 79641931 (mine): `ci-frames.mjs` records each frame's full address (`row.address`, path + query + hash) in `frames.json` (Fable's 10:10 pm rule; POLISH's proposal; one line, `node --check` clean, not yet proved by a frames run). Two refused browser launches in `~/.wrizo/box-launches.log` (ARBOR 04:34Z, POLISH 05:46Z, both `flux-v2.mjs` run locally believing its part 2 browserless; no token, no browser ran).
**Disclosures:** K deploys the switch-over as cleared; the second heavy suite from CC-BUILD ran on the machine during the pair and the deploy (no box turn was starting); my first reading of INK's `typing-growth` red-first file as a J item was right, INK parked it; the status-page read came from a `web-fetch` agent (truncated page).
**Open:** train L, cut on K live: INK `333c7285` (ruled in: the box matches Actions' main to fix gains) + `fix-flux-current` beeec039 (box passed) + ARBOR `7367b11b` and FIX `b272dc24` each only after its box turn passes (ARBOR: `rhizome-latency` three times with the fade p95 at 40 ms or under, `arbor2-swap`, the A/B; FIX: `space-enter-cost` with the letter at the control's level), + SCRIPT's Replace All fix once Fable has read it; box turns at Nick's quiet word (about 11:15 pm local): ARBOR `7367b11b` first, then FIX `b272dc24`; then M and N (Flux, `claude/flux-live-plan.md`; INK's `ink/flux-reorg-piece2` c6dfb4cd and the Dock await the Wrizors' words for "The book's bible" and "Add Note"); POLISH re-runs its writing audit on live Arbor now that K is live; Replace All on a screenplay is a known gap on K (no words lost); the typing check on the live tip after K; the SCRIPT lane (Actions only). Harness debts; `item141`'s resolver pin; the Actions `startup_failure` cause; bug #105, #106. Box: Nick not quiet until about 11:15 pm; grant absent. The clearance rule and the `reds-NN` rule stand.

## (314) PRODUCTION IS NOW TRAIN L: `git 6e4eb081 (main 4aa094d4 + INK ink/typing-cost-l a54f2f58 + fix-flux-current beeec039 + SCRIPT script/1-replace-all 2bfc736d + INK's sized-by-hand-logic park) · railway 49cff0e4-575b-4aaa-b944-0653c4642bf1`, bundle `index-D1rEqAUz`, smoke PASS 6/6, `GET /api/prefs` 200, served JS and CSS identical to the tested build; the typing fixes (#85: Free Write layouts 28 to 4.5 a key, the deep clone shares the text), the Flux currents and SCRIPT's Replace All with keepCapital ship, no server change — 2026-11-23 08:03Z / Nov 23, 1:03 am local (chat 1)
**Healthz + bundle + smoke for Fable: `/healthz` 200 `{"ok":true,"build":"index-D1rEqAUz"}`; JS `index-D1rEqAUz.js` 1325897 B md5 `ce8f993dbe9a`; CSS `index-BrGQBHQL.css` 424220 B md5 `1ebe34943719` (K's CSS, unchanged); `smoke-login.mjs` PASS 6/6. Railway id `49cff0e4-575b-4aaa-b944-0653c4642bf1`. Roll-back point: train K, `git 86800d79 · railway 759d9ec7`.**
**Fable (Nov 22 to 23):** 11:30 pm and 11:33 pm (train L, now: INK 333c7285 + fix-flux-current beeec039 + SCRIPT cef56c5a, plus SCRIPT's keepCapital follow-up if ready and read; deploy on a clean pair with browserless green; send the railway id and smoke); 11:55 pm "Both read and CLEARED. Train L = INK ink/typing-cost-l @ a54f2f58 + fix-flux-current beeec039 + SCRIPT script/1-replace-all @ 2bfc736d."
**THE TRAIN:** `train-l3` @ `6e4eb0816f5790800e84d6782d4c61c53ee04558` = `train-l2` 5e662621 + INK's `ink/train-l2-s5b` 6e4eb081 (harness only: `sized-by-hand-logic.mjs`). `train-l2` = main `4aa094d4` (train K live + ledger 313) + `ink/typing-cost-l` a54f2f58 (main merged into INK's `ink/typing-cost` 333c7285: #85's Free Write layouts, `getJournalEntry`'s deep clone shares the text, `KG-LAYOUTS`; `typing-growth.mjs` keeps both the park and `KG-LAYOUTS`; one barrel line in `store/persistence.ts`) + `fix-flux-current` beeec039 + `script/1-replace-all` 2bfc736d (all three merges conflict-free). **Product diff against live train K: 22 files, +1498 −23. No server change, no migration.**
**How it got green:** a trial of main + beeec039 + SCRIPT's cef56c5a had `c13-standing` RED: the typing-latency readers guard flagged `ScriptEditor.tsx:267` (the Replace All adopt read `node?.textContent`); SCRIPT's `2bfc736d` reads the model instead (Fable cleared it as beyond "only keepCapital", the minimal fix for the red). INK's `333c7285` conflicted with main in `typing-growth.mjs` (INK's own two tips: the park against the red-first file); INK's merged tip `a54f2f58`. **L2's pair (run 45127069922, plan job tested `5e662621`, both legs, 8 shards, 447 files each): only `flux-v2-part2` and `polish10-14-frames` non-OK plus one red on both legs, `sized-by-hand-logic` S5b** ("the client clones and pushes a journal record WHOLE (JSON round trip), with no per-key mapping of a box": the source check read the old JSON round trip, which INK's #85 clone replaced; the product still copies a record whole); `arbor-keyflip` and `arbor-keyflip-reorg` 24 each, `w2`, `typewriter-open-settles` and `script-replace` green, browserless green. INK's harness-only park: S5b verbatim, S5b2 runs the real `cloneJson` on a box with `sizedByHand` and an unknown key and reads the real push path, five mutants. **`sized-by-hand-logic` 24/24 default and 25/25 parked, `script-replace` 15, `typing-growth` 3 on both legs (run 45134710058, tree 6e4eb081, CLEAN); browserless on L3 (run 45134714600) SUCCESS.** L3's local build is byte-identical to L2's; local gates on L2 and L3 all 0 (`c13-standing` read first). I did not re-run the whole pair for a harness-only fix of the one red file (as K2); Fable did not object.
**The deploy (Nov 23 08:02:30Z to 08:03:27Z = 1:02 am -07:00, 57 s):** no box turn running (grant absent), primary checkout clean and detached at `6e4eb081`, `railway status` = writer-studio / production / writer-studio-app (PowerShell), Railway status page read by a `web-fetch` agent (fully operational, no incident or maintenance text; a second read reached the end), live checked first (`index-mrsLlXNO` = train K). One `railway up --service writer-studio-app --ci`, foreground PowerShell, exit 0, "Deploy complete". Primary checkout back on `main`, clean. **Verified LIVE:** `/healthz` 200; `/auth/me` 401; served JS and CSS byte-identical to the tested `build:web`; `smoke-login.mjs` **PASS 6/6**; `GET /api/prefs` 200 (status only). Railway: `49cff0e4` SUCCESS; train K's `759d9ec7` REMOVING. Evidence (text, masked, credential-scanned): `docs/evidence/box-logs/deploy-train-l-6e4eb081/`. **Rollback target (ratcheted forward):** `git 86800d79 · railway 759d9ec7` (train K, REMOVING): a fresh `railway up` of `86800d79` from the primary checkout on a clean tree, never a dashboard redeploy, from PowerShell. Roll back only on Fable's word. Merged to main with `--no-ff`.
**Box turns tonight (Nov 23 07:11Z to 07:49Z; Nick: "the PC is quiet now" and "run whatever you need"; each with a fresh idle read of three consecutive reads under 6 cpu-sec per 6 s, the grant absent, no harness processes, "turn starting" and "box turns done" posted):** (1) ARBOR's #100 fix (`arbor/bug100-goal-crossing` 7367b11b, the flash copy's clip-path only under the SVG fallback), `rhizome-latency` three times PASS 25 each, fade p95 45.1 / 45.7 / 34.0 (Fable's bar 40: two of three miss); my launcher first stripped the day-room pin from `arbor2-swap` (W0, my miss), re-run pinned: FAIL 1/12 (W9d-M, a mutant whose leaf clock ran but changed 0 pixels); `bug100-rhizome-fade` PASS 29; ARBOR's control (the parent 77de13e8, alternating on the box): fade p95 control 33.8 / 33.5 / 42.9, fix 38.2 / 34.0 / 35.1, `arbor2-swap` on the control FAIL 2/12 (W9d-M and W10c): so the box does not show the fix helping and W9d-M is red without it; ARBOR asked to keep 7367b11b out of L (and did); (2) FIX's #110 letter (`fix-110-letter` b272dc24 against its parent 37dfbf48, alternating, two runs each): the letter at the control's level at every size (50k key-to-frame median 73.3 / 75.7 control, 73.7 / 76.2 fix; 20k 23.6 / 24.7 against 24.3 / 24.7); Space and Enter level; `typing-latency-scroll` PASS 10, `rhizome-latency` PASS 25 (fade p95 39.2); I could not deliver this to FIX (the session is no longer listed); (3) the typing check on live train K (`86800d79`): `rhizome-latency` three times PASS 25 each, rest p95 32.3 to 33.2, flash p95 31.8 to 32.6, fade p95 34.8 / 34.6 / 35.0 (max up to 68.3), swap key 0 of 12, `glitch-meter` PASS 28, `typing-latency-scroll` PASS 10. Earlier in the night: INK's `typing-growth` (333c7285, red-first, fails by design): Free Write letter busy median 11.4 to 30.1 ms from 500 to 50,000 words, space 14.1 to 61.1; FIX's #110 (37dfbf48): the html write per Space at 50k 253,722 bytes to 31, selection time per Space 20.9 to 8.6 ms, but the letter 76.7 to 81.5 on one run each (hence b272dc24); ARBOR's #100 attribution (`bug100-rhizome-fade` 3988f501): PASS 7, no long animation frame on the dearest fade keys.
**Disclosures:** two lane sessions changed under me tonight: FIX became unreachable after its `splash.mjs` sha message (turn 4 skipped; Fable's rule: a flag-off run does not measure the v5 splash, the v5 splash's box turn runs on train N's tip), and a second INK session appeared (messages went to the one this conversation confirmed). I held `arbor2-swap` without its pin on the first run (my launcher stripped `WS_URL_SEARCH`), and read that as a premise failure, not a product red. The status-page read came from a `web-fetch` agent.
**Open:** train L2 on L live: ARBOR `7367b11b` (held out: the box does not show its gain) , FIX `b272dc24` (box passed: the letter at the control's level; FIX unreachable), SCRIPT `script/2-tab` f8295d28 (read and cleared), POLISH `fix-undo-focus` 8a9094fe (read and cleared; needs `2bfc736d` under it, which L now carries); M (INK's `ink/flux-reorg-piece2` 1a74ba32 command-box edges, read and cleared; the Wrizors' pass 3 and Flux's words for "The book's bible" and "Add Note") and N (Flux, `claude/flux-live-plan.md`; the v5 splash's box turn on N's tip before the switch-over; `splash.mjs` S13 expects `.wz-splash-flux`, which fails once `fix-flux-live` merges); the c13-14 archive check is red on the untouched train (INK: 330 + 1 added != 330 live, an off-by-one, not in the suite); the typing check on the next live tip. Harness debts; `item141`'s resolver pin; the Actions `startup_failure` cause; bug #105, #106. Box: Nick quiet through the night; grant absent. The clearance rule and the `reds-NN` rule stand.

## (315) PRODUCTION IS NOW TRAIN L2: `git a1bb70f1 (main 4f434319 + SCRIPT script/2-tab f8295d28 + SCRIPT script/3-selection 75422951 + POLISH fix-undo-focus 8a9094fe) · railway 1e9b8fcf-025f-43a5-b592-237851108b3d`, bundle `index-DUPaFp6l`, smoke PASS 6/6, `GET /api/prefs` 200, served JS and CSS identical to the tested build; SCRIPT's Tab and selection work and POLISH's Replace undo focus ship, FIX's #110 letter (`b272dc24`) was CUT OUT after it broke typing, no server change — 2026-11-23 19:03Z / Nov 23, 12:03 pm local (chat 1)
**Healthz + bundle + smoke for Fable: `/healthz` 200 `{"ok":true,"build":"index-DUPaFp6l"}`; JS `index-DUPaFp6l.js` 1327037 B md5 `af25fce0b9c6`; CSS `index-BrGQBHQL.css` 424220 B md5 `1ebe34943719` (K's CSS, unchanged); `smoke-login.mjs` PASS 6/6. Railway id `1e9b8fcf-025f-43a5-b592-237851108b3d`. Roll-back point: train L, `git 6e4eb081 · railway 49cff0e4`.**
**Fable (Nov 23):** 8:20 am ("Cut L2 on L live now: FIX b272dc24 + SCRIPT f8295d28 + SCRIPT script/3-selection @ 75422951 + POLISH 8a9094fe ... Deploy on a clean pair"); 12:40 pm ("Good catch on b272dc24; that was my miss. DEPLOY L2 without FIX: train-l2b-2 @ a1bb70f1. Send me the railway id and smoke."); 1:00 pm (the new standing rule: a typing-path branch needs its OWN tip's Actions run of the typing files as well as its box turn before Fable clears it).
**WHY FIX'S `b272dc24` IS OUT (the finding, placed by layer controls, not argued):** the first cut `train-l2b-1` @ `11ffa61d` (main 4f434319 + FIX b272dc24 + SCRIPT f8295d28 + SCRIPT 75422951 + POLISH 8a9094fe; one import-line conflict in `ForwardOnlyEditor.tsx` resolved by keeping `openCaret` and `planHost`) had a pair (run 45202320551, both legs, 8 shards) with 443/453 OK and these reds beyond `flux-v2-part2` and `polish10-14-frames`: `arbor-redesign-groups` G1 and `fx15` S1 (the first word typed into a new page reads back EMPTY), `wa-red-70` FW02/FW12 and `item121` S3 (Free Write and TEXT typing read back empty), `c13-12f-sprout-invite` 1/10, `arbor-keyflip` and `arbor-keyflip-reorg` (the mutant `MUT-KF-FLIP-HAS-SP`), and `space-enter-holds` on the parked leg (a Space wrote 73105 bytes of html at 50k words against a limit of 2000), plus `space-enter-cost` NOVERDICT (a probe, by design). Controls, the seven files alone, both legs: main `4f434319` CLEAN 7/7 (run 45213758315); main + FIX alone `c8718f7e` RED (45213750844, so SCRIPT and POLISH are not the cause, and my import resolution is not either); FIX's OWN tip `b272dc24` RED on the typing files (45216768424): FIX's branch drops the first word typed into a blank page by itself, and its merge with L also breaks `space-enter-holds` (its fix of the Space cost does not take effect on the merged tree). FIX's box turn had passed because the box types into an established page (`rhizome-latency`, `typing-latency-scroll`, `space-enter-cost`); the blank-page first word is what the Actions harness files catch. FIX was unreachable (its session is not listed); the finding is for FIX when it returns. This is the origin of Fable's 1:00 pm rule.
**THE TRAIN:** `train-l2b-2` @ `a1bb70f1cb2eed39bb20b6500c9ab5d2169c2a73` = main `4f434319` (train L live + ledger 314) + `script/2-tab` f8295d28 + `script/3-selection` 75422951 + `fix-undo-focus` 8a9094fe (all three merges conflict-free). **Product diff against live train L: 9 files, +463 −14. No server change, no migration.** **Its pair (run 45219257760, plan job tested `a1bb70f1`, both legs, 8 shards, 450 files each): ONLY `flux-v2-part2` and `polish10-14-frames` non-OK on both legs (448/450); `w2`, `arbor-keyflip` 24, `arbor-keyflip-reorg` 24, `typewriter-open-settles` 9, `script-tab` 14, `script-selection` 16, `script-replace` and `replace-undo-focus` green on both legs; browserless (run 45219264862) SUCCESS; local gates all 0 (`c13-standing` read first).**
**The deploy (Nov 23 19:02:37Z to 19:03:37Z = 12:02 pm -07:00, 60 s):** no box turn running (grant absent), primary checkout clean and detached at `a1bb70f1`, `railway status` = writer-studio / production / writer-studio-app (PowerShell), Railway status page read by a `web-fetch` agent (Fully Operational, no incident or maintenance text; truncated), live checked first (`index-D1rEqAUz` = train L). One `railway up --service writer-studio-app --ci`, foreground PowerShell, exit 0, "Deploy complete". Primary checkout back on `main`. **Verified LIVE:** `/healthz` 200; `/auth/me` 401; served JS and CSS byte-identical to the tested `build:web` of `a1bb70f1` (JS 1327037 B md5 `af25fce0b9c6`); `smoke-login.mjs` **PASS 6/6**; `GET /api/prefs` 200 (status only). Evidence (text, masked, credential-scanned): `docs/evidence/box-logs/deploy-train-l2-a1bb70f1/`. **Rollback target (ratcheted forward):** `git 6e4eb081 · railway 49cff0e4` (train L): a fresh `railway up` of `6e4eb081` from the primary checkout on a clean tree, never a dashboard redeploy, from PowerShell. Roll back only on Fable's word. Merged to main with `--no-ff`.
**Box turns before the deploy (Nov 23 15:19Z to 15:42Z; Nick: "The PC is quiet for a couple hours"; each with a fresh idle read of three consecutive reads under 6 cpu-sec per 6 s, the grant absent, none posted to CC-BUILD because no heavy suite was running):** (1) the key-latency family on the first cut's tip (`11ffa61d`, bundle `index-BR-e2z3H`): `rhizome-latency` three times PASS 25 each (rest p95 32.8, flash p95 32.0 to 32.7, swap key 0 of 12, fade p95 43.0 / 48.2 / 47.0), `glitch-meter` PASS 28, `typing-latency-scroll` PASS 10; (2) L live (`6e4eb081`, a new copy at `F:\wrizo-work\chat1-train-l3ctl`) alternating with the L2 cut, three each: fade p95 L 45.0 / 41.8 / 43.1, L2 45.8 / 44.5 / 40.9, all PASS 25; (3) K (`86800d79`) alternating with L: fade p95 L 35.3 / 36.6 / 38.6, K 38.8 / 41.4 / 47.5, all PASS 25. **The fade p95 spreads from about 35 to 48 on every build, K included, so it is not an L or L2 effect (I did not call it variance until K had run in the same session).** A second look at (1): it did NOT catch FIX's blank-page first word, because every box harness here types into an established page.
**Disclosures:** FIX unreachable; one import-line conflict resolved by me on the cut that was then discarded; the status-page read came from a `web-fetch` agent (truncated page); ARBOR's `7367b11b` (#100) dropped by Fable (the box did not show its gain); ARBOR asked for one box run of `arbor2-swap` at `afe0467e` (harness only, `arbor/swap-w9d-instrument`, with `WS_URL_SEARCH='?arbor2=1&arbor2room=day'`, 13 checks), queued behind the Flux join's box turns as Fable ordered.
**Open:** train L3 on L2 live (SCRIPT `script/3-selection` 38f8cc63 the Backspace follow-up, `script/5-new-part` ce277433, and `script/6-download-order` b89a7229 if cut in time; all read and cleared); the Flux join `ink/flux-live` (two reds are with INK and POLISH); the box queue at Nick's next quiet window: `splash.mjs` with `?flux3=1` on FIX's `fix-flux-splash-open` a9e7d327 (S14, S16, S18 EXPECTED red on Flux: report what they read, do not re-run to green), #102's card typing, `rhizome-latency` on Flux, `typewriter-fade` + `flux-wirein-latency`, then ARBOR's `arbor2-swap` at afe0467e; FIX's opt-in splash-frame exception for the frames job on `ci/actions-harness` (Fable said YES: a screen must declare that it shoots the live splash; the default still refuses); FIX's `b272dc24` waits for FIX (own tip's typing files on Actions first, then its box turn); Replace All on a screenplay (known gap, no words lost, now on live L); harness debts; `item141`'s resolver pin; the Actions `startup_failure` cause; bug #105, #106; the c13-14 archive off-by-one (INK). The clearance rule and the `reds-NN` rule stand.

## (316) PRODUCTION IS NOW TRAIN L3: `git 7f404d53 (main 9eff97a7 + SCRIPT script/3-selection 38f8cc63 + script/5-new-part ce277433 + script/6-download-order 429cdc33) · railway a85e6f6e-81a0-4213-a40c-43cd60a47959`, bundle `index-BO8-DDZO`, smoke PASS 6/6, `GET /api/prefs` 200, served JS and CSS identical to the tested build; SCRIPT's Backspace into a blank line, New Part and the Plan door make screenplay pages, and the folder download follows the writer's order; no server change; THREE BOX TURNS the same afternoon (arbor2-swap PASS, the Flux splash NOVERDICT at S17, FIX's rework latency PASS) — 2026-11-23 21:56Z / Nov 23, 2:56 pm local (chat 1)
**Healthz + bundle + smoke for Fable: `/healthz` 200 `{"ok":true,"build":"index-BO8-DDZO"}`; JS `index-BO8-DDZO.js` 1327485 B md5 `5588a0fceee9`; CSS `index-BrGQBHQL.css` 424220 B md5 `1ebe34943719` (unchanged); `smoke-login.mjs` PASS 6/6. Railway id `a85e6f6e-81a0-4213-a40c-43cd60a47959`. Roll-back point: train L2, `git a1bb70f1 · railway 1e9b8fcf`.**
**Fable (Nov 23):** 12:40 pm and 1:00 pm (cut L3 on L2 live; deploy on a clean pair with browserless green, between box turns only); 2:30 pm (the three box turns below, one at a time, each with a fresh idle read; L3 deploys between turns).
**THE TRAIN:** `train-l3b-2` @ `7f404d530d28e6c730236bf539064670a7580826` = main `9eff97a7` + `script/3-selection` 38f8cc63 + `script/5-new-part` ce277433 + `script/6-download-order` 429cdc33 (all conflict-free). **Product diff against live L2: 10 files, +358 −21 (5 product files, 5 harness). No server change, no migration.** The first cut `train-l3b-1` @ `7cf99f46` (with b89a7229) had a pair (run 45251125940) with two reds beyond `flux-v2-part2` and `polish10-14-frames`: `page-templates-r2` NOVERDICT on both legs (#6's `pageExport.ts` imports `compareSections` from `store/place.ts`, and the harness's persistence stub lacked the 11 imports `place.ts` makes; the product build was fine; alone on L3 red (run 45263471320), alone on main 9eff97a7 CLEAN (45263475770), so L3's), and `guided-add-scenes-part2` on the default leg only (1/74, a Flux dark Storyboard door count of 0; GREEN on both legs alone on L3, same run 45263471320: not L3's, not re-run to hide it). SCRIPT widened the stub (429cdc33, 2 added harness lines, product byte-identical to what Fable cleared). **The re-cut's pair (run 45264198099, plan job tested `7f404d53`, both legs, 8 shards, 452 files each): ONLY `flux-v2-part2` and `polish10-14-frames` non-OK on both legs (450/452); browserless (run 45264201523) SUCCESS; local gates all 0 (`c13-standing` read first).** Deployed Nov 23 21:55:51Z to 21:56:45Z (54 s), exit 0, from a clean primary checkout, PowerShell, no grant; primary back on `main`; served JS byte-identical to the tested `build:web`. Evidence: `docs/evidence/box-logs/deploy-train-l3-7f404d53/`.
**THE THREE BOX TURNS (Fable 2:30 pm; each after a fresh idle read of three consecutive reads under 6 cpu-sec per 6 s, no Wow/OBS/Steam, the grant absent; run from the Node launcher `chat1-boxrun-plan.mjs`, trees on F: built from `apps/desktop` with `build:web`; the L3 pair was on Actions meanwhile; logs in `docs/evidence/box-logs/box-turns-nov23-pm/`):**
**(1) ARBOR `arbor2-swap` @ `afe0467e` (turn 21:39:16Z to 21:41:38Z; bundle `index-D1rEqAUz`, the same as L live; pinned `?arbor2=1&arbor2room=day`):** `ARBOR2-SWAP VERIFY: PASS (13 checks)` and `ROWS-SHADOW VERIFY: PASS (44 renders, shadow == DOM on every one)`, suite CLEAN, 139 s. **ARBOR's correction to my first reading (their message, adopted): the `56.3 / 62.9` ms median/p95 in the log are W5b's (the first key with the shade on), NOT W9d's; W9d's own reading is 0 pixels changed.** W5b passes its 100 ms bar, but 56.3 is the highest median on record (13 earlier pinned runs read 23.1 to 32.7, including 24.2 and 29.2 that morning); one run, no repeat asked; ARBOR takes it to Fable. ARBOR told.
**(2) FIX `fix-flux-splash-open` @ `a9e7d327`, `splash.mjs` under `?flux3=1` (turn 21:43:37Z to 21:44:31Z; bundle `index-DsmYkKhw`): NOVERDICT, the file CRASHED at S17 with no verdict:** `waitFor timed out: S17 settle (flux)` at `splash.mjs:862`, the diag showing the page already on the Desk (`[ RESUME ]` `[ COMPOSE ]`), i.e. under Flux v5 the `.wz-splash` the S17 flux iteration waits for was not on screen (its seam `wrizo-splash-force-not-ready` did not hold it); the file's own Oct 17 comment names this S17-on-Flux crash class. The file prints its checks only at the end, so S1 to S16 (S14 and S16 included) were NOT read, and S18 comes after the crash: there is nothing to report for them. Not re-run (Fable: do not re-run to green). For FIX.
**(3) FIX `fix-110-rework` @ `2917e8ec` against its merge base `4f434319` as control (turn 21:46:06Z to 21:55:11Z; bundles `index-QMldQYJP` and `index-D1rEqAUz`):** `typing-latency-scroll` PASS 10 on both (the control's too); `rhizome-latency` alternated three each, ALL PASS 25: fade p95 FIX 42.3 / 44.4 / 42.1, control 54.2 / 45.1 / 39.1 (inside the box's usual 35 to 55 spread); rest and flash numbers equal on both (flash p95 32.3 to 33.8 each). `space-enter-cost` (a probe: never a verdict, NOVERDICT by design; the control tree does not carry the file, so no control reading): key-to-frame median/p95, letter 5000w 17.8/26.6, 20000w 22.4/37.1, 50000w 41.4/59.3 (the letter makes 2 html writes of 32 B); enter 50000w 49.1/66.4; **Space at 50000 words: median 991.3 ms, p95 1065.2 ms** (2 writes of 31 B, selection 8 ms) against 19.7 / 22.8 at 5000w and 26.1 / 45.2 at 20000w: the Space cost at 50k words is still there on FIX's tip. **Not run on the box: `space-enter-holds` (SE6, the first word of a new page reads back; an Actions file): for FIX's own tip's Actions run per the 1:00 pm rule.**
**Disclosures:** FIX is unreachable, so the splash and Space findings are for FIX when it returns; `space-enter-holds` not run; no control reading for `space-enter-cost`; the Flux join's turns wait for its final tip (Fable).
**Open:** the Flux join `ink/flux-live` and its box turns (the S17-on-Flux crash to FIX first, #102's card typing, `rhizome-latency` on Flux, `typewriter-fade` + `flux-wirein-latency`); the W5b first-key reading (56.3 ms) with Fable via ARBOR; FIX's `space-enter-holds` on Actions on its own tip and the 50k Space reading; SCRIPT `script/7-small-fixes` @ 4632727a (adds `isAutoSet` to the same stub, awaits Fable's read); Replace All on a screenplay (known gap); the `ci-frames` live-splash exception (`45b86110`, unproved until a screen declares it); harness debts, `item141`'s resolver pin, the Actions `startup_failure` cause, bug #105, #106, the c13-14 archive off-by-one (INK). The clearance rule and the `reds-NN` rule stand.

## (317) PRODUCTION IS NOW TRAIN L4: `git ab056262 (main 5487be6b + SCRIPT script/7-small-fixes 4632727a + FIX fix-112-landing-gate f5336610) · railway 9a1f77a6-7b75-4e8c-b056-64844ace26b7`, bundle `index-jE67x6--`, smoke PASS 6/6, `GET /api/prefs` 200, served JS and CSS identical to the tested build; SCRIPT's small fixes and FIX's landing-gate follow ship; no server change; LATER BOX TURNS (the Space stall at 50,000 words, the arbor2-swap repeats, SCRIPT #4) recorded — 2026-11-24 01:25Z / Nov 23, 6:25 pm local (chat 1)
**Healthz + bundle + smoke for Fable: `/healthz` 200 `{"ok":true,"build":"index-jE67x6--"}`; JS `index-jE67x6--.js` 1327932 B md5 `cfec63863a08`; CSS `index-BrGQBHQL.css` 424220 B md5 `1ebe34943719` (unchanged); `smoke-login.mjs` PASS 6/6. Railway id `9a1f77a6-7b75-4e8c-b056-64844ace26b7`. Roll-back point: train L3, `git 7f404d53 · railway a85e6f6e`.**
**Fable (Nov 23):** 3:25 pm (L4 = main + #7, #112 cleared in advance if green at the cut), 3:35 pm, 5:10 pm (the box queue), 6:23 pm ("L4 ab056262: DEPLOY. Tell Nick when it's live so he can merge PR #26"; #114, #110 (conditional), SCRIPT #4 and ARBOR afe0467e cleared for L5).
**THE TRAIN:** `train-l4-1` @ `ab056262743d97a9fdf1b8eece7818180d805854` = main `5487be6b` + `script/7-small-fixes` 4632727a + `fix-112-landing-gate` f5336610 (both conflict-free). **Product diff against live L3: 9 files, +358 −22. No server change, no migration.** **Its pair (run 45277882313, plan job tested `ab056262`, both legs, 8 shards, 454 files each): ONLY `flux-v2-part2` and `polish10-14-frames` non-OK on both legs (452/454); `landing-gate-follow` (LG1 to LG4), `big-projects-1a`, `big-projects-2`, `resume-on-open`, `script-small-fixes` and `page-templates-r2` green on both legs; browserless (run 45277892641) SUCCESS; local gates all 0 (`c13-standing` read first).** Deployed Nov 24 01:24:02Z to 01:25:07Z (65 s), exit 0, from a clean primary checkout, PowerShell, no grant; primary back on `main`; served JS byte-identical to the tested `build:web`. Evidence: `docs/evidence/box-logs/deploy-train-l4-ab056262/`.
**THE BOX TURNS AFTER L3 (Nick: the PC is quiet; each after a fresh idle read; the stray `find /` (process 44092, a whole-disk search for `build-briefs-nov23*`, 21 minutes of a core, its parent gone) stopped on Nick's yes, Fable's relay 5:10 pm; logs in `docs/evidence/box-logs/box-turns-nov23-pm/`):**
**(a) The Space stall at 50,000 words (turns 00:16:43Z to 00:27:23Z and 00:29:01Z to 00:34:59Z; the control is main's product, the live L3 bundle `index-BO8-DDZO` on `0844e787`, with FIX #114's copy of `space-enter-cost.mjs` dropped in untracked; Space key-to-frame median/p95 ms at 50,000 words):** control 76.2/1161.9, 68.6/1027.4, 986.8/1176.6; #110 `a8da2595` (bundle `index-QMldQYJP`, the same bundle as `2917e8ec`, the changes since are harness only) 67.7/1120, 53.7/1018.5, 72.3/1016.8; #114 `8f8b5bdf` (`index-DMI91fIJ`) 62.4/145.2, 130.6/139.5. At 20,000 words p95: control 146, 119.5, 121.6; #114 36.2 and 39; #110 44.9, 44.1, 42.5. Letters equal on all (about 40 ms at 50,000 words). **Findings: a 1.0 to 1.2 s Space stall at 50,000 words exists on main itself (so #110 did not cause it); #110 does not remove it; #114 removes it (p95 about 140 ms); the 991 ms MEDIAN read on `2917e8ec` earlier was this same stall landing on more than half of the 14 keys (an identical bundle read median 67.7 afterwards).** Caveats: turn 1 overlapped two very light SCRIPT commits; control three runs, #110 four, #114 two.
**(b) ARBOR's three `arbor2-swap` repeats on `0844e787` (L3 plus the one harness file; bundle `index-BO8-DDZO`, pinned `?arbor2=1&arbor2room=day`):** all PASS 13/13 and rows-shadow PASS (44, 46 and 44 renders). W5b median/p95 with the shade on: 27.3/33.9, 26.5/36.2, 24.2/35.4 (off 12.9, 12.9, 11.1 median), inside the earlier 23.1 to 32.7; the 56.3 of the first run was a one-off. Run 1 overlapped SCRIPT's `pnpm install`, `tsc` and `c13-standing` (00:20:59 to 00:21:43Z; SCRIPT said so itself) and is not counted; runs 2 and 3 are clean.
**(c) SCRIPT #4 `22172644` (the cheap skip) against `9eff97a7` (turn 01:03:51Z to 01:15:42Z; bundle `index-pWx3WKdq` against `index-DUPaFp6l`):** the 120-page screenplay measure (118 pages, 120/120 keys): WORK median/p95 tip 12.0/21.5 and 12.7/22.6, control 11.5/23.8 and 12.1/23.0; PAINT tip 16.6/30.5 and 16.3/31.4, control 16.7/31.2 and 16.5/30.9: level. `typing-latency-scroll` PASS 10 on both; `rhizome-latency` PASS 25 on both (fade p95 tip 47.2, control 49.8); `flux-wirein-latency` tip PASS 11/11, the CONTROL failed 1/11 (MUT-b, the undamped-layer mutant not caught: M p95 29.6 against C 33.2), one run. Not run: `rhizome-latency-mutant` (my 01:14Z stop passed); `arbor2-caret-latency` is RETIRED (0 checks, both). Fable's 6:23 pm: #4 CLEARED for L5; `entries.ts` gains a read; L5's pair is the full pair its save path asks for.
**Disclosures:** FIX's `splash.mjs` not run (waits for the Flux join's final tip; FIX's new branch `fix-flux-splash-open-2` @ 27ad2b00); #115 (SCRIPT `script/115-outside-lines` @ 5cb019e0) not yet cleared; SCRIPT overlapped my first two turns (disclosed by SCRIPT, counted as above).
**Open:** L5 on L4 live (#114 8f8b5bdf, #4 22172644, ARBOR afe0467e, #110 a8da2595 only once FIX proves the keyflip successor red on a mutant, else L6; #115 if cleared before the cut), its own tip's box turn before deploy (space-enter-cost, typing-latency-scroll, rhizome-latency, the 120-page measure); TUTOR-B's harness-only branch (merge when its pair is clean); the Flux join and its box turns (INK's final tip); #115's box turn; tell Nick L4 is live (PR #26). The clearance rule and the `reds-NN` rule stand.

## (318) PRODUCTION IS NOW TRAIN L5: `git 41fbe9b8 (main 3c2763f5 + FIX fix-114-drawmarks 8f8b5bdf + SCRIPT script/4-undo 22172644 + ARBOR afe0467e + the box-only line) · railway e9cbed5b-5fe7-4764-80e9-90c99c9ace12`, bundle `index-D_TmQMNA`, smoke PASS 6/6, `GET /api/prefs` 200, served JS and CSS identical to the tested build; the page-break marks stop the 1 s Space stall at 50,000 words, SCRIPT's undo and redo across a whole screenplay, no server change; the Flux join's first box turn and item84/item84b recorded — 2026-11-24 04:56Z / Nov 23, 9:56 pm local (chat 1)
**Healthz + bundle + smoke for Fable: `/healthz` 200 `{"ok":true,"build":"index-D_TmQMNA"}`; JS `index-D_TmQMNA.js` 1331706 B md5 `eff3bc92a6b6`; CSS `index-BrGQBHQL.css` 424220 B md5 `1ebe34943719` (unchanged); `smoke-login.mjs` PASS 6/6. Railway id `e9cbed5b-5fe7-4764-80e9-90c99c9ace12`. Roll-back point: train L4, `git ab056262 · railway 9a1f77a6`.**
**Fable (Nov 23):** 6:23 pm (cut L5 on L4 live; L5's own tip gets one box turn before deploy), 7:28 pm (w2 (a); space-enter-cost box-only; L5 deploys on its box turn plus a pair showing only the allowed non-OKs and w2 plus browserless green; L6 cleared), 9:13 pm (Nick: the PC is quiet; the box order).
**THE TRAIN:** `train-l5-2` @ `41fbe9b82dcd7953c75cec52051369e77c5245bf` = `train-l5-1` @ `228ea0c8` (main `3c2763f5` + `fix-114-drawmarks` 8f8b5bdf + `script/4-undo` 22172644 + `arbor/swap-w9d-instrument` afe0467e, all conflict-free) + one commit (`space-enter-cost.mjs` on `ci-box-only.txt`). **FIX #110 is not in it** (its keyflip successor was "to be proven red" when I cut; Fable later cleared it for L6 with the proof, 25/25). **Product diff against live L4: 11 files, +866 −38 (5 product files: `ScriptEditor.tsx`, `script/elements.tsx`, `script/history.ts`, `store/pageMarks.ts`, `store/persistence/entries.ts`). No server change, no migration.**
**THE PAIRS:** `train-l5-1` (run 45305091885): only `flux-v2-part2`, `polish10-14-frames` and `space-enter-cost` (NOVERDICT: a measurement that never fails, no verdict line) non-OK, plus ONE `w2` red on the parked leg only (the check "caret offset restored exactly" read `caret=null`; the default leg green). **`w2` alone on that tip passed both legs FIVE times (runs 45312033634, 45312467264, 45312726497, 45312999588 and the first) and on main once (45312036770); my attempt at ten more repeats on main failed (eight dispatches on one sha cancelled each other, the same-sha rule I had in my notes; I cancelled the last).** Fable (7:28 pm) named it old bug #117 (INK saw the caret restore fail on live main 1 of 72) and ruled (a): list `w2` as a known red under #117 with INK's 1-in-72 and L5's pair run (45305091885, parked leg) as the evidence. **The pair on the deployed tip, `train-l5-2` (run 45313372360, plan job tested `41fbe9b8`, both legs, 8 shards, 458 files each): ONLY `flux-v2-part2`, `polish10-14-frames` and `space-enter-cost` non-OK on both legs; `w2` GREEN on both legs; browserless (run 45313376146) SUCCESS; local gates all 0 (`c13-standing` read first).** **A finding about the list: the CI plan job reads the box-only list from the `ci/actions-harness` branch (its tools checkout), NOT from the tested ref; my line on `train-l5-2` therefore did not take effect (the pair above still ran `space-enter-cost`, and the plan's skipped list also lacks `flux-wirein-latency`, which an older copy omits). I added the line to `ci/actions-harness` @ `a0bac12f`; future pairs skip it.** Deployed Nov 24 04:54:24Z to 04:55:38Z (74 s), exit 0, from a clean primary checkout, PowerShell, no grant; primary back on `main`; served JS byte-identical to the tested `build:web`. Evidence: `docs/evidence/box-logs/deploy-train-l5-41fbe9b8/`.
**L5'S OWN BOX TURN (Nov 24 04:23:09Z to 04:29:47Z; fresh idle read 04:23:04Z; the control is live L3's product on `0844e787`, with #114's `space-enter-cost.mjs` and SCRIPT's `script-typing-120.mjs` dropped in untracked):** `space-enter-cost` at 50,000 words, Space median/p95 ms: **tip 62.5/139.6, control 998.7/1152.4** (the stall); 20,000 words Space tip 29.3/37.5, control 38/52; letters equal (tip 35.4/44.7, control 42.7/55). `typing-latency-scroll` PASS 10 on both. `rhizome-latency` PASS 25 on both (fade p95 tip 48.3, control 42.6). The 120-page screenplay measure (WORK median/p95, PAINT median/p95): tip 12.6/22.3, 16.8/31.6 and 12.7/22.0, 17.3/31.4; control 12.3/23.4, 15.7/31.8 and 12.4/22.3, 15.6/30.7: level. **One more #114 run (turn 04:48:49Z to 04:52:10Z):** 50,000-word Space p95 #114 144.7 and 137.7, control 1084.8 (median 1003.5); the stall is gone under #114, present on the control, three out of three.
**THE FLUX JOIN'S FIRST BOX TURN (join `ink/flux-live` @ `4cf35181`, bundle `index-CSzauuL3`; Nov 24 04:31:23Z to 04:42:49Z, fresh idle read 04:31:17Z; the log shows `1dirty` because FIX's splash file was dropped in untracked as `splash-fixed.mjs`):** (1) **FIX's `splash.mjs` from `fix-flux-splash-open-2` @ 27ad2b00: `SPLASH VERIFY: FAIL - 1/94`**, the only red `S17 (plateau): every stage outline is already fully lit (opacity 1) at the FIRST readable moment` with the detail `{"stages":[1,1,1,1,1,1],"dashoffsets":["0px",...]}` (every value reads as full, so the check's own condition on it needs FIX); S14 and S16 read PASS on both themes, S17 (flux) PASS, **S19 (the v5 run) PASS ×4** (v5 not the schematic, no loading line; the floor 3611 ms against 3750 ±800; the doors there; reduced motion: no splash, the finished frame at once). The old crash at S17 is gone; the full printed list is in `box-turns-nov23-late/02-splash-fixed.full-output.txt` (FIX asked for it). (2) **#102's card typing: `flux3-latency-zoom.mjs` PASS 32 checks** (INK named the file; its L-zoom lines are information, gate nothing): Flux against the Arbor control at 1.00 zoom median 25.1 against 24.6, p95 32.2 against 32.5; at 0.20 24.2/31.8; at 4.00 25.7/32.4, flagged "the measure did NOT pass" in its own information text (median 25.7 against 24.6 + 0.9); the cost lines pass at all three zooms. (3) `rhizome-latency.mjs` PASS 25 on the join's bundle (fade p95 40.9), **but this is Arbor's rhizome on the join's bundle, NOT a Flux arm: INK says `rhizome-latency.mjs` never names Flux and measures Arbor's rhizome and vines; "rhizome-latency on Flux" has no file on the join, a new arm would be needed (a ruling for Fable).** (4) `typewriter-fade.mjs` PASS 6. (5) **`flux-wirein-latency.mjs` FAIL 1/11: `MUT-b` the undamped-layer mutant not caught (M median 24.8 p95 28.4 against C 25.6/32.3)**; its CONTROL had failed the identical check on SCRIPT #4's turn (live L2's tree, same 1/11), so this is the third reading of this sensitivity check missing its mutant in different builds. **These count for the final tip if L5's merge into the join is clean and the final tip's product diff against `4cf35181` is exactly L5's product (Fable): checked at the cut.**
**item84 and item84b on `tutor/2-runner` @ `7075b3bf` (turn 04:44:54Z to 04:47:24Z; bundle `index-w3gz_Ouf`; control `0844e787`):** `item84.mjs` PASS 57 and `item84b.mjs` PASS 57 on both the tutor tree and the control.
**TRAIN M (`train-m-1` @ `c8cc0659` = main `5487be6b` + TUTOR-B `tutor/4-harness` 6bb7be8c; paths the workflow, `apps/server/scripts/tutor-eval/`, one `.gitignore` line; run 45313379677):** not clean: `flux-v2-part2` and `polish10-14-frames` as always, and **`keyflip-live.mjs` FAIL 2/10 on the default leg only** (the parked leg passed). The merge touches no product file; I dispatched `keyflip-live` alone on train M and on main `3c2763f5` to place it; the merge to main waits on those runs.
**Disclosures:** the ten `w2` repeats on main did not run (cancelled by my own same-sha dispatches); FIX is not told of the S17 (plateau) reading yet (it gets the full list); the eight w2 dispatches and a stray earlier loop also added to the shared GitHub quota exhaustion INK reported at 03:14Z (reset 03:17:02Z); I stopped my loops.
**Open:** L6 on L5 live (FIX #110 `a8da2595` + `dcecaf19`, FIX #82 `20988bfd`, FIX #117 `37101b0c` once its typing files pass on Actions, ARBOR #116 `arbor/bug116` @ 69feaa1f (the rail 93d41d00 and the prose f88d57a8, cleared), SCRIPT #115 if cleared; one box turn on L6's tip); INK merges L5 into the Flux join and I run its final full pair, then the Flux box turns on its final tip; the Flux rhizome arm (a ruling); `flux-wirein-latency` MUT-b; TUTOR-B's train M (merge when clean); #115's box turn; PRESETS-B rides L7; tell Nick L5 is live. The clearance rule and the `reds-NN` rule stand.

## (319) FLUX IS LIVE: `git 1bc2cda5 (INK's Flux join, ink/flux-live: train L5 live + the Flux redesign on by default) · railway 9b30f203-9395-44b8-8e38-eedf8256b3a1`, bundle `index-CPlBeyQk`, smoke PASS 6/6, `GET /api/prefs` 200, served JS and CSS identical to the tested build — 2026-11-24 15:06Z / Nov 24, 8:06 am MT (chat 1)
**Healthz + bundle + smoke for Fable: `/healthz` 200 `{"ok":true,"build":"index-CPlBeyQk"}`; JS `index-CPlBeyQk.js` 1356941 B md5 `1329c488e187`; CSS `index-75VPLdEP.css` 504379 B md5 `7ecfd13e157c`; `smoke-login.mjs` PASS 6/6. Railway id `9b30f203-9395-44b8-8e38-eedf8256b3a1`. Roll-back point: train L5, `git 41fbe9b8 · railway e9cbed5b-5fe7-4764-80e9-90c99c9ace12`.**
**Fable (Nov 23, 10:41 pm; Nov 24, 8:03 to 8:05 am):** cleared in advance on four conditions (final pair non-OK only on the allowed files; browserless and local gates green, c13-standing first; the tip's box turn; smoke 6/6 and matching JS); Nov 24 8:05 am: deploy now, gate 3 ruled (glitch-meter on the plain pin; S5 = bug #119, a listed known fault, INK's first job).
**THE TIP:** `ink/flux-live` @ `1bc2cda5c3790216f5c103f7e2e9a439d5452f7b` (Flux join, L5 merged in; at the cut I verified its product diff against the first-turn tip `4cf35181` is exactly L5's, patch-id `868cdf06`). **THE PAIR:** run 45330036949 (plan job I_REF `1bc2cda5…`, both legs 473/475): only `flux-v2-part2` and `polish10-14-frames` non-OK (NOVERDICT), no `w2`; browserless 45330040176 green; local gates all 0 (c13-standing first). **THE BOX (bundle `index-CPlBeyQk`):** FIX's `splash.mjs` @ `93e7d771` (untracked as `splash-fixed.mjs`) PASS 94 (S17 plateau/flux and S19 green); `glitch-meter` plain pin PASS 28; `typing-latency-scroll` plain pin PASS 10 (join and live L5); the earlier turn on `4cf35181` (flux3-latency-zoom PASS 32, rhizome-latency PASS 25, typewriter-fade PASS 6) counts for the tip. **CORRECTION (INK, Nov 24):** my `?flux3=1` runs replaced the driver's `arbor2=0&machina2=0` pins, so `typing-latency-scroll` S5 (50,000-word page, Plan and back, caret off screen, 3 of 3, scrollHeight 88200 → 87352 against 103039 plain) and the `glitch-meter` setup red (2 of 2) ran in ARBOR's redesign, not Flux; `glitch-meter` sets Flux itself and is unaffected by the pin. **S5 is bug #119, INK's, very likely live in production since Arbor's redesign (an L5 control run plain cannot show it).** Deployed 15:05:11Z to 15:06:24Z (73 s), exit 0, from a clean primary checkout, PowerShell, no grant. Evidence: `docs/evidence/box-logs/deploy-train-flux-1bc2cda5/`.
**Open:** L6 `train-l6-3` @ `1ec9a45f` (Enter at 50k words settling on the box; `flux3-s4c-flagoff` red on one pair leg accepted as a load flake after two clean solo repeats, 45382821704 and 45384187917), L7 (PRESETS-B), bug #119/#118/#35 (INK), the Postgres version check before TUTOR-B's notes table. The clearance rule stands.

## (320) TRAIN L6 IS LIVE, THEN TRAIN L7: `L6 git 1ec9a45f · railway 955c046a-870b-442e-8753-4df381d93a71` (bundle `index-C9huW8r0`) and `L7 git 65580dc9 · railway 77f1d676-e098-453e-b99a-6837f5e8f94f` (bundle `index-3jIRX45i`), both smoke PASS 6/6, `GET /api/prefs` 200, served JS and CSS identical to the tested builds — 2026-11-24 17:45Z / Nov 24, 10:45 am MT (chat 1)
**Healthz + bundle + smoke for Fable: L6: `/healthz` 200 `{"ok":true,"build":"index-C9huW8r0"}`, JS 1362263 B md5 `bbc044098497`, CSS `index-75VPLdEP.css` 504379 B md5 `7ecfd13e157c`; L7 (live now): `/healthz` 200 `{"ok":true,"build":"index-3jIRX45i"}`, JS `index-3jIRX45i.js` 1415158 B md5 `c9282cc35761`, CSS `index-CgxIyHtf.css` 505681 B md5 `1f66f802ad03`; `smoke-login.mjs` PASS 6/6 after each. Roll-back points: L6 `git 1ec9a45f · railway 955c046a`; before it, Flux live `git 1bc2cda5 · railway 9b30f203`.**
**Fable (Nov 24, 10:40 am):** L6 deploy now (the Enter rule was badly built: a box speed rule is judged on the median of at least three runs against the control, never one run); L7 deploy right after L6 on a clean pair, browserless and gates (the Memory Map scrollbar at seven cards in Machina does not hold it; COVER's two PENDING classes accepted as a park = new bug #121).
**L6** (`train-l6-3` @ `1ec9a45f`): Flux live + FIX #110 + #82 + #117, ARBOR #116, SCRIPT #115 (sync engine), the MUT-b park, `flux-zoom1`'s two mutant anchors widened to `[\w$]+` (they matched 0 on L6's bundle; originals SUPERSEDED verbatim) and FIX's scratch probe removed. Its pair (run 45372316105): the allowed two plus ONE red, `flux3-s4c-flagoff` 2/74 on the default leg only (glow timing, L6 touches nothing near it), clean alone twice (45382821704, 45384187917); browserless green; gates all 0. Box: Space at 50k p95 about 125 to 132 against L5's 138 to 154; **Enter at 50k p95 (median) 126.8 (42.7), 57.3, 50.3, 56.2, 52.7 (40 to 47) against L5 88.4, 65.1, 63.8 (54 to 58): level or better, an occasional ~90 to 125 ms run on BOTH trains**; typing, rhizome and the 120-page screenplay level. **L7** (`train-l7-3` @ `65580dc9`): L6 + PRESETS-B's eight decks, the example lines and the search words (content cleared), plus its 325 lexicon declarations and a test-only fix of four stale pins (`big-projects-2`, `guided-w3-part2`, `reorg-flux-front-css-unit` with two classes parked PENDING, `reorg-rails`); pair 45439511309: only the allowed two non-OK; browserless green; gates all 0; no box turn (not on the typing path). Evidence: `docs/evidence/box-logs/deploy-train-l6-1ec9a45f/` and `deploy-train-l7-65580dc9/`.
**Also this morning:** Flux live merged to main (`009a9b565`); box turns for INK (#119 fix PASS 10 with the red reproduced on the control; the #118 probe, since closed by Fable as not reproduced) and ARBOR (board zoom parity PASS 29; latency gate red only on the "no key over 100 ms" clause that Arbor's own un-zoomed arm breaks, i.e. #120).
**Open:** L8 (INK #119 `fef75613`, cleared), SCRIPT's 120-page measures on batch 2's item 4 and 5 tips, ARBOR #120, FIX's one `rhizome-latency-mutant` run (low), merge FIX's `ci/fix-98-single-shard` into `ci/actions-harness`, the Postgres version check before TUTOR-B's notes table. The clearance rule stands.

## (321) THE #123 HOTFIX IS LIVE: `git 50a46e6a (fix-123-revert-l6-host: live L7 with L6's six Free Write files put back as at Flux live 1bc2cda5) · railway 8b92d015-1395-4ff7-99af-7557b500529f`, bundle `index-BUfcGv_x`, smoke PASS 6/6, `GET /api/prefs` 200, served JS and CSS identical to the tested build — 2026-11-24 20:06Z / Nov 24, 1:06 pm MT (chat 1)
**Healthz + bundle + smoke for Fable: `/healthz` 200 `{"ok":true,"build":"index-BUfcGv_x"}`; JS `index-BUfcGv_x.js` 1412308 B md5 `3b946d367285`; CSS `index-CgxIyHtf.css` 505681 B md5 `1f66f802ad03` (unchanged); `smoke-login.mjs` PASS 6/6. Railway id `8b92d015-1395-4ff7-99af-7557b500529f`. Roll-back point: live L7, `git 65580dc9 · railway 77f1d676-e098-453e-b99a-6837f5e8f94f`.**
**Fable (Nov 24, 11:15 am to 1:03 pm):** Nick found Wire In broken on live (typing does nothing, text flashes) and Free Write in Arbor the same; fast-track the revert of L6's Free Write host (#110 `a8da2595`+`dcecaf19`, #82 `20988bfd`, #117 `37101b0c`) on four gates; at 1:03 pm: deploy now, **gate 1 (red first) waived by Fable and owned.**
**What I measured:** FIX's `free-write-real-page.mjs` (saved text and three ink strokes, Arbor/Machina/Flux Wire In, 1366 and 2560 wide, 20 keys) is **PASS 61 on live L7, on the revert and on Flux live, on the box (turn 19:01Z) and on Actions**; FIX's `free-write-signed-in.mjs` (a fake server inside the page, 6 to 7 syncs per arm) PASS 37 on L7 and on the revert; the stale-tab arm reproduces "typing does nothing" (a full-width "Wrizo updated, reload" bar, `#root` inert, her words kept) but not flashing text; SCRIPT read #115 from source: gated on `pageType==='script'`, cannot touch an open prose page. **So the revert is NOT proven to fix Nick's symptom; it ships because its six files are byte-for-byte Flux live's (which passed the Flux pair and box), changes no saved data, and Nick's PC goes off at 6 pm.** Gates 2, 3, 4: Actions 45462098061 (15 files, both legs); browserless 45466103182 and local gates all 0; box turn (3 rounds each against Flux live, median): Wire In 26.1/35.7 against 26.1/35.3, `typewriter-fade` PASS 6 and `typing-latency-scroll` PASS 10 in all six runs. Evidence: `docs/evidence/box-logs/deploy-123-revert-50a46e6a/`. **Nick then does a hard reload (Ctrl+Shift+R) and tests Free Write; if still broken the host is ruled out and FIX takes his details (is the "Wrizo updated, reload" bar showing?).**
**Open:** L8 (cut 2:30 pm from the cleared pieces; box turn on its tip), POLISH's #128 box turn, #110/#82/#117 back later with the real-page case in their checks. The clearance rule stands.

## (322) TRAIN L8 IS LIVE: `git 6a2ff3e0 (train-l8-2) · railway 0fc4ad4e-140d-44c9-94ef-15e7f1ed8615`, bundle `index-ApiaN_dY`, smoke PASS 6/6, served JS and CSS identical to the tested build; first deploy from the laptop — 2026-11-25 23:28Z / Nov 25, 4:28 pm MT (chat 1)
**Healthz + bundle + smoke for Fable: `/healthz` 200, build `index-ApiaN_dY`; JS 1417342 B md5 `772ccbd2f7e7`; CSS `index-DTPAMTHh.css` 508146 B md5 `5e25fb8fe25b`; `smoke-login.mjs` PASS 6/6. Roll-back point: the #123 hotfix, `git 50a46e6a · railway 8b92d015`.**
**What is in it (14 merges):** INK #119, #121, #122, #125; ARBOR board zoom, #120, #129 (hover and A4 park); PRESETS-B seven-card and #127; #126 menu cap; #128 no scrollbar arrows; SCRIPT action sentences and blank heading. No server source and no migration.
**Pair:** run 45489871289 on `f4286c5d` had one red beyond the two allowed: `scrollbar-flush-source` (parked leg), an old record still requiring three webkit scrollbar selectors after #128. Parked with its successor in `6a2ff3e0` (harness only; original verbatim; its parked summary line, which printed NaN, mended); run 45719310448 green both legs. No fresh full pair, no box turn, no box-only files (Fable, Nov 25, 4:22 pm).
**Laptop:** the smoke account was made anew on the laptop (Nick), in `~/.wrizo`. Evidence: `docs/evidence/box-logs/deploy-train-l8-6a2ff3e0/`.
**Open:** L9 (the tutor, `tutor/7b-notes-ask` @ `4425b73a`, re-cleared; needs the Postgres version check first), then the train of the Guide, items 14 and 18, #133 and FIX's fixes.

## (323) TRAIN L10 IS LIVE: `git 031f40a0 (train-l10-5) · railway a8677f8a-71ef-47f6-8e09-3593de2b66b7`, bundle `index-Ci2uSQLf`, smoke PASS 6/6, served JS and CSS identical to the tested build — 2026-11-26 05:37Z / Nov 25, 10:37 pm MT (chat 1)
**Healthz + bundle + smoke for Fable: `/healthz` 200, build `index-Ci2uSQLf`; JS 1444823 B md5 `69cf9d019648`; CSS `index-GTHAywFG.css` 518600 B md5 `b9449512d047`; `smoke-login.mjs` PASS 6/6. Roll-back point: train L8, `git 6a2ff3e0 · railway 0fc4ad4e`.**
**What is in it:** FIX #124 (the Flux nudge stands clear of her words) and #132 (the theme picker shows what the server says now); PRESETS-B items 14 (Quick Preset) and 18 (Compare Structures) and the Guide, wired into Docs. No server and no migration change.
**The trail:** the first cut (`train-l10-2` 5e8891fc, with POLISH #133) was held: 22 reds beyond the allowed ones (control `train-l10-ctl-no133`: 17 of them #133's, 5 harness lines on the other side). Fable took #133 out. `train-l10-4` 4bd4dc46: one red, `flux-v2` LX2b (the Guide's "A page or two"), excused by name in `031f40a0` (harness only). At the cut chat 1 declared 120 lexicon keys and moved the Guide's union block one line up in `lexicon/terms.ts` (type-only; build byte-identical).
**Open:** L9 (the tutor, `tutor/7b-notes-ask` @ `3ebf18f9`, cleared; needs the Postgres version), L11 (VISUAL-B pen, POLISH #133). Evidence: `docs/evidence/box-logs/deploy-train-l10-031f40a0/`.

## (324) TRAIN L9, THE TUTOR, IS LIVE: `git 33fcdead (train-l9-2) · railway daa46fc8-fb7a-4118-a9a2-fda586b7883c`, bundle `index-BFmvfkko`, smoke PASS 6/6, served JS and CSS identical to the tested build — 2026-11-26 19:16Z / Nov 26, 12:16 pm MT (chat 1)
**Healthz + bundle + smoke for Fable: `/healthz` 200, build `index-BFmvfkko`; JS 1452317 B md5 `31607396d2c0`; CSS `index-GTHAywFG.css` 518600 B md5 `b9449512d047`; `smoke-login.mjs` PASS 6/6; `GET /api/tutor/notes` signed out 401. Roll-back point: train L10, `git 031f40a0 · railway a8677f8a`.**
**What is in it:** the Tutor's new prompts and reply guard (an empty or cut-off reply is asked again once, then the fallback line; chat cap 3,000 set in the route), SPRINT under the same rule, and notes on file: a new table `tutor_notes`, its routes and its screen. Production Postgres is 18 (Nick).
**Open:** L11 to be rebuilt on this main (POLISH #133 `d1e027b4` + POLISH's mends for `machina-look` L15d and `arbor-board-zoom` + FIX #137 `3de44e95`), then L12. Evidence: `docs/evidence/box-logs/deploy-train-l9-33fcdead/`.

## (325) TRAIN L11 IS LIVE: `git 302749fb (train-l11-4) · railway 8ce8b2cd-193b-4767-ae08-b58222330673`, bundle `index-i7eY_KFG`, smoke PASS 6/6, served JS and CSS identical to the tested build — 2026-11-26 22:17Z / Nov 26, 3:17 pm MT (chat 1)
**Healthz + bundle + smoke for Fable: `/healthz` 200, build `index-i7eY_KFG`; JS 1456260 B md5 `55cf252c24b8`; CSS `index-DPfNrmeZ.css` 520137 B md5 `74839b0de47c`; `smoke-login.mjs` PASS 6/6. Roll-back point: train L9, `git 33fcdead · railway daa46fc8`.**
**What is in it:** POLISH #133 (the bigger writing page) and FIX #137 (Flux Wire In: the block caret paints with its letter). Product only from those two.
**Found on the way, and owned by Fable:** L9 went out without a full pair, so four checks it turned red were missed (`tu5`, `guided-w3-part2`, `reorg-sprint-back`, `machina-doc-word`). Successors ride here (harness only); the only request behind "more ... sends nothing" is a bodyless read of the notes. "Notes on file" keeps its words (Q16). **From now on every train gets a full pair before it deploys.**
**Open:** L12 (VISUAL-B `d630d653` + FIX #136 `626c2856` + TUTOR-B `b0a94e43`), then the Free Write train, built and held for Nick's go. Evidence: `docs/evidence/box-logs/deploy-train-l11-302749fb/`.

## (326) TRAIN FW, THE FREE WRITE FOUR, IS LIVE: `git 2d41ae85 (train-fw4-1) · railway a7ce607e-07ef-4c23-92b6-e393578bb73a`, bundle `index-3Y7jJgBs`, smoke PASS 6/6, served JS and CSS identical to the tested build — 2026-11-27 01:50Z / Nov 26, 6:50 pm MT (chat 1)
**Healthz + bundle + smoke for Fable: `/healthz` 200, build `index-3Y7jJgBs`; JS 1460282 B md5 `ea007696d085`; CSS `index-DPfNrmeZ.css` 520137 B md5 `74839b0de47c`; `smoke-login.mjs` PASS 6/6. Roll-back point: train L11, `git 302749fb · railway 8ce8b2cd`.**
**What is in it:** #110 (Free Write's host is updated by appending), #82 (her undo history is kept when words arrive from another window), #117 (a caret the app places is left where it is), and the line-back (a typed key brings the writing line back). Client only.
**Nick tries it live:** a green run does not prove "typing does nothing, text flashes" is gone; his own page does. Roll back at his "it broke".
**Open:** #141 (`keyflip-live` reads high now and then; `return-caret-probe` needs a verdict line or to leave the pair list). Next: L12. Evidence: `docs/evidence/box-logs/deploy-train-fw4-2d41ae85/`.

## (327) TRAIN L12 IS LIVE: `git 51969b40 (train-l12-2) · railway 6904f6c6-a51e-4a0c-9667-364ad721342a`, bundle `index-CcRcK6kV`, smoke PASS 6/6, served JS and CSS identical to the tested build — 2026-11-27 04:50Z / Nov 26, 9:50 pm MT (chat 1)
**Healthz + bundle + smoke for Fable: `/healthz` 200, build `index-CcRcK6kV`; JS 1457579 B md5 `a3c5477d778a`; CSS `index-C1icEUxw.css` 526821 B md5 `103c08fc36b3`; `smoke-login.mjs` PASS 6/6; signed-out Tutor call answers 401 in under a second. Roll-back point: train FW, `git 2d41ae85 · railway a7ce607e`.**
**What is in it:** VISUAL-B 1a, the INK tab (with the pen-keeps-her-caret mend and 44 px tools on touch screens); FIX #136 (every Board's starter buttons can be read); TUTOR-B (a 60-second limit on each model call, and a tighter length line); FIX #140 (Wire In's tunnel follows her pace, not each key).
**Known and accepted on the way out:** Nick's notes of Nov 26, 7 pm on the tunnel (a longer wait, one smooth ramp up and down, no lurch at the stop) came after #140 was built; it ships as built and a second round follows his words (Q18).
**The upload command timed out** after Railway had the upload; the deployment built and its served bytes are the tested ones. Do not upload twice without reading `railway deployment list`.
**Open:** L13 (the camera fix, MOBILE-B `f5b21fec`, #135; the touch sizes already went with L12), then L14 the walk. Evidence: `docs/evidence/box-logs/deploy-train-l12-51969b40/`.

## (328) TRAIN L13 IS LIVE: `git 57d1a34e (train-l13-2) · railway f442bb49-9d1e-4e5a-94dd-818cba18098f`, bundle `index-B9vu5App`, smoke PASS 6/6, served JS and CSS identical to the tested build — 2026-11-27 06:16Z / Nov 26, 11:16 pm MT (chat 1)
**Healthz + bundle + smoke for Fable: `/healthz` 200, build `index-B9vu5App`; JS 1459294 B md5 `89c40934284a`; CSS `index-C1icEUxw.css` 526821 B md5 `103c08fc36b3`; `GET /m/` signed out 200, the companion's page; `smoke-login.mjs` PASS 6/6. Roll-back point: train L12, `git 51969b40 · railway 6904f6c6`.**
**What is in it:** the phone companion at `/m/` (MOBILE-B slice 1, its repairs, and `GET /api/card-held/:id`); POLISH's camera glide hold (a zoom notch keeps its point); POLISH #135 (Arbor's Board tool drawer keeps its width).
**Caught on the way:** the orders named `f5b21fec`, which MOBILE-B had since reported would switch off the stale-tab guard; Fable owns it. A lane's newest report entry is read before its sha is cut. A new check ends with a verdict line the pair reads.
**Not tried:** the companion on a real phone. That is Nick's next try.
**Open:** L14 the walk (`presets-b/guide-walk-l12`), then the flourishes; MOBILE-B's Flux Plan word and the companion's own stale-tab guard; #141. Evidence: `docs/evidence/box-logs/deploy-train-l13-57d1a34e/`.

## (329) TRAIN L14 IS LIVE: `git 1f9cc8a31 (train-l14-3) · railway c8841733-81b2-4154-8136-420e93e0334b`, bundle `index-CxmIKu1s`, smoke PASS 6/6, served JS and CSS identical to the tested build — 2026-11-27 18:37Z / Nov 27, 11:37 am MT (chat 1)
**Healthz + bundle + smoke for Fable: `/healthz` 200, build `index-CxmIKu1s`; JS 1492987 B md5 `65ebf70b66b1`; CSS `index-zhP_IGuw.css` 538103 B md5 `70744237e606`; `GET /m/` signed out 200; `smoke-login.mjs` PASS 6/6. Roll-back point: train L13, `git 57d1a34e · railway f442bb49`.**
**What is in it:** the guide walk (PRESETS-B); POLISH #138 (at 1600 px or less an open Front or Back menu narrows the page from its side instead of covering it) with its mend; #139 (Flux Boards run the window's width, the menus open inward).
**Caught on the way:** the full pair on `ddf528909` showed a stale walk check (G1) and a real #138 fault on touch (`visual-1a-touch`: the sheet ended short and the Undo arrow was under 44 px). Both mended before the deploy. The final tip had the two targeted files, not a second full pair.
**Not tried:** the walk and the wider Boards by Nick on the live site. That is the next try.
**Open:** L15 (Glitch v2, tunnel round two, Distraction Free and the notice; one branch from FIX and POLISH); #142; MOBILE-B's Flux words (`mobile/4-plan-word`). Evidence: `docs/evidence/box-logs/deploy-train-l14-1f9cc8a3/`.

## (330) TRAIN L15 IS LIVE: `git cdae5ee0d · railway af4b9651-7ae7-4384-b2e0-a826ae45a58c`, bundle `index-orVEXreb`, smoke PASS 6/6, served assets identical to the tested build — 2026-11-27 23:14Z / Nov 27, 4:14 pm MT (chat 1)
**Healthz + bundle + smoke for Fable: `/healthz` 200, build `index-orVEXreb`; JS 1507841 B md5 `553efbf1c5ea`; CSS `index-CD2Srf74.css` 542032 B md5 `6074d5402297`; `GET /m/` signed out 200; `smoke-login.mjs` PASS 6/6. Roll-back point: train L14, `git 1f9cc8a31 · railway c8841733`.**
**What is in it:** Distraction Free and the mode notice (POLISH); Glitch v2 and the tunnel's second round, #140 (FIX); the keyflip check steadied, #141.
**Since (329):** Nick tried L14: "L14 works", with a review that became #143 to #148 (orders, Nov 27 1:40 pm).
**Caught on the way:** `c13-standing` red on the named tip (a comment sharing a line with new keys; neither GitHub browserless nor the pair runs it) and `arbor2-1` F1 red in the pair (a mockup-class rule in an always-loaded sheet). Rules for `.arbor2-*` classes live in `arbor-v2.css` only; a tip that adds wording runs `c13-standing` before it is named.
**Not tried:** L15 by Nick on the live site. That is the next try.
**Open:** L16 (the walk's AI panel with TUTOR-B v0.3, and #146); L17 (#142, the tiles, #147 and #148); #143, #144, #145. Evidence: `docs/evidence/box-logs/deploy-train-l15-cdae5ee0/`.

## (331) TRAIN L16 IS LIVE: `git 4e8cc6ed1 (train-l16-1) · railway 61b9e196-c083-4cc2-80ab-1564bd5efcdc`, bundle `index-BrbXS5D0`, smoke PASS 6/6, served assets identical to the tested build — 2026-11-28 00:37Z / Nov 27, 5:37 pm MT (chat 1)
**Healthz + bundle + smoke for Fable: `/healthz` 200, build `index-BrbXS5D0`; JS 1517623 B md5 `0b1671840fa7`; CSS `index-k1EQ44B7.css` 544600 B md5 `3a21e160f29d`; `GET /m/` signed out 200; signed-out Tutor calls 401; `smoke-login.mjs` PASS 6/6. Roll-back point: train L15, `git cdae5ee0d · railway af4b9651` (route and panel go together).**
**What is in it:** the walk's AI panel (PRESETS-B) and its route with prompts v0.3 and the writer's note (TUTOR-B); #146, the Guide opens a Part in Text.
**Since (330):** Nick tried L15: "L15 works". Nick gave a standing yes: each lane may download its own Actions run reports.
**Not tried:** L16 by Nick on the live site, and no live AI call was made after the deploy. That is the next try.
**Open:** L17 (#142, the tiles, #147, #148); #143, #144, #145. Evidence: `docs/evidence/box-logs/deploy-train-l16-4e8cc6ed/`.

## (332) TRAIN L17 IS LIVE: `git 0f60a2a1d (train-l17-2) · railway 1de4ba2f-94bf-4766-9fa9-7f2c3108a2d1`, bundle `index-C4vtxnVa`, smoke PASS 6/6, served assets identical to the tested build — 2026-11-28 04:35Z / Nov 27, 9:35 pm MT (chat 1)
**Healthz + bundle + smoke for Fable: `/healthz` 200, build `index-C4vtxnVa`; JS 1529877 B md5 `d0a74b7b7101`; CSS `index-DxZCTpLf.css` 551675 B md5 `3780cf66754d`; `GET /m/` signed out 200; `smoke-login.mjs` PASS 6/6. Roll-back point: train L16, `git 4e8cc6ed1 · railway 61b9e196`.**
**What is in it:** #147 (no menus in Wire In) and #148 (its bar at the foot, the X on a pointer move, the prompt button); the theme tiles (VISUAL-B); #142 (rail pop-outs never cover the page).
**Caught on the way:** a run dispatched with a train tip as its `ref` cancels that train's running shard (the workflow's concurrency group). Never dispatch with a train tip as `ref` while its pair runs.
**Not tried:** L16 and L17 by Nick on the live site.
**Open:** L18 (#143, #144, #145 as one tip from POLISH; FIX's Wire In Tab line). Evidence: `docs/evidence/box-logs/deploy-train-l17-0f60a2a1/`.

## (333) TRAIN L18a IS LIVE: `git d7ff4bea1 (train-l18-2) · railway 98bb9a64-8e79-4047-9390-1cff65809521`, bundle `index-DNzmvE7l`, smoke PASS 6/6, served assets identical to the tested build — 2026-11-28 09:12Z / Nov 28, 2:12 am MT (chat 1)
**Healthz + bundle + smoke for Fable: `/healthz` 200, build `index-DNzmvE7l`; JS 1530491 B md5 `c4d85356b012`; CSS `index-D9lhlM9s.css` 551877 B md5 `e42fb18e269b`; `GET /m/` signed out 200; `smoke-login.mjs` PASS 6/6. Roll-back point: train L17, `git 0f60a2a1d · railway 1de4ba2f`.**
**What is in it:** #144 (the page returns after a menu has faded), #145 (the + and the connection squares under the page's right end; an opened box beside the page), FIX's line taking Search and the Glitch switch out of Wire In's Tab order.
**Not in it:** #143 (type size and caret). The first L18 (`train-l18-1`, with #143) was not deployed: pair 46112830936 was red in 20 files; POLISH split #143 off.
**Not tried:** L16, L17 and L18a by Nick on the live site.
**Open:** L18b (#143 with 120 px a side in Arbor and Machina Free Write, Fable Q1 B); L19 (FIX: Distraction Free stops the signal blocks in Wire In). Evidence: `docs/evidence/box-logs/deploy-train-l18a-d7ff4bea/`.

## (334) TRAIN L18b IS LIVE: `git fe1cafad8 (train-l18b-1) · railway 73abfe65-3fbd-4503-8201-e22c49b3ed5a`, bundle `index-CeyKHU45`, smoke PASS 6/6, served assets identical to the tested build — 2026-11-28 17:44Z / Nov 28, 10:44 am MT (chat 1)
**Healthz + bundle + smoke for Fable: `/healthz` 200, build `index-CeyKHU45`; JS 1531397 B md5 `e5ee526a6b6a`; CSS `index-Bv2Zwk6n.css` 551921 B md5 `66802af9c5fb`; `GET /m/` signed out 200; `smoke-login.mjs` PASS 6/6. Roll-back point: train L18a, `git d7ff4bea1 · railway 98bb9a64`.**
**What is in it:** #143 (smaller type and caret; Flux born at 12), option A: in Arbor and Machina Free Write the page is wider and the Pages survey does not dock.
**Caught on the way:** a shell sitting inside `dist-web/assets` on Windows blocks the next `build:web`; run gates and sweeps from a folder outside `dist-web`.
**Not tried:** L18b by Nick on the live site.
**Open:** L19 (FIX: #149, Free Write, Sprint and Wire In without menus, rails or mode tabs in all three themes; Distraction Free stops the signal blocks in Wire In). Evidence: `docs/evidence/box-logs/deploy-train-l18b-fe1cafad/`.

## (335) TRAIN L19 IS LIVE: `git 250f12776 (train-l19-1) · railway 6a9dd761-f204-46a2-9162-54ac9e66de5d`, bundle `index-e_V7seEk`, smoke PASS 6/6, served assets identical to the tested build — 2026-11-28 23:16Z / Nov 28, 4:16 pm MT (chat 1)
**Healthz + bundle + smoke for Fable: `/healthz` 200, build `index-e_V7seEk`; JS 1538453 B md5 `a518f80e2430`; CSS `index-Di0YD0Zr.css` 557757 B md5 `ad09ddb5bb01`; `GET /m/` signed out 200; signed-out Tutor calls 401; `smoke-login.mjs` PASS 6/6. Roll-back point: train L18b, `git fe1cafad8 · railway 73abfe65`.**
**What is in it:** #149 (Free Write, Sprint and Wire In show her page, words and progress only, all three themes); Distraction Free stops the signal blocks in Wire In; #150 (drag grips replace the move arrows); the Tutor asks for `deepseek-flash`.
**Since (334):** nothing recorded from Nick about L18b on the live site.
**Caught on the way:** a new check with no `VERIFY:` line reads as no verdict in the pair, however many PASS lines it prints.
**Not tried:** L19 by Nick on the live site, and no live AI call was made after the deploy. A real Tutor question is the next try.
**Open:** L20 (door cards, #151, Arbor lettering; waits on Nick's look; carries TUTOR-B's verdict line); Machina's Run in Sprint (FIX); L21. Evidence: `docs/evidence/box-logs/deploy-train-l19-250f1277/`.

## (336) TRAIN L20 IS LIVE: `git d3c340ec0 (train-l20-2) · railway 12a4a79f-aaa2-4e81-9ed2-fa48043de84f`, bundle `index-C0XI5kJy`, smoke PASS 6/6, served files identical to the tested build — 2026-11-30 11:48Z / Nov 30, 4:48 am MT (chat 1)
**Healthz + bundle + smoke for Fable: `/healthz` 200, build `index-C0XI5kJy`; JS 1538758 B md5 `2a1548b96ad9`; CSS `index-Di0YD0Zr.css` 557757 B md5 `ad09ddb5bb01`; `GET /m/` signed out 200; signed-out Tutor calls 401; `smoke-login.mjs` PASS 6/6. Roll-back point: train L19, `git 250f12776 · railway 6a9dd761`.**
**What is in it:** #151 (the Plan tab’s → Part and Open Part open in Draft, Flux’s Text, never Free Write); the phone companion’s new look at `/m/`; the verdict line on `tutor-model-name.mjs` (test only). Client only.
**Since (335):** the lanes moved from the laptop to the desktop; this is the first deploy from the desktop’s primary checkout. Fable records that Nick looked at the live site on Nov 30 and it looked good so far.
**Caught on the way:** a file already counted among the usual box-turn reds (`flux-v2`) hid two new reds inside it. Compare each file’s FAIL lines with main’s, not the count of files.
**Not tried:** L20 by Nick on the live site, and the phone look on a real phone. No live AI call was made after the deploy.
**Open:** L21: FIX’s Run in Sprint and flourishes round three (the latter has a server change), SCRIPT’s screenplay PDF export, then presets part 2 with the door cards (`flux-v2` LX2b, OR7) and the Arbor lettering (`arbor2-r18-unit` U8, U9) once mended. Evidence: `docs/evidence/box-logs/deploy-train-l20-d3c340ec/`.

## (337) TRAIN L21 IS LIVE: `git ac29124c8 (train-l21-2) · railway f9cb8f32-e1e3-44fe-909b-7e4a18f7c400`, bundle `index-CMMhVJgd`, smoke PASS 6/6, served files identical to the tested build — 2026-11-30 21:08Z / Nov 30, 2:08 pm MT (chat 1)
**Healthz + bundle + smoke for Fable: `/healthz` 200, build `index-CMMhVJgd`; JS 1586622 B md5 `09cc55b63fc8`; CSS `index-B0klnt8l.css` 594197 B md5 `a5476134c44c`; `GET /m/` signed out 200; signed-out Tutor calls 401; `smoke-login.mjs` PASS 6/6. Roll-back point: train L20, `git d3c340ec0 · railway 12a4a79f`.**
**What is in it:** Machina's Run in Sprint stops at the page's foot; flourishes round three (the new idle glitch, the Screen tears switch, the first-open theme chooser, Arbor and Machina open from the start); the screenplay PDF export (this page or the whole script) with the line-width mend; the door cards and presets part 2; Arbor's hand lettering. One server change: the two unlock thresholds in `sync.ts` are 0. One new saved preference: `screenTears`.
**Caught on the way:** the pair on `39399131e` found two checks (`th-machina` PK1, `theme-picker-refresh` C1, C2) still expecting Machina to start locked; neither had been run on the branch that changed the rule. When a ruling changes behaviour, search the whole harness for the old expectation before naming a tip.
**Not tried:** L21 by Nick on the live site. No live AI call was made after the deploy. The box-only harness list was not run on this desktop.
**Open:** L22: SCRIPT `script/hyphen-wrap` `1c02f7f83` (read and cleared). Flourishes §3 waits on Nick (FIX Q1). FIX to mend the two stale delta mutants in `theme-unlock-count-db`; `drawers-p1-live` L2 is a timing edge on FIX's bug list. Evidence: `docs/evidence/box-logs/deploy-train-l21-ac29124c/`.

## (338) TRAIN L22 IS LIVE: `git a6e69f22e (train-l22-1) · railway 741eb18c-74d5-40ce-9c69-74b3258e08da`, bundle `index-Du-ECqKm`, smoke PASS 6/6, served files identical to the tested build — 2026-11-30 23:36Z / Nov 30, 4:36 pm MT (chat 1)
**Healthz + bundle + smoke for Fable: `/healthz` 200, build `index-Du-ECqKm`; JS 1587373 B md5 `08739b18723f`; CSS `index-B0klnt8l.css` 594197 B md5 `a5476134c44c` (unchanged); `GET /m/` signed out 200; signed-out Tutor calls 401; `smoke-login.mjs` PASS 6/6. Roll-back point: train L21, `git ac29124c8 · railway f9cb8f32`.**
**What is in it:** SCRIPT `script/hyphen-wrap` `1c02f7f83`: a script's page count wraps after hyphens and dashes where the screen does, so her pages and her PDF match what she sees. Client only (`scriptLedger.ts`); no server, schema or saved-data change.
**The pair:** 46515994099. Only the two allowed files and one timing check on the parked leg (`drawers-p1-live` L2 [flux], fade full at 252 ms against about 250), which is green alone on both legs (46536494780).
**Not tried:** by Nick on the live site. The box-only harness list was not run on this desktop. No live AI call was made.
**Open:** L23 takes what Fable has read by then. `drawers-p1-live` L2 stays on FIX's bug list; it was also red on one leg in L20. Evidence: `docs/evidence/box-logs/deploy-train-l22-a6e69f22e/`.

## (339) TRAIN L23 IS LIVE: `git b489646e2 (train-l23-1) · railway 92365ac2-fe48-4ffe-bda5-9a223e080015`, bundle `index-C0a2-kBU`, smoke PASS 6/6, served files identical to the tested build — 2026-12-01 02:32Z / Nov 30, 7:32 pm MT (chat 1)
**Healthz + bundle + smoke for Fable: `/healthz` 200, build `index-C0a2-kBU`; JS 1586939 B md5 `2ae4525389b7`; CSS `index-keC8iOtT.css` 592232 B md5 `7ff554abf781`; `GET /m/` signed out 200; signed-out Tutor calls 401; `smoke-login.mjs` PASS 6/6. Roll-back point: train L22, `git a6e69f22e · railway 741eb18c`.**
**What is in it:** FIX `fix-split-card` `5b73a460c`: a double-click on a card in the split opens that card, not a new blank one. INK `ink/flux-chrome` `13837b688`: Flux's new chrome (Nick's Nov 30 review, plan section 5). Client only; no server, schema or saved-data change.
**The pair:** 46544135920. Only the two allowed files and `arbor-keyflip-reorg` KF-TIMING on the default leg (the element count differed between two reads), which is green alone on both legs (46559759448). The Flux frames at 1536 x 706 show the rail, its foot and the three-dot box whole.
**Not tried:** by Nick on the live site. The box-only harness list was not run on this desktop. No live AI call was made.
**Open:** L24 once POLISH names its tips: POLISH, TUTOR-B, VISUAL-B Themes panel, PRESETS-B Plan and Sources, MOBILE-B Journal notes (server change in `cardHeldRoutes.ts`: check the boot log), FIX Page-Board pair. KF-TIMING is a new one-leg flake to watch. Evidence: `docs/evidence/box-logs/deploy-train-l23-b489646e/`.

## (340) TRAIN L24 IS LIVE: `git 4857fc7bd (train-l24-2) · railway 258b69f8-e859-4407-bdc1-66c9645f91f7`, bundle `index-DBh9lNp9`, smoke PASS 6/6, served files identical to the tested build — 2026-12-01 06:30Z / Nov 30, 11:30 pm MT (chat 1)
**Healthz + bundle + smoke for Fable: `/healthz` 200, build `index-DBh9lNp9`; JS 1588987 B md5 `57645de3d6df`; CSS `index-CPqMKrba.css` 594420 B md5 `7cb09dbbef00`; `GET /m/` signed out 200; signed-out Tutor and card-held calls 401; boot log: listening, no error; `smoke-login.mjs` PASS 6/6. Roll-back point: train L23, `git b489646e2 · railway 92365ac2`.**
**What is in it:** FIX `fix-page-board-pair` `c22e021e2`: a Page started from a Board is paired with it on its first word. FIX `fix-pins-data` `9d2d7bfef`: Pages and Boards can be pinned, the saved data and the server's rules. PRESETS-B `db5b88b82`: the Plan tab and Sources (grouped by kind, groups start closed). MOBILE-B `844a22d86`: an unfiled phone note is a new Journal Page. Server changed (`cardHeldRoutes.ts`, `rail.ts`, `railRoutes.ts`, `sync.ts`); no schema statement, no package change. Mend `c978bb9f5`: one harness file.
**The pair:** 46568402432 on `990cbd290`, 592/595 on each leg: `flux-live-successors` (5 of 30, both legs) and the two allowed files. The red was the harness missing that Sources groups now start closed; mended (green 46582580760, red on L23's main 46582596474) and read by Fable. No new pair on `4857fc7bd` (Fable, 11:24 pm); browserless 46590524669 green.
**Not tried:** by Nick on the live site. The box-only harness list was not run on this desktop. No live AI call was made.
**Open:** L25 when ordered: POLISH, TUTOR-B, VISUAL-B Themes panel, FIX ink edge `fed19618e`, PRESETS-B projects guide `43c4303d8`, SCRIPT items 13 and 14. A roll-back to L23 after she pins a Page or Board would lack the server rule that keeps what an older app does not know (`rail.ts` `keepUnknown`). Evidence: `docs/evidence/box-logs/deploy-train-l24-4857fc7bd/`.
