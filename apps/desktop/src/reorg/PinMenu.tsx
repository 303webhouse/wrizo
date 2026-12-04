import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useDeskLexicon, type DeskTermId } from '../store/deskLexicon';
import { lettersOf } from './railData';
import { useBoxes } from './railMemory';
import { encodeBoxPicture, PIN_ICONS, PIN_SHOWS, setBoxFactsSaved, setBoxPictureSaved, togglePinSaved, type PinIcon, type PinShow } from './railSaved';
import { iconOf, showOf, type Pin } from './pins';
import { chosenColour, firstPinFill, useSwatches } from './RailBox';
import { PinGlyph } from './pinIcons';

// A PIN'S OWN MENU (Nick, Nov 30; the Wrizors' round 5): right-click a pin, or its "..." button. Its name; Show: Letters, Icon or Picture; an icon; a colour (the theme's swatches and "+" for her own);
// Unpin; and the line that says a pin is moved by dragging. Every choice is saved with the account as it is made (railSaved.ts). It floats beside the rail over everything: nothing under it moves.

const SHOW_WORD: Record<PinShow, DeskTermId> = { letters: 'reorgLetters', icon: 'pinIcon', picture: 'reorgPicture' };
const ICON_WORD: Record<PinIcon, DeskTermId> = { quill: 'pinIconQuill', map: 'pinIconMap', page: 'pinIconPage', book: 'pinIconBook', board: 'pinIconBoard', leaf: 'pinIconLeaf', flag: 'pinIconFlag', bulb: 'pinIconBulb' };

export interface PinMenuProps { pin: Pin; name: string; at: { left: number; top: number }; onClose: () => void }

export function PinMenu({ pin, name, at, onClose }: PinMenuProps) {
  const { t } = useDeskLexicon();
  const look = useBoxes()[pin.id] || {};
  const swatches = useSwatches();
  const box = useRef<HTMLDivElement>(null);
  const file = useRef<HTMLInputElement>(null);
  const [top, setTop] = useState(at.top);
  const show = showOf(pin.kind, { show: look.show, picture: look.picture });
  const icon = iconOf(pin, { icon: look.icon });
  const colours = pin.first ? [firstPinFill(swatches), ...swatches] : [...swatches];
  const chosen = chosenColour(look.colour), selected = chosen ?? (pin.first ? colours[0] : undefined);

  // kept whole on the screen, however low its pin stands
  useLayoutEffect(() => {
    const h = box.current?.offsetHeight ?? 0;
    setTop(Math.max(8, Math.min(at.top, window.innerHeight - h - 8)));
  }, [at.top, show]);

  useEffect(() => {
    box.current?.querySelector<HTMLElement>('[aria-checked="true"], button')?.focus();
    const key = (e: KeyboardEvent) => { if (e.key !== 'Escape') return; e.preventDefault(); e.stopPropagation(); onClose(); };
    const down = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) onClose(); };
    window.addEventListener('keydown', key, true);
    window.addEventListener('pointerdown', down, true);
    return () => { window.removeEventListener('keydown', key, true); window.removeEventListener('pointerdown', down, true); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pin.id]);

  const choosePicture = (f: File | undefined) => {
    if (!f || !/^image\//.test(f.type)) return;
    // a file the browser cannot read as a picture, or none that fits in 64 KB, changes nothing
    void encodeBoxPicture(f).then(async (small) => { if (!small) return; await setBoxPictureSaved(pin.id, small.bytes, small.mime); setBoxFactsSaved(pin.id, { show: 'picture' }); }).catch(() => undefined);
  };
  const pickShow = (s: PinShow) => {
    if (s === 'picture' && !look.picture) { file.current?.click(); return; }
    setBoxFactsSaved(pin.id, { show: s });
  };

  return createPortal(
    <div ref={box} className="wz-pin-menu" role="dialog" aria-label={t('pinOptions').replace('{name}', name)} data-pin-menu={pin.id} style={{ left: at.left, top }}>
      <div className="wz-pin-menu-name" data-pin-menu-name="">{name}</div>
      <div className="wz-pin-menu-head" id="wz-pin-show">{t('pinShow')}</div>
      <div className="wz-pin-menu-row" role="radiogroup" aria-labelledby="wz-pin-show">
        {PIN_SHOWS.map((s) => <button key={s} type="button" role="radio" className="wz-pin-menu-chip" data-pin-show={s} aria-checked={show === s} onClick={() => pickShow(s)}>{t(SHOW_WORD[s])}</button>)}
      </div>
      {show === 'letters' && (
        <div className="wz-pin-menu-row">
          <input className="wz-pin-menu-letters" data-pin-letters="" aria-label={t('reorgLetters')} maxLength={2} value={look.letters !== undefined ? look.letters : lettersOf(name)}
            onChange={(e) => setBoxFactsSaved(pin.id, { letters: e.target.value.toUpperCase().slice(0, 2) })} />
        </div>
      )}
      {show === 'picture' && (
        <div className="wz-pin-menu-row"><button type="button" className="wz-pin-menu-chip" data-pin-choose-picture="" onClick={() => file.current?.click()}>{t('reorgChoosePicture')}</button></div>
      )}
      <input ref={file} type="file" accept="image/*" hidden data-pin-picture-input="" onChange={(e) => { choosePicture(e.target.files?.[0]); e.target.value = ''; }} />
      <div className="wz-pin-menu-head" id="wz-pin-icon">{t('pinIcon')}</div>
      <div className="wz-pin-menu-icons" role="radiogroup" aria-labelledby="wz-pin-icon">
        {PIN_ICONS.map((i) => (
          // picking an icon is asking to see it
          <button key={i} type="button" role="radio" className="wz-pin-menu-icon" data-pin-icon-pick={i} aria-checked={show === 'icon' && icon === i} aria-label={t(ICON_WORD[i])} title={t(ICON_WORD[i])}
            onClick={() => setBoxFactsSaved(pin.id, { icon: i, show: 'icon' })}><PinGlyph icon={i} /></button>
        ))}
      </div>
      <div className="wz-pin-menu-head" id="wz-pin-colour">{t('reorgColour')}</div>
      <div className="wz-pin-menu-row" role="radiogroup" aria-labelledby="wz-pin-colour">
        {colours.map((c, n) => <button key={c} type="button" role="radio" className="wz-pin-menu-swatch" data-pin-colour={c} aria-checked={selected === c} aria-label={`${t('reorgColour')} ${n + 1}`} style={{ background: c }} onClick={() => setBoxFactsSaved(pin.id, { colour: c })} />)}
        <label className="wz-pin-menu-own" title={t('reorgOwnColour')}>
          <span aria-hidden="true">+</span>
          <input type="color" data-pin-own-colour="" aria-label={t('reorgOwnColour')} value={(chosen || colours[0]).toLowerCase()} onChange={(e) => setBoxFactsSaved(pin.id, { colour: e.target.value.toUpperCase() })} />
        </label>
      </div>
      <button type="button" className="wz-pin-menu-unpin" data-pin-unpin="" onClick={() => { onClose(); togglePinSaved(pin.id); }}>{t('pinUnpin')}</button>
      <div className="wz-pin-menu-hint">{t('pinMoveHint')}</div>
    </div>,
    document.body,
  );
}
