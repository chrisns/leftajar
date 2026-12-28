/**
 * A starting list, for the parents to edit and the children to see. "*" stands for any one word.
 * It only marks words inside messages. It never sends an alert and never moves a message up the page.
 * Left out on purpose: anything a child might say about their own feelings. "kys" and "kill yourself" are here because
 * they are said to somebody.
 */
export const suggestedWordList: readonly string[] = [
  // names people call each other
  'stupid', 'stoopid', 'idiot', 'dumb', 'moron', 'loser', 'ugly', 'weirdo', 'freak', 'creep', 'pathetic', 'smelly', 'you stink',
  'fatty', 'you are fat', 'rubbish', 'useless', 'worthless', 'disgusting', 'cry baby',
  // leaving out
  'nobody likes', 'no one likes', 'everyone hates', 'hate you', 'go away', 'shut up', 'not invited', 'not your friend', 'you cant play',
  // threats
  'you are dead', 'get you on *', 'beat you up', 'hurt you', 'kill you', 'kill yourself', 'kys', 'watch your back', 'or else',
  // secrets, and strangers asking
  'dont tell *', 'our secret', 'keep it secret', 'delete this', 'how old are you', 'where do you live', 'what school',
  'your address', 'your password', 'send me a *', 'other app', 'meet me',
];
