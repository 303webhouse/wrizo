// A PART THAT CANNOT BE DRAWN TAKES ONLY ITS OWN PLACE. Without this, one throw while any part draws blanks the whole window (Nick, Dec 3).
// One round the page area (App.tsx) and one round each menu where DeskFrame mounts it; the header, the pop-ups, the decoration and a last resort are covered below. React reports the error in the console as thrown; here the part gives way to a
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

// "Your words are saved." only when they are: an effect, so the broken part's own clean-up has run first and what it saved on its way out is counted
function useSaidSaved(): string {
  const { t } = useDeskLexicon();
  const [saved, setSaved] = useState(false);
  useEffect(() => { setSaved(saveHerWords()); }, []);
  return `${t('partNotDrawn')}${saved ? ` ${t('partWordsSaved')}` : ''}`;
}

function PartFailed({ part }: { part: Part }) {
  const { t } = useDeskLexicon();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const said = useSaidSaved();
  return (
    <div className={`wz-part-failed wz-part-failed--${part}`} data-part-failed={part} role="alert">
      <p>{said}</p>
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

/** The header's corner and the old side rail: the same line and "Your Pages", in their own place. */
export function Covered({ part, children }: Under) {
  return <Boundary part={part}><Fault part={part} />{children}</Boundary>;
}

// A POP-UP OR NOTICE gives way to one small line at the foot. "Close" first puts away whatever asked for it (nothing is deleted, nobody is signed out), then draws it again; if it
// cannot be drawn even then, or there is nothing to put away, the line goes and does not come back at her until she goes elsewhere.
function PopLine({ part, shut }: { part: Part; shut: () => void }) {
  const { t } = useDeskLexicon();
  const said = useSaidSaved();
  return (
    <div className="wz-part-failed wz-part-failed--pop" data-part-failed={part} role="alert">
      <p>{said}</p>
      <button type="button" onClick={shut}>{t('partClose')}</button>
    </div>
  );
}

class PopCatch extends Component<{ at: string; part: Part; close?: () => void; children: ReactNode }, { failed: boolean; put: boolean }> {
  state = { failed: false, put: false };
  private again = false;   // true from "Close" until it has drawn once more
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { if (this.again) { this.again = false; this.setState({ put: true }); } }
  componentDidUpdate(before: { at: string }) {
    if (this.again && !this.state.failed) this.again = false;
    if (this.state.failed && before.at !== this.props.at) this.setState({ failed: false, put: false });
  }
  shut = () => {
    if (!this.props.close) { this.setState({ put: true }); return; }
    this.props.close();
    this.again = true;
    this.setState({ failed: false });
  };
  render() {
    if (!this.state.failed) return this.props.children;
    return this.state.put ? null : <PopLine part={this.props.part} shut={this.shut} />;
  }
}

export function CoveredPop({ part, close, children }: Under & { close?: () => void }) {
  const { pathname } = useLocation();
  return <PopCatch at={pathname} part={part} close={close}><Fault part={part} />{children}</PopCatch>;
}

/** Decoration gives way to nothing. React still writes the error to the console. */
export function CoveredQuiet({ part, children }: Under) {
  const { pathname } = useLocation();
  return <Catch at={pathname} fallback={null}><Fault part={part} />{children}</Catch>;
}

// THE LAST RESORT, round the whole app (main.tsx): whatever nothing else covers. It stands outside the router, so it asks nothing of it. No window is ever blank.
function AllFailed() {
  const { t } = useDeskLexicon();
  const said = useSaidSaved();
  return (
    <div className="wz-part-failed wz-part-failed--app" data-part-failed="app" role="alert">
      <p>{said}</p>
      <button type="button" onClick={() => window.location.reload()}>{t('partReload')}</button>
    </div>
  );
}

class AllCatch extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? <AllFailed /> : this.props.children; }
}

export function LastResort({ children }: { children: ReactNode }) {
  return <AllCatch><Fault part="app" />{children}</AllCatch>;
}
