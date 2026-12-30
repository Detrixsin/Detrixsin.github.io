document.documentElement.classList.add('js');
addEventListener('DOMContentLoaded', () => {
  const $ = (s, r = document) => [...r.querySelectorAll(s)];
  // phone menu
  const top = document.querySelector('.top'), menu = document.querySelector('.menu');
  menu.onclick = () => menu.setAttribute('aria-expanded', top.classList.toggle('open'));
  // design: thumbnails swap the big picture
  $('.slide').forEach(s => {
    const big = s.querySelector('.big'), img = s.querySelector('.big img'), th = $('.thumbs button', s);
    th.forEach(b => b.onclick = () => {
      th.forEach(t => t.setAttribute('aria-pressed', t === b));
      img.removeAttribute('srcset'); img.src = big.dataset.full = b.dataset.full; big.classList.toggle('studio', b.dataset.bg === 'studio'); big.classList.toggle('dark', b.dataset.bg === 'dark'); img.alt = b.querySelector('img').alt;
    });
  });
  // click a picture to see it full size
  const shots = $('[data-full]:not(.thumbs *)');
  if (!shots.length) return;
  const d = document.createElement('dialog');
  d.setAttribute('aria-label', 'Picture viewer');
  d.innerHTML = '<button class="p">Previous</button><button class="n">Next</button><button class="x">Close</button><img alt="">';
  document.body.append(d);
  let list = [], at = 0;
  const put = i => {
    at = (i + list.length) % list.length;
    const im = d.querySelector('img'); im.src = list[at].src; im.alt = list[at].alt;
  };
  shots.forEach(b => b.onclick = () => {
    const slide = b.closest('.slide');
    const set = slide ? $('.thumbs button', slide) : shots;
    list = (set.length ? set : [b]).map(e => ({ src: e.dataset.full, alt: e.querySelector('img').alt }));
    put(Math.max(0, list.findIndex(l => l.src === b.dataset.full)));
    d.querySelector('.p').hidden = d.querySelector('.n').hidden = list.length < 2;
    d.showModal();
  });
  d.querySelector('.p').onclick = () => put(at - 1);
  d.querySelector('.n').onclick = () => put(at + 1);
  d.querySelector('.x').onclick = () => d.close();
  d.onclick = e => { if (e.target === d || e.target.tagName === 'IMG') d.close(); };
  d.onkeydown = e => { if (e.key === 'ArrowLeft') put(at - 1); if (e.key === 'ArrowRight') put(at + 1); };
});
