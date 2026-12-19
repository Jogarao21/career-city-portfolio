import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

const TILE = 6;
const HW = 63, HD = 42; // island half extents
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const lerp = (a, b, t) => a + (b - a) * t;

function scaleUV(g, w, h, d) {
  const uv = g.attributes.uv;
  const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) {
    for (let v = 0; v < 4; v++) {
      const i = f * 4 + v;
      uv.setXY(i, (uv.getX(i) * dims[f][0]) / TILE, (uv.getY(i) * dims[f][1]) / TILE);
    }
  }
  uv.needsUpdate = true;
}

function islandShape(hw, hd, r) {
  const s = new THREE.Shape();
  s.moveTo(-hw + r, -hd);
  s.lineTo(hw - r, -hd); s.quadraticCurveTo(hw, -hd, hw, -hd + r);
  s.lineTo(hw, hd - r); s.quadraticCurveTo(hw, hd, hw - r, hd);
  s.lineTo(-hw + r, hd); s.quadraticCurveTo(-hw, hd, -hw, hd - r);
  s.lineTo(-hw, -hd + r); s.quadraticCurveTo(-hw, -hd, -hw + r, -hd);
  return s;
}

function canvasTex(w, h, draw, srgb = true) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function wrapText(ctx, text, maxW) {
  const words = text.split(' '); const lines = []; let line = '';
  words.forEach((w) => {
    const t = line ? `${line} ${w}` : w;
    if (ctx.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t;
  });
  if (line) lines.push(line);
  return lines;
}

export function createCity(host, data, cb = {}) {
  const { districts, links } = data;

  /* ---------- renderer / scene / camera ---------- */
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.domElement.className = 'city-canvas';
  host.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 1, 0.5, 700);
  const controls = new OrbitControls(camera, renderer.domElement);
  Object.assign(controls, { enableDamping: true, dampingFactor: 0.07, maxPolarAngle: Math.PI * 0.46, minDistance: 9, maxDistance: 190, screenSpacePanning: false, rotateSpeed: 0.6, zoomSpeed: 0.8, panSpeed: 0.9 });

  /* ---------- lights ---------- */
  const hemi = new THREE.HemisphereLight('#cfe3ff', '#8a8f9a', 1.05);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight('#fff1d6', 2.4);
  sun.position.set(46, 80, 34);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -80, right: 80, top: 60, bottom: -60, near: 10, far: 230 });
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.6;
  scene.add(sun);
  const DAY = { sun: new THREE.Color('#fff1d6'), sky: new THREE.Color('#cfe3ff'), gnd: new THREE.Color('#8a8f9a'), pos: new THREE.Vector3(46, 80, 34), ground: new THREE.Color('#ffffff') };
  const NIGHT = { sun: new THREE.Color('#8fb0ff'), sky: new THREE.Color('#2a3a7a'), gnd: new THREE.Color('#10142a'), pos: new THREE.Vector3(-50, 70, -30), ground: new THREE.Color('#7f8fb8') };

  /* ---------- textures & materials ---------- */
  const aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const N = 4;
  const winMap = canvasTex(256, 256, (g, S) => {
    g.fillStyle = '#eef1f6'; g.fillRect(0, 0, S, S);
    const cell = S / N;
    g.fillStyle = '#cdd3de';
    for (let r = 0; r < N; r++) g.fillRect(0, r * cell, S, 3);
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
      const x = c * cell + cell * 0.2, y = r * cell + cell * 0.2, w = cell * 0.6, h = cell * 0.58;
      g.fillStyle = '#2f3b54'; g.fillRect(x, y, w, h);
      g.fillStyle = 'rgba(255,255,255,.14)'; g.fillRect(x, y, w, h * 0.34);
    }
  });
  const winEmit = canvasTex(256, 256, (g, S) => {
    g.fillStyle = '#000'; g.fillRect(0, 0, S, S);
    const cell = S / N, cols = ['#ffd28a', '#ffe9b8', '#ffc76b', '#9fd4ff'];
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
      if (Math.random() < 0.55) {
        g.fillStyle = cols[Math.floor(Math.random() * cols.length)];
        g.fillRect(c * cell + cell * 0.2, r * cell + cell * 0.2, cell * 0.6, cell * 0.58);
      }
    }
  });
  [winMap, winEmit].forEach((t) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = aniso; });

  const facadeMats = [], neonMats = [], padGlows = [], disposables = [];
  const matCache = new Map();
  const facade = (color) => {
    const key = `f${color.getHexString()}`;
    if (!matCache.has(key)) {
      const m = new THREE.MeshStandardMaterial({ color, map: winMap, emissive: '#ffffff', emissiveMap: winEmit, emissiveIntensity: 0.06, roughness: 0.5, metalness: 0.12 });
      facadeMats.push(m); matCache.set(key, m);
    }
    return matCache.get(key);
  };
  const plain = (color, o = {}) => {
    const key = `p${new THREE.Color(color).getHexString()}${o.r ?? ''}${o.m ?? ''}`;
    if (!matCache.has(key)) matCache.set(key, new THREE.MeshStandardMaterial({ color, roughness: o.r ?? 0.65, metalness: o.m ?? 0.05 }));
    return matCache.get(key);
  };
  const neon = (color) => {
    const key = `n${new THREE.Color(color).getHexString()}`;
    if (!matCache.has(key)) {
      const m = new THREE.MeshStandardMaterial({ color: '#111', emissive: color, emissiveIntensity: 0.7, roughness: 0.4 });
      neonMats.push(m); matCache.set(key, m);
    }
    return matCache.get(key);
  };
  const roofM = plain('#59606d', { r: 0.8 });

  /* ---------- island ---------- */
  const groundTex = canvasTex(256, 256, (g, S) => {
    g.fillStyle = '#aeb7c6'; g.fillRect(0, 0, S, S);
    g.strokeStyle = '#9aa4b6'; g.lineWidth = 3; g.strokeRect(0, 0, S, S);
    g.strokeStyle = '#a3adbe'; g.lineWidth = 1;
    g.beginPath(); g.moveTo(S / 2, 0); g.lineTo(S / 2, S); g.moveTo(0, S / 2); g.lineTo(S, S / 2); g.stroke();
  });
  groundTex.wrapS = groundTex.wrapT = THREE.RepeatWrapping; groundTex.repeat.set(1 / 6, 1 / 6); groundTex.anisotropy = aniso;
  const groundMat = new THREE.MeshStandardMaterial({ map: groundTex, roughness: 0.85, metalness: 0.02 });
  const rimMat = new THREE.MeshStandardMaterial({ color: '#2f7bd6', roughness: 0.5, metalness: 0.2, emissive: '#1b4fa0', emissiveIntensity: 0.25 });
  const slabGeo = new THREE.ExtrudeGeometry(islandShape(HW, HD, 11), { depth: 2.2, bevelEnabled: true, bevelSize: 0.5, bevelThickness: 0.5, bevelSegments: 2, curveSegments: 14 });
  slabGeo.rotateX(-Math.PI / 2);
  const slab = new THREE.Mesh(slabGeo, [groundMat, rimMat]);
  slab.position.y = -2.7; slab.receiveShadow = true; scene.add(slab);

  const underMat = new THREE.MeshStandardMaterial({ color: '#1d2b4d', roughness: 0.9 });
  [[0.84, 0.8, 9, 3.2], [0.6, 0.55, 8, 12.2]].forEach(([sx, sz, depth, top]) => {
    const g = new THREE.ExtrudeGeometry(islandShape(HW * sx, HD * sz, 14), { depth, bevelEnabled: false, curveSegments: 12 });
    g.rotateX(-Math.PI / 2);
    const m = new THREE.Mesh(g, underMat);
    m.position.y = -top - depth; // top face sits at -top
    scene.add(m);
  });

  /* ---------- roads ---------- */
  const roadMat = new THREE.MeshStandardMaterial({ color: '#2b303b', roughness: 0.9 });
  const dashMat = new THREE.MeshBasicMaterial({ color: '#c9ced9', transparent: true, opacity: 0.55 });
  const roads = [];
  [-30, 0, 30].forEach((x) => { roads.push({ axis: 'z', c: x, half: HD - 1 }); });
  [-13, 13].forEach((z) => { roads.push({ axis: 'x', c: z, half: HW - 1 }); });
  roads.forEach((r) => {
    const len = r.half * 2;
    const m = new THREE.Mesh(new THREE.BoxGeometry(r.axis === 'z' ? 6 : len, 0.12, r.axis === 'z' ? len : 6), roadMat);
    m.position.set(r.axis === 'z' ? r.c : 0, 0.06, r.axis === 'z' ? 0 : r.c); m.receiveShadow = true; scene.add(m);
    for (let i = -r.half + 2; i < r.half - 2; i += 4) {
      const d = new THREE.Mesh(new THREE.BoxGeometry(r.axis === 'z' ? 0.18 : 1.6, 0.02, r.axis === 'z' ? 1.6 : 0.18), dashMat);
      d.position.set(r.axis === 'z' ? r.c : i, 0.13, r.axis === 'z' ? i : r.c); scene.add(d);
    }
  });

  // cars
  const CARS = 26;
  const carGeo = new THREE.BoxGeometry(1.9, 0.7, 0.95);
  const carMesh = new THREE.InstancedMesh(carGeo, new THREE.MeshStandardMaterial({ roughness: 0.4, metalness: 0.4, emissive: '#ffffff', emissiveIntensity: 0.04 }), CARS);
  carMesh.castShadow = true;
  const carPalette = ['#f5f5f0', '#ff6b6b', '#fcd34d', '#38bdf8', '#a78bfa', '#34d399', '#ff9f43'];
  const cars = [];
  for (let i = 0; i < CARS; i++) {
    const r = roads[i % roads.length], dir = i % 2 ? 1 : -1;
    cars.push({ r, dir, s: (Math.random() * 2 - 1) * r.half, v: 5 + Math.random() * 6, lane: dir * 1.25 });
    carMesh.setColorAt(i, new THREE.Color(carPalette[i % carPalette.length]));
  }
  scene.add(carMesh);
  const tmpM = new THREE.Matrix4(), tmpQ = new THREE.Quaternion(), tmpS = new THREE.Vector3(1, 1, 1), tmpP = new THREE.Vector3(), upY = new THREE.Vector3(0, 1, 0);

  /* ---------- building kinds ---------- */
  const mesh = (geo, mat, x = 0, y = 0, z = 0) => {
    const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; return m;
  };
  const box = (w, h, d, side, roof = roofM) => {
    const g = new THREE.BoxGeometry(w, h, d); scaleUV(g, w, h, d);
    return mesh(g, [side, side, roof, roof, side, side]);
  };
  const cyl = (rt, rb, h, mat, seg = 28) => mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat);
  const put = (m, x, y, z) => { m.position.set(x, y, z); return m; };

  const screenTex = (item, acc) => canvasTex(512, 340, (g, W, H) => {
    const grad = g.createLinearGradient(0, 0, W, H);
    grad.addColorStop(0, '#0e1018'); grad.addColorStop(1, '#1b1f33');
    g.fillStyle = grad; g.fillRect(0, 0, W, H);
    const glow = g.createRadialGradient(W * 0.85, H * 0.15, 10, W * 0.85, H * 0.15, 280);
    glow.addColorStop(0, `${acc}66`); glow.addColorStop(1, 'transparent');
    g.fillStyle = glow; g.fillRect(0, 0, W, H);
    g.fillStyle = '#1f2433'; g.fillRect(0, 0, W, 38);
    ['#ff5f57', '#febc2e', '#28c840'].forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.arc(24 + i * 22, 19, 6, 0, 7); g.fill(); });
    g.fillStyle = '#0b0d15'; g.fillRect(100, 9, W - 130, 20);
    g.fillStyle = '#8a8f9f'; g.font = '14px monospace'; g.fillText((item.url || '').replace('https://', ''), 110, 24);
    g.fillStyle = acc; g.font = '600 15px monospace'; g.fillText((item.meta || '').toUpperCase(), 32, 100);
    g.fillStyle = '#f2f1ec'; g.font = '56px "Instrument Serif", Georgia, serif';
    wrapText(g, item.title, W - 64).slice(0, 3).forEach((l, i) => g.fillText(l, 32, 160 + i * 58));
    g.fillStyle = acc; g.fillRect(32, H - 48, 120, 4);
    g.fillStyle = '#8a8f9f'; g.font = '15px monospace'; g.fillText('LIVE  ↗', 32, H - 20);
  });

  const kinds = {
    tower(fp, h, col, acc) {
      const g = new THREE.Group(), f = facade(col);
      g.add(box(fp, h, fp * 0.9, f).translateY(h / 2));
      g.add(box(fp * 0.7, 0.7, fp * 0.6, roofM).translateY(h + 0.35));
      g.add(mesh(new THREE.BoxGeometry(fp * 1.03, 0.28, fp * 0.93), neon(acc), 0, h * 0.8, 0));
      g.add(cyl(0.07, 0.07, 3.2, plain('#c9ced9'), 8).translateY(h + 2.2));
      return g;
    },
    stepped(fp, h, col, acc) {
      const g = new THREE.Group(), f = facade(col);
      const a = h * 0.52, b = h * 0.3, c = h * 0.18;
      g.add(box(fp, a, fp, f).translateY(a / 2));
      g.add(box(fp * 0.72, b, fp * 0.72, f).translateY(a + b / 2));
      g.add(box(fp * 0.44, c, fp * 0.44, f).translateY(a + b + c / 2));
      g.add(mesh(new THREE.BoxGeometry(fp * 0.74, 0.22, fp * 0.74), neon(acc), 0, a + b, 0));
      return g;
    },
    drum(fp, h, col, acc) {
      const g = new THREE.Group(), r = fp * 0.46, seg = h / 3;
      for (let i = 0; i < 3; i++) {
        g.add(cyl(r, r, seg - 0.28, plain(col, { m: 0.35, r: 0.4 })).translateY(i * seg + (seg - 0.28) / 2));
        g.add(cyl(r * 1.02, r * 1.02, 0.18, neon(acc)).translateY(i * seg + seg - 0.14));
      }
      g.add(cyl(r * 0.78, r * 0.78, 0.18, roofM).translateY(h + 0.02));
      return g;
    },
    drumstack(fp, h, col, acc) {
      const g = new THREE.Group(), r = fp * 0.4;
      for (let i = 0; i < 4; i++) {
        const rr = r * (1 - i * 0.12);
        g.add(cyl(rr, rr, h / 4 - 0.15, plain(col, { m: 0.3, r: 0.45 })).translateY(i * (h / 4) + (h / 4 - 0.15) / 2));
      }
      g.add(mesh(new THREE.TorusGeometry(r * 0.7, 0.12, 8, 32), neon(acc), 0, h + 0.4, 0).rotateX(Math.PI / 2));
      return g;
    },
    bars(fp, h, col, acc) {
      const g = new THREE.Group(), w = fp * 0.2, hs = [0.55, 0.85, 1, 0.7, 0.45];
      g.add(box(fp * 1.05, 0.5, fp * 0.8, roofM).translateY(0.25));
      hs.forEach((k, i) => {
        const bh = h * k;
        g.add(mesh(new THREE.BoxGeometry(w * 0.82, bh, fp * 0.5), i === 2 ? neon(acc) : plain(col, { m: 0.2 }), (i - 2) * w, 0.5 + bh / 2, 0));
      });
      return g;
    },
    hall(fp, h, col, acc) {
      const g = new THREE.Group(), f = facade(col), bh = h * 0.62;
      g.add(box(fp * 1.1, 0.7, fp * 0.95, roofM).translateY(0.35));
      g.add(box(fp * 0.86, bh, fp * 0.66, f).translateY(0.7 + bh / 2));
      const n = 5;
      for (let i = 0; i < n; i++) g.add(put(cyl(0.2, 0.2, bh, plain('#eef1f6'), 12), -fp * 0.42 + (i * fp * 0.84) / (n - 1), 0.7 + bh / 2, fp * 0.42));
      g.add(box(fp * 1.0, 0.4, fp * 0.8, roofM).translateY(0.7 + bh + 0.2));
      const ped = cyl(fp * 0.6, fp * 0.6, fp * 0.8, plain(col), 3); ped.rotation.set(Math.PI / 2, 0, Math.PI / 2); ped.scale.set(1, 1, 0.3);
      ped.position.set(0, 0.7 + bh + 0.4 + fp * 0.14, 0); g.add(ped);
      g.add(mesh(new THREE.BoxGeometry(fp * 1.02, 0.18, fp * 0.82), neon(acc), 0, 0.82, 0));
      return g;
    },
    house(fp, h, col, acc) {
      const g = new THREE.Group(), f = facade(col), bh = h * 0.62;
      g.add(box(fp, bh, fp * 0.85, f).translateY(bh / 2));
      const roof = new THREE.Mesh(new THREE.ConeGeometry(fp * 0.82, h * 0.42, 4), plain('#a8525a', { r: 0.8 }));
      roof.rotation.y = Math.PI / 4; roof.position.y = bh + h * 0.21; roof.castShadow = true; g.add(roof);
      g.add(mesh(new THREE.BoxGeometry(fp * 1.02, 0.16, fp * 0.88), neon(acc), 0, bh * 0.5, 0));
      return g;
    },
    dome(fp, h, col, acc) {
      const g = new THREE.Group(), f = facade(col), bh = h * 0.5;
      g.add(box(fp * 1.35, 0.8, fp * 1.2, roofM).translateY(0.4));
      g.add(cyl(fp * 0.58, fp * 0.62, bh, f, 32).translateY(0.8 + bh / 2));
      const dome = new THREE.Mesh(new THREE.SphereGeometry(fp * 0.6, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), plain(col, { m: 0.5, r: 0.25 }));
      dome.position.y = 0.8 + bh; dome.castShadow = true; g.add(dome);
      g.add(cyl(0.1, 0.1, 3, plain('#c9ced9'), 8).translateY(0.8 + bh + fp * 0.6 + 1.4));
      g.add(mesh(new THREE.TorusGeometry(fp * 0.6, 0.14, 8, 40), neon(acc), 0, 0.8 + bh, 0).rotateX(Math.PI / 2));
      return g;
    },
    kiosk(fp, h, col, acc) {
      const g = new THREE.Group();
      g.add(box(fp * 0.8, h * 0.5, fp * 0.7, facade(col)).translateY(h * 0.25));
      g.add(mesh(new THREE.BoxGeometry(fp * 1.1, 0.3, fp * 0.9), plain('#3a404c'), 0, h * 0.5 + 0.15, 0));
      const sign = canvasTex(256, 128, (c, W, H) => {
        c.fillStyle = '#10131c'; c.fillRect(0, 0, W, H); c.fillStyle = acc; c.font = '600 22px monospace'; c.fillText('RÉSUMÉ', 20, 52);
        c.fillStyle = '#f2f1ec'; c.font = '20px monospace'; c.fillText('PDF  ↓', 20, 92);
      });
      const s = mesh(new THREE.BoxGeometry(fp * 0.95, h * 0.4, 0.2), new THREE.MeshBasicMaterial({ map: sign, toneMapped: false }), 0, h * 0.5 + h * 0.3, fp * 0.2);
      g.add(s);
      g.add(put(cyl(0.08, 0.08, h * 0.45, plain('#c9ced9'), 8), -fp * 0.45, h * 0.5 + h * 0.2, fp * 0.2));
      g.add(put(cyl(0.08, 0.08, h * 0.45, plain('#c9ced9'), 8), fp * 0.45, h * 0.5 + h * 0.2, fp * 0.2));
      return g;
    },
    screen(fp, h, col, acc, item) {
      const g = new THREE.Group();
      const w = fp * 1.5, sh = fp * 0.98;
      g.add(box(fp * 0.5, h * 0.4, fp * 0.5, roofM).translateY(h * 0.2));
      const dark = plain('#10131c', { r: 0.4 });
      const tex = screenTex(item, acc);
      tex.anisotropy = aniso;
      const front = new THREE.MeshBasicMaterial({ map: tex, toneMapped: false });
      const sl = mesh(new THREE.BoxGeometry(w, sh, 0.35), [dark, dark, dark, dark, front, dark], 0, h * 0.4 + sh / 2, 0);
      sl.userData.screen = true; g.add(sl);
      g.add(mesh(new THREE.BoxGeometry(w + 0.3, 0.16, 0.45), neon(acc), 0, h * 0.4 + sh + 0.08, 0));
      disposables.push(tex);
      return g;
    },
    beacon(fp, h, col, acc) {
      const g = new THREE.Group();
      g.add(box(fp * 0.8, 1.4, fp * 0.8, facade(col)).translateY(0.7));
      g.add(cyl(0.22, 0.4, h - 1.4, plain('#c9ced9', { m: 0.5, r: 0.35 }), 12).translateY(1.4 + (h - 1.4) / 2));
      g.add(mesh(new THREE.SphereGeometry(0.75, 20, 16), neon(acc), 0, h + 0.4, 0));
      g.add(mesh(new THREE.TorusGeometry(1.3, 0.07, 8, 36), neon(acc), 0, h + 0.4, 0).rotateX(Math.PI / 2.4));
      return g;
    },
    container(fp, h, col, acc) {
      const g = new THREE.Group(), n = Math.max(2, Math.round(h / 2.6)), ch = h / n, cc = new THREE.Color(col);
      for (let i = 0; i < n; i++) {
        const c2 = cc.clone().offsetHSL(i * 0.025, 0, i % 2 ? 0.04 : -0.04);
        const m = mesh(new THREE.BoxGeometry(fp * (1 - i * 0.04), ch - 0.1, fp * 0.7), plain(c2, { m: 0.3, r: 0.5 }), (i % 2 ? 0.3 : -0.3), i * ch + ch / 2, 0);
        g.add(m);
        const rib = mesh(new THREE.BoxGeometry(fp * (1 - i * 0.04) + 0.05, 0.12, fp * 0.72), neon(acc), m.position.x, i * ch + 0.15, 0);
        g.add(rib);
      }
      return g;
    },
    ring(fp, h, col, acc) {
      const g = new THREE.Group();
      g.add(box(fp * 0.9, 1, fp * 0.9, roofM).translateY(0.5));
      const t = mesh(new THREE.TorusGeometry(fp * 0.42, 0.28, 12, 40), neon(acc), 0, 1 + fp * 0.55, 0);
      g.add(t);
      g.add(mesh(new THREE.TorusGeometry(fp * 0.2, 0.2, 10, 30), plain(col, { m: 0.4 }), 0, 1 + fp * 0.55, 0));
      g.add(cyl(0.18, 0.18, fp * 0.6, plain('#c9ced9'), 8).translateY(1 + fp * 0.3));
      g.userData.spin = t;
      return g;
    },
  };

  /* ---------- districts ---------- */
  const pickables = [];
  const itemMap = {}; // id -> {group, pos, h, item, district, el}
  const districtMap = {};
  const labelRoot = document.createElement('div');
  labelRoot.className = 'city-labels';
  host.appendChild(labelRoot);

  districts.forEach((d) => {
    const [cx, cz] = d.cell, [w, dp] = [24, 20];
    const acc = new THREE.Color(d.color);
    const plate = mesh(new THREE.BoxGeometry(w, 0.3, dp), plain(acc.clone().multiplyScalar(0.28).lerp(new THREE.Color('#1c212c'), 0.55), { r: 0.8 }), cx, 0.15, cz);
    plate.castShadow = false; scene.add(plate);
    const glow = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.6, dp - 0.6), new THREE.MeshBasicMaterial({ color: acc, transparent: true, opacity: 0.26, depthWrite: false }));
    glow.rotation.x = -Math.PI / 2; glow.position.set(cx, 0.33, cz); scene.add(glow); padGlows.push(glow.material);
    const edges = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(w, 0.3, dp)), new THREE.LineBasicMaterial({ color: acc }));
    edges.position.set(cx, 0.15, cz); scene.add(edges);
    const edges2 = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(w - 1.2, 0.3, dp - 1.2)), new THREE.LineBasicMaterial({ color: acc, transparent: true, opacity: 0.35 }));
    edges2.position.set(cx, 0.34, cz); scene.add(edges2);

    // item layout
    const n = d.items.length, m = 2.6;
    const cols = Math.max(1, Math.min(n, Math.ceil(Math.sqrt(n * (w / dp)))));
    const rows = Math.ceil(n / cols);
    const cw = (w - 2 * m) / cols, cd = (dp - 2 * m) / rows;
    const fp = Math.min(cw, cd, 11) * 0.66;
    d.items.forEach((item, i) => {
      const r = Math.floor(i / cols), c = i % cols;
      const inRow = r === rows - 1 ? n - r * cols : cols;
      const x = cx - w / 2 + m + cw * (c + 0.5 + (cols - inRow) / 2), z = cz - dp / 2 + m + cd * (r + 0.5);
      const col = acc.clone().lerp(new THREE.Color('#e6e9ef'), 0.6).offsetHSL((i % 3) * 0.012, 0, (i % 2) * 0.04 - 0.02);
      const kindFn = kinds[item.kind] || kinds.tower;
      const grp = kindFn(item.kind === 'screen' ? fp * 0.95 : fp, item.h, col, `#${acc.getHexString()}`, item);
      grp.position.set(x, 0.3, z);
      scene.add(grp);
      grp.traverse((o) => { if (o.isMesh) { o.userData.itemId = item.id; pickables.push(o); } });
      const el = document.createElement('span');
      el.className = 'lbl lbl-i'; el.textContent = item.label; el.style.setProperty('--c', d.color);
      labelRoot.appendChild(el);
      itemMap[item.id] = { group: grp, pos: new THREE.Vector3(x, 0.3, z), h: item.h, item, district: d, el, hover: 0, fp };
    });

    // district label
    const el = document.createElement('button');
    el.className = 'lbl lbl-d'; el.style.setProperty('--c', d.color); el.type = 'button';
    el.innerHTML = `<b>${d.name}</b><i>+${d.items.length}</i>`;
    el.addEventListener('click', () => cb.onDistrict && cb.onDistrict(d.id));
    labelRoot.appendChild(el);
    districtMap[d.id] = { d, center: new THREE.Vector3(cx, 0, cz), el, color: acc };
  });

  /* ---------- flows ---------- */
  const flowMat = new THREE.LineBasicMaterial({ color: '#d6ff4f', transparent: true, opacity: 0.45 });
  const curves = links.map(([a, b]) => {
    const A = districtMap[a].center.clone().setY(3), B = districtMap[b].center.clone().setY(3);
    const mid = A.clone().add(B).multiplyScalar(0.5); mid.y = 3 + A.distanceTo(B) * 0.3;
    const curve = new THREE.QuadraticBezierCurve3(A, mid, B);
    const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(curve.getPoints(48)), flowMat);
    scene.add(line); disposables.push(line.geometry);
    return curve;
  });
  const PER = 6;
  const flowGeo = new THREE.SphereGeometry(0.26, 10, 8);
  const flowMesh = new THREE.InstancedMesh(flowGeo, new THREE.MeshBasicMaterial({ color: '#e9ff9a', toneMapped: false }), curves.length * PER);
  scene.add(flowMesh);

  /* ---------- clouds ---------- */
  const cloudTex = canvasTex(128, 128, (g, S) => {
    const gr = g.createRadialGradient(S / 2, S / 2, 4, S / 2, S / 2, S / 2);
    gr.addColorStop(0, 'rgba(255,255,255,.95)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, S, S);
  });
  const clouds = [];
  for (let i = 0; i < 9; i++) {
    const sm = new THREE.SpriteMaterial({ map: cloudTex, transparent: true, opacity: 0.8, depthWrite: false, color: '#ffffff' });
    const sp = new THREE.Sprite(sm);
    sp.scale.set(34 + Math.random() * 30, 11 + Math.random() * 7, 1);
    sp.position.set((Math.random() * 2 - 1) * 150, 30 + Math.random() * 16, (Math.random() * 2 - 1) * 90 - 20);
    scene.add(sp); clouds.push({ sp, v: 0.6 + Math.random() * 0.9 });
  }

  /* ---------- selection marker ---------- */
  const marker = new THREE.Group();
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.9, 1.0, 56), new THREE.MeshBasicMaterial({ color: '#d6ff4f', transparent: true, opacity: 0.95, side: THREE.DoubleSide, depthWrite: false }));
  ring.rotation.x = -Math.PI / 2; ring.position.y = 0.45;
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 40, 8, 1, true), new THREE.MeshBasicMaterial({ color: '#d6ff4f', transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false }));
  beam.position.y = 20;
  marker.add(ring, beam); marker.visible = false; scene.add(marker);
  let selectedId = null, hoverId = null;

  /* ---------- camera views / tween ---------- */
  let tw = null;
  const overviewView = () => {
    const a = host.clientWidth / Math.max(1, host.clientHeight);
    const dist = 124 * Math.max(1, 1.55 / a);
    const dir = new THREE.Vector3(0, 0.62, 0.78).normalize();
    return { pos: dir.multiplyScalar(dist).add(new THREE.Vector3(0, 0, 4)), target: new THREE.Vector3(0, 0, 4) };
  };
  const districtView = (id) => {
    const c = districtMap[id].center;
    const a = host.clientWidth / Math.max(1, host.clientHeight);
    const k = Math.max(1, 1.5 / a);
    return { pos: new THREE.Vector3(c.x + 4 * k, 30 * k + 6, c.z + 40 * k), target: new THREE.Vector3(c.x, 1, c.z - 1) };
  };
  const itemView = (id) => {
    const it = itemMap[id];
    const a = host.clientWidth / Math.max(1, host.clientHeight);
    const k = Math.max(1, 1.2 / a);
    const tgt = it.pos.clone().add(new THREE.Vector3(0, it.h * 0.45, 0));
    return { pos: tgt.clone().add(new THREE.Vector3(5 * k, it.h * 0.55 + 6 * k, 15 * k)), target: tgt };
  };
  function fly(view, ms = 2000) {
    tw = { t0: performance.now(), ms, p0: camera.position.clone(), g0: controls.target.clone(), p1: view.pos.clone(), g1: view.target.clone() };
    tw.lift = tw.p0.distanceTo(tw.p1) * 0.1;
  }
  controls.addEventListener('start', () => { if (tw) tw = null; cb.onUserMove && cb.onUserMove(); });

  /* ---------- picking ---------- */
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  let pointer = null, pdown = null;
  const pick = (cx, cy) => {
    const r = renderer.domElement.getBoundingClientRect();
    ndc.set(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObjects(pickables, false)[0];
    return hit ? hit.object.userData.itemId : null;
  };
  const el = renderer.domElement;
  const onMove = (e) => { pointer = { x: e.clientX, y: e.clientY }; };
  const onLeave = () => { pointer = null; };
  const onDown = (e) => { pdown = { x: e.clientX, y: e.clientY, t: performance.now() }; };
  const onUp = (e) => {
    if (!pdown) return;
    const moved = Math.hypot(e.clientX - pdown.x, e.clientY - pdown.y), dt = performance.now() - pdown.t;
    pdown = null;
    if (moved < 6 && dt < 600) cb.onSelect && cb.onSelect(pick(e.clientX, e.clientY));
  };
  el.addEventListener('pointermove', onMove); el.addEventListener('pointerleave', onLeave);
  el.addEventListener('pointerdown', onDown); el.addEventListener('pointerup', onUp);

  /* ---------- sizing ---------- */
  const resize = () => {
    const w = host.clientWidth, h = host.clientHeight;
    renderer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix();
  };
  const ro = new ResizeObserver(resize); ro.observe(host); resize();
  const first = overviewView();
  camera.position.copy(first.pos.clone().multiplyScalar(1.15).add(new THREE.Vector3(0, 12, 0))); controls.target.copy(first.target);
  fly(first, 3200);

  /* ---------- day / night ---------- */
  let nightTarget = 0, nf = 0, lastNf = -1;
  const tmpC = new THREE.Color();
  function applyNight(k) {
    sun.intensity = lerp(2.4, 0.4, k);
    sun.color.lerpColors(DAY.sun, NIGHT.sun, k);
    sun.position.lerpVectors(DAY.pos, NIGHT.pos, k);
    hemi.intensity = lerp(1.05, 0.7, k);
    hemi.color.lerpColors(DAY.sky, NIGHT.sky, k); hemi.groundColor.lerpColors(DAY.gnd, NIGHT.gnd, k);
    groundMat.color.lerpColors(DAY.ground, NIGHT.ground, k);
    facadeMats.forEach((m) => { m.emissiveIntensity = lerp(0.06, 1.7, k); });
    neonMats.forEach((m) => { m.emissiveIntensity = lerp(0.7, 2.8, k); });
    padGlows.forEach((m) => { m.opacity = lerp(0.26, 0.42, k); });
    clouds.forEach((c) => { c.sp.material.opacity = lerp(0.8, 0.1, k); c.sp.material.color.lerpColors(tmpC.set('#ffffff'), new THREE.Color('#6d7fb8'), k); });
    renderer.toneMappingExposure = lerp(1.05, 0.95, k);
  }
  applyNight(0);

  /* ---------- loop ---------- */
  let last = performance.now(), elapsed = 0;
  let raf = 0, disposed = false;
  const v3 = new THREE.Vector3();
  const FLOW_SPEED = 0.07;
  function tick() {
    if (disposed) return;
    raf = requestAnimationFrame(tick);
    const now = performance.now(), dt = Math.min(0.05, (now - last) / 1000); last = now; elapsed += dt; const t = elapsed;

    if (tw) {
      const k = Math.min(1, (performance.now() - tw.t0) / tw.ms), e = ease(k);
      camera.position.lerpVectors(tw.p0, tw.p1, e); camera.position.y += Math.sin(Math.PI * e) * tw.lift;
      controls.target.lerpVectors(tw.g0, tw.g1, e);
      if (k >= 1) { tw = null; cb.onArrive && cb.onArrive(); }
    }
    controls.target.x = Math.max(-HW, Math.min(HW, controls.target.x));
    controls.target.z = Math.max(-HD, Math.min(HD, controls.target.z));
    controls.target.y = Math.max(0, Math.min(14, controls.target.y));
    controls.update();

    nf += (nightTarget - nf) * Math.min(1, dt * 2.4);
    if (Math.abs(nf - lastNf) > 0.002) { applyNight(nf); lastNf = nf; }

    // hover
    if (pointer && !pdown) {
      const id = pick(pointer.x, pointer.y);
      if (id !== hoverId) { hoverId = id; el.style.cursor = id ? 'pointer' : ''; cb.onHover && cb.onHover(id); }
    } else if (!pointer && hoverId) { hoverId = null; cb.onHover && cb.onHover(null); }
    Object.values(itemMap).forEach((it) => {
      const target = it.item.id === hoverId || it.item.id === selectedId ? 1 : 0;
      it.hover += (target - it.hover) * Math.min(1, dt * 9);
      it.group.scale.set(1 + it.hover * 0.04, 1 + it.hover * 0.06, 1 + it.hover * 0.04);
      if (it.group.userData.spin) it.group.userData.spin.rotation.y = t * 1.2;
    });

    // flows
    let idx = 0;
    curves.forEach((c, ci) => {
      for (let p = 0; p < PER; p++) {
        const u = (t * FLOW_SPEED + p / PER + ci * 0.137) % 1;
        c.getPoint(u, v3);
        const s = 0.5 + Math.sin(u * Math.PI) * 0.5;
        tmpM.compose(v3, tmpQ.identity(), tmpS.set(s, s, s));
        flowMesh.setMatrixAt(idx++, tmpM);
      }
    });
    tmpS.set(1, 1, 1);
    flowMesh.instanceMatrix.needsUpdate = true;

    // cars
    cars.forEach((c, i) => {
      c.s += c.dir * c.v * dt;
      if (c.s > c.r.half) c.s = -c.r.half; else if (c.s < -c.r.half) c.s = c.r.half;
      if (c.r.axis === 'z') { tmpP.set(c.r.c + c.lane, 0.55, c.s); tmpQ.setFromAxisAngle(upY, Math.PI / 2); }
      else { tmpP.set(c.s, 0.55, c.r.c + c.lane); tmpQ.identity(); }
      tmpM.compose(tmpP, tmpQ, tmpS);
      carMesh.setMatrixAt(i, tmpM);
    });
    carMesh.instanceMatrix.needsUpdate = true;

    // clouds
    clouds.forEach((c) => { c.sp.position.x += c.v * dt; if (c.sp.position.x > 170) c.sp.position.x = -170; });

    // marker
    if (selectedId) {
      const it = itemMap[selectedId];
      marker.position.copy(it.pos);
      const s = it.fp * 0.9 * (1 + Math.sin(t * 3) * 0.05); ring.scale.set(s, s, s);
      beam.scale.y = 1; beam.position.y = 20;
    }

    // labels
    const W = host.clientWidth, H = host.clientHeight;
    Object.values(districtMap).forEach((dm) => {
      v3.copy(dm.center); v3.y = 1; v3.project(camera);
      const vis = v3.z < 1 && Math.abs(v3.x) < 1.25 && Math.abs(v3.y) < 1.25;
      dm.el.style.opacity = vis ? '1' : '0'; dm.el.style.pointerEvents = vis ? 'auto' : 'none';
      dm.el.style.transform = `translate3d(${((v3.x * 0.5 + 0.5) * W).toFixed(1)}px,${((-v3.y * 0.5 + 0.5) * H).toFixed(1)}px,0) translate(-50%,-50%)`;
      dm.el.classList.toggle('dim', camera.position.distanceTo(dm.center) < 52);
    });
    Object.values(itemMap).forEach((it) => {
      v3.copy(it.pos); v3.y += it.h + 2.2; v3.project(camera);
      const d = camera.position.distanceTo(it.pos);
      const on = (d < 44 || it.item.id === hoverId || it.item.id === selectedId) && v3.z < 1;
      it.el.style.opacity = on ? '1' : '0';
      it.el.classList.toggle('hot', it.item.id === hoverId || it.item.id === selectedId);
      it.el.style.transform = `translate3d(${((v3.x * 0.5 + 0.5) * W).toFixed(1)}px,${((-v3.y * 0.5 + 0.5) * H).toFixed(1)}px,0) translate(-50%,-100%)`;
    });

    renderer.render(scene, camera);
  }
  tick();
  cb.onReady && cb.onReady();

  return {
    overview: (ms) => fly(overviewView(), ms),
    flyToDistrict: (id, ms) => districtMap[id] && fly(districtView(id), ms),
    flyToItem: (id, ms) => itemMap[id] && fly(itemView(id), ms),
    select(id) {
      selectedId = id; marker.visible = !!id;
      if (id) { const c = new THREE.Color(itemMap[id].district.color); ring.material.color.copy(c); beam.material.color.copy(c); }
    },
    setNight(b) { nightTarget = b ? 1 : 0; },
    stopFlight() { tw = null; },
    dispose() {
      disposed = true; cancelAnimationFrame(raf); ro.disconnect();
      el.removeEventListener('pointermove', onMove); el.removeEventListener('pointerleave', onLeave);
      el.removeEventListener('pointerdown', onDown); el.removeEventListener('pointerup', onUp);
      controls.dispose();
      scene.traverse((o) => {
        if (o.geometry) o.geometry.dispose();
        if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => { m.map && m.map.dispose(); m.dispose(); });
      });
      disposables.forEach((d) => d.dispose && d.dispose());
      [winMap, winEmit, groundTex, cloudTex].forEach((t) => t.dispose());
      renderer.dispose(); renderer.forceContextLoss();
      el.remove(); labelRoot.remove();
    },
  };
}
