/* هوية — the hero stage, in three.js.
 *
 * Loaded with a dynamic import only after the poster has painted and only when
 * the stage is close to the viewport. The poster (a still render of this exact
 * scene) stays underneath, so the first paint is never blank.
 *
 * The scene is deliberately small: two photo planes, the sun disc, and the
 * a sun disc, and soft shadows under each card. No post-processing, no
 * environment map, no PBR materials. Six draw calls and 180 triangles is what
 * keeps it smooth on a mid-range phone at a capped pixel ratio.
 */

export async function createStage(canvas, opts) {
  const o = opts || {};
  const THREE = await import('./three.module.min.js');

  const isPhone = matchMedia('(max-width: 900px)').matches;
  const low = !!o.low;
  const maxDpr = low ? 1 : (isPhone ? 1.5 : 2);

  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: !isPhone && !low,
    powerPreference: 'high-performance'
  });
  renderer.setClearAlpha(0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 60);
  camera.position.set(0, 0, 6.4);

  const group = new THREE.Group();
  scene.add(group);

  const loader = new THREE.TextureLoader();
  loader.setCrossOrigin('anonymous');

  function plane(src, w, h, pos, rot) {
    const geo = new THREE.PlaneGeometry(w, h, 1, 1);
    const mat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0 });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(pos[0], pos[1], pos[2]);
    mesh.rotation.set(rot[0], rot[1], rot[2]);
    group.add(mesh);
    loader.load(src, (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = low ? 1 : Math.min(2, renderer.capabilities.getMaxAnisotropy());
      mat.map = tex;
      mat.needsUpdate = true;
      // fade each plane in as it arrives
      const t0 = performance.now();
      const fade = () => {
        const k = Math.min(1, (performance.now() - t0) / 600);
        mat.opacity = k;
        if (k < 1) requestAnimationFrame(fade);
      };
      fade();
    });
    return mesh;
  }

  const shadowTex = (() => {
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const g = c.getContext('2d');
    const grd = g.createRadialGradient(64, 64, 6, 64, 64, 62);
    grd.addColorStop(0, 'rgba(22,17,13,0.55)');
    grd.addColorStop(0.55, 'rgba(22,17,13,0.22)');
    grd.addColorStop(1, 'rgba(22,17,13,0)');
    g.fillStyle = grd;
    g.fillRect(0, 0, 128, 128);
    const t = new THREE.CanvasTexture(c);
    return t;
  })();
  function shadow(w, h, pos) {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w * 1.35, h * 1.2),
      new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, opacity: 0.5, depthWrite: false })
    );
    m.position.set(pos[0], pos[1] - 0.12, pos[2] - 0.06);
    group.add(m);
    return m;
  }
  const shA = shadow(1.70, 2.12, [1.05, -0.05, 0.50]);
  const shB = shadow(1.55, 1.94, [-0.95, 0.22, 0.00]);

  const cardA = plane('./assets/photos/sadu-400.webp', 1.70, 2.12, [1.05, -0.05, 0.50], [0.02, -0.34, -0.05]);
  const cardB = plane('./assets/photos/dar-najd-400.webp', 1.55, 1.94, [-0.95, 0.22, 0.00], [-0.02, 0.36, 0.04]);

  // the sun disc, flat, behind the cards
  const sunGeo = new THREE.CircleGeometry(0.92, 48);
  const sunMat = new THREE.MeshBasicMaterial({ color: 0xf2a377, transparent: true, opacity: 0.92 });
  const sun = new THREE.Mesh(sunGeo, sunMat);
  sun.position.set(-0.30, 1.30, -1.45);
  group.add(sun);

  // match the poster card scale so the 3D does not visibly shrink the art when it takes over
  group.scale.set(1.14, 1.14, 1);
  group.position.y = -0.16;

  /* ---- motion ---- */
  let raf = null;
  let running = false;
  let tx = 0, ty = 0, cx = 0, cy = 0;
  let t0 = performance.now();
  let frames = 0;
  let frameMs = 0;
  /* frame guard: if the real cadence stays slow, drop to DPR 1.0 once */
  let lastFrame = 0, guardFrames = 0, guardSum = 0, guardChecks = 0;

  function resize() {
    const r = canvas.getBoundingClientRect();
    const w = Math.max(1, Math.round(r.width));
    const h = Math.max(1, Math.round(r.height));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }

  function tick(now) {
    if (!running) return;
    const t = (now - t0) / 1000;
    const start = performance.now();

    cx += (tx - cx) * 0.06;
    cy += (ty - cy) * 0.06;
    camera.position.x = cx * 0.55;
    camera.position.y = -cy * 0.4;
    camera.lookAt(0, 0, 0);

    cardA.position.y = -0.05 + Math.sin(t * 0.55) * 0.035;
    cardB.position.y = 0.22 + Math.sin(t * 0.55 + 1.7) * 0.045;
    shA.position.y = cardA.position.y - 0.12;
    shB.position.y = cardB.position.y - 0.12;
    cardA.rotation.z = -0.045 + Math.sin(t * 0.4) * 0.012;
    cardB.rotation.z = 0.035 + Math.cos(t * 0.45) * 0.012;

    sun.position.x = -0.30 + Math.sin(t * 0.35) * 0.04;

    renderer.render(scene, camera);
    frameMs += performance.now() - start;
    frames++;

    if (guardChecks < 4 && lastFrame) {
      guardSum += now - lastFrame;
      guardFrames++;
      if (guardFrames >= 90) {
        const avg = guardSum / guardFrames;
        guardChecks++;
        guardFrames = 0;
        guardSum = 0;
        /* the first window is warm-up (texture upload, shader compile) */
        if (guardChecks >= 2 && avg > 22 && renderer.getPixelRatio() > 1) {
          guardChecks = 4;
          renderer.setPixelRatio(1);
          resize();
          window.__huwiyyaStageGuard = { avgMs: Math.round(avg * 10) / 10, dpr: 1, at: Math.round(now) };
        } else {
          window.__huwiyyaStageGuardSample = Math.round(avg * 10) / 10;
        }
      }
    }
    lastFrame = now;
    raf = requestAnimationFrame(tick);
  }

  function start() {
    if (running) return;
    running = true;
    lastFrame = 0; guardFrames = 0; guardSum = 0;
    t0 = performance.now() - 1000;
    raf = requestAnimationFrame(tick);
  }
  function stop() {
    running = false;
    if (raf) cancelAnimationFrame(raf);
    raf = null;
  }
  function dispose() {
    stop();
    scene.traverse((n) => {
      if (n.geometry) n.geometry.dispose();
      if (n.material) {
        if (n.material.map) n.material.map.dispose();
        n.material.dispose();
      }
    });
    renderer.dispose();
  }

  window.addEventListener('resize', resize, { passive: true });
  resize();

  // one frame so the poster swap has something to show
  renderer.render(scene, camera);

  return {
    start,
    stop,
    dispose,
    resize,
    setPointer(nx, ny) { tx = nx; ty = ny; },
    stats() {
      const s = {
        frames,
        avgFrameMs: frames ? +(frameMs / frames).toFixed(2) : 0,
        drawCalls: renderer.info.render.calls,
        triangles: renderer.info.render.triangles,
        textures: renderer.info.memory.textures,
        dpr: renderer.getPixelRatio(),
        canvas: [canvas.width, canvas.height]
      };
      frames = 0; frameMs = 0;
      return s;
    }
  };
}
