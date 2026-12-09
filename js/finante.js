/* =========================================================
   Pagina AI & Finanțe — grafic simulat cu predicție,
   bandă de cotații, calculator de dobândă compusă, carusel
   ========================================================= */
document.addEventListener('DOMContentLoaded', () => {
  const fmt = (v, d = 2) => v.toLocaleString('ro-RO', { minimumFractionDigits: d, maximumFractionDigits: d });

  /* ---------- Bandă de cotații ---------- */
  const tick = [['NEXUS', 128.4], ['AIQ', 342.1], ['ROBO', 57.9], ['FINT', 88.2], ['DATA', 211.5], ['NEURO', 19.7], ['EUR/RON', 4.97], ['GOLD', 2410]];
  const strip = document.getElementById('ticker');
  const renderTicker = () => {
    const html = tick.map(([s, v]) => {
      const ch = (Math.random() - 0.45) * 3;
      return `<span>${s} <b>${fmt(v * (1 + ch / 100))}</b> <span class="change ${ch >= 0 ? 'up' : 'down'}">${ch >= 0 ? '▲' : '▼'} ${fmt(Math.abs(ch))}%</span></span>`;
    }).join('');
    strip.innerHTML = html + html;
  };
  renderTicker(); setInterval(renderTicker, 6000);

  /* ---------- Grafic simulat ---------- */
  const assets = [
    { name: 'NEXUS / RON', price: 128.4, vol: 0.006, drift: 0.0004 },
    { name: 'CRYPTO‑X / USD', price: 31250, vol: 0.014, drift: 0.0002 },
    { name: 'EUR / RON', price: 4.97, vol: 0.0012, drift: 0 }
  ];
  let A = 0, data = [], running = true;
  const cv = document.getElementById('market-chart'), g = cv.getContext('2d');
  const MAX = 120;
  function seed() {
    data = []; let p = assets[A].price;
    for (let i = 0; i < MAX; i++) { p = step(p); data.push(p); }
    document.getElementById('asset-name').textContent = assets[A].name;
  }
  function step(p) {
    const a = assets[A];
    // mers aleatoriu cu revenire ușoară spre preț și „șocuri” rare
    const shock = Math.random() < 0.02 ? (Math.random() - 0.5) * a.vol * 8 : 0;
    return p * (1 + a.drift + (Math.random() - 0.5) * 2 * a.vol + shock + (a.price - p) / a.price * 0.01);
  }
  // Regresie liniară (metoda celor mai mici pătrate) pe ultimele n puncte
  function regression(arr) {
    const n = arr.length; let sx = 0, sy = 0, sxy = 0, sxx = 0;
    arr.forEach((y, x) => { sx += x; sy += y; sxy += x * y; sxx += x * x; });
    const m = (n * sxy - sx * sy) / (n * sxx - sx * sx), b = (sy - m * sx) / n;
    return { m, b };
  }
  let W, H;
  function resize() { const r = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio, 2); W = r.width; H = r.height; cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0); }

  function draw() {
    const N = 25, reg = regression(data.slice(-N)), FUT = 20;
    const preds = []; for (let i = 1; i <= FUT; i++) preds.push(reg.m * (N - 1 + i) + reg.b);
    const sd = Math.sqrt(data.slice(-N).reduce((s, v, i) => s + Math.pow(v - (reg.m * i + reg.b), 2), 0) / N);
    const band = preds.map((v, i) => [v - sd * (1 + i * 0.12), v + sd * (1 + i * 0.12)]).flat();
    const all = data.concat(band), min = Math.min(...all), max = Math.max(...all), pad = (max - min) * 0.15 || 1;
    const lo = min - pad, hi = max + pad, total = MAX + FUT, L = 60, R = 16, T = 10, B = 24;
    const X = i => L + i / (total - 1) * (W - L - R), Y = v => T + (1 - (v - lo) / (hi - lo)) * (H - T - B);
    g.clearRect(0, 0, W, H);
    // grilă + etichete
    g.font = '11px "JetBrains Mono", monospace'; g.fillStyle = '#5d6690'; g.strokeStyle = 'rgba(120,160,255,0.08)'; g.lineWidth = 1;
    for (let i = 0; i <= 5; i++) {
      const v = lo + (hi - lo) * i / 5, y = Y(v);
      g.beginPath(); g.moveTo(L, y); g.lineTo(W - R, y); g.stroke();
      g.fillText(fmt(v, v > 1000 ? 0 : 2), 4, y + 4);
    }
    // zona de predicție
    g.fillStyle = 'rgba(178,75,255,0.06)'; g.fillRect(X(MAX - 1), T, X(total - 1) - X(MAX - 1), H - T - B);
    g.fillStyle = '#b24bff'; g.fillText('VIITOR', X(MAX - 1) + 8, T + 14);
    // aria de sub grafic
    const grad = g.createLinearGradient(0, T, 0, H); grad.addColorStop(0, 'rgba(0,229,255,0.28)'); grad.addColorStop(1, 'rgba(0,229,255,0)');
    g.beginPath(); data.forEach((v, i) => g.lineTo(X(i), Y(v))); g.lineTo(X(MAX - 1), H - B); g.lineTo(X(0), H - B); g.fillStyle = grad; g.fill();
    // preț
    g.beginPath(); data.forEach((v, i) => g.lineTo(X(i), Y(v))); g.strokeStyle = '#00e5ff'; g.lineWidth = 2.2; g.shadowColor = '#00e5ff'; g.shadowBlur = 10; g.stroke(); g.shadowBlur = 0;
    // medie mobilă
    g.beginPath(); data.forEach((v, i) => { if (i < 9) return; const s = data.slice(i - 9, i + 1).reduce((a, b) => a + b, 0) / 10; g.lineTo(X(i), Y(s)); });
    g.strokeStyle = '#ffd166'; g.lineWidth = 1.6; g.stroke();
    // predicție + bandă de încredere
    g.beginPath();
    preds.forEach((v, i) => g.lineTo(X(MAX + i), Y(v + sd * (1 + i * 0.12))));
    for (let i = FUT - 1; i >= 0; i--) g.lineTo(X(MAX + i), Y(preds[i] - sd * (1 + i * 0.12)));
    g.fillStyle = 'rgba(178,75,255,0.18)'; g.fill();
    g.beginPath(); g.moveTo(X(MAX - 1), Y(data[MAX - 1])); preds.forEach((v, i) => g.lineTo(X(MAX + i), Y(v)));
    g.setLineDash([6, 6]); g.strokeStyle = '#c77dff'; g.lineWidth = 2; g.stroke(); g.setLineDash([]);
    // punct curent pulsatoriu
    const last = data[MAX - 1], px = X(MAX - 1), py = Y(last), pr = 4 + Math.sin(performance.now() / 200) * 2;
    g.fillStyle = 'rgba(0,229,255,0.3)'; g.beginPath(); g.arc(px, py, pr * 2.5, 0, 7); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(px, py, 4, 0, 7); g.fill();

    // UI
    const first = data[0], ch = (last - first) / first * 100;
    document.getElementById('price').textContent = fmt(last, last > 1000 ? 0 : (last < 10 ? 4 : 2));
    const ce = document.getElementById('change'); ce.textContent = (ch >= 0 ? '▲ +' : '▼ ') + fmt(ch) + '%'; ce.className = 'change mono ' + (ch >= 0 ? 'up' : 'down');
    const slope = reg.m / last * 100, sig = document.getElementById('signal');
    if (slope > 0.03) { sig.textContent = 'CUMPĂRĂ ▲'; sig.style.color = 'var(--green)'; }
    else if (slope < -0.03) { sig.textContent = 'VINDE ▼'; sig.style.color = 'var(--red)'; }
    else { sig.textContent = 'AȘTEAPTĂ ●'; sig.style.color = 'var(--gold)'; }
  }
  resize(); seed();
  window.addEventListener('resize', () => { resize(); draw(); });
  setInterval(() => { if (!running) return; data.push(step(data[data.length - 1])); data.shift(); }, 600);
  (function loop() { draw(); requestAnimationFrame(loop); })();
  document.querySelectorAll('[data-asset]').forEach(b => b.addEventListener('click', () => {
    A = +b.dataset.asset; document.querySelectorAll('[data-asset]').forEach(x => x.classList.toggle('active', x === b)); seed();
  }));
  document.getElementById('chart-toggle').addEventListener('click', e => { running = !running; e.currentTarget.textContent = running ? '❚❚' : '▶'; });

  /* ---------- Calculator dobândă compusă ---------- */
  const $ = id => document.getElementById(id);
  const money = v => fmt(Math.round(v), 0) + ' lei';
  const bars = $('c-bars');
  function calc() {
    const P = +$('c-init').value, Mo = +$('c-month').value, r = +$('c-rate').value / 100, Y = +$('c-years').value;
    $('c-init-v').textContent = money(P); $('c-month-v').textContent = money(Mo);
    $('c-rate-v').textContent = fmt(r * 100, 1) + '%'; $('c-years-v').textContent = Y + (Y === 1 ? ' an' : ' ani');
    const mr = r / 12; let bal = P; const yearly = [];
    for (let m = 1; m <= Y * 12; m++) { bal = bal * (1 + mr) + Mo; if (m % 12 === 0) yearly.push([bal, P + Mo * m]); }
    const paid = P + Mo * 12 * Y;
    $('c-total').textContent = money(bal); $('c-paid').textContent = money(paid); $('c-gain').textContent = money(bal - paid);
    const maxV = yearly[yearly.length - 1][0];
    bars.innerHTML = '';
    yearly.forEach(([tot, dep], i) => {
      const wrap = document.createElement('div'); wrap.style.cssText = 'flex:1;height:100%;display:flex;flex-direction:column;justify-content:flex-end;background:none;position:relative';
      wrap.title = `Anul ${i + 1}: ${money(tot)}`;
      const gold = document.createElement('div'); gold.style.cssText = `height:${(tot - dep) / maxV * 100}%;border-radius:6px 6px 0 0;background:linear-gradient(#ffd166,#ff9f43)`;
      const cyan = document.createElement('div'); cyan.style.cssText = `height:${dep / maxV * 100}%;background:linear-gradient(#00e5ff,#b24bff)`;
      wrap.append(gold, cyan); bars.appendChild(wrap);
    });
  }
  ['c-init', 'c-month', 'c-rate', 'c-years'].forEach(id => $(id).addEventListener('input', calc));
  calc();

  /* ---------- Carusel ---------- */
  const car = $('carousel'), track = car.querySelector('.carousel-track'), dots = car.querySelector('.carousel-dots');
  const n = track.children.length; let idx = 0;
  for (let i = 0; i < n; i++) { const d = document.createElement('button'); d.setAttribute('aria-label', 'Imaginea ' + (i + 1)); d.onclick = () => go(i); dots.appendChild(d); }
  function go(i) { idx = (i + n) % n; track.style.transform = `translateX(-${idx * 100}%)`; [...dots.children].forEach((d, k) => d.classList.toggle('active', k === idx)); }
  go(0); setInterval(() => go(idx + 1), 4500);
});
