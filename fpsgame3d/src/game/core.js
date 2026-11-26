import * as T from 'three';
export { T };
export const $ = id => document.getElementById(id);
export const rnd = Math.random;

/* ---------- renderer / sahne ---------- */
export const R = new T.WebGLRenderer({ antialias: true });
R.setPixelRatio(Math.min(devicePixelRatio, 2));
R.setSize(innerWidth, innerHeight);
R.shadowMap.enabled = true;
R.shadowMap.type = T.PCFSoftShadowMap;
R.outputEncoding = T.sRGBEncoding;
R.toneMapping = T.ACESFilmicToneMapping;
R.toneMappingExposure = 1.05;
R.domElement.className = 'g';
document.body.prepend(R.domElement);

export const S = new T.Scene();
export const C = new T.PerspectiveCamera(75, innerWidth / innerHeight, 0.1, 300);
C.rotation.order = 'YXZ';
S.add(C);
export const HEMI = new T.HemisphereLight(0xa8c4ee, 0x6b5a48, 0.45);
S.add(HEMI);
export const sun = new T.DirectionalLight(0xffd7a0, 2.2);
sun.castShadow = true;
sun.shadow.mapSize.set(4096, 4096);
sun.shadow.bias = -0.0005;
S.add(sun);
export const sd0 = new T.Vector3();

const sg = document.createElement('canvas');
sg.width = sg.height = 128;
{
  const x = sg.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, 'rgba(255,240,200,1)');
  g.addColorStop(0.15, 'rgba(255,210,140,.6)');
  g.addColorStop(1, 'rgba(255,180,100,0)');
  x.fillStyle = g;
  x.fillRect(0, 0, 128, 128);
}
export const su = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(sg), fog: false, blending: T.AdditiveBlending, depthWrite: false }));
su.scale.set(90, 90, 1);
S.add(su);
addEventListener('resize', () => {
  R.setSize(innerWidth, innerHeight);
  C.aspect = innerWidth / innerHeight;
  C.updateProjectionMatrix();
});

