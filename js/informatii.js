/* =========================================================
   Pagina Informații — tab-uri, carduri flip pe mobil și
   simularea unui braț robotic cu 2 articulații (Canvas 2D):
   cinematică directă (unghiuri -> poziție) și
   cinematică inversă (poziție -> unghiuri)
   ========================================================= */
document.addEventListener('DOMContentLoaded', () => {
  /* ---------- Tab-uri ---------- */
  document.querySelectorAll('.tab-btn').forEach(btn => btn.addEventListener('click', () => {
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.toggle('active', b === btn));
    document.querySelectorAll('.tab-panel').forEach(p => p.classList.toggle('active', p.id === 'tab-' + btn.dataset.tab));
  }));

  /* ---------- Flip la atingere (telefon) ---------- */
  document.querySelectorAll('.flip').forEach(f => f.addEventListener('click', () => { f.classList.toggle('flipped'); window.NexusSFX && NexusSFX.whoosh(); }));

  /* ---------- Brațul robotic ---------- */
  const cv = document.getElementById('arm-canvas');
  if (!cv) return;
  const g = cv.getContext('2d');
  const $ = id => document.getElementById(id);
  const rad = d => d * Math.PI / 180, deg = r => r * 180 / Math.PI;
  const CM = 20; // fiecare segment are 20 cm

  let W, H, L, base;                       // dimensiuni în pixeli
  let a1 = rad(60), a2 = rad(-70);         // unghiuri curente
  let t1 = a1, t2 = a2;                    // unghiuri țintă
  let grip = 0, gripTarget = 0;            // 0 = deschis, 1 = închis
  let target = null, auto = false, step = 0, wait = 0;
  const ball = { x: 0, y: 0, held: false, vy: 0 };

  function resize() {
    const r = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio, 2);
    W = r.width; H = r.height; cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0);
    L = Math.min(W * 0.26, H * 0.42); base = { x: W / 2, y: H - 40 };
    if (!ball.x) { ball.x = base.x + L * 1.3; ball.y = base.y - 10; }
  }
  resize(); window.addEventListener('resize', resize);

  // Cinematică directă
  const fk = (q1, q2) => {
    const ex = base.x + L * Math.cos(q1), ey = base.y - L * Math.sin(q1);
    return { ex, ey, x: ex + L * Math.cos(q1 + q2), y: ey - L * Math.sin(q1 + q2) };
  };
  // Cinematică inversă: din poziția dorită aflăm unghiurile
  function ik(px, py) {
    let x = px - base.x, y = base.y - py;
    let d = Math.hypot(x, y);
    const max = 2 * L - 1;
    if (d > max) { x *= max / d; y *= max / d; d = max; }
    if (d < 8) return null;
    const c2 = (d * d - 2 * L * L) / (2 * L * L);
    const sols = [-1, 1].map(s => {
      const q2 = s * Math.acos(Math.max(-1, Math.min(1, c2)));
      const q1 = Math.atan2(y, x) - Math.atan2(L * Math.sin(q2), L + L * Math.cos(q2));
      return [q1, q2];
    }).filter(([q1]) => q1 >= -0.05 && q1 <= Math.PI + 0.05);
    if (!sols.length) return null;
    // alegem varianta cu cotul mai sus
    sols.sort((A, B) => fk(...A).ey - fk(...B).ey);
    return sols[0];
  }
  function goTo(px, py) {
    const s = ik(px, py);
    if (!s) { $('arm-msg').textContent = '⛔ Punct în afara zonei de lucru.'; window.NexusSFX && NexusSFX.error(); return false; }
    [t1, t2] = s; target = { x: px, y: py };
    $('arm-msg').textContent = `Țintă: θ₁ = ${Math.round(deg(t1))}°, θ₂ = ${Math.round(deg(t2))}°`;
    return true;
  }

  // Controale manuale
  $('a1').addEventListener('input', e => { auto = false; target = null; t1 = rad(+e.target.value); });
  $('a2').addEventListener('input', e => { auto = false; target = null; t2 = rad(+e.target.value); });
  $('grip').addEventListener('change', e => { gripTarget = e.target.checked ? 1 : 0; });
  cv.addEventListener('click', e => {
    const r = cv.getBoundingClientRect(); auto = false;
    if (goTo(e.clientX - r.left, e.clientY - r.top)) window.NexusSFX && NexusSFX.tone(500, 0.08, 'square', 0.04, 800);
  });
  $('arm-auto').addEventListener('click', () => { auto = !auto; step = 0; wait = 0; $('arm-auto').textContent = auto ? '⏸ Oprește demonstrația' : '▶ Demonstrație automată'; });

  // Demonstrația automată: ia bila, o duce în partea cealaltă, o lasă
  function autoStep() {
    const near = Math.abs(a1 - t1) + Math.abs(a2 - t2) < 0.02;
    if (wait > 0) { wait--; return; }
    if (!near) return;
    const left = base.x - L * 1.2, right = base.x + L * 1.2, floor = base.y - 14;
    const from = ball.x > base.x ? right : left, to = ball.x > base.x ? left : right;
    switch (step) {
      case 0: setGrip(0); goTo(ball.x, floor - L * 0.6); step = 1; break;
      case 1: goTo(ball.x, floor); step = 2; break;
      case 2: setGrip(1); wait = 30; step = 3; break;
      case 3: goTo(from, floor - L * 0.9); step = 4; break;
      case 4: goTo(to, floor - L * 0.9); step = 5; break;
      case 5: goTo(to, floor); step = 6; break;
      case 6: setGrip(0); wait = 30; step = 7; break;
      case 7: goTo(base.x, base.y - L * 1.4); step = 0; wait = 20; break;
    }
  }
  function setGrip(v) { gripTarget = v; $('grip').checked = !!v; window.NexusSFX && NexusSFX.tone(v ? 300 : 600, 0.08, 'triangle', 0.05); }

  function draw() {
    g.clearRect(0, 0, W, H);
    // grilă
    g.strokeStyle = 'rgba(120,160,255,0.06)'; g.lineWidth = 1;
    for (let x = 0; x < W; x += 30) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }
    for (let y = 0; y < H; y += 30) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
    // zona de lucru
    g.setLineDash([6, 6]); g.strokeStyle = 'rgba(0,229,255,0.25)';
    g.beginPath(); g.arc(base.x, base.y, 2 * L, Math.PI, 0); g.stroke(); g.setLineDash([]);
    // podea
    g.fillStyle = 'rgba(0,229,255,0.07)'; g.fillRect(0, base.y + 6, W, H - base.y);
    g.strokeStyle = 'rgba(0,229,255,0.5)'; g.beginPath(); g.moveTo(0, base.y + 6); g.lineTo(W, base.y + 6); g.stroke();
    // țintă
    if (target) {
      g.strokeStyle = '#ffd166'; g.lineWidth = 2;
      g.beginPath(); g.arc(target.x, target.y, 10, 0, 7); g.moveTo(target.x - 16, target.y); g.lineTo(target.x + 16, target.y); g.moveTo(target.x, target.y - 16); g.lineTo(target.x, target.y + 16); g.stroke();
    }
    const p = fk(a1, a2);
    // bila
    g.fillStyle = '#19f0a0'; g.shadowColor = '#19f0a0'; g.shadowBlur = 16;
    g.beginPath(); g.arc(ball.x, ball.y, 10, 0, 7); g.fill(); g.shadowBlur = 0;
    // bază
    g.fillStyle = '#20263a'; g.beginPath(); g.moveTo(base.x - 46, base.y + 6); g.lineTo(base.x + 46, base.y + 6); g.lineTo(base.x + 26, base.y - 16); g.lineTo(base.x - 26, base.y - 16); g.fill();
    // segmente
    const seg = (x1, y1, x2, y2, w) => {
      const gr = g.createLinearGradient(x1, y1, x2, y2); gr.addColorStop(0, '#ff8a2a'); gr.addColorStop(1, '#ffb060');
      g.strokeStyle = gr; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke();
    };
    seg(base.x, base.y, p.ex, p.ey, 22); seg(p.ex, p.ey, p.x, p.y, 16);
    // gheara
    const ang = a1 + a2, open = 0.55 - grip * 0.4;
    g.strokeStyle = '#c9d3e6'; g.lineWidth = 5;
    [-1, 1].forEach(s => { const a = ang + s * open; g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x + Math.cos(a) * 22, p.y - Math.sin(a) * 22); g.stroke(); });
    // articulații
    [[base.x, base.y, 13], [p.ex, p.ey, 11], [p.x, p.y, 7]].forEach(([x, y, r]) => {
      g.fillStyle = '#c9d3e6'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
      g.fillStyle = '#1b2030'; g.beginPath(); g.arc(x, y, r * 0.4, 0, 7); g.fill();
    });
    // arce de unghi
    g.strokeStyle = 'rgba(178,75,255,0.8)'; g.lineWidth = 2;
    g.beginPath(); g.arc(base.x, base.y, 34, -a1, 0, a1 < 0); g.stroke();
    g.fillStyle = '#c77dff'; g.font = '13px "JetBrains Mono", monospace'; g.fillText('θ₁', base.x + 40, base.y - 12);
    g.fillText('θ₂', p.ex + 14, p.ey - 14);
    // poziția vârfului, în cm
    const xcm = ((p.x - base.x) / L * CM).toFixed(1), ycm = ((base.y - p.y) / L * CM).toFixed(1);
    $('arm-pos').textContent = `x = ${xcm} cm, y = ${ycm} cm`;
    return p;
  }

  (function loop() {
    a1 += (t1 - a1) * 0.08; a2 += (t2 - a2) * 0.08; grip += (gripTarget - grip) * 0.2;
    $('a1').value = Math.round(deg(a1)); $('a2').value = Math.round(deg(a2));
    $('v-a1').textContent = Math.round(deg(a1)) + '°'; $('v-a2').textContent = Math.round(deg(a2)) + '°';
    if (auto) autoStep();
    const p = draw();
    // bila: prinsă de gheară sau cade pe podea
    if (grip > 0.7 && Math.hypot(p.x - ball.x, p.y - ball.y) < 26) ball.held = true;
    if (grip < 0.3) ball.held = false;
    if (ball.held) { ball.x = p.x + Math.cos(a1 + a2) * 14; ball.y = p.y - Math.sin(a1 + a2) * 14; ball.vy = 0; }
    else if (ball.y < base.y - 4) { ball.vy += 0.6; ball.y = Math.min(base.y - 4, ball.y + ball.vy); }
    requestAnimationFrame(loop);
  })();
});
