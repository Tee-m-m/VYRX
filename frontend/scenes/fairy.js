/* Scene 3: Fairy Garden. */
VYRX3D.register("fairy", function (THREE) {
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x090b22); scene.fog = new THREE.FogExp2(0x160c34, .02);
  const camera = new THREE.PerspectiveCamera(64, innerWidth / innerHeight, .1, 400), r = VX.rng(51);
  const glow = VX.glow("rgba(255,255,255,1)", "rgba(255,255,255,0)");
  const mk = (g, c) => new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: c }));
  const add = (m, x, y, z) => { m.position.set(x, y, z); scene.add(m); return m; };
  const spr = (c, s, op, fog) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: c, transparent: true, opacity: op || 1, depthWrite: false, blending: THREE.AdditiveBlending, fog: fog !== false })); m.scale.set(s, s, 1); return m; };
  const pts = (arr, color, size, vc) => { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(arr, 3)); const p = new THREE.Points(g, new THREE.PointsMaterial({ color, size, map: glow, vertexColors: !!vc, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); p.frustumCulled = false; scene.add(p); return { p, g }; };
  const MOON = [-40, 70, -260], PAL = [0xff6ad5, 0x6ad8ff, 0xa86aff, 0xffd98a];
  const L = 200, items = [], ponds = []; let travel = 0;
  const place = (o, base) => { scene.add(o); items.push({ o, base }); };

  add(spr(0xd8ccff, 110, 1, false), MOON[0], MOON[1], MOON[2]); add(spr(0x7a4cd0, 700, .35, false), 0, 50, -270).scale.set(700, 240, 1);
  const ground = mk(new THREE.PlaneGeometry(500, 700), 0x0a1018); ground.rotation.x = -Math.PI / 2; add(ground, 0, -.02, -200);
  for (let i = 0; i < 60; i++) {     /* glowing stepping stones */
    const g = new THREE.Group(), st = mk(new THREE.CircleGeometry(.45, 12), 0x6e62c8); st.rotation.x = -Math.PI / 2; st.position.y = .03;
    const gl = spr(0x9a8cff, 1.8, .55); gl.position.y = .12; g.add(st, gl); g.position.x = (i % 2 * 2 - 1) * .45; place(g, i * 3.33);
  }
  for (let i = 0; i < 40; i++) {      /* glowing mushrooms */
    const c = PAL[i % 3], g = new THREE.Group();
    const st = mk(new THREE.CylinderGeometry(.06, .09, .5, 6), 0xcfc6e8); st.position.y = .25;
    const cap = mk(new THREE.SphereGeometry(.34, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), c); cap.position.y = .5;
    const gl = spr(c, 2); gl.position.y = .6; g.add(st, cap, gl); g.scale.setScalar(.7 + r() * 1.6);
    g.position.x = (r() < .5 ? -1 : 1) * (1.4 + r() * 7); place(g, i * 5 + r() * 3);
  }
  for (let i = 0; i < 40; i++) {      /* bell flowers */
    const c = PAL[(i + 1) % 4], g = new THREE.Group();
    const st = mk(new THREE.CylinderGeometry(.02, .03, 1.2, 4), 0x1d5a4a); st.position.y = .6;
    const bell = mk(new THREE.ConeGeometry(.18, .35, 6), c); bell.rotation.x = Math.PI; bell.position.y = 1.25;
    const gl = spr(c, 1.5, .8); gl.position.y = 1.2; g.add(st, bell, gl); g.scale.setScalar(.8 + r() * 1.2);
    g.position.x = (r() < .5 ? -1 : 1) * (1.2 + r() * 6); place(g, i * 5 + 2.5 + r() * 2);
  }
  for (let i = 0; i < 30; i++) {     /* trees with lights in the canopy */
    const g = new THREE.Group(), tr = mk(new THREE.CylinderGeometry(.55, .9, 10, 7), 0x110c1c); tr.position.y = 5; g.add(tr);
    for (let k = 0; k < 3; k++) { const c = mk(new THREE.SphereGeometry(3 + r() * 1.5, 8, 6), 0x0b0a1c); c.position.set((r() - .5) * 4, 11 + r() * 2, (r() - .5) * 4); g.add(c); }
    for (let k = 0; k < 6; k++) { const s = spr(PAL[Math.floor(r() * 4)], 1.3, .9); s.position.set((r() - .5) * 7, 9 + r() * 5, (r() - .5) * 7); g.add(s); }
    g.position.x = (i % 2 ? 1 : -1) * (8 + r() * 12); place(g, i * 6.7 + r() * 3);
  }
  for (let i = 0; i < 2; i++) {      /* moonlit ponds */
    const w = VX.water({ w: 16, l: 40, x: -11, y: .03, z: 0, deep: 0x050a20, horizon: 0x3a3a9a, glintC: 0xd8ccff, glintPos: MOON, fogC: 0x160c34, fogD: .02 });
    ponds.push(w); place(w, i * 100 + 30);
  }
  for (let i = 0; i < 14; i++) { const m = spr(0x8fb0d8, 16, .1); m.scale.set(16, 5, 1); m.position.set((r() - .5) * 20, 1.2, 0); place(m, i * 14); }
  const giant = new THREE.Group();   /* the great glowing tree far ahead */
  const gt = mk(new THREE.CylinderGeometry(6, 9, 70, 8), 0x0b0a1c); gt.position.y = 35; giant.add(gt);
  const crown = mk(new THREE.SphereGeometry(34, 12, 8), 0x0a0a1e); crown.position.y = 85; giant.add(crown);
  for (let i = 0; i < 90; i++) { const s = spr(PAL[Math.floor(r() * 4)], 4 + r() * 3, .9, false); s.position.set((r() - .5) * 60, 85 + (r() - .5) * 50, 20 + (r() - .3) * 26); giant.add(s); }
  const halo = spr(0xa86aff, 170, .35, false); halo.position.set(0, 85, 14); giant.add(halo); giant.position.set(0, 0, -170); scene.add(giant);

  const FF = 240, fb = [], fp = new Float32Array(FF * 3); for (let i = 0; i < FF; i++) fb.push([(r() - .5) * 26, .3 + r() * 5, 4 - r() * 52, r() * 6]);
  const fA = pts(fp, 0xd8ff9a, .42), fB = pts(new Float32Array(fp.length), 0xffe08a, .42);
  const MN = 160, mp = new Float32Array(MN * 3), mv = []; for (let i = 0; i < MN; i++) { mp.set([(r() - .5) * 24, r() * 14, 4 - r() * 50], i * 3); mv.push(.15 + r() * .35); }
  const motes = pts(mp, 0xd0b8ff, .22);
  const FR = 6, H = 16, tp = new Float32Array(FR * H * 3), tc = new Float32Array(FR * H * 3), heads = [];
  const fpos = (t, k) => [Math.sin(t * .5 + k * 1.7) * 4.5 + Math.cos(t * .31 + k) * 1.5, 2 + Math.sin(t * .8 + k * 2.3) * 1.2 + Math.sin(t * 1.7 + k) * .3, -8 - k * 4 + Math.sin(t * .4 + k * 1.3) * 3];
  for (let k = 0; k < FR; k++) { const c = new THREE.Color(PAL[k % 4]); for (let j = 0; j < H; j++) tc.set([c.r * (1 - j / H), c.g * (1 - j / H), c.b * (1 - j / H)], (k * H + j) * 3); const h = spr(PAL[k % 4], 1.8); scene.add(h); heads.push(h); }
  const trail = pts(tp, 0xffffff, .5, true); trail.g.setAttribute("color", new THREE.BufferAttribute(tc, 3));

  const cam = { pos: [0, 1.6, 4], target: [0, 2.4, -30], amp: [1.1, .6] };
  return {
    scene, camera, cam,
    update(t, dt) {
      travel += 1.4 * dt; ponds.forEach(w => w.material.uniforms.t.value = t);
      items.forEach(it => { it.o.position.z = -((((it.base - travel) % L) + L) % L) + 8; });
      fb.forEach((b, i) => fp.set([b[0] + Math.sin(t * .5 + b[3]) * 1.2, b[1] + Math.sin(t * .8 + b[3] * 2) * .5, b[2] + Math.cos(t * .4 + b[3]) * 1.2], i * 3));
      fB.g.attributes.position.array.set(fp); fA.g.attributes.position.needsUpdate = true; fB.g.attributes.position.needsUpdate = true;
      fA.p.material.opacity = .5 + .5 * Math.sin(t * 2.1); fB.p.material.opacity = .5 + .5 * Math.sin(t * 2.1 + 3.1);
      for (let i = 0; i < MN; i++) { mp[i * 3 + 1] += mv[i] * dt; if (mp[i * 3 + 1] > 14) mp[i * 3 + 1] = 0; } motes.g.attributes.position.needsUpdate = true;
      for (let k = 0; k < FR; k++) { for (let j = 0; j < H; j++) tp.set(fpos(t - j * .07, k), (k * H + j) * 3); const p = fpos(t, k); heads[k].position.set(p[0], p[1], p[2]); heads[k].material.opacity = .8 + .2 * Math.sin(t * 6 + k); }
      trail.g.attributes.position.needsUpdate = true; halo.material.opacity = .3 + .08 * Math.sin(t * .7);
      cam.pos[1] = 1.6 + Math.sin(t * .6) * .05; cam.pos[0] = Math.sin(t * .3) * .12;
    },
    dispose() { scene.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); }); glow.dispose(); }
  };
});