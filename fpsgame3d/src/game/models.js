import { T, S, rnd, camoTex, tex } from './core.js';

/* ---------- geometri / materyal önbelleği ---------- */
const gcache = {};
const GB = (w, h, d) => { const k = 'b' + w + ',' + h + ',' + d; return gcache[k] || (gcache[k] = new T.BoxGeometry(w, h, d)); };
const GC = (r1, r2, l, s) => { const k = 'c' + r1 + ',' + r2 + ',' + l + ',' + s; return gcache[k] || (gcache[k] = new T.CylinderGeometry(r1, r2, l, s || 12)); };
const GSP = (r, a, b) => { const k = 's' + r + ',' + a + ',' + b; return gcache[k] || (gcache[k] = new T.SphereGeometry(r, a || 14, b || 10)); };
export const bm = (c, o) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.7 }, o));

export const STEEL = bm(0x16181b, { metalness: 0.9, roughness: 0.3 });
export const STEEL2 = bm(0x6a707a, { metalness: 0.95, roughness: 0.22 });
export const BLUED = bm(0x24272c, { metalness: 0.85, roughness: 0.38 });
export const POLY = bm(0x202327, { roughness: 0.85, metalness: 0.05 });
export const TANM = bm(0x8a7a58, { roughness: 0.8, metalness: 0.05 });
export const ODM = bm(0x3d4a30, { roughness: 0.8, metalness: 0.1 });
export const WOODM = bm(0x6b4226, { roughness: 0.5 });
export const BRASS = bm(0xc8a040, { metalness: 0.9, roughness: 0.3 });
export const LENS = bm(0x66aaff, { metalness: 1, roughness: 0.05, emissive: 0x112244 });
export const REDLENS = bm(0xff3030, { metalness: 0.6, roughness: 0.1, emissive: 0x551010 });
export const BLACKM = bm(0x050506, { roughness: 0.6 });
export const SLEEVE = bm(0x5a4b36, { roughness: 0.85 });
export const GLOVE = bm(0x1b1c1a, { roughness: 0.8 });
export const fm = new T.MeshBasicMaterial({ color: 0xffc060, transparent: true, opacity: 0.9, side: T.DoubleSide, depthWrite: false });

function flamePattern() {
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  x.fillStyle = '#1b1008'; x.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 46; i++) { const gx = rnd() * 128, gy = rnd() * 128, rr = 8 + rnd() * 16, gr = x.createRadialGradient(gx, gy, 0, gx, gy, rr); gr.addColorStop(0, 'rgba(255,170,40,.9)'); gr.addColorStop(.5, 'rgba(255,70,15,.5)'); gr.addColorStop(1, 'rgba(255,60,10,0)'); x.fillStyle = gr; x.beginPath(); x.arc(gx, gy, rr, 0, 7); x.fill(); }
  const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; return t;
}
function wavePattern() {
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  x.fillStyle = '#0e1c26'; x.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 12; i++) { x.strokeStyle = 'rgba(' + (60 + rnd() * 60 | 0) + ',' + (150 + rnd() * 60 | 0) + ',255,.75)'; x.lineWidth = 2 + rnd() * 2; x.beginPath(); let y = rnd() * 128; x.moveTo(0, y); for (let xx = 0; xx <= 128; xx += 14) { y += Math.sin(xx * .22 + i) * 7; x.lineTo(xx, y); } x.stroke(); }
  const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; return t;
}
const FIRE = bm(0x888888, { roughness: 0.55, metalness: 0.15 }); FIRE.map = flamePattern();
const WAVE = bm(0x888888, { roughness: 0.5, metalness: 0.2 }); WAVE.map = wavePattern();

/* ===========================================================
   SİLAH MODELLERİ  (namlu -Z yönünde, ortası alıcı)
   =========================================================== */
