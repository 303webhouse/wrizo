// A SCRIPT'S TAGS STAND AT THE ELEMENTS TAB'S FOOT, AS THE TEXT MENU'S ROWS DO (EXPORT, M; Fable, Dec 25, 4:19 am): one row, "Tags", its count and ›, one line above it. The same tags, added and taken off
// as before (DrawerActions.tsx TagsArea). Its dress is the Text menu's foot (styles/68-text-menu.css); Nomad keeps the fold under the eight.
import { TagsArea } from '../components/DrawerActions';
import type { PageActions } from '../store/pageActions';
import { useDeskLexicon } from '../store/deskLexicon';
import { FootFold } from './TextFolds';
import { SavedCopies } from './copies/SavedCopies';

export function ScriptFoot({ actions, entryId }: { actions: Pick<PageActions, 'tags'>; /** the script's own Page: its saved copies stand here too */ entryId?: string }) {
  const { t } = useDeskLexicon();
  const n = actions.tags.list.length;
  return (
    <div className="reorg-tm-foot" data-script-foot="">
      {entryId && <SavedCopies key={`copies-${entryId}`} entryId={entryId} foot />}
      <FootFold k="tags" label={t('actionTags')} quiet={n ? String(n) : undefined}><TagsArea actions={actions} /></FootFold>
    </div>
  );
}
