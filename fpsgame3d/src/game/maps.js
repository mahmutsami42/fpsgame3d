import {
  T, S, rnd, mk, box, cyl, brl, setSky, sun, tex, grain,
  concT, brickT, steelBrickT, woodT, plankT, corrT, snowT, asphaltT, plasterT, tileT, panelT,
} from './core.js';

/* ---------- yardımcılar ---------- */
const mc = {};
function mkc(c, m, rx, ry, o) {
  const k = c + '|' + (m ? m.uuid : '') + '|' + (rx || 1) + '|' + (ry || 1) + '|' + (o ? JSON.stringify(o) : '');
  return mc[k] || (mc[k] = mk(c, m, rx, ry, o));
}
const sc = {};
function std(c, o) {
  const k = 's' + c + JSON.stringify(o || {});
  return sc[k] || (sc[k] = new T.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.8, metalness: 0.1 }, o)));
}
function emis(c, op) {
  const k = 'e' + c + (op || 1);
  return sc[k] || (sc[k] = new T.MeshBasicMaterial({ color: c, transparent: op < 1, opacity: op || 1, side: T.DoubleSide }));
}
function dec(geo, mat, x, y, z, sh) {
  const m = new T.Mesh(geo, mat);
  m.position.set(x, y, z);
  if (sh) m.castShadow = true;
  m.receiveShadow = true;
  S.add(m);
  return m;
}
const bx = (w, h, d) => new T.BoxGeometry(w, h, d);
function shadowCam(a, b) {
  Object.assign(sun.shadow.camera, { left: -a, right: a, top: b, bottom: -b, near: 5, far: 230 });
  sun.shadow.camera.updateProjectionMatrix();
}
function floor(w, d, m, y) {
  const F = new T.Mesh(new T.PlaneGeometry(w, d), m);
  F.rotation.x = -Math.PI / 2; F.position.y = y || 0; F.receiveShadow = true; S.add(F); return F;
}
function ground(m, s) {
  const G = new T.Mesh(new T.PlaneGeometry(s || 650, s || 650), m);
  G.rotation.x = -Math.PI / 2; G.position.y = -0.03; G.receiveShadow = true; S.add(G); return G;
}
function walls(MX, MZ, h, mat) {
  box(0, -(MZ + 1), MX * 2 + 4, h, 1, mat(MX * 2 / 4, h / 4));
  box(0, MZ + 1, MX * 2 + 4, h, 1, mat(MX * 2 / 4, h / 4));
  box(-(MX + 1), 0, 1, h, MZ * 2 + 2, mat(MZ * 2 / 4, h / 4));
  box(MX + 1, 0, 1, h, MZ * 2 + 2, mat(MZ * 2 / 4, h / 4));
}
function scatter(n, sx, sz, gen, r) {
  const placed = [];
  for (let i = 0; i < n; i++) {
    let x, z, t = 0;
    do { x = (rnd() - 0.5) * sx; z = (rnd() - 0.5) * sz; t++; }
    while (((Math.abs(x) < 36 && Math.abs(z) < 16) || placed.some(p => Math.hypot(x - p[0], z - p[1]) < r * 2)) && t < 24);
    if (t >= 24) continue;
    placed.push([x, z]);
    gen(x, z);
  }
}
/* görünmez çarpışma kutusu (süs mesh'lerin altına) */
function hid(x, z, w, h, d) { const b = box(x, z, w, h, d, std(0xffffff)); b.visible = false; b.castShadow = false; return b; }
const CC = [0xb03a2e, 0x2e5fa8, 0x2e8a4a, 0xd07a1c, 0x6d7a3a, 0x777f88];
let ci = 0;
function cont(x, z, w, d, y, col) {
  box(x, z, w, 2.8, d, mkc(col == null ? CC[ci++ % 6] : col, corrT, Math.max(w, d) / 4, 1, { metalness: 0.5, roughness: 0.5 }), y || 0);
}
const crate = (x, z, s, y) => box(x, z, s || 2, s || 2, s || 2, mkc(0xffffff, woodT), y || 0);
function crates(x, z, stack) { crate(x, z); if (stack) crate(x, z, 2, 2); }
function lowWall(x, z, w, d, h, col) { box(x, z, w, h || 1.2, d, mkc(col || 0x9a9a98, concT, Math.max(w, d) / 3, 1)); }
function lamp(x, z, h, col, tall) {
  dec(new T.CylinderGeometry(0.08, 0.1, h, 8), std(0x2b2f33, { metalness: 0.6 }), x, h / 2, z, true);
  dec(bx(0.9, 0.12, 0.3), std(0x2b2f33), x + 0.35, h, z);
  dec(bx(0.6, 0.05, 0.22), emis(col || 0xffe2a0), x + 0.4, h - 0.08, z);
}
function addLight(x, y, z, c, i, d) {
  const l = new T.PointLight(c, i, d, 1.6);
  l.position.set(x, y, z);
  S.add(l);
}
function tree(x, z, k) {
  cyl(x, z, 0.35, 2.2, std(0x4a3320, { roughness: 1 }), 0, false, 8);
  const sn = k == 'snow';
  for (let i = 0; i < 4; i++) {
    const r = 2.1 - i * 0.45, h = 2.2;
    dec(new T.ConeGeometry(r, h, 9), std(sn ? 0x1f4a33 : 0x2c5a2a, { roughness: 1 }), x, 2.2 + i * 1.15, z, true);
    if (sn) dec(new T.ConeGeometry(r * 0.78, h * 0.55, 9), std(0xf2f6fa, { roughness: 1 }), x, 2.2 + i * 1.15 + 0.6, z);
  }
}

