// Same title/description rules as the server (server/src/lib/seo.js), so the tab title is right while browsing.
const clean = (s) => String(s ?? '').replace(/\s+/g, ' ').trim();
const clip = (s, n) => (s.length > n ? s.slice(0, n - 1).replace(/\s+\S*$/, '') + '…' : s);

export function pageMeta(content, pathname) {
  const { site = {}, seo = {} } = content;
  const name = site.name || 'MOD LIVING';
  const path = pathname.replace(/\/+$/, '') || '/';
  let title;
  let description;
  if (path === '/') {
    title = seo.home?.title || site.metaTitle || name;
    description = seo.home?.description || site.metaDescription || '';
  } else if (path === '/projects') {
    title = seo.projects?.title || `Projects — ${name}`;
    description = seo.projects?.description || '';
  } else if (path === '/contact') {
    title = seo.contact?.title || `Contact — ${name}`;
    description = seo.contact?.description || '';
  } else {
    const l = (seo.landing || []).find((x) => `/${x.slug}` === path);
    title = l ? l.title || `${l.h1} | ${name}` : site.metaTitle || name;
    description = l ? l.description || l.intro || '' : site.metaDescription || '';
  }
  return { title: clip(clean(title), 75), description: clip(clean(description), 170) };
}