/* ---------- dokular ---------- */
export function tex(w, h, f, rx, ry, col) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  f(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c);
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.anisotropy = 8;
  t.repeat.set(rx || 1, ry || 1);
  if (col) t.encoding = T.sRGBEncoding;
  return t;
}
export function grain(x, w, h, n, l, a) {
  for (let i = 0; i < n; i++) {
    const g = (l + rnd() * 60) | 0;
    x.fillStyle = 'rgba(' + g + ',' + g + ',' + g + ',' + a + ')';
    x.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 3, 1 + rnd() * 3);
  }
}
export const concT = tex(512, 512, (x, w, h) => {
  x.fillStyle = '#8a8781'; x.fillRect(0, 0, w, h); grain(x, w, h, 14000, 90, 0.35);
  x.strokeStyle = 'rgba(30,30,30,.5)'; x.lineWidth = 2;
  for (let i = 0; i <= w; i += 128) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, h); x.moveTo(0, i); x.lineTo(w, i); x.stroke(); }
  for (let i = 0; i < 6; i++) { x.beginPath(); x.moveTo(rnd() * w, rnd() * h); for (let k = 0; k < 5; k++) x.lineTo(rnd() * w, rnd() * h); x.lineWidth = 1; x.stroke(); }
}, 22, 15, 1);
export const brickT = tex(256, 256, (x, w, h) => {
  x.fillStyle = '#4a3f38'; x.fillRect(0, 0, w, h);
  for (let r = 0; r < 16; r++) for (let c = 0; c < 8; c++) { const o = r % 2 * 16, g = rnd() * 40 | 0; x.fillStyle = 'rgb(' + (140 + g) + ',' + (72 + g / 2) + ',' + (58 + g / 2) + ')'; x.fillRect(c * 32 + o + 1, r * 16 + 1, 30, 14); }
  grain(x, w, h, 3000, 60, 0.3);
}, 1, 1, 1);
export const steelBrickT = tex(256, 256, (x, w, h) => {
  x.fillStyle = '#394650'; x.fillRect(0, 0, w, h);
  for (let r = 0; r < 16; r++) for (let c = 0; c < 8; c++) { const o = r % 2 * 16, g = rnd() * 30 | 0; x.fillStyle = 'rgb(' + (70 + g) + ',' + (90 + g) + ',' + (102 + g) + ')'; x.fillRect(c * 32 + o + 1, r * 16 + 1, 30, 14); }
  grain(x, w, h, 3000, 40, 0.3);
}, 1, 1, 1);
export const woodT = tex(128, 128, (x, w, h) => {
  for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? '#b0824a' : '#9a6b38'; x.fillRect(0, i * 16, w, 16); }
  grain(x, w, h, 900, 40, 0.25);
  x.strokeStyle = '#5a3a1a'; x.lineWidth = 10; x.strokeRect(5, 5, w - 10, h - 10);
  x.lineWidth = 7; x.beginPath(); x.moveTo(8, 8); x.lineTo(w - 8, h - 8); x.moveTo(w - 8, 8); x.lineTo(8, h - 8); x.stroke();
}, 1, 1, 1);
export const plankT = tex(128, 128, (x, w, h) => {
  for (let i = 0; i < 8; i++) { const g = rnd() * 22 | 0; x.fillStyle = 'rgb(' + (120 + g) + ',' + (84 + g) + ',' + (52 + g) + ')'; x.fillRect(0, i * 16, w, 15); x.fillStyle = 'rgba(0,0,0,.35)'; x.fillRect(0, i * 16 + 15, w, 1); }
  grain(x, w, h, 1200, 40, 0.2);
}, 1, 1, 1);
export const corrT = tex(128, 128, (x, w, h) => {
  for (let i = 0; i < w; i += 8) { const g = x.createLinearGradient(i, 0, i + 8, 0); g.addColorStop(0, '#bbb'); g.addColorStop(0.5, '#fff'); g.addColorStop(1, '#888'); x.fillStyle = g; x.fillRect(i, 0, 8, h); }
  grain(x, w, h, 1500, 80, 0.2);
}, 1, 1, 1);
export const snowT = tex(256, 256, (x, w, h) => {
  x.fillStyle = '#e8eef5'; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 2500; i++) { const g = 200 + rnd() * 55 | 0; x.fillStyle = 'rgba(' + (g - 8) + ',' + (g - 2) + ',' + g + ',.5)'; x.fillRect(rnd() * w, rnd() * h, 2 + rnd() * 6, 2 + rnd() * 5); }
  for (let i = 0; i < 60; i++) { x.fillStyle = 'rgba(150,170,195,.22)'; x.beginPath(); x.ellipse(rnd() * w, rnd() * h, 6 + rnd() * 18, 3 + rnd() * 6, rnd() * 3, 0, 7); x.fill(); }
}, 30, 22, 1);
export const asphaltT = tex(256, 256, (x, w, h) => {
  x.fillStyle = '#3a3c40'; x.fillRect(0, 0, w, h); grain(x, w, h, 9000, 40, 0.35);
  for (let i = 0; i < 5; i++) { x.strokeStyle = 'rgba(15,15,15,.6)'; x.lineWidth = 1; x.beginPath(); x.moveTo(rnd() * w, rnd() * h); for (let k = 0; k < 4; k++) x.lineTo(rnd() * w, rnd() * h); x.stroke(); }
}, 28, 20, 1);
export const plasterT = tex(256, 256, (x, w, h) => {
  x.fillStyle = '#c9b99a'; x.fillRect(0, 0, w, h); grain(x, w, h, 6000, 120, 0.18);
  for (let i = 0; i < 18; i++) { const g = x.createLinearGradient(0, 0, 0, 90); const px = rnd() * w; x.fillStyle = 'rgba(70,55,40,.12)'; x.fillRect(px, 0, 4 + rnd() * 14, 20 + rnd() * 70); }
}, 1, 1, 1);
export const tileT = tex(512, 512, (x, w, h) => {
  x.fillStyle = '#4a4d51'; x.fillRect(0, 0, w, h); grain(x, w, h, 16000, 50, 0.3);
  x.strokeStyle = 'rgba(10,10,10,.55)'; x.lineWidth = 3;
  for (let i = 0; i <= w; i += 128) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, h); x.moveTo(0, i); x.lineTo(w, i); x.stroke(); }
  for (let i = 0; i < 14; i++) { x.fillStyle = 'rgba(20,20,20,.25)'; x.beginPath(); x.ellipse(rnd() * w, rnd() * h, 12 + rnd() * 30, 6 + rnd() * 14, rnd() * 3, 0, 7); x.fill(); }
}, 22, 15, 1);
export const panelT = tex(256, 256, (x, w, h) => {
  x.fillStyle = '#58606a'; x.fillRect(0, 0, w, h); grain(x, w, h, 4000, 70, 0.25);
  x.strokeStyle = 'rgba(15,18,22,.8)'; x.lineWidth = 3;
  for (let i = 0; i <= w; i += 128) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, h); x.moveTo(0, i); x.lineTo(w, i); x.stroke(); }
  x.fillStyle = '#2a2f35';
  for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) for (const [dx, dy] of [[10, 10], [118, 10], [10, 118], [118, 118]]) { x.beginPath(); x.arc(i * 128 + dx, j * 128 + dy, 3, 0, 7); x.fill(); }
}, 1, 1, 1);