/* ---------- harita sınır bilgileri ---------- */
export let BARRIERS = [];
export function addSite(key, x, z, r) {
  const grp = new T.Group();
  const disc = new T.Mesh(new T.CircleGeometry(r, 32), new T.MeshBasicMaterial({ color: 0xffcc33, transparent: true, opacity: 0.16, side: T.DoubleSide }));
  disc.rotation.x = -Math.PI / 2; disc.position.y = 0.05; grp.add(disc);
  const ring = new T.Mesh(new T.RingGeometry(r - 0.15, r, 40), new T.MeshBasicMaterial({ color: 0xffcc33, transparent: true, opacity: 0.55, side: T.DoubleSide }));
  ring.rotation.x = -Math.PI / 2; ring.position.y = 0.06; grp.add(ring);
  grp.position.set(x, 0, z); S.add(grp);
  const lc = document.createElement('canvas'); lc.width = lc.height = 64;
  const lx = lc.getContext('2d'); lx.fillStyle = '#ffcc33'; lx.font = '900 46px Arial'; lx.textAlign = 'center'; lx.textBaseline = 'middle'; lx.fillText(key, 32, 34);
  const spr = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(lc), fog: false }));
  spr.scale.set(1.4, 1.4, 1); spr.position.set(x, 3.2, z); S.add(spr);
}
export function addBarrier(bz, mx) {
  const m = new T.MeshBasicMaterial({ color: 0xff6a20, transparent: true, opacity: 0.32, side: T.DoubleSide });
  const b1 = new T.Mesh(new T.PlaneGeometry(mx * 2, 6), m), b2 = new T.Mesh(new T.PlaneGeometry(mx * 2, 6), m.clone());
  b1.position.set(0, 3, bz); b2.position.set(0, 3, -bz);
  S.add(b1, b2);
  BARRIERS = [b1, b2];
}

/* ===========================================================
   1) KUM ÜSSÜ
   =========================================================== */
function buildDesert() {
  setSky([[0, '#1f3f75'], [.3, '#5f8cc8'], [.47, '#f0c58e'], [.5, '#d9a877'], [.53, '#7a6650'], [1, '#3c3226']], 0xc9a482, 60, 190, 0xffd7a0, new T.Vector3(-30, 35, 20), [0xa8c4ee, 0x6b5a48, .45], 2.2);
  shadowCam(80, 60);
  floor(150, 104, mkc(0xffffff, concT, 36, 24));
  ground(mkc(0xb89a78, concT, 110, 110));
  for (let i = 0; i < 30; i++) {
    const a = i / 30 * 6.283, h = 28 + rnd() * 32;
    const m = new T.Mesh(new T.ConeGeometry(28 + rnd() * 24, h, 7), mkc(0x9a7a5c, null, 1, 1, { roughness: 1 }));
    m.position.set(Math.cos(a) * (160 + rnd() * 25), h / 2 - 3, Math.sin(a) * (135 + rnd() * 25));
    S.add(m);
  }
  const bw = (x, z, w, h, d) => box(x, z, w, h, d, mkc(0xffffff, brickT, Math.max(w, d) / 4, h / 4));
  bw(0, -52, 150, 10, 1); bw(0, 52, 150, 10, 1); bw(-72, 0, 1, 10, 106); bw(72, 0, 1, 10, 106);
  [[-5, -6, 6, .6], [5, -6, 6, .6], [-5, 6, 6, .6], [5, 6, 6, .6], [-8, -4, .6, 4], [-8, 4, .6, 4], [8, -4, .6, 4], [8, 4, .6, 4]].forEach(a => bw(a[0], a[1], a[2], 4, a[3]));
  box(0, 0, 4, 1.2, 4, mkc(0x9a9a98, concT, 2, 1));
  crate(-3, 3, 1.6); crate(3, -3, 1.6); box(-3.4, -3.4, 1.4, 1, 1.4, mkc(0xffffff, woodT));
  [[-31, -7], [-21, -7], [-31, 7], [-21, 7]].forEach(p => bw(p[0], p[1], 1, 3.4, 1));
  box(26, -8, 9, 1, 1, mkc(0xb8a273, concT, 3, 1)); box(30, -2, 1, 1, 10, mkc(0xb8a273, concT, 1, 3)); box(26, 8, 9, 1, 1, mkc(0xb8a273, concT, 3, 1));
  [-1, 1].forEach(s => {
    cont(-24, s * 11, 10, 2.6); cont(-24, s * 11, 10, 2.6, 2.8); cont(24, s * 15, 2.6, 7); cont(-14, s * 4, 2.6, 8); cont(14, s * 4, 2.6, 8); cont(0, s * 20, 9, 2.6);
    [[-33, s * 6], [33, s * 6], [-8, s * 15], [8, s * 15], [-16, s * 24], [16, s * 24], [-40, s * 18], [40, s * 18]].forEach(p => { crate(p[0], p[1]); if (rnd() < .6) crate(p[0], p[1], 2, 2); });
    for (const b of [-30, 30]) { box(b, s * 24, 7, 1, .9, mkc(0xb8a273, concT, 3, 1)); box(b + 1, s * 22.8, 5, 1, .9, mkc(0xb8a273, concT, 3, 1)); }
    [[-19, s * 9], [19, s * 9]].forEach((p, i) => brl(p[0], p[1], i % 2 ? 0xb3402a : 0x2a5db3));
    box(9, s * -27, 1.2, 1.1, 4, mkc(0xb9bcbf, concT, 1, 1));
  });
  scatter(46, 136, 96, (x, z) => {
    const r = rnd();
    if (r < .3) { const h = rnd() < .5, w = h ? 10 : 2.6, d = h ? 2.6 : 10; cont(x, z, w, d); if (rnd() < .3) cont(x, z, w, d, 2.8); }
    else if (r < .6) { crate(x, z); if (rnd() < .5) crate(x + 2, z); }
    else if (r < .85) { const h = rnd() < .5; box(x, z, h ? 6 : .8, 1.2, h ? .8 : 6, mkc(0x9a9a98, concT, 2, 1)); }
    else brl(x, z, rnd() < .5 ? 0xb3402a : 0x2a5db3);
  }, 4.2);
  return { MX: 72, MZ: 51, SPZ: 46, BARZ: 13, sites: { A: { x: 26, z: 0, r: 5 }, B: { x: -26, z: 0, r: 5 } }, name: 'Kum Üssü' };
}

/* ===========================================================
   2) LİMAN
   =========================================================== */
