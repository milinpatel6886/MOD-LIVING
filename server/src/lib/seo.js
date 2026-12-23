// Search-engine and AI-assistant optimisation.
// The website is a React app, and most crawlers (and AI assistants such as ChatGPT, Claude, Perplexity) do not run JavaScript.
// So for every page the server sends real HTML: title, description, canonical, social tags, structured data (JSON-LD)
// and the page text itself. React then takes over for visitors.

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const clean = (s) => String(s ?? '').replace(/\s+/g, ' ').trim();
// Texts like "[Phone number — to be provided]" are placeholders: never publish them.
const real = (s) => {
  const v = clean(s);
  return v && !/^\[.*\]$/.test(v) ? v : '';
};
const jsonLd = (obj) => `<script type="application/ld+json">${JSON.stringify(obj).replace(/</g, '\\u003c')}</script>`;

export const AI_BOTS = [
  'GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-User', 'Claude-SearchBot', 'anthropic-ai', 'PerplexityBot',
  'Perplexity-User', 'Google-Extended', 'Applebot-Extended', 'Bingbot', 'DuckDuckBot', 'CCBot', 'cohere-ai', 'MistralAI-User', 'Meta-ExternalAgent',
];

const seoOf = (c) => c.seo || {};
const landingPages = (c) => (seoOf(c).landing || []).filter((l) => l.visible !== false && /^[a-z0-9-]+$/.test(l.slug || '') && l.h1);

// Pages that exist, from the admin's on/off switches.
export function routes(c) {
  const list = [{ path: '/', kind: 'home' }];
  if (c.pages?.projects?.enabled !== false) list.push({ path: '/projects', kind: 'projects' });
  if (c.pages?.contact?.enabled !== false) list.push({ path: '/contact', kind: 'contact' });
  for (const l of landingPages(c)) list.push({ path: `/${l.slug}`, kind: 'landing', landing: l });
  return list;
}

export function findRoute(c, pathname) {
  return routes(c).find((r) => r.path === pathname) || null;
}

