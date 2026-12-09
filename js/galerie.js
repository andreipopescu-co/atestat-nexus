/* =========================================================
   Pagina Galerie — filtrare pe categorii + lightbox
   ========================================================= */
document.addEventListener('DOMContentLoaded', () => {
  const items = [...document.querySelectorAll('.g-item')];
  const lb = document.getElementById('lightbox'), img = document.getElementById('lb-img'), cap = document.getElementById('lb-cap'), counter = document.getElementById('lb-counter');
  let visible = items, cur = 0;

  // numărul de imagini din fiecare categorie
  document.querySelectorAll('[data-n]').forEach(s => {
    const c = s.dataset.n; s.textContent = '(' + (c === 'toate' ? items.length : items.filter(i => i.dataset.cat === c).length) + ')';
  });

  // filtrare
  document.querySelectorAll('[data-filter]').forEach(btn => btn.addEventListener('click', () => {
    const f = btn.dataset.filter;
    document.querySelectorAll('[data-filter]').forEach(b => b.classList.toggle('active', b === btn));
    items.forEach(it => {
      const show = f === 'toate' || it.dataset.cat === f;
      it.classList.toggle('hide', !show);
      if (show) { it.classList.remove('pop'); void it.offsetWidth; it.classList.add('pop', 'visible'); }
    });
    visible = items.filter(i => !i.classList.contains('hide'));
  }));

  // lightbox
  function open(i) {
    cur = (i + visible.length) % visible.length;
    const it = visible[cur], im = it.querySelector('img');
    img.style.opacity = 0;
    setTimeout(() => {
      img.src = im.src; img.alt = im.alt;
      cap.innerHTML = `<b>${it.querySelector('h4').textContent}</b>${it.querySelector('span').textContent}`;
      counter.textContent = `${cur + 1} / ${visible.length}`;
      img.style.transition = 'opacity .3s'; img.style.opacity = 1;
    }, 120);
    lb.classList.add('open'); document.body.style.overflow = 'hidden';
  }
  function close() { lb.classList.remove('open'); document.body.style.overflow = ''; }
  items.forEach(it => it.addEventListener('click', () => { open(visible.indexOf(it)); window.NexusSFX && NexusSFX.whoosh(); }));
  document.getElementById('lb-close').onclick = close;
  document.getElementById('lb-prev').onclick = e => { e.stopPropagation(); open(cur - 1); };
  document.getElementById('lb-next').onclick = e => { e.stopPropagation(); open(cur + 1); };
  lb.addEventListener('click', e => { if (e.target === lb) close(); });
  document.addEventListener('keydown', e => {
    if (!lb.classList.contains('open')) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowLeft') { open(cur - 1); window.NexusSFX && NexusSFX.click(); }
    if (e.key === 'ArrowRight') { open(cur + 1); window.NexusSFX && NexusSFX.click(); }
  });
  // glisare pe telefon
  let sx = null;
  lb.addEventListener('touchstart', e => sx = e.touches[0].clientX, { passive: true });
  lb.addEventListener('touchend', e => { if (sx === null) return; const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 50) open(cur + (dx < 0 ? 1 : -1)); sx = null; });
});
