document.documentElement.classList.add('js');
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
if (!calm) document.documentElement.classList.add('anim');
// a home picture grows into the same project's picture on the Design page, and back
const heroOf = url => { const u = new URL(url); return /design(\.html)?$/.test(u.pathname) && u.hash.length > 1 ? u.hash.slice(1) : ''; };
const name = (el, vt) => { if (!el) return; el.style.viewTransitionName = 'shot'; vt.finished.finally(() => el.style.viewTransitionName = ''); };
const pair = (id, vt) => { const el = id && (document.querySelector(`.tile[href="design.html#${CSS.escape(id)}"] img`) || document.querySelector(`#${CSS.escape(id)} .big img`)); if (el) { const r = el.getBoundingClientRect(); if (r.bottom > 0 && r.top < innerHeight) name(el, vt); } };
addEventListener('pageswap', e => { if (e.viewTransition && e.activation) pair(heroOf(e.activation.entry.url) || heroOf(location.href), e.viewTransition); });
addEventListener('pagereveal', e => { if (e.viewTransition && self.navigation && navigation.activation && navigation.activation.from) pair(heroOf(location.href) || heroOf(navigation.activation.from.url), e.viewTransition); });
addEventListener('DOMContentLoaded', () => {
  const $ = (s, r = document) => [...r.querySelectorAll(s)];
  // phone menu
  const top = document.querySelector('.top'), menu = document.querySelector('.menu');
  menu.onclick = () => menu.setAttribute('aria-expanded', top.classList.toggle('open'));
  // things settle into place as they scroll into view
  if (!calm && 'IntersectionObserver' in window) {
    const at = heroOf(location.href);
    $('.big-line .c').forEach((c, i) => c.style.setProperty('--i', i));
    $('main h1:not(.vh, .hero h1), .cap h2, .show h2, .work h2').forEach(h => {
      const a = document.createElement('span'), b = document.createElement('span');
      a.className = 'ln'; b.append(...h.childNodes); a.append(b); h.append(a); h.classList.add('up');
    });
    $('.big-line').forEach(h => h.classList.add('up'));
    $('.tile, .big, .wall button, .row button, .beside button, .work button, .show button, .paper > a, .certs button').forEach(e => { if (!at || e.closest('.slide')?.id !== at) e.classList.add('rv'); });
    $('.cap p, .cap a, .facts li, .head .lead, .head .btn, .paper > div, .work p, .certs h3, .certs p, .step h2, .clip').forEach(e => e.classList.add('fd'));
    const io = new IntersectionObserver(es => es.filter(e => e.isIntersecting).forEach((e, i) => {
      e.target.style.setProperty('--d', Math.min(i, 5) * .08 + 's'); e.target.classList.add('in'); io.unobserve(e.target);
      setTimeout(() => e.target.classList.remove('rv', 'fd', 'up', 'in'), 2800);
    }), { rootMargin: '0px 0px -7% 0px', threshold: .08 });
    $('.rv, .fd, .up').forEach(e => io.observe(e));
  }
  // a small label follows the mouse over pictures
  if (!calm && matchMedia('(hover:hover) and (pointer:fine)').matches) {
    const c = document.createElement('div'); c.className = 'cur'; c.setAttribute('aria-hidden', 'true'); document.body.append(c);
    let x = 0, y = 0, cx = 0, cy = 0, run = false, on = null;
    const step = () => { cx += (x - cx) * .2; cy += (y - cy) * .2; c.style.transform = `translate(${cx}px,${cy}px)`; if (on || Math.abs(x - cx) > .5) requestAnimationFrame(step); else run = false; };
    const hit = t => { const n = t instanceof Element ? t.closest('.tile, [data-full]:not(.thumbs *)') : null; if (n !== on) { on = n; c.classList.toggle('on', !!n); if (n) c.textContent = n.matches('.tile') ? 'Open' : 'View'; } };
    addEventListener('pointermove', e => { x = e.clientX; y = e.clientY; if (!on) { cx = x; cy = y; } hit(e.target); if (on && !run) { run = true; step(); } });
    addEventListener('scroll', () => { if (on) hit(document.elementFromPoint(x, y)); }, { passive: true });
    document.documentElement.addEventListener('pointerleave', () => hit(null));
    addEventListener('click', () => { on = null; c.classList.remove('on'); });
  }
  // design: thumbnails swap the big picture
  $('.slide').forEach(s => {
    const big = s.querySelector('.big'), img = s.querySelector('.big img'), th = $('.thumbs button', s);
    th.forEach(b => b.onclick = () => {
      th.forEach(t => t.setAttribute('aria-pressed', t === b));
      const src = big.dataset.full = b.dataset.full;
      const swap = () => {
        if (big.dataset.full !== src) return;
        img.removeAttribute('srcset'); img.src = src; big.classList.toggle('studio', b.dataset.bg === 'studio'); big.classList.toggle('dark', b.dataset.bg === 'dark'); img.alt = b.querySelector('img').alt;
      };
      if (calm) return swap();
      const next = new Image(); next.src = src;
      const out = img.animate({ opacity: [1, 0] }, { duration: 220, easing: 'ease-in', fill: 'forwards' });
      Promise.all([out.finished, next.decode().catch(() => {})]).then(() => {
        swap(); out.cancel();
        if (big.dataset.full === src) img.animate({ opacity: [0, 1], scale: [1.035, 1] }, { duration: 800, easing: 'cubic-bezier(.16,1,.3,1)' });
      }).catch(() => {});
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
