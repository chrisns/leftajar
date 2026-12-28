// The toolbar page: the sign in words, and the pictures still on this laptop. The child sees their own before anyone else.
import { openShelf } from './shelf-db.ts';

const find = (id: string): HTMLElement => document.getElementById(id)!;
find('sign').textContent = await chrome.action.getTitle({});
const shelf = await openShelf();
const heads = (await shelf.heads()).filter((h) => h.pictures > 0).sort((a, b) => b.takenMs - a.takenMs);
const total = heads.reduce((sum, h) => sum + h.pictures, 0);
find('count').textContent = total === 0 ? 'No pictures are waiting to be sent.' : total === 1 ? '1 picture is waiting to be sent.' : total + ' pictures are waiting to be sent.';
for (const { id, takenMs } of heads.slice(0, 40)) {
  const minute = await shelf.read(id);
  for (const { jpeg, pictureId } of minute?.files ?? []) {
    const title = minute?.event.windows.find((w) => w.shown?.pictureId === pictureId)?.shown?.page.title || 'A page';
    const time = new Date(takenMs).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
    const item = document.createElement('li');
    const image = document.createElement('img');
    image.src = URL.createObjectURL(new Blob([jpeg], { type: 'image/jpeg' }));
    image.alt = title + ' at ' + time;
    const label = document.createElement('small');
    label.textContent = time + ' ' + title;
    item.append(image, label);
    find('pictures').append(item);
  }
}
