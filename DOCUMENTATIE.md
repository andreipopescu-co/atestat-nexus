# NEXUS Robotics — Documentația proiectului

**Proiect pentru examenul de atestat profesional la informatică**
**Tema:** Roboții și robotica
**Tip lucrare:** site web (produs informatic) cu mai multe pagini

**Elev:** Popescu Andrei-George-Constantin, clasa a XII-a A
**Profesor coordonator:** Petrescu Adriana
**Unitatea de învățământ:** Colegiul Național de Informatică „Carmen Sylva” din Petroșani
**Anul:** 2026

> Varianta pentru tipărit (Word, alb-negru): [`Documentatie-NEXUS-Robotics.docx`](Documentatie-NEXUS-Robotics.docx)

---

## 1. Argument (motivația alegerii temei)

Roboții sunt deja peste tot: asamblează mașini în fabrici, aspiră prin casă, livrează colete, operează pacienți și explorează planeta Marte. Robotica îmbină mecanica, electronica și informatica — fără program, un robot este doar o bucată de metal.

Am ales această temă pentru că arată cât de importantă este programarea în lumea reală și pentru că se potrivește foarte bine cu tehnologiile web moderne: grafică 3D în timp real, animații, simulări interactive și efecte sonore generate din cod.

## 2. Cum se deschide site-ul

1. Se deschide folderul proiectului.
2. Dublu-click pe **`index.html`** (se deschide în Chrome, Edge sau Firefox).
3. Nu este nevoie de server sau de instalări. Toate fișierele (inclusiv biblioteca Three.js) sunt locale, deci site-ul merge și **fără internet**. Doar harta din pagina Contact are nevoie de conexiune.
4. Varianta online: https://andreipopescu-co.github.io/atestat-nexus/

## 3. Structura fișierelor

```
atestat-nexus/
├── index.html            Acasă
├── informatii.html       Informații despre roboți
├── aplicatii.html        Aplicații + configurator de robot
├── galerie.html          Galerie de imagini și videoclipuri
├── laborator-3d.html     Laborator 3D
├── contact.html          Contact
├── 404.html              Pagina „nu există” (GitHub Pages)
├── css/style.css         Stilurile întregului site
├── js/
│   ├── main.js           Cod comun: meniu, animații, contoare, sunete
│   ├── robot-parts.js    Piese 3D refolosite: robotul și roțile dințate
│   ├── hero3d.js         Scena 3D din pagina Acasă
│   ├── informatii.js     Tab-uri, carduri, simularea brațului robotic
│   ├── aplicatii.js      Configuratorul de robot și caruselul
│   ├── galerie.js        Filtre și lightbox
│   ├── video.js          Încărcarea și redarea videoclipurilor
│   ├── lab3d.js          Laboratorul 3D
│   ├── contact.js        Validarea formularului și FAQ
│   └── lib/              Three.js r147 + OrbitControls (licență MIT)
├── assets/img/           12 imagini JPG + favicon SVG
├── assets/video/         2 videoclipuri MP4 + imagini de previzualizare
└── tools/genereaza-imagini.html   Programul care a desenat imaginile
```

## 4. Tehnologii folosite

| Tehnologie | Unde este folosită |
|---|---|
| **HTML5** | structura semantică a paginilor (`header`, `nav`, `main`, `section`, `footer`), formulare |
| **CSS3** | variabile, Flexbox, Grid, transformări 3D (carduri care se întorc), animații `@keyframes`, design responsive |
| **JavaScript** | toată interactivitatea, fără biblioteci externe (în afară de Three.js) |
| **Three.js (WebGL)** | robotul 3D din pagina Acasă și cei 6 roboți din laborator |
| **Canvas 2D** | brațul robotic, previzualizarea din configurator, imaginile din galerie |
| **Web Audio API** | efectele sonore (sintetizate, fără fișiere audio) |
| **localStorage** | memorarea mesajelor trimise și a preferinței pentru sunet |

## 5. Descrierea paginilor

### Acasă (`index.html`)
- Scenă 3D: un robot pe o platformă, cu trei roți dințate care se angrenează corect (vitezele de rotație respectă raportul numărului de dinți). Capul robotului urmărește mouse-ul; la click robotul sare și face cu mâna.
- Statistici animate (contoare), carduri cu legături către celelalte pagini.

### Informații (`informatii.html`)
- Ce este un robot și din ce este format (tab-uri: senzori, controler, actuatori, energie, structură).
- Tipuri de roboți pe carduri care se întorc în 3D, o cronologie scurtă (1920 – azi).
- **Braț robotic interactiv**: un braț cu două segmente, controlat din glisoare sau prin click pe locul unde trebuie să ajungă. Folosește **cinematica directă** (din unghiuri calculăm poziția) și **cinematica inversă** (din poziție calculăm unghiurile, cu teorema cosinusului). Modul automat ridică o minge și o mută în alt loc.

