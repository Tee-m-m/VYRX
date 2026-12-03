/* Scene 8: The Great Hall. */
VYRX3D.register("hall", function (THREE) {
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x07060a); scene.fog = new THREE.FogExp2(0x0c0806, .016);
  const camera = new THREE.PerspectiveCamera(64, innerWidth / innerHeight, .1, 300), r = VX.rng(61);
  const glow = VX.glow("rgba(255,255,255,1)", "rgba(255,255,255,0)");
  const mk = (g, c) => new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide }));
  const add = (m, x, y, z) => { m.position.set(x, y, z); scene.add(m); return m; };
  const spr = (c, s, op, fog) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: c, transparent: true, opacity: op || 1, depthWrite: false, blending: THREE.AdditiveBlending, fog: fog !== false })); m.scale.set(s, s, 1); return m; };
  const pts = (arr, color, size) => { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(arr, 3)); const p = new THREE.Points(g, new THREE.PointsMaterial({ color, size, map: glow, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); p.frustumCulled = false; scene.add(p); return { p, g }; };
  const W = 12, Z1 = -86, H = 20, CZ = -40, LEN = 92, flick = [], shafts = [];
  const sc = document.createElement("canvas"); sc.width = 32; sc.height = 256; const sx = sc.getContext("2d"), gd = sx.createLinearGradient(0, 0, 0, 256);
  gd.addColorStop(0, "rgba(150,180,255,.6)"); gd.addColorStop(1, "rgba(150,180,255,0)"); sx.fillStyle = gd; sx.fillRect(0, 0, 32, 256); const shaftTex = new THREE.CanvasTexture(sc);

  const floor = mk(new THREE.PlaneGeometry(2 * W, LEN), 0x1a1410); floor.rotation.x = -Math.PI / 2; add(floor, 0, 0, CZ);
  const ceil = mk(new THREE.PlaneGeometry(2 * W, LEN), 0x05060d); ceil.rotation.x = Math.PI / 2; add(ceil, 0, H, CZ);
  [-1, 1].forEach(s => { const w = mk(new THREE.PlaneGeometry(LEN, H), 0x17110d); w.rotation.y = Math.PI / 2; add(w, s * W, H / 2, CZ); });
  add(mk(new THREE.PlaneGeometry(2 * W, H), 0x120d0a), 0, H / 2, Z1);
  const sp = new Float32Array(600 * 3); for (let i = 0; i < 600; i++) sp.set([(r() - .5) * 2 * W, H - .3, 4 - r() * 90], i * 3);
  pts(sp, 0xcfd8ff, .35);       /* the enchanted ceiling */
  for (let z = 0; z > -88; z -= 9) add(mk(new THREE.BoxGeometry(2 * W, .7, .7), 0x1a120c), 0, H - .5, z);

  [-1, 1].forEach(s => {        /* gothic windows, banners, torches */
    for (let k = 0; k < 8; k++) {
      const z = -6 - k * 10.5, g = new THREE.Group();
      const win = mk(new THREE.PlaneGeometry(3.4, 9), 0x4a6ad8); win.position.y = 8; g.add(win);
      const arch = mk(new THREE.CircleGeometry(1.7, 16, 0, Math.PI), 0x4a6ad8); arch.position.y = 12.5; g.add(arch);
      const m1 = mk(new THREE.BoxGeometry(.12, 11, .1), 0x15110c); m1.position.y = 9; g.add(m1);
      [6, 9.4].forEach(y => { const b = mk(new THREE.BoxGeometry(3.4, .12, .1), 0x15110c); b.position.y = y; g.add(b); });
      const gl = spr(0x7a9cff, 11, .3); gl.position.set(0, 9, .5); g.add(gl);
      g.position.set(s * (W - .1), 0, z); g.rotation.y = -s * Math.PI / 2; scene.add(g);
      const sh = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 15), new THREE.MeshBasicMaterial({ map: shaftTex, transparent: true, opacity: .2, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
      sh.position.set(s * (W - 4), 6, z); sh.rotation.z = s * .55; scene.add(sh); shafts.push(sh);
      if (k < 7) {
        const bz = z - 5.25, ban = mk(new THREE.PlaneGeometry(2.2, 7), [0x7a1420, 0x1c3a6a, 0x1f5a34, 0xa07a1c][(k + (s > 0 ? 2 : 0)) % 4]);
        ban.position.set(s * (W - .15), 13.5, bz); ban.rotation.y = -s * Math.PI / 2; scene.add(ban);
        add(mk(new THREE.BoxGeometry(.3, .5, .3), 0x201810), s * (W - .3), 5, bz);
        const f = spr(0xff9a3a, 2.4, 1); f.position.set(s * (W - .6), 5.5, bz); scene.add(f); const h = spr(0xff8a30, 8, .3); h.position.copy(f.position); scene.add(h); flick.push(f, h);
      }
    }
  });
  const fp = [];    /* four long tables with candles */
  [-7.2, -2.4, 2.4, 7.2].forEach(x => {
    add(mk(new THREE.BoxGeometry(1.9, .12, 78), 0x3a2518), x, 1.05, -40);
    [-1.5, 1.5].forEach(o => add(mk(new THREE.BoxGeometry(.5, .5, 78), 0x2a1a10), x + o, .5, -40));
    for (let z = -2; z > -78; z -= 4.5) fp.push(x, 1.45, z);
  });
  const tableFlames = pts(new Float32Array(fp), 0xffc070, .8);
  add(mk(new THREE.BoxGeometry(2 * W, .6, 7), 0x241a12), 0, .3, -82); add(mk(new THREE.BoxGeometry(16, .12, 1.3), 0x3a2518), 0, 1.65, -82);
  add(mk(new THREE.PlaneGeometry(8, 15), 0x3a58c8), 0, 9.5, Z1 + .1); add(mk(new THREE.CircleGeometry(4, 20, 0, Math.PI), 0x3a58c8), 0, 17, Z1 + .1);
  add(mk(new THREE.BoxGeometry(.18, 16, .1), 0x15110c), 0, 10, Z1 + .15); [7, 12].forEach(y => add(mk(new THREE.BoxGeometry(8, .18, .1), 0x15110c), 0, y, Z1 + .15));
  add(spr(0x6a8cff, 34, .4, false), 0, 11, Z1 + 1.5);

  const N = 170, cb = [], cm = new THREE.InstancedMesh(new THREE.CylinderGeometry(.07, .07, .55, 6), new THREE.MeshBasicMaterial({ color: 0xe8dcc0 }), N), m4 = new THREE.Matrix4(), cf = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) cb.push([(r() - .5) * 2 * (W - 1), 7 + r() * 10, 3 - r() * 80, r() * 6]);
  cm.frustumCulled = false; scene.add(cm); const flames = pts(cf, 0xffc070, .6);

  const cam = { pos: [0, 2.3, 5], target: [0, 6, -50], amp: [1.4, .8] };
  return {
    scene, camera, cam,
    update(t) {
      for (let i = 0; i < N; i++) {
        const b = cb[i], y = b[1] + Math.sin(t * .6 + b[3]) * .45, x = b[0] + Math.sin(t * .3 + b[3]) * .3;
        m4.makeTranslation(x, y, b[2]); cm.setMatrixAt(i, m4); cf.set([x, y + .38, b[2]], i * 3);
      }
      cm.instanceMatrix.needsUpdate = true; flames.g.attributes.position.needsUpdate = true;
      flames.p.material.opacity = .8 + .2 * Math.sin(t * 9); tableFlames.p.material.opacity = .8 + .2 * Math.sin(t * 7 + 2);
      flick.forEach((f, i) => { f.material.opacity = (i % 2 ? .3 : 1) * (.85 + .15 * Math.sin(t * 13 + i * 7) + .05 * Math.sin(t * 31 + i)); });
      shafts.forEach((s, i) => { s.material.opacity = .17 + .05 * Math.sin(t * .4 + i); });
      cam.pos[0] = Math.sin(t * .25) * .15; cam.pos[1] = 2.3 + Math.sin(t * .5) * .04;
    },
    dispose() { scene.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); }); glow.dispose(); shaftTex.dispose(); }
  };
});