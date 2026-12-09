/* =========================================================
   Pagina Informații — tab-uri, carduri flip pe mobil
   și demo-ul cu rețea neuronală (desenat pe Canvas 2D)
   ========================================================= */
document.addEventListener('DOMContentLoaded', () => {
  /* ---------- Tab-uri ---------- */
  document.querySelectorAll('.tab-btn').forEach(btn => btn.addEventListener('click', () => {
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.toggle('active', b === btn));
    document.querySelectorAll('.tab-panel').forEach(p => p.classList.toggle('active', p.id === 'tab-' + btn.dataset.tab));
  }));

  /* ---------- Flip la atingere (telefon) ---------- */
  document.querySelectorAll('.flip').forEach(f => f.addEventListener('click', () => { f.classList.toggle('flipped'); window.NexusSFX && NexusSFX.whoosh(); }));

  /* ---------- Rețea neuronală 3 → 4 → 1 ---------- */
  const cv = document.getElementById('nn-canvas');
  if (!cv) return;
  const g = cv.getContext('2d');
  // ponderi „antrenate” (alese manual pentru un comportament logic)
  const W1 = [ // [neuron ascuns][intrare]
    [2.8, 1.2, -1.5],
    [0.8, 3.0, -0.6],
    [-0.5, 0.4, 3.2],
    [1.6, 1.8, -2.2]
  ];
  const B1 = [-1.2, -1.4, -1.0, -0.4];
  const W2 = [2.2, 2.0, -3.4, 2.6], B2 = -1.6;
  const sig = x => 1 / (1 + Math.exp(-x));
  const names = ['Venit', 'Istoric', 'Datorii'];
  const ins = [0, 1, 2].map(i => document.getElementById('in' + i));
  let x = [0, 0, 0], h = [0, 0, 0, 0], y = 0, shownY = 0;

  function compute() {
    x = ins.map(i => i.value / 100);
    ins.forEach((inp, i) => document.getElementById('v-in' + i).textContent = inp.value + '%');
    h = W1.map((w, j) => sig(w[0] * x[0] + w[1] * x[1] + w[2] * x[2] + B1[j]));
    y = sig(h.reduce((s, v, j) => s + v * W2[j], B2));
    const p = Math.round(y * 100), el = document.getElementById('nn-prob'), vd = document.getElementById('nn-verdict');
    el.textContent = p + '%';
    el.style.color = p >= 60 ? 'var(--green)' : p >= 40 ? 'var(--gold)' : 'var(--red)';
    vd.textContent = p >= 60 ? '✅ Credit aprobat' : p >= 40 ? '🤔 Necesită analiză suplimentară' : '❌ Credit respins';
  }
  ins.forEach(i => i.addEventListener('input', () => { compute(); window.NexusSFX && NexusSFX.tone(400 + i.value * 8, 0.05, 'sine', 0.03); }));
  document.getElementById('nn-random').addEventListener('click', () => {
    ins.forEach(i => i.value = Math.floor(Math.random() * 101)); compute();
  });
  compute();

  let W, H;
  function resize() { const r = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio, 2); W = r.width; H = r.height; cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0); }
  resize(); window.addEventListener('resize', resize);

  const pos = () => {
    const col = [W * 0.16, W * 0.5, W * 0.84];
    return [
      [0, 1, 2].map(i => [col[0], H * (0.25 + i * 0.25)]),
      [0, 1, 2, 3].map(i => [col[1], H * (0.16 + i * 0.226)]),
      [[col[2], H * 0.5]]
    ];
  };

  function drawEdge(a, b, w, act, t, k) {
    const strength = Math.min(1, Math.abs(w) / 3.4);
    g.strokeStyle = w > 0 ? `rgba(0,229,255,${0.15 + strength * act * 0.7})` : `rgba(255,77,122,${0.15 + strength * act * 0.7})`;
    g.lineWidth = 1 + strength * 4 * act; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke();
    // semnal care curge pe conexiune
    const p = ((t * 0.6 + k * 0.13) % 1);
    g.fillStyle = w > 0 ? 'rgba(160,245,255,' + (0.3 + act * 0.7) + ')' : 'rgba(255,150,170,' + (0.3 + act * 0.7) + ')';
    g.beginPath(); g.arc(a[0] + (b[0] - a[0]) * p, a[1] + (b[1] - a[1]) * p, 2 + act * 2.5, 0, 7); g.fill();
  }
  function drawNode([px, py], v, label, big) {
    const r = big ? 32 : 24;
    const gr = g.createRadialGradient(px, py, 0, px, py, r * 2.2);
    gr.addColorStop(0, `rgba(178,75,255,${0.25 + v * 0.5})`); gr.addColorStop(1, 'rgba(178,75,255,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(px, py, r * 2.2, 0, 7); g.fill();
    g.fillStyle = '#0b1030'; g.strokeStyle = `hsl(${190 + v * 100},100%,${55 + v * 15}%)`; g.lineWidth = 3;
    g.beginPath(); g.arc(px, py, r, 0, 7); g.fill(); g.stroke();
    // umplere proporțională cu activarea
    g.save(); g.beginPath(); g.arc(px, py, r - 4, 0, 7); g.clip();
    g.fillStyle = `rgba(0,229,255,${0.25 + v * 0.35})`; g.fillRect(px - r, py + r - (r * 2) * v, r * 2, r * 2 * v); g.restore();
    g.fillStyle = '#fff'; g.font = '600 12px Inter, sans-serif'; g.textAlign = 'center';
    g.fillText(v.toFixed(2), px, py + 4);
    if (label) { g.fillStyle = '#9aa3c7'; g.font = '13px Inter, sans-serif'; g.fillText(label, px, py + r + 20); }
  }

  (function loop(ts) {
    const t = (ts || 0) / 1000;
    shownY += (y - shownY) * 0.1;
    g.clearRect(0, 0, W, H);
    const P = pos(); let k = 0;
    P[0].forEach((a, i) => P[1].forEach((b, j) => drawEdge(a, b, W1[j][i], x[i], t, k++)));
    P[1].forEach((a, j) => drawEdge(a, P[2][0], W2[j], h[j], t, k++));
    P[0].forEach((p, i) => drawNode(p, x[i], names[i]));
    P[1].forEach((p, j) => drawNode(p, h[j], ''));
    drawNode(P[2][0], shownY, 'Aprobare', true);
    g.fillStyle = '#5d6690'; g.font = '12px "JetBrains Mono", monospace'; g.textAlign = 'center';
    g.fillText('INTRĂRI', P[0][0][0], 22); g.fillText('STRAT ASCUNS', P[1][0][0], 22); g.fillText('IEȘIRE', P[2][0][0], 22);
    requestAnimationFrame(loop);
  })();
});