const abs = (origin, p) => (!p ? '' : /^https?:\/\//i.test(p) ? p : origin + (p.startsWith('/') ? p : '/' + p));
const clip = (s, n) => (s.length > n ? s.slice(0, n - 1).replace(/\s+\S*$/, '') + '…' : s);

export function pageMeta(c, route) {
  const site = c.site || {};
  const seo = seoOf(c);
  const name = site.name || 'MOD LIVING';
  let title;
  let description;
  if (route.kind === 'home') {
    title = seo.home?.title || site.metaTitle || name;
    description = seo.home?.description || site.metaDescription || '';
  } else if (route.kind === 'projects') {
    title = seo.projects?.title || `Projects — ${name}`;
    description = seo.projects?.description || `Projects by ${name}.`;
  } else if (route.kind === 'contact') {
    title = seo.contact?.title || `Contact — ${name}`;
    description = seo.contact?.description || `Contact ${name}.`;
  } else {
    title = route.landing.title || `${route.landing.h1} | ${name}`;
    description = route.landing.description || route.landing.intro || '';
  }
  return { title: clip(clean(title), 75), description: clip(clean(description), 170) };
}

function faqsFor(c, route) {
  const seo = seoOf(c);
  const list = route.kind === 'home' ? seo.faqs : route.kind === 'landing' ? route.landing.faqs : [];
  return (list || []).filter((f) => clean(f.q) && clean(f.a));
}

// ─────────── Structured data (what Google and AI assistants read as facts) ───────────
function structuredData(c, route, origin) {
  const site = c.site || {};
  const seo = seoOf(c);
  const name = site.name || 'MOD LIVING';
  const url = origin + route.path;
  const businessId = `${origin}/#business`;
  const services = (c.home?.services?.items || []).filter((s) => clean(s.name));
  const address = { '@type': 'PostalAddress', addressLocality: seo.city || 'Ahmedabad', addressRegion: seo.region || 'Gujarat', addressCountry: seo.country || 'IN' };
  if (real(site.address)) address.streetAddress = real(site.address);
  if (real(seo.postalCode)) address.postalCode = real(seo.postalCode);

  const business = {
    '@type': ['FurnitureStore', 'HomeAndConstructionBusiness'],
    '@id': businessId,
    name,
    url: origin + '/',
    description: clean(seo.aiSummary) || clean(site.metaDescription),
    logo: abs(origin, site.logo),
    image: [abs(origin, site.ogImage), abs(origin, site.logo)].filter(Boolean),
    address,
    areaServed: (seo.areasServed || []).filter(clean).map((n) => ({ '@type': 'Place', name: clean(n) })),
    knowsAbout: ['Modular kitchens', 'Wardrobes', 'Bedroom furniture', 'TV units', 'Interior furniture'],
  };
  if (real(site.phone)) business.telephone = real(site.phone);
  if (real(site.email)) business.email = real(site.email);
  if (real(site.hours)) business.openingHours = real(site.hours);
  if (real(seo.priceRange)) business.priceRange = real(seo.priceRange);
  const lat = parseFloat(seo.latitude);
  const lng = parseFloat(seo.longitude);
  if (Number.isFinite(lat) && Number.isFinite(lng)) business.geo = { '@type': 'GeoCoordinates', latitude: lat, longitude: lng };
  if (real(site.mapUrl)) business.hasMap = real(site.mapUrl);
  const same = [real(seo.googleBusinessUrl), ...(seo.social || []).map(real)].filter(Boolean);
  if (same.length) business.sameAs = same;
  if (services.length) {
    business.hasOfferCatalog = {
      '@type': 'OfferCatalog',
      name: `${name} products and services`,
      itemListElement: services.map((s) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: clean(s.name), description: clean(s.text), areaServed: seo.city || 'Ahmedabad', provider: { '@id': businessId } } })),
    };
  }

  const meta = pageMeta(c, route);
  const graph = [
    business,
    { '@type': 'WebSite', '@id': `${origin}/#website`, url: origin + '/', name, inLanguage: 'en-IN', publisher: { '@id': businessId } },
    { '@type': route.kind === 'contact' ? 'ContactPage' : 'WebPage', '@id': `${url}#webpage`, url, name: meta.title, description: meta.description, isPartOf: { '@id': `${origin}/#website` }, about: { '@id': businessId }, inLanguage: 'en-IN' },
  ];
  if (route.path !== '/') {
    const crumbs = [{ n: 'Home', u: origin + '/' }, { n: route.kind === 'landing' ? route.landing.h1 : route.kind === 'projects' ? 'Projects' : 'Contact', u: url }];
    graph.push({ '@type': 'BreadcrumbList', itemListElement: crumbs.map((x, i) => ({ '@type': 'ListItem', position: i + 1, name: x.n, item: x.u })) });
  }
  if (route.kind === 'landing') {
    graph.push({ '@type': 'Service', name: route.landing.h1, serviceType: route.landing.h1, description: clean(route.landing.intro), areaServed: { '@type': 'City', name: seo.city || 'Ahmedabad' }, provider: { '@id': businessId }, url });
  }
  const faqs = faqsFor(c, route);
  if (faqs.length) {
    graph.push({ '@type': 'FAQPage', '@id': `${url}#faq`, mainEntity: faqs.map((f) => ({ '@type': 'Question', name: clean(f.q), acceptedAnswer: { '@type': 'Answer', text: clean(f.a) } })) });
  }
  return { '@context': 'https://schema.org', '@graph': graph };
}

// ─────────── <head> tags ───────────
export function headTags(c, route, origin, { noindex = false } = {}) {
  const site = c.site || {};
  const seo = seoOf(c);
  const { title, description } = pageMeta(c, route);
  const url = origin + route.path;
  const image = abs(origin, site.ogImage);
  const tags = [
    `<title>${esc(title)}</title>`,
    `<meta name="description" content="${esc(description)}" />`,
    `<link rel="canonical" href="${esc(url)}" />`,
    noindex ? '<meta name="robots" content="noindex,follow" />' : '<meta name="robots" content="index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1" />',
    (seo.keywords || []).length ? `<meta name="keywords" content="${esc(seo.keywords.map(clean).filter(Boolean).join(', '))}" />` : '',
    `<meta name="geo.region" content="IN-GJ" />`,
    `<meta name="geo.placename" content="${esc(seo.city || 'Ahmedabad')}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="${esc(site.name || 'MOD LIVING')}" />`,
    `<meta property="og:locale" content="en_IN" />`,
    `<meta property="og:title" content="${esc(title)}" />`,
    `<meta property="og:description" content="${esc(description)}" />`,
    `<meta property="og:url" content="${esc(url)}" />`,
    image ? `<meta property="og:image" content="${esc(image)}" />` : '',
    `<meta name="twitter:card" content="${image ? 'summary_large_image' : 'summary'}" />`,
    `<meta name="twitter:title" content="${esc(title)}" />`,
    `<meta name="twitter:description" content="${esc(description)}" />`,
    image ? `<meta name="twitter:image" content="${esc(image)}" />` : '',
    `<link rel="alternate" hreflang="en-IN" href="${esc(url)}" />`,
    `<link rel="alternate" type="text/plain" href="${esc(origin)}/llms.txt" title="LLM-readable summary" />`,
    jsonLd(structuredData(c, route, origin)),
  ];
  return tags.filter(Boolean).join('\n    ');
}

