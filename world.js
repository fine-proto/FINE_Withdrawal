/* 3D 무대: 재질, 자동차, 사람, 고사상, 배경 */
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const INK = '#1d1713', BLACKHAN = '"Black Han Sans","IBM Plex Sans KR",sans-serif';
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = u => u * u * (3 - 2 * u), lerp = (a, b, u) => a + (b - a) * u;
const mats = {};
const mat = (c, r = .55, m = 0) => mats[c + r + m] || (mats[c + r + m] = new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m }));
function mesh(g, m, x = 0, y = 0, z = 0, parent) {
  const o = new THREE.Mesh(g, typeof m === 'string' ? mat(m) : m);
  o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; if (parent) parent.add(o); return o;
}
const ball = new THREE.SphereGeometry(1, 28, 20), rod = new THREE.CylinderGeometry(1, 1, 1, 18), box = new THREE.BoxGeometry(1, 1, 1);
const blob = (m, x, y, z, a, b, c, p) => { const o = mesh(ball, m, x, y, z, p); o.scale.set(a, b, c); return o; };
const cyl = (m, x, y, z, r, h, p) => { const o = mesh(rod, m, x, y, z, p); o.scale.set(r, h, r); return o; };
const cube = (m, x, y, z, a, b, c, p) => { const o = mesh(box, m, x, y, z, p); o.scale.set(a, b, c); return o; };

/* 각진 곳은 살리고 곡면만 부드럽게 */
function smooth(g, crease = .75) {
  if (g.index) g = g.toNonIndexed();
  const p = g.attributes.position, n = p.count, F = [], M = new Map(), a = V3(), b = V3(), c = V3(), N = new Float32Array(n * 3), lim = Math.cos(crease);
  const key = i => Math.round(p.getX(i) * 2e3) + ',' + Math.round(p.getY(i) * 2e3) + ',' + Math.round(p.getZ(i) * 2e3);
  for (let i = 0; i < n; i += 3) {
    a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1); c.fromBufferAttribute(p, i + 2);
    const f = c.clone().sub(b).cross(a.clone().sub(b)); f.u = f.clone().normalize(); F.push(f);
    for (let k = 0; k < 3; k++) { const q = key(i + k); (M.get(q) || M.set(q, []).get(q)).push(f); }
  }
  for (let i = 0; i < n; i++) {
    const f = F[i / 3 | 0], s = V3(); for (const o of M.get(key(i))) if (o.u.dot(f.u) > lim) s.add(o);
    s.normalize().toArray(N, i * 3);
  }
  g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); return g;
}
/* (앞뒤 z, 높이 y) 단면을 좌우로 밀어 만든 덩어리. 폭 w, 모서리 둥글기 b */
function slab(shape, w, b, seg = 5) {
  const g = new THREE.ExtrudeGeometry(shape, { depth: w - 2 * b, bevelEnabled: b > 0, bevelThickness: b, bevelSize: b, bevelSegments: seg, curveSegments: 16 });
  g.translate(0, 0, -(w - 2 * b) / 2); g.rotateY(-Math.PI / 2); return smooth(g);
}
function rrect(w, h, r) {
  const s = new THREE.Shape(), x = w / 2, y = h / 2;
  s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, -y + r); s.lineTo(x, y - r); s.quadraticCurveTo(x, y, x - r, y);
  s.lineTo(-x + r, y); s.quadraticCurveTo(-x, y, -x, y - r); s.lineTo(-x, -y + r); s.quadraticCurveTo(-x, -y, -x + r, -y); return s;
}
function pad(w, h, d, r) { // 정면을 보는 둥근 판
  const b = Math.min(d / 2.2, r / 2, .06), g = new THREE.ExtrudeGeometry(rrect(w - 2 * b, h - 2 * b, Math.max(r - b, .001)), { depth: d - 2 * b, bevelThickness: b, bevelSize: b, bevelSegments: 3, curveSegments: 8 });
  g.translate(0, 0, -(d - 2 * b) / 2); return smooth(g);
}
/* 그림을 그려 붙이는 면 */
function paintTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  t.paint = (...a) => { const g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h); g.lineCap = g.lineJoin = 'round'; g.textAlign = 'center'; g.textBaseline = 'middle'; draw(g, w, h, ...a); t.needsUpdate = true; }; t.paint(); return t;
}
function planar(g) { const p = g.attributes.position, u = g.attributes.uv; g.computeBoundingBox(); const { min, max } = g.boundingBox; for (let i = 0; i < p.count; i++)u.setXY(i, (p.getX(i) - min.x) / (max.x - min.x), (p.getY(i) - min.y) / (max.y - min.y)); return g; }
const faceBall = planar(ball.clone());
const decal = (t, o) => new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: .6, polygonOffset: true, polygonOffsetFactor: -2, depthWrite: false, ...o });
const arc = (g, x, y, r, up, lw) => { g.lineWidth = lw; g.strokeStyle = INK; g.beginPath(); if (up) g.arc(x, y + r * .45, r, Math.PI * 1.12, Math.PI * 1.88); else g.arc(x, y - r * .45, r, Math.PI * .12, Math.PI * .88); g.stroke(); };

