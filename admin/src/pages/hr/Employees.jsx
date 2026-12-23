import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useConfirm } from '../../components/Confirm';
import { SkCards, SkStats, lastCount, useRemember } from '../../components/Skeleton';
import { CalendarCheck, Mail, Pencil, Phone, Plus, Search, Trash2, Users, Wallet, X } from '../../icons';
import { api } from '../../api';
import { useAdmin } from '../../context';
import { STATUS, WEEKDAYS, money, todayStr, useEmployees } from './util';

const EMPTY = {
  empCode: '', name: '', phone: '', email: '', designation: '', department: '', joiningDate: todayStr(), monthlySalary: '', paidLeavesPerMonth: 1,
  weeklyOff: [0], address: '', emergencyContact: '', idProof: '', bankDetails: '', notes: '', status: 'active',
};

export function EmployeeForm({ employee, onClose, onSaved }) {
  const { notify } = useAdmin();
  const [v, setV] = useState({ ...EMPTY, ...employee });
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setV((x) => ({ ...x, [k]: e.target.value }));
  const toggleDay = (d) => setV((x) => ({ ...x, weeklyOff: x.weeklyOff.includes(d) ? x.weeklyOff.filter((n) => n !== d) : [...x.weeklyOff, d] }));

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      if (employee?.id) await api.updateEmployee(employee.id, v);
      else await api.createEmployee(v);
      notify(employee?.id ? 'Employee updated' : 'Employee added');
      onSaved();
    } catch (err) {
      notify(err.message, 'error');
      setBusy(false);
    }
  };

  const f = (k, label, props = {}, half = true) => (
    <div className={`field ${half ? 'field--half' : ''}`}>
      <label htmlFor={`e-${k}`}>{label}</label>
      <input id={`e-${k}`} value={v[k] ?? ''} onChange={set(k)} {...props} />
    </div>
  );

  return (
    <div className="modal" role="dialog" aria-modal="true" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <form className="modal__box modal__box--form" onSubmit={submit}>
        <header className="modal__head">
          <h3>{employee?.id ? 'Edit employee' : 'Add employee'}</h3>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close"><X size={18} /></button>
        </header>
        <div className="modal__body">
          <h4 className="sub">Basic details</h4>
          <div className="fields">
            {f('name', 'Full name *', { required: true, autoFocus: true })}
            {f('empCode', 'Employee number', { placeholder: 'Auto (EMP001…)' })}
            {f('phone', 'Phone number', { type: 'tel' })}
            {f('email', 'Email', { type: 'email' })}
            {f('designation', 'Designation / role')}
            {f('department', 'Department')}
            {f('joiningDate', 'Joining date', { type: 'date' })}
            <div className="field field--half">
              <label htmlFor="e-status">Status</label>
              <select id="e-status" value={v.status} onChange={set('status')}>
                <option value="active">Active</option>
                <option value="inactive">Inactive (left / on hold)</option>
              </select>
            </div>
          </div>
          <h4 className="sub">Salary & leave rules</h4>
          <div className="fields">
            {f('monthlySalary', 'Monthly salary (₹) *', { type: 'number', min: 0, required: true })}
            {f('paidLeavesPerMonth', 'Paid leaves per month', { type: 'number', min: 0, step: 0.5 })}
            <div className="field">
              <label>Weekly off days</label>
              <div className="chips">
                {WEEKDAYS.map((d, i) => (
                  <button type="button" key={d} className={`chip ${v.weeklyOff.includes(i) ? 'is-on' : ''}`} onClick={() => toggleDay(i)} aria-pressed={v.weeklyOff.includes(i)}>{d}</button>
                ))}
              </div>
              <p className="help">These days are not counted as working days and are paid as part of the monthly salary.</p>
            </div>
          </div>
          <h4 className="sub">Other details</h4>
          <div className="fields">
            {f('emergencyContact', 'Emergency contact')}
            {f('idProof', 'ID proof (Aadhaar / PAN no.)')}
            <div className="field"><label htmlFor="e-address">Address</label><textarea id="e-address" rows={2} value={v.address} onChange={set('address')} /></div>
            <div className="field"><label htmlFor="e-bank">Bank details (for salary transfer)</label><textarea id="e-bank" rows={2} value={v.bankDetails} onChange={set('bankDetails')} /></div>
            <div className="field"><label htmlFor="e-notes">Notes</label><textarea id="e-notes" rows={2} value={v.notes} onChange={set('notes')} /></div>
          </div>
        </div>
        <footer className="modal__foot">
          <button type="button" className="btn" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn btn--primary" disabled={busy}>{busy ? 'Saving…' : employee?.id ? 'Save changes' : 'Add employee'}</button>
        </footer>
      </form>
    </div>
  );
}

