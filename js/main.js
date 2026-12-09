/* =========================================================
   NEXUS·AI — script comun pentru toate paginile
   - ecran de încărcare, meniu, efecte la scroll
   - cursor personalizat, fundal cu particule
   - player de muzică (continuă între pagini)
   - efecte sonore generate cu Web Audio API
   - chat-bot demonstrativ, notificări, contoare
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
    window.addEventListener(ev, () => { SFX.init(); Music.resumeIfWanted(); }, { passive: true }));

  /* ================= PLAYER MUZICĂ ================= */
  const TRACKS = [
    { title: 'Neural Dreams', tag: 'Tema AI · 96 BPM', src: 'assets/audio/neural-dreams.mp3' },
    { title: 'Algorithmic Market', tag: 'Tema Finanțe · 118 BPM', src: 'assets/audio/algorithmic-market.mp3' }
  ];
  const Music = {
    audio: new Audio(),
    state: store.get('nexus-music', { track: 0, time: 0, playing: false, vol: 0.45 }),
    el: null,
    build() {
      const p = document.createElement('div');
      p.className = 'player';
      p.innerHTML = `
        <button class="player-btn" id="mp-play" title="Pornește / oprește muzica" aria-label="Muzică">▶</button>
        <div class="eq" aria-hidden="true"><span></span><span></span><span></span><span></span></div>
        <div class="player-info"><b id="mp-title"></b><small id="mp-tag"></small></div>
        <button class="player-btn small" id="mp-next" title="Piesa următoare" aria-label="Următoarea">⏭</button>
        <input type="range" id="mp-vol" min="0" max="1" step="0.01" title="Volum" aria-label="Volum">
        <div class="player-progress"><div id="mp-prog"></div></div>`;
      document.body.appendChild(p);
      this.el = p;
      this.audio.loop = true;
      this.audio.preload = 'auto';
      this.load(this.state.track, this.state.time);
      this.audio.volume = this.state.vol;
      $('#mp-vol').value = this.state.vol;
      $('#mp-play').onclick = () => this.toggle();
      $('#mp-next').onclick = () => { this.load((this.state.track + 1) % TRACKS.length, 0); this.play(); };
      $('#mp-vol').oninput = e => { this.audio.volume = this.state.vol = +e.target.value; this.save(); };
      this.audio.addEventListener('timeupdate', () => {
        if (this.audio.duration) $('#mp-prog').style.width = (this.audio.currentTime / this.audio.duration * 100) + '%';
        this.state.time = this.audio.currentTime;
        if (Math.random() < 0.2) this.save();
      });
      window.addEventListener('pagehide', () => { this.state.time = this.audio.currentTime; this.save(); });
      // dacă muzica mergea pe pagina anterioară, încercăm să o continuăm
      if (this.state.playing) this.play(true);
    },
    load(i, time) {
      this.state.track = i;
      const t = TRACKS[i];
      this.audio.src = t.src;
      $('#mp-title').textContent = t.title;
      $('#mp-tag').textContent = t.tag;
      if (time) this.audio.addEventListener('loadedmetadata', () => { try { this.audio.currentTime = time; } catch (e) { } }, { once: true });
      this.save();
    },
    play(silentFail) {
      const pr = this.audio.play();
      const ok = () => { this.state.playing = true; this.ui(); this.save(); };
      if (pr && pr.then) pr.then(ok).catch(() => { this.blocked = true; this.ui(); if (!silentFail) toast('Apasă din nou pentru a porni muzica 🎵'); });
      else ok();
    },
    pause() { this.audio.pause(); this.state.playing = false; this.ui(); this.save(); },
    toggle() { if (this.audio.paused) { this.blocked = false; this.play(); } else this.pause(); },
    resumeIfWanted() { if (this.blocked && this.state.playing && this.audio.paused) { this.blocked = false; this.play(true); } },
    ui() {
      const playing = !this.audio.paused;
      this.el.classList.toggle('playing', playing);
      $('#mp-play').textContent = playing ? '❚❚' : '▶';
    },
    save() { store.set('nexus-music', this.state); }
  };
  window.NexusMusic = Music;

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
      Music.state.time = Music.audio.currentTime; Music.save();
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

    /* ---------- Player + chat-bot ---------- */
    Music.build();
    buildBot();

    /* ---------- Anul curent în subsol ---------- */
    $$('.year').forEach(y => y.textContent = new Date().getFullYear());
  });

  /* ================= CHAT-BOT DEMONSTRATIV (bazat pe reguli) ================= */
  function buildBot() {
    const b = document.createElement('div'); b.className = 'bot';
    b.innerHTML = `
      <div class="bot-window" role="dialog" aria-label="Asistent NEXUS">
        <div class="bot-head"><i></i> NEXUS Bot <small style="color:var(--muted);font-weight:400">· asistent demo</small></div>
        <div class="bot-msgs"></div>
        <form class="bot-form"><input placeholder="Scrie o întrebare..." aria-label="Mesaj"><button>➤</button></form>
      </div>
      <button class="bot-toggle" title="Discută cu NEXUS Bot" aria-label="Deschide chat">🤖</button>`;
    document.body.appendChild(b);
    const msgs = $('.bot-msgs', b), input = $('input', b);
    const KB = [
      [/salut|buna|bună|hello|hei|hey/i, 'Salut! 👋 Sunt NEXUS Bot. Întreabă-mă despre AI, rețele neuronale, finanțe sau despre site.'],
      [/ce (este|e) (ai|inteligen)/i, 'Inteligența artificială este ramura informaticii care creează sisteme capabile să învețe din date, să recunoască tipare și să ia decizii.'],
      [/re(t|ț)e(a|le) neuronal/i, 'O rețea neuronală este formată din straturi de „neuroni” artificiali. Fiecare conexiune are o pondere, iar rețeaua învață ajustând aceste ponderi. Încearcă demo-ul din pagina Informații!'],
      [/machine learning|învățare automată|invatare automata|ml\b/i, 'Machine Learning = algoritmi care învață din exemple, fără a fi programați explicit pentru fiecare caz.'],
      [/finan|bani|burs|invest|actiun|acțiun/i, 'AI-ul este folosit în finanțe pentru detectarea fraudelor, tranzacționare algoritmică, scoring de credit și consultanță automată. Vezi pagina „AI & Finanțe”.'],
      [/3d|three|obiect/i, 'Obiectele 3D sunt create cu biblioteca Three.js (WebGL). Mergi în „Laborator 3D” ca să le rotești cu mouse-ul.'],
      [/muzic|sunet|melodi/i, 'Muzica este originală, compusă cu Web Audio API. Folosește playerul din colțul din dreapta jos 🎵'],
      [/quiz|test|întreb|intreb/i, 'Pagina Quiz are 10 întrebări despre AI și finanțe, cu cronometru și scor. Mult succes!'],
      [/contact|email|mesaj/i, 'Poți trimite un mesaj din pagina Contact. Formularul are validare în timp real.'],
      [/mul(t|ț)umesc|mersi|thanks/i, 'Cu plăcere! 😊'],
      [/cine (e|este|esti|ești)|autor|cine a făcut/i, 'Site-ul a fost realizat ca proiect pentru atestatul la informatică, folosind HTML5, CSS3 și JavaScript.']
    ];
    const add = (txt, who) => { const m = document.createElement('div'); m.className = 'msg ' + who; m.textContent = txt; msgs.appendChild(m); msgs.scrollTop = msgs.scrollHeight; return m; };
    let greeted = false;
    $('.bot-toggle', b).onclick = () => {
      b.classList.toggle('open');
      if (!greeted) { greeted = true; setTimeout(() => add('Salut! Sunt asistentul virtual al site-ului. Cu ce te pot ajuta? 🤖', 'bot-m'), 300); }
      if (b.classList.contains('open')) setTimeout(() => input.focus(), 300);
    };
    $('form', b).onsubmit = e => {
      e.preventDefault();
      const q = input.value.trim(); if (!q) return;
      add(q, 'user-m'); input.value = ''; SFX.pop();
      const typing = add('NEXUS scrie...', 'bot-m typing');
      const hit = KB.find(([re]) => re.test(q));
      setTimeout(() => {
        typing.remove();
        add(hit ? hit[1] : 'Interesantă întrebare! Sunt doar un bot demonstrativ bazat pe reguli, dar găsești multe răspunsuri în pagina Informații.', 'bot-m');
        SFX.tone(1200, 0.1, 'sine', 0.05);
      }, 700 + Math.random() * 600);
    };
  }
})();