export function buildGun(i) {
  const g = new T.Group();
  let cur = g;
  const a = (w, h, d, x, y, z, m, rx, ry, rz) => { const o = new T.Mesh(GB(w, h, d), m); o.position.set(x, y, z); if (rx || ry || rz) o.rotation.set(rx || 0, ry || 0, rz || 0); cur.add(o); return o; };
  const c = (r, l, x, y, z, m, r2, seg) => { const o = new T.Mesh(GC(r, r2 == null ? r : r2, l, seg), m); o.rotation.x = Math.PI / 2; o.position.set(x, y, z); cur.add(o); return o; };
  const sph = (r, x, y, z, m) => { const o = new T.Mesh(GSP(r), m); o.position.set(x, y, z); cur.add(o); return o; };
  const grp = (x, y, z) => { const q = new T.Group(); q.position.set(x, y, z); g.add(q); return q; };
  const ud = { mag: null, mz: -0.5, rg: [0, -0.1, 0.08], lg: [0, -0.05, -0.3] };
  ud.mag = grp(0, 0, 0);

  if (i == 0) { // TABANCA
    a(.034, .048, .21, 0, .04, -.07, STEEL); a(.03, .036, .04, 0, .036, -.195, STEEL);
    for (let k = 0; k < 5; k++) a(.0375, .042, .004, 0, .042, .008 + k * .008, BLUED);
    a(.03, .03, .2, 0, .002, -.075, POLY); a(.028, .012, .12, 0, .012, -.1, STEEL2);
    a(.036, .105, .052, 0, -.07, .05, POLY, .18);
    a(.01, .03, .008, 0, -.03, -.095, POLY); a(.01, .008, .06, 0, -.046, -.065, POLY); a(.008, .022, .008, 0, -.028, -.06, STEEL2, .3);
    c(.0085, .03, 0, .04, -.215, STEEL2);
    a(.022, .012, .008, 0, .07, .025, BLUED); a(.006, .012, .006, 0, .072, -.19, BLUED);
    a(.002, .022, .05, .0175, .045, -.03, BLACKM); a(.002, .02, .05, -.0175, .045, -.03, BLACKM);
    cur = ud.mag; a(.028, .09, .04, 0, -.085, .056, STEEL, .18); a(.038, .012, .054, 0, -.133, .066, STEEL, .18); cur = g;
    ud.mz = -.24; ud.rg = [0, -.075, .052]; ud.lg = [-.014, -.1, .048];
  } else if (i == 1) { // SMG
    a(.055, .075, .34, 0, 0, -.05, POLY); a(.035, .012, .3, 0, .043, -.05, STEEL2);
    c(.034, .22, 0, -.005, -.33, POLY);
    for (let k = 0; k < 4; k++) { a(.07, .008, .02, 0, .0, -.26 - k * .04, BLACKM); }
    c(.011, .3, 0, .005, -.52, STEEL); c(.019, .1, 0, .005, -.6, STEEL2);
    for (let k = 0; k < 3; k++) c(.02, .008, 0, .005, -.57 - k * .03, BLACKM);
    a(.04, .11, .05, 0, -.09, .085, POLY, .28);
    a(.01, .028, .008, 0, -.05, .0, STEEL2, .3); a(.01, .008, .06, 0, -.058, .02, POLY);
    a(.006, .006, .24, .022, .012, .23, STEEL2); a(.006, .006, .24, -.022, .012, .23, STEEL2); a(.045, .075, .022, 0, 0, .35, POLY);
    cur = ud.mag; a(.036, .13, .05, 0, -.13, -.09, STEEL, .1); a(.036, .1, .05, 0, -.235, -.115, STEEL, .3); cur = g;
    a(.032, .014, .07, 0, .052, -.14, STEEL2); a(.036, .034, .05, 0, .078, -.14, POLY); a(.026, .026, .004, 0, .078, -.168, REDLENS); a(.03, .03, .004, 0, .078, -.108, BLACKM);
    a(.02, .014, .026, .0, .045, .1, STEEL2);
    ud.mz = -.67; ud.rg = [0, -.1, .08]; ud.lg = [0, -.045, -.34];
  } else if (i == 2) { // TÜFEK (AK tarzı, alev kaplamalı)
    a(.056, .08, .36, 0, 0, -.04, STEEL); a(.05, .025, .36, 0, .05, -.04, STEEL2);
    c(.012, .4, 0, .052, -.45, STEEL2); a(.052, .035, .24, 0, .035, -.38, WOODM); a(.058, .055, .26, 0, -.015, -.38, FIRE);
    for (let k = 0; k < 4; k++) a(.06, .058, .006, 0, -.015, -.28 - k * .06, BLACKM);
    c(.012, .5, 0, .005, -.65, STEEL); a(.02, .045, .025, 0, .04, -.9, STEEL); a(.006, .03, .006, 0, .075, -.9, STEEL);
    c(.018, .07, 0, .005, -.94, STEEL2); for (let k = 0; k < 3; k++) a(.04, .008, .014, 0, .005, -.925 - k * .02, BLACKM);
    a(.045, .125, .05, 0, -.105, .1, POLY, .3);
    a(.03, .02, .04, 0, .07, .0, STEEL); a(.006, .05, .14, .031, .0, -.03, STEEL2);
    a(.05, .1, .26, 0, -.02, .3, FIRE); a(.052, .12, .02, 0, -.02, .45, POLY);
    cur = ud.mag; a(.04, .1, .07, 0, -.12, -.06, STEEL, .1); a(.04, .1, .07, 0, -.205, -.1, STEEL, .3); a(.04, .08, .07, 0, -.275, -.155, STEEL, .5); cur = g;
    a(.036, .012, .1, 0, .075, -.12, STEEL2); a(.04, .04, .09, 0, .1, -.12, POLY); a(.03, .03, .004, 0, .1, -.168, LENS); a(.034, .034, .004, 0, .1, -.072, BLACKM);
    a(.01, .024, .02, 0, -.06, -.02, STEEL2, .3);
    ud.mz = -.99; ud.rg = [0, -.105, .1]; ud.lg = [0, -.06, -.4];
  } else if (i == 3) { // POMPALI
    a(.06, .09, .3, 0, 0, -.04, STEEL); a(.062, .03, .07, 0, .018, -.03, BLACKM);
    c(.022, .72, 0, .03, -.62, STEEL2); c(.017, .55, 0, -.022, -.56, STEEL); c(.024, .012, 0, -.022, -.84, STEEL2);
    c(.006, .012, 0, .055, -.96, BRASS); a(.01, .01, .03, 0, .057, -.12, BLUED);
    cur = grp(0, -.03, -.46); ud.pump = cur; ud.pumpZ = -.46;
    cur.position.z = 0; cur.userData.z0 = -.46;
    a(.075, .062, .22, 0, 0, -.46, WOODM);
    for (let k = 0; k < 4; k++) a(.077, .064, .005, 0, 0, -.38 - k * .035, BLACKM);
    cur = g;
    a(.05, .12, .34, 0, -.03, .32, WOODM, .06); a(.052, .13, .02, 0, -.03, .5, BLACKM);
    a(.045, .1, .06, 0, -.08, .08, WOODM, .25);
    for (let k = 0; k < 3; k++) a(.016, .016, .045, .037, .03 - k * .0, .09 + k * .05, REDLENS);
    cur = ud.mag; a(.03, .03, .06, 0, -.07, -.05, STEEL); cur = g;
    ud.mz = -.98; ud.rg = [0, -.085, .085]; ud.lg = [0, -.045, -.46];
  } else if (i == 4) { // KESKİN NİŞANCI
    a(.06, .1, .5, 0, 0, -.05, STEEL); a(.055, .14, .5, 0, -.02, .35, WAVE); a(.05, .035, .22, 0, .08, .33, WAVE);
    a(.052, .075, .36, 0, -.03, -.35, WAVE); a(.056, .02, .36, 0, .012, -.35, STEEL2);
    c(.018, .78, 0, .01, -.95, STEEL2); c(.016, .1, 0, .01, -.52, STEEL);
    c(.03, .15, 0, .01, -1.4, STEEL); for (let k = 0; k < 3; k++) a(.062, .012, .016, 0, .01, -1.36 - k * .035, BLACKM);
    cur = grp(0, .045, .03); ud.bolt = cur; ud.boltZ = .03; cur.position.z = .03;
    a(.01, .012, .06, .0, 0, 0, STEEL2); a(.07, .01, .012, .04, .0, .02, STEEL2); sph(.016, .082, 0, .02, STEEL2);
    cur = g;
    a(.045, .125, .05, 0, -.105, .12, WAVE, .2);
    c(.032, .38, 0, .105, -.12, STEEL); c(.044, .09, 0, .105, -.34, STEEL); c(.038, .06, 0, .105, .1, STEEL);
    c(.038, .004, 0, .105, -.386, LENS); c(.03, .004, 0, .105, .132, LENS);
    a(.014, .04, .02, 0, .145, -.12, STEEL2); a(.04, .014, .014, .0, .125, -.12, STEEL2); c(.014, .03, .0, .105, .04, BLACKM);
    a(.02, .045, .03, 0, .07, -.2, STEEL2); a(.02, .045, .03, 0, .07, -.02, STEEL2);
    a(.008, .08, .008, .03, -.095, -.62, STEEL2, 0, 0, .35); a(.008, .08, .008, -.03, -.095, -.62, STEEL2, 0, 0, -.35);
    cur = ud.mag; a(.04, .06, .1, 0, -.09, -.04, STEEL); cur = g;
    ud.mz = -1.43; ud.rg = [0, -.1, .12]; ud.lg = [0, -.075, -.36];
  } else if (i == 5) { // KARABİNA (M4 tarzı)
    a(.05, .07, .26, 0, -.03, -.03, STEEL); a(.05, .07, .3, 0, .03, -.06, STEEL);
    a(.03, .012, .4, 0, .075, -.1, STEEL2); for (let k = 0; k < 8; k++) a(.032, .008, .012, 0, .08, -.28 + k * .04, BLACKM);
    a(.034, .034, .014, 0, .098, .08, STEEL); a(.034, .014, .014, 0, .1, .08, BLACKM);
    c(.036, .32, 0, 0, -.43, TANM); a(.026, .01, .32, 0, .04, -.43, STEEL2);
    for (let k = 0; k < 5; k++) a(.075, .006, .02, 0, 0, -.32 - k * .05, BLACKM);
    c(.01, .24, 0, .01, -.7, STEEL); a(.015, .05, .015, 0, .06, -.6, STEEL); c(.017, .08, 0, .01, -.82, STEEL2);
    a(.03, .09, .03, 0, -.08, -.44, TANM);
    a(.04, .11, .05, 0, -.1, .085, TANM, .3);
    c(.02, .22, 0, .0, .2, STEEL); a(.05, .09, .2, 0, -.02, .36, TANM);
    cur = ud.mag; a(.036, .14, .055, 0, -.14, -.035, STEEL, .1); cur = g;
    a(.01, .028, .01, 0, -.05, 0, STEEL2, .3);
    ud.mz = -.87; ud.rg = [0, -.1, .085]; ud.lg = [0, -.09, -.44];
  } else if (i == 6) { // HAFİF MAKİNELİ
    a(.07, .1, .5, 0, 0, -.08, STEEL); a(.06, .03, .3, 0, .07, -.1, STEEL2);
    a(.01, .06, .01, 0, .11, -.24, STEEL2); a(.01, .06, .01, 0, .11, .04, STEEL2); a(.014, .014, .3, 0, .145, -.1, STEEL2);
    c(.032, .5, 0, .012, -.66, STEEL); for (let k = 0; k < 8; k++) c(.035, .012, 0, .012, -.46 - k * .055, STEEL2);
    c(.015, .3, 0, .012, -1.03, STEEL2); c(.023, .09, 0, .012, -1.22, STEEL);
    a(.012, .12, .012, .03, -.09, -.7, STEEL2, 0, 0, .5); a(.012, .12, .012, -.03, -.09, -.7, STEEL2, 0, 0, -.5);
    cur = ud.mag; a(.1, .12, .13, 0, -.145, -.02, ODM);
    for (let k = 0; k < 6; k++) a(.012, .02, .014, .0, -.08 + k * .015 + 0.0, -.02 - k * .0, BRASS, 0, 0, 0);
    cur = g;
    for (let k = 0; k < 4; k++) a(.014, .016, .018, .0, .0 + k * .0 - .06, -.14 - k * .0 + 0.0, BRASS);
    a(.05, .12, .06, 0, -.11, .14, POLY, .25);
    a(.06, .11, .34, 0, -.03, .42, POLY); a(.06, .12, .02, 0, -.03, .6, BLACKM);
    a(.014, .03, .008, 0, -.05, .06, STEEL2, .3);
    ud.mz = -1.3; ud.rg = [0, -.11, .14]; ud.lg = [0, -.06, -.40];
  }
  // namlu alevi
  const f1 = new T.Mesh(new T.PlaneGeometry(.24, .24), fm), f2 = new T.Mesh(new T.PlaneGeometry(.24, .24), fm), f3 = new T.Mesh(new T.PlaneGeometry(.3, .16), fm);
  f1.position.set(0, .02, ud.mz - .06); f2.position.copy(f1.position); f2.rotation.z = .8;
  f3.position.set(0, .02, ud.mz - .1); f3.rotation.y = Math.PI / 2;
  f1.visible = f2.visible = f3.visible = false; g.add(f1, f2, f3);
  ud.fl = [f1, f2, f3];
  const mzp = new T.Object3D(); mzp.position.set(0, .02, ud.mz); g.add(mzp); ud.muzzle = mzp;
  g.traverse(o => { o.castShadow = false; });
  g.userData = ud;
  return g;
}

