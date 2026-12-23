import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { ensureAdmin } from './lib/auth.js';
import { flush, initStore } from './lib/store.js';
import { ADMIN_DIST, CLIENT_DIST, UPLOAD_DIR } from './lib/paths.js';
import adminRoutes from './routes/admin.js';
import publicRoutes from './routes/public.js';
import { getContent } from './lib/content.js';
import { findRoute, llmsTxt, renderNotFound, renderPage, robotsTxt, sitemapXml } from './lib/seo.js';

fs.mkdirSync(UPLOAD_DIR, { recursive: true });
try {
  await initStore();
} catch (err) {
  console.error(`[db] ${err.message}`);
  process.exit(1);
}
ensureAdmin();

const app = express();
const PORT = Number(process.env.PORT) || 5000;
const origins = (process.env.CORS_ORIGINS || '').split(',').map((s) => s.trim()).filter(Boolean);

app.disable('x-powered-by');
// Behind a hosting proxy (Render, Railway, nginx...) the real visitor IP is in X-Forwarded-For; without this every visitor shares one rate limit.
app.set('trust proxy', Number(process.env.TRUST_PROXY ?? (process.env.NODE_ENV === 'production' ? 1 : 0)));
app.use(helmet({ contentSecurityPolicy: false, crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(cors({ origin: origins.length ? origins : false }));
app.use(express.json({ limit: '2mb' }));

// A save is only reported as successful once MongoDB has really stored it.
app.use('/api', (req, res, next) => {
  if (req.method === 'GET' || req.method === 'HEAD') return next();
  const send = res.json.bind(res);
  res.json = (body) => {
    if (res.statusCode >= 400) return send(body);
    flush().then(() => send(body), () => { res.status(500); send({ error: 'Could not save to the database. Please try again.' }); });
    return res;
  };
  next();
});

app.use('/uploads', express.static(UPLOAD_DIR, { maxAge: '7d' }));
app.use('/uploads', (req, res) => res.status(404).end()); // a missing upload is a 404, never the website's HTML
app.get('/api/health', (req, res) => res.json({ ok: true }));
app.use('/api', publicRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api', (req, res) => res.status(404).json({ error: 'Not found.' }));

// In production the built admin panel and website are served from this same server.
function serveSpa(mount, dist) {
  if (!fs.existsSync(path.join(dist, 'index.html'))) return;
  app.use(mount, express.static(dist, { index: false, maxAge: '1h' }));
  app.get(mount === '/' ? '*' : `${mount}/*`, (req, res) => res.sendFile(path.join(dist, 'index.html')));
}
serveSpa('/admin', ADMIN_DIST);
// The public website. Every page is sent as real HTML (title, description, structured data and text) so that Google and
// AI assistants, which mostly do not run JavaScript, can read it. React then takes over in the browser.
function serveSite() {
  const indexFile = path.join(CLIENT_DIST, 'index.html');
  if (!fs.existsSync(indexFile)) return;
  const originOf = (req) => (process.env.PUBLIC_SITE_URL || '').trim().replace(/\/$/, '') || `${req.protocol}://${req.get('host')}`;
  let cached = { mtime: 0, html: '' };
  const template = () => {
    const mtime = fs.statSync(indexFile).mtimeMs;
    if (mtime !== cached.mtime) cached = { mtime, html: fs.readFileSync(indexFile, 'utf8') };
    return cached.html;
  };
  const text = (type, fn) => (req, res) => res.type(type).set('Cache-Control', 'public, max-age=3600').send(fn(getContent(), originOf(req)));
  app.get('/robots.txt', (req, res) => res.type('text/plain').send(robotsTxt(originOf(req))));
  app.get('/sitemap.xml', text('application/xml', sitemapXml));
  app.get('/llms.txt', text('text/plain; charset=utf-8', llmsTxt));
  app.use('/', express.static(CLIENT_DIST, { index: false, maxAge: '1h' }));
  app.get('*', (req, res) => {
    // /contact/ and /contact are the same page: send one canonical address to search engines.
    if (req.path.length > 1 && req.path.endsWith('/')) return res.redirect(301, req.path.replace(/\/+$/, '') + req.url.slice(req.path.length));
    if (path.extname(req.path)) return res.status(404).type('text/plain').send('Not found');
    const content = getContent();
    const route = findRoute(content, req.path);
    res.set('Cache-Control', 'no-cache');
    if (!route) return res.status(404).type('html').send(renderNotFound(template()));
    res.type('html').send(renderPage(template(), content, route, originOf(req)));
  });
}
serveSite();

app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ error: err.status && err.status < 500 ? err.message : 'Server error.' });
});

app.listen(PORT, () => console.log(`[server] http://localhost:${PORT}`));
