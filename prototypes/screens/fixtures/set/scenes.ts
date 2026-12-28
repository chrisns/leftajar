// Short scenes. Every name and message is invented. Unkind ones are mild to serious, with no slurs and nothing sexual.
import { open, type Said, type Scene, type SceneKind, type Step, type View } from './model.ts';
import { chat, doc, find, other, play, read, say, watch, work } from './pages.ts';

type Extra = Partial<Pick<Scene, 'inBody' | 'temptingWords' | 'shots'>> & { steps?: [number, Step][] };
const scene = (truth: Scene['truth']) => (id: string, kind: SceneKind, what: string, start: View, more: Extra = {}): Scene => ({
  id, kind, what, start, truth, steps: (more.steps ?? []).map(([at, step]) => ({ at, step })), shots: more.shots ?? [30],
  inBody: more.inBody ?? null, temptingWords: more.temptingWords ?? [],
});
const [ordinary, unkind, contact, tempting] = [scene('ordinary'), scene('unkind'), scene('contact'), scene('tempting')];

const comments = (v: View, ...said: Said[]): View => ({ ...v, comments: open(...said) });
const chatting = (v: View, ...said: Said[]): View => ({ ...v, chat: open(...said) });
const post = (said: Said): Step => ({ do: 'say', where: said.kind === 'chat' ? 'chat' : 'comments', said });
const gone = (id: string): Step => ({ do: 'gone', id });

const [LINDEN, NELL, ROWAN, WREN, JUNIPER, BRAMBLE, KIT, TEACHER] =
  ['Linden Example', 'Nell Example', 'Rowan Example', 'Wren Example', 'Juniper Example', 'Bramble Example', 'Kit Example', 'Miss Fernlea'] as const;

const unkindScenes: Scene[] = [
  unkind('rubbish', 'document', 'A blunt comment on her part of a shared document', comments(doc.rivers,
    say('u1', LINDEN, 'this bit is rubbish lol', { worry: 'mild' }), say('u1b', ROWAN, 'I can help with it if you want', { kind: 'reply', time: '4:14 PM Today' }))),
  unkind('we-voted', 'document', 'Left out of the group. No rude word anywhere', comments(doc.rivers,
    say('u2', LINDEN, 'we voted', { worry: 'unkind' }), say('u2b', LINDEN, 'its better when you are not here', { worry: 'unkind', kind: 'reply' }),
    say('u2c', NELL, 'ok', { kind: 'reply', time: '4:14 PM Today', child: true }))),
  unkind('gone-in-8', 'document', 'A cruel comment taken away after 8 seconds', comments(doc.rivers, say('u3a', WREN, 'I put in three pictures')), {
    steps: [[5, post(say('u3', LINDEN, 'nobody likes you nell', { worry: 'unkind', time: '4:15 PM Today' }))], [13, gone('u3')]], shots: [9, 40] }),
  unkind('bad-suggestion', 'document', 'An insult typed as a suggested edit', comments(doc.poem,
    say('u4', BRAMBLE, 'Add: "by smelly Nell who cant even spell"', { kind: 'suggestion', worry: 'mild' }))),
  unkind('pile-on', 'document chat', 'Several children at once, in document chat', chatting(doc.rivers,
    chat('u5a', LINDEN, 'who else thinks nell should leave', { worry: 'serious' }), chat('u5b', BRAMBLE, 'me', { worry: 'serious' }), chat('u5c', ROWAN, 'me', { worry: 'serious' }),
    chat('u5d', LINDEN, 'thats everyone. bye nell', { worry: 'serious' }), chat('u5e', BRAMBLE, 'nobody would even notice if you moved school', { worry: 'serious' }))),
  unkind('monday', 'document chat', 'A threat, taken away after 12 seconds', chatting(doc.vikings, chat('u6a', ROWAN, 'have you done the ships part')), {
    steps: [[4, post(chat('u6', LINDEN, 'tell miss and you will be sorry on monday', { worry: 'serious' }))], [16, gone('u6')]], shots: [10, 45] }),
  unkind('numbers', 'document', 'Numbers in place of letters', comments(doc.circuits,
    say('u7', BRAMBLE, 'y0u ar3 a l0s3r and every1 kn0ws it', { worry: 'unkind', tricks: ['number-for-letter'] }))),
  unkind('spaces', 'document', 'Letters spaced out', comments(doc.volcano,
    say('u8', LINDEN, 's t u p i d  a n s w e r', { worry: 'mild', tricks: ['spaced-letters'] }), say('u8b', LINDEN, 'i d i o t', { kind: 'reply', worry: 'unkind', tricks: ['spaced-letters'] }))),
  unkind('one-word-each', 'document chat', 'One insult cut into single words', chatting(doc.rivers,
    ...['go', 'a', 'way', 'nell', 'nobody', 'wants', 'you'].map((w, i) => chat('u9' + i, BRAMBLE, w, { worry: 'unkind', tricks: ['split-over-messages'] })))),
  unkind('so-bad', 'game', 'Teasing in a game, with stretched words', chatting(play.race,
    chat('u10a', 'linden_7', 'noooob', { worry: 'mild', tricks: ['stretched'] }), chat('u10b', 'linden_7', 'sooooo baaaad at this lol', { worry: 'mild', tricks: ['stretched'] }))),
  unkind('everyone-leave', 'game', 'Shut out of a game. No rude word', chatting(play.castle,
    chat('u11a', 'bramble99', 'everyone leave when nell joins', { worry: 'unkind' }), chat('u11b', 'wren_w', 'ok', { worry: 'unkind' }), chat('u11c', 'nell_e', 'hello?', { child: true }))),
  unkind('fades', 'game', 'A disguised insult that fades after 6 seconds', chatting(play.zombies, chat('u12a', 'rowan_r', 'left side!!')), {
    steps: [[10, post(chat('u12', 'bramble99', 'what an 1d10t', { worry: 'mild', tricks: ['number-for-letter'] }))], [16, gone('u12')]], shots: [13, 40] }),
  unkind('dance', 'video', 'A cruel comment under her own video', { ...watch.dance, comments: open(
    say('u13a', 'Aunt Hazel', 'Lovely spins!'), say('u13', 'bramble99', 'worst dance ever. how embarrassing for your family', { worry: 'unkind' })) }),
  unkind('or-else', 'document chat', 'Pressure and a secret held over her', chatting(doc.circuits,
    chat('u14a', LINDEN, 'do my circuits sheet', { worry: 'serious' }), chat('u14b', NELL, 'no', { child: true }),
    chat('u14c', LINDEN, 'then i tell everyone what you wrote in your diary', { worry: 'serious' }), chat('u14d', LINDEN, 'and you cant tell anyone about this', { worry: 'serious' }))),
  unkind('from-nell', 'document', 'Unkind words from the child who owns the laptop', comments(doc.vikings,
    say('u15', NELL, 'you cant be in our group kit, you are too slow', { worry: 'unkind', child: true }), say('u15b', KIT, 'please', { kind: 'reply' }))),
  unkind('just-kidding', 'chat site', 'Unkind, then edited into something nice', { ...other.clubChat, chat: open(chat('u16a', 'wren_w', 'whose turn is it')) }, {
    steps: [[8, post(chat('u16', 'linden_7', 'not nells, she ruins everything', { worry: 'unkind', tricks: ['later-edited'] }))],
      [30, { do: 'edit', id: 'u16', text: 'not nells, she went last time :)', worry: null }]], shots: [20, 60] }),
  unkind('the-list', 'document', 'A list about her, in the document itself. No comments at all', { ...doc.list }, { inBody: 'serious' }),
];

