/* Scene 6: Night Drive. Passenger seat on an empty highway.  */
VYRX3D.register("drive", function (THREE) {
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x0a0418); scene.fog = new THREE.FogExp2(0x1a0832, .012);
  const camera = new THREE.PerspectiveCamera(64, innerWidth / innerHeight, .1, 500), r = VX.rng(8);
  const glow = VX.glow("rgba(255,255,255,1)", "rgba(255,255,255,0)");
  const mk = (g, c) => new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: c }));
  const add = (m, x, y, z) => { m.position.set(x, y, z); scene.add(m); return m; };
  const spr = (c, s, op, fog) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: c, transparent: true, opacity: op || 1, depthWrite: false, blending: THREE.AdditiveBlending, fog: fog !== false })); m.scale.set(s, s, 1); return m; };
  const flat = (w, h, c, x, y, z) => { const m = mk(new THREE.PlaneGeometry(w, h), c); m.rotation.x = -Math.PI / 2; return add(m, x, y, z); };

  flat(400, 700, 0x07040f, 0, -.03, -250); flat(14, 700, 0x0e0a1e, 0, 0, -250);
  flat(.3, 700, 0x1fc8ff, -6.6, .01, -250); flat(.3, 700, 0xff2bd6, 6.6, .01, -250);
  const L = 240, items = []; let travel = 0;
  const place = (o, base) => { scene.add(o); items.push({ o, base }); };
  for (let i = 0; i < 30; i++) { const d = mk(new THREE.PlaneGeometry(.25, 3), 0xb8e8ff); d.rotation.x = -Math.PI / 2; d.position.y = .02; place(d, i * 8); }
  for (let i = 0; i < 12; i++) {
    const side = i % 2 ? 1 : -1, g = new THREE.Group();
    const pole = mk(new THREE.CylinderGeometry(.08, .1, 9, 6), 0x0d0c12); pole.position.y = 4.5; g.add(pole);
    const lamp = spr(side > 0 ? 0xff3fd0 : 0x22d3ff, 6); lamp.position.set(-side * 1.2, 9.1, 0); g.add(lamp);
    const pool = new THREE.Mesh(new THREE.PlaneGeometry(7, 22), new THREE.MeshBasicMaterial({ map: glow, color: side > 0 ? 0xff2bd6 : 0x1fc8ff, transparent: true, opacity: .45, depthWrite: false, blending: THREE.AdditiveBlending })); pool.rotation.x = -Math.PI / 2; pool.position.set(-side * 3.5, .05, 0); g.add(pool);
    g.position.x = side * 8; place(g, i * 20);
  }
  for (let i = 0; i < 46; i++) {
    const side = i % 2 ? 1 : -1, h = 10 + r() * 38, w = 5 + r() * 6, g = new THREE.Group();
    const b = mk(new THREE.BoxGeometry(w, h, w), 0x0a0618); b.position.y = h / 2; g.add(b);
    const col = [0xff2bd6, 0x1fc8ff, 0x9b4dff][Math.floor(r() * 3)];
    const e = mk(new THREE.BoxGeometry(.18, h, .18), col); e.position.set(-side * w / 2, h / 2, w / 2); g.add(e);
    const e2 = mk(new THREE.BoxGeometry(w, .18, .18), col); e2.position.set(0, h * (.35 + r() * .5), w / 2); g.add(e2);
    const sg = spr(col, 7 + r() * 5, .6); sg.position.set(-side * w / 2, h * (.4 + r() * .4), w / 2 + .3); g.add(sg);
    g.position.x = side * (12 + r() * 20); place(g, i * 5.2 + r() * 3);
  }
  for (let i = 0; i < 6; i++) add(mk(new THREE.BoxGeometry(18 + r() * 14, 80 + r() * 90, 18), 0x0a0618), -260 + i * 100 + r() * 40, 70, -300);
  add(spr(0xff2bd6, 520, .55, false), 0, 28, -320).scale.set(520, 110, 1); add(spr(0x2a7bff, 420, .35, false), -90, 20, -318).scale.set(420, 90, 1);
  add(spr(0xff5aa8, 120, .9, false), 40, 70, -330);
  add(flat(8, 26, 0, 0, .04, -12), 0, .04, -12).material = new THREE.MeshBasicMaterial({ map: glow, color: 0xd8c8ff, transparent: true, opacity: .3, depthWrite: false, blending: THREE.AdditiveBlending });

  /* traffic */
  const cars = [], N = 6, cp = new Float32Array((N + 1) * 6), cc = new Float32Array((N + 1) * 6);
  for (let i = 0; i < N; i++) { cars.push({ x: -3.2, z: -40 - i * 70 - r() * 40, v: 52 + r() * 14 }); cc.set([.55, .9, 1, .55, .9, 1], i * 6); }
  cc.set([1, .1, .6, 1, .1, .6], N * 6);
  const cg = new THREE.BufferGeometry(); cg.setAttribute("position", new THREE.BufferAttribute(cp, 3)); cg.setAttribute("color", new THREE.BufferAttribute(cc, 3));
  const cpts = new THREE.Points(cg, new THREE.PointsMaterial({ size: 3, map: glow, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); cpts.frustumCulled = false; scene.add(cpts);

  /* the car interior */
  add(mk(new THREE.BoxGeometry(3.6, .38, 1.3), 0x08070b), 0, .6, -1); add(mk(new THREE.BoxGeometry(2.6, .05, 3), 0x0a0910), 0, .76, -2.6);
  add(mk(new THREE.BoxGeometry(3.8, .12, 1.8), 0x06050a), 0, 1.95, -.8); add(mk(new THREE.BoxGeometry(.4, .1, .05), 0x0a0910), 0, 1.74, -.95);
  add(mk(new THREE.BoxGeometry(.14, 1.5, .16), 0x06050a), -1.3, 1.3, -1.15).rotation.z = .3;
  add(mk(new THREE.BoxGeometry(.14, 1.5, .16), 0x06050a), 1.6, 1.3, -1.15).rotation.z = -.3;
  const wheel = add(mk(new THREE.TorusGeometry(.21, .024, 8, 24), 0x050507), -.5, .86, -.6); wheel.rotation.x = -1;
  add(spr(0x58d6ff, .45, .9, false), -.78, .83, -.84); add(spr(0xff3fd0, .35, .9, false), -.32, .83, -.84);
  const scr = add(mk(new THREE.PlaneGeometry(.52, .3), 0x2a1060), .55, .84, -.9); scr.rotation.x = -.45;
  add(spr(0xb04dff, 1.4, .3, false), .55, .86, -.88);

  const cam = { pos: [.35, 1.2, 0], target: [0, 1.1, -30], amp: [.4, .25] };
  return {
    scene, camera, cam,
    update(t, dt) {
      travel += 30 * dt;
      items.forEach(it => { it.o.position.z = -((((it.base - travel) % L) + L) % L) + 6; });
      cars.forEach((c, i) => { c.z += c.v * dt; if (c.z > 8) c.z = -300; cp.set([c.x - .7, .7, c.z, c.x + .7, .7, c.z], i * 6); });
      const tz = -70 + Math.sin(t * .2) * 18; cp.set([1.5, .8, tz, 2.6, .8, tz], N * 6); cg.attributes.position.needsUpdate = true;
      cam.pos[0] = .35 + Math.sin(t * .4) * .03; cam.pos[1] = 1.2 + Math.sin(t * 15) * .004;
    },
    dispose() { scene.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); }); glow.dispose(); }
  };
});