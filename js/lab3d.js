/* =========================================================
   Laborator 3D — obiecte interactive create cu Three.js
   Rotire: tragi cu mouse-ul · Zoom: rotița · Click: animație
   ========================================================= */
(function () {
  const stage = document.getElementById('lab-stage');
  if (!stage || !window.THREE) return;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, stage.clientWidth / stage.clientHeight, 0.1, 200);
  camera.position.set(0, 1.5, 11);
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setSize(stage.clientWidth, stage.clientHeight);
  renderer.shadowMap.enabled = true;
  stage.appendChild(renderer.domElement);

  const controls = new THREE.OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true; controls.autoRotate = true; controls.autoRotateSpeed = 1.2;
  controls.minDistance = 4; controls.maxDistance = 18;

  // Lumini
  scene.add(new THREE.AmbientLight(0x8090ff, 0.45));
  const key = new THREE.DirectionalLight(0xffffff, 1.1); key.position.set(5, 8, 6); key.castShadow = true; scene.add(key);
  const rim1 = new THREE.PointLight(0x00e5ff, 1.6, 40); rim1.position.set(-6, 2, -4); scene.add(rim1);
  const rim2 = new THREE.PointLight(0xff4fd8, 1.3, 40); rim2.position.set(6, -2, 4); scene.add(rim2);

  // Podea cu grilă
  const gridH = new THREE.GridHelper(30, 40, 0x00e5ff, 0x1b2550); gridH.position.y = -2.6;
  gridH.material.transparent = true; gridH.material.opacity = 0.35; scene.add(gridH);
  const floor = new THREE.Mesh(new THREE.CircleGeometry(15, 64), new THREE.ShadowMaterial({ opacity: 0.35 }));
  floor.rotation.x = -Math.PI / 2; floor.position.y = -2.59; floor.receiveShadow = true; scene.add(floor);

  // Particule ambientale
  const ap = new Float32Array(600 * 3); for (let i = 0; i < ap.length; i++) ap[i] = (Math.random() - 0.5) * 30;
  const apGeo = new THREE.BufferGeometry(); apGeo.setAttribute('position', new THREE.BufferAttribute(ap, 3));
  const dust = new THREE.Points(apGeo, new THREE.PointsMaterial({ color: 0x88aaff, size: 0.04, transparent: true, opacity: 0.6 }));
  scene.add(dust);

  let accent = new THREE.Color('#00e5ff');
  const accentMats = []; // materialele care preiau culoarea aleasă
  const allMats = [];
  const M = (opts, isAccent) => { const m = new THREE.MeshStandardMaterial(opts); allMats.push(m); if (isAccent) accentMats.push(m); return m; };

  function canvasTexture(draw, w = 512, h = 512) {
    const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return t;
  }

  /* ---------- Constructori pentru fiecare obiect ---------- */
  const builders = {
    core() {
      const g = new THREE.Group();
      const ico = new THREE.Mesh(new THREE.IcosahedronGeometry(1.6, 0), M({ color: accent, metalness: 0.7, roughness: 0.15, flatShading: true, emissive: 0x111133 }, true));
      ico.castShadow = true; g.add(ico);
      const wire = new THREE.Mesh(new THREE.IcosahedronGeometry(2.2, 1), new THREE.MeshBasicMaterial({ color: 0xb24bff, wireframe: true, transparent: true, opacity: 0.5 }));
      g.add(wire);
      const shellPos = []; for (let i = 0; i < 1200; i++) { const v = new THREE.Vector3().randomDirection().multiplyScalar(2.9 + Math.random() * 0.3); shellPos.push(v.x, v.y, v.z); }
      const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(shellPos, 3));
      const shell = new THREE.Points(sg, new THREE.PointsMaterial({ color: 0x7fe9ff, size: 0.035 })); g.add(shell);
      for (let i = 0; i < 3; i++) {
        const r = new THREE.Mesh(new THREE.TorusGeometry(3.4 + i * 0.3, 0.02, 8, 120), new THREE.MeshBasicMaterial({ color: [0x00e5ff, 0xff4fd8, 0xffd166][i] }));
        r.rotation.set(Math.random() * 3, Math.random() * 3, 0); r.userData.spin = 0.3 + i * 0.2; g.add(r);
      }
      g.userData.tick = (t) => { ico.rotation.y = t * 0.5; ico.rotation.x = t * 0.3; wire.rotation.y = -t * 0.2; shell.rotation.y = t * 0.1; g.children.forEach(c => c.userData.spin && (c.rotation.z = t * c.userData.spin)); };
      return g;
    },

    robot() {
      const g = new THREE.Group();
      const body = M({ color: 0xdfe8ff, metalness: 0.6, roughness: 0.25 });
      const dark = M({ color: 0x1a2140, metalness: 0.5, roughness: 0.4 });
      const glow = new THREE.MeshBasicMaterial({ color: accent }); accentMats.push(glow);
      const box = (w, h, d, mat, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.castShadow = true; return m; };
      // trunchi
      const torso = new THREE.Mesh(new THREE.CapsuleGeometry ? new THREE.CapsuleGeometry(0.9, 1.0, 8, 16) : new THREE.CylinderGeometry(0.9, 0.9, 1.8, 24), body);
      torso.position.y = -0.6; torso.castShadow = true; g.add(torso);
      const chest = new THREE.Mesh(new THREE.CircleGeometry(0.32, 32), glow); chest.position.set(0, -0.4, 0.91); g.add(chest);
      // cap
      const head = new THREE.Group(); head.position.y = 1.15; g.add(head);
      const skull = box(1.7, 1.25, 1.3, body, 0, 0, 0); head.add(skull);
      const visor = box(1.4, 0.55, 0.1, dark, 0, 0.05, 0.66); head.add(visor);
      const eyes = [-0.35, 0.35].map(x => { const e = new THREE.Mesh(new THREE.SphereGeometry(0.13, 24, 24), glow); e.position.set(x, 0.05, 0.72); head.add(e); return e; });
      [-1, 1].forEach(s => { const ear = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.2, 24), dark); ear.rotation.z = Math.PI / 2; ear.position.x = s * 0.95; head.add(ear); });
      const antenna = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.6), dark); antenna.position.y = 0.9; head.add(antenna);
      const tip = new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 16), new THREE.MeshBasicMaterial({ color: 0xff4fd8 })); tip.position.y = 1.22; head.add(tip);
      // brațe
      const arms = [-1, 1].map(s => {
        const a = new THREE.Group(); a.position.set(s * 1.15, -0.1, 0); g.add(a);
        const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.14, 1.2, 16), dark); upper.position.y = -0.55; upper.castShadow = true; a.add(upper);
        const hand = new THREE.Mesh(new THREE.SphereGeometry(0.22, 20, 20), body); hand.position.y = -1.2; a.add(hand);
        return a;
      });
      // picioare
      [-0.45, 0.45].forEach(x => { g.add(box(0.4, 0.7, 0.45, dark, x, -1.9, 0)); g.add(box(0.5, 0.18, 0.7, body, x, -2.3, 0.1)); });
      g.position.y = 0.2;
      g.userData.tick = (t) => {
        head.rotation.y = Math.sin(t * 0.8) * 0.5; head.rotation.z = Math.sin(t * 1.3) * 0.05;
        arms[0].rotation.z = -0.15 + Math.sin(t * 2) * 0.1;
        arms[1].rotation.z = 0.3 + Math.abs(Math.sin(t * 3)) * 1.6; // salută
        const blink = (t % 3.5) < 0.12 ? 0.1 : 1; eyes.forEach(e => e.scale.y = blink);
        tip.material.color.setHSL((t * 0.2) % 1, 1, 0.6);
        g.position.y = 0.2 + Math.sin(t * 2) * 0.05;
      };
      return g;
    },

    network() {
      const g = new THREE.Group();
      const layers = [4, 6, 6, 3], nodes = [];
      const nodeMat = M({ color: accent, emissive: accent, emissiveIntensity: 0.6, metalness: 0.3, roughness: 0.3 }, true);
      layers.forEach((n, li) => {
        const arr = [];
        for (let i = 0; i < n; i++) {
          const m = new THREE.Mesh(new THREE.SphereGeometry(0.22, 24, 24), nodeMat);
          m.position.set((li - 1.5) * 2.2, (i - (n - 1) / 2) * 0.95, Math.sin(i + li) * 0.6);
          m.castShadow = true; g.add(m); arr.push(m);
        }
        nodes.push(arr);
      });
      const edges = [];
      const lp = [];
      for (let l = 0; l < nodes.length - 1; l++) nodes[l].forEach(a => nodes[l + 1].forEach(b => { lp.push(a.position.x, a.position.y, a.position.z, b.position.x, b.position.y, b.position.z); edges.push([a.position, b.position]); }));
      const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(lp, 3));
      g.add(new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: 0x8a7dff, transparent: true, opacity: 0.35 })));
      // impulsuri (semnale) care circulă prin rețea
      const pulses = [];
      for (let i = 0; i < 40; i++) {
        const p = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffd166 }));
        p.userData = { e: edges[Math.floor(Math.random() * edges.length)], k: Math.random(), s: 0.4 + Math.random() * 0.6 };
        g.add(p); pulses.push(p);
      }
      g.userData.tick = (t, dt) => {
        pulses.forEach(p => {
          const u = p.userData; u.k += dt * u.s;
          if (u.k > 1) { u.k = 0; u.e = edges[Math.floor(Math.random() * edges.length)]; }
          p.position.lerpVectors(u.e[0], u.e[1], u.k);
        });
        nodes.flat().forEach((n, i) => n.scale.setScalar(1 + Math.sin(t * 3 + i) * 0.12));
      };
      return g;
    },

    chart() {
      const g = new THREE.Group();
      const up = M({ color: 0x19f0a0, metalness: 0.3, roughness: 0.35, emissive: 0x053a26 });
      const down = M({ color: 0xff4d7a, metalness: 0.3, roughness: 0.35, emissive: 0x3a0512 });
      const bars = [];
      let v = 1.2;
      for (let x = 0; x < 10; x++) for (let z = 0; z < 3; z++) {
        const prev = v; v = Math.max(0.3, v + (Math.random() - 0.38) * 0.7);
        const h = v + z * 0.3;
        const m = new THREE.Mesh(new THREE.BoxGeometry(0.45, 1, 0.45), v >= prev ? up : down);
        m.position.set((x - 4.5) * 0.65, 0, (z - 1) * 0.75); m.castShadow = true;
        m.userData = { h, delay: x * 0.08 + z * 0.05 }; g.add(m); bars.push(m);
      }
      // linia de tendință (predicția AI)
      const curvePts = []; for (let x = 0; x <= 10; x++) curvePts.push(new THREE.Vector3((x - 4.75) * 0.65, -2.2 + 0.6 + x * 0.33 + Math.sin(x) * 0.2, 1.3));
      const tube = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(curvePts), 100, 0.05, 8), new THREE.MeshBasicMaterial({ color: accent })); accentMats.push(tube.material);
      g.add(tube);
      const arrow = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.4, 16), tube.material); arrow.position.copy(curvePts[curvePts.length - 1]); arrow.rotation.z = -Math.PI / 3; g.add(arrow);
      // bază
      const base = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.15, 2.8), M({ color: 0x1a2140, metalness: 0.6, roughness: 0.4 }));
      base.position.y = -2.3; base.receiveShadow = true; g.add(base);
      let t0 = null;
      g.userData.restart = () => { t0 = null; };
      g.userData.tick = (t) => {
        if (t0 === null) t0 = t;
        const e = t - t0;
        bars.forEach(b => {
          const k = Math.min(1, Math.max(0, (e - b.userData.delay) / 0.9)), ease = 1 - Math.pow(1 - k, 3);
          const h = Math.max(0.01, b.userData.h * ease * (1 + Math.sin(t * 2 + b.position.x) * 0.03));
          b.scale.y = h; b.position.y = -2.22 + h / 2;
        });
      };
      return g;
    },

    coin() {
      const g = new THREE.Group();
      const face = canvasTexture((c, w, h) => {
        const gr = c.createRadialGradient(w / 2, h / 2, 20, w / 2, h / 2, w / 2);
        gr.addColorStop(0, '#ffe7a3'); gr.addColorStop(0.7, '#e2a72e'); gr.addColorStop(1, '#8a5c0c');
        c.fillStyle = gr; c.fillRect(0, 0, w, h);
        c.strokeStyle = '#7a4f08'; c.lineWidth = 14; c.beginPath(); c.arc(w / 2, h / 2, w / 2 - 40, 0, 7); c.stroke();
        c.lineWidth = 4; c.beginPath(); c.arc(w / 2, h / 2, w / 2 - 62, 0, 7); c.stroke();
        c.fillStyle = '#6b4205'; c.font = 'bold 190px Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('AI', w / 2, h / 2 + 6);
        c.font = 'bold 34px Arial'; c.fillText('NEXUS · COIN', w / 2, h / 2 + 135);
        for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2; c.fillRect(w / 2 + Math.cos(a) * 215 - 3, h / 2 + Math.sin(a) * 215 - 3, 6, 6); }
      });
      face.center.set(0.5, 0.5); face.rotation = Math.PI / 2;
      const edge = M({ color: 0xffc24a, metalness: 0.55, roughness: 0.35, emissive: 0x4a3000 });
      const faceMat = new THREE.MeshStandardMaterial({ map: face, metalness: 0.45, roughness: 0.35, emissive: 0x2a1a00 }); allMats.push(faceMat);
      const coin = new THREE.Mesh(new THREE.CylinderGeometry(2, 2, 0.28, 96), [edge, faceMat, faceMat]);
      coin.rotation.x = Math.PI / 2; coin.castShadow = true;
      const holder = new THREE.Group(); holder.add(coin); holder.rotation.x = -0.25; g.add(holder);
      const coinLight = new THREE.PointLight(0xffe0a0, 1.4, 12); coinLight.position.set(0, 2, 5); g.add(coinLight);
      // monede mici în orbită
      const small = [];
      for (let i = 0; i < 8; i++) {
        const s = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.05, 32), [edge, faceMat, faceMat]);
        s.userData.a = i / 8 * Math.PI * 2; g.add(s); small.push(s);
      }
      g.userData.tick = (t) => {
        holder.rotation.y = Math.sin(t * 0.7) * 0.9; holder.position.y = Math.sin(t * 1.5) * 0.2;
        small.forEach((s, i) => { const a = s.userData.a + t * 0.6; s.position.set(Math.cos(a) * 3.3, Math.sin(t * 2 + i) * 0.5, Math.sin(a) * 3.3); s.rotation.x = t * 2 + i; s.rotation.z = t; });
      };
      return g;
    },

    dna() {
      const g = new THREE.Group();
      const a = M({ color: accent, emissive: accent, emissiveIntensity: 0.4, metalness: 0.4, roughness: 0.3 }, true);
      const b = M({ color: 0xff4fd8, emissive: 0xff4fd8, emissiveIntensity: 0.4, metalness: 0.4, roughness: 0.3 });
      const rung = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.35 });
      const sphereG = new THREE.SphereGeometry(0.16, 16, 16);
      const N = 40;
      for (let i = 0; i < N; i++) {
        const y = (i - N / 2) * 0.13, ang = i * 0.38;
        const p1 = new THREE.Vector3(Math.cos(ang) * 1.3, y * 1.05, Math.sin(ang) * 1.3), p2 = p1.clone().multiply(new THREE.Vector3(-1, 1, -1));
        const s1 = new THREE.Mesh(sphereG, a); s1.position.copy(p1); g.add(s1);
        const s2 = new THREE.Mesh(sphereG, b); s2.position.copy(p2); g.add(s2);
        if (i % 2 === 0) {
          const len = p1.distanceTo(p2), c = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, len, 6), rung);
          c.position.copy(p1).add(p2).multiplyScalar(0.5); c.lookAt(p2); c.rotateX(Math.PI / 2); g.add(c);
        }
      }
      // cifre binare care plutesc
      const binTex = canvasTexture((c, w, h) => { c.fillStyle = '#7fe9ff'; c.font = 'bold 90px monospace'; c.textAlign = 'center'; c.fillText('1', w / 4, h / 2 + 30); c.fillText('0', w * 3 / 4, h / 2 + 30); }, 256, 128);
      for (let i = 0; i < 24; i++) {
        const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: binTex, transparent: true, opacity: 0.6 }));
        sp.position.set((Math.random() - 0.5) * 8, (Math.random() - 0.5) * 6, (Math.random() - 0.5) * 6); sp.scale.set(0.6, 0.3, 1);
        sp.userData.v = 0.3 + Math.random() * 0.5; g.add(sp);
      }
      g.userData.tick = (t, dt) => {
        g.rotation.y = t * 0.6;
        g.children.forEach(c => { if (c.isSprite) { c.position.y += c.userData.v * dt; if (c.position.y > 3.5) c.position.y = -3.5; } });
      };
      return g;
    }
  };

  const INFO = {
    core: ['Nucleul AI', 'Un icosaedru metalic înconjurat de un nor de particule și inele orbitale — simbolul unui model de inteligență artificială care procesează date.'],
    robot: ['Robot asistent', 'Construit doar din primitive 3D (cuburi, sfere, cilindri). Clipește, se uită în jur și te salută!'],
    network: ['Rețea neuronală 3D', 'Patru straturi de neuroni conectați. Punctele aurii sunt semnalele care se propagă de la intrare spre ieșire.'],
    chart: ['Grafic bursier 3D', 'Bare 3D animate: verde = creștere, roșu = scădere. Linia colorată reprezintă tendința prezisă de un algoritm AI.'],
    coin: ['Moneda digitală', 'O monedă cu textură generată din cod (Canvas). Materialul metalic reflectă luminile colorate ale scenei.'],
    dna: ['ADN-ul datelor', 'Un dublu helix format din 80 de sfere — metaforă pentru felul în care datele „codifică” inteligența sistemelor AI.']
  };

  let current = null, currentKey = null, pulse = 0;
  function show(keyName) {
    if (current) { scene.remove(current); }
    accentMats.length = 0; allMats.length = 0;
    current = builders[keyName](); currentKey = keyName;
    current.scale.setScalar(0.01); scene.add(current);
    applyWire(); current.userData.born = performance.now();
    document.querySelectorAll('.obj-btn').forEach(b => b.classList.toggle('active', b.dataset.obj === keyName));
    const [title, desc] = INFO[keyName];
    document.getElementById('lab-title').textContent = title;
    document.getElementById('lab-desc').textContent = desc;
    window.NexusSFX && NexusSFX.whoosh();
  }

  // Controale UI
  document.querySelectorAll('.obj-btn').forEach(b => b.addEventListener('click', () => show(b.dataset.obj)));
  const $ = id => document.getElementById(id);
  $('ctl-rotate').addEventListener('change', e => controls.autoRotate = e.target.checked);
  $('ctl-wire').addEventListener('change', applyWire);
  function applyWire() { const w = $('ctl-wire').checked; allMats.forEach(m => m.wireframe = w); accentMats.forEach(m => m.wireframe !== undefined && m.isMeshStandardMaterial && (m.wireframe = w)); }
  $('ctl-color').addEventListener('input', e => { accent = new THREE.Color(e.target.value); accentMats.forEach(m => { m.color.copy(accent); if (m.emissive && m.emissiveIntensity > 0.3) m.emissive.copy(accent); }); });
  $('ctl-speed').addEventListener('input', e => { speed = +e.target.value; $('ctl-speed-v').textContent = speed.toFixed(1) + '×'; });
  $('ctl-reset').addEventListener('click', () => { camera.position.set(0, 1.5, 11); controls.target.set(0, 0, 0); current.userData.restart && current.userData.restart(); });
  $('ctl-shot').addEventListener('click', () => {
    const a = document.createElement('a'); a.download = `nexus-3d-${currentKey}.png`; a.href = renderer.domElement.toDataURL('image/png'); a.click();
    window.toast && toast('📸 Captura a fost salvată!', 'success');
  });
  let speed = 1;

  // Click pe obiect = animație de „puls” (raycasting)
  const ray = new THREE.Raycaster(), m2 = new THREE.Vector2();
  let downAt = 0;
  renderer.domElement.addEventListener('pointerdown', () => downAt = performance.now());
  renderer.domElement.addEventListener('pointerup', e => {
    if (performance.now() - downAt > 250) return; // a fost rotire, nu click
    const r = renderer.domElement.getBoundingClientRect();
    m2.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1);
    ray.setFromCamera(m2, camera);
    if (current && ray.intersectObject(current, true).length) {
      pulse = 1; window.NexusSFX && NexusSFX.tone(330, 0.4, 'sine', 0.09, 990);
      current.userData.restart && current.userData.restart();
    }
  });

  // FPS
  const fpsEl = $('lab-fps'); let frames = 0, last = performance.now();

  function resize() { const w = stage.clientWidth, h = stage.clientHeight; camera.aspect = w / h; camera.updateProjectionMatrix(); renderer.setSize(w, h); }
  window.addEventListener('resize', resize);

  const clock = new THREE.Clock(); let time = 0;
  show('core');
  (function animate() {
    requestAnimationFrame(animate);
    const dt = Math.min(0.05, clock.getDelta()) * speed; time += dt;
    if (current) {
      const age = (performance.now() - current.userData.born) / 600, k = Math.min(1, age);
      const appear = k < 1 ? 1 - Math.pow(1 - k, 3) * Math.cos(k * 8) : 1; // apariție elastică
      current.scale.setScalar(Math.max(0.01, appear * (1 + pulse * 0.25)));
      current.userData.tick && current.userData.tick(time, dt);
    }
    pulse *= 0.9;
    dust.rotation.y += dt * 0.03;
    controls.autoRotateSpeed = 1.2 * speed;
    controls.update();
    renderer.render(scene, camera);
    frames++; const now = performance.now();
    if (now - last > 1000) { fpsEl.textContent = frames + ' FPS'; frames = 0; last = now; }
  })();
})();
