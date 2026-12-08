/*
  Your letter. Markup and inline values come from the design's reference component.
  The letter itself is buildEmail(r).text, the owner's legal drafting, shown and copied exactly as written.
*/
import React, { useRef, useState } from 'react';
import '../styles/ui.css';
import './Letter.css';
import { buildEmail } from '../logic/documents.js';
import { toneChip, letterIntro, letterParagraphs } from '../lib/presentation.js';
import { copyText, savePdf } from '../lib/actions.js';

const LETTER_PDF = { mode: ['css', 'legacy'], avoid: ['.pdf-row'] };

export default function Letter({ r, notes, onNotes, onBack }) {
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState(false);
  const timer = useRef(null);
  const pdfRef = useRef(null);
  // DECISION D5: the letter is shown exactly as buildEmail writes it (straight apostrophes, its own spacing).
  const email = buildEmail(r);
  const paras = letterParagraphs(email.text);

  const copy = async () => {
    if (!(await copyText(email.text, 'letter'))) return;
    setCopied(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 1600);
  };
  const download = async () => {
    if (busy) return;
    setBusy(true);
    await savePdf(pdfRef.current, 'parachute-letter.pdf', LETTER_PDF);
    setBusy(false);
  };

  return (
    <div className="pl-wrap" style={{ fontFamily: "'Funnel Sans', 'Avenir Next', system-ui, sans-serif", color: '#12103A', background: '#ECEBFB', WebkitFontSmoothing: 'antialiased', minHeight: '100vh' }}>
      <div style={{ maxWidth: '1160px', margin: '0 auto', padding: '20px 20px 80px', display: 'flex', flexDirection: 'column', gap: '24px' }}>

        <a href="#results" onClick={(e) => { e.preventDefault(); onBack(); }} style={{ alignSelf: 'flex-start', display: 'inline-flex', alignItems: 'center', gap: '8px', minHeight: '44px', fontSize: '16px', textDecoration: 'none' }}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"></path></svg>Back to your results</a>

        <header style={{ display: 'flex', flexDirection: 'column', gap: '14px', maxWidth: '760px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flexWrap: 'wrap' }}>
            <h1 className="pl-h1">Your letter</h1>
            <span style={{ display: 'inline-flex', alignItems: 'center', height: '28px', padding: '0 12px', borderRadius: '999px', background: '#12103A', color: '#F7F6FF', fontSize: '14px', fontWeight: '650' }}>{toneChip(email)}</span>
          </div>
          <p style={{ margin: '0', fontSize: '17px', lineHeight: '1.55', color: '#26235A' }}>{letterIntro(email)}</p>
        </header>

        <div className="ui-bar">
          <label className="ui-switch"><input type="checkbox" role="switch" checked={!!notes} onChange={() => onNotes(!notes)} /><span className="ui-track" aria-hidden="true"><span className="ui-thumb"></span></span>Explain each paragraph</label>
          <div className="ui-actions">
            <button type="button" className="ui-btn ui-secondary" onClick={download} disabled={busy} aria-busy={busy}><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"></path></svg>Download PDF</button>
            <button type="button" className="ui-btn ui-primary" onClick={copy} aria-live="polite"><span className="ui-swap"><span className={copied ? 'ui-off' : ''}><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2"></rect><path d="M5 15V5a2 2 0 0 1 2-2h10"></path></svg>Copy letter</span><span className={copied ? '' : 'ui-off'}><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"></path></svg>Copied</span></span></button>
          </div>
        </div>

        <p style={{ margin: '-12px 0 0', padding: '0 16px', fontSize: '15px', lineHeight: '1.55', color: '#3B3870' }}><strong style={{ color: '#12103A' }}>Before you send it,</strong> fill in the parts in brackets. If you plan to hire a lawyer, let them send it: once a number is in writing, it becomes the starting point.</p>

        <article className="pl-page" aria-label="Your letter">
          {paras.map((p, i) => (
            <div key={i} className={`pl-cell ${p.first ? 'pl-first ' : ''}${p.last ? 'pl-lastp' : ''}`}>
              <div className="pl-text">{p.text}</div>
              {notes && p.note && (
                <p className="pl-note pl-anim"><span aria-hidden="true" style={{ flex: '0 0 auto', width: '10px', height: '10px', marginTop: '6px', borderRadius: '50%', background: '#FF4FA3' }}></span><span>{p.note}</span></p>
              )}
            </div>
          ))}
        </article>
      </div>

      <div className="pdf-src" aria-hidden="true" inert="">
        <div ref={pdfRef} className="pl-page pl-pdf">
          {paras.map((p, i) => <div key={i} className="pl-cell pdf-row"><div className="pl-text">{p.text}</div></div>)}
        </div>
      </div>
    </div>
  );
}
