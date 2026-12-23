import { useEffect, useMemo, useRef, useState } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight, Download, Mail, Phone, Search, Trash2, WhatsApp, X, Note, Clock } from '../icons';
import { useConfirm } from '../components/Confirm';
import { SkList, SkStats, SkToolbar, lastCount, useRemember } from '../components/Skeleton';
import { api } from '../api';
import { useAdmin } from '../context';
import '../leads.css';

export const STATUSES = [
  { id: 'new', label: 'New' },
  { id: 'contacted', label: 'Contacted' },
  { id: 'interested', label: 'Interested' },
  { id: 'followup', label: 'Follow-up' },
  { id: 'converted', label: 'Converted' },
  { id: 'lost', label: 'Not interested' },
];
const INTERESTS = [{ id: 'hot', label: 'Hot' }, { id: 'warm', label: 'Warm' }, { id: 'cold', label: 'Cold' }];
const WEEK = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const pad = (n) => String(n).padStart(2, '0');
const ymd = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const localDate = (iso) => ymd(new Date(iso));
const today = () => ymd(new Date());
const prettyDate = (s) => new Date(`${s}T00:00:00`).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
const timeOf = (iso) => new Date(iso).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
const digits = (p) => { const d = String(p || '').replace(/\D/g, ''); return d.length === 10 ? `91${d}` : d; };
const csvCell = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
const statusLabel = (id) => STATUSES.find((s) => s.id === id)?.label || id;

function Calendar({ leads, mode, selected, onSelect }) {
  const [month, setMonth] = useState(() => (selected || today()).slice(0, 7));
  const [y, m] = month.split('-').map(Number);
  const first = new Date(y, m - 1, 1);
  const offset = (first.getDay() + 6) % 7;
  const total = new Date(y, m, 0).getDate();
  const counts = useMemo(() => {
    const c = {};
    leads.forEach((l) => {
      const d = mode === 'followup' ? l.followUpDate : localDate(l.createdAt);
      if (d) c[d] = (c[d] || 0) + 1;
    });
    return c;
  }, [leads, mode]);
  const shift = (n) => { const d = new Date(y, m - 1 + n, 1); setMonth(`${d.getFullYear()}-${pad(d.getMonth() + 1)}`); };
  const cells = [...Array(offset).fill(null), ...Array.from({ length: total }, (_, i) => `${month}-${pad(i + 1)}`)];
  const monthTotal = Object.entries(counts).filter(([d]) => d.startsWith(month)).reduce((a, [, n]) => a + n, 0);

  return (
    <section className="cal">
      <header className="cal__head">
        <button type="button" className="icon-btn" onClick={() => shift(-1)} aria-label="Previous month"><ChevronLeft size={18} /></button>
        <div><strong>{first.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}</strong><small>{monthTotal} {mode === 'followup' ? 'follow-ups' : 'enquiries'} this month</small></div>
        <button type="button" className="icon-btn" onClick={() => shift(1)} aria-label="Next month"><ChevronRight size={18} /></button>
      </header>
      <div className="cal__grid">
        {WEEK.map((w) => <span key={w} className="cal__dow">{w}</span>)}
        {cells.map((d, i) => d === null ? <span key={`e${i}`} /> : (
          <button key={d} type="button" className={`cal__day ${counts[d] ? 'has' : ''} ${d === today() ? 'is-today' : ''} ${d === selected ? 'is-sel' : ''}`} onClick={() => onSelect(d === selected ? '' : d)} title={counts[d] ? `${counts[d]} on ${prettyDate(d)}` : prettyDate(d)}>
            <b>{Number(d.slice(8))}</b>
            {counts[d] ? <i>{counts[d]}</i> : null}
          </button>
        ))}
      </div>
      <div className="cal__foot">
        <button type="button" className="btn btn--small" onClick={() => { setMonth(today().slice(0, 7)); onSelect(today()); }}>Today</button>
        {selected && <button type="button" className="btn btn--small" onClick={() => onSelect('')}><X size={13} /> Clear date</button>}
      </div>
    </section>
  );
}

