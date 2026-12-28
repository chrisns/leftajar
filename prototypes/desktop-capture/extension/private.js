// Stand-in for isConfidential() in the shared contract. Subdomains count.
const never = ['childline.org.uk', 'nspcc.org.uk', 'samaritans.org', 'ceop.police.uk'];

export function isPrivate(url) {
  let host;
  try { host = new URL(url).hostname; } catch { return false; }
  return never.some((site) => host === site || host.endsWith('.' + site));
}