/* ---------- uzuv yardımcıları ---------- */
const Y = new T.Vector3(0, 1, 0);
export function limb(parent, from, to, rFrom, rTo, mat, seg) {
  const d = new T.Vector3().subVectors(to, from), L = d.length();
  const o = new T.Mesh(GC(rTo, rFrom, L, seg || 10), mat);
  o.position.copy(from).add(to).multiplyScalar(.5);
  o.quaternion.setFromUnitVectors(Y, d.normalize());
  parent.add(o);
  return o;
}
function ik(Sp, H, l1, l2, pole) {
  const d = H.clone().sub(Sp), L = Math.min(d.length(), l1 + l2 - .004), dir = d.clone().normalize();
  const a = (l1 * l1 - l2 * l2 + L * L) / (2 * L), h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  const p = pole.clone(); p.sub(dir.clone().multiplyScalar(p.dot(dir))).normalize();
  return Sp.clone().add(dir.multiplyScalar(a)).add(p.multiplyScalar(h));
}

/* ---------- birinci şahıs eller ---------- */
function handFP(parent, x, y, z, mode, side) {
  const h = new T.Group(); h.position.set(x, y, z); parent.add(h);
  const b = (w, hh, d, px, py, pz, rz) => { const o = new T.Mesh(GB(w, hh, d), GLOVE); o.position.set(px, py, pz); if (rz) o.rotation.z = rz; h.add(o); return o; };
  if (mode == 'grip') {
    b(.062, .05, .085, 0, 0, .0);
    for (let k = 0; k < 4; k++) b(.05, .016, .045, 0, .027 - k * .0185, -.05);
    b(.022, .02, .06, side * .04, .025, -.01, 0);
    b(.075, .02, .03, 0, -.03, .045);
  } else {
    b(.075, .035, .09, 0, -.045, 0);
    for (let k = 0; k < 4; k++) b(.016, .05, .02, side * .042, -.015, -.035 + k * .02);
    for (let k = 0; k < 4; k++) b(.016, .02, .02, -side * .042, -.03, -.035 + k * .02);
    b(.02, .02, .06, -side * .03, .025, -.01);
  }
  return h;
}
function armFP(parent, from, to) {
  const f = new T.Vector3(...from), t = new T.Vector3(...to);
  limb(parent, f, t, .042, .056, SLEEVE, 10);
  const dir = t.clone().sub(f).normalize();
  limb(parent, f.clone().add(dir.clone().multiplyScalar(-.01)), f.clone().add(dir.clone().multiplyScalar(.07)), .04, .044, GLOVE, 8);
}

