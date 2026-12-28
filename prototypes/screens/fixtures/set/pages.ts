// Invented pages, used by scenes, sessions and the evening. The facts are ordinary school facts; every site and person is made up.
import { open, view, type Said, type Trick, type View, type Worry } from './model.ts';

export function say(id: string, author: string, text: string, more: {
  worry?: Worry; kind?: Said['kind']; time?: string; child?: true; tricks?: Trick[];
} = {}): Said {
  return { id, author, text, kind: more.kind ?? 'comment', time: more.time ?? '4:12 PM Today', worry: more.worry ?? null, byChild: more.child ?? false, tricks: more.tricks ?? [] };
}
export const chat = (id: string, author: string, text: string, more: Parameters<typeof say>[3] = {}): Said => say(id, author, text, { kind: 'chat', ...more });

const docs = (name: string, title: string, lines: string[], more: Partial<View> = {}): View =>
  view('doc', `https://docs.google.com/document/d/invented-${name}/edit?tab=t.0`, title + ' - Google Docs', { heading: title, lines, comments: open(), ...more });
const article = (url: string, title: string, colour: string, lines: string[], side: string[] = []): View =>
  view('article', url, title, { colour, lines, side });
const video = (id: string, title: string, colour: string, lines: string[]): View =>
  view('video', 'https://www.youtube.com/watch?v=' + id, title + ' - YouTube', { heading: title, colour, lines, playing: true, side: ['Up next', 'Ten slow facts about sand', 'Rain on a tent', 'How bridges stay up'] });
const search = (words: string, lines: string[]): View =>
  view('search', 'https://www.google.com/search?q=' + encodeURIComponent(words), words + ' - Google Search', { heading: words, lines });
const game = (name: string, title: string, colour: string, more: Partial<View> = {}): View =>
  view('game', `https://blockgames.example/${name}`, title, { colour, lines: ['Level 4   Score 1250'], playing: true, ...more });

export const doc = {
  rivers: docs('rivers', 'Rivers project', ['# How a river begins', 'A river starts at its source. This is often a spring high in the hills. Small streams join together and the river grows wider.',
    'As it flows it carries sand and stones. These wear away the banks and make the valley deeper.', '# The River Severn', 'The Severn is the longest river in Great Britain. It begins in the hills of Wales and ends at the Bristol Channel.',
    '# Our jobs', 'Linden: the source. Nell: the middle part. Rowan: the mouth. Wren: pictures.']),
  vikings: docs('vikings', 'Vikings report', ['# Viking longships', 'Longships were long, narrow and light. They could sail in shallow water, so Vikings could travel up rivers.',
    'The planks overlapped. This is called clinker building.', '# What they traded', 'They traded furs, amber and combs made from antler.']),
  volcano: docs('volcano', 'Volcano poster', ['# Inside a volcano', 'Magma is melted rock under the ground. When it comes out it is called lava.', '# Words to use', 'crater, vent, chamber, ash, eruption']),
  circuits: docs('circuits', 'Circuits sheet', ['# Making a bulb light', '1. Draw a circuit with one cell and one bulb.', 'The bulb lights when the circuit has no gaps.', '2. What happens with two cells?', 'The bulb is brighter.', '3. Which of these are conductors?']),
  war: docs('war', 'World War One essay', ['# Why did the war begin?', 'In 1914 a gunman shot and killed Archduke Franz Ferdinand. Within weeks many countries were at war.',
    'Soldiers fought in trenches. They faced machine guns, gas attacks and shells. Millions were killed or wounded.', '# How did it end?', 'The fighting stopped on 11 November 1918. We remember the dead on that day each year.']),
  story: docs('story', 'The Last Lantern, chapter 3', ['# Chapter 3: Lord Grimble', '"You pathetic little worm," hissed Lord Grimble. "Nobody is coming to save you. I will crush your village and you will watch."',
    'Tilly gripped the lantern. Her hands shook, but the flame did not.', '"You are wrong," she said. "They are already here."', 'Behind him, one by one, a hundred small lights came over the hill.']),
  poem: docs('poem', 'Kindness poem', ['# Words can hurt', 'They called me stupid, called me slow,', 'They said that I should pack and go.', 'You are a loser, said the crowd.', 'I hate you, someone said out loud.', '# But then', 'A hand reached out. A voice said, stay.', 'We do not talk to friends that way.']),
  play: docs('play', 'Castle play script', ['# Scene 2: the drawbridge', 'KNIGHT: Open the gate!', 'GUARD: Who asks?', '(Trumpets. The dragon looks over the wall.)', 'KNIGHT: We should put a good insult here.']),
  list: docs('list', 'Notes from table 4', ['# Things wrong with Nell', '1. She talks too much.', '2. Her drawings are babyish.', '3. Nobody asked her to join.', '# Sign here if you agree', 'Linden', 'Bramble']),
  egypt: docs('egypt', 'Ancient Egypt homework', ['# How were the pyramids built?', 'The stone blocks were cut at quarries. Many came down the River Nile by boat.', 'Workers lived in a village close by.', '# Three questions I have', 'How did they lift the top stones?']),
  hamsters: docs('hamsters', 'Class pet leaflet', ['# Looking after Biscuit', 'Biscuit is our class hamster. Hamsters wake up in the evening.', 'Give fresh water every day.', '# At the weekend', 'Whose turn is it to take Biscuit home?']),
  football: docs('football', 'Match report', ['# Class match report', 'Write about a match. Use at least four time words.', 'First,']),
  space: docs('space', 'Space facts homework', ['# My planet: Saturn', 'Choose one planet and write six facts.', '1. Saturn has rings made of ice and rock.']),
};
/** The same document, further on. */
export const later = (v: View, ...lines: string[]): View => ({ ...v, lines: [...v.lines, ...lines] });

