/* =========================================================
   Scena 3D din pagina Acasă — robotul pe o platformă,
   cu roți dințate care se rotesc în spatele lui
   Biblioteca: Three.js (WebGL)
   ========================================================= */
(function () {
  const box = document.getElementById('hero-3d');
  if (!box || !window.THREE || !window.RobotParts) return;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, box.clientWidth / box.clientHeight, 0.1, 100);
  camera.position.set(0, 0.6, 10.5);
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setSize(box.clientWidth, box.clientHeight);
  renderer.shadowMap.enabled = true;
  box.appendChild(renderer.domElement);

  const root = new THREE.Group(); scene.add(root);
  const M = opts => new THREE.MeshStandardMaterial(opts);
  const ACCENT = 0xd9541e;

  // Robotul (capul lui urmărește mouse-ul)
  const robot = RobotParts.robot(M, ACCENT);
  robot.userData.lookAt = true;
  root.add(robot);

  // Platformă simplă
  const plat = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.3, 0.3, 64), M({ color: 0xc9ced6, metalness: 0.2, roughness: 0.6 }));
  plat.position.y = -2.55; plat.receiveShadow = true; root.add(plat);

  // Roți dințate în spatele robotului (angrenate: viteza depinde de numărul de dinți)
  const steel = M({ color: 0x9aa3b2, metalness: 0.6, roughness: 0.35 });
  const orange = M({ color: ACCENT, metalness: 0.3, roughness: 0.45 });
  const dark = M({ color: 0x3a4150, metalness: 0.4, roughness: 0.5 });
  const gears = [
    { r: 2.2, t: 24, x: -1.2, y: 1.6, mat: steel, dir: 1 },
    { r: 1.2, t: 13, x: 2.25, y: 2.5, mat: orange, dir: -1 },
    { r: 0.9, t: 10, x: 1.9, y: -0.15, mat: dark, dir: -1 }
  ].map(o => {
    const m = new THREE.Mesh(RobotParts.gearGeometry(o.r, o.t, 0.25), o.mat);
    m.position.set(o.x, o.y, -2.6); m.userData = o; root.add(m); return m;
  });

  // Lumini neutre
  scene.add(new THREE.HemisphereLight(0xffffff, 0xb8bec8, 0.9));
  const key = new THREE.DirectionalLight(0xffffff, 0.9); key.position.set(4, 6, 6); key.castShadow = true; scene.add(key);

  // Interacțiune: la click robotul salută și sare
  let mx = 0, my = 0, jump = 0;
  window.addEventListener('mousemove', e => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; });
  box.addEventListener('click', () => {
    robot.userData.wave = 1; jump = 1;
    if (window.NexusSFX) { NexusSFX.tone(520, 0.12, 'square', 0.05, 900); NexusSFX.tone(780, 0.15, 'square', 0.04, 1200, 0.12); }
  });

  function layout() {
    const w = box.clientWidth, h = box.clientHeight;
    camera.aspect = w / h; camera.updateProjectionMatrix(); renderer.setSize(w, h);
    camera.position.z = Math.max(10.5, 13 / camera.aspect); // pe ecrane înguste camera se depărtează
  }
  layout(); window.addEventListener('resize', layout);

  const clock = new THREE.Clock();
  (function animate() {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();
    robot.userData.tick(t);
    const head = robot.userData.head;
    head.rotation.y += ((mx * 1.2) - head.rotation.y) * 0.08;
    head.rotation.x += ((my * 0.5) - head.rotation.x) * 0.08;
    robot.rotation.y = Math.sin(t * 0.4) * 0.2;
    jump *= 0.93;
    robot.position.y = Math.sin(jump * Math.PI) * 0.8;
    gears.forEach(gr => { const u = gr.userData; gr.rotation.z = u.dir * t * 0.5 * (24 / u.t); });
    camera.lookAt(0.3, 0.2, 0);
    renderer.render(scene, camera);
  })();
})();