/* ---------- 자동차 네 대 ---------- */
const CAR = {
  sedan: { L: 2.12, W: 1.96, hood: 1.0, belt: 1.06, top: 1.6, cf: .72, rf: .02, rr: -.78, cr: -1.5, eye: [.56, .83, .25, .225], iris: '#b98246', lid: .3, brow: .05, mw: .44, cheek: 0 },
  suv: { L: 1.98, W: 2.02, hood: 1.24, belt: 1.32, top: 2.02, cf: .72, rf: .4, rr: -1.55, cr: -1.72, eye: [.58, .97, .26, .26], iris: '#3f9f6a', lid: .16, brow: .1, mw: .38, cheek: 0 },
  mini: { L: 1.55, W: 1.72, hood: 1.08, belt: 1.16, top: 1.84, cf: .72, rf: .22, rr: -.82, cr: -1.22, eye: [.43, .87, .275, .29], iris: '#3f8fd6', lid: .08, brow: .03, mw: .23, cheek: 1 },
  truck: { L: 1.95, W: 1.9, hood: 1.18, belt: 1.24, top: 2.22, cf: 1.6, rf: 1.02, rr: -1.62, cr: -1.7, eye: [.52, .9, .235, .27], iris: '#8a74d6', lid: .2, brow: .04, mw: .26, cheek: 1 }
};
function makeCar(type) {
  const s = CAR[type], G = new THREE.Group(), { L, W } = s, b = .17, R = .4, wz = L - .88;
  const paint = new THREE.MeshStandardMaterial({ roughness: .32, metalness: .04 }), deep = new THREE.MeshStandardMaterial({ roughness: .5 }), glass = mat('#1f4558', .12, .1), trim = mat('#26272c', .6);
  const f = L - b, y0 = .27 + b, h = s.hood - b, be = s.belt - b, sh = new THREE.Shape(), ar = R + .06 + b;
  const aw = Math.asin((y0 - .4) / ar), ax = ar * Math.cos(aw); sh.moveTo(-f, y0); sh.lineTo(-wz - ax, y0); sh.absarc(-wz, .4, ar, Math.PI - aw, aw, true); sh.lineTo(wz - ax, y0); sh.absarc(wz, .4, ar, Math.PI - aw, aw, true); sh.lineTo(f, y0);
  sh.lineTo(f, h - .2); sh.quadraticCurveTo(f, h - .02, f - .3, h); sh.lineTo(s.cf, be); sh.lineTo(-f + .3, be); sh.quadraticCurveTo(-f, be, -f, be - .3); sh.closePath();
  mesh(slab(sh, W, b), paint, 0, 0, 0, G);
  // 지붕과 창문
  const b2 = .13, cw = W * .84, yb = s.belt - .12, yt = s.top - b2, c = new THREE.Shape();
  c.moveTo(s.cr, yb); c.lineTo(s.cf, yb); c.lineTo(s.rf + .06, yt - .1); c.quadraticCurveTo(s.rf, yt, s.rf - .16, yt); c.lineTo(s.rr + .16, yt); c.quadraticCurveTo(s.rr, yt, s.rr - .06, yt - .12); c.closePath();
  mesh(slab(c, cw, b2), paint, 0, 0, 0, G);
  const pane = (z0, z1, dir) => { // 앞유리, 뒷유리
    const dz = z1 - z0, dy = yt - yb, len = Math.hypot(dz, dy), nz = dir * dy / len, ny = -dir * dz / len, u = .57, P = new THREE.Group();
    P.position.set(0, lerp(yb, yt, u) + ny * (b2 + .012), lerp(z0, z1, u) + nz * (b2 + .012)); P.rotation.order = 'YXZ'; P.rotation.y = dir < 0 ? Math.PI : 0; P.rotation.x = -Math.asin(ny); G.add(P);
    const H = len * .74, w = cw * .82; mesh(pad(w, H, .03, .12), glass, 0, 0, 0, P);
    const gl = new THREE.MeshBasicMaterial({ color: '#cdeaf2', transparent: true, opacity: .3 }), a = mesh(new THREE.PlaneGeometry(.09, H * .82), gl, -w * .24, 0, .021, P), k = mesh(new THREE.PlaneGeometry(.04, H * .82), gl, -w * .24 + .11, 0, .021, P); a.rotation.z = k.rotation.z = -.35; a.castShadow = k.castShadow = false; return [P, H];
  };
  const [wp, wh] = pane(s.cf, s.rf, 1); pane(s.cr, s.cr + (s.rr - .06 - s.cr) * (yt - yb) / (yt - .12 - yb), -1);
  mesh(pad(.3, .14, .1, .05), '#111114', 0, wh / 2 - .06, .06, wp); const lens = cyl('#4d6a80', -.05, wh / 2 - .06, .115, .042, .03, wp); lens.rotation.x = Math.PI / 2; blob(new THREE.MeshBasicMaterial({ color: '#ff6a13' }), .08, wh / 2 - .06, .11, .018, .018, .01, wp);
  const ya = s.belt + .03, yc = yt - .03, zf = y => lerp(s.cf, s.rf, (y - yb) / (yt - yb)) - .04, zr = y => lerp(s.cr, s.rr, (y - yb) / (yt - yb)) + .04, mid = (s.rf + s.rr) / 2;
  for (const k of [-1, 1]) for (const [p, q] of [[mid + .05, 0], [mid - .05, 1]]) { const w = new THREE.Shape(), B = .05; w.moveTo(p + (q ? -B : B), ya + B); w.lineTo(p + (q ? -B : B), yc - B); w.lineTo(q ? zr(yc) + B : zf(yc) - B, yc - B); w.lineTo(q ? zr(ya) + B : zf(ya) - B, ya + B); w.closePath(); const g = slab(w, .13, B, 3); mesh(g, glass, k * (cw / 2 - .053), 0, 0, G); }
  // 범퍼, 문, 손잡이, 등
  mesh(pad(W * .93, .2, .2, .09), type === 'suv' || type === 'truck' ? trim : deep, 0, .39, L - .02, G); mesh(pad(W * .93, .2, .2, .09), trim, 0, .39, -L + .02, G);
  for (const k of [-1, 1]) {
    mesh(pad(.2, .05, .05, .02), deep, k * (W / 2 + .012), s.belt - .2, mid + .32, G).rotation.y = Math.PI / 2;
    mesh(pad(.24, .15, .06, .05), mat('#e0301f', .3), k * (W / 2 - .3), s.belt - .28, -L, G);
    const mz = s.cf - .1, M = blob(paint, k * (W / 2 + .2), s.belt + .1, mz, .15, .115, .08, G); M.name = k > 0 ? 'mirror' : ''; blob(glass, k * (W / 2 + .2), s.belt + .1, mz - .035, .12, .085, .05, G); const st = cyl(trim, k * (W / 2 + .04), s.belt + .03, mz, .03, .24, G); st.rotation.z = k * 1.15;
  }
  if (type === 'suv') { for (const k of [-1, 1]) { cube(trim, k * cw * .38, s.top + .05, mid, .05, .05, 1.35, G); for (const z of [-.6, .6]) cube(trim, k * cw * .38, s.top + .01, mid + z, .05, .08, .08, G); } mesh(pad(.9, .1, .06, .04), '#c9d0d6', 0, .33, L + .1, G); }
  if (type === 'sedan') { mesh(pad(W * .8, .035, .03, .015), '#dfe4e8', 0, .43, L + .095, G); }
  if (type === 'truck') { cube(trim, 0, .34, 0, W * .97, .16, L * 1.1, G); }
  // 바퀴
  const wheels = {}, hubs = []; for (const x of [1, -1]) for (const z of [1, -1]) {
    const w = new THREE.Group(); w.position.set(x * (W / 2 - .12), R, z * wz); G.add(w);
    const t = mesh(tyre, '#1c1c1f', 0, 0, 0, w); t.rotation.y = Math.PI / 2; const h2 = cyl(mat('#d3d9de', .3), x * .115, 0, 0, .255, .1, w); h2.rotation.z = Math.PI / 2;
    const tx = paintTex(192, 192, hubFace), fc = mesh(new THREE.CircleGeometry(.215, 28), new THREE.MeshStandardMaterial({ map: tx, roughness: .5 }), x * .168, 0, 0, w); fc.rotation.y = x * Math.PI / 2; fc.castShadow = false; hubs.push(tx);
    const milk = []; for (let i = 0; i < 17; i++) { const a = (i % 2 ? 1 : -1) * Math.ceil(i / 2) * .3, m = blob(MILK, x * .13, Math.cos(a) * .325, Math.sin(a) * .325, .001, .001, .001, w); milk.push(m); }
    wheels[(x > 0 ? 'L' : 'R') + (z > 0 ? 'F' : 'B')] = { g: w, tx, milk, x, z: z * wz };
  }
  // 얼굴
  const [ex, ey, rx, ry] = s.eye, eyes = [-1, 1].map(k => { const t = paintTex(256, 256, drawEye, 'norm', k, s); blob(deep, k * ex, ey, L - .045, rx + .04, ry + .04, .1, G); const e = mesh(faceBall, new THREE.MeshStandardMaterial({ map: t, roughness: .18 }), k * ex, ey, L - .012, G); e.scale.set(rx, ry, .125); return { t, k }; });
  const browM = mat('#241a17', .7), brows = [-1, 1].map(k => { const o = mesh(new THREE.CapsuleGeometry(.018 + s.brow * .32, rx * 1.25, 6, 12), browM, k * ex, ey + ry + .085, L + .02, G); o.rotation.z = Math.PI / 2; o.k = k; return o; });
  const mt = paintTex(512, 256, drawMouth, 'norm', s), mo = mesh(new THREE.PlaneGeometry(1.3, .65), decal(mt), 0, ey - .13, L + .006, G); mo.castShadow = false;
  const pt = paintTex(320, 88, (g, w, h2, n = '내 차') => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h2); g.strokeStyle = INK; g.lineWidth = 7; g.strokeRect(5, 5, w - 10, h2 - 10); g.fillStyle = INK; g.font = '52px ' + BLACKHAN; g.fillText(n, w / 2, h2 / 2 + 3, w - 36); });
  const pl = mesh(new THREE.BoxGeometry(.74, .204, .02), [0, 1, 2, 3, 4, 5].map(i => i === 4 ? new THREE.MeshStandardMaterial({ map: pt, roughness: .6 }) : mat('#fff')), 0, .37, L + .12, G);
  let mood = '', blink = 0;
  G.userData = {
    s, wheels, paint, plate: pt, mirror: V3(W / 2 + .2, s.belt + .1, s.cf - .1),
    color(c) { s.lidc = '#' + new THREE.Color(c).multiplyScalar(.62).getHexString(); if (mood) eyes.forEach(e => e.t.paint(mood, e.k, s, blink)); paint.color.set(c); deep.color.set(c).multiplyScalar(.45); browM.color.set(c === '#33373d' ? '#e9edf0' : '#241a17'); },
    mood(m, bl = 0) { if (m === mood && bl === blink) return; if (m !== mood) { mt.paint(m, s); brows.forEach(o => { const t = m === 'scare' ? .38 : m === 'happy' ? -.12 : type === 'sedan' ? -.12 : type === 'suv' ? -.1 : .06; o.rotation.z = Math.PI / 2 - o.k * t; o.position.y = ey + ry + .085 + (m === 'scare' || m === 'happy' ? .05 : 0); }); } mood = m; blink = bl; eyes.forEach(e => e.t.paint(m, e.k, s, bl)); }
  };
  return G;
}
const tyre = (() => { const p = [[.2, -.13], [.33, -.14], [.385, -.11], [.4, -.05], [.4, .05], [.385, .11], [.33, .14], [.2, .13]].map(a => new THREE.Vector2(a[0], a[1])), g = new THREE.LatheGeometry(p, 36); g.rotateX(Math.PI / 2); return g; })();
const MILK = mat('#fffaf0', .35);
function drawEye(g, w, h, m, k, s, blink) {
  if (!s) return; const G = g.createLinearGradient(0, 0, 0, h); G.addColorStop(0, '#e9eef2'); G.addColorStop(.35, '#ffffff'); g.fillStyle = G; g.fillRect(0, 0, w, h);
  const q = s.eye[2] / s.eye[3], sm = m === 'happy' || m === 'pray' || blink; g.save(); g.translate(w / 2, h / 2); g.scale(1 / q, 1);
  if (sm) { if (m === 'happy' && !blink) arc(g, 0, -4, 66, 1, 21); else arc(g, 0, 8, 66, 0, 20); g.restore(); return; }
  const r = m === 'scare' ? 36 : 70, cx = -k * 14, cy = m === 'scare' ? 0 : 12, dot = (x, y, a, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, a, 0, 7); g.fill(); };
  dot(cx, cy, r, '#2a1d1a'); g.save(); g.beginPath(); g.arc(cx, cy, r * .9, 0, 7); g.clip(); // 눈동자 아래쪽에 고이는 빛
  g.fillStyle = s.iris; g.beginPath(); g.arc(cx, cy, r * .9, 0, 7); g.arc(cx, cy - r * .42, r * .98, 0, 7, true); g.fill('evenodd'); g.fillStyle = '#2a1d1a'; g.beginPath(); g.arc(cx, cy - r * .42, r * .98, 0, 7); g.fill(); g.restore();
  dot(cx + r * .34, cy - r * .36, r * .25, '#fff'); dot(cx - r * .34, cy + r * .1, r * .11, '#fff'); g.restore();
  if (s.lid && m !== 'scare') { const y = h * s.lid; g.fillStyle = s.lidc || '#5b4a45'; g.beginPath(); g.moveTo(0, 0); g.lineTo(w, 0); g.lineTo(w, y + 16); g.quadraticCurveTo(w / 2, y - 26, 0, y + 16); g.fill(); g.strokeStyle = '#2a1d1a'; g.lineWidth = 9; g.beginPath(); g.moveTo(0, y + 16); g.quadraticCurveTo(w / 2, y - 26, w, y + 16); g.stroke(); }
}
function drawMouth(g, w, h, m, s) {
  if (!s) return; const M = s.mw / .65 * (w / 2), cx = w / 2, y = 88;
  if (s.cheek || m === 'happy') { g.fillStyle = m === 'happy' ? '#ff6f78cc' : '#ff6f7888'; for (const k of [-1, 1]) { g.beginPath(); g.ellipse(cx + k * (M + 46), y + 26, 27, 17, 0, 0, 7); g.fill(); } }
  if (m === 'scare') { g.strokeStyle = INK; g.lineWidth = 15; g.beginPath(); g.moveTo(cx - 54, y + 30); for (let i = 0; i < 4; i++)g.quadraticCurveTo(cx - 54 + 27 * i + 13, y + (i % 2 ? 58 : 2), cx - 54 + 27 * (i + 1), y + 30); g.stroke(); return; }
  const d = m === 'happy' ? 74 : m === 'pray' ? 24 : 52; const lips = () => { g.beginPath(); g.moveTo(cx - M, y); g.quadraticCurveTo(cx, y + d * .45, cx + M, y); g.quadraticCurveTo(cx + M * .8, y + d * 1.25, cx, y + d * 1.3); g.quadraticCurveTo(cx - M * .8, y + d * 1.25, cx - M, y); g.closePath(); }; lips();
  g.fillStyle = '#3a1518'; g.fill(); g.save(); g.clip(); g.fillStyle = '#f0656d'; g.beginPath(); g.ellipse(cx, y + d * 1.35, M * .62, d * .5, 0, 0, 7); g.fill(); if (!s.cheek) { g.fillStyle = '#fff'; g.beginPath(); g.moveTo(cx - M, y - 4); g.quadraticCurveTo(cx, y + d * .45, cx + M, y - 4); g.lineTo(cx + M, y + 10); g.quadraticCurveTo(cx, y + d * .45 + 26, cx - M, y + 10); g.fill(); } g.restore(); if (s.cheek) lips(); g.strokeStyle = INK; g.lineWidth = 9; g.stroke();
}
function hubFace(g, w, h, v = 0, on = 0) {
  g.fillStyle = '#f6f7f8'; g.fillRect(0, 0, w, h); g.fillStyle = `rgba(255,80,92,${.2 + v * .75})`; for (const k of [-1, 1]) { g.beginPath(); g.ellipse(96 + k * 54, 110, 19, 13, 0, 0, 7); g.fill(); }
  if (v >= 1) { arc(g, 62, 76, 17, 1, 9); arc(g, 130, 76, 17, 1, 9); } else { g.fillStyle = INK; for (const k of [-1, 1]) { g.beginPath(); g.arc(96 + k * 34, 76, 12, 0, 7); g.fill(); } g.fillStyle = '#fff'; for (const k of [-1, 1]) { g.beginPath(); g.arc(100 + k * 34, 71, 4.5, 0, 7); g.fill(); } }
  g.fillStyle = '#a5333b'; g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); if (v >= 1) { g.moveTo(66, 112); g.quadraticCurveTo(96, 170, 126, 112); g.closePath(); g.fill(); g.stroke(); } else if (on) { g.ellipse(96, 126, 13, 16, 0, 0, 7); g.fill(); g.stroke(); } else { g.moveTo(78, 118); g.quadraticCurveTo(96, 134, 114, 118); g.stroke(); }
}

