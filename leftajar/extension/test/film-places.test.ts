import { expect, test } from 'vitest';
import { placeAfter, placeOf, readPlaces, subtitles } from '../src/film-places.ts';
import { films, madeElsewhere } from '../src/enforce/address.ts';

const film = { name: 'castles.mkv', size: 700 };
test('a film goes on from where it was left, and begins again once it has been seen', () => {
  const left = placeAfter([], film, 1234.5, 6000);
  expect(placeOf(readPlaces(JSON.stringify(left)), film)).toBe(1234);
  expect(placeOf(left, { ...film, size: 701 })).toBe(0);
  expect(placeOf(placeAfter(left, film, 5950, 6000), film)).toBe(0);
  expect(placeOf(placeAfter(left, film, 3, 6000), film)).toBe(0);
});
test('what was kept can be broken, and is never more than fifty', () => {
  for (const saved of [null, '', '{', '[{"name":1}]']) expect(readPlaces(saved)).toEqual([]);
  const many = Array.from({ length: 60 }, (_, i) => i).reduce((all, i) => placeAfter(all, { name: `${i}.mp4`, size: i }, 60, 6000), readPlaces(null));
  expect([many.length, many[0]!.name]).toEqual([50, '59.mp4']);
});
test('.srt becomes what Chrome reads, and .vtt is left alone', () => {
  expect(subtitles('\uFEFF1\r\n00:00:01,500 --> 00:00:02,000\r\nHello, you\r\n')).toBe('WEBVTT\n\n1\n00:00:01.500 --> 00:00:02.000\nHello, you\n');
  expect(subtitles('WEBVTT\n\n00:01.000 --> 00:02.000\nHi')).toBe('WEBVTT\n\n00:01.000 --> 00:02.000\nHi');
});
test('our page for films is judged as fun, whatever is written after its name, and our other pages are ours', () => {
  const ours = 'chrome-extension://abc/';
  for (const end of ['', '?a=1', '#day.html']) expect(madeElsewhere(ours + 'film.html' + end, ours)).toBe(films);
  expect(madeElsewhere(ours + 'day.html#film.html', ours)).toBe(null);
});
