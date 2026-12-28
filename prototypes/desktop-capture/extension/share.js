// Way 2: hold one screen share for the session and take a still from it when asked.
// Used by the hidden page (offscreen.js), and by the start page for the screens-only picker.
let stream = null;
let video = null;
let tell = () => {};

export const onChange = (listener) => { tell = listener; };
export function status() {
  const track = stream?.getVideoTracks()[0];
  return { live: track?.readyState === 'live' && !track.muted, surface: track?.getSettings().displaySurface ?? null };
}

/** Keeps the stream only if it is a whole screen. Chrome's own picker cannot be told to offer nothing else. */
export async function keep(candidate) {
  const track = candidate.getVideoTracks()[0];
  if (track.getSettings().displaySurface !== 'monitor') {
    candidate.getTracks().forEach((t) => t.stop());
    return { ok: false, why: 'not the whole screen' };
  }
  stop();
  stream = candidate;
  video = document.createElement('video');
  video.muted = true;
  video.srcObject = stream;
  await video.play();
  // 'ended' is Chrome's Stop button, or the screen going away. 'mute' is Chrome sending nothing for now.
  track.addEventListener('ended', () => { if (stream === candidate) { stop(); tell('stopped'); } });
  track.addEventListener('mute', () => tell('paused'));
  track.addEventListener('unmute', () => tell('resumed'));
  return { ok: true };
}
export function stop() {
  stream?.getTracks().forEach((t) => t.stop());
  stream = null;
  video = null;
}

export async function ask() {
  try {
    return await keep(await navigator.mediaDevices.getDisplayMedia({
      video: { displaySurface: 'monitor', frameRate: { max: 1 } }, audio: false,
      monitorTypeSurfaces: 'include', selfBrowserSurface: 'exclude', surfaceSwitching: 'exclude',
    }));
  } catch (error) {
    return { ok: false, why: error.name === 'NotAllowedError' ? 'said no' : error.name + ': ' + error.message };
  }
}

export async function still() {
  if (!status().live || !video?.videoWidth) return null;
  const scale = Math.min(1, 1366 / video.videoWidth);
  const canvas = new OffscreenCanvas(Math.round(video.videoWidth * scale), Math.round(video.videoHeight * scale));
  canvas.getContext('2d').drawImage(video, 0, 0, canvas.width, canvas.height);
  const blob = await canvas.convertToBlob({ type: 'image/webp', quality: 0.6 });
  const image = await new Promise((done) => { const r = new FileReader(); r.onload = () => done(r.result); r.readAsDataURL(blob); });
  return { width: canvas.width, height: canvas.height, bytes: blob.size, image };
}