function buildHarbor() {
  setSky([[0, '#241a3d'], [.32, '#4a3f74'], [.48, '#c9713f'], [.53, '#7a4a3f'], [1, '#1c1420']], 0x6e6a80, 55, 180, 0xffb27a, new T.Vector3(28, 30, -15), [0xa8c4ee, 0x6b5a48, .45], 2.2);
  shadowCam(80, 58);
  floor(140, 100, mkc(0x7c8087, concT, 34, 24));
  const wat = new T.Mesh(new T.PlaneGeometry(700, 300), new T.MeshStandardMaterial({ color: 0x1c3a52, roughness: .25, metalness: .4, transparent: true, opacity: .9 }));
  wat.rotation.x = -Math.PI / 2; wat.position.set(0, -.4, 320); S.add(wat);
  const bw = (x, z, w, h, d) => box(x, z, w, h, d, mkc(0xffffff, steelBrickT, Math.max(w, d) / 4, h / 4));
  bw(0, -51, 140, 10, 1); bw(0, 51, 140, 10, 1); bw(-70, 0, 1, 10, 102); bw(70, 0, 1, 10, 102);
  function ware(x, z, w, d) { box(x, z, w, 7, d, mkc(0x4a5560, steelBrickT, w / 4, 7 / 4)); box(x, z, w + 1, .6, d + 1, mkc(0x2c333a, null, 1, 1, { metalness: .3 }), 7); box(x, z, w * .35, 4, .3, mkc(0x15181c, null, 1, 1, { roughness: .9 }), 0); }
  ware(-38, -14, 16, 10); ware(38, 14, 16, 10);
  function crane(x, z) { box(x, z, 1.4, 16, 1.4, mkc(0xd07a1c, corrT, 1, 4, { metalness: .6 })); box(x, z - 9, 1, .8, 18, mkc(0xd07a1c, corrT, 1, 1, { metalness: .6 }), 15.2); box(x, z - 17, .5, 3, .5, mkc(0x333333, null, 1, 1, { metalness: .7 }), 12.2, 1); }
  crane(-24, -24); crane(24, 26);
  [-1, 1].forEach(s => {
    cont(-22, s * 10, 10, 2.6); cont(-22, s * 10, 10, 2.6, 2.8); cont(22, s * 10, 10, 2.6); cont(22, s * 10, 10, 2.6, 2.8); cont(0, s * 20, 9, 2.6);
    [[-32, s * 4], [32, s * 4], [-10, s * 16], [10, s * 16], [-42, s * 20], [42, s * 20]].forEach(p => { crate(p[0], p[1]); if (rnd() < .6) crate(p[0], p[1], 2, 2); });
    [[-16, s * 8], [16, s * 8]].forEach((p, i) => brl(p[0], p[1], i % 2 ? 0xb3402a : 0x2a5db3));
  });
  scatter(36, 128, 92, (x, z) => {
    const r = rnd();
    if (r < .35) { const h = rnd() < .5, w = h ? 10 : 2.6, d = h ? 2.6 : 10; cont(x, z, w, d); if (rnd() < .4) cont(x, z, w, d, 2.8); }
    else if (r < .65) { crate(x, z); if (rnd() < .5) crate(x + 2, z); }
    else if (r < .88) { const h = rnd() < .5; box(x, z, h ? 6 : .8, 1.2, h ? .8 : 6, mkc(0x6a7278, steelBrickT, 2, 1)); }
    else brl(x, z, rnd() < .5 ? 0xb3402a : 0x2a5db3);
  }, 4.2);
  return { MX: 70, MZ: 50, SPZ: 44, BARZ: 12, sites: { A: { x: 26, z: 5, r: 5 }, B: { x: -26, z: -4, r: 5 } }, name: 'Liman' };
}

/* ===========================================================
   3) FABRİKA
   =========================================================== */
