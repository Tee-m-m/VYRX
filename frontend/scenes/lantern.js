/* Scene 10: Lantern Festival. */
VYRX3D.register("lantern", function (THREE) {
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x060a1e); scene.fog = new THREE.FogExp2(0x0a1030, .0065);
  const camera = new THREE.PerspectiveCamera(62, innerWidth / innerHeight, .1, 700), r = VX.rng(41);
  const glow = VX.glow("rgba(255,255,255,1)", "rgba(255,255,255,0)");
  const mk = (g, c) => new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: c }));
  const add = (m, x, y, z) => { m.position.set(x, y, z); scene.add(m); return m; };
  const spr = (c, s, op, fog) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: c, transparent: true, opacity: op || 1, depthWrite: false, blending: THREE.AdditiveBlending, fog: fog !== false })); m.scale.set(s, s, 1); return m; };
  const pts = (arr, color, size) => { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(arr, 3)); const p = new THREE.Points(g, new THREE.PointsMaterial({ color, size, map: glow, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); p.frustumCulled = false; scene.add(p); return { p, g }; };
  const MOON = [40, 70, -330];

  add(spr(0xfff2d8, 90, 1, false), MOON[0], MOON[1], MOON[2]); add(spr(0x4a6cd0, 700, .22, false), 20, 60, -335).scale.set(700, 260, 1);
  const sp = new Float32Array(800 * 3); for (let i = 0; i < 800; i++) sp.set([(r() - .5) * 700, 30 + r() * 260, -150 - r() * 200], i * 3);
  const sg = new THREE.BufferGeometry(); sg.setAttribute("position", new THREE.BufferAttribute(sp, 3));
  scene.add(new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xcfd8ff, size: 1.5, sizeAttenuation: false, fog: false })));
  add(VX.water({ w: 120, l: 900, x: 0, y: 0, z: -330, deep: 0x040818, horizon: 0x1f2f66, glintC: 0xdfe8ff, glintPos: MOON, fogC: 0x0a1030, fogD: .0065 }), 0, 0, -330);
  const sea = scene.children[scene.children.length - 1];
  const bank = (x) => { const b = mk(new THREE.PlaneGeometry(300, 900), 0x05080f); b.rotation.x = -Math.PI / 2; add(b, x, .15, -330); };
  bank(-210); bank(210);
  for (let i = 0; i < 8; i++) add(mk(new THREE.ConeGeometry(70, 40 + r() * 40, 6), 0x060a14), (i % 2 ? 1 : -1) * (90 + r() * 90), 20, -80 - i * 40);

  /* the castle on the far hill */
  const cz = -300, hill = add(mk(new THREE.ConeGeometry(120, 90, 8), 0x070a16), 0, 45, cz);
  const keep = add(mk(new THREE.BoxGeometry(22, 30, 16), 0x0a0e1c), 0, 105, cz), tw = add(mk(new THREE.BoxGeometry(8, 60, 8), 0x0b101f), -6, 150, cz), roof = add(mk(new THREE.ConeGeometry(7, 14, 6), 0x0b101f), -6, 187, cz);
  for (let i = 0; i < 12; i++) add(spr(0xffc070, 5, .9, false), -16 + r() * 32, 98 + r() * 24, cz + 8); for (let i = 0; i < 6; i++) add(spr(0xffc070, 4, .9, false), -6, 130 + i * 9, cz + 5);
  add(spr(0xffa850, 120, .25, false), 0, 120, cz + 10);

  const L = 220, trees = []; let travel = 0;
  for (let i = 0; i < 30; i++) { const s = i % 2 ? 1 : -1, t = mk(new THREE.ConeGeometry(2.2 + r() * 2, 9 + r() * 9, 6), 0x04070d); t.position.set(s * (26 + r() * 24), 5, 0); scene.add(t); trees.push({ o: t, base: i * 7.4 + r() * 3 }); }
  const FN = 140, fp = new Float32Array(FN * 3); for (let i = 0; i < FN; i++) fp.set([(r() - .5) * 40, .2, -r() * 200 + 6], i * 3);
  const floaters = pts(fp, 0xffb860, 1.7);
  const RN = 320, rp = new Float32Array(RN * 3), rv = []; for (let i = 0; i < RN; i++) { rp.set([(r() - .5) * 150, 2 + r() * 90, -r() * 240 + 10], i * 3); rv.push(2 + r() * 2.5); }
  const rising = pts(rp, 0xffb45a, 2.4);
  const near = [];                                                     
  for (let i = 0; i < 14; i++) {
    const g = new THREE.Group(); g.add(mk(new THREE.BoxGeometry(.5, .65, .5), 0xffc27a), spr(0xffa850, 3.2, .9));
    g.userData = { v: 1.2 + r() * 1.2, p: r() * 6 }; g.position.set((r() - .5) * 18, 1 + r() * 14, -4 - r() * 32); scene.add(g); near.push(g);
  }
  const boat = new THREE.Group();                                     
  [-1, 1].forEach(s => { const rail = mk(new THREE.BoxGeometry(.1, .3, 4), 0x1a1208); rail.position.set(s * .8, .45, -1.4); rail.rotation.y = -s * .12; boat.add(rail); });
  boat.add(mk(new THREE.BoxGeometry(1.7, .1, 4), 0x120d06)); boat.children[2].position.set(0, .3, -1.4);
  const hang = mk(new THREE.BoxGeometry(.22, .3, .22), 0xffc27a); hang.position.set(0, .95, -3); boat.add(hang); const hg = spr(0xffa850, 2.2, .95, false); hg.position.set(0, .95, -3); boat.add(hg);
  scene.add(boat);

  const cam = { pos: [0, 1.5, 1.4], target: [0, 8, -45], amp: [1.2, .8] };
  return {
    scene, camera, cam,
    update(t, dt) {
      travel += 1.5 * dt; sea.material.uniforms.t.value = t;
      trees.forEach(it => { it.o.position.z = -((((it.base - travel) % L) + L) % L) + 8; });
      for (let i = 0; i < FN; i++) { fp[i * 3 + 2] += 1.5 * dt; if (fp[i * 3 + 2] > 8) fp[i * 3 + 2] = -190; fp[i * 3] += Math.sin(t * .6 + i) * .004; }
      floaters.g.attributes.position.needsUpdate = true;
      for (let i = 0; i < RN; i++) { rp[i * 3 + 1] += rv[i] * dt; rp[i * 3] += Math.sin(t * .4 + i) * .01; if (rp[i * 3 + 1] > 95) rp[i * 3 + 1] = 1; }
      rising.g.attributes.position.needsUpdate = true;
      near.forEach(g => { g.position.y += g.userData.v * dt; g.position.x += Math.sin(t * .5 + g.userData.p) * .006; if (g.position.y > 40) g.position.y = 1; });
      cam.pos[1] = 1.5 + Math.sin(t * .9) * .03; cam.pos[0] = Math.sin(t * .4) * .08; boat.position.y = Math.sin(t * .9) * .03;
    },
    dispose() { scene.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); }); glow.dispose(); }
  };
});