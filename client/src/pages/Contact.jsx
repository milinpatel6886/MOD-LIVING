import { useState } from 'react';
import { CheckCircle2, Loader2, MapPin, Navigation, Send } from 'lucide-react';
import { Reveal } from '../components/motion';
import { useContent } from '../context/ContentContext';
import { submitLead } from '../utils/leadService';
import { validateInquiry } from '../utils/validation';

// Shown when it has content and the admin has not switched it off.
const shown = (o, k) => Boolean(o[k]) && !o[k + 'Hidden'];

const EMPTY = { name: '', phone: '', email: '', city: '', category: '', message: '' };

export default function Contact() {
  const { site, contact: c } = useContent();
  const f = c.fields || {};
  const on = (k) => f[k]?.show !== false && (k !== 'email' || f.email?.show);
  const star = (k) => (f[k]?.required ?? (k === 'city' || k === 'category') ? ' *' : '');
  const lab = (k, t) => (star(k) ? t.replace(/\s*\(optional\)/i, "") + " *" : t);
  const [v, setV] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [sent, setSent] = useState(false);
  const [doneName, setDoneName] = useState('');
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);

  const set = (k) => (e) => {
    setV((x) => ({ ...x, [k]: e.target.value }));
    setErrors((x) => ({ ...x, [k]: undefined }));
    setSent(false);
  };

  const submit = async (e) => {
    e.preventDefault();
    if (busy) return;
    const found = validateInquiry(v, f);
    setErrors(found);
    if (Object.keys(found).length) return;
    setBusy(true);
    const res = await submitLead(v);
    setBusy(false);
    if (!res.saved) { setFailed(true); return; }
    setFailed(false);
    setDoneName(v.name.trim().split(' ')[0]);
    setV(EMPTY);
    setSent(true);
  };

  const field = (k, label, input) => (
    <div className={`field ${errors[k] ? 'has-error' : ''}`}>
      <label htmlFor={k}>{label}</label>
      {input}
      {errors[k] && <p className="field__error" role="alert">{errors[k]}</p>}
    </div>
  );

  return (
    <>
      <section className="page-head">
        <Reveal className="container" y={24}>
          {shown(c, 'eyebrow') && <p className="eyebrow">{c.eyebrow}</p>}
          <h1>{c.title}</h1>
        </Reveal>
      </section>
      <section className="section">
        <Reveal className="container contact">
          <div className="contact__info">
            <h2>{c.infoTitle}</h2>
            {shown(c, 'infoText') && <p>{c.infoText}</p>}
            <dl>
              {shown(site, 'phone') && <><dt>{c.phoneLabel}</dt><dd><a href={`tel:${site.phone.replace(/[^\d+]/g, '')}`}>{site.phone}</a></dd></>}
              {shown(site, 'email') && <><dt>{c.emailLabel}</dt><dd><a href={`mailto:${site.email}`}>{site.email}</a></dd></>}
              {shown(site, 'address') && <><dt>{c.addressLabel}</dt><dd>{site.address}</dd></>}
              {shown(site, 'factoryLocation') && <><dt>{c.factoryLabel}</dt><dd>{site.factoryLocation}</dd></>}
              {shown(site, 'hours') && <><dt>{c.hoursLabel}</dt><dd>{site.hours}</dd></>}
            </dl>
          </div>
          {sent ? (
            <div className="form form--done" role="status" aria-live="polite">
              <span className="done__icon"><CheckCircle2 size={34} /></span>
              <h3>{c.successTitle || "Thank you"}{doneName ? `, ${doneName}` : ""}!</h3>
              <p>{c.successText}</p>
              <button type="button" className="btn btn--dark" onClick={() => setSent(false)}>Submit another enquiry</button>
            </div>
          ) : (
          <form className="form" onSubmit={submit} noValidate>
            <div className="form__row">
              {field('name', c.nameLabel + ' *', <input id="name" value={v.name} onChange={set('name')} autoComplete="name" />)}
              {field('phone', c.phoneFieldLabel + ' *', <input id="phone" type="tel" value={v.phone} onChange={set('phone')} autoComplete="tel" />)}
            </div>
            {on('email') && field('email', lab('email', c.emailFieldLabel), <input id="email" type="email" value={v.email} onChange={set('email')} autoComplete="email" />)}
            {(on('city') || on('category')) && (
              <div className="form__row">
                {on('city') && field('city', lab('city', c.cityLabel), <input id="city" value={v.city} onChange={set('city')} autoComplete="address-level2" />)}
                {on('category') && field('category', lab('category', c.categoryLabel), (
                  <select id="category" value={v.category} onChange={set('category')}>
                    <option value="">{c.categoryPlaceholder}</option>
                    {c.categories.map((x) => <option key={x}>{x}</option>)}
                  </select>
                ))}
              </div>
            )}
            {on('message') && field('message', lab('message', c.messageLabel), <textarea id="message" rows={4} value={v.message} onChange={set('message')} />)}
            <button type="submit" className="btn" disabled={busy}>{busy ? <Loader2 size={17} className="spin" /> : <Send size={17} />} {c.buttonLabel}</button>
            {failed && <p className="field__error" role="alert">Sorry, we could not send your details. Please check your connection and try again{site.phone ? `, or call ${site.phone}` : ""}.</p>}
          </form>
          )}
        </Reveal>
        {/* The map sits under both columns, full width, so the two columns above stay balanced. */}
        {shown(site, 'mapUrl') && site.mapEmbed && (
          <Reveal className="container map">
            <div className="map__head">
              {shown(c, 'mapTitle') && <h3><MapPin size={18} /> {c.mapTitle}</h3>}
              <a className="btn btn--dark map__btn" href={site.mapDirections || site.mapUrl} target="_blank" rel="noopener noreferrer"><Navigation size={16} /> {c.mapButton || 'Open in Google Maps'}</a>
            </div>
            <div className="map__frame">
              <iframe src={site.mapEmbed} title={c.mapTitle || 'Map'} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
              {/* Tapping the map opens Google Maps (the app on phones) with the route ready to start. */}
              <a className="map__tap" href={site.mapDirections || site.mapUrl} target="_blank" rel="noopener noreferrer" aria-label={c.mapButton || 'Open in Google Maps'} />
            </div>
          </Reveal>
        )}
      </section>
    </>
  );
}