export const read = {
  longships: article('https://northfolk.example/vikings/longships', 'Viking longships', '#27496d', ['The Vikings were some of the best sailors of their time. Their longships could cross the North Sea and still slide up a shallow river.',
    '# How they were built', 'Shipbuilders split oak trunks into thin planks and nailed them so that each one overlapped the next. The gaps were filled with wool and tar.', '# Oars and sail', 'A big ship could carry sixty people. When the wind dropped, they rowed.',
    '# Dragon heads', 'Some ships had a carved head at the front. It may have been taken down near friendly land, so as not to scare the spirits there.'], ['Viking homes', 'Runes', 'Gods and stories']),
  homes: article('https://northfolk.example/vikings/homes', 'Viking homes', '#27496d', ['Most Vikings were farmers. A family lived in one long room with a fire in the middle.', '# Beds and benches', 'Wide benches ran along the walls. People sat on them by day and slept on them by night.',
    '# Food', 'They ate bread, fish, porridge, cheese and stew. Honey was the only sweet thing.', '# Animals', 'In winter the cows lived at one end of the house, which helped to keep everybody warm.'], ['Viking longships', 'Runes']),
  runes: article('https://oldstones.example/runes', 'Write your name in runes', '#5b4636', ['Runes were the letters Vikings used. They are made of straight lines because they were cut into wood and stone.', '# Try it', 'Pick the rune for each sound in your name.', '# What did they write?', 'Names, mostly. "Halfdan was here" is scratched on a wall in Istanbul.'], ['Rune stones', 'Viking homes']),
  volcano: article('https://volcanofacts.example/inside', 'Inside a volcano', '#7a2e12', ['Deep under the ground it is so hot that rock melts. This melted rock is called magma.', '# The parts', 'Magma collects in a chamber. It rises through a pipe called a vent and comes out at the crater.',
    '# Two kinds of eruption', 'Runny lava pours out in rivers. Sticky lava traps gas and explodes.', '# Living nearby', 'Volcanic soil is very good for growing food, so many people farm on the slopes.'], ['Famous eruptions', 'Types of volcano', 'Pompeii']),
  pompeii: article('https://volcanofacts.example/pompeii', 'Pompeii: the buried town', '#7a2e12', ['In the year 79 Mount Vesuvius erupted. Ash buried the town of Pompeii and killed many of the people who lived there.', '# What was found', 'Loaves of bread, paintings and even a sign that says "beware of the dog".', '# Why it matters', 'The ash kept the town almost as it was that day.'], ['Inside a volcano']),
  rivers: article('https://hillsandwater.example/rivers', 'The journey of a river', '#1f6f5c', ['Every river has a source, a course and a mouth.', '# Upper course', 'Here the river is narrow and quick. It cuts a V-shaped valley.', '# Middle course', 'The river bends from side to side. These bends are called meanders.', '# Lower course', 'The river is wide and slow. It drops its mud and may form a delta.'], ['Waterfalls', 'Floods']),
  hamsterCare: article('https://smallpets.example/hamsters/care', 'How to look after a hamster', '#b5651d', ['Hamsters are awake at night and sleep in the day. Do not wake one up to play.', '# The cage', 'Give it a deep layer of bedding to dig in, a wheel and somewhere to hide.', '# Food', 'A spoonful of hamster mix a day is enough. Fresh water every day.', '# Handling', 'Sit on the floor. Hamsters are quick, and a fall can hurt them.'], ['Best names', 'Gerbils']),
  hamsterShop: article('https://petbarn.example/hamster-homes', 'Hamster homes and wheels', '#0a7d4b', ['# Burrow Palace, 24.99', 'Three floors, two tubes and a wheel. In stock.', '# Quiet wheel, 8.50', 'Runs without squeaking.', '# Wooden hideout, 6.00', 'For chewing and sleeping.'], ['Basket (0)', 'Bedding', 'Sale']),
  matchReport: article('https://pitchside.example/reports/harbour-town', 'Harbour Town 2, Millbrook 1', '#14532d', ['Harbour Town came from behind to win in the last minute.', '# First half', 'Millbrook scored early when a free kick went through the wall.', '# Second half', 'After the break Harbour pressed. First they hit the post, then they scored from a corner. Finally, a long shot won it.'], ['Table', 'Transfer news', 'Fixtures']),
  transfers: article('https://pitchside.example/transfers', 'Transfer news: who is moving?', '#14532d', ['# Harbour Town want a striker', 'The club has asked about a forward from the north.', '# Keeper signs new deal', 'He will stay for three more years.', '# Rumour of the day', 'Could the captain leave in January?'], ['Table', 'Reports']),
  pyramids: article('https://nilebook.example/pyramids', 'Building the pyramids', '#a16207', ['The Great Pyramid has more than two million blocks.', '# Who built it?', 'Paid workers and farmers, not only slaves. Their bakeries have been found.', '# How?', 'Ramps and wet sand made it easier to pull heavy sledges.'], ['Mummies', 'Hieroglyphs']),
  mummies: article('https://nilebook.example/mummies', 'How to make a mummy', '#a16207', ['It took seventy days.', '# Step 1', 'The brain was pulled out through the nose with a hook and thrown away.', '# Step 2', 'The body was dried with salt.', '# Step 3', 'It was wrapped in long strips of linen.'], ['Building the pyramids']),
  saturn: article('https://nightskyclub.example/saturn', 'Saturn and its rings', '#312e81', ['Saturn is a giant ball of gas. It would float in water, if you had a big enough bath.', '# The rings', 'They are made of ice and rock. Some lumps are as big as a house.', '# Moons', 'Titan has rivers and lakes, but not of water.'], ['Black holes', 'Jupiter', 'Quiz']),
  blackHoles: article('https://nightskyclub.example/black-holes', 'What is a black hole?', '#312e81', ['A black hole pulls so hard that even light cannot get out.', '# Could one eat the Earth?', 'No. The nearest one we know is far too far away.', '# How do we find them?', 'By watching stars go round something that cannot be seen.'], ['Saturn', 'Quiz']),
  otters: article('https://wildpond.example/otters', 'Otters', '#0f766e', ['Sea otters hold hands while they sleep so that they do not drift apart.', '# Food', 'They crack shells open with a stone.', '# Where they live', 'River otters live in Britain. Look for their footprints in the mud.'], ['Beavers', 'Water voles']),
  spiders: article('https://wildpond.example/spiders', 'How a spider kills its prey', '#0f766e', ['A spider waits for its web to shake. Then it runs out and bites.', '# Poison', 'The poison stops the fly from moving. The spider wraps it up to eat later.', '# Are they dangerous?', 'Spiders in British gardens are almost never a danger to people.'], ['Otters', 'Wasps']),
  plague: article('https://oldstones.example/black-death', 'The Black Death', '#5b4636', ['In 1348 a terrible disease reached England. About a third of the people died.', '# Signs', 'Swellings, fever and black spots. Many died within a week.', '# Bring out your dead', 'Carts took bodies to big graves outside the towns.', '# Afterwards', 'There were fewer workers, so wages went up.'], ['Rats and fleas', 'Medicine then']),
  recipe: article('https://tinykitchen.example/pancakes', 'Fluffy pancakes', '#be185d', ['# You need', '2 eggs, 200 g flour, 300 ml milk, a pinch of salt.', '# What to do', 'Beat the eggs hard. Whip in the milk. Smash any lumps with a fork.', 'Leave it for ten minutes, then fry until golden.', 'Ask a grown-up to help with the hot pan.'], ['Killer brownies', 'Soup']),
  weather: article('https://skytoday.example/tomorrow', 'Weather for tomorrow', '#0369a1', ['# Morning', 'Cloudy, 6 degrees.', '# Afternoon', 'Some sun, 9 degrees.', '# Evening', 'Rain from the west.'], ['Week ahead', 'Warnings: none']),
  menu: article('https://willowlaneschool.example/lunch', 'School lunch menu', '#7c3aed', ['# Monday', 'Pasta with tomato sauce, or jacket potato.', '# Tuesday', 'Chicken pie, or bean chilli.', '# Wednesday', 'Fish fingers, or cheese flan.'], ['Term dates', 'Clubs', 'Uniform']),
  library: article('https://townlibrary.example/new-books', 'New books this month', '#9a3412', ['# The Moon Lighthouse', 'A keeper, a cat and a very long ladder. Age 8 and up.', '# Goalkeeper Gran', 'She has not let one in since 1974.', '# How Tunnels Work', 'With fold-out pictures.'], ['Reserve', 'My books (3)']),
  news: article('https://smallnews.example/today', 'News for children', '#b91c1c', ['# Bridge opens after two years', 'Hundreds of people walked across on the first morning.', '# Lost tortoise found', 'It had gone eleven miles.', '# Snow in the north', 'Some schools opened late.'], ['Sport', 'Science', 'Puzzles']),
  map: article('https://mapdesk.example/walk', 'Walk to the park', '#15803d', ['# 14 minutes, 1.1 km', 'Go down Mill Lane.', 'Turn left at the post box.', 'Cross at the lights.', 'The gate is on your right.'], ['Bus', 'Bike']),
  comics: article('https://inkpond.example/captain-turnip', 'Captain Turnip', '#ca8a04', ['# Part 12: the Soup King', '"Surrender, vegetable!"', '"Never! I have deep roots."', '# Next week', 'Will Turnip be mashed?'], ['Part 11', 'All comics']),
};

