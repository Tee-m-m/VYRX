/* Scene 5: Window Seat. */
VYRX3D.register("window", function (THREE) {
  const FOG = new THREE.Color(0x0c0818), scene = new THREE.Scene(); scene.background = FOG.clone();
  const camera = new THREE.PerspectiveCamera(60, innerWidth / innerHeight, .1, 900), r = VX.rng(21);
  const glow = VX.glow("rgba(255,255,255,1)", "rgba(255,255,255,0)");
  const mk = (g, c) => new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: c }));
  const add = (m, x, y, z) => { m.position.set(x, y, z); scene.add(m); return m; };

  /* the skyline across the water */
  const boxes = [];
  for (let z = -45; z > -260; z -= 9 + r() * 8) for (let x = -170 + r() * 10; x < 170; x += 11 + r() * 9)
    boxes.push([x, 18 + r() * r() * 125 + (z < -140 ? 20 : 0), z, 7 + r() * 7, 7 + r() * 7]);
  boxes.push([-18, 128, -88, 12, 12], [-18, 150, -88, 8, 8], [-18, 164, -88, 4.5, 4.5]);
  const city = VX.buildings(boxes, FOG, .0065); scene.add(city);
  add(mk(new THREE.ConeGeometry(.9, 24, 6), 0x151225), -18, 188, -88);
  const ground = mk(new THREE.PlaneGeometry(900, 900), 0x05050b); ground.rotation.x = -Math.PI / 2; scene.add(ground);
  const sp = []; for (let z = -30; z > -250; z -= 10) for (let x = -160; x < 160; x += 10) if (r() > .25) sp.push(x, .5, z);
  const sg = new THREE.BufferGeometry(); sg.setAttribute("position", new THREE.BufferAttribute(new Float32Array(sp), 3));
  scene.add(new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xffb35a, size: 3, map: glow, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })));
  const haze = new THREE.Sprite(new THREE.SpriteMaterial({ map: VX.glow("rgba(255,110,80,.5)", "rgba(110,40,120,0)"), fog: false, depthWrite: false, transparent: true }));
  haze.scale.set(800, 220, 1); add(haze, 0, 25, -300);

  /* the room */
  const W = 10, X0 = 4.5, Y0 = 35.5, Y1 = 41.5, wallC = 0x08080e;
  add(mk(new THREE.BoxGeometry(60, 40, .5), wallC), -X0 - 30, 38, 10);
  add(mk(new THREE.BoxGeometry(60, 40, .5), wallC), X0 + 30, 38, 10);
  add(mk(new THREE.BoxGeometry(W, 30, .5), wallC), 0, Y1 + 15, 10);
  add(mk(new THREE.BoxGeometry(W, 30, .5), wallC), 0, Y0 - 15, 10);
  const bar = (w, h, x, y) => add(mk(new THREE.BoxGeometry(w, h, .35), 0x15131c), x, y, 9.9);
  bar(W, .22, 0, Y0 + .11); bar(W, .22, 0, Y1 - .11); bar(.22, Y1 - Y0, -X0 + .11, 38.5); bar(.22, Y1 - Y0, X0 - .11, 38.5);
  bar(.16, Y1 - Y0, 0, 38.5); bar(W, .16, 0, 38.8);
  add(mk(new THREE.BoxGeometry(W + 1.4, .3, 1.6), 0x0e0d14), 0, Y0 - .1, 9.2);
  const lamp = new THREE.Sprite(new THREE.SpriteMaterial({ map: VX.glow("rgba(255,170,90,.8)", "rgba(255,120,40,0)"), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  lamp.scale.set(9, 9, 1); add(lamp, 6.5, 35.5, 9.6);

  /* rain outside, and drops sliding on the glass */
  const rain = VX.rain(scene, { n: 700, box: [-40, 40, 0, 70, -120, 9], speed: 34, len: 1.6, slant: .1, color: 0xa8b8d0, opacity: .3 });
  const D = 140, dp = new Float32Array(D * 3), dv = [];
  for (let i = 0; i < D; i++) { dp.set([-X0 + r() * W, Y0 + r() * (Y1 - Y0), 9.7], i * 3); dv.push(r() > .7 ? .25 + r() * .5 : 0); }
  const dg = new THREE.BufferGeometry(); dg.setAttribute("position", new THREE.BufferAttribute(dp, 3));
  scene.add(new THREE.Points(dg, new THREE.PointsMaterial({ color: 0xcfe0ff, size: .13, map: glow, transparent: true, opacity: .8, depthWrite: false, blending: THREE.AdditiveBlending })));

  return {
    scene, camera,
    cam: { pos: [0, 38.4, 16], target: [0, 34.5, -60], amp: [3.2, 2] },
    update(t, dt) {
      city.material.uniforms.t.value = t; rain(dt);
      for (let i = 0; i < D; i++) if (dv[i]) { dp[i * 3 + 1] -= dv[i] * dt; if (dp[i * 3 + 1] < Y0 + .2) { dp[i * 3 + 1] = Y1 - .2; dp[i * 3] = -X0 + 1 + r() * (W - 2); } }
      dg.attributes.position.needsUpdate = true;
      lamp.material.opacity = .85 + .1 * Math.sin(t * 1.3);
    },
    dispose() { scene.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); }); glow.dispose(); }
  };
});

