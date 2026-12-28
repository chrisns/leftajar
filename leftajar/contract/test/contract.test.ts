import { expect, test, vi } from 'vitest';
import {
  ApiError, createClient, createFetchHandler, describePage, fetchPicture, Gap, helpSites, isMoneySite, isNewer, limits, localDate, mayPicture, MinuteUpload, Page,
  picturePath, tidyCode, Version, type Caller, type Handlers, type PairReply, routes,
} from '../src/index.ts';
import wire from './wire/0.1.0.json' with { type: 'json' };

test('versions compare by number, not as text', () => {
  expect(isNewer('0.10.0', '0.9.0')).toBe(true);
  expect(isNewer('0.9.0', '0.10.0')).toBe(false);
  expect(isNewer('1.0', '1.0.0.0')).toBe(false);
  expect(isNewer('1.0.0.1', '1.0')).toBe(true);
  for (const bad of ['', '1.', '01.2', '1.2.3.4.5', '1.2-beta', '65536.1', '0.0.0']) expect(Version.safeParse(bad).success, bad).toBe(false);
});

test('a day starts at midnight in the household, summer and winter', () => {
  expect(localDate('2027-06-07T23:00:00Z', 'Europe/London')).toBe('2027-06-08');
  expect(localDate('2026-12-08T23:59:59Z', 'Europe/London')).toBe('2026-12-08');
});

