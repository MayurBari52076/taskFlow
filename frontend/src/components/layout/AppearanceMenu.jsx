import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { FiSliders, FiX } from 'react-icons/fi';
import AppearancePanel from './AppearancePanel.jsx';

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])';

// Button + slide-in drawer. Accessible dialog: focus moves in, Tab is trapped,
// Esc closes, focus returns to the trigger.
export default function AppearanceMenu({ variant = 'icon' }) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef(null);
  const drawerRef = useRef(null);
  const closeRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const previouslyFocused = document.activeElement;
    const trigger = triggerRef.current;
    closeRef.current?.focus();

    const onKey = (e) => {
      if (e.key === 'Escape') { setOpen(false); return; }
      if (e.key !== 'Tab' || !drawerRef.current) return;
      const nodes = [...drawerRef.current.querySelectorAll(FOCUSABLE)].filter((n) => n.offsetParent !== null || n === document.activeElement);
      if (nodes.length === 0) return;
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
      (trigger || previouslyFocused)?.focus?.();
    };
  }, [open]);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        className={`ap-trigger ${variant === 'rail' ? 'ap-trigger--rail' : ''}`}
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label="Appearance"
      >
        <FiSliders size={16} aria-hidden="true" />
        {variant === 'rail' && <span>Appearance</span>}
      </button>

      {open && createPortal(
        <>
          <div className="ap-backdrop" onClick={() => setOpen(false)} />
          <aside ref={drawerRef} className="ap-drawer" role="dialog" aria-modal="true" aria-label="Appearance">
            <div className="ap-drawer__head">
              <h2 style={{ fontSize: 'calc(1.4rem * var(--h-scale))' }}>Appearance</h2>
              <button ref={closeRef} type="button" className="btn btn-sm" onClick={() => setOpen(false)} aria-label="Close appearance panel">
                <FiX size={16} aria-hidden="true" />
              </button>
            </div>
            <div className="ap-drawer__body"><AppearancePanel /></div>
          </aside>
        </>,
        document.body
      )}
    </>
  );
}