// ─────────── Page text (what a crawler without JavaScript reads) ───────────
const list = (items) => (items.length ? `<ul>${items.map((i) => `<li>${i}</li>`).join('')}</ul>` : '');
const faqHtml = (faqs) =>
  faqs.length ? `<section><h2>Frequently asked questions</h2>${faqs.map((f) => `<h3>${esc(f.q)}</h3><p>${esc(f.a)}</p>`).join('')}</section>` : '';

function nap(c) {
  const site = c.site || {};
  const seo = seoOf(c);
  const lines = [];
  if (real(site.phone)) lines.push(`Phone: ${esc(real(site.phone))}`);
  if (real(site.email)) lines.push(`Email: ${esc(real(site.email))}`);
  lines.push(`Address: ${esc([real(site.address), seo.city || 'Ahmedabad', seo.region || 'Gujarat'].filter(Boolean).join(', '))}`);
  if (real(site.factoryLocation)) lines.push(`Factory: ${esc(real(site.factoryLocation))}`);
  if (real(site.hours)) lines.push(`Hours: ${esc(real(site.hours))}`);
  return lines.map((l) => `<p>${l}</p>`).join('');
}

export function bodyHtml(c, route) {
  const site = c.site || {};
  const seo = seoOf(c);
  const home = c.home || {};
  const name = site.name || 'MOD LIVING';
  const menu = routes(c).filter((r) => r.kind !== 'landing');
  const labels = { home: 'Home', projects: 'Projects', contact: 'Contact' };
  const nav = `<nav aria-label="Main">${menu.map((r) => `<a href="${r.path}">${labels[r.kind]}</a>`).join(' ')} ${landingPages(c).map((l) => `<a href="/${l.slug}">${esc(l.h1)}</a>`).join(' ')}</nav>`;
  let main = '';

  if (route.kind === 'home') {
    const h = home.hero || {};
    main += `<h1>${esc(h.title || name)}</h1><p>${esc(seo.aiSummary || h.subtitle || '')}</p>`;
    if (h.subtitle) main += `<p>${esc(h.subtitle)}</p>`;
    const feats = (home.features?.items || []).filter((f) => clean(f.title));
    if (home.features?.visible !== false && feats.length) main += `<section><h2>Why ${esc(name)}</h2>${list(feats.map((f) => `<strong>${esc(f.title)}</strong> — ${esc(f.text)}`))}</section>`;
    const sv = (home.services?.items || []).filter((s) => clean(s.name));
    if (home.services?.visible !== false && sv.length) main += `<section><h2>${esc(clean([home.services.heading, home.services.accent].join(' ')) || 'What we make')}</h2>${list(sv.map((s) => `<strong>${esc(s.name)}</strong> — ${esc(s.text)}`))}</section>`;
    const a = home.about || {};
    if (a.visible !== false && (a.text || a.heading)) main += `<section><h2>${esc(clean([a.heading, a.accent].join(' ')) || 'About us')}</h2><p>${esc(a.text)}</p>${list((a.ticks || []).map(esc))}</section>`;
    const pr = (c.projects || []).filter((p) => p.visible !== false && clean(p.title));
    if (c.pages?.projects?.enabled !== false && pr.length) main += `<section><h2>Recent projects</h2>${list(pr.slice(0, 12).map((p) => `${esc(p.title)} (${esc(p.category)})`))}</section>`;
    main += `<section><h2>Areas we serve</h2><p>${esc(name)} serves ${(seo.areasServed || []).map(esc).join(', ')}.</p></section>`;
    const lp = landingPages(c);
    if (lp.length) main += `<section><h2>Explore</h2>${list(lp.map((l) => `<a href="/${l.slug}">${esc(l.h1)}</a>`))}</section>`;
    main += faqHtml(faqsFor(c, route));
  } else if (route.kind === 'projects') {
    const pr = (c.projects || []).filter((p) => p.visible !== false && clean(p.title));
    main += `<h1>${esc(c.projectsPage?.title || 'Projects')} — ${esc(name)}, ${esc(seo.city || 'Ahmedabad')}</h1>${list(pr.map((p) => `${esc(p.title)} (${esc(p.category)})`))}`;
  } else if (route.kind === 'contact') {
    main += `<h1>${esc(c.contact?.title || 'Contact')} — ${esc(name)}, ${esc(seo.city || 'Ahmedabad')}</h1><p>${esc(c.contact?.infoText || '')}</p>${nap(c)}`;
  } else {
    const l = route.landing;
    main += `<nav aria-label="Breadcrumb"><a href="/">Home</a> › ${esc(l.h1)}</nav><h1>${esc(l.h1)}</h1><p>${esc(l.intro)}</p>`;
    main += list((l.points || []).map(esc));
    for (const s of l.sections || []) if (clean(s.h) && clean(s.t)) main += `<section><h2>${esc(s.h)}</h2><p>${esc(s.t)}</p></section>`;
    main += faqHtml(faqsFor(c, route));
    main += `<p><a href="/contact">Book a consultation with ${esc(name)}</a></p>`;
  }
  return `<header><a href="/">${esc(name)}</a> ${nav}</header><main>${main}</main><footer><h2>${esc(name)} — ${esc(seo.city || 'Ahmedabad')}, ${esc(seo.region || 'Gujarat')}</h2>${nap(c)}</footer>`;
}