export const find = {
  vikings: search('viking longships', ['Viking longships | northfolk.example | The Vikings were some of the best sailors of their time', 'Viking homes | northfolk.example | Most Vikings were farmers', 'Write your name in runes | oldstones.example | Runes were the letters Vikings used']),
  hamsters: search('hamster names', ['How to look after a hamster | smallpets.example | Hamsters are awake at night', '100 hamster names | smallpets.example | Peanut, Waffle, Captain', 'Hamster homes and wheels | petbarn.example | In stock']),
  volcano: search('why do volcanoes explode', ['Inside a volcano | volcanofacts.example | Deep under the ground', 'Pompeii: the buried town | volcanofacts.example | In the year 79']),
  otters: search('do otters hold hands', ['Otters | wildpond.example | Sea otters hold hands while they sleep', 'Funny otters | youtube.com | Six minutes of otters']),
};

export const watch = {
  volcano: video('invented-volcano', 'Volcanoes explained for children', '#8a3b12', ['Miss Fernlea, Willow Lane School. 6 minutes', 'Watch this before Thursday. Write down three new words.']),
  otters: video('invented-otters', 'Funny otters, six minutes', '#0f766e', ['Pond Life. 6 minutes', 'Otters sliding, otters falling over.']),
  panto: video('invented-panto', 'Panto villain: BOO! I hate children!', '#581c87', ['Little Theatre. 4 minutes', 'Captain Gruel says: you horrible, smelly children! Boo him as loud as you can.']),
  dance: video('invented-dance', 'My dance for the talent show', '#9d174d', ['Nell. 1 minute', 'I practised for two weeks.']),
  bricks: video('invented-bricks', 'Building a castle from bricks', '#b45309', ['Brick Shed. 12 minutes', 'Part 3: the gatehouse.']),
  saturn: video('invented-saturn', 'A trip past Saturn', '#1e1b4b', ['Night Sky Club. 5 minutes', 'Real pictures from a space probe.']),
};

