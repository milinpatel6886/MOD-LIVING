// When the admin panel and the server are on different domains, set VITE_API_URL (e.g. https://api.modliving.in) before building.
export const API = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

// Uploads are stored as "/uploads/xyz.jpg"; show them from the server that holds them.
export const asset = (src) => (typeof src === 'string' && src.startsWith('/uploads/') ? API + src : src);
