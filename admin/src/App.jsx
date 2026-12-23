import { useEffect, useLayoutEffect, useMemo, useState } from 'react';
import { BrowserRouter, Navigate, NavLink, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import { CalendarCheck, CheckCircle2, ChevronRight, ExternalLink, FolderOpen, Home, Image as ImageIcon, Inbox, Layers, LayoutDashboard, Wrench, Info, ChevronDown, LogOut, Mail, Menu, Maximize, Minimize, Moon, Search, Settings, Sun, Tag, UserCog, Users, PanelTop, PanelBottom, X, XCircle } from './icons';
import { GlobalSpinner, Spinner } from './components/Spinner';
import { AdminProvider, useAdmin } from './context';
import Editor from './components/Editor';
import { ConfirmProvider } from './components/Confirm';
import { SkForm } from './components/Skeleton';
import Account from './pages/Account';
import Dashboard from './pages/Dashboard';
import Leads from './pages/Leads';
import Login from './pages/Login';
import MediaLibrary from './pages/MediaLibrary';
import Daily from './pages/hr/Daily';
import Employees from './pages/hr/Employees';
import EmployeeProfile from './pages/hr/EmployeeProfile';
import HrSettings from './pages/hr/HrSettings';
import Leaves from './pages/hr/Leaves';
import Monthly from './pages/hr/Monthly';
import Salary from './pages/hr/Salary';
import { useTheme } from './theme';
import { mask } from './urlMask';
import { aboutPage, contactPage, footerPage, headerPage, homeBannerPage, menuPage, servicesPage, offerPage, projectsPage, seoPage, sitePage } from './schemas';
import { asset } from './apiBase';

const SITE_URL = import.meta.env.VITE_SITE_URL || (import.meta.env.DEV ? 'http://localhost:5173' : '/');

const NAV_GROUPS = [
  { label: 'Overview', icon: LayoutDashboard, items: [{ to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true }] },
  {
    label: 'Pages',
    icon: Layers,
    items: [
      { to: '/pages', label: 'All pages · On / Off', icon: Layers },
      { to: '/home', label: 'Home', icon: Home },
      { to: '/services', label: 'Services', icon: Wrench },
      { to: '/about', label: 'About', icon: Info },
      { to: '/projects', label: 'Projects', icon: FolderOpen },
      { to: '/contact', label: 'Contact & Map', icon: Mail },
    ],
  },
  {
    label: 'Site Design',
    icon: PanelTop,
    items: [
      { to: '/header', label: 'Header', icon: PanelTop },
      { to: '/footer', label: 'Footer', icon: PanelBottom },
      { to: '/offer', label: 'Offer Banner', icon: Tag },
      { to: '/site', label: 'Site Settings', icon: Settings },
      { to: '/seo', label: 'SEO & Google', icon: Search },
      { to: '/media', label: 'Media Library', icon: ImageIcon },
    ],
  },
  { label: 'Enquiries', icon: Inbox, items: [{ to: '/leads', label: 'Contact Form Entries', icon: Inbox }] },
  {
    label: 'Team',
    icon: Users,
    items: [
      { to: '/employees', label: 'Employees', icon: Users },
      { to: '/attendance', label: 'Attendance & Salary', icon: CalendarCheck },
    ],
  },
  { label: 'System', icon: UserCog, items: [{ to: '/account', label: 'Account', icon: UserCog }] },
];
const ALL_NAV = NAV_GROUPS.flatMap((g) => g.items.map((i) => ({ ...i, group: g.label })));

function Shell() {
  const { email, logout, content } = useAdmin();
  const [open, setOpen] = useState(false);
  // Desktop: the sidebar can shrink to a slim icon rail (remembered between visits).
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem('modliving:side-collapsed') === '1');
  const [theme, toggleTheme] = useTheme();
  const [full, setFull] = useState(Boolean(document.fullscreenElement));
  useEffect(() => {
    const sync = () => setFull(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', sync);
    return () => document.removeEventListener('fullscreenchange', sync);
  }, []);
  const toggleFull = () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => {});
  const toggleMenu = () => {
    if (window.matchMedia('(max-width: 900px)').matches) return setOpen((o) => !o);
    setCollapsed((v) => {
      localStorage.setItem('modliving:side-collapsed', v ? '0' : '1');
      return !v;
    });
  };
  // In the icon rail the sub-menu opens as a floating panel next to the icon you hover.
  const placeFlyout = (e, count) => {
    const r = e.currentTarget.getBoundingClientRect();
    const h = count * 42 + 64;
    e.currentTarget.style.setProperty('--fly-top', `${Math.max(72, Math.min(r.top, window.innerHeight - h - 12))}px`);
  };
  const { pathname } = useLocation();
  const current = ALL_NAV.find((i) => (i.end ? pathname === i.to : pathname.startsWith(i.to) && i.to !== '/')) || ALL_NAV[0];
  const initial = (email || 'A')[0];
  // Every menu group starts closed. The group of the page you are on opens by itself.
  const [openGroups, setOpenGroups] = useState(() => new Set(["Overview"])); // only Dashboard is open at first
  const toggleGroup = (label) => setOpenGroups((s) => { const n = new Set(s); if (n.has(label)) n.delete(label); else n.add(label); return n; });

  return (
    <div className={`shell ${collapsed ? 'is-collapsed' : ''}`}>
      <aside className={`side ${open ? 'is-open' : ''}`}>
        <div className="side__brand">
          <img className="side__logo" src={asset("/uploads/logo-white-600.png")} alt="MOD LIVING" />
          <img className="side__mark" src={`${import.meta.env.BASE_URL}android-chrome-192x192.png`} alt="" aria-hidden="true" />
        </div>
        <div className="side__scroll" onClick={() => setOpen(false)}>
          {NAV_GROUPS.map((g) => (
            <div key={g.label} className={`side__sec ${openGroups.has(g.label) ? 'is-open' : ''} ${current.group === g.label ? 'has-active' : ''}`} onMouseEnter={(e) => placeFlyout(e, g.items.length)} onFocus={(e) => placeFlyout(e, g.items.length)}>
              <button type="button" className="side__group" title={g.label} aria-expanded={openGroups.has(g.label)} onClick={(e) => { e.stopPropagation(); toggleGroup(g.label); }}>
                <g.icon size={17} />
                <span>{g.label}</span>
                <ChevronDown size={15} className="side__chev" />
              </button>
              <div className="side__sub"><div className="side__sub-title">{g.label}</div><nav>
                {g.items.map(({ to, label, icon: Icon, end }) => (
                  <NavLink key={to} to={to} end={end} tabIndex={openGroups.has(g.label) ? 0 : -1} className={({ isActive }) => (isActive ? 'is-active' : '')}><Icon size={17} /> <span>{label}</span></NavLink>
                ))}
              </nav></div>
            </div>
          ))}
        </div>
        <div className="side__user">
          <span className="avatar">{initial}</span>
          <div><strong>Administrator</strong><small>{email}</small></div>
          <button type="button" onClick={logout} aria-label="Log out" title="Log out"><LogOut size={17} /></button>
        </div>
      </aside>
      {open && <div className="scrim" onClick={() => setOpen(false)} />}
      <div className="main">
        <header className="topbar">
          <button type="button" className="icon-btn menu-toggle" onClick={toggleMenu} aria-label="Toggle menu" aria-expanded={open || !collapsed} title="Toggle menu">{open ? <X size={22} /> : <Menu size={22} />}</button>
          <div className="crumbs"><span>{current.group}</span><ChevronRight size={14} /><strong>{current.label}</strong></div>
          <span className="topbar__space" />
          <button type="button" className="icon-btn" onClick={toggleTheme} aria-label="Toggle dark mode" title={theme === 'dark' ? 'Light mode' : 'Dark mode'}>{theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}</button>
          {document.fullscreenEnabled && <button type="button" className="icon-btn" onClick={toggleFull} aria-label="Toggle full screen" title={full ? 'Exit full screen' : 'Full screen'}>{full ? <Minimize size={18} /> : <Maximize size={18} />}</button>}
          <a href={SITE_URL} target="_blank" rel="noreferrer" className="btn"><ExternalLink size={15} /> <span>View website</span></a>
          <span className="avatar" title={email}>{initial}</span>
        </header>
        <main className="content" key={pathname.split('/')[1]}>{content ? <Outlet /> : <SkForm cards={3} />}</main>
      </div>
    </div>
  );
}