export function mk(c, m, rx, ry, o) {
  let t = null;
  if (m) { t = m.clone(); t.needsUpdate = true; t.repeat.set(rx || 1, ry || 1); }
  return new T.MeshStandardMaterial(Object.assign({ color: c, map: t, bumpMap: t, bumpScale: 1.5, roughness: 0.85, metalness: 0.05 }, o));
}
export function camoTex(hex, pal) {
  const base = new T.Color(hex), c = document.createElement('canvas');
  c.width = c.height = 128;
  const x = c.getContext('2d'), mid = base.clone().lerp(new T.Color(0x000000), 0.12);
  x.fillStyle = '#' + mid.getHexString(); x.fillRect(0, 0, 128, 128);
  const dark = base.clone().lerp(new T.Color(0x000000), 0.55), light = base.clone().lerp(new T.Color(0xffffff), 0.22), blk = new T.Color(pal || 0x14140f);
  [[dark, 24], [light, 15], [blk, 9]].forEach(a => {
    x.fillStyle = '#' + a[0].getHexString();
    for (let i = 0; i < a[1]; i++) {
      x.beginPath();
      const cx = rnd() * 128, cy = rnd() * 128, rr = 8 + rnd() * 15;
      for (let k = 0; k < 7; k++) { const ang = k / 7 * 6.283, rad = rr * (0.55 + rnd() * 0.65); x.lineTo(cx + Math.cos(ang) * rad, cy + Math.sin(ang) * rad); }
      x.closePath(); x.fill();
    }
  });
  const t = new T.CanvasTexture(c);
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.encoding = T.sRGBEncoding;
  return t;
}

