// The order of the pages. Each is pages/<id>.md. Two addresses are used from outside, so keep them: privacy (the Chrome Web Store) and
// fix-quiet (the parents' page).
const of = (...ids) => ids.map((id) => ({ id }));
export const groups = [
  { name: 'Leftajar', pages: of('index', 'demo', 'what-it-pictures', 'how-it-works', 'status', 'privacy') },
  { name: 'Set it up', pages: of('setup-plan', 'setup-home-assistant', 'setup-extension', 'setup-google', 'setup-policies', 'setup-laptop', 'setup-join') },
  { name: 'A real child', pages: of('child-before', 'child-tell', 'child-limits', 'child-card') },
  { name: 'Use it', pages: of('use-parent-page', 'use-home-assistant', 'use-child-page', 'use-looking', 'use-worry', 'use-trip', 'use-messages', 'use-updates') },
  { name: 'Put it right', pages: of('fix-quiet', 'fix-bad-version', 'fix-account', 'fix-lost', 'fix-back-out') },
];
