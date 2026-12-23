import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Briefcase, CalendarCheck, Mail, MapPin, Phone, Wallet } from '../../icons';
import { api } from '../../api';
import { useAdmin } from '../../context';
import { Pager, StatusBadge, Stepper } from './Shared';
import { SkProfile } from '../../components/Skeleton';
import { STATUS, WEEKDAYS, dateLabel, days, daysInMonth, money, monthLabel, monthOf, offReason, shiftMonth, todayStr, useEmployees, useHolidays, weekdayOf } from './util';

const Row = ({ k, v }) => (v ? <div className="kv"><span>{k}</span><strong>{v}</strong></div> : null);

export default function EmployeeProfile() {
  const { id } = useParams();
  const nav = useNavigate();
  const { notify } = useAdmin();
  const [employees] = useEmployees();
  const [{ holidays }] = useHolidays();
  const [month, setMonth] = useState(() => monthOf(todayStr()));
  const [records, setRecords] = useState({});
  const [year, setYear] = useState([]);
  const [payroll, setPayroll] = useState(null);
  const [offFilter, setOffFilter] = useState('all');
  const [offPage, setOffPage] = useState(0);
  const OFF_SIZE = 6;

  const emp = (employees || []).find((e) => e.id === id);

  const load = useCallback(() => {
    api.getAttendance({ month }).then((l) => setRecords(Object.fromEntries(l.filter((r) => r.employeeId === id).map((r) => [r.date, r])))).catch((e) => notify(e.message, 'error'));
    api.getPayroll(month).then((p) => setPayroll(p.rows.find((r) => r.employee.id === id) || null)).catch((e) => notify(e.message, 'error'));
  }, [month, id, notify]);
  useEffect(() => { setRecords({}); setPayroll(null); load(); }, [load]);
  useEffect(() => {
    const y = month.slice(0, 4);
    api.getAttendance({ from: `${y}-01-01`, to: `${y}-12-31` }).then((l) => setYear(l.filter((r) => r.employeeId === id))).catch(() => {});
  }, [month.slice(0, 4), id]); // eslint-disable-line react-hooks/exhaustive-deps

  const total = daysInMonth(month);
  const dates = useMemo(() => Array.from({ length: total }, (_, i) => `${month}-${String(i + 1).padStart(2, '0')}`), [month, total]);
  const lead = weekdayOf(`${month}-01`);

  const yearly = useMemo(() => {
    const n = (fn) => year.filter(fn).length;
    return { present: n((r) => r.status === 'present'), absent: n((r) => r.status === 'absent'), half: n((r) => r.status === 'half'), paid: n((r) => r.status === 'leave' && r.leaveType === 'paid'), unpaid: n((r) => r.status === 'leave' && r.leaveType === 'unpaid') };
  }, [year]);
  const allOff = year.filter((r) => r.status !== 'present').sort((a, b) => b.date.localeCompare(a.date));
  const offDays = allOff.filter((r) => offFilter === 'all' || r.status === offFilter);
  const offPages = Math.max(1, Math.ceil(offDays.length / OFF_SIZE));
  const safePage = Math.min(offPage, offPages - 1);
  const shownOff = offDays.slice(safePage * OFF_SIZE, (safePage + 1) * OFF_SIZE);

  if (!employees) return <SkProfile />;
  if (!emp) return <><div className="page-head"><h1>Employee not found</h1></div><div className="card empty-state"><p>This employee does not exist (maybe it was deleted).</p><Link className="btn" to="/employees"><ArrowLeft size={15} /> Back to employees</Link></div></>;

  const joined = emp.joiningDate ? Math.max(0, Math.floor((Date.now() - new Date(emp.joiningDate)) / 86400000 / 30.4)) : null;

  return (
    <>
      <button type="button" className="btn btn--small" onClick={() => nav('/employees')} style={{ marginBottom: '1rem' }}><ArrowLeft size={14} /> All employees</button>

      <section className="card emp-hero">
        <span className="avatar avatar--lg">{emp.name[0].toUpperCase()}</span>
        <div className="emp-hero__main">
          <h2>{emp.name} <span className={`pill pill--${emp.status === 'active' ? 'converted' : 'contacted'}`}>{emp.status}</span></h2>
          <p className="muted">{emp.empCode}{emp.designation ? ` · ${emp.designation}` : ''}{emp.department ? ` · ${emp.department}` : ''}</p>
          <div className="emp-hero__links">
            {emp.phone && <a href={`tel:${emp.phone}`}><Phone size={14} /> {emp.phone}</a>}
            {emp.email && <a href={`mailto:${emp.email}`}><Mail size={14} /> {emp.email}</a>}
            {emp.address && <span><MapPin size={14} /> {emp.address}</span>}
          </div>
        </div>
        <div className="emp-hero__stats">
          <div><small>Monthly salary</small><strong>{money(emp.monthlySalary)}</strong></div>
          <div><small>With us</small><strong>{joined === null ? '—' : joined < 1 ? 'New' : joined < 12 ? `${joined} mo` : `${Math.floor(joined / 12)} yr ${joined % 12} mo`}</strong></div>
        </div>
      </section>

      <div className="toolbar" style={{ marginTop: '1.2rem' }}>
        <Stepper type="month" value={month} onChange={setMonth} onPrev={() => setMonth(shiftMonth(month, -1))} onNext={() => setMonth(shiftMonth(month, 1))} label="Month" />
        <Link className="btn" to="/attendance/salary"><Wallet size={15} /> Open salary sheet</Link>
      </div>

      <div className="stats stats--sm">
        <div className="stat"><small>Present</small><strong>{payroll ? payroll.present : '–'}</strong></div>
        <div className="stat"><small>Half days</small><strong>{payroll ? payroll.half : '–'}</strong></div>
        <div className="stat"><small>Absent</small><strong>{payroll ? payroll.absent : '–'}</strong></div>
        <div className="stat"><small>Leave (paid / unpaid)</small><strong>{payroll ? `${payroll.paidLeavesUsed} / ${payroll.unpaidLeaves}` : '–'}</strong></div>
        <div className="stat stat--accent"><small>Net salary · {monthLabel(month)}</small><strong>{payroll ? money(payroll.net) : '–'}</strong></div>
        <div className="stat"><small>Payment</small><strong>{payroll ? (payroll.paid ? `Paid ${payroll.paidOn?.slice(5) || ''}` : 'Pending') : '–'}</strong></div>
      </div>

      <div className="emp-grid">
        <section className="card">
          <header className="card__head"><span className="card__title"><CalendarCheck size={18} /> Attendance — {monthLabel(month)}</span></header>
          <div className="mcal">
            {WEEKDAYS.map((w) => <span key={w} className="mcal__dow">{w}</span>)}
            {Array(lead).fill(0).map((_, i) => <span key={`e${i}`} />)}
            {dates.map((d) => {
              const r = records[d];
              const off = offReason(emp, d, holidays);
              return <span key={d} className={`mcal__day ${r ? `st--${r.status}` : off ? 'is-off' : ''}`} title={`${dateLabel(d)}${r ? ` — ${STATUS[r.status].label}${r.reason ? `: ${r.reason}` : ''}` : off ? ` — ${off}` : ' — not marked'}`}><b>{Number(d.slice(8))}</b><i>{r ? STATUS[r.status].short : off ? '·' : ''}</i></span>;
            })}
          </div>
          <div className="legend" style={{ marginTop: '.9rem' }}>
            {Object.entries(STATUS).map(([k, s]) => <span key={k}><i className={`dot dot--${k}`} /> {s.short} = {s.label}</span>)}
            <span><i className="dot dot--off" /> Off / holiday</span>
          </div>
        </section>

        <section className="card">
          <header className="card__head"><span className="card__title"><Wallet size={18} /> Salary — {monthLabel(month)}</span></header>
          {!payroll && <p className="muted" style={{ marginTop: '.8rem' }}>No salary data for this month (not joined yet or no records).</p>}
          {payroll && (
            <div className="kvs">
              <Row k="Monthly salary" v={money(payroll.salary)} />
              <Row k="Working days" v={String(payroll.fullWorking)} />
              <Row k="Per-day rate" v={money(payroll.perDay)} />
              <Row k="Paid days" v={String(days(payroll.paidDays))} />
              {payroll.pending > 0 && <Row k="Days not marked" v={String(payroll.pending)} />}
              <Row k="Earned" v={money(payroll.earned)} />
              <Row k="Bonus" v={payroll.bonus ? `+ ${money(payroll.bonus)}` : ''} />
              <Row k="Deduction" v={payroll.deduction ? `− ${money(payroll.deduction)}` : ''} />
              <Row k="Note" v={payroll.adjustNote} />
              <div className="kv kv--total"><span>Net salary</span><strong>{money(payroll.net)}</strong></div>
            </div>
          )}
        </section>

        <section className="card">
          <header className="card__head"><span className="card__title"><Briefcase size={18} /> Details</span></header>
          <div className="kvs">
            <Row k="Employee no." v={emp.empCode} />
            <Row k="Joining date" v={emp.joiningDate && dateLabel(emp.joiningDate)} />
            <Row k="Weekly off" v={(emp.weeklyOff || []).map((d) => WEEKDAYS[d]).join(', ') || 'None'} />
            <Row k="Paid leaves / month" v={String(emp.paidLeavesPerMonth ?? 0)} />
            <Row k="Emergency contact" v={emp.emergencyContact} />
            <Row k="ID proof" v={emp.idProof} />
            <Row k="Bank details" v={emp.bankDetails} />
            <Row k="Notes" v={emp.notes} />
          </div>
        </section>

        <section className="card">
          <header className="card__head"><span className="card__title"><CalendarCheck size={18} /> Leaves & absences — {month.slice(0, 4)}</span></header>
          <div className="chips" style={{ margin: '.8rem 0' }}>
            <span className="st st--present">Present {yearly.present}</span>
            <span className="st st--absent">Absent {yearly.absent}</span>
            <span className="st st--half">Half {yearly.half}</span>
            <span className="st st--leave">Paid leave {yearly.paid}</span>
            <span className="st st--leave">Unpaid leave {yearly.unpaid}</span>
          </div>
          <div className="chips" style={{ marginBottom: '.6rem' }}>
            {[['all', 'All'], ['absent', 'Absent'], ['half', 'Half day'], ['leave', 'Leave']].map(([k, l]) => <button type="button" key={k} className={`chip ${offFilter === k ? 'is-on' : ''}`} onClick={() => { setOffFilter(k); setOffPage(0); }}>{l}</button>)}
          </div>
          {offDays.length === 0 && <p className="muted">{allOff.length ? 'Nothing in this filter.' : 'No leaves or absences this year.'}</p>}
          <div className="offlist">
            {shownOff.map((r) => (
              <div className="mini" key={r.date}><div><strong>{dateLabel(r.date)}</strong><div className="muted small">{r.category || ''}{r.category && r.reason ? ' · ' : ''}{r.reason || (r.category ? '' : 'No reason given')}</div></div><StatusBadge status={r.status} leaveType={r.leaveType} /></div>
            ))}
          </div>
          <Pager page={safePage} pages={offPages} onPage={setOffPage} total={offDays.length} size={OFF_SIZE} />
        </section>
      </div>
    </>
  );
}
