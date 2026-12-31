import { MACHINA_OVERRIDES as MACHINA } from './machinaReorg';
import { ARBOR_REORG_OVERRIDES } from './arborReorg';
import { FLUX_OVERRIDES as FLUX } from './fluxReorg';
import { layOneWords } from './oneWords';
import { NOMAD_OVERRIDES } from './nomad';
import { FUGUE_WORDS } from './fugue';

// deskLexicon.ts's text is held byte-for-byte by the standing lexicon gate (scripts/c13/c13-10c-lexicon.mjs, rule (2): only its IMPORT lines may
// change), so a new theme table joins the way the reorg's Machina words joined (machinaReorg.ts): through the import line. deskLexicon's second
// spread imports MACHINA_OVERRIDES from HERE: Machina's own table (machinaReorg.ts, unchanged - the same object's cells) and Arbor's Canvas
// (arbor.ts: the plateau key, only while the redesign's switch is on). Each theme's cells stay under its own key; nothing of one reaches another.
// Arbor's table is arborReorg.ts's: arbor.ts's Canvas words (the plateau key, while the redesign's switch is on) with the reorg's words laid over them while ?reorg=1 is on too; with the reorg off it is arbor.ts's own table, the same object
// THE ONE SET OF WORDS (Nick, Nov 30; oneWords.ts, its one switch) is laid over all three themes here, last. Flux's table rides this spread for that reason: deskLexicon spreads
// FLUX_OVERRIDES first, then this, so the flux key it reads is the one with the words laid over it. With the switch off, or the reorg off, every cell is as before.
const ONE = layOneWords({ ...FLUX, ...MACHINA, ...ARBOR_REORG_OVERRIDES, ...NOMAD_OVERRIDES });
// Fugue's few own words lie on the one set (fugue.ts): its doors are Nick's
export const MACHINA_OVERRIDES = { ...ONE, volant: { ...ONE.volant, ...FUGUE_WORDS } };