### Aplicații (`aplicatii.html`)
- Patru domenii în care se folosesc roboții (industrie, medicină, spațiu, acasă).
- **Configurator de robot**: alegi sistemul de deplasare (roți, șenile, picioare, elice), senzorii, brațul, bateria și culoarea. Programul calculează greutatea, autonomia (din energia bateriei în Wh și consumul în W), viteza și costul estimat și desenează robotul animat.
- Carusel automat de imagini.

### Galerie (`galerie.html`)
- 12 imagini în 4 categorii (industrie, explorare, casnici și umanoizi, tehnică), filtrare cu animație, lightbox cu navigare din tastatură (← → Esc).
- Secțiunea „Videoclipuri”: două clipuri MP4 (H.264/AAC) redate cu elementul HTML5 `<video>`, cu imagine de previzualizare (`poster`). Fișierele sunt în `assets/video/` și au căi relative, deci merg și pe GitHub Pages, și offline, deschizând fișierele local. Sursa clipurilor: TikTok; drepturile aparțin autorilor originali, utilizare în scop educativ.
- Optimizare după dispozitiv (`js/video.js` + CSS):
  - fiecare clip are câte două variante: originală (calculator, tabletă) și „-mobil”, mai mică (2,7 MB în loc de 7 MB, respectiv 0,7 MB în loc de 1,2 MB); browserul o alege singur cu `<source media="(max-width: 760px)">`;
  - nimic nu se descarcă până nu ajungi aproape de clip (`preload="none"`, apoi `metadata` prin `IntersectionObserver`); în modul „economisire date” nu se preîncarcă nimic;
  - încadrare: fiecare clip își păstrează proporția (2,4:1 și 1:1) prin `aspect-ratio`, iar lățimea e limitată astfel încât clipul să încapă întreg pe înălțimea ecranului (ex. telefon ținut orizontal);
  - pe ecrane late clipul pătrat stă lângă text; pe telefon, clipurile stau unul sub altul;
  - rulează un singur clip odată, iar clipul se pune pe pauză când derulezi mai departe.

### Laborator 3D (`laborator-3d.html`)
- Șase roboți construiți din forme geometrice și animați: robot asistent, braț industrial care mută cutii, rover pe Marte, dronă, angrenaj de roți dințate, robot-câine care merge.
- Comenzi: rotire automată, wireframe, culoare, viteză, reset, captură de ecran (PNG); afișează FPS.

### Contact (`contact.html`)
- Formular cu validare în timp real (nume, e-mail, telefon, subiect, mesaj, acord), contor de caractere, mesaj de succes.
- Hartă OpenStreetMap și întrebări frecvente (acordeon).

### Elemente comune tuturor paginilor (`main.js`)
- Meniu adaptiv (hamburger pe telefon), buton „înapoi sus”.
- Animații discrete la apariția elementelor (`IntersectionObserver`), tranziție între pagini.
- **Efecte sonore** sintetizate (click, succes, eroare), care se pot opri din butonul „Sunet”.
- Notificări de tip „toast”.

## 6. Resurse multimedia originale

- **Imaginile** au fost desenate prin artă procedurală cu HTML5 Canvas (`tools/genereaza-imagini.html`): braț robotic, rover pe Marte, dronă, robot umanoid, fabrică automatizată, roți dințate, robot-câine, robot aspirator, schița unui robot, mână robotică, robot asistent, placa de control.
- **Modelele 3D** sunt construite direct în cod, din cutii, cilindri, sfere și roți dințate extrudate.
- **Sunetele** sunt sintetizate în browser cu Web Audio API.

Imaginile, modelele 3D și sunetele sunt create special pentru proiect. Singurele resurse preluate sunt cele două videoclipuri din galerie (sursa: TikTok), folosite doar în scop educativ.

## 7. Design, compatibilitate și accesibilitate

- Design simplu și aerisit: fundal alb, text închis și o singură culoare de accent (portocaliu), fonturile sistemului (fără fonturi descărcate).
- Design responsive: telefon, tabletă, laptop, monitor mare.
- Testat în Chromium; funcționează în Chrome, Edge, Firefox.
- Texte alternative (`alt`) pentru imagini, `aria-label` pentru butoane cu iconițe.
- Respectă setarea „reducere animații” a sistemului de operare (`prefers-reduced-motion`).

## 8. Posibile dezvoltări ulterioare

- Server (PHP / Node.js) pentru trimiterea reală a mesajelor din formular.
- Braț robotic cu trei segmente și simularea gravitației.
- Controlul unui robot real (Arduino) din pagină, prin Web Serial API.
- Mod întunecat și traducere în limba engleză.

## 9. Bibliografie

- Documentația MDN Web Docs — HTML, CSS, JavaScript, Canvas, Web Audio API: https://developer.mozilla.org
- Documentația Three.js: https://threejs.org/docs
- John J. Craig — *Introduction to Robotics: Mechanics and Control*
- Isaac Asimov — *Eu, robotul*
- Manualul de informatică (TIC) pentru liceu
