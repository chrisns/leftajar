import { crc32, deflateSync } from 'node:zlib';

/** An eye with a page beside it. Not a camera, which a child could take to mean it looks at them. */
export function icon(size: number, state: 'on' | 'off'): Buffer {
  const fine = 4; // samples each way in one pixel
  const rows = Array.from({ length: size }, (_r, y) => Buffer.from([0, ...Array.from({ length: size }, (_c, x) => {
    const sum = [0, 0, 0, 0];
    for (let i = 0; i < fine * fine; i += 1) {
      const [r, g, b, a] = colour((x + (i % fine + 0.5) / fine) / size, (y + (Math.floor(i / fine) + 0.5) / fine) / size, state);
      sum[0]! += r * a; sum[1]! += g * a; sum[2]! += b * a; sum[3]! += a;
    }
    const alpha = sum[3]!;
    return [...sum.slice(0, 3).map((v) => (alpha ? Math.round(v / alpha) : 0)), Math.round(alpha / (fine * fine) * 255)];
  }).flat()]));
  const header = Buffer.alloc(13);
  header.writeUInt32BE(size, 0);
  header.writeUInt32BE(size, 4);
  header.set([8, 6, 0, 0, 0], 8);
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', header), chunk('IDAT', deflateSync(Buffer.concat(rows))), chunk('IEND', Buffer.alloc(0))]);
}

type Colour = [number, number, number, number];
/** x and y run from 0 to 1. The last number is 1 for painted and 0 for clear. */
function colour(x: number, y: number, state: 'on' | 'off'): Colour {
  const leaf: Colour = state === 'on' ? [31, 111, 99, 1] : [110, 118, 125, 1];
  const white: Colour = [255, 255, 255, 1];
  if (state === 'off') {
    const across = Math.abs(x - (1 - y));
    if (across < 0.07) return [179, 38, 30, 1];
    if (across < 0.13) return white;
  }
  const inPage = (edge: number): boolean => x > 0.6 + edge && x < 1 - edge && y > 0.5 + edge && y < 1 - edge;
  if (inPage(0.06)) return y > 0.68 && y < 0.74 || y > 0.8 && y < 0.86 ? leaf : white;
  if (inPage(0)) return leaf;
  // The eye is where two circles overlap.
  const [cx, cy] = [0.45, 0.4];
  if (Math.hypot(x - cx, y - cy - 0.27) > 0.52 || Math.hypot(x - cx, y - cy + 0.27) > 0.52) return [0, 0, 0, 0];
  const middle = Math.hypot(x - cx, y - cy);
  return middle < 0.08 || middle > 0.17 ? leaf : white;
}
function chunk(type: string, data: Buffer): Buffer {
  const body = Buffer.concat([Buffer.from(type), data]);
  const [length, check] = [Buffer.alloc(4), Buffer.alloc(4)];
  length.writeUInt32BE(data.length);
  check.writeUInt32BE(crc32(body));
  return Buffer.concat([length, body, check]);
}
