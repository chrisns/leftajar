// Search, the Copy buttons, and nothing else. The pages read well without it.
{
  // On a short screen the list of pages scrolls by itself. Bring this page's own line into it.
  const side = document.querySelector('.side-wide');
  const here = side?.querySelector('[aria-current]');
  if (here) side.scrollTop = here.offsetTop - side.offsetTop - side.clientHeight / 2;

  const box = document.getElementById('q');
  const list = document.getElementById('results');
  const say = (tag, text) => { const e = document.createElement(tag); e.textContent = text; return e; };
  const plain = (s) => s.toLowerCase().replace(/[’‘]/g, "'");
  const show = () => {
    const words = plain(box.value).split(/\s+/).filter((w) => w.length > 1);
    list.replaceChildren();
    list.hidden = words.length === 0;
    if (list.hidden) return;
    const found = (window.searchIndex ?? []).map((s) => {
      const head = plain(s.p + ' ' + s.h);
      const text = plain(s.t);
      if (!words.every((w) => head.includes(w) || text.includes(w))) return null;
      return { s, score: words.reduce((n, w) => n + (head.includes(w) ? 10 : 0) + Math.min(text.split(w).length - 1, 5), 0), at: text.indexOf(words.find((w) => text.includes(w)) ?? '') };
    }).filter(Boolean).sort((a, b) => b.score - a.score).slice(0, 10);
    if (found.length === 0) list.append(say('p', 'Nothing found. Try one plain word, such as “code” or “stolen”.'));
    for (const { s, at } of found) {
      const a = document.createElement('a');
      a.href = s.u;
      a.append(say('b', s.h || s.p), say('span', (s.h ? s.p + '. ' : '') + '…' + s.t.slice(Math.max(0, at - 40), at + 90) + '…'));
      a.addEventListener('click', () => { list.hidden = true; });
      list.append(a);
    }
  };
  box.addEventListener('input', show);
  box.addEventListener('focus', show);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { list.hidden = true; } });
  document.addEventListener('click', (e) => { if (!e.target.closest('.search')) list.hidden = true; });
  for (const button of document.querySelectorAll('.code-copy')) button.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(button.previousElementSibling.textContent); button.textContent = 'Copied'; } catch { button.textContent = 'Select and copy by hand'; }
    setTimeout(() => { button.textContent = 'Copy'; }, 2000);
  });
}
