// A PART THAT CANNOT BE DRAWN TAKES ONLY ITS OWN PLACE. Without this, one throw while any part draws blanks the whole window (Nick, Dec 3).
// One round the page area (App.tsx) and one round each menu where DeskFrame mounts it. React reports the error in the console as thrown; here the part gives way to a
// line and a way to her Pages, and is tried again when she goes elsewhere. It catches drawing only: not a press, a timer or a load, none of which blanks the window.
// A healthy boundary adds nothing to the page.
import { Component, useEffect, useState, useSyncExternalStore, type ReactNode } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useChromeScale } from '../reorg/chromeScale';
import { useDeskLexicon } from '../store/deskLexicon';
import { brokenPart, subscribeBroken, type Part } from '../store/faultSwitch';
import { saveHerWords } from '../store/saveHerWords';

const PAGES = '/journal/spread';

// Machina scales its chrome while the rail is mounted (reorg/chromeScale.ts): the rail's line keeps the scale, so the Page does not move
function KeepScale() { useChromeScale(); return null; }

function PartFailed({ part }: { part: Part }) {
  const { t } = useDeskLexicon();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [saved, setSaved] = useState(false);
  // an effect, so the broken part's own clean-up has run first: what it saved on its way out is counted
  useEffect(() => { setSaved(saveHerWords()); }, []);
  return (
    <div className={`wz-part-failed wz-part-failed--${part}`} data-part-failed={part} role="alert">
      <p>{t('partNotDrawn')}{saved ? ` ${t('partWordsSaved')}` : ''}</p>
      <button type="button" onClick={() => navigate(pathname === PAGES ? '/' : PAGES)}>{t('partToPages')}</button>
      {part === 'rail' && <KeepScale />}
    </div>
  );
}

class Catch extends Component<{ at: string; fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidUpdate(before: { at: string }) { if (this.state.failed && before.at !== this.props.at) this.setState({ failed: false }); }
  render() { return this.state.failed ? this.props.fallback : this.props.children; }
}

export function Boundary({ part, children }: { part: Part; children: ReactNode }) {
  const { pathname } = useLocation();
  return <Catch at={pathname} fallback={<PartFailed part={part} />}>{children}</Catch>;
}

/** Draws nothing. Throws while its part is switched broken (tests only: store/faultSwitch.ts). */
export function Fault({ part }: { part: Part }) {
  const broken = useSyncExternalStore(subscribeBroken, brokenPart);
  if (broken === part) throw new Error(`test fault: ${part}`);
  return null;
}

type Under = { part: Part; children: ReactNode };
export function Covered({ part, children }: Under) { return <><Fault part={part} />{children}</>; }
export function CoveredPop({ part, children }: Under & { close?: () => void }) { return <><Fault part={part} />{children}</>; }
export function CoveredQuiet({ part, children }: Under) { return <><Fault part={part} />{children}</>; }
export function LastResort({ children }: { children: ReactNode }) { return <><Fault part="app" />{children}</>; }
