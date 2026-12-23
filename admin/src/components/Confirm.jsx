import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { PiWarningCircle, PiTrash } from 'react-icons/pi';

const Ctx = createContext(() => Promise.resolve(false));
// const ok = await confirm({ title, message, confirmLabel, danger })
export const useConfirm = () => useContext(Ctx);

export function ConfirmProvider({ children }) {
  const [ask, setAsk] = useState(null);
  const resolver = useRef(null);

  const confirm = useCallback((opts = {}) => new Promise((resolve) => {
    resolver.current = resolve;
    setAsk(opts);
  }), []);

  const close = (result) => {
    resolver.current?.(result);
    resolver.current = null;
    setAsk(null);
  };

  useEffect(() => {
    if (!ask) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') close(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [ask]);

  const danger = ask?.danger !== false;
  return (
    <Ctx.Provider value={confirm}>
      {children}
      {ask && (
        <div className="modal modal--center" role="alertdialog" aria-modal="true" aria-labelledby="cf-title" onMouseDown={(e) => e.target === e.currentTarget && close(false)}>
          <div className="confirm">
            <span className={`confirm__icon ${danger ? 'is-danger' : ''}`}>{danger ? <PiTrash size={26} /> : <PiWarningCircle size={26} />}</span>
            <h3 id="cf-title">{ask.title || 'Are you sure?'}</h3>
            {ask.message && <p>{ask.message}</p>}
            <div className="confirm__actions">
              <button type="button" className="btn" onClick={() => close(false)} autoFocus>Cancel</button>
              <button type="button" className={`btn ${danger ? 'btn--danger' : 'btn--primary'}`} onClick={() => close(true)}>{ask.confirmLabel || (danger ? 'Delete' : 'Confirm')}</button>
            </div>
          </div>
        </div>
      )}
    </Ctx.Provider>
  );
}
