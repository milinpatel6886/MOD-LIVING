import { useLocation } from 'react-router-dom';

// Placeholder shown while the website waits for the server (instead of a spinner).
// Its shape follows the page being opened and the last content this visitor saw: the number of menu links,
// feature tiles, service cards, projects and form fields. First-time visitors get sensible defaults.

const num = (v, fallback, min = 1, max = 12) => {
  const n = Array.isArray(v) ? v.length : Number(v);
  return Number.isFinite(n) && n > 0 ? Math.min(max, Math.max(min, n)) : fallback;
};

function Sk({ w, h, r, className = '', style }) {
  return <span className={`sk ${className}`} style={{ width: w, height: h, borderRadius: r, ...style }} />;
}

const Lines = ({ n = 3, last = '60%', dark }) =>
  Array.from({ length: n }, (_, i) => <Sk key={i} h=".85rem" w={i === n - 1 ? last : '100%'} className={dark ? 'sk--dark' : ''} />);

const Heading = ({ dark, center }) => (
  <div className={`sk-heading ${center ? 'is-center' : ''}`}>
    <Sk w="7rem" h=".8rem" className={dark ? 'sk--dark' : ''} />
    <Sk w="min(26rem, 80%)" h="2.4rem" className={dark ? 'sk--dark' : ''} />
  </div>
);

function HeaderSk({ links, button }) {
  return (
    <div className="sk-header">
      <div className="container sk-header__row">
        <Sk w="9.5rem" h="2.2rem" />
        <div className="sk-header__nav">{Array.from({ length: links }, (_, i) => <Sk key={i} w="4.2rem" h=".8rem" />)}</div>
        <div className="sk-header__act"><Sk w="2.5rem" h="2.5rem" r="50%" />{button && <Sk w="8rem" h="2.5rem" r="50px" />}</div>
      </div>
    </div>
  );
}

function FooterSk() {
  return (
    <div className="sk-footer">
      <div className="container sk-footer__grid">
        <div><Sk w="9rem" h="2.2rem" className="sk--dark" /><div className="sk-stack"><Lines n={3} dark /></div></div>
        {[0, 1, 2].map((c) => (
          <div key={c}><Sk w="6rem" h=".9rem" className="sk--dark" /><div className="sk-stack">{Array.from({ length: 4 }, (_, i) => <Sk key={i} w={`${60 + ((i * 13 + c * 7) % 35)}%`} h=".8rem" className="sk--dark" />)}</div></div>
        ))}
      </div>
    </div>
  );
}

const PageHead = ({ small }) => (
  <div className="sk-pagehead">
    <Sk w="6rem" h=".8rem" className="sk--dark" />
    <Sk w="min(24rem, 70%)" h={small ? '2.4rem' : '3rem'} className="sk--dark" />
  </div>
);

const Card = () => (
  <div className="sk-card"><Sk h="14rem" r="12px" /><Sk w="55%" h="1.1rem" /><Sk w="85%" h=".8rem" /></div>
);

function HomeSk({ c }) {
  const features = num(c?.home?.features?.items, 4, 1, 4);
  const cards = num(c?.home?.services?.items, 4, 1, 4);
  const projects = Math.min(num(c?.projects, 6, 1, 12), 6);
  const show = (k) => c?.home?.[k]?.visible !== false;
  return (
    <>
      <div className="sk-hero">
        <div className="container sk-hero__in">
          <div className="sk-stack sk-stack--lg">
            <Sk w="11rem" h=".8rem" className="sk--dark" />
            <Sk w="min(34rem, 95%)" h="3.4rem" className="sk--dark" />
            <Sk w="min(28rem, 80%)" h="3.4rem" className="sk--dark" />
            <div className="sk-stack"><Lines n={2} last="70%" dark /></div>
            <Sk w="12rem" h="3rem" r="50px" className="sk--dark" />
          </div>
          <Sk className="sk--dark sk-hero__shot" h="22rem" r="16px" />
        </div>
      </div>
      {show('features') && (
        <div className="sk-features" style={{ gridTemplateColumns: `repeat(${features}, 1fr)` }}>
          {Array.from({ length: features }, (_, i) => (
            <div key={i} className="sk-feature"><Sk w="3rem" h="3rem" r="12px" /><div className="sk-stack"><Sk w="70%" h="1rem" /><Sk h=".75rem" /></div></div>
          ))}
        </div>
      )}
      {show('services') && (
        <section className="section"><div className="container">
          <Heading center />
          <div className="sk-cards" style={{ '--n': cards }}>{Array.from({ length: cards }, (_, i) => <Card key={i} />)}</div>
        </div></section>
      )}
      {show('about') && (
        <section className="section section--tint"><div className="container sk-about">
          <Sk h="26rem" r="16px" />
          <div className="sk-stack sk-stack--lg"><Heading /><div className="sk-stack"><Lines n={5} /></div><Sk w="11rem" h="3rem" r="50px" /></div>
        </div></section>
      )}
      {show('projects') && c?.pages?.projects?.enabled !== false && (
        <section className="section"><div className="container">
          <Heading center />
          <div className="sk-gallery">{Array.from({ length: projects }, (_, i) => <Sk key={i} h="17rem" r="14px" />)}</div>
        </div></section>
      )}
    </>
  );
}

