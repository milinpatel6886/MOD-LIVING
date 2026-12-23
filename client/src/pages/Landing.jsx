import { Navigate, useParams } from 'react-router-dom';
import { ArrowRight, Check } from 'lucide-react';
import { Reveal } from '../components/motion';
import { Media, SmartLink } from '../components/Media';
import { useContent } from '../context/ContentContext';

// Service pages such as /best-modular-kitchen-in-ahmedabad. Their text, questions and photo come from Admin > SEO & Google.
export default function Landing() {
  const { slug } = useParams();
  const { seo, pages } = useContent();
  const page = (seo?.landing || []).find((l) => l.slug === slug && l.visible !== false);
  if (!page) return <Navigate to="/" replace />;
  const faqs = (page.faqs || []).filter((f) => f.q && f.a);
  const others = (seo.landing || []).filter((l) => l.visible !== false && l.slug !== slug);
  return (
    <>
      <section className="page-head">
        <Reveal className="container" y={24}>
          <nav className="crumbs" aria-label="Breadcrumb"><SmartLink to="/">Home</SmartLink> <span aria-hidden="true">›</span> <span>{page.h1}</span></nav>
          <h1>{page.h1}</h1>
          {page.intro && <p className="landing__intro">{page.intro}</p>}
        </Reveal>
      </section>
      <section className="section">
        <div className="container landing">
          <div className="landing__main">
            {(page.sections || []).filter((s) => s.h && s.t).map((s) => (
              <Reveal key={s.h}>
                <h2>{s.h}</h2>
                <p>{s.t}</p>
              </Reveal>
            ))}
            {faqs.length > 0 && (
              <Reveal>
                <h2>Frequently asked questions</h2>
                <div className="faq">
                  {faqs.map((f) => (
                    <details key={f.q}>
                      <summary>{f.q}</summary>
                      <p>{f.a}</p>
                    </details>
                  ))}
                </div>
              </Reveal>
            )}
          </div>
          <aside className="landing__side">
            {page.image && <Media src={page.image} alt={page.h1} className="landing__img" />}
            {(page.points || []).length > 0 && (
              <ul className="landing__points">
                {page.points.map((p) => <li key={p}><Check size={18} /> {p}</li>)}
              </ul>
            )}
            {(!pages.contact || pages.contact.enabled) && (
              <SmartLink to="/contact" className="btn">Book a consultation <ArrowRight size={18} /></SmartLink>
            )}
            {others.length > 0 && (
              <nav className="landing__more" aria-label="More from us">
                <h3>More from us</h3>
                {others.map((o) => <SmartLink key={o.slug} to={`/${o.slug}`}>{o.h1}</SmartLink>)}
              </nav>
            )}
          </aside>
        </div>
      </section>
    </>
  );
}
