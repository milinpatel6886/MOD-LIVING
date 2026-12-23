// When the website and the server are on different domains, set VITE_API_URL (e.g. https://api.modliving.in) before building.
const API = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

export const apiUrl = (path) => API + path;

// Uploaded photos/videos are saved as "/uploads/xyz.jpg"; point them at the server that stores them.
export const withApiAssets = (v) => {
  if (!API) return v;
  if (typeof v === 'string') return v.startsWith('/uploads/') ? API + v : v;
  if (Array.isArray(v)) return v.map(withApiAssets);
  if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, withApiAssets(x)]));
  return v;
};