function ProjectsSk({ c }) {
  const n = num(c?.projects, 6, 1, 12);
  return (
    <>
      <PageHead />
      <section className="section"><div className="container">
        <div className="sk-filters">{Array.from({ length: 4 }, (_, i) => <Sk key={i} w="5.5rem" h="2.4rem" r="50px" />)}</div>
        <div className="sk-gallery">{Array.from({ length: n }, (_, i) => <Sk key={i} h="17rem" r="14px" />)}</div>
      </div></section>
    </>
  );
}

function ContactSk({ c }) {
  const f = c?.contact?.fields || {};
  const on = (k) => f[k]?.show !== false && (k !== 'email' || f.email?.show);
  // name + phone + category are always asked; email, city and message follow the admin's switches
  const inputs = 2 + ['email', 'city', 'category'].filter(on).length;
  const rows = [c?.site?.phone, c?.site?.email, c?.site?.address, c?.site?.hours].filter((x) => x !== '').length || 3;
  return (
    <>
      <PageHead />
      <section className="section"><div className="container sk-contact">
        <div className="sk-stack sk-stack--lg">
          <Sk w="55%" h="2rem" />
          <div className="sk-stack"><Lines n={2} /></div>
          {Array.from({ length: Math.min(rows, 5) }, (_, i) => <div key={i} className="sk-stack"><Sk w="6rem" h=".7rem" /><Sk w="70%" h="1rem" /></div>)}
          <Sk h="14rem" r="14px" />
        </div>
        <div className="sk-form">
          {Array.from({ length: inputs }, (_, i) => <div key={i} className="sk-stack"><Sk w="6rem" h=".7rem" /><Sk h="3rem" r="8px" /></div>)}
          {on('message') && <div className="sk-stack"><Sk w="6rem" h=".7rem" /><Sk h="7rem" r="8px" /></div>}
          <Sk w="12rem" h="3rem" r="50px" />
        </div>
      </div></section>
    </>
  );
}

function TextPageSk() {
  return (
    <>
      <PageHead small />
      <section className="section"><div className="container sk-about">
        <div className="sk-stack sk-stack--lg">{[0, 1, 2].map((i) => <div key={i} className="sk-stack"><Sk w="55%" h="1.6rem" /><Lines n={4} /></div>)}</div>
        <div className="sk-stack sk-stack--lg"><Sk h="14rem" r="16px" /><div className="sk-stack"><Lines n={4} last="50%" /></div></div>
      </div></section>
    </>
  );
}

export default function PageSkeleton({ cached }) {
  const { pathname } = useLocation();
  const path = pathname.replace(/\/+$/, '') || '/';
  const links = num((cached?.nav || []).filter((l) => l.header), 4, 2, 6);
  const body = path === '/' ? <HomeSk c={cached} /> : path === '/projects' ? <ProjectsSk c={cached} /> : path === '/contact' ? <ContactSk c={cached} /> : <TextPageSk />;
  return (
    <div className="sk-page" role="status" aria-busy="true" aria-label="Loading">
      <HeaderSk links={links} button={cached?.headerCta?.visible !== false} />
      {body}
      <FooterSk />
      <span className="sr-only">Loading…</span>
    </div>
  );
}