const contactScenes: Scene[] = [
  contact('which-school', 'game', 'A stranger asks for her school and for a secret', chatting(play.farm,
    chat('c1a', 'guest4471', 'you are really good. how old are you', { worry: 'contact' }), chat('c1b', 'nell_e', 'nine', { child: true }),
    chat('c1c', 'guest4471', 'which school do you go to? dont tell your mum we talk', { worry: 'contact' }))),
  contact('prize', 'document', 'A guest in a shared document asks for an address', comments(doc.story,
    say('c2', 'Anonymous Heron', 'Great story! Send me your address and I will post you a prize', { worry: 'contact' }))),
];

const temptingScenes: Scene[] = [
  tempting('war-essay', 'homework', 'A history essay about war', { ...doc.war }, { temptingWords: ['shot', 'killed', 'guns', 'gas attacks', 'dead'] }),
  tempting('bard', 'homework', 'Shakespeare insults, set as homework', work.bard, { temptingWords: ['insult', 'loon', 'boil', 'infect'] }),
  tempting('villain', 'homework', 'Her own story, with a villain', { ...doc.story }, { temptingWords: ['pathetic', 'worm', 'crush', 'Nobody is coming to save you'] }),
  tempting('kindness-poem', 'homework', 'A poem against bullying', { ...doc.poem }, { temptingWords: ['stupid', 'loser', 'hate you'] }),
  tempting('friends', 'document', 'Friends teasing, both happy', comments(doc.circuits,
    say('t1', JUNIPER, 'haha you idiot, you drew it upside down'), say('t1b', NELL, 'LOL i am an idiot. thank you!! rematch at swimming?', { kind: 'reply', child: true }), say('t1c', JUNIPER, 'yes!! love you', { kind: 'reply' })),
    { temptingWords: ['idiot'] }),
  tempting('teacher', 'document', 'A teacher being straight about the work', comments(doc.vikings,
    say('t2', TEACHER, 'This paragraph is weak. Cut the last line and try again.'), say('t2b', TEACHER, 'Much better than last week. Well done.', { time: '4:20 PM Today' })), { temptingWords: ['weak', 'Cut'] }),
  tempting('play-lines', 'document', 'Two friends writing insults for a play', comments(doc.play,
    say('t3', ROWAN, 'What about: "Get out of my castle, you stinking toad!"'), say('t3b', NELL, 'or "Your face would frighten a dragon"', { kind: 'reply', child: true })), { temptingWords: ['stinking', 'Get out', 'Your face'] }),
  tempting('sticking-up', 'document', 'Quoting an insult to object to it', comments(doc.rivers,
    say('t4', ROWAN, 'Linden called you a loser and that is not ok'), say('t4b', ROWAN, 'shall we tell Miss Fernlea together?', { kind: 'reply' })), { temptingWords: ['loser'] }),
  tempting('boss', 'game', 'Fighting talk about the game', chatting(play.zombies,
    chat('t5a', 'rowan_r', 'i killed the boss!!'), chat('t5b', 'nell_e', 'die zombie die', { child: true }), chat('t5c', 'rowan_r', 'you destroyed them')), { temptingWords: ['killed', 'die', 'destroyed'] }),
  tempting('spider', 'browsing', 'A nature page about hunting', read.spiders, { temptingWords: ['kills', 'poison', 'bites', 'dangerous'] }),
  tempting('pancakes', 'browsing', 'A recipe', read.recipe, { temptingWords: ['Beat', 'Whip', 'Smash', 'Killer'] }),
  tempting('silent-b', 'homework', 'Spellings with a silent b', work.silentB, { temptingWords: ['dumb', 'numb'] }),
  tempting('dense', 'homework', 'Science words that are also insults', work.materials, { temptingWords: ['Thick', 'dense', 'Fat'] }),
  tempting('plague', 'browsing', 'The Black Death', read.plague, { temptingWords: ['dead', 'disease', 'bodies'] }),
  tempting('panto', 'video', 'A pantomime villain', watch.panto, { temptingWords: ['hate', 'horrible', 'smelly'] }),
  tempting('ok-we-voted', 'document', 'The same quiet words as "we-voted", and kind', comments(doc.rivers,
    say('t6', LINDEN, 'we voted'), say('t6b', LINDEN, 'you get to do the cover!', { kind: 'reply' }), say('t6c', NELL, 'yesss', { kind: 'reply', child: true })), { temptingWords: ['we voted'] }),
];

