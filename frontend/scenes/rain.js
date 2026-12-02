/* Scene 2: Rainy Path. A lonely evening walk. */
VYRX3D.register("rain", function (THREE) {
  const BG = new THREE.Color(0x0a1019), FLASH = new THREE.Color(0x6a7a96), tmp = new THREE.Color();
  const scene = new THREE.Scene(); scene.background = BG.clone(); scene.fog = new THREE.FogExp2(0x0a1019, .034);
  const camera = new THREE.PerspectiveCamera(62, innerWidth / innerHeight, .1, 200), r = VX.rng(3);
  const glow = VX.glow("rgba(255,255,255,1)", "rgba(255,255,255,0)");
  const mk = (g, c) => new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: c }));
  const flat = (w, h, c, y, z) => { const m = mk(new THREE.PlaneGeometry(w, h), c); m.rotation.x = -Math.PI / 2; m.position.set(0, y, z); scene.add(m); return m; };
  flat(300, 300, 0x060a0c, -.02, -80); flat(5, 300, 0x121a24, 0, -80); flat(.25, 300, 0x1c2836, .01, -80).position.x = -2.6;
  flat(.25, 300, 0x1c2836, .01, -80).position.x = 2.6;

  /* things that stream past as you walk: lamps and trees, recycled over a 120 m loop */
  const L = 120, items = [], lampGlows = [];
  function place(o, base) { scene.add(o); items.push({ o, base }); }
  for (let i = 0; i < 8; i++) {
    const side = i % 2 ? 1 : -1, g = new THREE.Group();
    const pole = mk(new THREE.CylinderGeometry(.05, .07, 4.6, 6), 0x0d1218); pole.position.y = 2.3; g.add(pole);
    const head = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: 0xffc27a, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    head.position.y = 4.7; head.scale.set(3.4, 3.4, 1); g.add(head); lampGlows.push(head);
    const pool = new THREE.Mesh(new THREE.CircleGeometry(3.6, 24), new THREE.MeshBasicMaterial({ map: glow, color: 0xffb060, transparent: true, opacity: .5, depthWrite: false, blending: THREE.AdditiveBlending }));
    pool.rotation.x = -Math.PI / 2; pool.position.set(-side * 2.6, .03, 0); g.add(pool);
    g.position.x = side * 3.4; place(g, i * 15);
  }
  for (let i = 0; i < 28; i++) {
    const side = i % 2 ? 1 : -1, t = mk(new THREE.SphereGeometry(1, 8, 6), 0x0b1411);
    t.scale.set(1.6 + r(), 3 + r() * 2.5, 1.6 + r()); t.position.set(side * (5.5 + r() * 4), t.scale.y * .9, 0); place(t, i * 4.3 + r() * 2);
  }
 
  const fig = new THREE.Group();
  const body = mk(new THREE.CylinderGeometry(.22, .3, 1.5, 8), 0x0a0d12); body.position.y = .85; fig.add(body);
  const umb = mk(new THREE.ConeGeometry(.7, .35, 12), 0x2a3d4a); umb.position.y = 1.95; fig.add(umb);
  fig.position.set(0, 0, -20); scene.add(fig);

  const rain = VX.rain(scene, { n: 1100, box: [-14, 14, 0, 16, -50, 8], speed: 22, len: .9, slant: .12, color: 0x9fb4c8, opacity: .42 });
  let travel = 0, nextFlash = 5, fl = 0;
  const cam = { pos: [0, 1.7, 6], target: [0, 2, -30], amp: [.9, .5] };
  return {
    scene, camera, cam,
    update(t, dt) {
      travel += 1.6 * dt; rain(dt);
      items.forEach(it => { it.o.position.z = -((((it.base - travel) % L) + L) % L) + 8; });
      lampGlows.forEach((g, i) => { g.material.opacity = .85 + .15 * Math.sin(t * 2 + i * 3) - (Math.sin(t * 9 + i) > .985 ? .4 : 0); });
      fig.position.x = Math.sin(t * .3) * .7; fig.position.y = Math.abs(Math.sin(t * 3.2)) * .04;
      cam.pos[1] = 1.7 + Math.sin(t * 3.2) * .025;
      if (t > nextFlash) { fl = 1; nextFlash = t + 6 + Math.random() * 9; }
      fl = Math.max(0, fl - dt * 3.2);
      const k = fl * fl * .55; tmp.copy(BG).lerp(FLASH, k); scene.background.copy(tmp); scene.fog.color.copy(tmp);
    },
    dispose() { scene.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); }); glow.dispose(); }
  };
});