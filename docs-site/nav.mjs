// The order of the pages. Each is pages/<id>.md.
const of = (...ids) => ids.map((id) => ({ id }));
export const groups = [
  { name: 'Leftajar', pages: of('index', 'what-it-pictures', 'privacy', 'status') },
  { name: 'Set it up', pages: of('setup-plan', 'setup-first-try', 'setup-desk', 'setup-home-assistant', 'setup-google', 'setup-policies', 'setup-add-person', 'setup-check', 'setup-join', 'setup-see-it-work', 'setup-updates') },
  { name: 'A real child', pages: of('child-before', 'child-limits', 'child-tell', 'child-card') },
  { name: 'Use it', pages: of('use-parent-page', 'use-child-page', 'use-looking', 'use-messages', 'use-worry', 'use-home-assistant', 'use-releases', 'use-jobs') },
  { name: 'Put it right', pages: of('fix-quiet', 'fix-bad-version', 'fix-account', 'fix-lost', 'fix-key', 'fix-back-out') },
  { name: 'Reference', pages: of('ref-how', 'ref-server', 'ref-extension', 'ref-develop', 'shots') },
];
