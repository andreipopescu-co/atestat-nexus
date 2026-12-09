# NEXUS·AI — Documentația proiectului

**Proiect pentru examenul de atestat profesional la informatică**
**Tema:** Inteligența artificială și finanțele viitorului
**Tip lucrare:** site web (produs informatic) cu mai multe pagini

> Completează: Nume elev · Clasa · Liceul · Profesor coordonator · Anul școlar

---

## 1. Argument (motivația alegerii temei)

Inteligența artificială (AI) este una dintre cele mai importante tehnologii ale momentului. Ea schimbă felul în care învățăm, comunicăm și, mai ales, felul în care circulă banii: băncile folosesc AI pentru detectarea fraudelor, bursele pentru tranzacționare automată, iar aplicațiile de plăți pentru bugetare inteligentă.

Am ales această temă pentru că îmbină două domenii de viitor — informatica și economia — și permite folosirea unor tehnologii web moderne: grafică 3D în timp real, animații, sunet generat din cod și elemente interactive.

## 2. Cum se deschide site-ul

1. Se deschide folderul `atestat-ai`.
2. Dublu-click pe **`index.html`** (se deschide în Chrome, Edge sau Firefox).
3. Nu este nevoie de server sau de instalări. Toate fișierele (inclusiv biblioteca Three.js) sunt locale, deci site-ul merge și **fără internet**. Doar fonturile Google și harta din pagina Contact au nevoie de conexiune; fără ea se folosesc fonturile sistemului.

> Muzica pornește din playerul din dreapta-jos. Browserele nu permit pornirea automată a sunetului înainte de primul click — de aceea muzica pornește doar la cerere.

## 3. Structura fișierelor

```
atestat-ai/
├── index.html            → Acasă (scenă 3D, statistici, prezentare)
├── informatii.html       → Informații despre AI (tab-uri, cronologie, demo rețea neuronală)
├── finante.html          → AI & Finanțe (grafic live, calculator, carusel)
├── galerie.html          → Galerie de imagini (filtre + lightbox)
├── laborator-3d.html     → 6 obiecte 3D interactive
├── quiz.html             → Quiz cu cronometru și scor
├── contact.html          → Formular cu validare, FAQ, hartă
├── css/
│   └── style.css         → tot designul site-ului (variabile CSS, grid, flexbox, animații)
├── js/
│   ├── main.js           → cod comun: meniu, loader, cursor, particule, muzică, sunete, chat-bot
│   ├── hero3d.js         → scena 3D din pagina Acasă
│   ├── lab3d.js          → obiectele 3D din Laborator
│   ├── informatii.js     → tab-uri + rețeaua neuronală desenată pe Canvas
│   ├── finante.js        → grafic simulat, regresie liniară, calculator dobândă compusă
│   ├── galerie.js        → filtrare și lightbox
│   ├── quiz.js           → logica jocului quiz
│   ├── contact.js        → validarea formularului, acordeon FAQ
│   └── lib/              → Three.js r147 + OrbitControls (licență MIT)
├── assets/
│   ├── img/              → 12 imagini JPG generate prin cod + favicon.svg
│   └── audio/            → 2 piese muzicale originale (MP3)
└── tools/                → uneltele cu care au fost create imaginile și muzica
```

## 4. Tehnologii folosite

| Tehnologie | Unde se folosește |
|---|---|
| **HTML5** | structura paginilor, elemente semantice (`header`, `nav`, `main`, `section`, `footer`, `figure`), `canvas`, formulare |
| **CSS3** | variabile CSS, Flexbox, Grid, gradienturi, `backdrop-filter`, transformări 3D (cub, carduri care se întorc), `@keyframes`, media queries (design responsive) |
| **JavaScript (ES6)** | interactivitate, manipularea DOM, evenimente, `IntersectionObserver`, `localStorage`, `requestAnimationFrame` |
| **Three.js (WebGL)** | obiectele 3D: geometrii, materiale, lumini, umbre, particule, raycasting (click pe obiect) |
| **Canvas 2D** | fundalul cu particule, rețeaua neuronală, graficul bursier, confetti, imaginile din galerie |
| **Web Audio API** | efectele sonore (generate în timp real) și compunerea celor două piese muzicale |

## 5. Descrierea paginilor

### Acasă (`index.html`)
- Ecran de încărcare animat.
- Scenă 3D: o sferă din 900 de particule conectate, nucleu icosaedric, inele orbitale cu sateliți, cuburi și monede care plutesc. Camera urmărește mouse-ul (efect de paralaxă); la click apare un puls de energie.
- Text „mașină de scris”, statistici cu numărătoare animată, bandă derulantă, carduri care se înclină 3D după mouse.