function buildFactory() {
  setSky([[0, '#080b14'], [.35, '#141b2b'], [.48, '#3a3a46'], [.5, '#4a3f3a'], [.53, '#1a1a1e'], [1, '#0c0c0e']], 0x1a1f28, 35, 135, 0x9db4de, new T.Vector3(-20, 42, -14), [0x9aa8c4, 0x3a3a44, .95], 1.5);
  shadowCam(80, 60);
  floor(150, 104, mkc(0xffffff, tileT, 36, 24));
  ground(std(0x16181b, { roughness: 1 }));
  const wallM = (rx, ry) => mkc(0xffffff, panelT, rx, ry, { metalness: .4, roughness: .6 });
  walls(72, 51, 13, wallM);
  // pencere şeritleri
  for (const s of [-1, 1]) {
    for (let x = -66; x <= 66; x += 12) dec(bx(7, 1.4, .1), emis(0xffd890, .85), x, 9, s * 50.4);
    for (let z = -42; z <= 42; z += 12) dec(bx(.1, 1.4, 7), emis(0xffd890, .85), s * 71.4, 9, z);
  }
  // sarı güvenlik çizgileri
  for (const z of [-8, 8, -30, 30]) dec(new T.PlaneGeometry(140, .3), emis(0xe8c320), 0, .025, z).rotation.x = -Math.PI / 2;
  for (const x of [-48, -10, 10, 48]) dec(new T.PlaneGeometry(.3, 96), emis(0xe8c320), x, .027, 0).rotation.x = -Math.PI / 2;
  // tavan kirişleri ve asılı lambalar
  for (let z = -42; z <= 42; z += 14) {
    dec(bx(146, .8, .6), std(0x2a2e33, { metalness: .6 }), 0, 12, z);
    for (let x = -54; x <= 54; x += 27) {
      dec(new T.CylinderGeometry(.05, .05, 2.4, 6), std(0x222222), x, 10.8, z);
      dec(new T.ConeGeometry(1.1, .7, 12, 1, true), std(0x444a50, { side: T.DoubleSide, metalness: .5 }), x, 9.4, z);
      dec(new T.CircleGeometry(.7, 12), emis(0xfff0c4), x, 9.25, z).rotation.x = Math.PI / 2;
    }
  }
  for (const z of [-20, 0, 20]) dec(new T.CylinderGeometry(.5, .5, 144, 12), std(0x8a5a2a, { metalness: .7, roughness: .4 }), 0, 10.2, z).rotation.z = Math.PI / 2;
  addLight(26, 7, 0, 0xffb468, 1.8, 36);
  addLight(-26, 7, 0, 0xffb468, 1.8, 36);

  const mat = (c, o) => mkc(c, null, 1, 1, Object.assign({ metalness: .4, roughness: .5 }, o));
  function machine(x, z, w, d, col) {
    box(x, z, w, 2.6, d, mkc(0xffffff, panelT, w / 4, 1, { metalness: .5 }));
    box(x, z, w * .9, .5, d * .9, mat(col), 2.6);
    box(x, z + d / 2 + .04, w * .5, .5, .06, mat(0x111418), 1.5, 1);
    for (let i = 0; i < 4; i++) dec(new T.SphereGeometry(.07, 6, 6), emis(i % 2 ? 0x44ff88 : 0xff4433), x - w * .2 + i * w * .13, 1.75, z + d / 2 + .09);
    box(x - w * .3, z, .8, 1.4, .8, mat(0x2a2e33), 3.1, 1);
  }
  function tank(x, z) {
    cyl(x, z, 2, 5, std(0x8c949c, { metalness: .7, roughness: .35 }));
    dec(new T.SphereGeometry(2, 18, 10, 0, 6.283, 0, 1.57), std(0x8c949c, { metalness: .7, roughness: .35 }), x, 5, z, true);
    for (const y of [1, 3.2]) dec(new T.TorusGeometry(2.02, .06, 6, 20), std(0x2a2e33, { metalness: .6 }), x, y, z).rotation.x = Math.PI / 2;
    box(x + 2.4, z, .25, 4.5, .25, mat(0x555a60), 0, 1);
  }
  function conveyor(x, z, len) {
    box(x, z, len, 1, 1.6, mat(0x3a3f45, { metalness: .6 }));
    box(x, z, len - .2, .12, 1.3, mat(0x15171a, { roughness: .9 }), 1, 1);
    for (let i = -len / 2 + 1; i < len / 2; i += 1) dec(new T.CylinderGeometry(.1, .1, 1.3, 8), std(0x777c82, { metalness: .8 }), x + i, 1.1, z).rotation.x = Math.PI / 2;
    for (let i = -2; i <= 2; i++) if (i % 2 == 0) box(x + i * 3, z, 1, .8, 1, mkc(0xffffff, woodT), 1.1, 1);
  }
  function forklift(x, z) {
    box(x, z, 1.6, 1, 2.6, mat(0xe0a010, { roughness: .6 }), .3);
    box(x, z + .3, 1.5, 1.4, .1, mat(0x222222), 1.3, 1);
    dec(bx(.1, 1.5, .1), std(0x222222), x - .7, 2, z + .3); dec(bx(.1, 1.5, .1), std(0x222222), x + .7, 2, z + .3);
    dec(bx(1.6, .1, 1.6), mat(0xe0a010), x, 2.75, z + .3);
    dec(bx(.12, 2.6, .12), std(0x3a3f45), x - .4, 1.5, z - 1.5); dec(bx(.12, 2.6, .12), std(0x3a3f45), x + .4, 1.5, z - 1.5);
    dec(bx(.1, .1, 1.3), std(0x3a3f45), x - .4, .45, z - 2.1); dec(bx(.1, .1, 1.3), std(0x3a3f45), x + .4, .45, z - 2.1);
    for (const [wx, wz] of [[-.8, .9], [.8, .9], [-.8, -.8], [.8, -.8]]) dec(new T.CylinderGeometry(.35, .35, .3, 12), std(0x151515), x + wx, .35, z + wz).rotation.z = Math.PI / 2;
  }
  function pallet(x, z, n) {
    box(x, z, 1.8, .16, 1.8, mkc(0xffffff, plankT, 1, 1));
    for (let i = 0; i < n; i++) box(x, z, 1.6, 1.0, 1.6, mat(i % 2 ? 0x8a6a3a : 0x6a7a8a, { roughness: .8 }), .16 + i * 1.0);
  }
  [-1, 1].forEach(s => {
    conveyor(0, s * 23, 16);
    machine(-34, s * 10, 8, 3.5, 0xd07a1c); machine(34, s * 10, 8, 3.5, 0x2e5fa8);
    machine(-46, s * 32, 7, 3, 0x2e8a4a); machine(46, s * 32, 7, 3, 0xb03a2e);
    tank(-48, s * 20); tank(48, s * 20); tank(-16, s * 31); tank(16, s * 31);
    pallet(-12, s * 9, 2); pallet(12, s * 9, 3); pallet(-40, s * 38, 2); pallet(40, s * 38, 2);
    forklift(-6, s * 36); forklift(6, s * 36);
    lowWall(-20, s * 16, 6, .7, 1.3, 0x7a7e82); lowWall(20, s * 16, 6, .7, 1.3, 0x7a7e82);
    cont(-58, s * 14, 2.6, 8); cont(58, s * 14, 2.6, 8);
    brl(-8, s * 22, 0x2a5db3); brl(-9, s * 23.2, 0xb3402a); brl(9, s * 22, 0xb3402a);
  });
  // A bölgesi: kontrol kabini (U şeklinde alçak duvarlar)
  lowWall(30, -6.5, 8, .8, 1.3, 0x6a6e72); lowWall(30, 6.5, 8, .8, 1.3, 0x6a6e72); lowWall(33.6, 0, .8, 13, 1.3, 0x6a6e72);
  crate(22, -6, 1.6); crate(22, 6, 1.6);
  // B bölgesi: ikiz tanklar
  tank(-33, -5.5); tank(-33, 5.5); crate(-21, -5, 1.6); crate(-21, 5, 1.6, 0); lowWall(-26, 8.5, 6, .7, 1.3, 0x6a6e72);
  scatter(22, 132, 90, (x, z) => {
    const r = rnd();
    if (r < .3) { const h = rnd() < .5; cont(x, z, h ? 10 : 2.6, h ? 2.6 : 10); }
    else if (r < .55) crates(x, z, rnd() < .5);
    else if (r < .8) pallet(x, z, 1 + (rnd() * 3 | 0));
    else brl(x, z, rnd() < .5 ? 0xb3402a : 0x2a5db3);
  }, 4.4);
  return { MX: 72, MZ: 51, SPZ: 46, BARZ: 13, sites: { A: { x: 26, z: 0, r: 5 }, B: { x: -26, z: 0, r: 5 } }, name: 'Fabrika' };
}

