/* VYRX head tracking: webcam */
const V = "0.10.14";
const BASE = `https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${V}`;
const MODEL = "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task";
const GAIN_X = 0.55, GAIN_Y = 0.7;   /* sensitivity*/
let landmarker, video, stream, running = false, raf = 0, lastT = -1, origin = null, acc = [], sx = 0, sy = 0;

async function init() {
  if (landmarker) return;
  const { FaceLandmarker, FilesetResolver } = await import(`${BASE}/vision_bundle.mjs`);
  const fs = await FilesetResolver.forVisionTasks(`${BASE}/wasm`);
  const opts = d => ({ baseOptions: { modelAssetPath: MODEL, delegate: d }, runningMode: "VIDEO", numFaces: 1 });
  try { landmarker = await FaceLandmarker.createFromOptions(fs, opts("GPU")); }
  catch (e) { landmarker = await FaceLandmarker.createFromOptions(fs, opts("CPU")); }
}

async function start() {
  if (running) return;
  running = true;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ video: { width: 320, height: 240, facingMode: "user" }, audio: false });
    video = document.createElement("video");
    video.playsInline = true; video.muted = true; video.srcObject = stream;
    Object.assign(video.style, { position: "fixed", width: "1px", height: "1px", opacity: "0", pointerEvents: "none" });
    document.body.appendChild(video);
    await video.play();
    await init();
    if (!running) return;
    origin = null; acc = []; lastT = -1;
    loop();
  } catch (e) {
    console.warn("Head tracking unavailable, using the cursor instead:", e);
    stop();
  }
}

function stop() {
  running = false;
  cancelAnimationFrame(raf);
  if (stream) stream.getTracks().forEach(t => t.stop());
  if (video) video.remove();
  stream = video = null;
  window.VYRX_FACE = null;
}

function recenter() { origin = null; acc = []; }

function loop() {
  if (!running) return;
  if (video.readyState >= 2 && video.currentTime !== lastT) {
    lastT = video.currentTime;
    const r = landmarker.detectForVideo(video, performance.now());
    const lm = r.faceLandmarks && r.faceLandmarks[0];
    if (lm) {
      const nose = lm[1], eye = Math.hypot(lm[263].x - lm[33].x, lm[263].y - lm[33].y) || 0.1;
      if (!origin) {                       /* first ~20 frames define "looking straight at the screen" */
        acc.push([nose.x, nose.y]);
        if (acc.length >= 20) origin = [acc.reduce((a, p) => a + p[0], 0) / acc.length, acc.reduce((a, p) => a + p[1], 0) / acc.length];
      } else {
        const x = Math.max(-1, Math.min(1, -(nose.x - origin[0]) / eye * GAIN_X));  /* mirrored*/
        const y = Math.max(-1, Math.min(1, (nose.y - origin[1]) / eye * GAIN_Y));
        sx += (x - sx) * 0.5; sy += (y - sy) * 0.5;
        window.VYRX_FACE = { x: sx, y: sy, t: performance.now() };
      }
    }
  }
  raf = requestAnimationFrame(loop);
}

addEventListener("keydown", e => { if (e.key === "c" || e.key === "C") recenter(); });
window.VYRX_TRACK = { start, stop, recenter };