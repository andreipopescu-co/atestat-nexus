/* =========================================================
   Laborator 3D — roboți interactivi creați cu Three.js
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

  M.registerAccent = m => accentMats.push(m);
  const orange = () => M({ color: 0xff8a2a, metalness: 0.45, roughness: 0.35 });
  const darkM = () => M({ color: 0x1a2140, metalness: 0.5, roughness: 0.4 });
  const steelM = () => M({ color: 0xc9d3e6, metalness: 0.8, roughness: 0.25 });
  const mesh = (geo, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; return m; };

  /* ---------- Constructori pentru fiecare robot ---------- */
  const builders = {
    robot() {
      const g = RobotParts.robot(M, accent);
      g.position.y = 0.2;
      g.userData.onClick = () => { g.userData.wave = 1; };
      return g;
    },

    arm() {
      const g = new THREE.Group();
      const dark = darkM(), steel = steelM(), orng = orange();
      const glow = new THREE.MeshBasicMaterial({ color: accent }); accentMats.push(glow);
      g.add(mesh(new THREE.CylinderGeometry(1.0, 1.2, 0.4, 40), dark, 0, -2.4, 0));
      const turret = new THREE.Group(); turret.position.y = -2.2; g.add(turret);
      turret.add(mesh(new THREE.CylinderGeometry(0.7, 0.8, 0.7, 32), orng, 0, 0.35, 0));
      { const tr = mesh(new THREE.TorusGeometry(0.72, 0.04, 8, 40), glow, 0, 0.1, 0); tr.rotation.x = Math.PI / 2; turret.add(tr); }
      const shoulder = new THREE.Group(); shoulder.position.y = 0.85; turret.add(shoulder);
      shoulder.add(mesh(new THREE.SphereGeometry(0.42, 24, 24), steel));
      shoulder.add(mesh(new THREE.BoxGeometry(0.5, 2.4, 0.5), orng, 0, 1.2, 0));
      const elbow = new THREE.Group(); elbow.position.y = 2.4; shoulder.add(elbow);
      elbow.add(mesh(new THREE.SphereGeometry(0.34, 24, 24), steel));
      elbow.add(mesh(new THREE.BoxGeometry(0.38, 1.9, 0.38), orng, 0, 0.95, 0));
      const wrist = new THREE.Group(); wrist.position.y = 1.9; elbow.add(wrist);
      wrist.add(mesh(new THREE.SphereGeometry(0.24, 20, 20), steel));
      wrist.add(mesh(new THREE.BoxGeometry(0.6, 0.2, 0.4), dark, 0, 0.3, 0));
      const fingers = [-1, 1].map(s => { const f = mesh(new THREE.BoxGeometry(0.08, 0.45, 0.3), steel, s * 0.22, 0.6, 0); wrist.add(f); return f; });
      const cargo = mesh(new THREE.BoxGeometry(0.34, 0.34, 0.34), M({ color: accent, emissive: accent, emissiveIntensity: 0.5, metalness: 0.2, roughness: 0.4 }, true), 0, 0.68, 0);
      wrist.add(cargo);
      // paleți
      [-1, 1].forEach(s => { const p = mesh(new THREE.BoxGeometry(1.1, 0.15, 1.1), M({ color: 0x8a6a3a, roughness: 0.8 }), Math.sin(s * 1.1) * 3.1, -2.52, Math.cos(s * 1.1) * 3.1); p.receiveShadow = true; g.add(p); });
      g.userData.tick = (t) => {
        const k = Math.sin(t * 0.8);
        turret.rotation.y = k * 1.1;
        const dip = Math.pow(Math.abs(k), 8);
        const s = -0.55 - dip * 0.35, e = -1.45 - dip * 0.45;
        shoulder.rotation.x = 0; shoulder.rotation.z = s; elbow.rotation.z = e;
        wrist.rotation.z = -Math.PI - s - e;
        const open = 0.22 + (1 - dip) * 0.0 + dip * 0.06;
        fingers[0].position.x = -open; fingers[1].position.x = open;
      };
      g.rotation.y = Math.PI / 2; g.position.y = 0.8; g.userData.baseScale = 1.1;
      return g;
    },

    rover() {
      const g = new THREE.Group();
      const white = M({ color: 0xeeeeee, metalness: 0.4, roughness: 0.4 }), dark = darkM(), steel = steelM();
      const tire = M({ color: 0x202024, roughness: 0.9 });
      g.add(mesh(new THREE.BoxGeometry(3.2, 0.6, 1.9), white, 0, -0.6, 0));
      g.add(mesh(new THREE.BoxGeometry(1.4, 0.08, 1.7), M({ color: 0x1c2a6a, metalness: 0.6, roughness: 0.3, emissive: 0x050a30 }), 0.7, -0.26, 0));
      g.add(mesh(new THREE.BoxGeometry(1.2, 0.3, 1.4), M({ color: 0xc9a45a, metalness: 0.7, roughness: 0.3 }), -0.8, -0.15, 0));
      const wheels = [];
      [-1.3, 0, 1.3].forEach(x => [-1, 1].forEach(z => {
        const w = mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.35, 24), tire, x, -1.65, z * 1.15); w.rotation.x = Math.PI / 2;
        const hub = mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.37, 12), steel); w.add(hub);
        g.add(w); wheels.push(w);
      }));
      [-1, 1].forEach(z => { const bar = mesh(new THREE.BoxGeometry(3.0, 0.1, 0.1), steel, 0, -1.2, z * 1.0); g.add(bar); [-1.3, 0, 1.3].forEach(x => g.add(mesh(new THREE.BoxGeometry(0.08, 0.5, 0.08), steel, x, -1.4, z * 1.0))); });
      const mast = new THREE.Group(); mast.position.set(1.2, -0.3, 0.5); g.add(mast);
      mast.add(mesh(new THREE.CylinderGeometry(0.07, 0.07, 1.8), white, 0, 0.9, 0));
      const head = new THREE.Group(); head.position.y = 1.9; mast.add(head);
      head.add(mesh(new THREE.BoxGeometry(0.7, 0.35, 0.4), white));
      const eyeMat = new THREE.MeshBasicMaterial({ color: accent }); accentMats.push(eyeMat);
      [-0.18, 0.18].forEach(z => { const e = mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.1, 16), eyeMat, 0.36, 0, z); e.rotation.z = Math.PI / 2; head.add(e); });
      const dish = mesh(new THREE.SphereGeometry(0.45, 24, 12, 0, Math.PI * 2, 0, Math.PI / 3), white, -1.1, 0.25, -0.5); dish.rotation.x = Math.PI; g.add(dish);
      const arm = mesh(new THREE.BoxGeometry(1.0, 0.12, 0.12), steel, 2.0, -0.7, 0.6); arm.rotation.z = -0.6; g.add(arm);
      // pietre care trec pe sub rover (iluzia mișcării)
      const rocks = [];
      const rockMat = M({ color: 0xa24a22, roughness: 1, flatShading: true });
      for (let i = 0; i < 14; i++) { const r = mesh(new THREE.DodecahedronGeometry(0.1 + Math.random() * 0.25, 0), rockMat, -6 + Math.random() * 12, -2.45, (Math.random() - 0.5) * 6); rocks.push(r); g.add(r); }
      g.userData.tick = (t, dt) => {
        wheels.forEach(w => w.rotation.y -= dt * 3);
        rocks.forEach(r => { r.position.x -= dt * 1.2; if (r.position.x < -6) r.position.x = 6; });
        head.rotation.y = Math.sin(t * 0.7) * 0.8;
        g.position.y = Math.sin(t * 5) * 0.02;
      };
      return g;
    },

    drone() {
      const g = new THREE.Group();
      const white = M({ color: 0xf0f3fa, metalness: 0.4, roughness: 0.3 }), dark = darkM();
      const body = new THREE.Group(); g.add(body);
      body.add(mesh(new THREE.BoxGeometry(1.6, 0.45, 1.0), white));
      body.add(mesh(new THREE.BoxGeometry(1.0, 0.12, 0.7), dark, 0, 0.28, 0));
      const props = [], leds = [];
      [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([sx, sz], i) => {
        const arm = mesh(new THREE.BoxGeometry(1.6, 0.1, 0.14), dark, sx * 0.9, 0.05, sz * 0.6); arm.rotation.y = -sx * sz * 0.6; body.add(arm);
        const mx = sx * 1.55, mz = sz * 1.05;
        body.add(mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.3, 16), dark, mx, 0.15, mz));
        const prop = new THREE.Group(); prop.position.set(mx, 0.33, mz); body.add(prop);
        const bladeMat = M({ color: 0x9fb3d8, metalness: 0.3, roughness: 0.4, transparent: true, opacity: 0.8 });
        prop.add(mesh(new THREE.BoxGeometry(1.3, 0.02, 0.12), bladeMat));
        const disc = new THREE.Mesh(new THREE.CircleGeometry(0.68, 32), new THREE.MeshBasicMaterial({ color: 0xbfd8ff, transparent: true, opacity: 0.12, side: THREE.DoubleSide })); disc.rotation.x = -Math.PI / 2; prop.add(disc);
        props.push(prop);
        const led = mesh(new THREE.SphereGeometry(0.06, 12, 12), new THREE.MeshBasicMaterial({ color: i < 2 ? 0x19f0a0 : 0xff4d7a }), mx, -0.02, mz); body.add(led); leds.push(led);
      });
      const gimbal = mesh(new THREE.SphereGeometry(0.22, 20, 20), dark, 0.5, -0.38, 0); body.add(gimbal);
      const lens = new THREE.MeshBasicMaterial({ color: accent }); accentMats.push(lens);
      { const ln = mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.1, 16), lens, 0.2, 0, 0); ln.rotation.z = Math.PI / 2; gimbal.add(ln); }
      [-1, 1].forEach(s => body.add(mesh(new THREE.BoxGeometry(1.4, 0.06, 0.06), dark, 0, -0.55, s * 0.4)));
      // platformă de aterizare
      const pad = mesh(new THREE.CylinderGeometry(1.6, 1.6, 0.06, 48), M({ color: 0x20263a, roughness: 0.6 }), 0, -2.5, 0); pad.receiveShadow = true; g.add(pad);
      const ringMat = new THREE.MeshBasicMaterial({ color: accent }); accentMats.push(ringMat);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(1.3, 0.04, 8, 64), ringMat); ring.rotation.x = Math.PI / 2; ring.position.y = -2.45; g.add(ring);
      g.userData.tick = (t) => {
        props.forEach((p, i) => p.rotation.y = t * 40 * (i % 2 ? 1 : -1));
        body.position.y = 0.4 + Math.sin(t * 1.6) * 0.35;
        body.rotation.z = Math.sin(t * 0.9) * 0.08; body.rotation.x = Math.cos(t * 0.7) * 0.06;
        leds.forEach((l, i) => l.visible = Math.sin(t * 6 + i) > -0.3);
      };
      return g;
    },

    gears() {
      const g = new THREE.Group();
      const mats = [M({ color: 0xc9d3e6, metalness: 0.85, roughness: 0.25 }), M({ color: 0xffc24a, metalness: 0.8, roughness: 0.3, emissive: 0x2a1800 }), M({ color: accent, metalness: 0.6, roughness: 0.3 }, true), M({ color: 0xff8a2a, metalness: 0.6, roughness: 0.3 })];
      const defs = [{ r: 1.6, t: 20, x: -1.2, y: 0.2 }, { r: 1.0, t: 12 }, { r: 0.75, t: 9 }, { r: 1.2, t: 15 }];
      // poziționăm fiecare roată lângă precedenta astfel încât dinții să se angreneze
      const angles = [0, -0.5, 0.9, -0.3]; let dir = 1;
      const gears = defs.map((d, i) => {
        if (i > 0) { const p = defs[i - 1], dist = (p.r + d.r) * 0.93; d.x = p.x + Math.cos(angles[i]) * dist; d.y = p.y + Math.sin(angles[i]) * dist; dir = -dir; }
        d.dir = dir;
        const m = mesh(RobotParts.gearGeometry(d.r, d.t, 0.35), mats[i], d.x, d.y, 0); m.userData = d; g.add(m);
        { const ax = mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.9, 16), darkM(), d.x, d.y, 0); ax.rotation.x = Math.PI / 2; g.add(ax); }
        return m;
      });
      // centrăm angrenajul, ca să se rotească în jurul mijlocului său
      const xs = defs.map(d => d.x), ys = defs.map(d => d.y);
      const cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2;
      g.children.forEach(c => { c.position.x -= cx; c.position.y -= cy; });
      const plate = mesh(new THREE.BoxGeometry(Math.max(...xs) - Math.min(...xs) + 3.8, Math.max(...ys) - Math.min(...ys) + 3.8, 0.15), M({ color: 0x141a36, metalness: 0.6, roughness: 0.4 }), 0, 0, -0.45); plate.receiveShadow = true; g.add(plate);
      g.rotation.x = -0.25; g.userData.baseScale = 0.85;
      g.userData.tick = (t) => gears.forEach(m => { const d = m.userData; m.rotation.z = d.dir * t * 0.8 * (20 / d.t) + (d.dir < 0 ? Math.PI / d.t : 0); });
      return g;
    },

    dog() {
      const g = new THREE.Group();
      const yellow = M({ color: 0xffd23a, metalness: 0.35, roughness: 0.35 }), dark = darkM(), steel = steelM();
      const body = new THREE.Group(); g.add(body);
      body.add(mesh(new THREE.BoxGeometry(3.0, 0.7, 1.1), yellow));
      body.add(mesh(new THREE.BoxGeometry(1.8, 0.2, 0.8), dark, 0, 0.45, 0));
      const head = mesh(new THREE.BoxGeometry(0.7, 0.55, 0.8), dark, 1.75, 0.1, 0); body.add(head);
      const eyeMat = new THREE.MeshBasicMaterial({ color: accent }); accentMats.push(eyeMat);
      [-0.2, 0.2].forEach(z => head.add(mesh(new THREE.SphereGeometry(0.07, 12, 12), eyeMat, 0.36, 0.05, z)));
      const legs = [];
      [[1.2, 0.6, 0], [1.2, -0.6, Math.PI], [-1.2, 0.6, Math.PI], [-1.2, -0.6, 0]].forEach(([x, z, ph]) => {
        const hip = new THREE.Group(); hip.position.set(x, -0.3, z); body.add(hip);
        hip.add(mesh(new THREE.SphereGeometry(0.2, 16, 16), steel));
        hip.add(mesh(new THREE.BoxGeometry(0.22, 1.0, 0.22), dark, 0, -0.5, 0));
        const knee = new THREE.Group(); knee.position.y = -1.0; hip.add(knee);
        knee.add(mesh(new THREE.SphereGeometry(0.15, 16, 16), steel));
        knee.add(mesh(new THREE.BoxGeometry(0.16, 1.0, 0.16), steel, 0, -0.5, 0));
        knee.add(mesh(new THREE.SphereGeometry(0.13, 12, 12), dark, 0, -1.0, 0));
        legs.push({ hip, knee, ph });
      });
      g.userData.tick = (t) => {
        const f = 5;
        legs.forEach(l => {
          const s = Math.sin(t * f + l.ph);
          l.hip.rotation.z = s * 0.35;
          l.knee.rotation.z = 0.7 + Math.max(0, Math.cos(t * f + l.ph)) * 0.5;
        });
        body.position.y = -0.1 + Math.abs(Math.sin(t * f)) * 0.08;
        head.rotation.y = Math.sin(t * 0.8) * 0.3;
      };
      g.userData.baseScale = 1.25;
      return g;
    }
  };

  const INFO = {
    robot: ['Robot asistent', 'Construit doar din primitive 3D (cuburi, sfere, cilindri). Clipește, se uită în jur și te salută — apasă pe el!'],
    arm: ['Braț robotic industrial', 'Are 4 articulații: bază rotativă, umăr, cot și încheietură. Mută continuu o piesă între doi paleți, ca roboții din fabrici.'],
    rover: ['Rover de explorare', 'Șase roți cu suspensie, catarg cu camere și antenă parabolică — inspirat de roverele trimise pe Marte.'],
    drone: ['Dronă autonomă', 'Patru elice care se rotesc în sensuri opuse, ca drona să nu se învârtă în jurul ei. Plutește deasupra platformei de aterizare.'],
    gears: ['Angrenaj de roți dințate', 'Roțile vecine se rotesc în sensuri opuse; cele mici se rotesc mai repede. Viteza depinde de raportul numărului de dinți.'],
    dog: ['Câine robot (patruped)', 'Merge „la trap”: picioarele aflate pe diagonală se mișcă împreună, ca la animalele adevărate.']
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
  $('ctl-reset').addEventListener('click', () => { camera.position.set(0, 1.5, 11); controls.target.set(0, 0, 0); });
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
      current.userData.onClick && current.userData.onClick();
    }
  });

  // FPS
  const fpsEl = $('lab-fps'); let frames = 0, last = performance.now();

  function resize() { const w = stage.clientWidth, h = stage.clientHeight; camera.aspect = w / h; camera.updateProjectionMatrix(); renderer.setSize(w, h); }
  window.addEventListener('resize', resize);

  const clock = new THREE.Clock(); let time = 0;
  show('robot');
  (function animate() {
    requestAnimationFrame(animate);
    const dt = Math.min(0.05, clock.getDelta()) * speed; time += dt;
    if (current) {
      const age = (performance.now() - current.userData.born) / 600, k = Math.min(1, age);
      const appear = k < 1 ? 1 - Math.pow(1 - k, 3) * Math.cos(k * 8) : 1; // apariție elastică
      current.scale.setScalar(Math.max(0.01, appear * (1 + pulse * 0.25) * (current.userData.baseScale || 1)));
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