/* ---------- 사람 ---------- 키 약 120, 앞은 +z */
const U = .0145;
const BOWP = {
  stand: { hip: [0, 50, 0], sh: [0, 82, 0], hd: [0, 103, 1], hp: 0, kn: [7, 27, 1.5], an: [7, 4, 0], el: [17, 66, -1], ha: [15, 50, 4] },
  fold: { hip: [0, 50, 0], sh: [0, 82, 0], hd: [0, 103, 2], hp: .12, kn: [7, 27, 1.5], an: [7, 4, 0], el: [19, 65, 6], ha: [3, 58, 15] },
  raise: { hip: [0, 50, 0], sh: [0, 82, 0], hd: [0, 103, 2], hp: .16, kn: [7, 27, 1.5], an: [7, 4, 0], el: [21, 84, 11], ha: [4, 98, 20] },
  squat: { hip: [0, 34, -9], sh: [0, 65, 4], hd: [0, 85, 10], hp: .3, kn: [9, 20, 13], an: [7, 5, -5], el: [20, 66, 16], ha: [4, 78, 27] },
  kneel: { hip: [0, 21, -9], sh: [0, 52, 1], hd: [0, 72, 6], hp: .3, kn: [9, 7, 13], an: [8, 5, -13], el: [20, 48, 14], ha: [5, 50, 28] },
  down: { hip: [0, 25, -13], sh: [0, 18, 19], hd: [0, 15, 37], hp: 1.35, kn: [9, 7, 11], an: [8, 5, -14], el: [23, 7, 27], ha: [9, 4, 44] },
  half: { hip: [0, 49, -8], sh: [0, 63, 20], hd: [0, 60, 40], hp: 1.15, kn: [7, 27, -1], an: [7, 4, 0], el: [16, 46, 22], ha: [5, 35, 23] }
};
const FULL = [[0, 'stand'], [.16, 'fold'], [.34, 'raise'], [.54, 'squat'], [.72, 'kneel'], [1, 'down']], HALF = [[0, 'stand'], [.35, 'fold'], [1, 'half']];
const two = p => ({ ...p, kn: [p.kn.map((v, i) => i ? v : -v), p.kn], an: [p.an.map((v, i) => i ? v : -v), p.an], el: [p.el.map((v, i) => i ? v : -v), p.el], ha: [p.ha.map((v, i) => i ? v : -v), p.ha] });
const mixA = (a, b, u) => Array.isArray(a) ? a.map((v, i) => mixA(v, b[i], u)) : a + (b - a) * u;
const mixPose = (a, b, u) => { const o = {}; for (const k in a) o[k] = mixA(a[k], b[k], u); return o; };
function bowPose(p, half) { const q = half ? HALF : FULL; let i = 0; while (i < q.length - 2 && p > q[i + 1][0]) i++; return two(mixPose(BOWP[q[i][1]], BOWP[q[i + 1][1]], ease(clamp((p - q[i][0]) / (q[i + 1][0] - q[i][0]))))); }
function ik(a, c, l, pole) { // 두 마디 관절의 가운데 점
  const A = V3(...a), d = V3(...c).sub(A), D = Math.min(d.length(), l * 1.98); d.normalize(); const m = Math.sqrt(Math.max(0, l * l - D * D / 4)), n = V3(...pole); n.addScaledVector(d, -n.dot(d)).normalize();
  return { mid: A.clone().addScaledVector(d, D / 2).addScaledVector(n, m).toArray(), end: A.clone().addScaledVector(d, D).toArray() };
}
/* 서서 하는 동작. hands: 사람 기준 좌표 [왼손(-x), 오른손(+x)] */
function standPose({ lean = 0, hands, walk = 0, amp = 0, crouch = 0, look = 0 }) {
  const hip = [0, 50 - crouch * 9 + Math.abs(Math.sin(walk)) * amp * 1.5, -lean * 7], sh = [0, hip[1] + 32 - lean * 7, lean * 17], hd = [0, sh[1] + 21 - lean * 3, sh[2] + 1 + lean * 6], o = { hip, sh, hd, hp: lean * .45 + look, kn: [], an: [], el: [], ha: [] };
  [-1, 1].forEach((k, i) => {
    const ph = walk + (i ? Math.PI : 0), foot = [k * 7, 4 + Math.max(0, Math.cos(ph)) * 7 * amp, Math.sin(ph) * 13 * amp], L = ik([k * 7, hip[1] - 2, hip[2]], foot, 24.5, [k * .15, 0, 1]); o.kn.push(L.mid); o.an.push(L.end);
    const t = hands && hands[i] || [k * 15, sh[1] - 32, 4 - Math.sin(ph) * 13 * amp], r = ik([k * 13, sh[1] - 2, sh[2]], t, 17.5, [k * .8, -.7, -.35]); o.el.push(r.mid); o.ha.push(r.end);
  }); return o;
}
function makeMan() {
  const G = new THREE.Group(); G.scale.setScalar(U); const white = mat('#f6f4ee', .8), skin = mat('#f4bd97', .7), shoe = mat('#343a48', .6), red = mat('#c9342b', .7), hair = mat('#2b1d18', .55), gold = mat('#ffd43b', .5);
  const caps = {}; const limb = (r1, r2, m) => { const g = new THREE.CylinderGeometry(r2, r1, 1, 16), o = mesh(g, m, 0, 0, 0, G); const a = blob(m, 0, 0, 0, r1, r1, r1, G), b = blob(m, 0, 0, 0, r2, r2, r2, G); return (p, q) => { const P = V3(...p), Q = V3(...q), d = Q.clone().sub(P), l = d.length() || .01; o.position.copy(P).addScaledVector(d, .5); o.scale.set(1, l, 1); o.quaternion.setFromUnitVectors(V3(0, 1, 0), d.divideScalar(l)); a.position.copy(P); b.position.copy(Q); }; };
  const legs = [0, 1].map(() => [limb(9.6, 8.6, white), limb(8.6, 5.6, white)]), arms = [0, 1].map(() => [limb(6.4, 6.2, white), limb(6.2, 6.8, white)]);
  const hands = [0, 1].map(() => blob(skin, 0, 0, 0, 5, 5, 5, G)), feet = [0, 1].map(() => blob(shoe, 0, 0, 0, 5.4, 4, 9.2, G)), neck = limb(4.6, 4.6, skin);
  const body = new THREE.Group(); G.add(body); const vest = mesh(new THREE.CapsuleGeometry(12.4, 17, 8, 24), red, 0, 0, 0, body); vest.scale.set(1.13, 1, .92); mesh(new THREE.CylinderGeometry(12.5, 14.2, 9, 24, 1), white, 0, -17, 0, body).scale.set(1.1, 1, .92);
  mesh(new THREE.TorusGeometry(5.6, 2.1, 10, 24), white, 0, 17.3, 0, body).rotation.x = Math.PI / 2; for (const y of [8, 0, -8]) blob(gold, 0, y, 11.6, 1.7, 1.7, 1, body); cube(gold, 0, -13.6, 0, 27.6, 1.8, 22.6, body).visible = false;
  const head = new THREE.Group(); G.add(head);
  const ft = paintTex(256, 256, (g, w, h, m = 'norm') => { g.fillStyle = '#f4bd97'; g.fillRect(0, 0, w, h); g.fillStyle = '#ff7d7a99'; for (const k of [-1, 1]) { g.beginPath(); g.ellipse(128 + k * 62, 158, 20, 13, 0, 0, 7); g.fill(); } if (m === 'happy' || m === 'pray') { for (const k of [-1, 1]) arc(g, 128 + k * 38, 128, 17, m === 'happy', 9); } else { g.fillStyle = INK; for (const k of [-1, 1]) { g.beginPath(); g.ellipse(128 + k * 38, 128, 11, 15, 0, 0, 7); g.fill(); } g.fillStyle = '#fff'; for (const k of [-1, 1]) { g.beginPath(); g.arc(132 + k * 38, 122, 4.5, 0, 7); g.fill(); } } g.strokeStyle = '#2b1d18'; g.lineWidth = 9; for (const k of [-1, 1]) { g.beginPath(); g.moveTo(128 + k * 24, 98); g.quadraticCurveTo(128 + k * 40, m === 'shout' ? 108 : 90, 128 + k * 56, m === 'shout' ? 88 : 99); g.stroke(); } g.strokeStyle = '#8c2a30'; g.fillStyle = '#8c2a30'; g.lineWidth = 7; g.beginPath(); if (m === 'happy' || m === 'shout') { g.moveTo(106, 166); g.quadraticCurveTo(128, 210, 150, 166); g.closePath(); g.fill(); } else { g.moveTo(112, 170); g.quadraticCurveTo(128, 182, 144, 170); g.stroke(); } });
  const f = mesh(faceBall, new THREE.MeshStandardMaterial({ map: ft, roughness: .7 }), 0, 0, 0, head); f.scale.set(15, 14.6, 14.4);
  const cap = mesh(new THREE.SphereGeometry(15.9, 30, 20, 0, 6.3, 0, 1.72), hair, 0, .8, -.9, head); cap.rotation.x = -.62; blob(hair, 0, 16.5, -4, 4.8, 5.6, 4.8, head); const tie = mesh(new THREE.TorusGeometry(4, 1.2, 8, 18), red, 0, 13.6, -3.4, head); tie.rotation.x = 1.4;
  const hb = mesh(new THREE.TorusGeometry(15.6, 1.5, 8, 40), mat('#fff', .7), 0, 4.8, -.2, head); hb.rotation.x = Math.PI / 2 - .22; for (const k of [-1, 1]) blob(skin, k * 15, -1.5, -1, 2.4, 3.6, 2.6, head); blob(skin, 0, -2, 14.4, 2, 1.8, 1.8, head);
  let face = 'norm';
  G.userData = {
    face(m) { if (m !== face) { face = m; ft.paint(m); } }, repaint() { ft.paint(face); }, hands,
    set(p) {
      const X = V3(1, 0, 0), a = V3(...p.hip), b = V3(...p.sh), Y = b.clone().sub(a).normalize(), Z = X.clone().cross(Y); body.position.copy(a).lerp(b, .52); body.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, Z));
      const at = (o, x, y) => [o[0] + x, o[1] + y, o[2]];
      [-1, 1].forEach((k, i) => {
        const th = at(p.hip, k * 6.5, -2), A = p.an[i], kn = p.kn[i]; legs[i][0](th, kn); legs[i][1](kn, [A[0], A[1] + 2, A[2]]); const kneel = clamp((kn[2] - A[2] - 14) / 10); feet[i].position.set(A[0], A[1] + .3, A[2] + lerp(4, -4, kneel)); feet[i].rotation.x = kneel * .5;
        const s = V3(...p.sh).addScaledVector(Y, -4).addScaledVector(X, k * 13); arms[i][0](s.toArray(), p.el[i]); arms[i][1](p.el[i], p.ha[i]); hands[i].position.set(...p.ha[i]).addScaledVector(V3(...p.ha[i]).sub(V3(...p.el[i])).normalize(), 4.5);
      });
      neck(p.sh, p.hd); head.position.set(...p.hd); head.rotation.x = p.hp;
    }
  }; return G;
}

