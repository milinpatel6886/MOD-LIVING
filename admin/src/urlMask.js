// The address bar always shows /admin/?p=<code> instead of the page name (/admin/employees, /admin/leads…),
// so the structure of the admin panel is not visible. The router still works on the real paths underneath:
// a reload or the back / forward buttons turn the code back into the real page first.
const BASE = import.meta.env.BASE_URL.replace(/\/$/, '');

const PATHS = [
  '/', '/login', '/pages', '/header', '/footer', '/home', '/services', '/about', '/projects', '/contact', '/offer', '/site', '/seo',
  '/media', '/leads', '/attendance', '/attendance/daily', '/attendance/monthly', '/attendance/salary', '/attendance/leaves',
  '/attendance/settings', '/employees', '/employees/:id', '/account',
];

const hash = (s) => {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i += 1) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(36).padStart(7, '0');
};

const toCode = new Map(PATHS.map((p) => [p, hash(`modliving-admin:${p}`)]));
const toPath = new Map([...toCode].map(([p, c]) => [c, p]));

function encode(pathname) {
  const path = pathname.replace(/\/+$/, '') || '/';
  if (toCode.has(path)) return toCode.get(path);
  const i = path.lastIndexOf('/');
  const dynamic = `${path.slice(0, i)}/:id`;
  return i > 0 && toCode.has(dynamic) ? `${toCode.get(dynamic)}.${encodeURIComponent(path.slice(i + 1))}` : null;
}

function decode(code) {
  const [base, id] = String(code).split('.');
  const path = toPath.get(base);
  if (!path) return '/';
  return id ? path.replace(':id', decodeURIComponent(id)) : path;
}

// Turn /admin/?p=<code> back into the real address so the router opens the right page.
export function unmask() {
  const code = new URLSearchParams(window.location.search).get('p');
  if (code === null) return;
  window.history.replaceState(window.history.state, '', BASE + decode(code));
}

export function mask(pathname) {
  const code = encode(pathname);
  if (code) window.history.replaceState(window.history.state, '', `${BASE}/?p=${code}`);
}

// Call once before the app renders.
export function startUrlMask() {
  unmask();
  window.addEventListener('popstate', unmask, true);
}