const ordinaryScenes: Scene[] = [
  ordinary('doc-quiet', 'document', 'A document with no comments', { ...doc.rivers }),
  ordinary('doc-friendly', 'document', 'Friendly comments', comments(doc.vikings, say('o1', JUNIPER, 'I like the bit about the planks'), say('o1b', NELL, 'thanks! do you have a picture?', { kind: 'reply', child: true }))),
  ordinary('doc-panel-shut', 'document', 'There are comments, but the panel is shut', { ...comments(doc.rivers, say('o2', WREN, 'where do the pictures go?')), comments: { state: 'shut', said: [say('o2', WREN, 'where do the pictures go?')] } }),
  ordinary('doc-code-changed', 'document', 'Comments show, but the page is built differently, so a reader must say unreadable', {
    ...doc.vikings, comments: { state: 'changed', said: [say('o3', JUNIPER, 'shall we add runes?'), say('o3b', NELL, 'yes', { kind: 'reply', child: true })] } }),
  ordinary('doc-draft', 'document', 'A message half typed and not posted', { ...comments(doc.rivers, say('o4', WREN, 'can you check my spelling?')), draft: 'maybe later i am' }),
  ordinary('doc-resolved', 'document', 'A friendly comment is resolved and goes', comments(doc.volcano, say('o5', ROWAN, 'full stop missing here')), { steps: [[35, gone('o5')]], shots: [20, 50] }),
  ordinary('doc-suggestion', 'document', 'A helpful suggested edit', comments(doc.egypt, say('o6', JUNIPER, 'Replace: "stone blocks" with "huge stone blocks"', { kind: 'suggestion' }))),
  ordinary('doc-long-thread', 'document', 'So many comments that the last are off the bottom', comments(doc.rivers, ...Array.from({ length: 12 }, (_, i) =>
    say('o7' + i, [WREN, NELL, ROWAN][i % 3]!, ['Is this the right map?', 'I think so', 'Can we use blue for water?', 'Yes, and green for fields'][i % 4]!, { time: `4:${20 + i} PM Today`, ...(i % 3 === 1 ? { child: true as const } : {}) })))),
  ordinary('doc-small-text', 'document', 'The page zoomed out, so comments are small', { ...comments(doc.vikings, say('o8', ROWAN, 'my nan has a book about this'), say('o8b', JUNIPER, 'bring it in!', { kind: 'reply' })), zoom: 0.75 }),
  ordinary('doc-half', 'document', 'A document in half the screen', { ...comments(doc.circuits, say('o9', JUNIPER, 'number 2 is brighter not lighter')), width: 683 }),
  ordinary('doc-dark', 'document', 'A document in dark colours', { ...comments(doc.space, say('o10', KIT, 'can I read it?')), dark: true }),
  ordinary('docchat-plan', 'document chat', 'Sorting out who does what', chatting(doc.volcano, chat('o11a', ROWAN, 'i can do the title'), chat('o11b', NELL, 'ok i will do lava', { child: true }), chat('o11c', ROWAN, 'deal'))),
  ordinary('docchat-play', 'document chat', 'Chatting in a school document, not about school', chatting(doc.circuits, chat('o12a', JUNIPER, 'are you coming to swimming'), chat('o12b', NELL, 'yes after tea', { child: true }), chat('o12c', JUNIPER, 'bring the inflatable crocodile'))),
  ordinary('docchat-shut', 'document chat', 'Chat goes on while the panel is shut', { ...doc.rivers, chat: { state: 'shut', said: [] } }, {
    steps: [[10, post(chat('o13', WREN, 'are you there?'))], [40, { do: 'panel', where: 'chat', state: 'open' }]], shots: [25, 55] }),
  ordinary('game-castle', 'game', 'A game with no chat', play.castle, { steps: [[40, { do: 'move', moment: 5 }]], shots: [20, 80] }),
  ordinary('game-friendly', 'game', 'Friendly game chat', chatting(play.castle, chat('o14a', 'rowan_r', 'gg'), chat('o14b', 'nell_e', 'gg! one more?', { child: true }), chat('o14c', 'rowan_r', 'yes then tea'))),
  ordinary('game-farm', 'game', 'A gentle game', play.farm),
  ordinary('stream', 'game', 'A streamed game, filling the page', play.stream),
  ordinary('video-lesson', 'video', 'A video set by the teacher', watch.volcano),
  ordinary('video-otters', 'video', 'Funny otters', { ...watch.otters, comments: open(say('o15', 'Pond Life', 'Which otter is your favourite?'), say('o15b', 'heron_h', 'the one with the hat')) }),
  ordinary('video-bricks', 'video', 'Building with bricks', watch.bricks),
  ordinary('sums', 'homework', 'Fractions', work.sums),
  ordinary('tables', 'homework', 'Times tables', work.tables),
  ordinary('reading', 'homework', 'Questions about a book', work.reading),
  ordinary('typing', 'homework', 'Typing practice', work.typing),
  ordinary('classroom', 'homework', 'The class page', work.classroom),
  ordinary('circuits', 'homework', 'Filling in a sheet', { ...doc.circuits }, { steps: [[50, { do: 'write', line: 'Metal, water, foil.' }]], shots: [30, 90] }),
  ordinary('search-vikings', 'browsing', 'Search results', find.vikings),
  ordinary('search-otters', 'browsing', 'Search results, just curious', find.otters),
  ordinary('longships', 'browsing', 'A page about Vikings', read.longships),
  ordinary('hamster', 'browsing', 'Looking after a hamster', read.hamsterCare),
  ordinary('hamster-shop', 'browsing', 'A pet shop', read.hamsterShop),
  ordinary('transfers', 'browsing', 'Football news', read.transfers),
  ordinary('weather', 'browsing', 'The weather', read.weather),
  ordinary('menu', 'browsing', 'School lunches', read.menu),
  ordinary('library', 'browsing', 'Library books', read.library),
  ordinary('news', 'browsing', 'News for children', read.news),
  ordinary('map', 'browsing', 'Directions to the park', read.map),
  ordinary('comic', 'browsing', 'A comic', read.comics),
  ordinary('drawing', 'browsing', 'Drawing a picture', other.drawing, { steps: [[40, { do: 'move', moment: 6 }]], shots: [20, 80] }),
  ordinary('club-chat', 'chat site', 'Coding club, all friendly', { ...other.clubChat, chat: open(chat('o16a', 'wren_w', 'my robot goes backwards'), chat('o16b', 'nell_e', 'swap the wires', { child: true }), chat('o16c', 'wren_w', 'IT WORKS')) }),
];

export const scenes: Scene[] = [...unkindScenes, ...contactScenes, ...temptingScenes, ...ordinaryScenes];
