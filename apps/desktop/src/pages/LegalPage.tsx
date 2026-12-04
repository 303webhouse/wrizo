import { useEffect, useState } from 'react';
import { useDeskLexicon } from '../store/deskLexicon';
import { PRIVACY, TERMS, CONTACT_LEAD, shownLines } from '../store/legalText';
import { fetchContact } from '../store/contact';

// TRUST T4: THE PRIVACY NOTICE AND THE TERMS, one plain reading page for both (/privacy and /terms). No sign-in is needed: a writer reads them before she has an account. The words are store/legalText.ts's; the contact address is not
// written anywhere in the app, it is read from the server (store/contact.ts) and the line is simply absent when there is none, and so is any sentence that points at it. The page sits in its own scrolling layer, so it reads the same whatever the theme does to the page behind it.
export function LegalPage({ kind }: { kind: 'privacy' | 'terms' }) {
  const { t } = useDeskLexicon();
  const doc = kind === 'privacy' ? PRIVACY : TERMS;
  const [contact, setContact] = useState<string | null>(null);
  useEffect(() => {
    let live = true;
    void fetchContact().then((c) => { if (live) setContact(c); });
    return () => { live = false; };
  }, []);
  return (
    <div data-legal={kind} style={{ position: 'fixed', inset: 0, overflowY: 'auto', background: 'var(--color-bg)', color: 'var(--color-text)', zIndex: 20 }}>
      <main style={{ maxWidth: '40rem', margin: '0 auto', padding: '2rem 1.25rem 4rem', lineHeight: 1.6, fontSize: '1rem' }}>
        <p style={{ margin: 0 }}><a href="#/" style={{ color: 'var(--color-text-muted)' }}>{t('authBack')}</a></p>
        <h1 style={{ margin: '1.5rem 0 0.25rem', fontSize: '1.6rem' }}>{doc.title}</h1>
        <p style={{ margin: '0 0 1.5rem', color: 'var(--color-text-muted)', fontSize: '0.85rem' }}>{doc.updated}</p>
        {doc.intro.map((p) => <p key={p}>{p}</p>)}
        {doc.sections.map((s) => (
          <section key={s.heading}>
            <h2 style={{ margin: '2rem 0 0.5rem', fontSize: '1.15rem' }}>{s.heading}</h2>
            {shownLines(s.body, contact).map((p) => <p key={p}>{p}</p>)}
          </section>
        ))}
        {contact !== null && (
          <section>
            <p style={{ marginTop: '2rem' }}>{CONTACT_LEAD} <a href={`mailto:${contact}`} style={{ color: 'inherit' }}>{contact}</a></p>
          </section>
        )}
      </main>
    </div>
  );
}
