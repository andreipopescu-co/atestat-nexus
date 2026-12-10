/* =========================================================
   Scena 3D din pagina Acasă — robotul NEXUS pe platformă,
   înconjurat de roți dințate care se rotesc
   Biblioteca: Three.js (WebGL)
   ========================================================= */
(function () {
  const box = document.getElementById('hero-3d');
  if (!box || !window.THREE || !window.RobotParts) return;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x05060f, 0.04);
  const camera = new THREE.PerspectiveCamera(50, box.clientWidth / box.clientHeight, 0.1, 100);
  camera.position.set(0, 0.6, 11);
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setSize(box.clientWidth, box.clientHeight);
  renderer.shadowMap.enabled = true;
  box.appendChild(renderer.domElement);

  const root = new THREE.Group(); scene.add(root);
  const M = opts => new THREE.MeshStandardMaterial(opts);

  // Robotul
  const robot = RobotParts.robot(M, 0x00e5ff);
  robot.userData.lookAt = true;
  root.add(robot);

  // Platformă luminoasă
  const plat = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.4, 0.3, 64), M({ color: 0x141a36, metalness: 0.7, roughness: 0.3 }));
  plat.position.y = -2.55; plat.receiveShadow = true; root.add(plat);
  const ringMat = new THREE.MeshBasicMaterial({ color: 0x00e5ff, transparent: true, opacity: 0.9 });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(2.3, 0.03, 8, 120), ringMat); ring.rotation.x = Math.PI / 2; ring.position.y = -2.4; root.add(ring);
  const ring2 = new THREE.Mesh(new THREE.TorusGeometry(3.0, 0.015, 8, 120), new THREE.MeshBasicMaterial({ color: 0xb24bff, transparent: true, opacity: 0.6 }));
  ring2.rotation.x = Math.PI / 2; ring2.position.y = -2.5; root.add(ring2);

  // Roți dințate în spatele robotului (angrenate: viteza depinde de numărul de dinți)
  const steel = M({ color: 0x8fa3c8, metalness: 0.85, roughness: 0.3 });
  const gold = M({ color: 0xffc24a, metalness: 0.8, roughness: 0.3, emissive: 0x2a1800 });
  const violet = M({ color: 0xb24bff, metalness: 0.6, roughness: 0.35, emissive: 0x1a0630 });
  const gears = [
    { r: 2.2, t: 24, x: -1.2, y: 1.6, mat: steel, dir: 1 },
    { r: 1.2, t: 13, x: 2.25, y: 2.5, mat: gold, dir: -1 },
    { r: 0.9, t: 10, x: 1.9, y: -0.15, mat: violet, dir: -1 }
  ].map(o => {
    const m = new THREE.Mesh(RobotParts.gearGeometry(o.r, o.t, 0.25), o.mat);
    m.position.set(o.x, o.y, -2.6); m.userData = o; root.add(m); return m;
  });

  // Piese care plutesc (roți dințate mici și șuruburi)
  const floaters = [];
  for (let i = 0; i < 16; i++) {
    const isGear = i % 2 === 0;
    const m = new THREE.Mesh(isGear ? RobotParts.gearGeometry(0.22, 8, 0.08) : new THREE.CylinderGeometry(0.06, 0.06, 0.45, 6), isGear ? gold : steel);
    const a = Math.random() * Math.PI * 2, r = 4.5 + Math.random() * 3;
    m.position.set(Math.cos(a) * r, (Math.random() - 0.5) * 6, Math.sin(a) * r - 2);
    m.userData = { a, r, y: m.position.y, s: 0.1 + Math.random() * 0.2, rot: Math.random() * 0.02 + 0.005 };
    floaters.push(m); scene.add(m);
  }

  // Stele
  const sPos = new Float32Array(1500 * 3);
  for (let i = 0; i < sPos.length; i++) sPos[i] = (Math.random() - 0.5) * 60;
  const sGeo = new THREE.BufferGeometry(); sGeo.setAttribute('position', new THREE.BufferAttribute(sPos, 3));
  const starsObj = new THREE.Points(sGeo, new THREE.PointsMaterial({ size: 0.05, color: 0x9fb3ff, transparent: true, opacity: 0.7 }));
  scene.add(starsObj);

  // Lumini
  scene.add(new THREE.AmbientLight(0x404080, 0.9));
  const key = new THREE.DirectionalLight(0xffffff, 1.1); key.position.set(4, 6, 6); key.castShadow = true; scene.add(key);
  const l1 = new THREE.PointLight(0x00e5ff, 2, 30); l1.position.set(5, 2, 4); scene.add(l1);
  const l2 = new THREE.PointLight(0xff4fd8, 1.6, 30); l2.position.set(-5, -2, 3); scene.add(l2);

  // Interacțiune: robotul urmărește mouse-ul, la click salută și sare
  let mx = 0, my = 0, scrollK = 0, jump = 0;
  window.addEventListener('mousemove', e => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; });
  window.addEventListener('scroll', () => { scrollK = Math.min(1, scrollY / innerHeight); }, { passive: true });
  box.addEventListener('click', () => {
    robot.userData.wave = 1; jump = 1;
    if (window.NexusSFX) { NexusSFX.tone(520, 0.12, 'square', 0.05, 900); NexusSFX.tone(780, 0.15, 'square', 0.04, 1200, 0.12); }
  });

  function layout() {
    const w = box.clientWidth, h = box.clientHeight;
    camera.aspect = w / h; camera.updateProjectionMatrix(); renderer.setSize(w, h);
    root.position.x = w > 900 ? 3.6 : 0;
    root.position.y = w > 900 ? 0 : 2.2;
    root.scale.setScalar(w > 900 ? 1 : 0.62);
  }
  layout(); window.addEventListener('resize', layout);

  const clock = new THREE.Clock();
  (function animate() {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();
    robot.userData.tick(t);
    const head = robot.userData.head;
    head.rotation.y += ((mx * 1.4) - head.rotation.y) * 0.08;
    head.rotation.x += ((my * 0.6) - head.rotation.x) * 0.08;
    robot.rotation.y = Math.sin(t * 0.4) * 0.25 + mx * 0.3;
    jump *= 0.93;
    robot.position.y = Math.sin(t * 2) * 0.06 + Math.sin(jump * Math.PI) * 0.8;
    gears.forEach(gr => { const u = gr.userData; gr.rotation.z = u.dir * t * 0.6 * (24 / u.t); });
    ring.scale.setScalar(1 + Math.sin(t * 2) * 0.03); ringMat.opacity = 0.6 + Math.sin(t * 3) * 0.3;
    floaters.forEach(f => {
      const u = f.userData; u.a += u.s * 0.004;
      f.position.x = Math.cos(u.a) * u.r; f.position.z = Math.sin(u.a) * u.r - 2;
      f.position.y = u.y + Math.sin(t + u.r) * 0.3;
      f.rotation.x += u.rot; f.rotation.y += u.rot * 1.3;
    });
    starsObj.rotation.y = t * 0.01;
    camera.position.x += (mx * 1.2 - camera.position.x) * 0.04;
    camera.position.y += (0.6 - my * 0.8 - camera.position.y) * 0.04;
    camera.position.z = 11 + scrollK * 3;
    camera.lookAt(root.position.x * 0.5, 0, 0);
    renderer.render(scene, camera);
  })();
})();