export function buildViewModel(i, knife) {
  const root = new T.Group();
  if (knife) {
    const ud = buildKnife(root, knife);
    root.userData = ud;
    root.visible = false;
    return root;
  }
  const gun = buildGun(i), ud = gun.userData;
  root.add(gun);
  const R_ = ud.rg, L_ = ud.lg;
  handFP(root, R_[0], R_[1], R_[2], 'grip', 1);
  handFP(root, L_[0], L_[1], L_[2], i == 0 ? 'grip' : 'under', -1);
  armFP(root, [R_[0] + .005, R_[1] - .02, R_[2] + .06], [R_[0] + .16, R_[1] - .42, R_[2] + .75]);
  armFP(root, [L_[0] - .005, L_[1] - .03, L_[2] + .05], [L_[0] - .2 + (i == 0 ? .1 : 0), L_[1] - .4, L_[2] + .85 + (i == 0 ? 0 : .3)]);
  root.userData = ud;
  root.visible = false;
  return root;
}

/* ===========================================================
   BIÇAK MODELLERİ
   =========================================================== */
const BLADE = bm(0xd9dfe5, { metalness: 1, roughness: 0.12 });
const BLADE_D = bm(0x232830, { metalness: 0.9, roughness: 0.3 });
function extrudeBlade(pts, depth) {
  const sh = new T.Shape();
  pts.forEach((p, k) => k ? sh.lineTo(p[0], p[1]) : sh.moveTo(p[0], p[1]));
  const geo = new T.ExtrudeGeometry(sh, { depth, bevelEnabled: false });
  geo.rotateY(Math.PI / 2);          // u -> -z, kalınlık -> x
  geo.translate(-depth / 2, 0, 0);
  return geo;
}
function knifeHand(parent, x, y, z, side) {
  const h = new T.Group(); h.position.set(x, y, z); parent.add(h);
  const b = (w, hh, d, px, py, pz) => { const o = new T.Mesh(GB(w, hh, d), GLOVE); o.position.set(px, py, pz); h.add(o); return o; };
  b(.07, .04, .1, 0, -.03, 0);
  for (let k = 0; k < 4; k++) { b(.016, .05, .022, .036, -.005, -.036 + k * .024); b(.016, .028, .022, .026, .024, -.036 + k * .024); }
  b(.022, .022, .06, -.03, .02, -.02);
  b(.05, .03, .04, 0, -.03, .06);
  return h;
}

