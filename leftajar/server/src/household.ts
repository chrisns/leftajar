import { readFileSync } from 'node:fs';
import { Id, ShortText } from '@leftajar/contract';
import { isChannel } from './release.ts';
import { isPassphraseHash } from './secrets.ts';

/** Who lives here. A file, because it changes about once a year. See household.example.json. */
export type Household = {
  timeZone: string;
  /** Pictures and everything about them go after this many days. The children are told this number. */
  keptDays: number;
  parents: { name: string; passphraseHash: string }[];
  /** Never change a childId: the pictures are filed under it. */
  children: {
    childId: string; name: string;
    /** The folder of releases this child's laptops follow, the same one as in their policy. */
    updates: string;
    /** Copy, read, list and search the messages in this child's pictures. Off if it is left out. Tell the child before turning it on. */
    copyMessages?: boolean;
    /** Read the words in this child's pictures, here at home. Off if it is left out, and only with copyMessages. No picture from before the child was told is read. */
    readPictures?: boolean;
  }[];
};

export function readHousehold(path: string): Household {
  let file: unknown;
  try { file = JSON.parse(readFileSync(path, 'utf8')); } catch { throw new Error('LEFTAJAR_HOUSEHOLD cannot be read, or is not JSON'); }
  return parseHousehold(file);
}

/** Complains without repeating the file, which holds names and passphrase hashes. */
export function parseHousehold(value: unknown): Household {
  const file = object(value, 'The household file', ['timeZone', 'keptDays', 'parents', 'children']);
  const timeZone = String(file['timeZone']);
  try { new Intl.DateTimeFormat('en-GB', { timeZone }); } catch { throw new Error('Household: timeZone is not one, such as Europe/London'); }
  const keptDays = file['keptDays'];
  // A plain number and nothing that can be turned into one: true would be one day, and a week would go at the start.
  if (typeof keptDays !== 'number' || !Number.isInteger(keptDays) || keptDays < 1 || keptDays > 30) throw new Error('Household: keptDays must be a whole number from 1 to 30');
  const parents = list(file['parents'], 'parents').map((item) => {
    const { name, passphraseHash } = object(item, 'Household: a parent', ['name', 'passphraseHash']);
    if (typeof passphraseHash !== 'string' || !isPassphraseHash(passphraseHash)) {
      throw new Error('Household: a passphraseHash is not one. Make it with: node admin.mjs passphrase');
    }
    return { name: checked(ShortText, name, "a parent's name"), passphraseHash };
  });
  const children = list(file['children'], 'children').map((item) => {
    const { childId, name, updates, copyMessages, readPictures } = object(item, 'Household: a child', ['childId', 'name', 'updates'], ['copyMessages', 'readPictures']);
    if (typeof updates !== 'string' || !isChannel(updates)) throw new Error('Household: updates must be a folder such as child-1');
    if (copyMessages !== undefined && typeof copyMessages !== 'boolean') throw new Error('Household: copyMessages must be true or false');
    if (readPictures !== undefined && typeof readPictures !== 'boolean') throw new Error('Household: readPictures must be true or false');
    // The words are listed and searched with the messages. Alone they would be read and shown to nobody.
    if (readPictures && !copyMessages) throw new Error('Household: readPictures needs copyMessages as well');
    return { childId: checked(Id, childId, 'a childId'), name: checked(ShortText, name, "a child's name"), updates, ...(copyMessages === undefined ? {} : { copyMessages }), ...(readPictures === undefined ? {} : { readPictures }) };
  });
  unique(parents.map((p) => p.name.toLowerCase()), 'Two parents share a name');
  unique(children.map((c) => c.childId), 'Two children share a childId');
  return { timeZone, keptDays, parents, children };
}

function object(value: unknown, what: string, keys: string[], mayHave: string[] = []): Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) throw new Error(`${what} is not an object`);
  const strange = Object.keys(value).filter((key) => !keys.includes(key) && !mayHave.includes(key));
  const missing = keys.filter((key) => !(key in value));
  if (strange.length > 0 || missing.length > 0) throw new Error(`${what} needs exactly: ${keys.join(', ')}${mayHave.length > 0 ? `. It may also have: ${mayHave.join(', ')}` : ''}`);
  return value as Record<string, unknown>;
}
function list(value: unknown, what: string): unknown[] {
  if (!Array.isArray(value) || value.length === 0) throw new Error(`Household: list at least one of ${what}`);
  return value;
}
function checked(schema: typeof Id | typeof ShortText, value: unknown, what: string): string {
  const parsed = schema.safeParse(value);
  if (!parsed.success) throw new Error(`Household: ${what} is not allowed`);
  return parsed.data;
}
function unique(values: string[], message: string): void {
  if (new Set(values).size !== values.length) throw new Error('Household: ' + message);
}