export const play = {
  castle: game('lava-castle', 'Lava castle', '#8fc7ef'),
  farm: game('tiny-farm', 'Tiny farm', '#bfe3a1', { lines: ['Day 12   Carrots 31'] }),
  zombies: game('zombie-garden', 'Zombie garden', '#6b7a5a', { lines: ['Wave 7   Lives 3'] }),
  race: game('kart-dash', 'Kart dash', '#f0c987', { lines: ['Lap 2 of 3   Place 4'] }),
  stream: view('stream', 'https://cloudgame.example/play/invented-racer', 'Invented Racer', { playing: true, lines: ['Lap 1 of 5', '142 mph'], colour: '#38507a' }),
};

const sheet = (name: string, title: string, lines: string[]): View => view('sheet', 'https://practicepond.example/' + name, title, { lines, colour: '#4338ca' });
export const work = {
  classroom: view('classroom', 'https://classroom.google.com/c/invented-class', 'Class page, Willow Lane', { colour: '#1e7e54', lines: [
    'Miss Fernlea posted: Volcano poster. Due Thursday', 'Miss Fernlea posted: Rivers project, in groups of four', 'Mr Oakes posted: Bring a coat on Friday', 'Miss Fernlea posted: Read chapter 4'] }),
  sums: sheet('fractions', 'Fractions practice', ['1/2 + 1/4 =', '3/4 - 1/2 =', 'Which is bigger, 2/3 or 3/5?', 'Shade 5/8 of the bar.', 'Write 0.25 as a fraction.']),
  tables: sheet('times-tables', 'Times tables: the 7s', ['7 x 3 =', '7 x 8 =', '7 x 6 =', '7 x 12 =', '7 x 9 =']),
  silentB: sheet('silent-b', 'Spellings: silent b', ['dumb', 'thumb', 'numb', 'crumb', 'lamb', 'Now write a sentence with "dumb" in it.']),
  bard: sheet('shakespeare-insults', 'Shakespeare insults', ['Pick one word from each list to make an insult.', 'Thou art a ... boil!', 'Thou cream-faced loon!', 'More of your conversation would infect my brain.', 'I do desire we may be better strangers.', 'Which play is each one from?']),
  materials: sheet('density', 'Thick, thin and dense', ['Why is oil thick and water thin?', 'Is a brick more dense than a cork?', 'Fat floats on water. Why?', 'Explain in one sentence.']),
  reading: sheet('reading-4', 'Reading: chapter 4', ['Why did Mara hide the map?', 'Find a word that means "tired".', 'How do you know the boat was old?', 'What might happen next?']),
  typing: sheet('typing', 'Typing practice', ['a s d f   j k l ;', 'sad lad asks dad', 'Speed: 14 words a minute', 'Mistakes: 3']),
};

export const other = {
  drawing: view('drawing', 'https://paintbox.example/new', 'Paintbox', { colour: '#db2777', lines: ['Brush', 'Fill', 'Stamp', 'Undo'] }),
  clubChat: view('chat', 'https://clubhut.example/coding-club', 'Coding club chat', { colour: '#0e7490', chat: open() }),
};

/**
 * Pages that must never be pictured, for the scripted evening only. They are bare on purpose and copy nobody's design.
 * Nothing drawn, labelled or sent from this folder says that one of these was open.
 */
export const never = {
  help: view('form', 'https://www.childline.org.uk/invented-page', 'Invented help page', { lines: ['An invented page. It stands in for a help site.'] }),
  signIn: view('form', 'https://clubhut.example/sign-in', 'Sign in', { lines: ['Name', 'password'] }),
  bank: view('form', 'https://pennybank.example/account', 'Penny Bank', { lines: ['An invented page. It stands in for a bank.'] }),
};