### Informații (`informatii.html`)
- Definiția AI, tab-uri pentru ramurile AI (Machine Learning, Deep Learning, NLP, Viziune computerizată, Robotică).
- Carduri care se întorc (flip 3D CSS) cu concepte cheie.
- **Demo rețea neuronală 3 → 4 → 1**: utilizatorul modifică intrările (venit, istoric de plăți, datorii), iar rețeaua calculează probabilitatea aprobării unui credit. Formula unui neuron: `y = σ(w₁x₁ + w₂x₂ + w₃x₃ + b)`, cu funcția sigmoidă `σ(x) = 1 / (1 + e⁻ˣ)`.
- Cronologie animată (1950 – azi), cub 3D realizat doar din CSS.

### AI & Finanțe (`finante.html`)
- Bandă de cotații actualizată periodic.
- **Grafic „live”**: prețul este simulat printr-un mers aleatoriu; peste el se desenează media mobilă pe 10 perioade și o predicție obținută prin **regresie liniară (metoda celor mai mici pătrate)** pe ultimele 25 de valori, cu bandă de încredere. Semnalul AI (CUMPĂRĂ / VINDE / AȘTEAPTĂ) depinde de panta dreptei.
- **Calculator de dobândă compusă** cu grafic de bare pe ani: `sold = sold · (1 + r/12) + depunere_lunară`, aplicat lună de lună.
- Carusel automat de imagini.

### Galerie (`galerie.html`)
- 12 imagini în layout de tip „masonry” (coloane CSS), efect de zoom și legendă la hover.
- Filtrare pe categorii, lightbox cu navigare din săgeți, tasta Esc și glisare pe telefon.

### Laborator 3D (`laborator-3d.html`)
- Șase modele 3D construite din cod: Nucleu AI, Robot asistent (clipește și salută), Rețea neuronală cu semnale care circulă, Grafic bursier 3D, Monedă cu textură desenată pe Canvas, ADN-ul datelor.
- Controale: rotire automată, mod wireframe, alegerea culorii, viteza animației, resetarea camerei, **captură de ecran** (descarcă imaginea PNG), afișare FPS.

### Quiz (`quiz.html`)
- 10 întrebări alese aleatoriu din 13, răspunsuri amestecate, cronometru de 20 s, puncte bonus pentru viteză, explicații după fiecare răspuns.
- Recordul se salvează în `localStorage`; la scor mare apar confetti.

### Contact (`contact.html`)
- Formular cu validare în timp real folosind expresii regulate (nume, e-mail, telefon românesc, subiect, mesaj de minimum 10 caractere, contor de caractere, acord GDPR).
- Mesajele se salvează local (site static, fără server).
- Hartă OpenStreetMap, acordeon cu întrebări frecvente.

### Elemente comune tuturor paginilor (`main.js`)
- Meniu adaptiv (hamburger pe telefon), bară de progres la derulare, buton „înapoi sus”.
- Animații la apariția elementelor (`IntersectionObserver`), tranziție între pagini.
- Cursor personalizat, fundal cu particule care fug de mouse.
- **Player de muzică**: 2 piese, volum, piesa următoare; poziția și starea se păstrează când treci de la o pagină la alta.
- **Efecte sonore** sintetizate (hover, click, succes, eroare), care se pot opri din butonul 🔊.
- **Chat-bot demonstrativ** („NEXUS Bot”) bazat pe reguli și expresii regulate.
- Notificări de tip „toast”.

## 6. Resurse multimedia originale

- **Imaginile** au fost generate prin artă procedurală cu HTML5 Canvas (`tools/genereaza-imagini.html`): rețea neuronală, creier digital, robot, matrice de date, grafic bursier, placă de circuit, galaxie de date, ochi AI, glob financiar, monede, unde de date, chatbot.
- **Muzica** a fost compusă din cod cu Web Audio API (`tools/compune-muzica.html`), folosind oscilatoare, filtre, reverb și tobe sintetizate:
  - *Neural Dreams* — La minor, 96 BPM (tema AI)
  - *Algorithmic Market* — Re minor, 118 BPM (tema finanțe)

Astfel, toate resursele sunt originale și nu există probleme de drepturi de autor.

## 7. Compatibilitate și accesibilitate

- Design responsive: telefon, tabletă, laptop, monitor mare.
- Testat în Chromium; funcționează în Chrome, Edge, Firefox.
- Texte alternative (`alt`) pentru imagini, `aria-label` pentru butoane cu iconițe.
- Respectă setarea „reducere animații” a sistemului de operare (`prefers-reduced-motion`).

## 8. Posibile dezvoltări ulterioare

- Server (PHP / Node.js) pentru trimiterea reală a mesajelor din formular.
- Conectarea la un API real de cotații bursiere.
- Un model AI real antrenat în browser (de exemplu cu TensorFlow.js).
- Mod luminos / întunecat și traducere în limba engleză.

## 9. Bibliografie

- Documentația MDN Web Docs — HTML, CSS, JavaScript, Canvas, Web Audio API: https://developer.mozilla.org
- Documentația Three.js: https://threejs.org/docs
- Stuart Russell, Peter Norvig — *Artificial Intelligence: A Modern Approach*
- Manualul de informatică (TIC) pentru liceu
