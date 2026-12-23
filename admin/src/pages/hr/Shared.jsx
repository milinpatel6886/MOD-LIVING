import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from '../../icons';
import { CATEGORIES, STATUS } from './util';

const TABS = [
  { to: '/attendance/daily', label: 'Daily Attendance' },
  { to: '/attendance/monthly', label: 'Monthly Sheet' },
  { to: '/attendance/salary', label: 'Salary' },
  { to: '/attendance/leaves', label: 'Leaves' },
  { to: '/attendance/employees', label: 'Employees' },
  { to: '/attendance/settings', label: 'Holidays & Rules' },
];

export function HrHeader({ title, description, children }) {
  return (
    <>
      <div className="page-head">
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      <nav className="tabs" aria-label="Attendance sections">
        {TABS.map((t) => <NavLink key={t.to} to={t.to} className={({ isActive }) => (isActive ? 'is-active' : '')}>{t.label}</NavLink>)}
      </nav>
      {children}
    </>
  );
}

// Previous / next stepper around a month or date input.
export function Stepper({ type, value, onChange, onPrev, onNext, label }) {
  return (
    <div className="stepper">
      <button type="button" className="icon-btn" onClick={onPrev} aria-label="Previous"><ChevronLeft size={18} /></button>
      <input type={type} value={value} onChange={(e) => e.target.value && onChange(e.target.value)} aria-label={label} />
      <button type="button" className="icon-btn" onClick={onNext} aria-label="Next"><ChevronRight size={18} /></button>
    </div>
  );
}

export function StatusBadge({ status, leaveType }) {
  if (!status) return null;
  const text = status === 'leave' ? `${leaveType === 'paid' ? 'Paid' : 'Unpaid'} leave` : STATUS[status].label;
  return <span className={`st st--${status}`}>{text}</span>;
}

// Status buttons plus leave type / category / reason. `onChange` receives the full new record (or null to clear).
export function AttendanceEditor({ record, onChange, paidLeaveLeft }) {
  const [reason, setReason] = useState(record?.reason || '');
  const status = record?.status || '';
  const send = (patch) => onChange({ status, leaveType: record?.leaveType || 'paid', category: record?.category || '', reason, ...patch });
  const pick = (s) => (s === status ? onChange(null) : send({ status: s, leaveType: s === 'leave' ? record?.leaveType || 'paid' : '' }));
  const needsDetail = status === 'leave' || status === 'absent' || status === 'half';

  return (
    <div className="att">
      <div className="att__btns" role="group" aria-label="Attendance status">
        {Object.entries(STATUS).map(([key, s]) => (
          <button type="button" key={key} className={`att__btn att__btn--${key} ${status === key ? 'is-on' : ''}`} onClick={() => pick(key)} aria-pressed={status === key}>{s.label}</button>
        ))}
      </div>
      {needsDetail && (
        <div className="att__detail">
          {status === 'leave' && (
            <select value={record.leaveType || 'paid'} onChange={(e) => send({ leaveType: e.target.value })} aria-label="Leave type">
              <option value="paid">Paid leave</option>
              <option value="unpaid">Unpaid leave</option>
            </select>
          )}
          <select value={record.category || ''} onChange={(e) => send({ category: e.target.value })} aria-label="Reason type">
            <option value="">Reason type…</option>
            {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
          <input value={reason} placeholder="Why? (reason)" onChange={(e) => setReason(e.target.value)} onBlur={() => reason !== (record.reason || '') && send({ reason })} aria-label="Reason" />
          {status === 'leave' && record.leaveType === 'paid' && paidLeaveLeft === 0 && <p className="help att__warn">Paid leave quota is over for this month — this day will be unpaid.</p>}
        </div>
      )}
    </div>
  );
}

// Page numbers with previous / next. Renders nothing when everything fits on one page.
export function Pager({ page, pages, onPage, total, size }) {
  if (pages <= 1) return null;
  const from = page * size + 1;
  const to = Math.min(total, (page + 1) * size);
  const nums = [...new Set([0, page - 1, page, page + 1, pages - 1])].filter((n) => n >= 0 && n < pages).sort((a, b) => a - b);
  return (
    <div className="pager">
      <span className="pager__info">{from}–{to} of {total}</span>
      <div className="pager__nav">
        <button type="button" className="icon-btn" onClick={() => onPage(page - 1)} disabled={page === 0} aria-label="Previous page"><ChevronLeft size={16} /></button>
        {nums.map((n, i) => (
          <span key={n} className="pager__num">
            {i > 0 && n - nums[i - 1] > 1 && <em>…</em>}
            <button type="button" className={n === page ? 'is-on' : ''} onClick={() => onPage(n)} aria-current={n === page ? 'page' : undefined}>{n + 1}</button>
          </span>
        ))}
        <button type="button" className="icon-btn" onClick={() => onPage(page + 1)} disabled={page >= pages - 1} aria-label="Next page"><ChevronRight size={16} /></button>
      </div>
    </div>
  );
}
