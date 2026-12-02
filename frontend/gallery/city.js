VYRX3D.register("city", function (THREE) {
  const scene = new THREE.Scene(), FOG = new THREE.Color(0x0a0716);
  scene.background = new THREE.Color(0x04040c);
  const camera = new THREE.PerspectiveCamera(58, innerWidth / innerHeight, .5, 900);
  let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;

  function glowTex(inner, outer) {
    const c = document.createElement("canvas"); c.width = c.height = 128;
    const x = c.getContext("2d"), g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, inner); g.addColorStop(1, outer); x.fillStyle = g; x.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  }

  /* buildings */
  const mat = new THREE.ShaderMaterial({
    uniforms: { fogC: { value: FOG }, fogD: { value: .0075 }, t: { value: 0 } },
    vertexShader: `attribute float seed; varying vec3 vW; varying vec3 vN; varying float vS;
      void main(){ vec4 wp=modelMatrix*instanceMatrix*vec4(position,1.); vW=wp.xyz; vN=normal; vS=seed;
      gl_Position=projectionMatrix*viewMatrix*wp; }`,
    fragmentShader: `uniform vec3 fogC; uniform float fogD; uniform float t;
      varying vec3 vW; varying vec3 vN; varying float vS;
      float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      void main(){
        vec3 n=abs(vN); float side=1.-step(.5,n.y);
        vec2 uv=n.x>.5?vec2(vW.z,vW.y):vec2(vW.x,vW.y);
        vec2 cell=vec2(uv.x/1.2,uv.y/1.8), id=floor(cell), f=fract(cell);
        float win=step(.2,f.x)*step(f.x,.78)*step(.28,f.y)*step(f.y,.8);
        float r=h(id+vS*91.);
        float lit=step(.6,r)*win*side;
        vec3 tint=mix(vec3(1.,.72,.38),vec3(.55,.78,1.),step(.84,h(id+3.1+vS)));
        vec3 base=mix(vec3(.018,.02,.045),vec3(.06,.05,.1),clamp(vW.y/90.,0.,1.));
        vec3 col=base+tint*lit*(.7+.5*h(id*1.7));
        col*=1.-.3*step(.975,r)*step(.5,sin(t*3.+r*50.));
        float d=length(vW-cameraPosition), fog=1.-exp(-d*d*fogD*fogD);
        gl_FragColor=vec4(mix(col,fogC,fog),1.); }`
  });
  const boxes = [], tops = [];
  function add(x, h, z, w, d) { boxes.push([x, h, z, w, d]); }
  for (const side of [-1, 1]) for (let z = 30; z > -300; z -= 11 + rnd() * 9) for (let k = 0; k < 4; k++) {
    const w = 8 + rnd() * 6, d = 9 + rnd() * 8, x = side * (11 + k * 15 + rnd() * 3);
    let h = 12 + rnd() * 34 + k * 14 + (z < -110 ? 26 : 0);
    add(x, h, z, w, d);
    if (h > 55) { add(x, h * 1.22, z, w * .6, d * .6); tops.push([x, h * 1.22 + (h * 1.22 - h) * 0 , z]); }
  }
  add(-34, 118, -150, 15, 15); add(-34, 138, -150, 10, 10); add(-34, 152, -150, 5.5, 5.5); /* stepped landmark tower */
  const geo = new THREE.BoxGeometry(1, 1, 1), mesh = new THREE.InstancedMesh(geo, mat, boxes.length);
  const seeds = new Float32Array(boxes.length), m4 = new THREE.Matrix4();
  boxes.forEach((b, i) => {
    m4.compose(new THREE.Vector3(b[0], b[1] / 2, b[2]), new THREE.Quaternion(), new THREE.Vector3(b[3], b[1], b[4]));
    mesh.setMatrixAt(i, m4); seeds[i] = rnd();
  });
  geo.setAttribute("seed", new THREE.InstancedBufferAttribute(seeds, 1));
  mesh.frustumCulled = false; scene.add(mesh);
  const spire = new THREE.Mesh(new THREE.ConeGeometry(1.2, 22, 6), new THREE.MeshBasicMaterial({ color: 0x151225 }));
  spire.position.set(-34, 163, -150); scene.add(spire);

  /* ground + road */
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(900, 900), new THREE.MeshBasicMaterial({ color: 0x05050c }));
  ground.rotation.x = -Math.PI / 2; scene.add(ground);
  const road = new THREE.Mesh(new THREE.PlaneGeometry(13, 700), new THREE.MeshBasicMaterial({ color: 0x0b0b16 }));
  road.rotation.x = -Math.PI / 2; road.position.set(0, .03, -150); scene.add(road);
  for (let z = 30; z > -320; z -= 7) {
    const dash = new THREE.Mesh(new THREE.PlaneGeometry(.25, 3), new THREE.MeshBasicMaterial({ color: 0x8a7a55 }));
    dash.rotation.x = -Math.PI / 2; dash.position.set(0, .05, z); scene.add(dash);
  }

  /* sky */
  const moon = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex("rgba(255,248,225,1)", "rgba(255,240,200,0)"), fog: false, depthWrite: false }));
  moon.scale.set(70, 70, 1); moon.position.set(60, 95, -320); scene.add(moon);
  const haze = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex("rgba(255,120,70,.55)", "rgba(120,40,120,0)"), fog: false, depthWrite: false, transparent: true }));
  haze.scale.set(700, 190, 1); haze.position.set(0, 20, -350); scene.add(haze);
  const sp = new Float32Array(900 * 3);
  for (let i = 0; i < 900; i++) {
    const a = rnd() * 6.283, e = .08 + rnd() * 1.2, r = 420;
    sp.set([Math.cos(a) * Math.cos(e) * r, Math.sin(e) * r + 20, -Math.abs(Math.sin(a)) * Math.cos(e) * r - 60], i * 3);
  }
  const sg = new THREE.BufferGeometry(); sg.setAttribute("position", new THREE.BufferAttribute(sp, 3));
  scene.add(new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xcfd8ff, size: 1.6, sizeAttenuation: false, fog: false })));

  /* lights */
  const glow = glowTex("rgba(255,255,255,1)", "rgba(255,255,255,0)");
  function pts(arr, color, size) {
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(arr), 3));
    const p = new THREE.Points(g, new THREE.PointsMaterial({ color, size, map: glow, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    p.frustumCulled = false; scene.add(p); return p;
  }
  const lamps = []; for (let z = 28; z > -300; z -= 13) lamps.push(-7.5, 7, z, 7.5, 7, z);
  pts(lamps, 0xffc27a, 3.2);
  const bc = []; tops.forEach(t => bc.push(t[0], t[1] + 2, t[2])); bc.push(-34, 176, -150);
  const beacons = pts(bc, 0xff3040, 4);
  const N = 70, cars = [], carPos = new Float32Array(N * 6), carCol = new Float32Array(N * 6);
  for (let i = 0; i < N; i++) {
    const dir = i % 2 ? 1 : -1;
    cars.push({ x: dir * (2 + rnd() * 3.4), z: 30 - rnd() * 330, v: (14 + rnd() * 16) * dir * -1, dir });
    const c = dir > 0 ? [1, .95, .85] : [1, .15, .12]; carCol.set([...c, ...c], i * 6);
  }
  const cg = new THREE.BufferGeometry();
  cg.setAttribute("position", new THREE.BufferAttribute(carPos, 3)); cg.setAttribute("color", new THREE.BufferAttribute(carCol, 3));
  const carPts = new THREE.Points(cg, new THREE.PointsMaterial({ size: 2.4, map: glow, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  carPts.frustumCulled = false; scene.add(carPts);

  return {
    scene, camera,
    cam: { pos: [0, 15, 30], target: [0, 24, -70], amp: [5, 3] },
    update(t, dt) {
      mat.uniforms.t.value = t;
      beacons.material.opacity = .45 + .55 * (Math.sin(t * 2.2) > 0 ? 1 : .2);
      cars.forEach((c, i) => {
        c.z += c.v * dt; if (c.z > 36) c.z = -320; if (c.z < -320) c.z = 36;
        carPos.set([c.x - .55, .8, c.z, c.x + .55, .8, c.z], i * 6);
      });
      cg.attributes.position.needsUpdate = true;
    },
    dispose() { scene.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose && o.material.dispose(); }); }
  };
});