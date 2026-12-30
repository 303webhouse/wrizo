import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { cancelDestructiveConfirm, submitDestructiveConfirm, usePendingDestructive } from '../store/destructiveGate';
import { useDeskLexicon } from '../store/deskLexicon';

// the typed confirmation that opens the destructive paths: it unlocks only on the writer's own trusted input (every input event since empty, and the press, must be isTrusted) [DestructiveConfirm §1]
export function DestructiveConfirm() {
  const req = usePendingDestructive();
  const { t } = useDeskLexicon();
  const [value, setValue] = useState('');
  const allTrusted = useRef(true);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setValue('');
    allTrusted.current = true;
    if (!req) return undefined;
    const raf = requestAnimationFrame(() => inputRef.current?.focus());
    const el = inputRef.current;
    // a trusted keystroke that replaces the WHOLE value starts the field over as the writer's own
    const onBefore = (e: Event) => {
      const input = e.currentTarget as HTMLInputElement;
      if (e.isTrusted && input.selectionStart === 0 && input.selectionEnd === input.value.length) allTrusted.current = true;
    };
    const onInput = (e: Event) => {
      const input = e.currentTarget as HTMLInputElement;
      if (!e.isTrusted) allTrusted.current = false;
      if (input.value === '') allTrusted.current = true;
    };
    el?.addEventListener('beforeinput', onBefore);
    el?.addEventListener('input', onInput);
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.preventDefault(); cancelDestructiveConfirm(); } };
    window.addEventListener('keydown', onKey, true);
    return () => {
      cancelAnimationFrame(raf);
      el?.removeEventListener('beforeinput', onBefore);
      el?.removeEventListener('input', onInput);
      window.removeEventListener('keydown', onKey, true);
    };
  }, [req]);

  if (!req) return null;
  const submit = (trustedPress: boolean) => { submitDestructiveConfirm(inputRef.current?.value ?? value, trustedPress && allTrusted.current); };
  return createPortal(
    <div className="wz-delete-scrim">
      <div className="wz-delete-dialog wz-destructive wz-win" role="alertdialog" aria-modal="true" aria-labelledby="wz-destructive-title">
        <div className="wz-delete-title wz-destructive-title wz-win-head" id="wz-destructive-title">{req.title}</div>
        {req.lines.map((line, i) => <p key={i} className="wz-destructive-line">{line}</p>)}
        <label className="wz-destructive-label">
          <span>{t('destructiveTypeToGo').replace('{phrase}', req.phrase)}</span>
          <input ref={inputRef} className="wz-destructive-input" autoComplete="off" spellCheck={false} value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); submit(e.nativeEvent.isTrusted); } }} />
        </label>
        <div className="wz-delete-btns wz-win-foot">
          <button type="button" className="wz-delete-btn wz-win-cancel" onClick={() => cancelDestructiveConfirm()}>{t('deleteDialogCancel')}</button>
          <button type="button" className="wz-delete-btn wz-delete-go wz-destructive-go wz-win-go" disabled={value !== req.phrase}
            onClick={(e) => submit(e.nativeEvent.isTrusted)}>{t('destructiveGo')}</button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
