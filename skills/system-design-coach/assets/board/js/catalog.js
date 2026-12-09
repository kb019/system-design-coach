'use strict';
/* Component types, their icons and colours, and the severity and cloud lookups. TYPES must match NODE_TYPES in scripts/sdlib.py. */

/* Line icons, 24x24, drawn with stroke="currentColor" */
const ICONS = {
  client: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
  mobile: '<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18h2"/>',
  dns: '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
  cdn: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18"/>',
  lb: '<circle cx="12" cy="4.5" r="2"/><circle cx="5" cy="19.5" r="2"/><circle cx="12" cy="19.5" r="2"/><circle cx="19" cy="19.5" r="2"/><path d="M12 6.5v11M12 10 5.8 17.7M12 10l6.2 7.7"/>',
  gateway: '<path d="M5 21V6a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v15M3 21h18"/><path d="M9 12h6M13 9.5l2 2.5-2 2.5"/>',
  service: '<path d="M12 2.5 20.5 7v10L12 21.5 3.5 17V7z"/><path d="M3.5 7 12 11.5 20.5 7M12 11.5v10"/>',
  worker: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3.5 17.5l3 3 5.8-5.8a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z"/>',
  cron: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9 2.5h6"/>',
  cache: '<path d="M13 2.5 4.5 14H11l-1 7.5L19.5 10H13z"/>',
  sql: '<ellipse cx="12" cy="5.5" rx="7.5" ry="3"/><path d="M4.5 5.5v13c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3v-13M4.5 12c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3"/>',
  nosql:
    '<rect x="3.5" y="3.5" width="17" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="17" height="7" rx="1.5"/><path d="M7 7h.01M7 17h.01M11 7h6M11 17h6"/>',
  blob: '<ellipse cx="12" cy="6" rx="8" ry="2.5"/><path d="M4 6l1.8 13.2c.2 1.3 3 2.3 6.2 2.3s6-1 6.2-2.3L20 6"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="m20.5 20.5-4.8-4.8"/>',
  queue:
    '<rect x="2.5" y="8" width="4.5" height="8" rx="1"/><rect x="9" y="8" width="4.5" height="8" rx="1"/><path d="M16 12h5.5M19 9.5l2.5 2.5-2.5 2.5"/>',
  stream:
    '<path d="M2.5 8.5c2.4-2.6 4.8-2.6 7.2 0s4.8 2.6 7.2 0c1.3-1.4 2.6-2 4-1.8M2.5 15.5c2.4-2.6 4.8-2.6 7.2 0s4.8 2.6 7.2 0c1.3-1.4 2.6-2 4-1.8"/>',
  external: '<path d="M7 18.5a4.5 4.5 0 1 1 .9-8.9A6 6 0 0 1 19.4 11a3.8 3.8 0 0 1-1 7.5z"/>',
  custom:
    '<rect x="3.5" y="3.5" width="17" height="17" rx="3.5" stroke-dasharray="3.2 2.6"/><path d="M12 8.5v7M8.5 12h7"/>',
  note: '<path d="M5 3.5h14v11l-6 6H5z"/><path d="M13 20.5v-6h6"/>',
};
const TYPES = {
  client: { label: 'Client', color: '#7C93B0', group: 'Clients and edge' },
  mobile: { label: 'Mobile app', color: '#7C93B0', group: 'Clients and edge' },
  dns: { label: 'DNS', color: '#3FB8C9', group: 'Clients and edge' },
  cdn: { label: 'CDN', color: '#3FB8C9', group: 'Clients and edge' },
  lb: { label: 'Load balancer', color: '#5B8DEF', group: 'Traffic' },
  gateway: { label: 'API gateway', color: '#5B8DEF', group: 'Traffic' },
  service: { label: 'Service', color: '#8B7CF6', group: 'Compute' },
  worker: { label: 'Worker', color: '#8B7CF6', group: 'Compute' },
  cron: { label: 'Scheduler', color: '#8B7CF6', group: 'Compute' },
  cache: { label: 'Cache', color: '#F2668B', group: 'Data', cyl: true },
  sql: { label: 'SQL database', color: '#E59A3B', group: 'Data', cyl: true },
  nosql: { label: 'NoSQL database', color: '#E59A3B', group: 'Data', cyl: true },
  blob: { label: 'Object storage', color: '#E59A3B', group: 'Data', cyl: true },
  search: { label: 'Search index', color: '#E59A3B', group: 'Data', cyl: true },
  queue: { label: 'Message queue', color: '#3CC48C', group: 'Messaging' },
  stream: { label: 'Event stream', color: '#3CC48C', group: 'Messaging' },
  external: { label: 'External service', color: '#94A3B8', group: 'Other' },
  custom: { label: 'Custom', color: '#D08BD6', group: 'Other' },
  note: { label: 'Note', color: '#E6C44A', group: 'Other' },
};
/* What a component is, as shown under its name: a custom component's own kind, or its type. */
const typeLabel = n => (n.type === 'custom' && String(n.kind || '').trim()) || (TYPES[n.type] || TYPES.service).label;
const SEV = {
  issue: { c: '!', t: 'Issue' },
  suggestion: { c: '→', t: 'Suggestion' },
  good: { c: '✓', t: 'Good' },
  question: { c: '?', t: 'Question' },
};
const SEV_ORDER = ['issue', 'question', 'suggestion', 'good'];
const SEV_COLOR = { issue: 'var(--red)', suggestion: 'var(--sugg)', good: 'var(--good)', question: 'var(--q)' };
const icon = (t, size, color) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[t] || ICONS.service}</svg>`;

const CLOUD_ORDER = ['aws', 'gcp', 'azure'];
const CLOUD_COLOR = { aws: '#FF9900', gcp: '#4C8BF5', azure: '#2B88D8' };
