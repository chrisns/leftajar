import { limits } from '@leftajar/contract';

/** A copy about 320 wide for the strip, or null: a picture is still worth having without one. */
export async function shrink(base64: string): Promise<string | null> {
  try {
    const full = await createImageBitmap(await (await fetch('data:image/jpeg;base64,' + base64)).blob());
    const width = Math.min(320, full.width);
    const canvas = new OffscreenCanvas(width, Math.max(1, Math.round(full.height * width / full.width)));
    const drawing = canvas.getContext('2d')!;
    drawing.imageSmoothingQuality = 'high';
    drawing.drawImage(full, 0, 0, canvas.width, canvas.height);
    full.close();
    for (const quality of [0.6, 0.3]) {
      const text = await toBase64(await canvas.convertToBlob({ type: 'image/jpeg', quality }));
      if (text.length <= limits.small) return text;
    }
  } catch { /* An odd shape or no memory. */ }
  return null;
}
async function toBase64(blob: Blob): Promise<string> {
  let text = '';
  for (const byte of new Uint8Array(await blob.arrayBuffer())) text += String.fromCharCode(byte);
  return btoa(text);
}