function ProjectsEditor() {
  const { content } = useAdmin();
  const page = useMemo(() => projectsPage(content), []); // eslint-disable-line react-hooks/exhaustive-deps
  return <Editor key="projects" page={page} />;
}

// Nothing in the admin panel is reachable without logging in: every address except /login
// sends visitors to the login page first, and brings them back to the page they asked for.
function RequireAuth() {
  const { email, checking } = useAdmin();
  const location = useLocation();
  if (checking) return <div className="auth"><div className="page-loading" style={{ margin: 'auto' }}><Spinner size={52} /></div></div>;
  if (!email) return <Navigate to="/login" replace state={{ from: location }} />;
  return <Shell />;
}

function LoginRoute() {
  const { email, checking } = useAdmin();
  const { state } = useLocation();
  if (checking) return <div className="auth"><div className="page-loading" style={{ margin: 'auto' }}><Spinner size={52} /></div></div>;
  if (email) return <Navigate to={state?.from?.pathname && state.from.pathname !== '/login' ? state.from.pathname : '/'} replace />;
  return <Login />;
}

function Routed() {
  const { toast } = useAdmin();
  return (
    <>
      <Routes>
        <Route path="login" element={<LoginRoute />} />
        <Route element={<RequireAuth />}>
          <Route index element={<Dashboard />} />
          <Route path="pages" element={<Editor key="pages" page={menuPage} />} />
          <Route path="header" element={<Editor key="header" page={headerPage} />} />
          <Route path="footer" element={<Editor key="footer" page={footerPage} />} />
          <Route path="home" element={<Editor key="home" page={homeBannerPage} />} />
          <Route path="services" element={<Editor key="services" page={servicesPage} />} />
          <Route path="about" element={<Editor key="about" page={aboutPage} />} />
          <Route path="projects" element={<ProjectsEditor />} />
          <Route path="contact" element={<Editor key="contact" page={contactPage} />} />
          <Route path="offer" element={<Editor key="offer" page={offerPage} />} />
          <Route path="site" element={<Editor key="site" page={sitePage} />} />
          <Route path="seo" element={<Editor key="seo" page={seoPage} />} />
          <Route path="media" element={<MediaLibrary />} />
          <Route path="leads" element={<Leads />} />
          <Route path="attendance" element={<Navigate to="daily" replace />} />
          <Route path="attendance/daily" element={<Daily />} />
          <Route path="attendance/monthly" element={<Monthly />} />
          <Route path="attendance/salary" element={<Salary />} />
          <Route path="attendance/leaves" element={<Leaves />} />
          <Route path="employees" element={<Employees />} />
          <Route path="employees/:id" element={<EmployeeProfile />} />
          <Route path="attendance/employees" element={<Navigate to="/employees" replace />} />
          <Route path="attendance/settings" element={<HrSettings />} />
          <Route path="account" element={<Account />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
      {toast && (
        <div className={`toast toast--${toast.kind}`} role="status" key={toast.id}>
          {toast.kind === 'error' ? <XCircle size={18} /> : <CheckCircle2 size={18} />} {toast.message}
        </div>
      )}
      <GlobalSpinner />
    </>
  );
}

// Keeps the address bar showing /admin/?p=<code> instead of the page name (see urlMask.js).
function UrlMask() {
  const { pathname } = useLocation();
  useLayoutEffect(() => mask(pathname), [pathname]);
  return null;
}

export default function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, '')}>
      <UrlMask />
      <AdminProvider>
        <ConfirmProvider>
          <Routed />
        </ConfirmProvider>
      </AdminProvider>
    </BrowserRouter>
  );
}
