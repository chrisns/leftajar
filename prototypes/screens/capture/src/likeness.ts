// Marks a picture that shows nothing new. The mark never stops a picture being taken, kept or sent.
// It has one use: choosing what goes first when the laptop is offline and full.
//
// Small squares, not a whole-picture fingerprint: docs/topics/screens-capture.md found that a fingerprint called a page with
// a new unkind comment the same as the page without it.
const square = 32;
const clearlyChanged = 40; // out of 255
const pixelsPerSquare = 20;

export type Grey = { width: number; height: number; pixels: Uint8Array };

export function squaresChanged(a: Grey, b: Grey): number {
  if (a.width !== b.width || a.height !== b.height) return Infinity;
  const across = Math.ceil(a.width / square);
  const changed = new Uint16Array(across * Math.ceil(a.height / square));
  for (let i = 0; i < a.pixels.length; i += 1) {
    if (Math.abs(a.pixels[i]! - b.pixels[i]!) > clearlyChanged) {
      const at = Math.floor(Math.floor(i / a.width) / square) * across + Math.floor((i % a.width) / square);
      changed[at] = changed[at]! + 1;
    }
  }
  return changed.filter((n) => n > pixelsPerSquare).length;
}

async function toGrey(jpeg: Uint8Array<ArrayBuffer>): Promise<Grey> {
  const image = await createImageBitmap(new Blob([jpeg], { type: 'image/jpeg' }));
  const { width, height } = image;
  const canvas = new OffscreenCanvas(width, height).getContext('2d', { willReadFrequently: true })!;
  canvas.drawImage(image, 0, 0);
  image.close();
  const { data } = canvas.getImageData(0, 0, width, height);
  const pixels = new Uint8Array(width * height);
  for (let i = 0; i < pixels.length; i += 1) pixels[i] = data[i * 4]! * 0.299 + data[i * 4 + 1]! * 0.587 + data[i * 4 + 2]! * 0.114;
  return { width, height, pixels };
}

export type Alike = (a: Uint8Array<ArrayBuffer>, b: Uint8Array<ArrayBuffer>) => Promise<boolean>;
export const looksAlike: Alike = async (a, b) => {
  const [first, second] = await Promise.all([toGrey(a), toGrey(b)]);
  return squaresChanged(first, second) === 0;
};