function LeadCard({ lead, onPatch, onDelete }) {
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState('');
  const overdue = lead.followUpDate && lead.followUpDate < today() && !['converted', 'lost'].includes(lead.status);
  const wa = digits(lead.phone);

  const addNote = async () => { if (!note.trim()) return; await onPatch(lead, { addNote: note }); setNote(''); };

  return (
    <article className={`card lead2 lead2--${lead.status}`}>
      <header className="lead2__top">
        <div className="lead2__who">
          <span className="avatar">{(lead.name || '?')[0].toUpperCase()}</span>
          <div>
            <strong>{lead.name}</strong>
            <small>{new Date(lead.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })} · {timeOf(lead.createdAt)}{lead.city ? ` · ${lead.city}` : ''}</small>
          </div>
        </div>
        <div className="lead2__tags">
          {lead.interest && <span className={`tag tag--${lead.interest}`}>{lead.interest}</span>}
          <span className={`pill pill--${lead.status}`}>{statusLabel(lead.status)}</span>
        </div>
      </header>

      <div className="lead2__info">
        <a href={`tel:${lead.phone}`}><Phone size={14} /> {lead.phone}</a>
        {lead.email && <a href={`mailto:${lead.email}`}><Mail size={14} /> {lead.email}</a>}
        {lead.category && <span className="chip-sm">{lead.category}</span>}
      </div>
      {lead.message && <p className="lead__msg">{lead.message}</p>}

      <div className="lead2__ctrl">
        <label>Status
          <select value={lead.status} onChange={(e) => onPatch(lead, { status: e.target.value })}>{STATUSES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}</select>
        </label>
        <div className="pick" role="group" aria-label="Interest level">
          {INTERESTS.map((i) => <button key={i.id} type="button" className={`${lead.interest === i.id ? `is-on pick--${i.id}` : ''}`} onClick={() => onPatch(lead, { interest: lead.interest === i.id ? '' : i.id })}>{i.label}</button>)}
        </div>
        <label>Follow-up on
          <input type="date" value={lead.followUpDate || ''} onChange={(e) => onPatch(lead, { followUpDate: e.target.value })} className={overdue ? 'is-overdue' : ''} />
        </label>
      </div>
      {overdue && <p className="lead2__warn"><Clock size={13} /> Follow-up was due on {prettyDate(lead.followUpDate)}</p>}

      <footer className="lead2__foot">
        <a className="btn btn--small" href={`tel:${lead.phone}`}><Phone size={14} /> Call</a>
        <a className="btn btn--small btn--wa" href={`https://wa.me/${wa}`} target="_blank" rel="noreferrer"><WhatsApp size={15} /> WhatsApp</a>
        <button type="button" className="btn btn--small" onClick={() => setOpen(!open)}><Note size={14} /> Notes{lead.notes?.length ? ` (${lead.notes.length})` : ''}</button>
        <span className="grow" />
        <button type="button" className="icon-btn icon-btn--danger" onClick={() => onDelete(lead)} aria-label={`Delete ${lead.name}`}><Trash2 size={16} /></button>
      </footer>

      {open && (
        <div className="notes">
          {(lead.notes || []).map((n) => (
            <div className="notes__item" key={n.id}>
              <p>{n.text}</p>
              <small>{new Date(n.at).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</small>
              <button type="button" className="icon-btn" onClick={() => onPatch(lead, { deleteNote: n.id })} aria-label="Delete note"><X size={14} /></button>
            </div>
          ))}
          <div className="notes__add">
            <input value={note} placeholder="Write a note — e.g. called, will visit on Sunday…" onChange={(e) => setNote(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && addNote()} />
            <button type="button" className="btn btn--small btn--primary" onClick={addNote} disabled={!note.trim()}>Add</button>
          </div>
        </div>
      )}
    </article>
  );
}

export default function Leads() {
  const { notify } = useAdmin();
  const [leads, setLeads] = useState(null);
  const [status, setStatus] = useState('all');
  const [date, setDate] = useState('');
  const [mode, setMode] = useState('received'); // received | followup
  const [q, setQ] = useState('');
  const [calOpen, setCalOpen] = useState(false);
  const pop = useRef(null);
  const confirm = useConfirm();
  useEffect(() => {
    if (!calOpen) return undefined;
    const h = (e) => { if (pop.current && !pop.current.contains(e.target)) setCalOpen(false); };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, [calOpen]);

  useEffect(() => { api.listLeads().then(setLeads).catch((e) => notify(e.message, 'error')); }, [notify]);

  const patch = async (l, body) => {
    try {
      const res = await api.updateLead(l.id, body);
      setLeads((x) => x.map((i) => (i.id === l.id ? res : i)));
    } catch (e) { notify(e.message, 'error'); }
  };
  const remove = async (l) => {
    if (!(await confirm({ title: `Delete the enquiry from ${l.name}?`, message: "This entry will be removed permanently." }))) return;
    try { await api.deleteLead(l.id); setLeads((x) => x.filter((i) => i.id !== l.id)); } catch (e) { notify(e.message, 'error'); }
  };

  useRemember('leads', leads);
  const all = leads || [];
  const dueNow = all.filter((l) => l.followUpDate && l.followUpDate <= today() && !['converted', 'lost'].includes(l.status)).length;
  const countOf = (s) => all.filter((l) => l.status === s).length;

  const list = all.filter((l) => {
    if (status === 'due' ? !(l.followUpDate && l.followUpDate <= today() && !['converted', 'lost'].includes(l.status)) : status !== 'all' && l.status !== status) return false;
    if (date && (mode === 'followup' ? l.followUpDate : localDate(l.createdAt)) !== date) return false;
    if (q.trim()) { const t = q.toLowerCase(); if (![l.name, l.phone, l.city, l.email, l.message, l.category].some((v) => String(v || '').toLowerCase().includes(t))) return false; }
    return true;
  });
  const dayLeads = date ? all.filter((l) => (mode === 'followup' ? l.followUpDate : localDate(l.createdAt)) === date) : [];

  const exportCsv = () => {
    const rows = [['Received', 'Name', 'Phone', 'Email', 'City', 'Interested in', 'Message', 'Status', 'Interest', 'Follow-up', 'Notes'], ...list.map((l) => [new Date(l.createdAt).toLocaleString('en-IN'), l.name, l.phone, l.email, l.city, l.category, l.message, statusLabel(l.status), l.interest, l.followUpDate, (l.notes || []).map((n) => n.text).join(' | ')])];
    const url = URL.createObjectURL(new Blob([rows.map((r) => r.map(csvCell).join(',')).join('\n')], { type: 'text/csv' }));
    Object.assign(document.createElement('a'), { href: url, download: 'mod-living-leads.csv' }).click();
    URL.revokeObjectURL(url);
  };

  return (
    <>
      <header className="page-head leads-head">
        <div><h1>Contact Form Entries</h1><p>A copy of everything visitors submit on the website contact form. Use the calendar icon to see who contacted you on a particular date.</p></div>
        <div className="row">
          <button type="button" className="btn" onClick={exportCsv} disabled={!list.length}><Download size={16} /> Export</button>
        </div>
      </header>

      {!leads ? <SkStats n={5} /> : <div className="stats stats--sm">
        <button type="button" className="stat stat--btn" onClick={() => setStatus('all')}><small>Total enquiries</small><strong>{all.length}</strong></button>
        <button type="button" className="stat stat--btn" onClick={() => setStatus('new')}><small>New</small><strong>{countOf('new')}</strong></button>
        <button type="button" className="stat stat--btn" onClick={() => setStatus('due')}><small>Follow-ups due</small><strong className={dueNow ? 'warn-text' : ''}>{dueNow}</strong></button>
        <button type="button" className="stat stat--btn" onClick={() => setStatus('interested')}><small>Interested</small><strong>{countOf('interested')}</strong></button>
        <button type="button" className="stat stat--btn stat--accent" onClick={() => setStatus('converted')}><small>Converted</small><strong>{countOf('converted')}</strong></button>
      </div>}

      <div className="toolbar">
        <div className="row">
          <div className="datepick" ref={pop}>
            <button type="button" className={`btn datepick__btn ${date ? 'is-set' : ''}`} onClick={() => setCalOpen(!calOpen)} aria-expanded={calOpen} aria-label="Pick a date" title="Pick a date">
              <CalendarDays size={17} />{date && <span>{prettyDate(date)}</span>}
            </button>
            {calOpen && (
              <div className="datepick__pop">
                <div className="pick pick--full" role="group" aria-label="Calendar shows">
                  <button type="button" className={mode === 'received' ? 'is-on' : ''} onClick={() => setMode('received')}>Received on</button>
                  <button type="button" className={mode === 'followup' ? 'is-on' : ''} onClick={() => setMode('followup')}>Follow-up on</button>
                </div>
                <Calendar leads={all} mode={mode} selected={date} onSelect={(d) => { setDate(d); if (d) setCalOpen(false); }} />
              </div>
            )}
          </div>
          {date && <button type="button" className="btn" onClick={() => setDate('')}><X size={14} /> Clear date</button>}
          <label className="search"><Search size={15} /><input value={q} placeholder="Search name, phone, city…" onChange={(e) => setQ(e.target.value)} /></label>
        </div>
        <div className="chips">
          {[{ id: 'all', label: 'All' }, { id: 'due', label: 'Follow-up due' }, ...STATUSES].map((s) => <button key={s.id} type="button" className={`chip ${status === s.id ? 'is-on' : ''}`} onClick={() => setStatus(s.id)}>{s.label}</button>)}
        </div>
      </div>

      {date && (
        <section className="card daysum">
          <div><strong><CalendarDays size={16} /> {prettyDate(date)}</strong><p className="muted small">{mode === 'followup' ? 'follow-ups planned' : 'people contacted you'}</p></div>
          <p className="big">{dayLeads.length}</p>
          <div className="daysum__rows">
            {STATUSES.map((s) => { const n = dayLeads.filter((l) => l.status === s.id).length; return n ? <span key={s.id} className={`pill pill--${s.id}`}>{s.label}: {n}</span> : null; })}
          </div>
        </section>
      )}
      {!leads && <SkList n={lastCount('leads', 3, 5)} />}
      {leads && list.length === 0 && <div className="card empty-state"><p><strong>{all.length ? 'No entries match these filters.' : 'No entries yet.'}</strong></p><p className="muted">{all.length ? 'Try another date or status.' : 'Every time someone fills the contact form on your website, a copy appears here.'}</p></div>}
      <div className="stack">
        {list.map((l) => <LeadCard key={l.id} lead={l} onPatch={patch} onDelete={remove} />)}
      </div>
    </>
  );
}