/* ===========================================================
   4) KARLI KÖY
   =========================================================== */
let snowPts = null;
function buildSnow() {
  setSky([[0, '#6f8fb5'], [.38, '#b6c9dc'], [.48, '#e6edf3'], [.5, '#e9eef2'], [.53, '#d6dee6'], [1, '#c7d1db']], 0xdbe3ea, 38, 140, 0xfff1dc, new T.Vector3(-25, 32, 28), [0xcfe0f5, 0xe8eef5, .75], 2.0);
  shadowCam(80, 60);
  floor(150, 104, mkc(0xffffff, snowT, 30, 22), 0);
  ground(mkc(0xffffff, snowT, 90, 90));
  // etraf tepeler + çam ormanı
  for (let i = 0; i < 26; i++) {
    const a = i / 26 * 6.283, r = 18 + rnd() * 24;
    const m = new T.Mesh(new T.SphereGeometry(r, 14, 8, 0, 6.283, 0, 1.4), mkc(0xffffff, snowT, 6, 6));
    m.position.set(Math.cos(a) * (130 + rnd() * 30), -r * .25, Math.sin(a) * (110 + rnd() * 30)); S.add(m);
  }
  for (let i = 0; i < 80; i++) {
    const a = rnd() * 6.283, d = 90 + rnd() * 60, x = Math.cos(a) * d * 1.2, z = Math.sin(a) * d * .95;
    if (Math.abs(x) < 80 && Math.abs(z) < 58) continue;
    for (let k = 0; k < 3; k++) dec(new T.ConeGeometry(2.6 - k * .6, 4, 8), std(k % 2 ? 0x1f4a33 : 0x22523a, { roughness: 1 }), x, 3 + k * 2, z);
  }
  // çit çevre
  const fenceM = (rx, ry) => mkc(0xffffff, plankT, rx, ry * 2);
  walls(72, 51, 3.4, fenceM);
  for (let x = -72; x <= 72; x += 6) { dec(bx(.5, 4.2, .5), std(0x4a3320), x, 2.1, -52, true); dec(bx(.5, 4.2, .5), std(0x4a3320), x, 2.1, 52, true); dec(bx(8, .3, .6), std(0xf4f8fb), x, 3.5, -52.2); dec(bx(8, .3, .6), std(0xf4f8fb), x, 3.5, 52.2); }
  for (let z = -48; z <= 48; z += 6) { dec(bx(.5, 4.2, .5), std(0x4a3320), -73, 2.1, z, true); dec(bx(.5, 4.2, .5), std(0x4a3320), 73, 2.1, z, true); }

  function house(x, z, w, d, h, wallC, roofC, doorSide) {
    box(x, z, w, h, d, mkc(wallC, plankT, w / 3, h / 3));
    box(x, z, w + .4, .35, d + .4, std(0x4a3320), h, 1);
    const r = Math.max(w, d) * .75;
    const roof = dec(new T.ConeGeometry(r, 2.6, 4), std(roofC, { roughness: .9 }), x, h + .35 + 1.3, z, true);
    roof.rotation.y = Math.PI / 4; roof.scale.set(w / Math.max(w, d), 1, d / Math.max(w, d));
    const snow = dec(new T.ConeGeometry(r * .92, 1.9, 4), std(0xf6f9fc, { roughness: 1 }), x, h + .35 + 1.65, z);
    snow.rotation.y = Math.PI / 4; snow.scale.copy(roof.scale);
    dec(bx(.8, 2, .8), mkc(0x7a3b2a, brickT, 1, 2), x + w * .25, h + 1.5, z - d * .2, true);
    const sg = doorSide || 1;
    dec(bx(1.2, 2.2, .12), std(0x3a2414), x, 1.1, z + sg * (d / 2 + .06));
    for (const wx of [-w * .3, w * .3]) {
      dec(bx(1.1, 1.1, .12), emis(0xffc870), x + wx, 1.9, z + sg * (d / 2 + .07));
      dec(bx(1.3, .12, .2), std(0xf2f6fa), x + wx, 2.55, z + sg * (d / 2 + .1));
    }
  }
  const palette = [[0x9a6a42, 0x7a3030], [0x8a7a5a, 0x3a4a6a], [0xa08060, 0x4a3a30], [0x7a5a3a, 0x2f5a4a]];
  [-1, 1].forEach((s, si) => {
    house(-46, s * 20, 11, 8, 3.4, ...palette[si], s);
    house(46, s * 22, 9, 9, 3.4, ...palette[si + 2], s);
    house(-22, s * 32, 9, 7, 3.2, ...palette[(si + 1) % 4], s);
    house(24, s * 35, 8, 7, 3.2, ...palette[(si + 3) % 4], s);
    house(0, s * 30, 12, 7, 3.6, ...palette[si + 1], s);
    lowWall(-12, s * 10, 5, 1, 1.0, 0xdfe6ec); lowWall(12, s * 10, 5, 1, 1.0, 0xdfe6ec);
    // kum torbaları
    for (let i = 0; i < 3; i++) box(-36 + i * 1.5, s * 7, 1.4, .5, .6, mkc(0xb8a070, concT, 1, 1), 0);
    for (let i = 0; i < 3; i++) box(36 + i * 1.5, s * 7, 1.4, .5, .6, mkc(0xb8a070, concT, 1, 1), 0);
    // karlı sandıklar
    [[-30, s * 24], [30, s * 26], [-8, s * 22], [8, s * 24]].forEach(p => { crate(p[0], p[1]); dec(bx(2.1, .2, 2.1), std(0xf4f8fb), p[0], 2.1, p[1]); });
    // kütükler
    for (let i = 0; i < 4; i++) { const m = cyl(-54, s * (8 + i * 1.1), .5, 4, std(0x7a5230), 0, true, 8); m.rotation.x = Math.PI / 2; m.position.y = .5 + (i == 3 ? .9 : 0); if (i == 3) m.position.z = s * 8.6; }
  });
  // kütük yığını çarpışması (silindirler görsel; AABB ekle)
  [-1, 1].forEach(s => hid(-54, s * 9.7, 4, 1.4, 4.8));
  // A: kuyu + saman balyaları
  cyl(29, 0, 1.2, 1.1, mkc(0x8a8a8a, concT, 2, 1), 0, false, 14);
  dec(bx(.15, 1.8, .15), std(0x4a3320), 28, 1.9, 0); dec(bx(.15, 1.8, .15), std(0x4a3320), 30, 1.9, 0);
  dec(bx(2.4, .15, 1.4), std(0x6a3a2a), 29, 2.8, 0, true);
  box(22, -7, 2.4, 1.2, 1.4, std(0xc8aa4a, { roughness: 1 })); box(24.6, -7, 2.4, 1.2, 1.4, std(0xc8aa4a, { roughness: 1 }));
  box(22, 7, 2.4, 1.2, 1.4, std(0xc8aa4a, { roughness: 1 })); box(33, 4, 1.4, 1.2, 2.4, std(0xc8aa4a, { roughness: 1 }));
  box(33, -6, 3.4, 1.2, .8, mkc(0xdfe6ec, concT, 1, 1));
  // B: donmuş gölet + kayalar
  const ice = dec(new T.CircleGeometry(8.4, 36), new T.MeshStandardMaterial({ color: 0x9fd2e8, roughness: .08, metalness: .35, transparent: true, opacity: .92 }), -26, .035, 0);
  ice.rotation.x = -Math.PI / 2;
  [[-33, -7, 2.6, 1.6, 2], [-19, 7, 2.2, 1.4, 2.4], [-26, 9.6, 3, 1.3, 1.8], [-33, 6, 2, 1.8, 2]].forEach(p => {
    const r = dec(new T.DodecahedronGeometry(1.4, 0), std(0x6a6e74, { roughness: 1 }), p[0], .8, p[1], true);
    r.scale.set(p[2] * .7, p[3] * .8, p[4] * .7); r.rotation.y = rnd() * 3;
    hid(p[0], p[1], p[2] * 1.2, 1.4, p[4] * 1.2);
  });
  // kardan adamlar
  [[-14, 4], [16, -5]].forEach(p => {
    dec(new T.SphereGeometry(.7, 12, 10), std(0xf6f9fc), p[0], .7, p[1], true); dec(new T.SphereGeometry(.5, 12, 10), std(0xf6f9fc), p[0], 1.7, p[1], true); dec(new T.SphereGeometry(.34, 12, 10), std(0xf6f9fc), p[0], 2.4, p[1], true);
    dec(new T.ConeGeometry(.06, .4, 6), std(0xe0701a), p[0], 2.4, p[1] + .35).rotation.x = Math.PI / 2;
    hid(p[0], p[1], 1.3, 2.4, 1.3);
  });
  scatter(30, 134, 94, (x, z) => {
    const r = rnd();
    if (r < .55) tree(x, z, 'snow');
    else if (r < .75) { crate(x, z); dec(bx(2.1, .2, 2.1), std(0xf4f8fb), x, 2.1, z); }
    else if (r < .9) lowWall(x, z, rnd() < .5 ? 6 : .8, rnd() < .5 ? .8 : 5, 1.2, 0xdfe6ec);
    else { const m = dec(new T.DodecahedronGeometry(1.5, 0), std(0x6a6e74, { roughness: 1 }), x, .9, z, true); m.scale.set(1.2, .9, 1); hid(x, z, 2.2, 1.5, 2.2); }
  }, 4.2);
  // kar yağışı
  const N = 2200, pos = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) { pos[i * 3] = (rnd() - .5) * 150; pos[i * 3 + 1] = rnd() * 28; pos[i * 3 + 2] = (rnd() - .5) * 110; }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3));
  snowPts = new T.Points(g, new T.PointsMaterial({ color: 0xffffff, size: .16, transparent: true, opacity: .85, depthWrite: false }));
  snowPts.frustumCulled = false; S.add(snowPts);
  return { MX: 72, MZ: 51, SPZ: 46, BARZ: 13, sites: { A: { x: 26, z: 0, r: 5 }, B: { x: -26, z: 0, r: 5 } }, name: 'Karlı Köy' };
}