/* ---------- 고사 물건 ---------- */
function envelope() { // 폭 1 기준
  const t = paintTex(256, 128, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.strokeStyle = '#d8cfc4'; g.lineWidth = 5; g.strokeRect(3, 3, w - 6, h - 6); g.fillStyle = '#c9241b'; g.font = '66px ' + BLACKHAN; g.fillText('무사고', w / 2, h / 2 + 4); });
  const m = new THREE.MeshStandardMaterial({ map: t, roughness: .8 }), o = mesh(new THREE.BoxGeometry(1, .5, .03), [0, 1, 2, 3, 4, 5].map(i => i > 3 ? m : mat('#fff'))); o.userData.t = t; return o;
}
function kettle() { // 사람 크기 단위(U). 주둥이는 +z, 손잡이는 위
  const G = new THREE.Group(), br = mat('#e2b43c', .32, .15), dk = mat('#a5761f', .4, .1), K = new THREE.Group(); G.add(K); K.position.y = -23;
  const p = [[0, -11], [9, -11], [13, -8], [15, -1], [14, 5], [10, 10], [6.5, 11.5], [0, 11.5]].map(a => new THREE.Vector2(...a)); mesh(new THREE.LatheGeometry(new THREE.SplineCurve(p).getPoints(26), 30), br, 0, 0, 0, K);
  const c = new THREE.CatmullRomCurve3([V3(0, -2, 11), V3(0, 1, 18), V3(0, 8, 22), V3(0, 12, 27)]); mesh(new THREE.TubeGeometry(c, 14, 3, 12), br, 0, 0, 0, K); const tip = new THREE.Object3D(); tip.position.set(0, 12, 28); K.add(tip);
  mesh(new THREE.TorusGeometry(7.6, 1.2, 8, 26), dk, 0, 10.6, 0, K).rotation.x = Math.PI / 2; blob(dk, 0, 13.6, 0, 2.6, 2.4, 2.6, K); const h = mesh(new THREE.TorusGeometry(12.5, 1.6, 10, 26, Math.PI), dk, 0, 8, 0, K); h.rotation.y = Math.PI / 2; h.scale.y = 1.2; G.userData = { tip, K }; return G;
}
function dryFish() { // 고리(원점)에 매달린 북어, 길이 약 .75m
  const G = new THREE.Group(), b = mat('#c99a56', .8), d = mat('#a4753a', .8), w = mat('#fff', .8); cyl(w, 0, -.05, 0, .008, .1, G); blob(b, 0, -.34, 0, .095, .27, .075, G); blob(d, 0, -.13, .012, .055, .05, .05, G); blob('#4b2a12', 0, -.095, .025, .032, .022, .035, G);
  for (const k of [-1, 1]) { blob(w, k * .05, -.18, .055, .026, .026, .014, G); blob(INK, k * .05, -.18, .067, .013, .013, .008, G); const t = blob(d, k * .05, -.64, 0, .04, .1, .014, G); t.rotation.z = k * .5; }
  for (const y of [-.3, -.33, -.36]) { const r = mesh(new THREE.TorusGeometry(.094, .0105, 8, 24), w, 0, y, 0, G); r.rotation.x = Math.PI / 2; r.scale.y = .82; } for (const k of [0, 1]) { const s = cyl(w, .1 + k * .025, -.45, .03, .006, .24, G); s.rotation.z = .12 + k * .1; } return G;
}
function makeTable() {
  const G = new THREE.Group(), red = mat('#a3281d', .35), dk = mat('#7a1b13', .4), T = .74; mesh(new THREE.BoxGeometry(2.5, .08, .95), red, 0, T, 0, G); mesh(new THREE.BoxGeometry(2.34, .13, .8), dk, 0, T - .1, 0, G); for (const x of [-1.1, 1.1]) for (const z of [-.34, .34]) mesh(new THREE.CylinderGeometry(.055, .035, T, 12), dk, x, T / 2, z, G);
  const y = T + .04; for (let i = 0; i < 4; i++) { cube('#7d3a35', -.68, y + .05 + i * .1, .02, .42, .07, .36, G); if (i < 3) cube('#f6e7dd', -.68, y + .1 + i * .1, .02, .41, .03, .35, G); }
  cyl('#f3ead9', .68, y + .02, .02, .27, .04, G); for (const [x, h, z, c] of [[.57, .15, .1, '#d9361f'], [.79, .15, .1, '#d9361f'], [.68, .15, -.1, '#d9361f'], [.68, .32, .03, '#f0a429']]) { blob(c, x, y + h, z, .115, .108, .115, G); cyl('#5b3a1c', x, y + h + .115, z, .01, .05, G); }
  const flames = []; for (const x of [-1.08, 1.08]) { cyl('#c79a2b', x, y + .02, .22, .08, .04, G); cyl('#fff', x, y + .2, .22, .04, .34, G); const f = blob(new THREE.MeshBasicMaterial({ color: '#ffb01f' }), x, y + .43, .22, .035, .075, .035, G); f.castShadow = false; flames.push(f); }
  // 돼지머리
  const P = new THREE.Group(); cyl('#f3ead9', 0, y + .02, .06, .4, .04, G); P.position.set(0, y + .34, .06); G.add(P); const pk = mat('#f7a9ab', .6), pd = mat('#ee8a90', .6);
  const t = paintTex(256, 256, (g, w, h, m) => { g.fillStyle = '#f7a9ab'; g.fillRect(0, 0, w, h); g.fillStyle = '#f2666f88'; for (const k of [-1, 1]) { g.beginPath(); g.ellipse(128 + k * 66, 150, 18, 12, 0, 0, 7); g.fill(); } if (m) { arc(g, 78, 104, 19, 1, 9); arc(g, 178, 104, 19, 1, 9); } else { g.strokeStyle = INK; g.lineWidth = 9; for (const k of [-1, 1]) { g.beginPath(); g.moveTo(128 + k * 34, 104); g.lineTo(128 + k * 66, 104); g.stroke(); } } g.strokeStyle = '#8c3a42'; g.lineWidth = 8; g.beginPath(); g.moveTo(80, 186); g.quadraticCurveTo(128, m ? 226 : 204, 176, 186); g.stroke(); });
  const hd = mesh(faceBall, new THREE.MeshStandardMaterial({ map: t, roughness: .6 }), 0, 0, 0, P); hd.scale.set(.38, .31, .34); const sn = mesh(new THREE.CylinderGeometry(.115, .13, .12, 26), pd, 0, -.03, .34, P); sn.rotation.x = Math.PI / 2; for (const k of [-1, 1]) { const n = blob('#8c3a42', k * .045, -.03, .402, .022, .032, .008, P); n.castShadow = false; const e = mesh(new THREE.ConeGeometry(.13, .24, 20), pk, k * .25, .27, .02, P); e.rotation.set(.35, 0, -k * .5); e.scale.z = .45; }
  G.userData = { pig: P, face: t, mouth: V3(0, -.21, .375), flames }; return G;
}
function makeGhost() {
  const G = new THREE.Group(), m = mat('#43306e', .6), p = [[0, .62], [.24, .58], [.42, .4], [.5, .1], [.52, -.2], [.56, -.45], [.46, -.5], [0, -.42]].map(a => new THREE.Vector2(...a)); mesh(new THREE.LatheGeometry(new THREE.SplineCurve(p).getPoints(30), 34), m, 0, 0, 0, G); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283; blob(m, Math.sin(a) * .44, -.47, Math.cos(a) * .44, .15, .15, .15, G); }
  for (const k of [-1, 1]) { blob('#fff', k * .17, .2, .42, .085, .1, .05, G); blob(INK, k * .155, .185, .463, .036, .045, .02, G); const b = mesh(new THREE.CapsuleGeometry(.025, .18, 6, 10), '#ffd43b', k * .18, .345, .41, G); b.rotation.z = Math.PI / 2 + k * .45; const h = mesh(new THREE.ConeGeometry(.07, .22, 14), '#ffd43b', k * .2, .66, .05, G); h.rotation.z = -k * .35; }
  const t = paintTex(384, 128, (g, w, h, s = '액운') => { g.font = '88px ' + BLACKHAN; g.lineWidth = 12; g.strokeStyle = '#1d1238'; g.strokeText(s, w / 2, h / 2 + 4); g.fillStyle = '#fff'; g.fillText(s, w / 2, h / 2 + 4); }); const l = mesh(new THREE.PlaneGeometry(1.02, .34), decal(t, { depthTest: true }), 0, -.1, .6, G); l.castShadow = false; G.userData.t = t; return G;
}

