/* =========================================================
   Piese 3D refolosibile (Three.js): roată dințată și robot
   Folosite de scena din pagina Acasă și de Laboratorul 3D
   ========================================================= */
window.RobotParts = (function () {
  // Roată dințată extrudată (formă 2D -> obiect 3D)
  function gearGeometry(r, teeth, depth, holeR) {
    const shape = new THREE.Shape(), rin = r * 0.84, step = Math.PI * 2 / teeth;
    for (let i = 0; i < teeth; i++) {
      const a = i * step;
      const pts = [[a, rin], [a + step * 0.15, r], [a + step * 0.5, r], [a + step * 0.65, rin]];
      pts.forEach(([ang, rad], k) => {
        const x = Math.cos(ang) * rad, y = Math.sin(ang) * rad;
        if (i === 0 && k === 0) shape.moveTo(x, y); else shape.lineTo(x, y);
      });
    }
    const hole = new THREE.Path(); hole.absarc(0, 0, holeR || r * 0.2, 0, Math.PI * 2, true); shape.holes.push(hole);
    for (let k = 0; k < 5; k++) { // găuri de ușurare
      const a = k / 5 * Math.PI * 2, h = new THREE.Path();
      h.absarc(Math.cos(a) * r * 0.52, Math.sin(a) * r * 0.52, r * 0.13, 0, Math.PI * 2, true); shape.holes.push(h);
    }
    const geo = new THREE.ExtrudeGeometry(shape, { depth: depth, bevelEnabled: true, bevelSize: depth * 0.12, bevelThickness: depth * 0.12, bevelSegments: 2, curveSegments: 6 });
    geo.center();
    return geo;
  }

  // Robot asistent construit din primitive (cuburi, sfere, cilindri)
  // M(opțiuni, esteAccent) creează materialele; accent = culoarea ochilor
  function robot(M, accent) {
    const g = new THREE.Group();
    const body = M({ color: 0xdfe8ff, metalness: 0.6, roughness: 0.25 });
    const dark = M({ color: 0x1a2140, metalness: 0.5, roughness: 0.4 });
    const glow = new THREE.MeshBasicMaterial({ color: accent });
    M.registerAccent && M.registerAccent(glow);
    const box = (w, h, d, mat, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.castShadow = true; return m; };

    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.9, 1.0, 8, 16), body);
    torso.position.y = -0.6; torso.castShadow = true; g.add(torso);
    const chest = new THREE.Mesh(new THREE.CircleGeometry(0.32, 32), glow); chest.position.set(0, -0.4, 0.91); g.add(chest);
    const chestRing = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.04, 8, 32), dark); chestRing.position.copy(chest.position); g.add(chestRing);

    const head = new THREE.Group(); head.position.y = 1.15; g.add(head);
    head.add(box(1.7, 1.25, 1.3, body, 0, 0, 0));
    head.add(box(1.4, 0.55, 0.1, dark, 0, 0.05, 0.66));
    const eyes = [-0.35, 0.35].map(x => { const e = new THREE.Mesh(new THREE.SphereGeometry(0.13, 24, 24), glow); e.position.set(x, 0.05, 0.72); head.add(e); return e; });
    [-1, 1].forEach(s => { const ear = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.2, 24), dark); ear.rotation.z = Math.PI / 2; ear.position.x = s * 0.95; head.add(ear); });
    const antenna = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.6), dark); antenna.position.y = 0.9; head.add(antenna);
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 16), new THREE.MeshBasicMaterial({ color: 0xff4fd8 })); tip.position.y = 1.22; head.add(tip);

    const arms = [-1, 1].map(s => {
      const a = new THREE.Group(); a.position.set(s * 1.15, -0.1, 0); g.add(a);
      const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.14, 1.2, 16), dark); upper.position.y = -0.55; upper.castShadow = true; a.add(upper);
      const hand = new THREE.Mesh(new THREE.SphereGeometry(0.22, 20, 20), body); hand.position.y = -1.2; a.add(hand);
      return a;
    });
    [-0.45, 0.45].forEach(x => { g.add(box(0.4, 0.7, 0.45, dark, x, -1.9, 0)); g.add(box(0.5, 0.18, 0.7, body, x, -2.3, 0.1)); });

    g.userData.head = head;
    g.userData.wave = 0; // >0 = salută mai energic
    g.userData.tick = (t) => {
      const w = g.userData.wave;
      if (!g.userData.lookAt) { head.rotation.y = Math.sin(t * 0.8) * 0.5; }
      head.rotation.z = Math.sin(t * 1.3) * 0.05;
      arms[0].rotation.z = -0.15 + Math.sin(t * 2) * 0.1;
      arms[1].rotation.z = 0.3 + Math.abs(Math.sin(t * (3 + w * 4))) * (1.6 + w * 0.6);
      const blink = (t % 3.5) < 0.12 ? 0.1 : 1; eyes.forEach(e => e.scale.setScalar(1 + w * 0.6).setY(blink));
      tip.material.color.setHSL((t * 0.2) % 1, 1, 0.6);
      g.userData.wave *= 0.97;
    };
    return g;
  }

  return { gearGeometry, robot };
})();
