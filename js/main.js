/* =========================================================
   NEXUS Robotics — script comun pentru toate paginile
   - ecran de încărcare, meniu, efecte la scroll
   - cursor personalizat, fundal cu particule
   - efecte sonore generate cu Web Audio API
   - notificări, contoare, efect mașină de scris
   ========================================================= */
(function () {
  'use strict';

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const store = {
    get(k, def) { try { const v = localStorage.getItem(k); return v === null ? def : JSON.parse(v); } catch (e) { return def; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* mod privat */ } }
  };

  /* ================= EFECTE SONORE (Web Audio API) ================= */
  const SFX = {
    ctx: null,
    enabled: store.get('nexus-sfx', true),
    init() {
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) this.ctx = new AC();
      }
      if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
    },
    tone(freq, dur, type = 'sine', vol = 0.06, slideTo = null, delay = 0) {
      if (!this.enabled || !this.ctx || this.ctx.state !== 'running') return;
      const t = this.ctx.currentTime + delay;
      const o = this.ctx.createOscillator(), g = this.ctx.createGain();
      o.type = type; o.frequency.setValueAtTime(freq, t);
      if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g).connect(this.ctx.destination);
      o.start(t); o.stop(t + dur + 0.05);
    },
    hover() { this.tone(1800, 0.06, 'sine', 0.025); },
    click() { this.tone(600, 0.12, 'triangle', 0.08, 1200); },
    whoosh() { this.tone(300, 0.35, 'sawtooth', 0.02, 1400); },
    success() { [523, 659, 784, 1047].forEach((f, i) => this.tone(f, 0.25, 'triangle', 0.07, null, i * 0.09)); },
    error() { this.tone(220, 0.18, 'square', 0.05, 140); this.tone(180, 0.25, 'square', 0.04, 110, 0.15); },
    pop() { this.tone(900, 0.08, 'sine', 0.06, 400); },
    toggle(on) { this.enabled = on; store.set('nexus-sfx', on); }
  };
  window.NexusSFX = SFX;

  // Contextul audio poate porni doar după o interacțiune a utilizatorului
  ['pointerdown', 'keydown', 'touchstart'].forEach(ev =>
    window.addEventListener(ev, () => SFX.init(), { passive: true }));

  /* ================= NOTIFICĂRI ================= */
  function toast(msg, type = 'info', ms = 3200) {
    let wrap = $('.toast-wrap');
    if (!wrap) { wrap = document.createElement('div'); wrap.className = 'toast-wrap'; document.body.appendChild(wrap); }
    const t = document.createElement('div');
    t.className = 'toast ' + type; t.innerHTML = msg;
    wrap.appendChild(t);
    setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 400); }, ms);
  }
  window.toast = toast;

  /* ================= ECRAN DE ÎNCĂRCARE ================= */
  function hideLoader() { const l = $('#loader'); if (l) setTimeout(() => l.classList.add('hidden'), 350); }
  if (document.readyState === 'complete') hideLoader(); else window.addEventListener('load', hideLoader);
  setTimeout(hideLoader, 4000); // siguranță

  document.addEventListener('DOMContentLoaded', () => {
    /* ---------- Navigație ---------- */
    const page = document.body.dataset.page;
    $$('.nav-links a').forEach(a => { if (a.dataset.page === page) a.classList.add('active'); });
    const nav = $('.navbar'), burger = $('.hamburger'), links = $('.nav-links');
    if (burger) burger.addEventListener('click', () => { burger.classList.toggle('open'); links.classList.toggle('open'); SFX.click(); });

    /* ---------- Bara progres + navbar la scroll + buton sus ---------- */
    const prog = document.createElement('div'); prog.id = 'scroll-progress'; document.body.appendChild(prog);
    const top = document.createElement('button'); top.id = 'to-top'; top.className = 'icon-btn'; top.innerHTML = '↑'; top.title = 'Înapoi sus';
    document.body.appendChild(top);
    top.onclick = () => { window.scrollTo({ top: 0, behavior: 'smooth' }); SFX.whoosh(); };
    const onScroll = () => {
      const h = document.documentElement.scrollHeight - innerHeight;
      prog.style.width = (h > 0 ? scrollY / h * 100 : 0) + '%';
      nav && nav.classList.toggle('scrolled', scrollY > 30);
      top.classList.toggle('show', scrollY > 600);
    };
    window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

    /* ---------- Buton efecte sonore ---------- */
    const sfxBtn = $('#sfx-toggle');
    if (sfxBtn) {
      const upd = () => { sfxBtn.classList.toggle('off', !SFX.enabled); sfxBtn.textContent = SFX.enabled ? '🔊' : '🔇'; };
      upd();
      sfxBtn.onclick = () => { SFX.toggle(!SFX.enabled); upd(); SFX.init(); SFX.click(); toast(SFX.enabled ? 'Efecte sonore pornite' : 'Efecte sonore oprite'); };
    }

    /* ---------- Reveal la scroll ---------- */
    const io = new IntersectionObserver(entries => entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('visible'); io.unobserve(e.target); }
    }), { threshold: 0.12 });
    $$('.reveal').forEach(el => io.observe(el));

    /* ---------- Contoare animate ---------- */
    const cio = new IntersectionObserver(entries => entries.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target, end = parseFloat(el.dataset.count), dec = (el.dataset.count.split('.')[1] || '').length;
      const suf = el.dataset.suffix || '', pre = el.dataset.prefix || '', t0 = performance.now(), D = 2000;
      const step = now => {
        const k = Math.min(1, (now - t0) / D), v = end * (1 - Math.pow(1 - k, 4));
        el.textContent = pre + v.toFixed(dec).replace('.', ',') + suf;
        if (k < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step); cio.unobserve(el);
    }), { threshold: 0.5 });
    $$('[data-count]').forEach(el => cio.observe(el));

    /* ---------- Efect mașină de scris ---------- */
    $$('[data-type]').forEach(el => {
      const words = el.dataset.type.split('|'); let w = 0, c = 0, del = false;
      (function tick() {
        const word = words[w];
        el.textContent = word.slice(0, c);
        if (!del && c === word.length) { del = true; return setTimeout(tick, 1800); }
        if (del && c === 0) { del = false; w = (w + 1) % words.length; }
        c += del ? -1 : 1;
        setTimeout(tick, del ? 35 : 75);
      })();
    });

    /* ---------- Carduri cu înclinare 3D + strălucire ---------- */
    $$('[data-tilt]').forEach(card => {
      if (!card.querySelector('.shine')) { const s = document.createElement('div'); s.className = 'shine'; card.appendChild(s); }
      card.addEventListener('mousemove', e => {
        const r = card.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        card.style.transform = `perspective(900px) rotateX(${(0.5 - y) * 10}deg) rotateY(${(x - 0.5) * 12}deg) translateY(-6px)`;
        card.style.setProperty('--mx', x * 100 + '%'); card.style.setProperty('--my', y * 100 + '%');
      });
      card.addEventListener('mouseleave', () => { card.style.transform = ''; });
    });

    /* ---------- Efect "ripple" pe butoane ---------- */
    $$('.btn').forEach(b => b.addEventListener('click', e => {
      const r = b.getBoundingClientRect(), s = document.createElement('span'), d = Math.max(r.width, r.height);
      s.className = 'ripple'; s.style.width = s.style.height = d + 'px';
      s.style.left = e.clientX - r.left - d / 2 + 'px'; s.style.top = e.clientY - r.top - d / 2 + 'px';
      b.appendChild(s); setTimeout(() => s.remove(), 600);
    }));

    /* ---------- Sunete la hover/click ---------- */
    document.addEventListener('mouseover', e => {
      const t = e.target.closest('a, button, .card, .g-item, .flip');
      if (t && t !== SFX._last) { SFX._last = t; SFX.hover(); }
    });
    document.addEventListener('click', e => { if (e.target.closest('a, button')) SFX.click(); });

    /* ---------- Tranziție între pagini ---------- */
    $$('a[href$=".html"]').forEach(a => a.addEventListener('click', e => {
      if (e.ctrlKey || e.metaKey || a.target === '_blank') return;
      e.preventDefault();
      document.body.classList.add('page-leave');
      setTimeout(() => { location.href = a.getAttribute('href'); }, 300);
    }));
    window.addEventListener('pageshow', e => { if (e.persisted) document.body.classList.remove('page-leave'); });

    /* ---------- Cursor personalizat ---------- */
    if (matchMedia('(hover: hover)').matches) {
      const dot = document.createElement('div'), ring = document.createElement('div');
      dot.className = 'cursor-dot'; ring.className = 'cursor-ring';
      document.body.append(dot, ring);
      let mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my;
      window.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; dot.style.transform = `translate(${mx}px,${my}px) translate(-50%,-50%)`; });
      (function loop() { rx += (mx - rx) * 0.18; ry += (my - ry) * 0.18; ring.style.transform = `translate(${rx}px,${ry}px) translate(-50%,-50%)`; requestAnimationFrame(loop); })();
      document.addEventListener('mouseover', e => ring.classList.toggle('hover', !!e.target.closest('a, button, .g-item, [data-tilt], .flip, input, textarea, select')));
    }

    /* ---------- Fundal cu particule conectate ---------- */
    const bc = document.createElement('canvas'); bc.id = 'bg-canvas'; document.body.prepend(bc);
    const glow = document.createElement('div'); glow.className = 'bg-glow'; document.body.prepend(glow);
    const g = bc.getContext('2d'); let W, H, parts = [];
    const mouse = { x: -999, y: -999 };
    function resize() {
      W = bc.width = innerWidth; H = bc.height = innerHeight;
      const n = Math.min(90, Math.floor(W * H / 16000));
      parts = Array.from({ length: n }, () => ({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .35, vy: (Math.random() - .5) * .35, r: Math.random() * 1.6 + .4 }));
    }
    resize(); window.addEventListener('resize', resize);
    window.addEventListener('mousemove', e => { mouse.x = e.clientX; mouse.y = e.clientY; });
    (function draw() {
      g.clearRect(0, 0, W, H);
      for (let i = 0; i < parts.length; i++) {
        const p = parts[i];
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > W) p.vx *= -1; if (p.y < 0 || p.y > H) p.vy *= -1;
        const dm = Math.hypot(p.x - mouse.x, p.y - mouse.y);
        if (dm < 140) { p.x += (p.x - mouse.x) / dm; p.y += (p.y - mouse.y) / dm; }
        g.fillStyle = 'rgba(150,200,255,.6)'; g.beginPath(); g.arc(p.x, p.y, p.r, 0, 6.283); g.fill();
        for (let j = i + 1; j < parts.length; j++) {
          const q = parts[j], d = Math.hypot(p.x - q.x, p.y - q.y);
          if (d < 120) { g.strokeStyle = `rgba(0,229,255,${(1 - d / 120) * 0.18})`; g.lineWidth = 1; g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(q.x, q.y); g.stroke(); }
        }
      }
      requestAnimationFrame(draw);
    })();

    /* ---------- Anul curent în subsol ---------- */
    $$('.year').forEach(y => y.textContent = new Date().getFullYear());
  });
})();
