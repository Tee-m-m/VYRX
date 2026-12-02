/* Scene 7: Beach Ride. */
VYRX3D.register("beach", function (THREE) {
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x2a1530); scene.fog = new THREE.FogExp2(0x7a3a58, .0065);
  const camera = new THREE.PerspectiveCamera(66, innerWidth / innerHeight, .1, 600), r = VX.rng(17);
  const glow = VX.glow("rgba(255,255,255,1)", "rgba(255,255,255,0)");
  const mk = (g, c) => new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: c }));
  const add = (m, x, y, z) => { m.position.set(x, y, z); scene.add(m); return m; };
  const spr = (c, s, op, fog) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: c, transparent: true, opacity: op || 1, depthWrite: false, blending: THREE.AdditiveBlending, fog: fog !== false })); m.scale.set(s, s, 1); return m; };
  const flat = (w, h, c, x, y, z) => { const m = mk(new THREE.PlaneGeometry(w, h), c); m.rotation.x = -Math.PI / 2; return add(m, x, y, z); };
  const SUN = [-70, 14, -320];

  add(spr(0xff9a4a, 150, 1, false), SUN[0], SUN[1], SUN[2]); add(spr(0xff4f8a, 700, .5, false), -40, 30, -330).scale.set(700, 160, 1);
  add(spr(0x7a4cc8, 900, .4, false), 0, 120, -340).scale.set(900, 260, 1);
  const sea = VX.water({ w: 400, l: 800, x: -208, y: -.2, z: -300, deep: 0x1a1f4a, horizon: 0xff8a70, glintC: 0xffb070, glintPos: SUN, fogC: 0x7a3a58, fogD: .0065 }); scene.add(sea);
  flat(60, 800, 0x6a4a52, 22, -.05, -300); flat(3.2, 800, 0x433a48, 0, 0, -300);
  flat(.12, 800, 0x8c7a80, -1.6, .01, -300); flat(.12, 800, 0x8c7a80, 1.6, .01, -300);

  const L = 180, items = []; let travel = 0;
  const place = (o, base) => { scene.add(o); items.push({ o, base }); };
  for (let i = 0; i < 9; i++) {                                       
    const g = new THREE.Group(), h = 6 + r() * 3, tr = mk(new THREE.CylinderGeometry(.14, .22, h, 6), 0x1a1420); tr.position.y = h / 2; tr.rotation.z = (r() - .5) * .25; g.add(tr);
    for (let k = 0; k < 7; k++) { const f = mk(new THREE.ConeGeometry(.35, 3.4, 4), 0x120f1c); f.scale.z = .25; f.position.set(Math.cos(k * .9) * 1.4, h + .2, Math.sin(k * .9) * 1.4); f.rotation.set(Math.sin(k * .9) * 1.1, 0, -Math.cos(k * .9) * 1.1); g.add(f); }
    g.position.x = 5 + r() * 9; place(g, i * 20 + r() * 6);
  }
  for (let i = 0; i < 36; i++) { const p = mk(new THREE.BoxGeometry(.13, 1.1, .13), 0x2a2030); p.position.set(-2.4, .55, 0); place(p, i * 5); }
  for (let i = 0; i < 40; i++) { const t = mk(new THREE.ConeGeometry(.4, 1.2, 5), 0x3b3a2c); t.position.set(3 + r() * 14, .5, 0); place(t, i * 4.5 + r() * 3); }
  const gulls = [];
  for (let i = 0; i < 5; i++) { const g = new THREE.Group(), a = mk(new THREE.BoxGeometry(.7, .03, .16), 0xe8d8e0), b = a.clone(); a.position.x = -.35; b.position.x = .35; g.add(a, b); g.userData = { a, b, p: r() * 6 }; g.position.set(-14 - r() * 40, 7 + r() * 8, -30 - r() * 90); scene.add(g); gulls.push(g); }

  add(mk(new THREE.BoxGeometry(.62, .03, .03), 0x0c0a10), 0, 1.02, -.42); add(mk(new THREE.BoxGeometry(.03, .22, .03), 0x0c0a10), 0, .92, -.5);
  add(mk(new THREE.CylinderGeometry(.03, .03, .12, 6), 0x1a1620), -.31, 1.02, -.42).rotation.z = Math.PI / 2; add(mk(new THREE.CylinderGeometry(.03, .03, .12, 6), 0x1a1620), .31, 1.02, -.42).rotation.z = Math.PI / 2;
  add(mk(new THREE.SphereGeometry(.035, 8, 6), 0xd8c070), .2, 1.06, -.42); add(spr(0xffe0a0, .7, .8, false), 0, .98, -.62);
  const wheel = add(mk(new THREE.TorusGeometry(.34, .018, 6, 28), 0x0c0a10), 0, .48, -.62); wheel.rotation.y = Math.PI / 2;

  const cam = { pos: [0, 1.6, 0], target: [0, 1.35, -30], amp: [.5, .3] };
  return {
    scene, camera, cam,
    update(t, dt) {
      travel += 7 * dt; sea.material.uniforms.t.value = t; wheel.rotation.z += dt * 12;
      items.forEach(it => { it.o.position.z = -((((it.base - travel) % L) + L) % L) + 6; });
      gulls.forEach(g => { const u = g.userData; u.a.rotation.z = Math.sin(t * 5 + u.p) * .5; u.b.rotation.z = -Math.sin(t * 5 + u.p) * .5; g.position.z += 2.5 * dt; if (g.position.z > 10) g.position.z = -130; g.position.y += Math.sin(t + u.p) * .01; });
      cam.pos[1] = 1.6 + Math.sin(t * 7) * .012; cam.pos[0] = Math.sin(t * .5) * .06;
    },
    dispose() { scene.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); }); glow.dispose(); }
  };
});