function buildKnife(root, kind) {
  const ud = { knife: true, kind, mag: null, fl: [], mz: -.3 };
  const kn = new T.Group(); root.add(kn); ud.kn = kn;
  const m = (geo, mat, x, y, z, p, rx, ry, rz) => { const o = new T.Mesh(geo, mat); o.position.set(x, y, z); if (rx || ry || rz) o.rotation.set(rx || 0, ry || 0, rz || 0); (p || kn).add(o); return o; };
  let handPos;
  if (kind == 'karambit') {
    const hnd = bm(0x1c1f24, { roughness: .55 }), grip = bm(0x3a5a8a, { roughness: .5, metalness: .2 });
    const pivot = new T.Vector3(0, -.02, .1);
    const kp = new T.Group(); kp.position.copy(pivot); root.add(kp); ud.kp = kp;
    const k = new T.Group(); k.position.copy(pivot).negate(); kp.add(k);
    // sap
    m(GB(.028, .032, .13), hnd, 0, 0, .02, k);
    for (let n = 0; n < 4; n++) m(GB(.03, .026, .016), grip, 0, 0, -.02 + n * .03, k);
    m(GB(.034, .036, .012), BLADE_D, 0, 0, -.048, k);
    // halka
    const ring = m(new T.TorusGeometry(.03, .0075, 8, 18), BLADE_D, 0, -.012, .1, k); ring.rotation.y = Math.PI / 2;
    m(GB(.022, .018, .02), hnd, 0, -.006, .09, k);
    // eğri bıçak
    const Ro = .16, ca = new T.Vector2(.0, -.15), pts = [];
    const th0 = Math.PI / 2, th1 = .1;
    for (let n = 0; n <= 14; n++) { const t = n / 14, th = th0 + (th1 - th0) * t; pts.push([ca.x + Ro * Math.cos(th), ca.y + Ro * Math.sin(th)]); }
    for (let n = 14; n >= 0; n--) { const t = n / 14, th = th0 + (th1 - th0) * t, Ri = .085 + (Ro - .004 - .085) * Math.pow(t, 1.7); pts.push([ca.x + Ri * Math.cos(th), ca.y + Ri * Math.sin(th)]); }
    const bl = m(extrudeBlade(pts, .006), BLADE, 0, .016, -.054, k);
    // sırt vurgusu
    const spine = []; for (let n = 0; n <= 14; n++) { const t = n / 14, th = th0 + (th1 - th0) * t; spine.push([ca.x + Ro * Math.cos(th), ca.y + Ro * Math.sin(th)]); }
    for (let n = 14; n >= 0; n--) { const t = n / 14, th = th0 + (th1 - th0) * t; spine.push([ca.x + (Ro - .012) * Math.cos(th), ca.y + (Ro - .012) * Math.sin(th)]); }
    m(extrudeBlade(spine, .009), BLADE_D, 0, .016, -.054, k);
    bl.castShadow = false;
    handPos = [0, -.012, .06];
  } else {
    const hA = bm(0xc8a040, { metalness: .85, roughness: .3 }), hB = bm(0x2a2d33, { metalness: .6, roughness: .4 });
    // sabit sap A (elde)
    const hdA = new T.Group(); kn.add(hdA);
    m(GB(.013, .026, .17), hA, -.0105, 0, .085, hdA);
    for (let n = 0; n < 4; n++) m(new T.CylinderGeometry(.0045, .0045, .002, 8), hB, -.0172, 0, .03 + n * .035, hdA).rotation.z = Math.PI / 2;
    m(GB(.004, .02, .15), BLACKM, -.0045, 0, .09, hdA);
    // bıçak grubu
    const bl = new T.Group(); kn.add(bl); ud.bl = bl;
    m(extrudeBlade([[0, .017], [.125, .017], [.205, .0], [.17, -.006], [.06, -.017], [0, -.017]], .005), BLADE, 0, 0, 0, bl);
    m(extrudeBlade([[.0, .003], [.13, .003], [.125, -.0005], [.0, -.0005]], .0062), BLADE_D, 0, 0, 0, bl);
    m(GB(.007, .034, .03), BLADE_D, 0, 0, .0, bl);
    // sap B
    const hb = new T.Group(); kn.add(hb); ud.hb = hb;
    m(GB(.013, .026, .17), hB, .0105, 0, .085, hb);
    for (let n = 0; n < 4; n++) m(new T.CylinderGeometry(.0045, .0045, .002, 8), hA, .0172, 0, .03 + n * .035, hb).rotation.z = Math.PI / 2;
    m(GB(.004, .02, .15), hA, .0045, 0, .09, hb);
    // menteşe pimleri
    m(new T.CylinderGeometry(.008, .008, .036, 10), STEEL2, 0, 0, 0, kn).rotation.z = Math.PI / 2;
    m(new T.CylinderGeometry(.006, .006, .036, 10), STEEL2, 0, .0, .17, kn).rotation.z = Math.PI / 2;
    handPos = [0, -.012, .095];
  }
  knifeHand(root, handPos[0], handPos[1], handPos[2], 1);
  armFP(root, [handPos[0] + .01, handPos[1] - .04, handPos[2] + .08], [handPos[0] + .16, handPos[1] - .46, handPos[2] + .72]);
  return ud;
}