// ─────────── robots.txt, sitemap.xml, llms.txt ───────────
export function robotsTxt(origin) {
  const bots = AI_BOTS.map((b) => `User-agent: ${b}\nAllow: /\nDisallow: /admin\nDisallow: /api/\n`).join('\n');
  return `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/\n\n${bots}\nSitemap: ${origin}/sitemap.xml\n`;
}

export function sitemapXml(c, origin) {
  const today = new Date().toISOString().slice(0, 10);
  const urls = routes(c).map((r) => {
    const prio = r.kind === 'home' ? '1.0' : r.kind === 'landing' ? '0.9' : '0.7';
    return `  <url><loc>${esc(origin + r.path)}</loc><lastmod>${today}</lastmod><changefreq>${r.kind === 'home' ? 'weekly' : 'monthly'}</changefreq><priority>${prio}</priority></url>`;
  });
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`;
}

// llms.txt: a plain-text profile that AI assistants can read in one go.
export function llmsTxt(c, origin) {
  const site = c.site || {};
  const seo = seoOf(c);
  const name = site.name || 'MOD LIVING';
  const out = [`# ${name}`, '', `> ${clean(seo.aiSummary) || clean(site.metaDescription)}`, ''];
  out.push('## What we do');
  for (const s of (c.home?.services?.items || []).filter((x) => clean(x.name))) out.push(`- ${clean(s.name)}: ${clean(s.text)}`);
  out.push('', '## Service area', `${name} is based in ${seo.city || 'Ahmedabad'}, ${seo.region || 'Gujarat'}, India and serves: ${(seo.areasServed || []).map(clean).filter(Boolean).join(', ')}.`, '');
  out.push('## Pages');
  for (const r of routes(c)) {
    const m = pageMeta(c, r);
    out.push(`- [${r.kind === 'landing' ? r.landing.h1 : m.title}](${origin}${r.path}): ${m.description}`);
  }
  out.push('', '## Contact');
  if (real(site.phone)) out.push(`- Phone: ${real(site.phone)}`);
  if (real(site.email)) out.push(`- Email: ${real(site.email)}`);
  if (real(site.address)) out.push(`- Address: ${real(site.address)}, ${seo.city || 'Ahmedabad'}, ${seo.region || 'Gujarat'}`);
  if (real(site.factoryLocation)) out.push(`- Factory: ${real(site.factoryLocation)}`);
  if (real(site.hours)) out.push(`- Hours: ${real(site.hours)}`);
  out.push(`- Enquiry form: ${origin}/contact`);
  if (real(seo.googleBusinessUrl)) out.push(`- Google Business Profile: ${real(seo.googleBusinessUrl)}`);
  for (const s of (seo.social || []).map(real).filter(Boolean)) out.push(`- ${s}`);
  const faqs = (seo.faqs || []).filter((f) => clean(f.q) && clean(f.a));
  if (faqs.length) {
    out.push('', '## FAQ');
    for (const f of faqs) out.push(`### ${clean(f.q)}`, clean(f.a), '');
  }
  return out.join('\n').trimEnd() + '\n';
}

// Fills the built index.html with the page's real head tags and text.
export function renderPage(template, c, route, origin, opts) {
  let html = template
    .replace(/<title>[\s\S]*?<\/title>/i, '')
    .replace(/<meta\s+name="description"[^>]*>\s*/gi, '')
    .replace(/<meta\s+property="og:[^>]*>\s*/gi, '');
  html = html.replace('</head>', `    ${headTags(c, route, origin, opts)}\n  </head>`);
  return html.replace(/<div id="root">\s*<\/div>/, `<div id="root">${bodyHtml(c, route)}</div>`);
}

export function renderNotFound(template) {
  return template.replace('</head>', '    <meta name="robots" content="noindex,follow" />\n  </head>');
}
