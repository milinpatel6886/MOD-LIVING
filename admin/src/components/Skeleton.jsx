import { useEffect } from 'react';

// Loading placeholders (like Flipkart/Amazon): grey shapes shaped like the real content.
// The number of cards/rows follows what the page showed last time, so it matches the real thing.
const KEY = 'modliving:sk:';
export const lastCount = (key, fallback, max = 12) => {
  try { const n = Number(localStorage.getItem(KEY + key)); return n > 0 ? Math.min(n, max) : fallback; } catch { return fallback; }
};
export const useRemember = (key, list) => {
  const n = list ? list.length : null;
  useEffect(() => { if (n !== null) { try { localStorage.setItem(KEY + key, String(n)); } catch { /* ignore */ } } }, [key, n]);
};

export const Sk = ({ w = '100%', h = 14, r = 8, style, className = '' }) => (
  <span className={`sk ${className}`} style={{ width: w, height: h, borderRadius: r, ...style }} aria-hidden="true" />
);

const Wrap = ({ children }) => <div className="sk-wrap" role="status" aria-busy="true" aria-label="Loading">{children}</div>;

export const SkHead = ({ withButton = false }) => (
  <div className="sk-head">
    <div><Sk w={220} h={30} r={9} /><Sk w="min(480px, 80%)" h={13} style={{ marginTop: 12 }} /></div>
    {withButton && <Sk w={130} h={38} r={10} />}
  </div>
);

export const SkStats = ({ n = 4 }) => (
  <div className="stats stats--sm">
    {Array.from({ length: n }, (_, i) => (
      <div className="stat" key={i}><Sk w={90} h={10} /><Sk w={70} h={24} r={7} style={{ marginTop: 6 }} /></div>
    ))}
  </div>
);

export const SkToolbar = () => (
  <div className="sk-toolbar"><Sk w={260} h={38} r={10} /><Sk w={200} h={34} r={10} /></div>
);

// Cards like the employees grid.
export const SkCards = ({ n = 3 }) => (
  <div className="emp-cards">
    {Array.from({ length: n }, (_, i) => (
      <div className="card emp-card" key={i}>
        <div className="sk-row"><Sk w={52} h={52} r={14} /><div style={{ flex: 1 }}><Sk w="60%" h={15} /><Sk w="40%" h={11} style={{ marginTop: 8 }} /></div></div>
        <div className="sk-grid2"><Sk h={30} /><Sk h={30} /><Sk h={30} /><Sk h={30} /></div>
        <div className="sk-row"><Sk w={110} h={30} r={9} /></div>
      </div>
    ))}
  </div>
);

// Rows like lead cards / attendance rows.
export const SkList = ({ n = 3, tall = true }) => (
  <div className="stack">
    {Array.from({ length: n }, (_, i) => (
      <div className="card sk-item" key={i}>
        <div className="sk-row"><Sk w={40} h={40} r={20} /><div style={{ flex: 1 }}><Sk w="35%" h={15} /><Sk w="22%" h={11} style={{ marginTop: 8 }} /></div><Sk w={70} h={24} r={99} /></div>
        {tall && <><Sk h={44} r={10} style={{ marginTop: 14 }} /><div className="sk-row" style={{ marginTop: 14 }}><Sk w={140} h={36} r={9} /><Sk w={140} h={36} r={9} /><Sk w={110} h={36} r={9} /></div></>}
      </div>
    ))}
  </div>
);

export const SkTable = ({ rows = 5, cols = 6 }) => (
  <div className="card card--flush sk-table">
    <div className="sk-tr sk-tr--head">{Array.from({ length: cols }, (_, c) => <Sk key={c} w="70%" h={11} />)}</div>
    {Array.from({ length: rows }, (_, r) => (
      <div className="sk-tr" key={r} style={{ gridTemplateColumns: `1.6fr repeat(${cols - 1}, 1fr)` }}>
        {Array.from({ length: cols }, (_, c) => <Sk key={c} w={c === 0 ? '80%' : '55%'} h={13} />)}
      </div>
    ))}
  </div>
);

export const SkForm = ({ cards = 3 }) => (
  <Wrap>
    <SkHead />
    <div className="stack">
      {Array.from({ length: cards }, (_, i) => (
        <div className="card" key={i}>
          <div className="sk-row"><Sk w={18} h={18} r={5} /><Sk w={180} h={16} /></div>
          <div className="sk-grid2" style={{ marginTop: 18 }}><Sk h={42} r={10} /><Sk h={42} r={10} /><Sk h={42} r={10} /><Sk h={42} r={10} /></div>
        </div>
      ))}
    </div>
  </Wrap>
);

export const SkMedia = ({ n = 8 }) => (
  <div className="media-grid media-grid--lg">
    {Array.from({ length: n }, (_, i) => (
      <div className="media-card media-card--static" key={i}><Sk h={120} r={10} /><Sk w="70%" h={12} style={{ marginTop: 10 }} /><Sk w="35%" h={10} style={{ marginTop: 6 }} /></div>
    ))}
  </div>
);

export const SkDashboard = ({ kpis = 6 }) => (
  <Wrap>
    <SkHead />
    <div className="kpis">
      {Array.from({ length: kpis }, (_, i) => <div className="kpi" key={i}><Sk w={38} h={38} r={11} /><Sk w={60} h={26} r={7} style={{ marginTop: 14 }} /><Sk w="70%" h={12} style={{ marginTop: 10 }} /><Sk w="50%" h={10} style={{ marginTop: 8 }} /></div>)}
    </div>
    <div className="dash-grid">
      <div className="card"><Sk w={160} h={16} /><Sk w={120} h={34} r={9} style={{ marginTop: 18 }} /><Sk h={12} r={99} style={{ marginTop: 16 }} /><Sk w="80%" h={12} style={{ marginTop: 14 }} /></div>
      <div className="card"><Sk w={160} h={16} />{Array.from({ length: 4 }, (_, i) => <div className="sk-row" key={i} style={{ marginTop: 16 }}><div style={{ flex: 1 }}><Sk w="50%" h={13} /><Sk w="30%" h={10} style={{ marginTop: 7 }} /></div><Sk w={60} h={22} r={99} /></div>)}</div>
    </div>
  </Wrap>
);

export const SkProfile = () => (
  <Wrap>
    <Sk w={120} h={30} r={9} />
    <div className="card sk-item" style={{ marginTop: 16 }}><div className="sk-row"><Sk w={64} h={64} r={18} /><div style={{ flex: 1 }}><Sk w="30%" h={20} /><Sk w="20%" h={12} style={{ marginTop: 10 }} /><Sk w="45%" h={12} style={{ marginTop: 10 }} /></div></div></div>
    <SkStats n={5} />
    <div className="emp-grid">{Array.from({ length: 4 }, (_, i) => <div className="card" key={i}><Sk w={170} h={16} />{Array.from({ length: 4 }, (_, j) => <Sk key={j} h={13} style={{ marginTop: 16 }} />)}</div>)}</div>
  </Wrap>
);

export { Wrap as SkWrap };
