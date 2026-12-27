// IT MAKES (the Wrizors' export-02): resting on a way out she has not chosen says what it is, what it carries, what it leaves out and what it looks like.
// Each line is read from the writers (store/proseDocx.ts, store/prosePdf.ts, publishingText.ts, publishingHtml.ts, publishEpub.ts, store/scriptPdf.ts, store/scriptExport.ts): a line that stops being true is a fault.
import { useDeskLexicon } from '../store/deskLexicon';
import type { DeskTermId } from '../store/lexicon/terms';
import { FileArt, type ArtKind, type CastKind, type ComicKind } from './exportArt';

const MAKES: Record<Exclude<ArtKind, ComicKind | CastKind>, { title: DeskTermId; carries: DeskTermId; leaves: DeskTermId; looks: DeskTermId }> = {
  docx: { title: 'exportMakesDocx', carries: 'exportCarriesDocx', leaves: 'exportLeavesDocx', looks: 'exportLooksDocx' },
  pdf: { title: 'exportMakesPdf', carries: 'exportCarriesPdf', leaves: 'exportLeavesPdf', looks: 'exportLooksPdf' },
  html: { title: 'exportMakesHtml', carries: 'exportCarriesHtml', leaves: 'exportLeavesHtml', looks: 'exportLooksHtml' },
  epub: { title: 'exportMakesEpub', carries: 'exportCarriesEpub', leaves: 'exportLeavesEpub', looks: 'exportLooksEpub' },
  md: { title: 'exportMakesMd', carries: 'exportCarriesMd', leaves: 'exportLeavesMd', looks: 'exportLooksMd' },
  txt: { title: 'exportMakesTxt', carries: 'exportCarriesTxt', leaves: 'exportLeavesTxt', looks: 'exportLooksTxt' },
  'pdf-page': { title: 'exportMakesPdfPage', carries: 'exportCarriesPdfPage', leaves: 'exportLeavesPdfPage', looks: 'exportLooksScriptPdf' },
  'pdf-script': { title: 'exportMakesPdfScript', carries: 'exportCarriesPdfScript', leaves: 'exportLeavesPdfScript', looks: 'exportLooksScriptPdf' },
  fountain: { title: 'exportMakesFountain', carries: 'exportCarriesFountain', leaves: 'exportLeavesFountain', looks: 'exportLooksFountain' },
  fdx: { title: 'exportMakesFdx', carries: 'exportCarriesFdx', leaves: 'exportLeavesFdx', looks: 'exportLooksFdx' },
};

export function ExportMakes({ kind, id }: { kind: Exclude<ArtKind, ComicKind | CastKind>; id: string }) {
  const { t } = useDeskLexicon();
  const m = MAKES[kind];
  const row = (label: DeskTermId, words: DeskTermId) => <div className="wz-export-makes-row"><span className="wz-export-lab">{t(label)}</span><span>{t(words)}</span></div>;
  return (
    <div className="wz-export-makes" id={id} role="tooltip" data-export-makes={kind}>
      <div className="wz-export-makes-top"><FileArt kind={kind} /><div><span className="wz-export-lab">{t('exportMakes')}</span><b>{t(m.title)}</b></div></div>
      {row('exportCarries', m.carries)}
      {row('exportLeaves', m.leaves)}
      {row('exportLooks', m.looks)}
    </div>
  );
}