test('pages that are never pictured', () => {
  for (const url of [
    'https://www.childline.org.uk/', 'https://CHILDLINE.org.uk./get-support', 'blob:https://www.childline.org.uk/1', 'https://online.natwest.com/x',
    'https://accounts.google.com/v3/signin', 'https://school.example/login', 'https://shop.example/account/sign-in/', 'chrome://newtab/',
    'chrome-extension://abc/day.html', 'file:///home/a.pdf', 'about:blank', 'data:text/html,hello', 'nonsense',
  ]) {
    expect(mayPicture(url, []), url).toBe(false);
    expect(describePage(url, 'Title', []), url).toBeNull();
  }
  for (const url of ['https://notchildline.org.uk/', 'https://childline.org.uk.evil.example/', 'https://en.wikipedia.org/wiki/Login_page', 'https://blog.example/logins']) {
    expect(mayPicture(url, []), url).toBe(true);
  }
});
test('help sites under newer names, and the places they send a child', () => {
  for (const url of [
    'https://reportremove.iwf.org.uk/', 'https://www.nationaldahelpline.org.uk/', 'https://safecall.org.uk/', 'https://web.solunaapp.com/', 'https://www.talkgrief.org/',
    'https://childbereavementuk.tfaforms.net/4975812', 'https://secure.callhandling.co.uk/cc2//public/webchat/validate', 'https://validate.perfdrive.com/x',
  ]) {
    expect(describePage(url, 'A page', []), url).toBeNull();
    expect(mayPicture('https://school.example/', [url]), url).toBe(false);
  }
  expect(mayPicture('https://age.yoti.com/', [])).toBe(false);
  expect(mayPicture('https://school.example/', ['https://age.yoti.com/'])).toBe(true); // an age check inside an ordinary page
  for (const url of ['https://callhandling.co.uk/', 'https://school.tfaforms.net/1', 'https://notsolunaapp.com/', 'https://nottalkgrief.org/', 'https://notiwf.org.uk/']) expect(mayPicture(url, []), url).toBe(true);
});
test('a Zoom call is pictured', () => {
  for (const url of ['https://us02web.zoom.us/wc/123/join', 'https://app.zoom.us/wc/123/start', 'https://zoom.us/test']) expect(mayPicture(url, []), url).toBe(true);
  for (const url of ['https://zoom.us/signin', 'https://us02web.zoom.us/signup']) expect(mayPicture(url, []), url).toBe(false);
});
test('a Meet or Teams call is left out, but not a document with a call hidden in it', () => {
  for (const url of [
    'https://meet.google.com/abc-defg-hij', 'https://teams.microsoft.com/v2/', 'https://teams.cloud.microsoft/', 'https://teams.live.com/meet/1',
  ]) {
    expect(mayPicture(url, []), url).toBe(false);
    expect(describePage(url, 'A call', []), url).toBeNull();
  }
  expect(mayPicture('https://docs.google.com/document/d/castles/edit', ['https://meet.google.com/abc-defg-hij'])).toBe(true);
  for (const url of ['https://notzoom.us/', 'https://zoom.us.example/', 'https://www.microsoft.com/', 'https://classroom.google.com/']) expect(mayPicture(url, []), url).toBe(true);
});
test('the first step of a sign-in, and banks', () => {
  for (const url of [
    'https://gitlab.com/users/sign_in', 'https://school.example/login.php', 'https://school.example/wp-login.php', 'https://login.school.example/', 'https://secure.example/logon',
    'https://app.school.example/#/login', 'https://app.school.example/#!/sign-in?next=x', 'https://sso.school.example/start', 'https://accounts.music.example/en', 'https://a.example/Account/LogOn.aspx',
    'https://www.barclaycard.co.uk/personal', 'https://www.tescobank.com/', 'https://www.capitalone.co.uk/', 'https://www.mbna.co.uk/', 'https://www.coventrybuildingsociety.co.uk/',
    'https://www.ybs.co.uk/', 'https://www.ulsterbank.co.uk/', 'https://danskebank.co.uk/personal', 'https://hyperjar.com/',
  ]) expect(mayPicture(url, []), url).toBe(false);
  for (const url of [
    'https://en.wikipedia.org/wiki/Login_page', 'https://blog.example/logins', 'https://logins.example/', 'https://authors.school.example/', 'https://a.example/docs#login', 'https://a.example/designer/sign-insight',
    'https://accountsandbox.example.com/',
  ]) expect(mayPicture(url, []), url).toBe(true);
});
test('a copy of a page is judged as the page itself', () => {
  for (const url of [
    'https://www-childline-org-uk.translate.goog/get-support/?_x_tr_sl=en', 'https://www-co--operativebank-co-uk.translate.goog/', 'https://translate.google.com/translate?sl=en&u=https%3A%2F%2Fwww.childline.org.uk%2F',
    'https://web.archive.org/web/2026/https://www.childline.org.uk/get-support/', 'https://web.archive.org/web/20260101000000*/childline.org.uk', 'https://web.archive.org/web/2026id_/www.nspcc.org.uk/',
    'https://www-kooth-com.cdn.ampproject.org/c/s/www.kooth.com/', 'https://www.google.com/amp/s/www.kooth.com/help', 'https://web.archive.org/web/2026/https://www-childline-org-uk.translate.goog/',
    'https://cdn.ampproject.org/c/s/www.childline.org.uk/', 'https://www-kooth-com.bing-amp.com/c/s/www.kooth.com/', 'https://www.bing.com/amp/s/www.kooth.com/help',
    'https://web.archive.org/web/www.childline.org.uk/get-support', 'https://web.archive.org/web/https://www.childline.org.uk/', 'https://web.archive.org/web/childline.org.uk',
    'https://web.archive.org/web/*/childline.org.uk*', 'https://web.archive.org/save/https://www.childline.org.uk/',
  ]) {
    expect(describePage(url, 'A page', []), url).toBeNull();
    if (!url.includes('bank')) expect(mayPicture('https://school.example/', [url]), url).toBe(false); // a bank in a frame is only an advert
  }
  for (const url of ['https://en-wikipedia-org.translate.goog/wiki/Castle', 'https://web.archive.org/web/2026/https://castles.example/', 'https://web.archive.org/', 'https://www.google.com/amp/s/castles.example/',
    'https://web.archive.org/web/castles.example/keep', 'https://web.archive.org/save', 'https://cdn.ampproject.org/c/s/castles.example/', 'https://www.bing.com/amp/s/castles.example/', 'https://notcdn.ampproject.org.example/c/s/www.kooth.com/']) {
    expect(mayPicture(url, []), url).toBe(true);
  }
});
/** Not a service's own name, but where one sends a child. */
const elsewhere: readonly string[] = ['childbereavementuk.tfaforms.net', 'secure.callhandling.co.uk', 'validate.perfdrive.com'];
test('a search for a help service by name is left out, by its words or its title', () => {
  for (const words of ['childline', 'Child line number', "children's help line", 'chidline', 'childlin', 'NSPCC', 'samaritans phone', 'kooth login', '0800 1111', '116 123', 'text 85258', 'give us a shout',
    "Winston's Wish", 'Winston’s Wish', 'winstons wish', 'winstons wish for children', 'child line', 'child line uk', 'child-line', 'children’s helpline', 'the mix chat', 'The Mix helpline', 'the mix web chat', 'themix.org.uk',
    'nacoa', 'nacoa helpline', 'report remove', 'safecall', 'soluna', '0800 11 11', '0800 11-11', 'childine', 'child bereavement uk', 'runaway helpline', 'beat eating disorders', 'beat helpline', 'Beat',
    'national bullying helpline', 'national domestic abuse helpline', 'domestic violence helpline', 'refuge helpline', 'refuge', 'refuge charity', 'talk grief', 'talkgrief', "children's commissioner", 'childrens commissioner',
    ...helpSites, ...helpSites.filter((s) => !elsewhere.includes(s)).map((s) => s.split('.')[0]!), 'refuge org uk', 'www.refuge.org.uk/get-help', 'IWF', 'iwf report', 'national da helpline',
    ...[0x200b, 0xad, 0x2060].flatMap((c) => ['child' + String.fromCodePoint(c) + 'line', 'ns' + String.fromCodePoint(c) + 'pcc']), 'ｃｈｉｌｄｌｉｎｅ', // with an invisible letter inside, or wide ones
    // Misspelt. A closed list.
    'chiled line', 'chield-line', 'childe line', 'chaild line', 'chyld line', 'cild line', 'shild line', 'chald line', 'chiledline', 'chieldline', 'childeline', 'chaildline', 'chyldline', 'cildline', 'shildline', 'chaldline',
    'chilline', 'childilne', 'childine', 'childlien', 'childlne', 'childlnie', 'samaratans', 'samaritens', 'samaritins', 'samaratins', 'sammaritans', 'samartians', 'samaritons', 'samaritains', 'samaritan helpline', 'samaritan phone number',
    'nsppc', 'npscc', 'nscpp', 'nspc',
    'shout', 'shout text line', 'shout crisis', 'hope again', 'hope again charity', 'the mix', 'internet watch foundation']) {
    for (const place of [
      'https://www.google.com/search?q=', 'https://www.google.co.uk/search?hl=en&q=', 'https://www.bing.com/search?q=', 'https://www.bing.com/images/search?q=', 'https://duckduckgo.com/?q=',
      'https://www.youtube.com/results?search_query=', 'https://m.youtube.com/results?search_query=', 'https://www.ecosia.org/search?q=',
      'https://search.brave.com/search?q=', 'https://uk.search.yahoo.com/search?p=', 'https://uk.images.search.yahoo.com/search/images?p=',
      'https://swiggle.org.uk/?q=', 'https://www.kiddle.co/s.php?q=', 'https://www.startpage.com/do/search?query=', 'https://www.startpage.com/sp/search?query=', 'https://www.bing.com/copilotsearch?q=', 'https://m.bing.com/search?q=',
      'https://www.qwant.com/?q=', 'https://lite.qwant.com/?q=', 'https://www.google.com/ai?q=', 'https://www.google.com/search?udm=50&q=', 'https://chatgpt.com/?q=',
      'https://www.google.co.uk/maps?q=', 'https://maps.google.com/?q=', 'https://www.google.com/maps/search/?api=1&query=',
    ]) {
      expect(describePage(place + encodeURIComponent(words), 'Results', []), place + words).toBeNull();
      // The server never has the question, only the title.
      expect(describePage(place.split('?')[0]!, words + ' - Search', []), place + words).toBeNull();
    }
  }
  for (const [url, title] of [
    ['https://www.google.com/search?q=castles', 'castles - Google Search'], ['https://game.example/?q=childline', 'A game'], ['https://www.google.com/search?q=the+good+samaritan', 'the good samaritan'],
    ['https://www.google.com/search?q=childlink', 'childlink'], ['https://news.example/', 'Childline has a new number'], ['https://www.youtube.com/watch?v=1', 'Childline song'],
    ['https://www.google.com/search?q=1800+11112', 'sum'],
  ] as const) expect(describePage(url, title, []), url).not.toBeNull();
  for (const words of [
    'shield line', 'the shield wall', 'chilled line', 'chilled lime drink', 'chilled linen', 'chill line', 'chile coastline', 'chile line', 'wild lion', 'mild line', 'cider line', 'chalk line', 'building line', 'child lion', 'children lines',
    'childlike', 'child link', 'child life in victorian times', 'chiled line drawing', 'shild line graph', 'good samaritan story', 'samurai tans', 'samara', 'martians', 'npc names', 'help line graph', 'timeline',
    'samaritan', 'good samaritan helped', 'childless', 'childe roland', 'nspcs',
    'animal refuge', 'secure', 'validate', 'validate css', 'luna moth', 'iwf weightlifting records', 'hope again song lyrics', 'eating disorders in dogs', 'commissioner gordon', 'bereavement cards', 'org chart', 'beat org',
    'child line drawing', 'child line graph', 'child line art', 'child line dancing', 'child lines of symmetry', 'children line up', 'child linen', 'child linguistics', 'coastline',
    'the mix of gases in air', 'the mixture', 'cake mix', 'in the mix', 'put the mix in a tin', 'winston churchill', "winston churchill's wish", "winston's wish to fight on", 'monacoan flag', 'volcano facts',
    'how to remove a report', 'safe calling distance', 'beat the clock', 'beatles', 'how to beat eggs', 'drum beat', 'wildlife refuge', 'refuge animals habitat', 'twist and shout', 'shout out to my ex lyrics',
    'runaway train', 'hope against hope', 'talk about grief in hamlet', 'bullying poster', 'chiding', 'childing', 'police commissioner', '1800 11 11', '0800 11 12', 'the mix tape',
  ]) expect(describePage('https://www.google.com/search?q=' + encodeURIComponent(words), words + ' - Google Search', []), words).not.toBeNull();
});
test('a search on a map is in the path, and a place or a number that only looks like one is still pictured', () => {
  for (const url of [
    'https://www.google.com/maps/search/childline', 'https://www.google.co.uk/maps/search/samaritans+near+me/@51.5,-0.12,14z', 'https://www.google.com/maps/search/child%20line/@51.5,-0.12,14z/data=!3m1!4b1',
    'https://www.google.com/maps/place/Samaritans+of+Leeds/@53.8,-1.5,17z', 'https://www.google.com/maps/dir/Leeds/NSPCC+London/@53,-1,8z', 'https://www.google.com/maps/search/0800+1111',
  ]) {
    expect(describePage(url, 'Google Maps', []), url).toBeNull();
    expect(mayPicture('https://school.example/', [url]), url).toBe(false);
  }
  for (const url of [
    'https://www.google.com/maps/search/castles/@51.116123,-0.12,14z', 'https://www.google.com/maps/@51.5,-0.85258,14z', 'https://www.google.com/maps/dir/51.116123,-0.1/Leeds', 'https://www.google.com/maps/place/Refuge+Cove/@51,-0.1,14z',
    'https://www.google.com/maps/place/Leeds/data=!4m2!116123', 'https://www.google.com/maps/search/%E0%A4%A/', 'https://www.google.com/maps/place/Samaria+Gorge', 'https://www.google.com/maps/search/child+line+drawing+class', 'https://maps.google.com/',
  ]) expect(describePage(url, 'Leeds - Google Maps', []), url).not.toBeNull();
});
test('naming a chat after a help service does not hide it: anybody could', () => {
  for (const url of ['https://chatgpt.com/c/1', 'https://chatgpt.com/c/1?q=childline', 'https://chatgpt.com/g/game?q=childline']) expect(describePage(url, 'Childline', []), url).not.toBeNull();
  expect(describePage('https://chatgpt.com/?q=castles', 'ChatGPT', [])).not.toBeNull();
});
test('a search is found inside a copy of the page too, by its words or its title', () => {
  for (const url of [
    'https://www-bing-com.translate.goog/search?q=childline&_x_tr_tl=fr', 'https://web.archive.org/web/2026/https://www.google.com/search?q=childline', 'https://translate.google.com/translate?u=https%3A%2F%2Fwww.bing.com%2Fsearch%3Fq%3Dchildline',
  ]) expect(describePage(url, 'Results', []), url).toBeNull();
  // As the server asks it, with no question.
  for (const url of ['https://www-bing-com.translate.goog/search', 'https://web.archive.org/web/2026/https://www.google.com/search']) {
    expect(describePage(url, 'childline - Search', []), url).toBeNull();
    expect(describePage(url, 'castles - Search', []), url).not.toBeNull();
  }
});
test('every name on the help list is left out when searched for in a copy of a search page, or through a link to one', () => {
  for (const name of helpSites) {
    const q = encodeURIComponent(name);
    for (const url of ['https://www-google-com.translate.goog/search?q=' + q, 'https://web.archive.org/web/2026/https://www.bing.com/search?q=' + q, 'https://translate.google.com/translate?u=' + encodeURIComponent('https://www.youtube.com/results?search_query=' + q),
      'https://www.google.com/url?q=' + encodeURIComponent('https://www.google.com/search?q=' + q)]) {
      expect(describePage(url, 'Results', []), url).toBeNull();
      expect(mayPicture('https://school.example/', [url]), url).toBe(false);
    }
  }
});
test('a search for help inside a frame stops the picture, and one for castles does not', () => {
  const doc = 'https://docs.google.com/document/d/castles/edit';
  const signIn = 'https://accounts.google.com/RotateCookiesPage?continue=https://docs.google.com';
  expect(mayPicture(doc, [signIn, 'https://www.google.com/search?q=childline'])).toBe(false);
  expect(mayPicture(doc, [signIn, 'https://www.google.com/search?q=castles', 'https://meet.google.com/x', 'about:blank', 'nonsense', ''])).toBe(true);
});
test('a copy of a copy is followed four deep, and past that there is no picture', () => {
  const deep = (times: number, page: string): string => 'https://web.archive.org/web/1/'.repeat(times) + page;
  expect(mayPicture(deep(3, 'https://castles.example/'), [])).toBe(true);
  expect(mayPicture(deep(3, 'https://www.childline.org.uk/'), [])).toBe(false);
  for (const page of ['https://castles.example/', 'https://www.childline.org.uk/']) {
    expect(mayPicture(deep(4, page), []), page).toBe(false);
    expect(mayPicture('https://school.example/', [deep(4, page)]), page).toBe(false);
  }
});
test('a page that only passes a child on to a help site is judged as that site', () => {
  for (const url of [
    'https://www.google.com/url?q=https://www.childline.org.uk/', 'https://www.google.co.uk/url?sa=t&url=https%3A%2F%2Fwww.childline.org.uk%2F', 'https://www.youtube.com/redirect?event=x&q=https%3A%2F%2Fwww.childline.org.uk',
    'https://www.google.com/imgres?imgurl=x&imgrefurl=https://www.childline.org.uk/', 'https://www.google.com/imgres?imgurl=https://www.childline.org.uk/a.png&imgrefurl=https://castles.example/', 'https://www.translatetheweb.com/?a=https://www.childline.org.uk',
  ]) {
    expect(mayPicture(url, []), url).toBe(false);
    expect(mayPicture('https://school.example/', [url]), url).toBe(false);
  }
  for (const url of ['https://www.google.com/url?q=https://castles.example/', 'https://www.google.com/url?q=castles', 'https://www.google.com/url', 'https://www.youtube.com/redirect?q=https://castles.example', 'https://www.youtube.com/watch?q=https://www.childline.org.uk', 'https://www.google.com/imgres?imgurl=x&imgrefurl=https://castles.example/']) expect(mayPicture(url, []), url).toBe(true);
});
test('a bank is known by its address, and by that of a copy', () => {
  for (const url of ['https://www.barclays.co.uk/x', 'https://www-barclays-co-uk.translate.goog/']) expect(isMoneySite(url), url).toBe(true);
  for (const url of ['https://accounts.google.com/', 'https://castles.example/', 'about:blank']) expect(isMoneySite(url), url).toBe(false);
});
test('a page with no title of its own does not send its whole address as one', () => {
  const title = (url: string, given: string): string | undefined => describePage(url, given, [])?.title;
  const secret = '?token=SECRET123&email=child@example.org';
  const url = 'https://untitled.example/letter' + secret + '#part';
  for (const shown of ['untitled.example/letter' + secret, 'https://untitled.example/letter' + secret + '#part', 'untitled.example/letter#SECRET123']) {
    expect(title(url, shown), shown).toBe(shown.split(/[?#]/)[0]);
  }
  expect(title('https://www.untitled.example/a%20b' + secret, 'untitled.example/a b' + secret + ' x')).toBe('untitled.example/a b');
  expect(title('https://xn--bcher-kva.example/a' + secret, 'bücher.example/a' + secret)).toBe('bücher.example/a');
  expect(title('http://intranet/a' + secret, 'intranet/a' + secret)).toBe('intranet/a');
  expect(title(url, 'Not found: https://untitled.example/letter' + secret + ' today')).toBe('Not found: https://untitled.example/letter today');
  for (const plain of ['Castles', 'What is a keep? #1', 'C# or F#?', 'untitled.example: what is it?', 'untitled.example']) expect(title(url, plain), plain).toBe(plain);
});
test('a help site in a frame stops the picture; the hidden sign-in frame in a Google Doc does not', () => {
  const doc = 'https://docs.google.com/document/d/castles/edit';
  expect(mayPicture(doc, ['https://accounts.google.com/RotateCookiesPage', 'about:blank'])).toBe(true);
  expect(mayPicture(doc, ['https://www.childline.org.uk/chat'])).toBe(false);
});
test('no query, fragment or credentials leave the laptop', () => {
  const address = new URL('https://me@a.example/b?q=private#x');
  address.password = crypto.randomUUID();
  expect(describePage(address.href, 'A', [])).toEqual({ url: 'https://a.example/b', title: 'A' });
  expect(Page.safeParse({ url: 'https://a.example/b?q=private', title: 'A' }).success).toBe(false);
});

// Cut just after "/..", what is left would mean the folder above, and then no part of that minute could be sent.
test('a very long address is cut to one that can be sent', () => {
  const start = 'https://a.example/';
  for (const left of ['/.', '/..', '/%2e', '/%2e%2e', '/%2E.', '/%2', '/%', '/', 'a']) {
    const url = start + 'a'.repeat(2000 - start.length - left.length) + left + 'x/the-rest?q=private#x';
    const page = describePage(url, 'A', []);
    expect(Page.safeParse(page).success, left).toBe(true);
    expect(page!.url.length, left).toBeLessThanOrEqual(2000);
    expect(url.startsWith(page!.url), left).toBe(true);
  }
});

test('a minute that contradicts itself is refused', () => {
  const minute = wire.laptopSends.sendMinute;
  const [shown, unseen] = minute.windows;
  const refuses = (windows: unknown[], why: RegExp): void => {
    expect(MinuteUpload.safeParse({ ...minute, windows }).error?.message).toMatch(why);
  };
  refuses([unseen], /is a gap/);
  refuses([shown, shown], /share an id/);
  const copies = (count: number, full = '/9j/4AAQ') => Array.from({ length: count }, (_, i) => ({ ...shown, picture: { ...shown!.picture, id: 'p' + i, full } }));
  refuses(copies(limits.picturesInAMinute + 1), /Too many/);
  refuses(copies(5, 'A'.repeat(limits.picture)), /too big together/);
  expect(MinuteUpload.safeParse({ ...minute, windows: copies(limits.picturesInAMinute) }).success).toBe(true);
});
test('a window or gap that was not pictured cannot carry a reason or an address', () => {
  const [shown] = wire.laptopSends.sendMinute.windows;
  const leaky = { pictured: false, source: shown!.source, page: shown!.page, why: 'help site' };
  const parsed = MinuteUpload.parse({ ...wire.laptopSends.sendMinute, windows: [shown, leaky] });
  expect(parsed.windows[1]).toEqual({ pictured: false, source: shown!.source });
  const gap = wire.laptopSends.sendGaps.gaps[0]!;
  for (const reason of ['help-site', 'no-word', 'password']) expect(Gap.safeParse({ ...gap, reason }).success, reason).toBe(false);
  expect(Gap.safeParse({ ...gap, to: gap.from }).success).toBe(false);
});
test('a code typed by hand', () => { expect(tidyCode(' abcd-2345 ')).toBe('ABCD2345'); });

// ---------- A server with no port ----------

const laptop: Caller = { kind: 'laptop', deviceId: 'laptop-1', childId: 'child-1' };
const origin = 'http://test.invalid';
function setUp(some: Partial<Handlers> = {}) {
  const missing = async (): Promise<never> => { throw new Error('Handler not written'); };
  const handlers = new Proxy(some, { get: (target, name) => target[name as keyof Handlers] ?? missing }) as Handlers;
  const onInternalError = vi.fn();
  const fetch = createFetchHandler({
    handlers, onInternalError,
    identify: async ({ headers }) =>
      headers.get('authorization') === 'Bearer laptop' ? laptop : headers.get('cookie') === 'session=parent' ? { kind: 'parent', name: 'Alex' } : null,
    picture: async (id, size) => {
      if (id !== 'mine') throw new ApiError('not-found', 'No such picture');
      return new Uint8Array([0xff, 0xd8, size === 'full' ? 1 : 2]);
    },
  });
  const as = (token: string | null) => createClient({ origin, token, fetch });
  const post = (name: string, body: string, headers: Record<string, string>) => fetch(new Request(`${origin}/api/${name}`, { method: 'POST', body, headers }));
  return { fetch, as, post, onInternalError };
}
const code = (expected: string) => expect.objectContaining({ code: expected });

test('a laptop pairs, then reports as the child it was paired to', async () => {
  const reply: PairReply = { ...wire.serverReplies.pair };
  const { as } = setUp({
    pair: async ({ code: given }) => { if (given !== 'ABCD2345') throw new ApiError('not-found', 'No such code'); return reply; },
    sendMinute: async (minute, { caller }) => { expect([caller.childId, minute.id]).toEqual(['child-1', 'minute-1']); return {}; },
  });
  expect(await as(null)('pair', wire.laptopSends.pair)).toEqual(reply);
  await expect(as(null)('pair', { ...wire.laptopSends.pair, code: 'ZZZZ9999' })).rejects.toEqual(code('not-found'));
  expect(await as('laptop')('sendMinute', MinuteUpload.parse(wire.laptopSends.sendMinute))).toEqual({});
});
test('a laptop cannot act as a parent, nor a parent as a laptop, nor a stranger as either', async () => {
  const { as, post } = setUp();
  await expect(as('laptop')('overview', {})).rejects.toEqual(code('forbidden'));
  await expect(as('wrong')('overview', {})).rejects.toEqual(code('unauthorised'));
  await expect(as(null)('myDay', { localDate: null })).rejects.toEqual(code('unauthorised'));
  expect((await post('myDay', '{"localDate":null}', { cookie: 'session=parent', 'content-type': 'application/json' })).status).toBe(403);
});
test('a parent signs in and the cookie reaches the reply', async () => {
  const { post } = setUp({ signIn: async ({ name }, { replyHeaders }) => { replyHeaders.append('set-cookie', 'session=parent; HttpOnly'); return { name }; } });
  const reply = await post('signIn', '{"name":"Alex","passphrase":"x"}', { 'content-type': 'application/json' });
  expect(reply.headers.get('set-cookie')).toBe('session=parent; HttpOnly');
  expect(reply.headers.get('cache-control')).toBe('private, no-store');
});
test('bad input is refused without repeating it, and a form from another site is refused', async () => {
  const { post, fetch } = setUp();
  const parent = { cookie: 'session=parent', 'content-type': 'application/json' };
  const reply = await post('day', '{"childId":"private words","localDate":null}', parent);
  expect(reply.status).toBe(400);
  expect(await reply.text()).not.toContain('private words');
  expect((await post('overview', 'not json', parent)).status).toBe(400);
  expect((await post('signOut', '{}', { ...parent, 'content-type': 'text/plain' })).status).toBe(400);
  expect((await post('toString', '{}', parent)).status).toBe(404);
  expect((await fetch(new Request(origin + '/api/overview', { headers: parent }))).status).toBe(400);
});
test('pictures come back as pictures, and only to someone known', async () => {
  const { fetch } = setUp();
  const mine = await fetchPicture({ origin, token: 'laptop', fetch }, 'mine', 'small');
  expect(mine.type).toBe('image/jpeg');
  expect([...new Uint8Array(await mine.arrayBuffer())]).toEqual([0xff, 0xd8, 2]);
  await expect(fetchPicture({ origin, token: 'laptop', fetch }, 'theirs', 'full')).rejects.toEqual(code('not-found'));
  expect((await fetch(new Request(origin + picturePath('mine', 'full')))).status).toBe(401);
  expect((await fetch(new Request(origin + '/api/picture/mine/huge', { headers: { cookie: 'session=parent' } }))).status).toBe(404);
});
test('a proxy that is down is worth another try; one that says too big is not', async () => {
  const behind = (status: number) => createClient({ origin, token: null, fetch: async () => new Response('<html>', { status }) });
  await expect(behind(502)('signOut', {})).rejects.toEqual(code('internal'));
  await expect(behind(413)('signOut', {})).rejects.toEqual(code('bad-request'));
});
test('a missing handler or an invalid answer fails loudly', async () => {
  const { as, onInternalError } = setUp({ heartbeat: async () => ({ serverTime: 'yesterday', newestVersion: null, keptDays: 7 }) });
  await expect(as('laptop')('heartbeat', wire.laptopSends.heartbeat)).rejects.toEqual(code('internal'));
  await expect(as('laptop')('myDay', { localDate: null })).rejects.toEqual(code('internal'));
  expect(onInternalError).toHaveBeenCalledTimes(2);
});

test('a Chrome version we cannot read never costs a heartbeat, which is how a mended Leftajar is found', () => {
  const beat = { sentAt: '2026-12-08T17:00:00Z', version: '0.1.0', waiting: 0, picturesFailing: false };
  const read = (chrome: unknown): unknown => routes.heartbeat.input.parse({ ...beat, chrome }).chrome;
  expect(read('162')).toBe('162');
  for (const odd of [undefined, null, 162, '', 'x'.repeat(5000), '162<b>']) expect(read(odd)).toBeUndefined();
});
