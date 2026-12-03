/* Common for all the scenes */
window.VX = {
  glow(a, b) {
    const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d");
    const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, a); g.addColorStop(1, b);
    x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c);
  },
  rng(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; },
  
  rain(scene, o) {
    const r = VX.rng(5), p = new Float32Array(o.n * 6), v = [], b = o.box, H = b[3] - b[2];
    for (let i = 0; i < o.n; i++) {
      const x = b[0] + r() * (b[1] - b[0]), y = b[2] + r() * H, z = b[4] + r() * (b[5] - b[4]);
      p.set([x, y, z, x + o.slant * o.len, y + o.len, z], i * 6); v.push(o.speed * (.8 + r() * .4));
    }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(p, 3));
    const l = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: o.color, transparent: true, opacity: o.opacity }));
    l.frustumCulled = false; scene.add(l);
    return dt => {
      for (let i = 0; i < o.n; i++) {
        const k = i * 6, dy = v[i] * dt, dx = dy * o.slant;
        p[k + 1] -= dy; p[k + 4] -= dy; p[k] += dx; p[k + 3] += dx;
        if (p[k + 1] < b[2]) { p[k + 1] += H; p[k + 4] += H; p[k] -= o.slant * H; p[k + 3] -= o.slant * H; }
      }
      g.attributes.position.needsUpdate = true;
    };
  },

  buildings(boxes, fogC, fogD) {
    const mat = new THREE.ShaderMaterial({
      uniforms: { fogC: { value: fogC }, fogD: { value: fogD }, t: { value: 0 } },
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
          float r=h(id+vS*91.), lit=step(.6,r)*win*side;
          vec3 tint=mix(vec3(1.,.72,.38),vec3(.55,.78,1.),step(.84,h(id+3.1+vS)));
          vec3 col=vec3(.018,.02,.045)+tint*lit*(.7+.5*h(id*1.7));
          float d=length(vW-cameraPosition), fog=1.-exp(-d*d*fogD*fogD);
          gl_FragColor=vec4(mix(col,fogC,fog),1.); }`
    });
    const geo = new THREE.BoxGeometry(1, 1, 1), mesh = new THREE.InstancedMesh(geo, mat, boxes.length);
    const seeds = new Float32Array(boxes.length), m4 = new THREE.Matrix4(), r = VX.rng(9);
    boxes.forEach((b, i) => {
      m4.compose(new THREE.Vector3(b[0], b[1] / 2, b[2]), new THREE.Quaternion(), new THREE.Vector3(b[3], b[1], b[4]));
      mesh.setMatrixAt(i, m4); seeds[i] = r();
    });
    geo.setAttribute("seed", new THREE.InstancedBufferAttribute(seeds, 1)); mesh.frustumCulled = false;
    return mesh;
  },
  /* animated water plane */
  water(o) {
    const C = c => new THREE.Color(c);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(o.w, o.l), new THREE.ShaderMaterial({
      uniforms: { t: { value: 0 }, deep: { value: C(o.deep) }, horizon: { value: C(o.horizon) }, glintC: { value: C(o.glintC) },
        glintPos: { value: new THREE.Vector3(...o.glintPos) }, fogC: { value: C(o.fogC) }, fogD: { value: o.fogD } },
      vertexShader: `varying vec3 vW; void main(){ vec4 wp=modelMatrix*vec4(position,1.); vW=wp.xyz; gl_Position=projectionMatrix*viewMatrix*wp; }`,
      fragmentShader: `uniform float t,fogD; uniform vec3 deep,horizon,glintC,glintPos,fogC; varying vec3 vW;
        void main(){
          vec3 V=normalize(cameraPosition-vW); vec2 p=vW.xz*.35;
          float dx=cos(p.x*1.3+t*.8)*1.3+cos((p.x+p.y)*2.1+t*1.1)*1.26+cos((p.x-p.y)*3.3-t*1.4)*1.32;
          float dz=cos(p.y*1.7-t*.6)*1.7+cos((p.x+p.y)*2.1+t*1.1)*1.26-cos((p.x-p.y)*3.3-t*1.4)*1.32;
          vec3 n=normalize(vec3(-dx*.05,1.,-dz*.05));
          float f=pow(1.-max(dot(n,V),0.),3.);
          vec3 col=mix(deep,horizon,f);
          vec3 R=reflect(-V,n), Ld=normalize(glintPos-vW); float g=max(dot(R,Ld),0.);
          col+=glintC*(pow(g,160.)*1.6+pow(g,18.)*.22);
          float d=length(vW-cameraPosition), fg=1.-exp(-d*d*fogD*fogD);
          gl_FragColor=vec4(mix(col,fogC,fg),1.); }`
    }));
    m.rotation.x = -Math.PI / 2; m.position.set(o.x, o.y, o.z); return m;
  }
};
