/* =========================================================
   NEXUS Robotics — script comun pentru toate paginile
   - meniu, animații la derulare, buton „sus”
   - efecte sonore generate cu Web Audio API
   - notificări, contoare animate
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

  document.addEventListener('DOMContentLoaded', () => {
    /* ---------- Navigație ---------- */
    const page = document.body.dataset.page;
    $$('.nav-links a').forEach(a => { if (a.dataset.page === page) a.classList.add('active'); });
    const nav = $('.navbar'), burger = $('.hamburger'), links = $('.nav-links');
    if (burger) burger.addEventListener('click', () => { burger.classList.toggle('open'); links.classList.toggle('open'); SFX.click(); });

    /* ---------- Navbar la scroll + buton sus ---------- */
    const top = document.createElement('button'); top.id = 'to-top'; top.className = 'icon-btn'; top.innerHTML = '↑'; top.title = 'Înapoi sus';
    document.body.appendChild(top);
    top.onclick = () => { window.scrollTo({ top: 0, behavior: 'smooth' }); SFX.whoosh(); };
    const onScroll = () => {
      nav && nav.classList.toggle('scrolled', scrollY > 30);
      top.classList.toggle('show', scrollY > 600);
    };
    window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

    /* ---------- Buton efecte sonore ---------- */
    const sfxBtn = $('#sfx-toggle');
    if (sfxBtn) {
      const upd = () => { sfxBtn.classList.toggle('off', !SFX.enabled); sfxBtn.textContent = SFX.enabled ? 'Sunet: pornit' : 'Sunet: oprit'; };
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

    /* ---------- Sunet la click ---------- */
    document.addEventListener('click', e => { if (e.target.closest('a, button')) SFX.click(); });

    /* ---------- Tranziție între pagini ---------- */
    $$('a[href$=".html"]').forEach(a => a.addEventListener('click', e => {
      if (e.ctrlKey || e.metaKey || a.target === '_blank') return;
      e.preventDefault();
      document.body.classList.add('page-leave');
      setTimeout(() => { location.href = a.getAttribute('href'); }, 300);
    }));
    window.addEventListener('pageshow', e => { if (e.persisted) document.body.classList.remove('page-leave'); });

    /* ---------- Anul curent în subsol ---------- */
    $$('.year').forEach(y => y.textContent = new Date().getFullYear());
  });
})();
