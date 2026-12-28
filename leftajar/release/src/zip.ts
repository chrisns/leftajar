import { crc32, deflateRawSync, inflateRawSync } from 'node:zlib';

/** File name inside the package, with forward slashes, to its bytes. */
export type Files = ReadonlyMap<string, Buffer>;

const u16 = (n: number): Buffer => { const b = Buffer.alloc(2); b.writeUInt16LE(n); return b; };
const u32 = (n: number): Buffer => { const b = Buffer.alloc(4); b.writeUInt32LE(n); return b; };

/** The same files always give the same bytes: sorted, and stamped with the first date a zip can hold. */
export function zip(files: Files): Buffer {
  const bodies: Buffer[] = [];
  const directory: Buffer[] = [];
  let at = 0;
  for (const [name, data] of [...files].sort(([a], [b]) => (a < b ? -1 : 1))) {
    const label = Buffer.from(name);
    const packed = deflateRawSync(data, { level: 9 });
    // Version 2.0, names in UTF-8, deflate, 1 January 1980.
    const shared = Buffer.concat([u16(20), u16(0x0800), u16(8), u16(0), u16(0x21), u32(crc32(data)), u32(packed.length), u32(data.length), u16(label.length), u16(0)]);
    const local = Buffer.concat([u32(0x04034b50), shared, label, packed]);
    bodies.push(local);
    directory.push(Buffer.concat([u32(0x02014b50), u16(20), shared, u16(0), u16(0), u16(0), u32(0), u32(at), label]));
    at += local.length;
  }
  const index = Buffer.concat(directory);
  return Buffer.concat([...bodies, index, u32(0x06054b50), u16(0), u16(0), u16(files.size), u16(files.size), u32(index.length), u32(at), u16(0)]);
}

/** Reads back what Chrome will read, by the directory at the end, and checks every file. */
export function unzip(archive: Buffer): Map<string, Buffer> {
  const end = archive.length - 22;
  if (end < 0 || archive.readUInt32LE(end) !== 0x06054b50) throw new Error('The package is not a plain zip');
  const files = new Map<string, Buffer>();
  let at = archive.readUInt32LE(end + 16);
  for (let left = archive.readUInt16LE(end + 10); left > 0; left -= 1) {
    if (archive.readUInt32LE(at) !== 0x02014b50) throw new Error('The list of files in the package is damaged');
    const [method, crc, packedSize, size] = [archive.readUInt16LE(at + 10), archive.readUInt32LE(at + 16), archive.readUInt32LE(at + 20), archive.readUInt32LE(at + 24)];
    const [nameLength, extra, comment, local] = [archive.readUInt16LE(at + 28), archive.readUInt16LE(at + 30), archive.readUInt16LE(at + 32), archive.readUInt32LE(at + 42)];
    const name = archive.toString('utf8', at + 46, at + 46 + nameLength);
    if (name.startsWith('/') || name.includes('\\') || name.split('/').includes('..') || files.has(name)) throw new Error('The package holds an unsafe file name');
    const start = local + 30 + archive.readUInt16LE(local + 26) + archive.readUInt16LE(local + 28);
    const packed = archive.subarray(start, start + packedSize);
    if (method !== 0 && method !== 8) throw new Error(`${name} is packed in a way Chrome does not read`);
    const data = method === 8 ? inflateRawSync(packed) : Buffer.from(packed);
    if (data.length !== size || crc32(data) !== crc) throw new Error(`${name} is damaged inside the package`);
    if (!name.endsWith('/')) files.set(name, data);
    at += 46 + nameLength + extra + comment;
  }
  return files;
}
