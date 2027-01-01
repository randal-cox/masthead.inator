// Shared footer roles. Destinations belong to the project; the kit never guesses URLs.
export const FOOTER_ROLES = Object.freeze({
  milestones: 'Milestones', whatsNew: 'What’s new', builtWith: 'Built with',
  license: 'License', github: 'GitHub', reportProblem: 'Report a problem', cite: 'How to cite'
});

const address = value => {
  if (typeof value !== 'string' || !value.trim() || value !== value.trim() || /[\s<>"\\]/.test(value)) return false;
  if (/^[a-z][a-z0-9+.-]*:/i.test(value)) {
    try { return ['https:', 'http:', 'mailto:'].includes(new URL(value).protocol); } catch { return false; }
  }
  return !value.startsWith('//') && !value.startsWith('#') && !value.startsWith('/');
};
const key = href => {
  const url = new URL(href.replace(/^@/, ''), 'https://masthead.invalid/');
  url.pathname = url.pathname.replace(/\/index\.html$/, '/').replace(/\/$/, '');
  return url.href;
};

/** Validate before rendering, including callers that use only the pure shell. */
export function footerLinks(site) {
  const config = site.footer;
  if (!config || typeof config !== 'object' || Array.isArray(config)) throw Error('Configure site.footer with named standard destinations; see kit/README.md#standard-footer.');
  for (const name of Object.keys(config)) if (!Object.hasOwn(FOOTER_ROLES, name) && name !== 'extra') throw Error(`Unknown footer setting: ${name}`);
  const defaults = { builtWith: site.uses?.page, license: site.license?.page, cite: site.cite?.page };
  const links = [], seen = new Set();
  for (const [role, label] of Object.entries(FOOTER_ROLES)) {
    const value = Object.hasOwn(config, role) ? config[role] : defaults[role];
    if (value && typeof value === 'object' && !Array.isArray(value) && Object.keys(value).length === 1 && typeof value.omit === 'string' && value.omit.trim()) {
      if (role === 'milestones') throw Error('Footer milestones requires a destination.');
      if (defaults[role]) throw Error(`Footer ${role} cannot be omitted while its page is configured.`);
      continue;
    }
    if (!address(value)) throw Error(`Footer ${role} needs a nonblank destination or an explicit { omit: 'reason' }.`);
    if (defaults[role] && value !== defaults[role]) throw Error(`Footer ${role} must use the configured ${role} page.`);
    const target = key(value);
    if (seen.has(target)) throw Error(`Duplicate footer destination: ${value}`);
    seen.add(target);
    // Citation already has one consistent home in the masthead when enabled.
    if (role !== 'cite' || !site.cite) links.push({ role, label, href: value });
  }
  if (site.about?.length) throw Error('Move site.about links to named site.footer settings or footer.extra.');
  if (config.extra !== undefined && !Array.isArray(config.extra)) throw Error('Footer extra must be a list.');
  for (const item of config.extra || []) {
    if (!item || typeof item.label !== 'string' || !item.label.trim() || !address(item.href)) throw Error('Footer extra links need a label and destination.');
    if (Object.values(FOOTER_ROLES).some(label => label.toLowerCase() === item.label.trim().toLowerCase())) throw Error(`Use the named footer role for ${item.label}.`);
    const target = key(item.href);
    if (seen.has(target)) throw Error(`Duplicate footer destination: ${item.href}`);
    seen.add(target); links.push({ label: item.label, href: item.href });
  }
  return links;
}