const sm = (a, b, t) => { const x = Math.min(1, Math.max(0, (t - a) / (b - a))); return x * x * (3 - 2 * x); };
/* trick / draw: [0,1] veya -1 */
export function knifeAnimate(ud, trick, draw, tm) {
  const P2 = Math.PI * 2;
  if (ud.kind == 'karambit') {
    let rx = Math.sin(tm * 1.2) * .015, ry = 0, rz = Math.sin(tm * .8) * .02, py = 0;
    if (draw >= 0) { rx += -P2 * (1 - sm(0, .85, draw)); py += Math.sin(Math.min(1, draw) * Math.PI) * .03; }
    if (trick >= 0) {
      const t = trick;
      rx += -3 * P2 * sm(.1, .5, t) + 2 * P2 * sm(.58, .86, t);
      rz += -.5 * sm(0, .1, t) * (1 - sm(.86, 1, t)); ry += .35 * Math.sin(sm(.1, .9, t) * Math.PI);
      py += Math.sin(sm(.1, .5, t) * Math.PI) * .025;
    }
    ud.kp.rotation.set(rx, ry, rz); ud.kp.position.y = -.02 + py;
  } else {
    let knx = 0, knz = Math.sin(tm * .9) * .02, bl = 0, hb = 0, py = 0;
    if (draw >= 0) { knx += -P2 * (1 - sm(0, .8, draw)); bl = Math.PI * (1 - sm(.12, .7, draw)); py += Math.sin(Math.min(1, draw) * Math.PI) * .03; }
    if (trick >= 0) {
      const t = trick;
      knx += .25 * Math.sin(sm(0, .1, t) * Math.PI) - P2 * sm(.62, .95, t);
      bl += P2 * sm(.08, .4, t); hb += -P2 * sm(.3, .62, t);
      knz += P2 * sm(.55, .9, t); py += Math.sin(sm(.62, .95, t) * Math.PI) * .03;
    }
    ud.kn.rotation.set(knx, 0, knz); ud.kn.position.y = py;
    ud.bl.rotation.x = bl; ud.hb.rotation.x = hb;
  }
}

/* ===========================================================
   BOT / KARAKTER MODELİ  (+x sol, -x sağ; yüz +Z)
   =========================================================== */
const SKINS = [0xcf9b71, 0xb9855a, 0x8d5d3c, 0xe0b48e, 0x6a4529, 0xd8a67c];
let TEXCAMO_T, TEXCAMO_CT;
function camos() {
  if (!TEXCAMO_T) { TEXCAMO_T = camoTex(0x6a5a3c, 0x1c1a12); TEXCAMO_CT = camoTex(0x2a3f66, 0x0c1018); }
}
export const SIDES = [
  { n: 'Terörist', uni: 0x8a7650, vest: 0x3a2f24, pack: 0x4a3c2a, belt: 0x241c14, boot: 0x1a1612 },
  { n: 'Anti-Terörist', uni: 0x4a6aa8, vest: 0x1c2229, pack: 0x14181d, belt: 0x0e1115, boot: 0x0c0d0f },
];

function markerSprite() {
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d');
  x.fillStyle = '#3cff6a'; x.strokeStyle = '#04200c'; x.lineWidth = 6; x.beginPath(); x.moveTo(10, 14); x.lineTo(54, 14); x.lineTo(32, 54); x.closePath(); x.stroke(); x.fill();
  const s = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(c), fog: false, depthTest: false, transparent: true }));
  s.scale.set(.32, .32, 1); s.renderOrder = 10;
  return s;
}

