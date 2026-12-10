/* =========================================================
   Pagina Aplicații — configurator de robot (calcule +
   previzualizare desenată pe Canvas 2D) și carusel de imagini
   ========================================================= */
document.addEventListener('DOMContentLoaded', () => {
  const $ = id => document.getElementById(id);
  const fmt = (v, d = 0) => v.toLocaleString('ro-RO', { minimumFractionDigits: d, maximumFractionDigits: d });

  /* ---------- Date despre componente ---------- */
  // masă (kg), consum (W), viteză (km/h), cost (lei)
  const CHASSIS = {
    roti: { name: 'Roți', mass: 1.2, watt: 8, speed: 6, cost: 250, code: 'W' },
    senile: { name: 'Șenile', mass: 2.0, watt: 12, speed: 4, cost: 400, code: 'T' },
    picioare: { name: 'Picioare', mass: 3.5, watt: 25, speed: 3, cost: 1200, code: 'L' },
    elice: { name: 'Elice', mass: 1.1, watt: 90, speed: 40, cost: 900, code: 'D' }
  };
  const SENSORS = {
    ultrasonic: { mass: 0.05, watt: 0.3, cost: 20 },
    camera: { mass: 0.1, watt: 1.5, cost: 120 },
    lidar: { mass: 0.3, watt: 4, cost: 450 },
    gps: { mass: 0.05, watt: 0.5, cost: 60 },
    linie: { mass: 0.03, watt: 0.2, cost: 15 }
  };
  const ARM = { mass: 0.8, watt: 6, cost: 350 };
  const VOLT = 11.1; // acumulator LiPo cu 3 celule

  function read() {
    const chassis = document.querySelector('input[name=chassis]:checked').value;
    const sensors = [...document.querySelectorAll('#cfg-sensors input:checked')].map(i => i.value);
    return { chassis, sensors, arm: $('cfg-arm').checked, mah: +$('cfg-bat').value, color: $('cfg-col').value };
  }

  function compute(c) {
    const ch = CHASSIS[c.chassis];
    let mass = ch.mass, watt = ch.watt, cost = ch.cost;
    c.sensors.forEach(s => { mass += SENSORS[s].mass; watt += SENSORS[s].watt; cost += SENSORS[s].cost; });
    if (c.arm) { mass += ARM.mass; watt += ARM.watt; cost += ARM.cost; }
    mass += c.mah / 1000 * 0.075;           // ~75 g la fiecare 1000 mAh
    cost += c.mah / 1000 * 45 + 180;        // baterie + placă de control
    if (c.chassis === 'elice') watt *= mass / 1.5; // o dronă mai grea consumă mai mult
    const wh = c.mah / 1000 * VOLT;
    const minutes = wh / watt * 60 * 0.85;  // 85% din energie e utilizabilă
    const speed = Math.max(0.5, ch.speed * Math.min(1, (ch.mass + 1.5) / mass));
    return { mass, watt, minutes, speed, cost };
  }

  /* ---------- Previzualizare ---------- */
  const cv = $('cfg-canvas'), g = cv.getContext('2d');
  let W, H, cfg = read(), t0 = performance.now();
  function resize() { const r = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio, 2); W = r.width; H = r.height; cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0); }
  resize(); window.addEventListener('resize', resize);

  function draw(t) {
    g.clearRect(0, 0, W, H);
    const cx = W / 2, gy = H - 30, col = cfg.color;
    g.strokeStyle = 'rgba(120,160,255,0.08)';
    for (let x = (-(t * 40) % 30); x < W; x += 30) { g.beginPath(); g.moveTo(x, gy); g.lineTo(x - 20, H); g.stroke(); }
    g.strokeStyle = 'rgba(0,229,255,0.4)'; g.beginPath(); g.moveTo(0, gy); g.lineTo(W, gy); g.stroke();
    const fly = cfg.chassis === 'elice';
    const by = fly ? gy - 110 + Math.sin(t * 2) * 8 : gy - 58 - (cfg.chassis === 'picioare' ? 40 : 0) + (cfg.chassis === 'picioare' ? Math.abs(Math.sin(t * 4)) * 4 : 0);
    // umbră
    g.fillStyle = 'rgba(0,0,0,0.35)'; g.beginPath(); g.ellipse(cx, gy + 4, fly ? 70 : 100, 8, 0, 0, 7); g.fill();
    // sistem de deplasare
    g.lineCap = 'round';
    if (cfg.chassis === 'roti') {
      [cx - 70, cx + 70].forEach(x => { g.fillStyle = '#20242e'; g.beginPath(); g.arc(x, gy - 24, 24, 0, 7); g.fill(); g.strokeStyle = '#8b95aa'; g.lineWidth = 3; for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + t * 5; g.beginPath(); g.moveTo(x, gy - 24); g.lineTo(x + Math.cos(a) * 18, gy - 24 + Math.sin(a) * 18); g.stroke(); } });
    } else if (cfg.chassis === 'senile') {
      g.fillStyle = '#20242e'; g.beginPath(); g.roundRect(cx - 110, gy - 42, 220, 42, 21); g.fill();
      g.fillStyle = '#8b95aa'; for (let k = 0; k < 4; k++) { g.beginPath(); g.arc(cx - 84 + k * 56, gy - 21, 11, 0, 7); g.fill(); }
      g.strokeStyle = '#3a4256'; g.lineWidth = 3; g.setLineDash([6, 6]); g.lineDashOffset = -t * 40; g.beginPath(); g.roundRect(cx - 110, gy - 42, 220, 42, 21); g.stroke(); g.setLineDash([]);
    } else if (cfg.chassis === 'picioare') {
      [[-80, 0], [-40, Math.PI], [40, 0], [80, Math.PI]].forEach(([dx, ph]) => {
        const s = Math.sin(t * 4 + ph), kx = cx + dx + s * 10, ky = by + 60, fx = cx + dx - s * 14, fy = gy - Math.max(0, Math.cos(t * 4 + ph)) * 10;
        g.strokeStyle = '#3a4256'; g.lineWidth = 9; g.beginPath(); g.moveTo(cx + dx, by + 30); g.lineTo(kx, ky); g.lineTo(fx, fy); g.stroke();
        g.fillStyle = '#c9d3e6'; g.beginPath(); g.arc(kx, ky, 5, 0, 7); g.fill();
      });
    } else {
      [-1, 1].forEach(s => {
        g.strokeStyle = '#3a4256'; g.lineWidth = 7; g.beginPath(); g.moveTo(cx, by + 20); g.lineTo(cx + s * 100, by); g.stroke();
        g.fillStyle = 'rgba(190,215,255,0.25)'; g.beginPath(); g.ellipse(cx + s * 100, by - 8, 55 * Math.abs(Math.cos(t * 30)) + 8, 6, 0, 0, 7); g.fill();
      });
    }
    // corp
    const gr = g.createLinearGradient(0, by, 0, by + 60); gr.addColorStop(0, col); gr.addColorStop(1, '#1a2140');
    g.fillStyle = gr; g.beginPath(); g.roundRect(cx - 90, by, 180, fly ? 40 : 60, 16); g.fill();
    g.fillStyle = 'rgba(5,6,15,0.8)'; g.beginPath(); g.roundRect(cx - 60, by + 10, 120, 20, 8); g.fill();
    // nivel baterie
    const lvl = (cfg.mah - 1000) / 9000;
    g.fillStyle = '#19f0a0'; g.fillRect(cx - 56, by + 14, 112 * (0.15 + lvl * 0.85), 12);
    // senzori
    const sx = { ultrasonic: [cx + 90, by + 30], camera: [cx, by - 14], lidar: [cx - 40, by - 12], gps: [cx + 50, by - 10], linie: [cx + 60, by + (fly ? 40 : 60)] };
    cfg.sensors.forEach(s => {
      const [x, y] = sx[s];
      if (s === 'ultrasonic') { g.fillStyle = '#c9d3e6'; [-8, 8].forEach(d => { g.beginPath(); g.arc(x + 4, y + d, 6, 0, 7); g.fill(); }); g.strokeStyle = 'rgba(0,229,255,0.5)'; g.lineWidth = 2; for (let r = 1; r < 4; r++) { const rr = ((t * 60 + r * 20) % 60) + 10; g.beginPath(); g.arc(x + 4, y, rr, -0.5, 0.5); g.stroke(); } }
      if (s === 'camera') { g.fillStyle = '#20242e'; g.beginPath(); g.roundRect(x - 18, y - 6, 36, 20, 6); g.fill(); g.fillStyle = col; g.beginPath(); g.arc(x, y + 4, 6, 0, 7); g.fill(); }
      if (s === 'lidar') { g.fillStyle = '#20242e'; g.fillRect(x - 12, y, 24, 12); g.strokeStyle = 'rgba(255,77,122,0.6)'; g.lineWidth = 1.5; const a = t * 4; g.beginPath(); g.moveTo(x, y + 4); g.lineTo(x + Math.cos(a) * 80, y + 4 + Math.sin(a) * 18); g.stroke(); }
      if (s === 'gps') { g.strokeStyle = '#c9d3e6'; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y + 10); g.lineTo(x, y - 20); g.stroke(); g.fillStyle = '#ffd166'; g.beginPath(); g.arc(x, y - 22, 5, 0, 7); g.fill(); }
      if (s === 'linie') { g.fillStyle = '#ff4d7a'; g.fillRect(x - 10, y, 20, 6); }
    });
    // braț
    if (cfg.arm) {
      // brațul iese spre stânga-sus, cu cotul și gheara îndreptate în jos
      const bx = cx - 70, a = 0.9 + Math.sin(t * 1.5) * 0.25, ex = bx - Math.cos(a) * 48, ey = by - Math.sin(a) * 48;
      const hx = ex - 34, hy = ey + 10 + Math.sin(t * 1.5) * 8;
      g.strokeStyle = '#ff8a2a'; g.lineWidth = 9; g.beginPath(); g.moveTo(bx, by); g.lineTo(ex, ey); g.lineTo(hx, hy); g.stroke();
      g.strokeStyle = '#c9d3e6'; g.lineWidth = 3; g.beginPath(); g.moveTo(hx - 6, hy); g.lineTo(hx - 6, hy + 12); g.moveTo(hx + 6, hy); g.lineTo(hx + 6, hy + 12); g.stroke();
      g.fillStyle = '#c9d3e6'; [[bx, by], [ex, ey], [hx, hy]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill(); });
    }
  }
  (function loop() { draw((performance.now() - t0) / 1000); requestAnimationFrame(loop); })();

  /* ---------- Actualizarea rezultatelor ---------- */
  function update() {
    cfg = read();
    const r = compute(cfg), ch = CHASSIS[cfg.chassis];
    $('cfg-bat-v').textContent = fmt(cfg.mah) + ' mAh';
    $('cfg-col-v').textContent = cfg.color;
    $('o-mass').textContent = fmt(r.mass, 2) + ' kg';
    $('o-time').textContent = r.minutes >= 90 ? fmt(r.minutes / 60, 1) + ' ore' : fmt(r.minutes) + ' min';
    $('o-speed').textContent = fmt(r.speed, 1) + ' km/h';
    $('o-cost').textContent = fmt(Math.round(r.cost / 10) * 10) + ' lei';
    const bar = (id, v, max) => { $(id).style.width = Math.min(100, v / max * 100) + '%'; };
    bar('b-mass', r.mass, 6); bar('b-time', r.minutes, 600); bar('b-speed', r.speed, 40); bar('b-cost', r.cost, 3500);
    $('cfg-name').textContent = `NX-${ch.code}${cfg.sensors.length}${cfg.arm ? 'A' : ''}-${Math.round(cfg.mah / 100)}`;
    const tips = [];
    if (cfg.chassis === 'elice' && r.minutes < 20) tips.push('Dronele consumă mult: adaugă o baterie mai mare sau scoate din componente.');
    if (!cfg.sensors.length) tips.push('Fără senzori, robotul este „orb” și se va lovi de obstacole!');
    if (cfg.sensors.includes('linie') && cfg.chassis === 'elice') tips.push('Senzorul de linie e util doar roboților care merg pe sol.');
    if (cfg.chassis === 'picioare') tips.push('Picioarele merg pe teren accidentat, dar au nevoie de multe servomotoare.');
    if (!tips.length) tips.push('Configurație echilibrată. Robotul tău este gata de misiune! ✅');
    $('cfg-tip').textContent = '💡 ' + tips[0];
  }
  document.querySelectorAll('#configurator input').forEach(i => i.addEventListener('input', () => { update(); }));
  document.querySelectorAll('#configurator input[type=radio], #configurator input[type=checkbox]').forEach(i => i.addEventListener('change', () => { update(); window.NexusSFX && NexusSFX.pop(); }));
  update();

  /* ---------- Carusel ---------- */
  const car = $('carousel'), track = car.querySelector('.carousel-track'), dots = car.querySelector('.carousel-dots');
  const n = track.children.length; let idx = 0;
  for (let i = 0; i < n; i++) { const d = document.createElement('button'); d.setAttribute('aria-label', 'Imaginea ' + (i + 1)); d.onclick = () => go(i); dots.appendChild(d); }
  function go(i) { idx = (i + n) % n; track.style.transform = `translateX(-${idx * 100}%)`; [...dots.children].forEach((d, k) => d.classList.toggle('active', k === idx)); }
  go(0); setInterval(() => go(idx + 1), 4500);
});
