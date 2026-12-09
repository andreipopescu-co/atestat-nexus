/* =========================================================
   Pagina Quiz — întrebări amestecate, cronometru, scor,
   cel mai bun rezultat salvat în localStorage, confetti
   ========================================================= */
document.addEventListener('DOMContentLoaded', () => {
  const QUESTIONS = [
    { q: 'În ce an a fost folosit pentru prima dată termenul „Artificial Intelligence”?', a: ['1956', '1945', '1984', '2001'], c: 0, e: 'La conferința de la Dartmouth (1956), John McCarthy a propus termenul.' },
    { q: 'Cine a propus un test pentru a verifica dacă o mașină „gândește”?', a: ['Alan Turing', 'Bill Gates', 'Albert Einstein', 'Ada Lovelace'], c: 0, e: 'Testul Turing (1950) verifică dacă o mașină poate conversa ca un om.' },
    { q: 'Ce reprezintă „ponderile” într-o rețea neuronală?', a: ['Importanța fiecărei conexiuni', 'Greutatea calculatorului', 'Numărul de straturi', 'Viteza procesorului'], c: 0, e: 'Ponderile spun cât de mult contează un semnal; ele se ajustează în timpul antrenării.' },
    { q: 'Ce tip de învățare folosește exemple etichetate (ex: „spam” / „nu e spam”)?', a: ['Supervizată', 'Nesupervizată', 'Prin recompensă', 'Aleatorie'], c: 0, e: 'În învățarea supervizată, fiecare exemplu are răspunsul corect atașat.' },
    { q: 'Ce înseamnă NLP?', a: ['Procesarea limbajului natural', 'Nouă linie de programare', 'Rețea logică paralelă', 'Număr limitat de pixeli'], c: 0, e: 'Natural Language Processing — înțelegerea și generarea limbajului uman.' },
    { q: 'Ce calculator l-a învins pe Garry Kasparov la șah în 1997?', a: ['Deep Blue', 'AlphaGo', 'Watson', 'ELIZA'], c: 0, e: 'Deep Blue, creat de IBM.' },
    { q: 'Cum se numesc programele care cumpără și vând automat acțiuni la bursă?', a: ['Tranzacționare algoritmică', 'Contabilitate manuală', 'Bănci centrale', 'Casierii automate'], c: 0, e: 'Algorithmic trading — o mare parte din tranzacțiile bursiere sunt automate.' },
    { q: 'Ce este un „robo-advisor”?', a: ['Un consilier digital de investiții', 'Un robot care numără bani', 'Un antivirus bancar', 'Un tip de card de credit'], c: 0, e: 'Robo-advisorii creează automat portofolii potrivite profilului tău de risc.' },
    { q: 'Ce înseamnă „dobândă compusă”?', a: ['Dobândă calculată și la dobânzile anterioare', 'Dobândă plătită o singură dată', 'O taxă bancară', 'Dobândă negativă'], c: 0, e: 'Câștigurile se reinvestesc, iar suma crește exponențial în timp.' },
    { q: 'Ce componentă hardware accelerează cel mai mult antrenarea rețelelor neuronale?', a: ['Placa video (GPU)', 'Tastatura', 'Hard disk-ul', 'Placa de sunet'], c: 0, e: 'GPU-urile fac mii de calcule în paralel, ideal pentru matrice.' },
    { q: 'Ce problemă apare când datele de antrenare sunt dezechilibrate?', a: ['Bias (părtinire)', 'Supraîncălzire', 'Lipsa internetului', 'Virusare'], c: 0, e: 'Modelul preia prejudecățile din date și poate lua decizii nedrepte.' },
    { q: 'Ce face un sistem AI de detectare a fraudelor bancare?', a: ['Semnalează tranzacțiile neobișnuite', 'Tipărește bani', 'Stabilește cursul valutar', 'Închide băncile noaptea'], c: 0, e: 'Compară fiecare plată cu comportamentul obișnuit al clientului.' },
    { q: 'Ce bibliotecă JavaScript folosește acest site pentru obiectele 3D?', a: ['Three.js', 'jQuery', 'Bootstrap', 'React'], c: 0, e: 'Three.js simplifică lucrul cu WebGL.' }
  ];
  const TOTAL = 10, TIME = 20;
  const $ = id => document.getElementById(id);
  const sfx = window.NexusSFX;
  let qs, i, score, correct, timer, left, answered;

  const best = JSON.parse(localStorage.getItem('nexus-quiz-best') || 'null');
  if (best) $('best').textContent = `🏆 Record: ${best.points} puncte (${best.name || 'anonim'})`;

  const shuffle = a => { for (let k = a.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [a[k], a[j]] = [a[j], a[k]]; } return a; };

  function start() {
    qs = shuffle([...QUESTIONS]).slice(0, TOTAL);
    i = 0; score = 0; correct = 0;
    $('quiz-start').style.display = 'none'; $('quiz-result').style.display = 'none'; $('quiz-game').style.display = 'block';
    show();
  }
  function show() {
    answered = false;
    const item = qs[i];
    $('q-num').textContent = `Întrebarea ${i + 1}/${TOTAL}`;
    $('q-bar').style.width = (i / TOTAL * 100) + '%';
    $('q-text').textContent = item.q;
    $('q-explain').classList.remove('show'); $('q-next').style.display = 'none';
    const box = $('q-answers'); box.innerHTML = '';
    // amestecăm răspunsurile, păstrând indexul celui corect
    shuffle(item.a.map((t, k) => ({ t, ok: k === item.c }))).forEach((ans, k) => {
      const b = document.createElement('button'); b.className = 'answer';
      b.innerHTML = `<b style="color:var(--cyan);margin-right:10px">${'ABCD'[k]}</b>${ans.t}`;
      b.dataset.ok = ans.ok; b.onclick = () => choose(b);
      box.appendChild(b);
    });
    left = TIME; $('q-time').textContent = left; $('q-timebar').style.transition = 'none'; $('q-timebar').style.width = '100%';
    requestAnimationFrame(() => { $('q-timebar').style.transition = `width ${TIME}s linear`; $('q-timebar').style.width = '0%'; });
    clearInterval(timer);
    timer = setInterval(() => {
      left--; $('q-time').textContent = left;
      if (left <= 5 && left > 0) sfx && sfx.tone(880, 0.06, 'square', 0.03);
      if (left <= 0) choose(null);
    }, 1000);
  }
  function choose(btn) {
    if (answered) return; answered = true; clearInterval(timer);
    const buttons = [...document.querySelectorAll('.answer')];
    buttons.forEach(b => { b.disabled = true; if (b.dataset.ok === 'true') b.classList.add('correct'); });
    const ok = btn && btn.dataset.ok === 'true';
    if (ok) { correct++; const pts = 100 + left * 5; score += pts; sfx && sfx.success(); toast(`+${pts} puncte! ⚡`, 'success', 1500); }
    else { if (btn) btn.classList.add('wrong'); sfx && sfx.error(); if (!btn) toast('⏰ Timpul a expirat!', 'error', 1500); }
    $('q-score').textContent = score;
    $('q-explain').innerHTML = (ok ? '✅ <b>Corect!</b> ' : '❌ <b>Greșit.</b> ') + qs[i].e;
    $('q-explain').classList.add('show');
    $('q-next').style.display = 'inline-flex';
    $('q-next').textContent = i === TOTAL - 1 ? 'Vezi rezultatul 🏁' : 'Următoarea →';
  }
  $('q-next').onclick = () => { i++; if (i < TOTAL) show(); else finish(); };

  function finish() {
    $('q-bar').style.width = '100%';
    $('quiz-game').style.display = 'none'; $('quiz-result').style.display = 'block';
    $('r-correct').textContent = `${correct}/${TOTAL}`;
    setTimeout(() => $('ring').style.strokeDashoffset = 553 * (1 - correct / TOTAL), 100);
    const pct = correct / TOTAL;
    const [title, txt] = pct >= 0.9 ? ['Expert AI! 🧠', 'Impresionant! Ai cunoștințe de nivel profesionist.']
      : pct >= 0.7 ? ['Foarte bine! 🚀', 'Știi multe despre AI și finanțe. Mai ai puțin până la perfecțiune.']
        : pct >= 0.5 ? ['Bun început! 💡', 'Recitește pagina Informații și încearcă din nou.']
          : ['Mai încearcă! 📚', 'Explorează paginile site-ului și revino pentru un scor mai mare.'];
    $('r-title').textContent = title; $('r-text').textContent = txt;
    const name = $('player-name').value.trim();
    let rec = JSON.parse(localStorage.getItem('nexus-quiz-best') || 'null');
    let msg = `Total: ${score} puncte`;
    if (!rec || score > rec.points) { rec = { points: score, name }; localStorage.setItem('nexus-quiz-best', JSON.stringify(rec)); msg += ' — 🏆 RECORD NOU!'; }
    $('r-points').textContent = msg;
    $('best').textContent = `🏆 Record: ${rec.points} puncte (${rec.name || 'anonim'})`;
    if (pct >= 0.7) { confetti(); sfx && sfx.success(); setTimeout(() => sfx && sfx.success(), 400); }
  }
  $('quiz-go').onclick = start;
  $('quiz-again').onclick = () => { $('quiz-result').style.display = 'none'; $('quiz-start').style.display = 'block'; };

  /* ---------- Confetti ---------- */
  function confetti() {
    const cv = $('confetti'), g = cv.getContext('2d');
    cv.width = innerWidth; cv.height = innerHeight;
    const cols = ['#00e5ff', '#b24bff', '#ff4fd8', '#ffd166', '#19f0a0'];
    const P = Array.from({ length: 220 }, () => ({ x: innerWidth / 2, y: innerHeight / 2, vx: (Math.random() - 0.5) * 22, vy: Math.random() * -20 - 4, r: Math.random() * 7 + 4, c: cols[Math.floor(Math.random() * 5)], a: Math.random() * 6, va: (Math.random() - 0.5) * 0.3 }));
    let f = 0;
    (function loop() {
      g.clearRect(0, 0, cv.width, cv.height);
      P.forEach(p => { p.vy += 0.45; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.a += p.va; g.save(); g.translate(p.x, p.y); g.rotate(p.a); g.fillStyle = p.c; g.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2); g.restore(); });
      if (++f < 220) requestAnimationFrame(loop); else g.clearRect(0, 0, cv.width, cv.height);
    })();
  }
});
