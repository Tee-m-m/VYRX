/* Scene 4: Ocean Voyage. */
VYRX3D.register("ocean", function (THREE) {
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x03283a); scene.fog = new THREE.FogExp2(0x04384a, .028);
  const camera = new THREE.PerspectiveCamera(64, innerWidth / innerHeight, .1, 300), r = VX.rng(31);
  const glow = VX.glow("rgba(255,255,255,1)", "rgba(255,255,255,0)");
  const mk = (g, c) => new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: c }));
  const add = (m, x, y, z) => { m.position.set(x, y, z); scene.add(m); return m; };
  const spr = (c, s, op, fog) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: c, transparent: true, opacity: op || 1, depthWrite: false, blending: THREE.AdditiveBlending, fog: fog !== false })); m.scale.set(s, s, 1); return m; };
  const L = 200, items = [], strands = [], jellies = []; let travel = 0;
  const place = (o, base) => { scene.add(o); items.push({ o, base }); };

  const bed = mk(new THREE.PlaneGeometry(500, 700), 0x0a3a40); bed.rotation.x = -Math.PI / 2; add(bed, 0, -14, -200);
  add(spr(0x6fe3ff, 600, .35, false), 0, 40, -120).scale.set(600, 200, 1);
  for (let i = 0; i < 40; i++) {                                    
    const g = new THREE.Group();
    for (let k = 0; k < 3; k++) {
      const h = 10 + r() * 9, geo = new THREE.CylinderGeometry(.06, .16, h, 5); geo.translate(0, h / 2, 0);
      const s = mk(geo, 0x0f6b43); s.position.set((k - 1) * .9 + r() * .4, -14, r() * .8); s.userData.p = r() * 6; g.add(s); strands.push(s);
    }
    g.position.x = (r() < .5 ? -1 : 1) * (4 + r() * 26); place(g, i * 5 + r() * 3);
  }
  for (let i = 0; i < 26; i++) { const rk = mk(new THREE.SphereGeometry(1, 6, 5), 0x0b2f36); rk.scale.set(1.5 + r() * 2.5, 1 + r() * 1.5, 1.5 + r() * 2); rk.position.set((r() < .5 ? -1 : 1) * (3 + r() * 30), -13.5, 0); place(rk, i * 7.7); }
  const sc = document.createElement("canvas"); sc.width = 32; sc.height = 256; const sx = sc.getContext("2d"), sgd = sx.createLinearGradient(0, 0, 0, 256);
  sgd.addColorStop(0, "rgba(190,255,255,.55)"); sgd.addColorStop(1, "rgba(190,255,255,0)"); sx.fillStyle = sgd; sx.fillRect(0, 0, 32, 256);
  const shaftTex = new THREE.CanvasTexture(sc);
  for (let i = 0; i < 8; i++) {                                        /* light shafts from the surface */
    const s = new THREE.Mesh(new THREE.PlaneGeometry(6 + r() * 8, 60), new THREE.MeshBasicMaterial({ map: shaftTex, transparent: true, opacity: .5, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
    s.position.set(-30 + r() * 60, 12, 0); s.rotation.z = .28; place(s, i * 25);
  }
  for (let i = 0; i < 10; i++) {                                       /* jellyfish */
    const g = new THREE.Group(), c = i % 2 ? 0xff6ad5 : 0x6ad8ff;
    const dome = new THREE.Mesh(new THREE.SphereGeometry(.9, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: .5, blending: THREE.AdditiveBlending, depthWrite: false }));
    g.add(dome, spr(c, 4, .5));
    for (let k = 0; k < 4; k++) { const t = mk(new THREE.CylinderGeometry(.025, .01, 2.6, 4), c); t.position.set(Math.cos(k * 1.57) * .4, -1.3, Math.sin(k * 1.57) * .4); g.add(t); }
    g.userData = { dome, y: -2 + r() * 10, p: r() * 6 }; g.position.x = (r() < .5 ? -1 : 1) * (3 + r() * 12); place(g, i * 20 + r() * 8); jellies.push(g);
  }
  const SC = 3, FN = 36, fp = new Float32Array(SC * FN * 3), off = [];
  for (let i = 0; i < SC * FN; i++) off.push([(r() - .5) * 7, (r() - .5) * 3, (r() - .5) * 8, r() * 6]);
  const fg = new THREE.BufferGeometry(); fg.setAttribute("position", new THREE.BufferAttribute(fp, 3));
  const fish = new THREE.Points(fg, new THREE.PointsMaterial({ color: 0xcfeeff, size: .5, map: glow, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); fish.frustumCulled = false; scene.add(fish);
  const BN = 150, bp = new Float32Array(BN * 3), bv = [];
  for (let i = 0; i < BN; i++) { bp.set([(r() - .5) * 14, -8 + r() * 18, 4 - r() * 34], i * 3); bv.push(1.2 + r() * 1.5); }
  const bg = new THREE.BufferGeometry(); bg.setAttribute("position", new THREE.BufferAttribute(bp, 3));
  const bubbles = new THREE.Points(bg, new THREE.PointsMaterial({ color: 0xd8fbff, size: .22, map: glow, transparent: true, opacity: .8, depthWrite: false, blending: THREE.AdditiveBlending })); bubbles.frustumCulled = false; scene.add(bubbles);
  const whale = new THREE.Group(), wc = 0x0c3b50;
  const body = mk(new THREE.SphereGeometry(1, 14, 10), wc); body.scale.set(14, 3.4, 3.6);
  const tail = new THREE.Group(); const tb = mk(new THREE.SphereGeometry(1, 10, 8), wc); tb.scale.set(6, 1.5, 1.5); tail.add(tb);
  const fl = mk(new THREE.ConeGeometry(2.6, 5, 3), wc); fl.rotation.x = Math.PI / 2; fl.position.x = 6; tail.add(fl); tail.position.x = 13;
  const fin = mk(new THREE.ConeGeometry(1, 5, 4), wc); fin.rotation.z = 1.9; fin.position.set(-3, -2.6, 2.6);
  whale.add(body, tail, fin); add(whale, 60, 5, -42);

  const cam = { pos: [0, 0, 6], target: [0, -.5, -30], amp: [1.4, .9] };
  return {
    scene, camera, cam,
    update(t, dt) {
      travel += 6 * dt;
      items.forEach(it => { it.o.position.z = -((((it.base - travel) % L) + L) % L) + 6; });
      strands.forEach(s => { s.rotation.z = Math.sin(t * .8 + s.userData.p) * .12; s.rotation.x = Math.cos(t * .6 + s.userData.p) * .08; });
      jellies.forEach(g => { const u = g.userData; g.position.y = u.y + Math.sin(t * .5 + u.p) * 1.2; u.dome.scale.y = 1 + .18 * Math.sin(t * 2 + u.p); });
      for (let k = 0; k < SC; k++) {
        const cx = (k - 1) * 11 + Math.sin(t * .3 + k * 2) * 7, cy = 1 + k * 3 + Math.sin(t * .2 + k) * 2, cz = -35 - k * 28 + Math.sin(t * .15 + k) * 14;
        for (let f = 0; f < FN; f++) { const o = off[k * FN + f]; fp.set([cx + o[0] + Math.sin(t * 3 + o[3]) * .25, cy + o[1] + Math.cos(t * 2.4 + o[3]) * .2, cz + o[2]], (k * FN + f) * 3); }
      }
      fg.attributes.position.needsUpdate = true;
      for (let i = 0; i < BN; i++) { bp[i * 3 + 1] += bv[i] * dt; bp[i * 3] += Math.sin(t + i) * .004; if (bp[i * 3 + 1] > 12) bp[i * 3 + 1] = -8; }
      bg.attributes.position.needsUpdate = true;
      whale.position.x = 70 - ((t * 1.6) % 150); tail.rotation.z = Math.sin(t * 1.2) * .22;
      cam.pos[1] = Math.sin(t * .6) * .25; cam.pos[0] = Math.sin(t * .35) * .3;
    },
    dispose() { scene.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); }); glow.dispose(); shaftTex.dispose(); }
  };
});