const tenure = (d) => {
  if (!d) return '';
  const m = Math.max(0, Math.floor((Date.now() - new Date(d)) / 86400000 / 30.4));
  return m < 1 ? 'New joiner' : m < 12 ? `${m} month${m > 1 ? 's' : ''}` : `${Math.floor(m / 12)} yr${m >= 24 ? 's' : ''}${m % 12 ? ` ${m % 12} mo` : ''}`;
};

export default function Employees() {
  const { notify } = useAdmin();
  const confirm = useConfirm();
  const [employees, reload] = useEmployees();
  const [editing, setEditing] = useState(null); // null = closed, {} = new
  const [q, setQ] = useState('');
  const [show, setShow] = useState('active');
  const [view, setView] = useState(() => localStorage.getItem('modliving:emp-view') || 'cards');
  const [today, setToday] = useState({}); // employeeId -> today's status

  useEffect(() => {
    const d = todayStr();
    api.getAttendance({ from: d, to: d }).then((l) => setToday(Object.fromEntries(l.map((r) => [r.employeeId, r.status])))).catch(() => {});
  }, []);
  const pick = (v) => { setView(v); try { localStorage.setItem('modliving:emp-view', v); } catch { /* ignore */ } };

  useRemember('employees', employees);
  const all = employees || [];
  const active = all.filter((e) => e.status === 'active');
  const payroll = active.reduce((a, e) => a + Number(e.monthlySalary || 0), 0);
  const presentNow = active.filter((e) => today[e.id] === 'present' || today[e.id] === 'half').length;
  const list = all.filter((e) => (show === 'all' || e.status === show) && `${e.name} ${e.empCode} ${e.phone} ${e.designation} ${e.department}`.toLowerCase().includes(q.toLowerCase()));

  const remove = async (e) => {
    const ok = await confirm({ title: `Delete ${e.name}?`, message: 'Their attendance and salary records will be deleted too. To keep the history, set the status to Inactive instead.', confirmLabel: 'Delete employee' });
    if (!ok) return;
    try {
      await api.deleteEmployee(e.id);
      notify('Employee deleted');
      reload();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const mark = (e) => (today[e.id] ? <span className={`st st--${today[e.id]}`}>{STATUS[today[e.id]].label} today</span> : <span className="st st--none">Not marked today</span>);
  const actions = (e) => (
    <>
      <button type="button" className="icon-btn" onClick={() => setEditing(e)} aria-label={`Edit ${e.name}`} title="Edit"><Pencil size={16} /></button>
      <button type="button" className="icon-btn icon-btn--danger" onClick={() => remove(e)} aria-label={`Delete ${e.name}`} title="Delete"><Trash2 size={16} /></button>
    </>
  );

  return (
    <>
      <header className="page-head leads-head">
        <div><h1>Employees</h1><p>Your team in one place. Open a person to see their attendance, leaves and salary.</p></div>
        <button type="button" className="btn btn--primary" onClick={() => setEditing({})}><Plus size={16} /> Add employee</button>
      </header>

      {!employees ? <SkStats n={4} /> : (
        <div className="emp-kpis">
          <div className="emp-kpi"><span className="emp-kpi__ico"><Users size={20} /></span><div><strong>{all.length}</strong><small>Total employees</small></div></div>
          <div className="emp-kpi"><span className="emp-kpi__ico emp-kpi__ico--green"><CalendarCheck size={20} /></span><div><strong>{presentNow}<span>/{active.length}</span></strong><small>Present today</small></div></div>
          <div className="emp-kpi"><span className="emp-kpi__ico emp-kpi__ico--amber"><Users size={20} /></span><div><strong>{all.length - active.length}</strong><small>Inactive</small></div></div>
          <div className="emp-kpi emp-kpi--accent"><span className="emp-kpi__ico emp-kpi__ico--blue"><Wallet size={20} /></span><div><strong>{money(payroll)}</strong><small>Monthly payroll</small></div></div>
        </div>
      )}

      <div className="toolbar">
        <div className="row">
          <label className="search"><Search size={16} /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, number, phone…" aria-label="Search employees" /></label>
          <div className="seg">
            {['active', 'inactive', 'all'].map((s) => <button type="button" key={s} className={show === s ? 'is-on' : ''} onClick={() => setShow(s)}>{s[0].toUpperCase() + s.slice(1)}</button>)}
          </div>
        </div>
        <div className="seg" role="group" aria-label="View">
          <button type="button" className={view === 'cards' ? 'is-on' : ''} onClick={() => pick('cards')}>Cards</button>
          <button type="button" className={view === 'table' ? 'is-on' : ''} onClick={() => pick('table')}>Table</button>
        </div>
      </div>

      {!employees && <SkCards n={lastCount('employees', 3)} />}
      {employees && list.length === 0 && (
        <div className="card empty-state">
          <p><strong>{all.length ? 'No employees match.' : 'No employees yet.'}</strong></p>
          {!all.length && <p className="muted">Click “Add employee” to add your first one.</p>}
        </div>
      )}

      {employees && view === 'cards' && (
        <div className="emp-cards">
          {list.map((e) => (
            <article className={`card emp-card emp-card--pro ${e.status !== 'active' ? 'is-inactive' : ''}`} key={e.id}>
              <div className="emp-card__cover" />
              <Link to={`/employees/${e.id}`} className="emp-card__id">
                <span className="avatar avatar--lg">{e.name[0].toUpperCase()}</span>
                <strong>{e.name}</strong>
                <small>{e.designation || 'Team member'}{e.department ? ` · ${e.department}` : ''}</small>
              </Link>
              <div className="emp-card__tags">{e.status === 'active' ? mark(e) : <span className="st st--none">Inactive</span>}<span className="chip-sm">{e.empCode}</span></div>
              <ul className="emp-card__list">
                <li><Phone size={15} /><span>{e.phone || 'No phone added'}</span></li>
                <li><Mail size={15} /><span>{e.email || 'No email added'}</span></li>
                <li><Wallet size={15} /><span><b>{money(e.monthlySalary)}</b> / month</span></li>
                <li><CalendarCheck size={15} /><span>{e.joiningDate ? `Joined ${e.joiningDate}` : 'Joining date not set'}{tenure(e.joiningDate) ? ` · ${tenure(e.joiningDate)}` : ''}</span></li>
              </ul>
              <footer className="emp-card__foot">
                <Link className="btn btn--small btn--primary" to={`/employees/${e.id}`}>View profile</Link>
                <span className="grow" />
                {actions(e)}
              </footer>
            </article>
          ))}
        </div>
      )}

      {employees && view === 'table' && list.length > 0 && (
        <div className="table-wrap card card--flush">
          <table className="table emp-table">
            <thead><tr><th>Employee</th><th>Contact</th><th>Role</th><th>Today</th><th className="num">Salary / month</th><th /></tr></thead>
            <tbody>
              {list.map((e) => (
                <tr key={e.id}>
                  <td><Link to={`/employees/${e.id}`} className="emp-row"><span className="avatar">{e.name[0].toUpperCase()}</span><span><strong>{e.name}</strong><small>{e.empCode}</small></span></Link></td>
                  <td>{e.phone || '—'}<small>{e.email}</small></td>
                  <td>{e.designation || '—'}<small>{e.department}</small></td>
                  <td>{e.status === 'active' ? mark(e) : <span className="st st--none">Inactive</span>}</td>
                  <td className="num">{money(e.monthlySalary)}</td>
                  <td className="actions">{actions(e)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {editing && <EmployeeForm employee={editing.id ? editing : null} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); reload(); }} />}
    </>
  );
}
