import { readdirSync, readFileSync } from 'node:fs';
import { expect, test, vi } from 'vitest';
import { Label, Suggestion } from '#contract';
import { openSecondReader } from './second-opinion.ts';

const good = { on: true, agreedBy: ['Jo', 'Mal'], childrenToldAt: '2026-12-22T09:00:00Z', use: { where: 'in-the-house', address: 'http://192.168.1.5:11434', model: 'small:latest' } };
const server = (model: object, leans = 'unclear') => vi.fn(async (url: URL | RequestInfo) => new Response(JSON.stringify(
  String(url).endsWith('/api/tags') ? { models: [{ name: 'small:latest', capabilities: ['decision'], ...model }] } : { answers: { leans: { choice: leans } } })));

test('off, or half filled in, it refuses and calls nothing', async () => {
  const call = server({});
  for (const config of [undefined, {}, { ...good, on: false }, { ...good, agreedBy: ['Jo'] }, { ...good, childrenToldAt: undefined }, { ...good, extra: 1 }]) {
    await expect(openSecondReader(config, call)).rejects.toThrow('The second opinion is off');
  }
  expect(call).not.toHaveBeenCalled();
});
test('a hosted model is refused, and so is an address outside the house', async () => {
  const call = server({});
  await expect(openSecondReader({ ...good, use: { where: 'hosted' } }, call)).rejects.toThrow('not built');
  for (const address of ['http://example.com:11434', 'http://8.8.8.8:11434', 'http://192.168.1.5.example.com:80', 'http://172.32.0.1:1', 'http://me@192.168.1.5:1', 'http://192.168.1.5']) {
    await expect(openSecondReader({ ...good, use: { ...good.use, address } }, call)).rejects.toThrow('Not an address in this house');
  }
  expect(call).not.toHaveBeenCalled();
});
test('a model that Ollama would pass to its cloud is refused', async () => {
  await expect(openSecondReader(good, server({ remote_host: 'https://ollama.com' }))).rejects.toThrow('outside the house');
  await expect(openSecondReader(good, server({ capabilities: ['completion'] }))).rejects.toThrow('cannot answer');
  await expect(openSecondReader(good, server({ name: 'other' }))).rejects.toThrow('No model called');
});
test('its answer cannot be used as a label or a suggestion', async () => {
  const opinion = await (await openSecondReader(good, server({}, 'own'))).about('16:02 Inside a volcano');
  expect(opinion).toEqual({ kind: 'second-opinion', from: 'small:latest', leans: 'own-interest' });
  expect(Label.safeParse(opinion).success || Suggestion.safeParse(opinion).success).toBe(false);
});
test('nothing else in find/ uses it', () => {
  const users = readdirSync(new URL('.', import.meta.url)).filter((f) => f.endsWith('.ts') && !f.startsWith('second-opinion')).filter((f) => /from '\.\/second-opinion/.test(readFileSync(new URL(f, import.meta.url), 'utf8')));
  expect(users).toEqual([]);
});