/* ===========================================================
   5) ŞEHİR SOKAĞI
   =========================================================== */
function facadeT(base, lit) {
  return tex(256, 256, (x, w, h) => {
    x.fillStyle = base; x.fillRect(0, 0, w, h); grain(x, w, h, 3000, 70, .2);
    for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
      x.fillStyle = rnd() < .3 ? lit : '#1b232c'; x.fillRect(c * 32 + 7, r * 32 + 6, 17, 20);
      x.fillStyle = 'rgba(0,0,0,.35)'; x.fillRect(c * 32 + 7, r * 32 + 25, 17, 2);
    }
  }, 1, 1, 1);
}
function buildCity() {
  setSky([[0, '#2b2a55'], [.3, '#7b5a8a'], [.46, '#f0905a'], [.5, '#f6b46e'], [.53, '#4a3a3a'], [1, '#1f1a1c']], 0x9a7280, 50, 165, 0xff9a55, new T.Vector3(-38, 20, 26), [0xd0a0b0, 0x4a3a40, .5], 2.5);
  shadowCam(80, 60);
  floor(150, 104, mkc(0xffffff, concT, 36, 24));
  floor(150, 26, mkc(0xffffff, asphaltT, 28, 5), .02);
  ground(std(0x2a2628, { roughness: 1 }));
  // yol çizgileri
  for (const z of [-.25, .25]) dec(new T.PlaneGeometry(146, .14), emis(0xe8c020), 0, .04, z).rotation.x = -Math.PI / 2;
  for (const z of [-6.5, 6.5]) for (let x = -68; x <= 68; x += 6) dec(new T.PlaneGeometry(3, .2), emis(0xf0f0f0, .85), x, .04, z).rotation.x = -Math.PI / 2;
  for (let i = -4; i <= 4; i++) for (const x of [-12, 12]) dec(new T.PlaneGeometry(.7, 12), emis(0xf0f0f0, .85), x + i * 1.5, .04, 0).rotation.x = -Math.PI / 2;
  for (const z of [-13, 13]) dec(bx(150, .1, .3), std(0xb8b8b4), 0, .05, z);
  // çevre cepheleri
  const facM = [facadeT('#6a5a52', '#ffd890'), facadeT('#4a5a6a', '#ffe0a0'), facadeT('#7a6a58', '#fff0b0')];
  const wallM = (rx, ry) => mkc(0xffffff, facM[0], rx / 1.5, ry / 1.5);
  walls(72, 51, 16, wallM);
  for (let i = 0; i < 26; i++) {
    const a = i / 26 * 6.283, h = 24 + rnd() * 50, w = 14 + rnd() * 12;
    const m = new T.Mesh(new T.BoxGeometry(w, h, w), new T.MeshStandardMaterial({ color: 0xffffff, map: facM[i % 3].clone(), roughness: .9 }));
    m.material.map.needsUpdate = true; m.material.map.repeat.set(w / 12, h / 12);
    m.position.set(Math.cos(a) * (115 + rnd() * 25), h / 2, Math.sin(a) * (90 + rnd() * 25)); S.add(m);
  }
  function shop(x, z, w, d, h, col, awnCol, face) {
    box(x, z, w, h, d, mkc(col, plasterT, w / 6, h / 6));
    box(x, z, w + .6, .5, d + .6, std(0x3a3436), h, 1);
    const sg = face || 1;
    dec(bx(w * .8, 2.4, .12), emis(0xffd890, .6), x, 2.3, z + sg * (d / 2 + .07));
    const aw = dec(bx(w * .85, .15, 2), std(awnCol), x, 3.7, z + sg * (d / 2 + 1)); aw.rotation.x = sg * -.25; aw.castShadow = true;
    dec(bx(w * .5, .9, .1), emis(awnCol == 0xb03a2e ? 0xff5a4a : 0x6ac8ff), x, h - .6, z + sg * (d / 2 + .08));
    for (let i = 0; i < 3; i++) dec(bx(1.1, 1, .1), emis(0xffcf80, .75), x - w * .3 + i * w * .3, h * .62, z + sg * (d / 2 + .07));
  }
  function car(x, z, alongX, col) {
    const w = alongX ? 4.4 : 1.9, d = alongX ? 1.9 : 4.4, cw = alongX ? 2.4 : 1.7, cd = alongX ? 1.7 : 2.4;
    box(x, z, w, .7, d, mkc(col, null, 1, 1, { metalness: .7, roughness: .3 }), .3);
    box(x + (alongX ? -.2 : 0), z + (alongX ? 0 : -.2), cw, .62, cd, mkc(0x1a232c, null, 1, 1, { metalness: .9, roughness: .1 }), 1.0);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      const wx = alongX ? sx * 1.4 : sz * (.95), wz = alongX ? sz * .95 : sx * 1.4;
      const wh = dec(new T.CylinderGeometry(.34, .34, .22, 14), std(0x111111), x + wx, .34, z + wz);
      if (alongX) wh.rotation.x = Math.PI / 2; else wh.rotation.z = Math.PI / 2;
    }
    dec(bx(alongX ? .08 : 1.5, .16, alongX ? 1.5 : .08), emis(0xfff0c0), x + (alongX ? 2.2 : 0), .65, z + (alongX ? 0 : 2.2));
    dec(bx(alongX ? .08 : 1.5, .16, alongX ? 1.5 : .08), emis(0xff2a1a), x - (alongX ? 2.2 : 0), .65, z - (alongX ? 0 : 2.2));
  }
  function bus(x, z) {
    box(x, z, 11, 3, 2.7, mkc(0xe0a010, null, 1, 1, { metalness: .5, roughness: .4 }), .4);
    dec(bx(10.4, .9, 2.74), std(0x14202a, { metalness: .9, roughness: .1 }), x, 2.3, z);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) dec(new T.CylinderGeometry(.5, .5, .3, 14), std(0x111111), x + sx * 3.6, .5, z + sz * 1.3).rotation.x = Math.PI / 2;
  }
  function dumpster(x, z, alongX) { box(x, z, alongX ? 2.4 : 1.4, 1.3, alongX ? 1.4 : 2.4, mkc(0x2e6a3a, null, 1, 1, { metalness: .5 }), .15); box(x, z, alongX ? 2.5 : 1.5, .12, alongX ? 1.5 : 2.5, std(0x1a3a22), 1.45, 1); }
  function jersey(x, z, alongX) { box(x, z, alongX ? 3.2 : .7, 1.1, alongX ? .7 : 3.2, mkc(0xb4b2ac, concT, 1, 1)); }
  function building(x, z, w, d, h) { box(x, z, w, h, d, mkc(0xffffff, facM[(Math.abs(x) | 0) % 3], w / 12, h / 12)); box(x, z, w + .8, .8, d + .8, std(0x2c2a2c), h, 1); }

  [-1, 1].forEach(s => {
    shop(-46, s * 24, 12, 9, 5.5, 0xb88a68, 0xb03a2e, -s);
    shop(46, s * 24, 12, 9, 5.5, 0x8a9aaa, 0x2e5fa8, -s);
    shop(-22, s * 35, 14, 8, 6, 0xc8b898, 0x2e8a4a, -s);
    shop(24, s * 36, 12, 8, 6, 0xa89a88, 0xd07a1c, -s);
    building(0, s * 32, 13, 8, 12);
    building(-62, s * 36, 10, 10, 14);
    building(60, s * 36, 10, 10, 14);
    car(-12, s * 9, true, CC[(s + 1) % 6]); car(10, s * 8.6, true, 0xc4c4c8); car(-36, s * 9, true, 0x2a2a30); car(38, s * 9.4, true, 0xb03a2e);
    jersey(-18, s * 4, true); jersey(18, s * 4, true); jersey(-4, s * 5, true);
    dumpster(-30, s * 17, true); dumpster(32, s * 18, true); dumpster(-9, s * 21.5, false);
    brl(-39, s * 16, 0xb3402a); brl(40, s * 16, 0x2a5db3);
    lamp(-24, s * 13.5, 6.5, 0xffe2a0); lamp(0, s * 13.5, 6.5, 0xffe2a0); lamp(24, s * 13.5, 6.5, 0xffe2a0); lamp(-50, s * 13.5, 6.5, 0xffe2a0); lamp(50, s * 13.5, 6.5, 0xffe2a0);
    crates(-56, s * 12, 1); crates(56, s * 12, 1);
  });
  bus(-4, -16.5); bus(8, 16.5);
  car(-52, 0, true, 0x2e5fa8); car(52, 0, false, 0xd07a1c);
  // A: benzin istasyonu
  for (const [px, pz] of [[21, -5.5], [31, -5.5], [21, 5.5], [31, 5.5]]) { box(px, pz, .7, 5, .7, std(0xdcdcdc, { metalness: .5 }), 0); }
  dec(bx(13, .5, 13), std(0xe8e8e8), 26, 5.25, 0, true);
  dec(bx(13.1, .3, 13.1), std(0xd02a22), 26, 5.55, 0);
  dec(bx(13.1, .22, 13.1), emis(0xfff4d0), 26, 4.95, 0);
  addLight(26, 4.6, 0, 0xfff0c0, 1.2, 22);
  for (const px of [23.2, 28.8]) { box(px, 0, .9, 1.7, 1.6, mkc(0xd02a22, null, 1, 1, { metalness: .4 })); dec(bx(.7, .5, .05), emis(0x66ffaa), px, 1.3, 0.83); }
  lowWall(33.5, -2.5, .8, 5, 1.0); jersey(26, 9.5, true);
  // B: meydan çeşmesi + bankalar + ağaçlar
  cyl(-26, 0, 3.5, .7, mkc(0xb4b2ac, concT, 3, 1), 0, false, 24);
  dec(new T.CylinderGeometry(3.1, 3.1, .12, 24), std(0x3a7aa8, { roughness: .1, metalness: .3 }), -26, .62, 0);
  dec(new T.CylinderGeometry(.4, .5, 1.8, 12), std(0xb4b2ac), -26, 1.6, 0, true);
  dec(new T.SphereGeometry(.7, 12, 8, 0, 6.283, 0, 1.57), std(0xb4b2ac), -26, 2.4, 0);
  for (const bz of [-8, 8]) { box(-26, bz, 3.2, .5, .7, mkc(0xffffff, woodT, 3, 1)); box(-26, bz + (bz > 0 ? .4 : -.4), 3.2, .5, .1, mkc(0xffffff, woodT, 3, 1), .5, 1); }
  for (const [tx, tz] of [[-34, -5], [-34, 5], [-18, 6], [-18, -6]]) {
    cyl(tx, tz, .3, 2.2, std(0x4a3320), 0, false, 8);
    dec(new T.SphereGeometry(1.6, 10, 8), std(0x2f6a30, { roughness: 1 }), tx, 3.4, tz, true);
  }
  // trafik ışığı
  for (const px of [-14, 14]) { dec(new T.CylinderGeometry(.08, .1, 5, 8), std(0x2b2f33), px, 2.5, 13.2); dec(bx(.35, 1.1, .3), std(0x151515), px, 5, 13.2); dec(new T.SphereGeometry(.12, 8, 8), emis(0xff3020), px, 5.3, 13.4); dec(new T.SphereGeometry(.12, 8, 8), emis(0x40ff60), px, 4.7, 13.4); }
  scatter(22, 130, 92, (x, z) => {
    const r = rnd();
    if (r < .3) car(x, z, rnd() < .5, CC[(rnd() * 6) | 0]);
    else if (r < .55) crates(x, z, rnd() < .5);
    else if (r < .75) jersey(x, z, rnd() < .5);
    else if (r < .9) dumpster(x, z, rnd() < .5);
    else brl(x, z, rnd() < .5 ? 0xb3402a : 0x2a5db3);
  }, 4.4);
  return { MX: 72, MZ: 51, SPZ: 46, BARZ: 13, sites: { A: { x: 26, z: 0, r: 5 }, B: { x: -26, z: 0, r: 5 } }, name: 'Şehir Sokağı' };
}

export const MAP_LIST = [
  { n: 'Kum Üssü', d: 'Açık çöl üssü, konteynerler, uzun mesafeler', b: buildDesert },
  { n: 'Liman', d: 'Vinçler, depolar ve konteyner yığınları', b: buildHarbor },
  { n: 'Fabrika', d: 'Karanlık iç mekan: makineler, tanklar, konveyörler', b: buildFactory },
  { n: 'Karlı Köy', d: 'Kar yağışı, evler, çam ağaçları, donmuş gölet', b: buildSnow },
  { n: 'Şehir Sokağı', d: 'Gün batımı, arabalar, otobüs, benzin istasyonu', b: buildCity },
];
export let snowUpdate = dt => {
  if (!snowPts) return;
  const p = snowPts.geometry.attributes.position.array, t = performance.now() * .0006;
  for (let i = 0; i < p.length; i += 3) {
    p[i + 1] -= (2.2 + (i % 7) * .25) * dt;
    p[i] += Math.sin(t + i) * .35 * dt;
    if (p[i + 1] < 0) p[i + 1] = 28;
  }
  snowPts.geometry.attributes.position.needsUpdate = true;
};