/* ---------- 배경: 일월오봉도 ---------- */
function makeWorld(scene) {
  const sky = paintTex(8, 256, (g, w, h) => { const G = g.createLinearGradient(0, 0, 0, h); G.addColorStop(0, '#2b7da8'); G.addColorStop(.55, '#8accdc'); G.addColorStop(1, '#d8f0ec'); g.fillStyle = G; g.fillRect(0, 0, w, h); }); scene.background = sky; scene.fog = new THREE.Fog('#a9dbe3', 22, 62);
  const gr = mesh(new THREE.CircleGeometry(60, 48), mat('#97999d', .95), 0, 0, 0, scene); gr.rotation.x = -Math.PI / 2; gr.castShadow = false;
  const line = (x, z, w, d) => { const o = mesh(new THREE.PlaneGeometry(w, d), mat('#ffffff', .9), x, .006, z, scene); o.rotation.x = -Math.PI / 2; o.castShadow = false; }; for (let i = -3; i <= 3; i++)line(i * 3.9 + 1.95, -.2, .12, 5.4); line(0, -2.95, 27.4, .12);
  const bell = [], N = 22; for (let i = 0; i <= N; i++) { const u = i / N; bell.push(new THREE.Vector2(u, Math.pow(Math.cos(u * Math.PI / 2), 1.7))); } const hill = new THREE.LatheGeometry(bell.reverse(), 28), cs = ['#2f8b86', '#57ac84', '#3f9a8a', '#4fa57f'];
  for (let i = 0; i < 17; i++) { const a = i / 17 * 6.283 + .18, r = 29 + (i % 3) * 3, o = mesh(hill, mat(cs[i % 4], .9), Math.sin(a) * r, -.2, -Math.cos(a) * r, scene); const h = 8 + (i * 7 % 5) * 1.5; o.scale.set(7.5, h, 7.5); o.castShadow = false; }
  for (const [x, h, c] of [[0, 14, '#2f8b86'], [-7.5, 10, '#57ac84'], [7.5, 10, '#57ac84']]) { const o = mesh(hill, mat(c, .9), x, -.2, -25 + Math.abs(x) * .3, scene); o.scale.set(6, h, 6); o.castShadow = false; }
  for (const [x, c, r] of [[-9.5, '#e8361f', 2.3], [9.5, '#fffdf2', 2]]) { const o = mesh(ball, new THREE.MeshBasicMaterial({ color: c, fog: false }), x, 14.5, -31, scene); o.scale.setScalar(r); o.castShadow = false; }
  const n = 92, ring = (r, d, c, y) => { const g = new THREE.CylinderGeometry(r, r, .3, 26); g.rotateX(Math.PI / 2); const I = new THREE.InstancedMesh(g, mat(c, .7), n), M = new THREE.Object3D(); for (let i = 0; i < n; i++) { const a = i / n * 6.283; M.position.set(Math.sin(a) * d, y, Math.cos(a) * d); M.rotation.y = a; M.updateMatrix(); I.setMatrixAt(i, M.matrix); } scene.add(I); }; ring(.98, 18, '#ffffff', .05); ring(.86, 17.9, '#1f7aa3', .05); ring(.54, 17.8, '#e6f6f7', .05); ring(.34, 17.7, '#1f7aa3', .05);
  const tr = mat('#9c3f22', .9), lf = mat('#1b7257', .9), l2 = mat('#2f9068', .9); for (const [x, z, s] of [[-5.6, -7, 1.15], [5.8, -7.2, 1.05], [-11.5, -3, 1], [11.8, -2.5, 1.1], [-12.5, 5, .95], [12.6, 5.5, 1], [-8, 13, 1], [9, 13, 1]]) { const P = new THREE.Group(); P.position.set(x, 0, z); P.scale.setScalar(s); scene.add(P); const a = mesh(new THREE.CylinderGeometry(.13, .22, 3.4, 12), tr, 0, 1.6, 0, P); a.rotation.z = .08; for (const [u, v, w, r] of [[-.8, 2.7, 0, 1.05], [.75, 3.1, .2, 1.05], [0, 3.75, 0, 1.15], [.3, 2.4, -.5, .8]]) { blob(lf, u, v, w, r, r * .4, r * .85, P); blob(l2, u - .1, v + .12, w + .05, r * .8, r * .33, r * .7, P); } }
  for (const [x, y, z, s] of [[-4, 9.5, -22, 1.1], [15, 11, -12, 1.3], [-16, 10, -8, 1.3], [14, 10, 14, 1.2]]) for (const [a, b, r] of [[0, 0, 1], [1.1, -.15, .75], [-1.1, -.2, .7], [.4, .45, .7]]) { const o = blob(new THREE.MeshBasicMaterial({ color: '#ffffff', fog: false }), x + a * s, y + b * s, z, r * s, r * s * .62, r * s * .7, scene); o.castShadow = false; }
  const bt = paintTex(1024, 180, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.fillStyle = '#c9241b'; g.fillRect(0, 0, w, 20); g.fillRect(0, h - 20, w, 20); g.font = '94px ' + BLACKHAN; g.fillStyle = INK; g.fillText('2027 무사고 기원', w / 2, h / 2 + 5); g.fillStyle = '#c9241b'; g.fillText('경', 82, h / 2 + 5); g.fillText('축', w - 82, h / 2 + 5); });
  const bg = new THREE.PlaneGeometry(5.4, .95, 24, 1), bp = bg.attributes.position; for (let i = 0; i < bp.count; i++) { const u = bp.getX(i) / 2.7; bp.setY(i, bp.getY(i) - (1 - u * u) * .16); bp.setZ(i, Math.sin(u * 5) * .06); } bg.computeVertexNormals(); mesh(bg, new THREE.MeshStandardMaterial({ map: bt, side: THREE.DoubleSide, roughness: .9 }), 0, 3.35, -3.1, scene); for (const x of [-2.8, 2.8]) { cyl('#8a4a2a', x, 2, -3.1, .055, 4, scene); blob('#ffd43b', x, 4.05, -3.1, .1, .1, .1, scene); }
  scene.add(new THREE.HemisphereLight('#ffffff', '#b9b3a4', 2.1)); const sun = new THREE.DirectionalLight('#fff1d8', 2.5); sun.position.set(-5, 10, 8); sun.target.position.set(0, 0, 2); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); const c = sun.shadow.camera; c.left = -6; c.right = 6; c.top = 7; c.bottom = -6; c.near = 1; c.far = 28; sun.shadow.bias = -.0006; sun.shadow.normalBias = .025; sun.shadow.radius = 4; scene.add(sun, sun.target);
  return { banner: bt };
}
function makeMat() { const G = new THREE.Group(), t = paintTex(256, 256, (g, w, h) => { g.fillStyle = '#dcb965'; g.fillRect(0, 0, w, h); g.strokeStyle = '#c49c48'; g.lineWidth = 3; for (let i = 8; i < 256; i += 14) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, h); g.stroke(); } g.fillStyle = '#c9241b'; g.fillRect(0, 0, w, 20); g.fillRect(0, h - 20, w, 20); }); mesh(new THREE.BoxGeometry(2, .03, 2.3), [0, 1, 2, 3, 4, 5].map(i => i === 2 ? new THREE.MeshStandardMaterial({ map: t, roughness: .95 }) : mat('#b3924a')), 0, .015, 0, G); return G; }
