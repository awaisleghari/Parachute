import React, { useEffect, useRef } from 'react';
import '../styles/ui.css';
import './Dialog.css';

/*
  A native <dialog> opened with showModal(), so the browser traps focus and Escape closes it.
  Used for the full terms of use and for the "Leave this analysis?" confirmation.
  `actions` is a list of { label, primary, onClick }. Every action closes the dialog first.
*/
export default function Dialog({ title, small, pre, children, actions, onClose }) {
  const ref = useRef(null);
  const closing = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (el && !el.open) el.showModal();
  }, []);

  // Play the 150ms exit, then tell the parent to unmount us.
  const close = (then) => {
    if (closing.current) return;
    closing.current = true;
    const el = ref.current;
    if (el) el.classList.add('pd-out');
    setTimeout(() => { if (el && el.open) el.close(); onClose(); if (then) then(); }, 150);
  };

  return (
    <dialog
      ref={ref}
      className={'pd' + (small ? ' pd-small' : '')}
      aria-labelledby="pd-title"
      onCancel={(e) => { e.preventDefault(); close(); }}
      onClick={(e) => { if (e.target === ref.current) close(); }}
    >
      <div className="pd-in">
        <h2 id="pd-title" className="pd-h">{title}</h2>
        <div className={'pd-body' + (pre ? ' pd-pre' : '')} tabIndex={pre ? 0 : undefined}>{children}</div>
        <div className="pd-actions">
          {actions.map((a) => (
            <button key={a.label} type="button" className={'ui-btn ' + (a.primary ? 'ui-primary' : 'ui-secondary')} onClick={() => close(a.onClick)}>{a.label}</button>
          ))}
        </div>
      </div>
    </dialog>
  );
}
