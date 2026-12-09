/* =========================================================
   Scena 3D din pagina Acasă — „Nucleul AI”
   Biblioteca: Three.js (WebGL)
   ========================================================= */
(function () {
  const box = document.getElementById('hero-3d');
  if (!box || !window.THREE) return;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x05060f, 0.045);
  const camera = new THREE.PerspectiveCamera(55, box.clientWidth / box.clientHeight, 0.1, 100);
  camera.position.set(0, 0, 9);
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setSize(box.clientWidth, box.clientHeight);
  box.appendChild(renderer.domElement);

  const root = new THREE.Group();
  scene.add(root);

  // 1) Sferă din particule (distribuție Fibonacci) + conexiuni între vecini
  const N = 900, R = 2.6, pos = new Float32Array(N * 3), pts = [];
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < N; i++) {
    const y = 1 - (i / (N - 1)) * 2, r = Math.sqrt(1 - y * y), th = golden * i;
    const v = new THREE.Vector3(Math.cos(th) * r, y, Math.sin(th) * r).multiplyScalar(R * (0.96 + Math.random() * 0.08));
    pts.push(v); pos.set([v.x, v.y, v.z], i * 3);
  }
  const pGeo = new THREE.BufferGeometry(); pGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const dotTex = (() => { // textură circulară strălucitoare
    const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
    const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.3, 'rgba(255,255,255,.6)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c);
  })();
  const pMat = new THREE.PointsMaterial({ size: 0.09, map: dotTex, color: 0x7fe9ff, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  const sphere = new THREE.Points(pGeo, pMat);
  root.add(sphere);

  const linePos = [];
  for (let i = 0; i < N; i += 2) {
    for (let j = i + 1; j < Math.min(N, i + 40); j++) {
      if (pts[i].distanceTo(pts[j]) < 0.42) linePos.push(pts[i].x, pts[i].y, pts[i].z, pts[j].x, pts[j].y, pts[j].z);
    }
  }
  const lGeo = new THREE.BufferGeometry(); lGeo.setAttribute('position', new THREE.Float32BufferAttribute(linePos, 3));
  const lines = new THREE.LineSegments(lGeo, new THREE.LineBasicMaterial({ color: 0x6a5cff, transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending }));
  root.add(lines);

  // 2) Nucleu interior: icosaedru (wireframe) + sferă strălucitoare
  const core = new THREE.Mesh(new THREE.IcosahedronGeometry(1.15, 1), new THREE.MeshBasicMaterial({ color: 0xb24bff, wireframe: true, transparent: true, opacity: 0.8 }));
  root.add(core);
  const inner = new THREE.Mesh(new THREE.IcosahedronGeometry(0.75, 3), new THREE.MeshStandardMaterial({ color: 0x00e5ff, emissive: 0x0077ff, emissiveIntensity: 0.9, metalness: 0.6, roughness: 0.2, flatShading: true }));
  root.add(inner);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: dotTex, color: 0x00c8ff, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false }));
  halo.scale.set(5, 5, 1); root.add(halo);

  // 3) Inele orbitale cu „sateliți”
  const rings = [];
  [[3.4, 0x00e5ff, 0.4], [3.9, 0xff4fd8, -0.9], [4.4, 0xffd166, 1.3]].forEach(([rad, col, tilt], k) => {
    const grp = new THREE.Group();
    const ring = new THREE.Mesh(new THREE.TorusGeometry(rad, 0.008, 8, 160), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.45 }));
    grp.add(ring);
    const sat = new THREE.Mesh(new THREE.SphereGeometry(0.09, 16, 16), new THREE.MeshBasicMaterial({ color: col }));
    sat.position.x = rad; grp.add(sat);
    const sg = new THREE.Sprite(new THREE.SpriteMaterial({ map: dotTex, color: col, blending: THREE.AdditiveBlending, transparent: true }));
    sg.scale.set(0.7, 0.7, 1); sat.add(sg);
    grp.rotation.x = Math.PI / 2 + tilt * 0.4; grp.rotation.y = tilt;
    grp.userData.speed = 0.25 + k * 0.12;
    rings.push(grp); root.add(grp);
  });

  // 4) Obiecte plutitoare (cuburi de date, monede)
  const floaters = [];
  const coinMat = new THREE.MeshStandardMaterial({ color: 0xffc94a, metalness: 1, roughness: 0.25, emissive: 0x332200 });
  const cubeMat = new THREE.MeshStandardMaterial({ color: 0x00e5ff, metalness: 0.4, roughness: 0.3, transparent: true, opacity: 0.85, emissive: 0x003344 });
  for (let i = 0; i < 18; i++) {
    const isCoin = i % 3 === 0;
    const m = new THREE.Mesh(isCoin ? new THREE.CylinderGeometry(0.22, 0.22, 0.05, 32) : new THREE.BoxGeometry(0.22, 0.22, 0.22), isCoin ? coinMat : cubeMat);
    const a = Math.random() * Math.PI * 2, r = 5 + Math.random() * 3;
    m.position.set(Math.cos(a) * r, (Math.random() - 0.5) * 6, Math.sin(a) * r - 2);
    m.userData = { a, r, y: m.position.y, s: 0.1 + Math.random() * 0.2, rot: Math.random() * 0.02 + 0.005 };
    floaters.push(m); scene.add(m);
  }

  // 5) Câmp de stele
  const sPos = new Float32Array(1500 * 3);
  for (let i = 0; i < sPos.length; i++) sPos[i] = (Math.random() - 0.5) * 60;
  const sGeo = new THREE.BufferGeometry(); sGeo.setAttribute('position', new THREE.BufferAttribute(sPos, 3));
  const starsObj = new THREE.Points(sGeo, new THREE.PointsMaterial({ size: 0.05, color: 0x9fb3ff, transparent: true, opacity: 0.7 }));
  scene.add(starsObj);

  // Lumini
  scene.add(new THREE.AmbientLight(0x404080, 0.8));
  const l1 = new THREE.PointLight(0x00e5ff, 2.2, 30); l1.position.set(5, 3, 5); scene.add(l1);
  const l2 = new THREE.PointLight(0xff4fd8, 1.8, 30); l2.position.set(-5, -3, 3); scene.add(l2);

  // Interacțiune: paralaxă după mouse + puls la click
  let mx = 0, my = 0, pulse = 0, scrollK = 0;
  window.addEventListener('mousemove', e => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; });
  window.addEventListener('scroll', () => { scrollK = Math.min(1, scrollY / innerHeight); }, { passive: true });
  box.addEventListener('click', () => { pulse = 1; window.NexusSFX && NexusSFX.tone(220, 0.5, 'sine', 0.08, 880); });

  function layout() {
    const w = box.clientWidth, h = box.clientHeight;
    camera.aspect = w / h; camera.updateProjectionMatrix(); renderer.setSize(w, h);
    root.position.x = w > 900 ? 3.1 : 0;
    root.position.y = w > 900 ? 0 : 2.9;
    root.scale.setScalar(w > 900 ? 1 : 0.6);
  }
  layout(); window.addEventListener('resize', layout);

  const clock = new THREE.Clock();
  (function animate() {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();
    sphere.rotation.y = lines.rotation.y = t * 0.08;
    sphere.rotation.x = lines.rotation.x = Math.sin(t * 0.2) * 0.15;
    core.rotation.x = t * 0.3; core.rotation.y = t * 0.4;
    inner.rotation.y = -t * 0.5;
    const s = 1 + Math.sin(t * 2) * 0.04 + pulse * 0.35;
    inner.scale.setScalar(s); halo.scale.setScalar(5 + Math.sin(t * 2) * 0.4 + pulse * 3);
    pMat.size = 0.09 + pulse * 0.08;
    pulse *= 0.94;
    rings.forEach(r => r.rotation.z = t * r.userData.speed);
    floaters.forEach(f => {
      const u = f.userData; u.a += u.s * 0.004;
      f.position.x = Math.cos(u.a) * u.r; f.position.z = Math.sin(u.a) * u.r - 2;
      f.position.y = u.y + Math.sin(t + u.r) * 0.3;
      f.rotation.x += u.rot; f.rotation.y += u.rot * 1.3;
    });
    starsObj.rotation.y = t * 0.01;
    camera.position.x += (mx * 1.6 - camera.position.x) * 0.04;
    camera.position.y += (-my * 1.2 - camera.position.y) * 0.04;
    camera.position.z = 9 + scrollK * 3;
    camera.lookAt(root.position.x * 0.5, 0, 0);
    renderer.render(scene, camera);
  })();
})();