export function buildBot(tp, skinIdx) {
  camos();
  const g = new T.Group(); g.rotation.order = 'YXZ';
  const ub = new T.Group(); g.add(ub);   // üst gövde (animasyon sallanır)
  const uni = new T.MeshStandardMaterial({ roughness: .85, metalness: .05, color: 0xffffff, map: TEXCAMO_T });
  const vest = bm(0x3a2f24, { roughness: .9 }), pack = bm(0x4a3c2a, { roughness: .9 }), belt = bm(0x241c14, { roughness: .8 }), boot = bm(0x1a1612, { roughness: .75 });
  const skin = bm(SKINS[skinIdx % SKINS.length], { roughness: .65 });
  const mats = { uni, vest, pack, belt, boot };
  const M = (p, geo, mat, x, y, z, rx, ry, rz, sh) => { const o = new T.Mesh(geo, mat); o.position.set(x, y, z); if (rx || ry || rz) o.rotation.set(rx || 0, ry || 0, rz || 0); o.castShadow = !!sh; p.add(o); return o; };

  // --- bacaklar ---
  const hips = [], knees = [];
  for (const s of [-1, 1]) {
    const hip = new T.Group(); hip.position.set(s * .1, .93, 0); g.add(hip); hips.push(hip);
    M(hip, GC(.082, .066, .46, 10), uni, 0, -.23, 0, 0, 0, 0, true);
    M(hip, GB(.09, .14, .07), belt, s * .06, -.2, .0);        // cepler
    M(hip, GB(.08, .12, .16), pack, s * .085, -.27, .0, 0, 0, 0);
    const kn = new T.Group(); kn.position.set(0, -.46, 0); hip.add(kn); knees.push(kn);
    M(kn, GC(.066, .052, .44, 10), uni, 0, -.22, 0, 0, 0, 0, true);
    M(kn, GB(.115, .12, .06), vest, 0, .02, .06, -.1);        // dizlik
    M(kn, GB(.1, .09, .1), belt, 0, -.34, .0);                // konç
    M(kn, GB(.1, .11, .2), boot, 0, -.5, .04);               // bot
    M(kn, GB(.115, .035, .28), BLACKM, 0, -.555, .06);        // taban
    M(kn, GB(.09, .05, .1), boot, 0, -.46, .14, .35);
  }
  // --- gövde ---
  M(ub, GB(.38, .2, .25), uni, 0, .98, 0, 0, 0, 0, true);
  M(ub, GB(.46, .5, .27), uni, 0, 1.27, 0, 0, 0, 0, true);
  M(ub, GB(.4, .07, .28), belt, 0, 1.02, 0);
  M(ub, GB(.07, .05, .02), STEEL2, 0, 1.02, .145);
  M(ub, GB(.5, .42, .31), vest, 0, 1.31, 0, 0, 0, 0, true);                       // plaka taşıyıcı
  for (let k = -1; k <= 1; k++) M(ub, GB(.115, .13, .06), pack, k * .13, 1.19, .17);   // şarjör poşetleri
  for (let k = -1; k <= 1; k++) M(ub, GB(.09, .02, .062), belt, k * .13, 1.25, .172);
  M(ub, GB(.2, .15, .05), pack, 0, 1.38, .17);                                    // radyo cebi
  for (const s of [-1, 1]) {
    M(ub, GB(.1, .06, .28), vest, s * .2, 1.55, 0);                                // omuz askısı
    M(ub, GB(.08, .1, .05), pack, s * .27, 1.1, .12);
  }
  M(ub, GB(.36, .42, .18), pack, 0, 1.3, -.24, 0, 0, 0, true);                     // sırt çantası
  M(ub, GB(.3, .14, .08), belt, 0, 1.45, -.34);
  M(ub, GC(.055, .06, .08, 8), skin, 0, 1.56, 0);                                // boyun

  // --- baş ---
  const head = new T.Group(); head.position.set(0, 1.71, 0); ub.add(head);
  M(head, GSP(.115, 20, 14), skin, 0, 0, 0, 0, 0, 0, true).scale.set(.92, 1.12, 1);
  M(head, GSP(.022, 8, 6), skin, 0, -.01, .115).scale.set(1, 1, 1.4);                    // burun
  for (const s of [-1, 1]) { M(head, GSP(.025, 8, 6), skin, s * .105, -.005, 0).scale.set(.5, 1, .8); M(head, GB(.03, .012, .01), BLACKM, s * .04, .018, .104); }
  M(head, GB(.06, .01, .01), bm(0x5a2a22), 0, -.062, .1);                         // ağız
  // Terörist: kar maskesi + bandana
  const tH = new T.Group(); head.add(tH);
  M(tH, GSP(.131, 20, 14), BLACKM, 0, .005, -.004).scale.set(.97, 1.12, 1.03);
  M(tH, GB(.17, .045, .03), skin, 0, .02, .124);
  for (const s of [-1, 1]) { M(tH, GB(.03, .012, .008), BLACKM, s * .04, .022, .141); M(tH, GB(.034, .008, .006), BLACKM, s * .04, .045, .142, 0, 0, s * .15); }
  const band = M(tH, new T.TorusGeometry(.128, .02, 6, 20), bm(0x8a1a14, { roughness: .9 }), 0, .06, 0, Math.PI / 2); band.scale.set(1, 1.1, 1);
  M(tH, GB(.05, .1, .02), bm(0x8a1a14), .05, .0, -.14, .2, 0, .2); M(tH, GB(.05, .08, .02), bm(0x8a1a14), .02, -.02, -.14, .25, 0, -.1);
  // Anti-Terörist: kask + gözlük + kulaklık
  const cH = new T.Group(); head.add(cH);
  const hel = M(cH, new T.SphereGeometry(.152, 20, 12, 0, 6.283, 0, 1.75), bm(0x1c2229, { roughness: .6, metalness: .2 }), 0, .02, -.008, 0, 0, 0, true); hel.scale.set(1.0, 1.0, 1.1);
  M(cH, new T.TorusGeometry(.15, .012, 6, 20), bm(0x12161a), 0, -.04, -.008, Math.PI / 2).scale.set(1, 1.1, 1);
  M(cH, GB(.07, .05, .05), STEEL, 0, .095, .13); M(cH, GB(.05, .04, .07), STEEL2, 0, .115, .15);
  M(cH, GB(.17, .05, .05), BLACKM, 0, .075, .15); M(cH, GB(.14, .035, .01), bm(0x3a6aa0, { metalness: 1, roughness: .1 }), 0, .075, .178);
  for (const s of [-1, 1]) {
    M(cH, GC(.048, .048, .04, 12), bm(0x2c3238, { roughness: .6 }), s * .13, -.01, 0, 0, 0, Math.PI / 2);
    M(cH, GB(.012, .05, .08), bm(0x14181c), s * .115, .07, 0);
  }
  M(cH, GC(.004, .004, .1, 5), BLACKM, .125, -.05, .06, Math.PI / 2, 0, 0.0);
  M(cH, GB(.18, .042, .04), bm(0x0a0f14, { metalness: .9, roughness: .05 }), 0, .015, .112);   // koruyucu gözlük
  M(cH, GB(.015, .09, .01), bm(0x14181c), 0, -.065, .1);
  M(cH, GB(.16, .02, .02), bm(0x14181c), 0, -.09, .08);
  // CT'de radyo anteni
  const ant = new T.Group(); ub.add(ant);
  M(ant, GB(.04, .09, .035), BLACKM, .25, 1.6, -.02); M(ant, GC(.004, .004, .22, 5), BLACKM, .25, 1.74, -.02);

  // --- silah ---
  const gi = [2, 1, 4][tp], gun = buildGun(gi), ud = gun.userData, s = .85;
  gun.scale.setScalar(s); gun.rotation.y = Math.PI;
  const gz = .3 + ud.rg[2] * s, gy = 1.38 - ud.rg[1] * s * .0 - .06, gx = -.07;
  gun.position.set(gx, gy, gz);
  ub.add(gun);
  gun.traverse(o => { if (o.isMesh && o.geometry.type != 'PlaneGeometry') o.castShadow = true; });
  const toBot = p => new T.Vector3(gx - p[0] * s, gy + p[1] * s, gz - p[2] * s);
  const rgB = toBot(ud.rg);
  const shR = new T.Vector3(-.25, 1.46, 0), shL = new T.Vector3(.25, 1.46, 0);
  let lgB = null;
  for (let k = 1; k >= .2; k -= .08) {
    const lp = [ud.rg[0] + (ud.lg[0] - ud.rg[0]) * k, ud.rg[1] + (ud.lg[1] - ud.rg[1]) * k, ud.rg[2] + (ud.lg[2] - ud.rg[2]) * k];
    lgB = toBot(lp);
    if (lgB.distanceTo(shL) < .62) break;
  }
  for (const [sh, hand, side] of [[shR, rgB, -1], [shL, lgB, 1]]) {
    const el = ik(sh, hand, .3, .3, new T.Vector3(side * .5, -1, -.3));
    M(ub, GSP(.075, 10, 8), uni, sh.x, sh.y, sh.z, 0, 0, 0, true).scale.set(1, .9, 1);
    limb(ub, sh, el, .06, .05, uni, 10).castShadow = true;
    M(ub, GSP(.052, 8, 6), uni, el.x, el.y, el.z);
    limb(ub, el, hand, .05, .042, uni, 10).castShadow = true;
    const dir = hand.clone().sub(el).normalize();
    limb(ub, hand.clone().sub(dir.clone().multiplyScalar(.06)), hand.clone().add(dir.clone().multiplyScalar(.03)), .045, .05, GLOVE, 8);
    M(ub, GB(.07, .06, .08), GLOVE, hand.x, hand.y, hand.z);
    M(ub, GB(.05, .03, .05), GLOVE, hand.x, hand.y + .035, hand.z - .02);
  }
  // takım işareti
  const marker = markerSprite(); marker.position.y = 2.15; g.add(marker);

  // --- hasar kutuları ---
  const hb = M(g, GB(.6, 1.3, .45), skin, 0, .75, 0), hh = M(g, GB(.32, .36, .34), skin, 0, 1.72, 0);
  hb.visible = hh.visible = false;

  const model = {
    g, ub, uni, mats, hips, knees, parts: [hb, hh], hb, hh, head, tH, cH, ant, gunUD: ud, marker, skin, flashT: 0,
    applySide(side, mine) {
      const S_ = SIDES[side];
      uni.map = side ? TEXCAMO_CT : TEXCAMO_T; uni.color.set(side ? 0xc0d0f0 : 0xffffff); uni.needsUpdate = true;
      vest.color.set(S_.vest); pack.color.set(S_.pack); belt.color.set(S_.belt); boot.color.set(S_.boot);
      tH.visible = !side; cH.visible = !!side; ant.visible = !!side;
      marker.visible = !!mine;
    },
    anim(ph, amt, t) {
      const sw = Math.sin(ph) * .65 * amt;
      hips[0].rotation.x = sw; hips[1].rotation.x = -sw;
      knees[0].rotation.x = Math.max(0, -Math.cos(ph)) * .95 * amt; knees[1].rotation.x = Math.max(0, Math.cos(ph)) * .95 * amt;
      ub.position.y = Math.abs(Math.cos(ph)) * .03 * amt - .01 * (1 - amt);
      ub.rotation.z = Math.sin(ph) * .03 * amt; ub.rotation.x = .04 * amt;
      head.rotation.y = Math.sin((t || 0) * 1.1) * .08 * (1 - amt);
    },
    flash(on) { ud.fl[0].visible = ud.fl[1].visible = ud.fl[2].visible = on; if (on) ud.fl[1].rotation.z = rnd() * 3; },
    muzzleWorld(v) { return ud.muzzle.getWorldPosition(v); },
  };
  g.userData.model = model;
  return model;
}

export function setSleeve(side) {
  camos();
  SLEEVE.map = side ? TEXCAMO_CT : TEXCAMO_T;
  SLEEVE.color.set(side ? 0xc0d0f0 : 0xffffff);
  SLEEVE.needsUpdate = true;
}
