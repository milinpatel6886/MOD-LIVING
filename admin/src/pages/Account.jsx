import { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Circle, Clock, Database, Eye, EyeOff, Inbox, KeyRound, Image as ImageIcon, Mail, RotateCcw, ShieldCheck, Users } from '../icons';
import { api, setToken } from '../api';
import { useAdmin } from '../context';
import { useConfirm } from '../components/Confirm';

// 0-4 score from length and character variety.
function strength(pw) {
  if (!pw) return { score: 0, label: '' };
  let score = 0;
  if (pw.length >= 8) score += 1;
  if (pw.length >= 12) score += 1;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) score += 1;
  if (/\d/.test(pw) && /[^A-Za-z0-9]/.test(pw)) score += 1;
  return { score, label: ['Too weak', 'Weak', 'Okay', 'Good', 'Strong'][score] };
}

export default function Account() {
  const { email, setEmail, setContent, content, notify } = useAdmin();
  const confirm = useConfirm();
  const [form, setForm] = useState({ currentPassword: '', newEmail: email, newPassword: '', confirm: '' });
  const [busy, setBusy] = useState(false);
  const [show, setShow] = useState(false);
  const [counts, setCounts] = useState({});
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const pw = useMemo(() => strength(form.newPassword), [form.newPassword]);

  useEffect(() => {
    Promise.allSettled([api.listEmployees(), api.listLeads(), api.listMedia()]).then(([emp, leads, media]) => setCounts({
      employees: emp.value?.length, leads: leads.value?.length, media: media.value?.length,
    }));
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    if (form.newPassword && form.newPassword !== form.confirm) return notify('The new passwords do not match.', 'error');
    setBusy(true);
    try {
      const res = await api.updateAccount({ currentPassword: form.currentPassword, newPassword: form.newPassword, newEmail: form.newEmail !== email ? form.newEmail : '' });
      setToken(res.token);
      setEmail(res.email);
      setForm({ currentPassword: '', newEmail: res.email, newPassword: '', confirm: '' });
      notify('Account updated. Other devices were signed out.');
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setBusy(false);
    }
  };

  const reset = async () => {
    if (!(await confirm({ title: 'Reset all website content?', message: 'Texts, menus, projects and settings go back to the original defaults. Uploaded files, leads and attendance are kept. This cannot be undone.', confirmLabel: 'Reset everything' }))) return;
    try {
      setContent(await api.resetContent());
      notify('Website content reset to defaults.');
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const tips = [
    { ok: form.newPassword.length >= 8, text: 'At least 8 characters' },
    { ok: /[a-z]/.test(form.newPassword) && /[A-Z]/.test(form.newPassword), text: 'Upper and lower case letters' },
    { ok: /\d/.test(form.newPassword) && /[^A-Za-z0-9]/.test(form.newPassword), text: 'A number and a symbol' },
  ];
  const stats = [
    { icon: Users, label: 'Employees', value: counts.employees },
    { icon: Inbox, label: 'Enquiries', value: counts.leads },
    { icon: ImageIcon, label: 'Media files', value: counts.media },
    { icon: Database, label: 'Projects', value: content.projects.length },
  ];

  const pwInput = (id, key, props = {}) => (
    <div className="pw">
      <input id={id} type={show ? 'text' : 'password'} value={form[key]} onChange={set(key)} {...props} />
      <button type="button" className="icon-btn" onClick={() => setShow(!show)} aria-label={show ? 'Hide passwords' : 'Show passwords'}>{show ? <EyeOff size={17} /> : <Eye size={17} />}</button>
    </div>
  );

  return (
    <>
      <section className="acc-hero">
        <div className="acc-hero__cover" />
        <div className="acc-hero__body">
          <span className="avatar avatar--xl">{(email || 'A')[0].toUpperCase()}</span>
          <div className="acc-hero__who">
            <h1>Administrator</h1>
            <p><Mail size={15} /> {email}</p>
            <div className="acc-hero__tags">
              <span className="st st--present"><ShieldCheck size={13} /> Full access</span>
              <span className="st st--leave"><Clock size={13} /> Stays signed in 12 hours</span>
            </div>
          </div>
          <div className="acc-hero__stats">
            {stats.map(({ icon: Icon, label, value }) => (
              <div key={label}><Icon size={17} /><strong>{value ?? '—'}</strong><span>{label}</span></div>
            ))}
          </div>
        </div>
      </section>

      <div className="account">
        <form className="stack" onSubmit={submit}>
          <section className="card acc-card">
            <header className="acc-card__head"><span className="acc-ico"><Mail size={18} /></span><div><h2>Login email</h2><p>The address you use to sign in to this admin area.</p></div></header>
            <div className="field"><label htmlFor="ne">Email</label><input id="ne" type="email" value={form.newEmail} onChange={set('newEmail')} autoComplete="username" required /></div>
          </section>

          <section className="card acc-card">
            <header className="acc-card__head"><span className="acc-ico"><KeyRound size={18} /></span><div><h2>Change password</h2><p>Leave both boxes empty if you only want to change the email.</p></div></header>
            <div className="field--row">
              <div className="field"><label htmlFor="np">New password</label>{pwInput('np', 'newPassword', { autoComplete: 'new-password', minLength: 8, placeholder: 'At least 8 characters' })}</div>
              <div className="field"><label htmlFor="cp">Confirm new password</label>{pwInput('cp', 'confirm', { autoComplete: 'new-password' })}</div>
            </div>
            {form.newPassword && (
              <div className="strength" aria-live="polite">
                <div className="strength__bar">{[1, 2, 3, 4].map((n) => <i key={n} className={pw.score >= n ? `on s${pw.score}` : ''} />)}</div>
                <span>{pw.label}</span>
              </div>
            )}
          </section>

          <section className="card acc-card acc-confirm">
            <header className="acc-card__head"><span className="acc-ico"><ShieldCheck size={18} /></span><div><h2>Confirm it is you</h2><p>Enter your current password to save any change.</p></div></header>
            <div className="field"><label htmlFor="cur">Current password</label>{pwInput('cur', 'currentPassword', { autoComplete: 'current-password', required: true })}</div>
            <button type="submit" className="btn btn--primary acc-save" disabled={busy}><KeyRound size={16} /> {busy ? 'Saving…' : 'Save changes'}</button>
          </section>
        </form>

        <aside className="stack">
          <section className="card acc-card">
            <header className="acc-card__head"><span className="acc-ico"><ShieldCheck size={18} /></span><div><h2>Strong password</h2><p>Tick all three for a safe password.</p></div></header>
            <ul className="checks">
              {tips.map((t) => <li key={t.text} className={t.ok ? 'is-ok' : ''}>{t.ok ? <CheckCircle2 size={17} /> : <Circle size={17} />}{t.text}</li>)}
            </ul>
            <p className="help">Changing your email or password signs out every other device. Never share these details.</p>
          </section>

          <section className="card acc-card">
            <header className="acc-card__head"><span className="acc-ico"><Database size={18} /></span><div><h2>Where your data lives</h2><p>Stored on your own server.</p></div></header>
            <p className="help" style={{ marginTop: '.8rem' }}>Website content, enquiries and attendance are in your database. Uploaded photos and videos are in <code>server/uploads</code>. Take regular backups of both.</p>
          </section>

          <section className="card acc-card acc-danger">
            <header className="acc-card__head"><span className="acc-ico acc-ico--bad"><RotateCcw size={18} /></span><div><h2>Danger zone</h2><p>Reset website content to the original defaults.</p></div></header>
            <p className="help" style={{ margin: '.8rem 0 1rem' }}>Texts, menus, pages and projects go back to the start. Uploaded files, enquiries and attendance are not touched.</p>
            <button type="button" className="btn btn--danger" onClick={reset}><RotateCcw size={16} /> Reset content</button>
          </section>
        </aside>
      </div>
    </>
  );
}
