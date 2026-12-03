/* The 3D gallery hall*/
VYRX3D.register("gallery", function (THREE) {
  const LIST = [
    { id: "city",    title: "The City",         tag: "a night that never sleeps", c: ["#2a1840", "#05060f"], ready: true },
    { id: "rain",    title: "Rainy Path",       tag: "a lonely evening walk",     c: ["#1b2433", "#0a0d14"], ready: true },
    { id: "fairy",   title: "Fairy Garden",     tag: "ethereal and mystical",     c: ["#2b1b4d", "#0d3b3b"], ready: true },
    { id: "ocean",   title: "Ocean Voyage",     tag: "beneath the surface",       c: ["#04243d", "#02101f"], ready: true },
    { id: "window",  title: "Window Seat",      tag: "New York, from above",      c: ["#2a2a3e", "#0b0b16"], ready: true },
    { id: "drive",   title: "Night Drive",      tag: "the road, unspooling",      c: ["#4a1060", "#0a0420"], ready: true },
    { id: "beach",   title: "Beach Ride",       tag: "a lonely seaside path",     c: ["#3b2a40", "#0e2a3d"], ready: true },
    { id: "hall",    title: "The Great Hall",   tag: "candlelit and ancient",     c: ["#3a2a14", "#0a0806"], ready: true },
    { id: "train",   title: "Night Train",      tag: "the world slides by",       c: ["#1d2a36", "#07090d"], ready: true },
    { id: "lantern", title: "Lantern Festival", tag: "a thousand lights rise",    c: ["#4a2f12", "#0b1830"], ready: true }
  ];
  const N = LIST.length, STEP = Math.PI * 2 / N, R = 17;
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x03030a);
  const camera = new THREE.PerspectiveCamera(60, innerWidth / innerHeight, .1, 200);
  const ring = new THREE.Group(); scene.add(ring);
  let s = 11; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;

  function glowTex(a, b) {
    const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d");
    const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, a); g.addColorStop(1, b);
    x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c);
  }
  function art(it, i) {
    const c = document.createElement("canvas"); c.width = 512; c.height = 700; const x = c.getContext("2d");
    const g = x.createLinearGradient(0, 0, 0, 700); g.addColorStop(0, it.c[0]); g.addColorStop(1, it.c[1]);
    x.fillStyle = g; x.fillRect(0, 0, 512, 700);
    const h = x.createRadialGradient(256, 470, 10, 256, 470, 300); h.addColorStop(0, "rgba(232,201,138,.28)"); h.addColorStop(1, "rgba(232,201,138,0)");
    x.fillStyle = h; x.fillRect(0, 0, 512, 700);
    for (let k = 0; k < 70; k++) { x.fillStyle = `rgba(255,240,210,${.15 + rnd() * .6})`; x.fillRect(rnd() * 512, rnd() * 430, 1.6, 1.6); }
    x.fillStyle = "#f6e7c1"; x.textAlign = "center";
    x.font = "300 30px Jost, sans-serif"; x.fillText(String(i + 1).padStart(2, "0"), 256, 70);
    x.font = "400 34px Syncopate, sans-serif"; x.fillText(it.title.toUpperCase(), 256, 540);
    x.font = "italic 300 30px 'Cormorant Garamond', serif"; x.fillStyle = "#eadfc6"; x.fillText(it.tag, 256, 590);
    if (!it.ready) { x.font = "300 17px Jost, sans-serif"; x.fillStyle = "#c9b184"; x.fillText("C O M I N G   S O O N", 256, 640); }
    return new THREE.CanvasTexture(c);
  }

  const gt = glowTex("rgba(232,201,138,.55)", "rgba(232,201,138,0)"), portals = [];
  LIST.forEach((it, i) => {
    const a = i * STEP, pos = new THREE.Vector3(Math.sin(a) * R, 0, -Math.cos(a) * R);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(7, 9.5), new THREE.MeshBasicMaterial({ map: art(it, i) }));
    m.position.copy(pos); m.lookAt(0, 0, 0); m.userData.i = i;
    const fr = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.PlaneGeometry(7.4, 9.9)), new THREE.LineBasicMaterial({ color: 0xe8c98a, transparent: true }));
    fr.position.copy(pos); fr.quaternion.copy(m.quaternion);
    const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: gt, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    gl.position.copy(pos).multiplyScalar(1.04); gl.scale.set(15, 18, 1);
    ring.add(m, fr, gl); portals.push({ m, fr, gl, a, y0: 0 });
  });
  const floor = new THREE.Mesh(new THREE.RingGeometry(R - .25, R + .25, 120), new THREE.MeshBasicMaterial({ color: 0xe8c98a, transparent: true, opacity: .22, side: THREE.DoubleSide }));
  floor.rotation.x = -Math.PI / 2; floor.position.y = -6.5; scene.add(floor);
  const dp = new Float32Array(380 * 3);
  for (let i = 0; i < 380; i++) { const a = rnd() * 6.283, r = 3 + rnd() * 30; dp.set([Math.cos(a) * r, -8 + rnd() * 16, Math.sin(a) * r], i * 3); }
  const dg = new THREE.BufferGeometry(); dg.setAttribute("position", new THREE.BufferAttribute(dp, 3));
  const dust = new THREE.Points(dg, new THREE.PointsMaterial({ color: 0xf0dcae, size: .16, map: glowTex("rgba(255,255,255,1)", "rgba(255,255,255,0)"), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  scene.add(dust);

  /* selection + overlay UI */
  let sel = 0, target = 0, ang = 0, moved = false, px0 = 0, wheelT = 0;
  const ui = document.createElement("div"); ui.className = "gal";
  ui.innerHTML = '<button class="nav" data-d="-1">&#8249;</button><div class="gi"><div class="gt"></div><div class="gs"></div><button class="go">Enter</button></div><button class="nav" data-d="1">&#8250;</button>';
  document.body.appendChild(ui); document.body.classList.add("in-gal");
  requestAnimationFrame(() => ui.classList.add("on"));
  const eT = ui.querySelector(".gt"), eS = ui.querySelector(".gs"), eG = ui.querySelector(".go");
  function paint() { const it = LIST[sel]; eT.textContent = it.title; eS.textContent = it.tag; eG.disabled = !it.ready; eG.textContent = it.ready ? "Enter" : "Coming soon"; }
  function select(i) {
    const cur = Math.round(target / STEP); let d = (((i - cur) % N) + N) % N; if (d > N / 2) d -= N;
    target += d * STEP; sel = ((i % N) + N) % N; paint();
  }
  function enter() { if (LIST[sel].ready) VYRX3D.go(LIST[sel].id); }
  paint();

  const ray = new THREE.Raycaster(), mv = new THREE.Vector2();
  const on = {
    click(e) {
      if (moved || (e.target.closest && e.target.closest("button"))) return;
      mv.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1); ray.setFromCamera(mv, camera);
      const h = ray.intersectObjects(portals.map(p => p.m))[0];
      if (h) { const i = h.object.userData.i; i === sel ? enter() : select(i); }
    },
    pointerdown(e) { px0 = e.clientX; moved = false; },
    pointerup(e) { const dx = e.clientX - px0; if (Math.abs(dx) > 10) { moved = true; setTimeout(() => moved = false, 60); } if (Math.abs(dx) > 60) select(sel - Math.sign(dx)); },
    keydown(e) { if (e.key === "ArrowLeft") select(sel - 1); else if (e.key === "ArrowRight") select(sel + 1); else if (e.key === "Enter") enter(); },
    wheel(e) { const n = performance.now(); if (n - wheelT > 350 && Math.abs(e.deltaY) > 8) { wheelT = n; select(sel + Math.sign(e.deltaY)); } }
  };
  for (const k in on) addEventListener(k, on[k]);
  ui.addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.classList.contains("go")) enter(); else select(sel + Number(b.dataset.d));
  });

  return {
    scene, camera,
    cam: { pos: [0, 0, 0], target: [0, 0, -10], amp: [1.4, .9] },
    update(t, dt) {
      ang += (target - ang) * Math.min(1, dt * 5); ring.rotation.y = ang; dust.rotation.y = t * .02;
      portals.forEach((p, i) => {
        let d = Math.abs(((p.a - ang + Math.PI * 3) % (Math.PI * 2)) - Math.PI); d = Math.PI - d;   /* angular distance from front */
        const k = Math.max(0, 1 - d / 1.1), y = Math.sin(t * .8 + i) * .3;
        p.m.material.color.setScalar(.28 + .72 * k); p.fr.material.opacity = .25 + .75 * k; p.gl.material.opacity = .1 + .9 * k * k;
        p.m.position.y = p.fr.position.y = y; p.gl.position.y = y;
      });
    },
    dispose() {
      for (const k in on) removeEventListener(k, on[k]);
      ui.remove(); document.body.classList.remove("in-gal");
      scene.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); } });
    }
  };
});