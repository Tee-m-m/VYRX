/* Scene 9: Night Trains. */
VYRX3D.register("train", function (THREE) {
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x070b16); scene.fog = new THREE.FogExp2(0x0a1020, .011);
  const camera = new THREE.PerspectiveCamera(60, innerWidth / innerHeight, .1, 500), r = VX.rng(12);
  const glow = VX.glow("rgba(255,255,255,1)", "rgba(255,255,255,0)");
  const mk = (g, c) => new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: c }));
  const add = (m, x, y, z) => { m.position.set(x, y, z); scene.add(m); return m; };
  const spr = (c, s, op, fog) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: c, transparent: true, opacity: op || 1, depthWrite: false, blending: THREE.AdditiveBlending, fog: fog !== false })); m.scale.set(s, s, 1); return m; };

  /* sky and ground */
  add(spr(0xfff2d0, 24, 1, false), 36, 28, -130);
  const sp = new Float32Array(700 * 3);
  for (let i = 0; i < 700; i++) { const a = r() * 3.14, e = .15 + r() * 1; sp.set([Math.cos(a) * 300 * (r() > .5 ? 1 : -1), 12 + Math.sin(e) * 160, -90 - r() * 200], i * 3); }
  const sg = new THREE.BufferGeometry(); sg.setAttribute("position", new THREE.BufferAttribute(sp, 3));
  scene.add(new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xcfd8ff, size: 1.5, sizeAttenuation: false, fog: false })));
  const gr = mk(new THREE.PlaneGeometry(600, 400), 0x04070a); gr.rotation.x = -Math.PI / 2; add(gr, 0, 0, -120);

  const items = []; let travel = 0;
  const place = (o, z, base, L, v) => { o.position.z = z; scene.add(o); items.push({ o, base, L, v }); };
  for (let i = 0; i < 3; i++) {                                     /* telegraph poles, close and fast */
    const g = new THREE.Group(); const p = mk(new THREE.BoxGeometry(.13, 7, .13), 0x07090e); p.position.y = 3.5; g.add(p);
    const b = mk(new THREE.BoxGeometry(1.7, .1, .1), 0x07090e); b.position.y = 6.4; g.add(b); place(g, -5, i * 20, 60, 22);
  }
  for (let i = 0; i < 10; i++) { const t = mk(new THREE.SphereGeometry(1, 7, 5), 0x050a0b); t.scale.set(1.5 + r(), 2.5 + r() * 2.5, 1.5); t.position.y = t.scale.y * .8; place(t, -9, i * 9 + r() * 3, 90, 12); }
  for (let i = 0; i < 14; i++) { const t = mk(new THREE.SphereGeometry(1, 7, 5), 0x060b10); t.scale.set(3 + r() * 2, 4 + r() * 4, 3); t.position.y = t.scale.y * .7; place(t, -26, i * 10.7 + r() * 4, 150, 4.4); }
  for (let i = 0; i < 6; i++) {                                     /* distant villages */
    const n = 14, p = new Float32Array(n * 3); for (let k = 0; k < n; k++) p.set([r() * 12, .6 + r() * 3, r() * 5], k * 3);
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(p, 3));
    place(new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffbe70, size: 2.6, map: glow, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })), -60, i * 40, 240, 1.8);
  }
  for (let i = 0; i < 5; i++) { const h = mk(new THREE.ConeGeometry(48, 24 + r() * 14, 6), 0x070a12); h.position.y = 10; place(h, -115, i * 64, 320, 1); }

  /* the compartment */
  const X0 = 2.4, Y0 = 1.15, Y1 = 3, wc = 0x0b0912;
  add(mk(new THREE.BoxGeometry(20, 8, .4), wc), -X0 - 10, 4, -3); add(mk(new THREE.BoxGeometry(20, 8, .4), wc), X0 + 10, 4, -3);
  add(mk(new THREE.BoxGeometry(2 * X0, 5, .4), wc), 0, Y1 + 2.5, -3); add(mk(new THREE.BoxGeometry(2 * X0, Y0, .4), wc), 0, Y0 / 2, -3);
  const bar = (w, h, x, y) => add(mk(new THREE.BoxGeometry(w, h, .25), 0x1a1620), x, y, -2.9);
  bar(2 * X0, .16, 0, Y0 + .08); bar(2 * X0, .16, 0, Y1 - .08); bar(.16, Y1 - Y0, -X0 + .08, 2.07); bar(.16, Y1 - Y0, X0 - .08, 2.07);
  add(mk(new THREE.BoxGeometry(4.4, .07, 1.3), 0x15101a), 0, .82, -2.3);
  add(mk(new THREE.BoxGeometry(1.3, 1.2, .7), 0x14101a), -3.7, 1.1, 0); add(mk(new THREE.BoxGeometry(1.3, 1.2, .7), 0x14101a), 3.7, 1.1, 0);
  add(mk(new THREE.CylinderGeometry(.09, .07, .12, 10), 0x6b6256), -.7, .92, -2.2);
  add(mk(new THREE.CylinderGeometry(.05, .08, .22, 8), 0x2a2030), 1.4, .97, -2.5);
  const lamp = add(spr(0xffb070, 3.4, .9), 1.4, 1.25, -2.5); add(spr(0xffb070, 1.8, .22, false), 1.3, 2.1, -2.85);

  const cam = { pos: [0, 1.55, 1.6], target: [0, 1.9, -10], amp: [1.6, .9] };
  return {
    scene, camera, cam,
    update(t, dt) {
      travel += 1.0 * dt;
      items.forEach(it => { it.o.position.x = ((((it.base - travel * it.v * 22) % it.L) + it.L) % it.L) - it.L / 2; });
      cam.pos[0] = Math.sin(t * .7) * .04; cam.pos[1] = 1.55 + Math.sin(t * 9.3) * .006 + Math.sin(t * 2.1) * .01;
      lamp.material.opacity = .85 + .08 * Math.sin(t * 1.7);
    },
    dispose() { scene.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); }); glow.dispose(); }
  };
});