/* ---------- engeller ---------- */
export const O = [], OM = [];
export function box(x, z, w, h, d, m, y, ns) {
  y = y || 0;
  const o = new T.Mesh(new T.BoxGeometry(w, h, d), m);
  o.position.set(x, y + h / 2, z);
  o.castShadow = o.receiveShadow = true;
  S.add(o);
  if (!ns) { O.push({ x, z, w, h: y + h, d }); OM.push(o); }
  return o;
}
/* silindir: kare çarpışma kutusuyla */
export function cyl(x, z, r, h, m, y, ns, seg) {
  y = y || 0;
  const o = new T.Mesh(new T.CylinderGeometry(r, r, h, seg || 20), m);
  o.position.set(x, y + h / 2, z);
  o.castShadow = o.receiveShadow = true;
  S.add(o);
  if (!ns) { O.push({ x, z, w: r * 1.7, h: y + h, d: r * 1.7 }); OM.push(o); }
  return o;
}
export function brl(x, z, c) {
  const b = new T.Mesh(new T.CylinderGeometry(0.45, 0.45, 1.2, 16), new T.MeshStandardMaterial({ color: c, roughness: 0.4, metalness: 0.6 }));
  b.position.set(x, 0.6, z);
  b.castShadow = true;
  S.add(b);
  O.push({ x, z, w: 0.9, h: 1.2, d: 0.9 });
  OM.push(b);
  const rim = new T.Mesh(new T.TorusGeometry(0.45, 0.025, 6, 16), new T.MeshStandardMaterial({ color: 0x222222, metalness: 0.8, roughness: 0.4 }));
  rim.rotation.x = Math.PI / 2; rim.position.set(x, 0.9, z); S.add(rim);
}
export function setSky(stops, fogColor, fogNear, fogFar, sunColor, sunPos, hemi, sunI) {
  const c = document.createElement('canvas');
  c.width = 16; c.height = 256;
  const x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 256);
  stops.forEach(s => g.addColorStop(s[0], s[1]));
  x.fillStyle = g; x.fillRect(0, 0, 16, 256);
  const t = new T.CanvasTexture(c);
  t.encoding = T.sRGBEncoding;
  t.mapping = T.EquirectangularReflectionMapping;
  S.background = t;
  S.environment = new T.PMREMGenerator(R).fromEquirectangular(t).texture;
  S.fog = new T.Fog(fogColor, fogNear, fogFar);
  sun.color.set(sunColor);
  sun.position.copy(sunPos);
  sun.intensity = sunI || 2.2;
  sd0.copy(sunPos).normalize();
  if (hemi) { HEMI.color.set(hemi[0]); HEMI.groundColor.set(hemi[1]); HEMI.intensity = hemi[2]; }
}

/* ---------- ses ---------- */
let AC, NB;
export function au() {
  if (!AC) {
    AC = new (window.AudioContext || window.webkitAudioContext)();
    NB = AC.createBuffer(1, AC.sampleRate, AC.sampleRate);
    const d = NB.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = rnd() * 2 - 1;
    const s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain();
    s.buffer = NB; s.loop = true; f.type = 'lowpass'; f.frequency.value = 420; g.gain.value = 0.05;
    s.connect(f); f.connect(g); g.connect(AC.destination); s.start();
  }
  if (AC.state == 'suspended') AC.resume();
}
export function nz(d, f0, f1, v, type) {
  if (!AC || v < 0.005) return;
  const s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain(), t = AC.currentTime;
  s.buffer = NB; s.loop = true; f.type = type || 'lowpass';
  f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + d);
  g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + d);
  s.connect(f); f.connect(g); g.connect(AC.destination); s.start(t, rnd()); s.stop(t + d);
}
export function tn(f0, f1, d, v, ty) {
  if (!AC || v < 0.005) return;
  const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime;
  o.type = ty || 'sine';
  o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + d);
  g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + d);
  o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + d);
}
const SH = [[.14, 6000, 500, .35, 180, 60], [.1, 7000, 600, .3, 150, 50], [.2, 5000, 300, .5, 110, 40], [.35, 4000, 200, .7, 90, 30], [.7, 3500, 150, .8, 80, 25]];
export function sfx(i, v) {
  const s = SH[i];
  nz(s[0], s[1], s[2], s[3] * v);
  tn(s[4], s[5], s[0] * 0.8, s[3] * v * 0.9);
}
export function swoosh(v) { nz(0.16, 900, 5200, 0.22 * (v || 1), 'bandpass'); }
export function clink() { tn(3200, 2400, 0.08, 0.1, 'triangle'); tn(5100, 4200, 0.05, 0.05, 'triangle'); }
