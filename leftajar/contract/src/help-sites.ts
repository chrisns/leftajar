// Alone in its file and importing nothing, so that the script in every page can hold the list without the rest of this package.
/**
 * Never pictured, logged or named, even as a frame inside another page. A starter list for a parent to check by hand
 * twice a year: a charity's lapsed address in someone else's hands would be a place nobody can see.
 */
export const helpSites = [
  'beateatingdisorders.org.uk', 'ceop.police.uk', 'ceopeducation.co.uk', 'childbereavementuk.org', 'childline.org.uk',
  'childrenscommissioner.gov.uk', 'coramkidscape.org.uk', 'giveusashout.org', 'hopeagain.org.uk', 'kooth.com', 'nacoa.org.uk',
  'nationalbullyinghelpline.co.uk', 'nspcc.org.uk', 'refuge.org.uk', 'samaritans.org', 'themix.org.uk', 'winstonswish.org',
  'youngminds.org.uk',
  'iwf.org.uk', // Report Remove, where Childline hands a child on
  'nationaldahelpline.org.uk', // Refuge's chat
  'safecall.org.uk', // was Runaway Helpline
  'solunaapp.com', // Kooth's new name and address, September 2026
  'talkgrief.org', // Child Bereavement UK, ages 13 to 25
  // Not help sites, but where a help site sends a child. Exact hosts only. Never show these names to a child.
  'childbereavementuk.tfaforms.net', // Child Bereavement UK's message form
  'secure.callhandling.co.uk', // Beat's chat window
  'validate.perfdrive.com', // the robot check in front of CEOP
] as const;
