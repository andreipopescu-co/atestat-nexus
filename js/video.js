/* =========================================================
   Videoclipuri — încărcare inteligentă după dispozitiv
   - nu descarcă nimic până nu ajungi aproape de clip (preload="none")
   - pe telefon (ecran ≤ 760px) browserul alege varianta "-mobil", mai mică
   - pornește un singur clip odată; clipul se oprește când iese din ecran
   ========================================================= */
document.addEventListener('DOMContentLoaded', () => {
  const vids = [...document.querySelectorAll('.video-card video')];
  if (!vids.length) return;
  const economie = navigator.connection && navigator.connection.saveData;

  // un singur clip pornit odată
  vids.forEach(v => v.addEventListener('play', () => vids.forEach(o => { if (o !== v && !o.paused) o.pause(); })));

  if (!('IntersectionObserver' in window)) { vids.forEach(v => v.preload = 'metadata'); return; }

  // când clipul se apropie de ecran, încarcă doar informațiile (durata, dimensiunea)
  const aproape = new IntersectionObserver(entries => entries.forEach(e => {
    if (e.isIntersecting) { if (!economie) e.target.preload = 'metadata'; aproape.unobserve(e.target); }
  }), { rootMargin: '400px 0px' });

  // dacă derulezi mai departe, clipul pornit se pune pe pauză (nu merge degeaba)
  const vizibil = new IntersectionObserver(entries => entries.forEach(e => {
    const v = e.target;
    if (!e.isIntersecting && !v.paused && document.fullscreenElement !== v && !v.webkitDisplayingFullscreen) v.pause();
  }), { threshold: 0.2 });

  vids.forEach(v => { aproape.observe(v); vizibil.observe(v); });

  // la schimbarea dimensiunii ferestrei (ex. rotirea telefonului) clipul care nu rulează
  // își reîncarcă sursa potrivită noului ecran
  const mq = window.matchMedia('(max-width: 760px)');
  let mobil = mq.matches;
  const schimbare = () => {
    if (mq.matches === mobil) return; mobil = mq.matches;
    vids.forEach(v => { if (v.paused && v.currentTime === 0 && v.preload !== 'none') v.load(); });
  };
  if (mq.addEventListener) mq.addEventListener('change', schimbare); else mq.addListener(schimbare);
});
