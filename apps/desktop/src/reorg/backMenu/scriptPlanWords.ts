// A SCRIPT SPEAKS ITS OWN WORDS IN ITS STRUCTURE TAB (Fable, Dec 23): where the Plan tab says Plan and Section, a screenplay's says Structure, scenes and acts. One map, read by the tab, its "From My Acts"
// dialog and the question a preset asks over a filled Structure; a line with no entry is the same for both.
import { useDeskLexicon } from '../../store/deskLexicon';
import type { DeskTermId } from '../../store/lexicon/terms';

const SCRIPT: Partial<Record<DeskTermId, DeskTermId>> = {
  planEmptyHead: 'scriptPlanEmptyHead', planEmptyLine: 'scriptPlanEmptyLine', planEmptySections: 'scriptPlanFromActs', planSecNone: 'scriptPlanNoActs',
  planSecTitle: 'scriptPlanSecTitle', planSecLeft: 'scriptPlanSecLeft', planSecLeftOne: 'scriptPlanSecLeftOne', planSecRight: 'scriptPlanSecRight', planSecRightOne: 'scriptPlanSecRightOne',
  planSecNote: 'scriptPlanSecNote', planSecFoot: 'scriptPlanSecFoot', planSecMake: 'scriptPlanSecMake', planSecMade: 'scriptPlanSecMade', planSecMadeOne: 'scriptPlanSecMadeOne',
  reorgPlanToPart: 'scriptPlanToAct', reorgPlanOpenPart: 'scriptPlanOpenAct', planAddHint: 'scriptPlanAdd', reorgPlanAdd: 'scriptPlanAdd', reorgBackPlan: 'scriptStructure', graftPlanBoard: 'scriptStructure',
  reorgPlanInclude: 'scriptPlanInclude', reorgPlanIncludeNone: 'scriptPlanIncludeNone', planNew: 'scriptPlanNew', planNewName: 'scriptPlanNewName',
  planMeetTitle: 'scriptPlanMeetTitle', planMeetAdd: 'scriptPlanMeetAdd', planMeetNewLine: 'scriptPlanMeetNewLine', planMeetReplaceLine: 'scriptPlanMeetReplaceLine',
  planMeetReplaceLineOne: 'scriptPlanMeetReplaceLineOne', planMeetFoot: 'scriptPlanMeetFoot', planMeetMade: 'scriptPlanMeetMade', planMeetReplaced: 'scriptPlanMeetReplaced',
};

/** The tab's lexicon: a screenplay's words where it has its own. */
export function useScriptT(script: boolean): (k: DeskTermId) => string {
  const { t } = useDeskLexicon();
  return script ? (k) => t(SCRIPT[k] ?? k) : t;
}
