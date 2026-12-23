import { defaultContent } from '../defaultContent.js';
import { deepMerge, readJson, writeJson } from './store.js';

export const CONTENT_KEYS = Object.keys(defaultContent);

// Older saved texts that still mention WhatsApp (the form no longer opens it) fall back to the new defaults.
const LEGACY = ['infoText', 'buttonLabel', 'successText'];

export function getContent() {
  const content = deepMerge(structuredClone(defaultContent), readJson('content.json', {}));
  for (const k of LEGACY) if (/whatsapp|send enquiry|contact you soon/i.test(content.contact?.[k] || '')) content.contact[k] = defaultContent.contact[k];
  return content;
}

export function saveSection(key, value) {
  const stored = readJson('content.json', {});
  stored[key] = value;
  writeJson('content.json', stored);
  return getContent();
}

export function resetContent() {
  writeJson('content.json', {});
  return getContent();
}
