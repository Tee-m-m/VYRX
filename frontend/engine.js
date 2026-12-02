/* VYRX 3D engine */
(function () {
  const reg = {};
  let renderer, canvas, cur, raf = 0, last = 0, t0 = 0;
  const E = {
    register(id, factory) { reg[id] = factory; },
    show(id) {
      try {
        if (!window.THREE || !reg[id]) return false;
        canvas = canvas || document.getElementById("gl");
        if (!renderer) {
          renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
          addEventListener("resize", E.resize);
        }
        E.hide(true);
        cur = reg[id](THREE);
        E.id = id;
        const ab = document.getElementById("again"); if (ab) ab.textContent = id === "gallery" ? "Leave" : "Gallery";
        E.resize();
        t0 = last = performance.now();
        canvas.classList.add("on");
        raf = requestAnimationFrame(loop);
        return true;
      } catch (e) { console.warn("VYRX3D failed, using 2D fallback", e); return false; }
    },
    hide(instant) {
      cancelAnimationFrame(raf);
      if (canvas && !instant) canvas.classList.remove("on");
      if (cur && cur.dispose) cur.dispose();
      cur = null;
    },
    go(id) {
      const f = document.getElementById("flash");
      f.style.transition = "opacity .45s"; f.style.opacity = 1;
      setTimeout(() => { if (!E.show(id) && !cur) E.show("gallery"); f.style.transition = "opacity 1.4s"; f.style.opacity = 0; }, 480);
    },
    resize() {
      if (!renderer) return;
      const w = innerWidth, h = innerHeight;
      renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
      renderer.setSize(w, h, false);
      if (cur) { cur.camera.aspect = w / h; cur.camera.updateProjectionMatrix(); }
    }
  };
  function loop(now) {
    if (!cur) return;
    const t = (now - t0) / 1000, dt = Math.min(.05, (now - last) / 1000); last = now;
    const hd = window.VYRX_HEAD || { x: 0, y: 0 }, c = cur.cam, cam = cur.camera;
    cam.position.set(c.pos[0] + hd.x * c.amp[0], c.pos[1] - hd.y * c.amp[1], c.pos[2]);
    cam.lookAt(c.target[0], c.target[1], c.target[2]);
    if (cur.update) cur.update(t, dt);
    renderer.render(cur.scene, cam);
    raf = requestAnimationFrame(loop);
  }
  window.VYRX3D = E;
})();