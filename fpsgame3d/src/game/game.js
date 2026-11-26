import { T, S, R, C, $, rnd, O, OM, su, sd0, au, nz, tn, sfx, swoosh, clink } from './core.js';
import * as maps from './maps.js';
import { buildViewModel, buildBot, knifeAnimate, setSleeve, SIDES } from './models.js';

/* ===========================================================
   GENEL DURUM
   =========================================================== */
const BN = ['Kaan', 'Efe', 'Burak', 'Mert', 'Emre', 'Can', 'Arda', 'Deniz', 'Yusuf', 'Ozan', 'Kerem', 'Barış'];
const sel = { mapId: 0, target: 5, role: 0 };
let MAP = null, RD = .016, ts = 1, shake = 0, stp = 0;
const GN = [], B = [], FX = [], rc = new T.Raycaster();
const P = { team: 0, hp: 100, armor: 0, dead: false, n: 'Sen', money: 800, kills: 0, deaths: 0, fired: 0 }, pp = new T.Vector3();
const W = [
  { n: 'Tabanca', d: 22, r: .28, m: 12, rl: 1.2, sp: .01, pl: 1, cost: 0 },
  { n: 'SMG', d: 13, r: .065, m: 35, rl: 1.5, sp: .03, pl: 1, a: 1, cost: 1200 },
  { n: 'Tüfek', d: 26, r: .1, m: 30, rl: 1.8, sp: .015, pl: 1, a: 1, cost: 2900 },
  { n: 'Pompalı', d: 11, r: .9, m: 6, rl: 2.2, sp: .09, pl: 8, cost: 1700 },
  { n: 'Keskin nişancı', d: 90, r: 1.3, m: 5, rl: 2.4, sp: 0, pl: 1, z: 1, cost: 4500 },
  { n: 'Karabina', d: 19, r: .08, m: 24, rl: 1.6, sp: .022, pl: 1, a: 1, cost: 2200 },
  { n: 'Hafif Makineli', d: 16, r: .055, m: 65, rl: 2.6, sp: .045, pl: 1, a: 1, cost: 5500 },
  { n: 'Karambit', d: 45, r: .5, m: 1, rl: .1, sp: 0, pl: 1, cost: 0, knife: 1, kind: 'karambit' },
  { n: 'Kelebek Bıçak', d: 45, r: .5, m: 1, rl: .1, sp: 0, pl: 1, cost: 0, knife: 1, kind: 'butterfly' },
];
let cw = 2, am = W.map(w => w.m), rel = 0, fcd = 0, kick = 0, zoom = 0;
let owned = [true, false, true, false, false, false, false, true, true];
let inspect = 0, fTrick = 0, drawT = 0, atkT = -1, atkDur = .5, atkType = 'slash', atkHit = false, slashDir = 1;
const FTRICK = 2.7, DRAWT = .95, INSPECT = 1.9;
let run = false, over = false, paused = false, yaw = 0, pitch = 0, vy = 0, md = 0, rm = 0, noLock = false, prevE = false, streak = 0, lastShot = -10, breath = 1, swY = 0, swP = 0, buyOpen = false, specIdx = 0;
let bt = 0, swap = 0, mv = 0, gr = 2;
let DK = null, DP = null, dcT = 0, PB = null;
const keys = {};
const sm = (a, b, t) => { const x = Math.min(1, Math.max(0, (t - a) / (b - a))); return x * x * (3 - 2 * x); };

/* ===========================================================
   TUR / BOMBA DEĞİŞKENLERİ
   =========================================================== */
const PLANT_TIME = 3.5, DEFUSE_TIME = 7, FUSE_TIME = 30, LIVE_TIME = 50, PREP_TIME = 20, END_TIME = 3.2, DEFUSE_RANGE = 2.2, PICKUP_RANGE = 1.4;
let ROUND = { num: 1, atk: 0, def: 1, initAtk: 0, phase: 'menu', timer: 0, site: 'A' }, roundsWon = [0, 0], CFG = { target: 5, mapId: 0 };
let bomb = { state: 'none', carrier: null, pos: new T.Vector3(), site: null, plantProg: 0, defuseProg: 0, timer: 0, mesh: null };
const sideOf = t => (t === ROUND.atk ? 0 : 1);
const teamName = t => SIDES[sideOf(t)].n;

/* ===========================================================
   EL VE SİLAH GÖRÜNÜMÜ
   =========================================================== */
const gun = new T.Group(); gun.position.set(.22, -.2, -.45); C.add(gun);
const fl = new T.PointLight(0xffaa44, 0, 12); fl.position.set(0, .05, -.7); gun.add(fl);
const XL = new T.PointLight(0xff8a30, 0, 40); S.add(XL);
const VM = W.map((w, i) => { const g = buildViewModel(i, w.knife ? w.kind : null); gun.add(g); return g; });

function setW(i) {
  if (!owned[i]) return;
  cw = i; rel = 0; swap = 1; streak = 0; atkT = -1; fTrick = 0; inspect = 0;
  if (W[i].knife) drawT = DRAWT;
  VM.forEach((g, k) => g.visible = k == i);
  fl.position.z = VM[i].userData.mz;
  renderWL();
}
function renderWL() { $('wl').innerHTML = W.map((w, k) => '<span class="' + (k == cw ? 'a' : owned[k] ? '' : 'o') + '">' + (k + 1) + ' ' + w.n + '</span>').join(''); }

/* ===========================================================
   YARDIMCILAR
   =========================================================== */
function gh(p, r) { let g = 0; for (const o of O) if (Math.abs(p.x - o.x) < o.w / 2 + r && Math.abs(p.z - o.z) < o.d / 2 + r && o.h <= p.y + .5 && o.h > g) g = o.h; return g; }
function col(p, r) {
  for (const o of O) {
    const hx = o.w / 2 + r, hz = o.d / 2 + r, dx = p.x - o.x, dz = p.z - o.z;
    if (Math.abs(dx) < hx && Math.abs(dz) < hz && p.y < o.h - .4) {
      const px = hx - Math.abs(dx), pz = hz - Math.abs(dz);
      if (px < pz) p.x += (dx < 0 ? -1 : 1) * px; else p.z += (dz < 0 ? -1 : 1) * pz;
    }
  }
  p.x = Math.max(-MAP.MX, Math.min(MAP.MX, p.x)); p.z = Math.max(-MAP.MZ, Math.min(MAP.MZ, p.z));
}
const sp = t => { const v = new T.Vector3((rnd() - .5) * MAP.MX * 1.7, 0, t ? -MAP.SPZ : MAP.SPZ); col(v, .5); return v; };
function tracer(a, b, c) {
  const g = new T.BufferGeometry().setFromPoints([a, b]), l = new T.Line(g, new T.LineBasicMaterial({ color: c || 0xffe6a0, transparent: true }));
  S.add(l); FX.push({ o: l, t: .07, l: .07, k: 0 });
}
function spark(p, color) {
  const s = new T.Mesh(new T.SphereGeometry(.12, 6, 6), new T.MeshBasicMaterial({ color: color || 0xffb050, transparent: true }));
  s.position.copy(p); S.add(s); FX.push({ o: s, t: .15, l: .15, k: 1 });
}
function burst(pos, color, n, sz) {
  for (let i = 0; i < n; i++) {
    const s = new T.Mesh(new T.SphereGeometry(sz * (.6 + rnd() * .8), 5, 5), new T.MeshBasicMaterial({ color, transparent: true }));
    s.position.copy(pos).add(new T.Vector3((rnd() - .5) * .15, (rnd() - .5) * .15, (rnd() - .5) * .15));
    S.add(s); FX.push({ o: s, t: .18 + rnd() * .1, l: .28, k: 1 });
  }
}
function feed(t) { const s = document.createElement('span'); s.textContent = t; $('feed').appendChild(s); setTimeout(() => s.remove(), 4000); }

/* ===========================================================
   BOTLAR
   =========================================================== */
function mkBot(team, i) {
  const tp = i % 3, mdl = buildBot(tp, i + team * 3);
  const b = {
    team, mdl, g: mdl.g, hp: 100, dead: false, fallT: 0, cd: 1, st: 0, sd: 1, esc: 0, gc: 8 + rnd() * 10, ph: rnd() * 6, amt: 0, fT: 0,
    n: BN[(team * 5 + i) % BN.length], parts: mdl.parts, lg: mdl.hips, tp, dm: [7, 5, 16][tp], rt: [.55, .3, 1.4][tp], ac: [.5, .35, .85][tp], kills: 0, deaths: 0,
  };
  mdl.hb.userData = { b, h: false }; mdl.hh.userData = { b, h: true };
  b.g.position.copy(sp(team)); S.add(b.g); B.push(b);
}
function allBots() { return PB ? B.concat([PB]) : B; }
function refreshLooks() {
  for (const b of allBots()) b.mdl.applySide(sideOf(b.team), b.team == P.team);
  setSleeve(sideOf(P.team));
  drawBanners();
}
const foes = t => { const a = B.filter(b => b.team != t && !b.dead); if (P.team != t && !P.dead) a.push(P); return a; };

/* spawn bayrakları: tarafı gösterir */
const BANNERS = [];
function drawBanner(cv, side) {
  cv.width = 128; cv.height = 80; const x = cv.getContext('2d');
  const g = x.createLinearGradient(0, 0, 0, 80);
  if (side == 0) { g.addColorStop(0, '#a8451f'); g.addColorStop(1, '#5a2410'); } else { g.addColorStop(0, '#2f6ad0'); g.addColorStop(1, '#162f66'); }
  x.fillStyle = g; x.fillRect(0, 0, 128, 80);
  x.strokeStyle = 'rgba(255,255,255,.7)'; x.lineWidth = 3; x.strokeRect(5, 5, 118, 70);
  x.fillStyle = '#fff'; x.font = '900 40px Arial'; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillText(side == 0 ? 'T' : 'CT', 64, 42);
}
function addBanner(z, team) {
  const pole = new T.Mesh(new T.CylinderGeometry(.14, .14, 11, 8), new T.MeshStandardMaterial({ color: 0x777777, metalness: .7, roughness: .35 }));
  pole.position.set(0, 5.5, z); pole.castShadow = true; S.add(pole);
  const cv = document.createElement('canvas'); drawBanner(cv, 0);
  const tx = new T.CanvasTexture(cv);
  const cl = new T.Mesh(new T.PlaneGeometry(4.4, 2.9), new T.MeshBasicMaterial({ map: tx, side: T.DoubleSide }));
  cl.position.set(2.3, 9, z); S.add(cl);
  BANNERS.push({ cv, tx, cl, team });
}
function drawBanners() { for (const b of BANNERS) { drawBanner(b.cv, sideOf(b.team)); b.tx.needsUpdate = true; } }

/* ===========================================================
   TUR / BOMBA
   =========================================================== */
function makeBombMesh() {
  const g = new T.Group();
  const body = new T.Mesh(new T.BoxGeometry(.3, .14, .22), new T.MeshStandardMaterial({ color: 0x4a4f3a, metalness: .3, roughness: .6 })); g.add(body);
  const pad = new T.Mesh(new T.BoxGeometry(.2, .02, .1), new T.MeshBasicMaterial({ color: 0x103a18 })); pad.position.set(0, .08, .03); g.add(pad);
  for (const s of [-1, 1]) { const w = new T.Mesh(new T.CylinderGeometry(.012, .012, .16, 6), new T.MeshStandardMaterial({ color: s > 0 ? 0xd03020 : 0x2060d0 })); w.rotation.z = Math.PI / 2; w.position.set(0, .09, -.09 + s * .03); g.add(w); }
  const an = new T.Mesh(new T.CylinderGeometry(.006, .006, .18, 5), new T.MeshStandardMaterial({ color: 0x111111 })); an.position.set(.12, .15, -.05); g.add(an);
  const lt = new T.Mesh(new T.SphereGeometry(.03, 8, 8), new T.MeshBasicMaterial({ color: 0xff2222 })); lt.position.set(-.1, .1, .0); g.add(lt);
  g.userData.lt = lt; g.visible = false; S.add(g); return g;
}
function inSite(pos) { for (const k in MAP.sites) { const s = MAP.sites[k]; if (Math.hypot(pos.x - s.x, pos.z - s.z) <= s.r) return k; } return null; }
function aliveCount(team) { let n = (!P.dead && P.team == team) ? 1 : 0; for (const b of B) if (!b.dead && b.team == team) n++; return n; }
function doPlant(site) {
  bomb.state = 'planted'; bomb.site = site; bomb.pos = new T.Vector3(MAP.sites[site].x, .1, MAP.sites[site].z); bomb.carrier = null; bomb.plantProg = 0; bomb.defuseProg = 0; bomb.timer = FUSE_TIME; ROUND.phase = 'planted';
  feed('Bomba ' + site + ' bölgesine kuruldu!'); tn(220, 120, .5, .4, 'square');
  if (P.team == ROUND.atk) { P.money = Math.min(9000, P.money + 300); feed('+$300 (bomba kuruldu)'); }
}
function spawnWarnIcon(pos) {
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d');
  x.fillStyle = '#ffcc33'; x.font = '900 52px Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('!', 32, 36);
  const spr = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(c), fog: false, transparent: true })); spr.scale.set(1, 1, 1); spr.position.set(pos.x, 2.6, pos.z); S.add(spr); FX.push({ o: spr, t: 4, l: 4, k: 2 });
}
function dropBombAt(pos) { bomb.state = 'dropped'; bomb.pos = pos.clone(); bomb.pos.y = .12; bomb.carrier = null; spawnWarnIcon(bomb.pos); feed('⚠ Bomba yere düştü'); }
function bombBoom(p) {
  XL.position.set(p.x, p.y + 1.5, p.z); XL.intensity = 30; nz(2.2, 3000, 50, 1.4); tn(80, 18, 1.6, 1); shake = Math.max(shake, .9);
  [[2.2, 0xffb040, .7], [1.6, 0x222222, 2.8]].forEach(a => { const s = new T.Mesh(new T.SphereGeometry(a[0], 16, 12), new T.MeshBasicMaterial({ color: a[1], transparent: true })); s.position.set(p.x, p.y + 1, p.z); S.add(s); FX.push({ o: s, t: a[2], l: a[2], k: 1 }); });
  for (const e of B.concat(P.dead ? [] : [P])) {
    if (e.dead) continue; const q = e === P ? pp : e.g.position, dd = Math.hypot(q.x - p.x, q.y + 1 - p.y, q.z - p.z); if (dd > 20) continue;
    const o = new T.Vector3(p.x, p.y + .6, p.z), tg = new T.Vector3(q.x, q.y + 1.1, q.z); rc.set(o, tg.clone().sub(o).normalize()); rc.far = dd; if (rc.intersectObjects(OM).length) continue;
    const dmg = dd < 6 ? 999 : Math.round(90 * (1 - (dd - 6) / 14)); if (dmg > 0) hurt(e, dmg, ROUND.atk, 'Bomba', null);
  }
}
function explodeBomb() { bombBoom(bomb.pos); bomb.state = 'none'; }
function endRound(winner, reason) {
  if (ROUND.phase == 'end') return; ROUND.phase = 'end'; ROUND.timer = END_TIME; roundsWon[winner]++;
  if (reason == 'defuse') { feed('💚 Bomba çözüldü'); if (P.team == ROUND.def) { P.money = Math.min(9000, P.money + 300); feed('+$300 (bomba çözüldü)'); } }
  if (reason == 'explode') feed('💥 Bomba patladı');
  if (winner == P.team) P.money = Math.min(9000, P.money + 2700); else P.money = Math.min(9000, P.money + 1900);
  const RN = { time: 'Süre doldu', elim: 'Rakip takım elendi', defuse: 'Bomba çözüldü', explode: 'Bomba patladı' }[reason] || '';
  $('rbnr').style.display = 'block';
  $('rbnr').innerHTML = (winner == P.team ? 'Takımın' : 'Rakip takım') + ' (' + teamName(winner) + ') turu kazandı<small>' + RN + ' · ' + roundsWon[0] + ' - ' + roundsWon[1] + '</small>';
}
function matchEnd() {
  over = true; document.exitPointerLock && document.exitPointerLock(); $('rbnr').style.display = 'none';
  const w = roundsWon[0] > roundsWon[1] ? 0 : 1, m = $('menu'); m.style.display = 'flex';
  m.innerHTML = '<h1>' + (w == 0 ? 'ZAFER!' : 'YENİLGİ') + '</h1><h2>' + (w == 0 ? 'Takımın maçı kazandı' : 'Rakip takım maçı kazandı') + ' · ' + roundsWon[0] + ' - ' + roundsWon[1] + '</h2><div class="row"><button class="ob" onclick="location.reload()">Tekrar oyna</button></div>';
}
function resetRound() {
  streak = 0; buyOpen = false; $('buy').style.display = 'none'; specIdx = 0;
  P.dead = false; P.hp = 100; P.armor = 0; am = W.map(w => w.m); rel = 0; gr = 2; pp.copy(sp(P.team)); yaw = P.team ? Math.PI : 0; pitch = 0; vy = 0; zoom = 0; md = 0; rm = 0;
  PB.g.visible = false; $('dead').style.display = 'none'; $('spechint').style.display = 'none'; ts = 1;
  for (const b of B) {
    b.dead = false; b.fallT = 0; b.hp = 100; b.g.rotation.x = 0; b.g.position.copy(sp(b.team)); b.cd = 1 + rnd(); b.gc = 10 + rnd() * 10; b.fT = 0; b.amt = 0;
    b.mdl.anim(0, 0, 0); b.mdl.flash(false);
  }
  for (const f of FX) S.remove(f.o); FX.length = 0; for (const g of GN) S.remove(g.m); GN.length = 0;
  bomb.state = 'none'; bomb.plantProg = 0; bomb.defuseProg = 0; bomb.carrier = null;
  ROUND.site = rnd() < .5 ? 'A' : 'B';
  refreshLooks();
  const atkMembers = B.filter(b => b.team == ROUND.atk).concat(P.team == ROUND.atk ? [P] : []);
  bomb.carrier = atkMembers[Math.floor(rnd() * atkMembers.length)] || null; bomb.state = bomb.carrier ? 'carried' : 'none';
  ROUND.phase = 'prep'; ROUND.timer = PREP_TIME;
  VM.forEach((g, k) => g.visible = k == cw);
}
function nextRound() {
  $('rbnr').style.display = 'none';
  if (roundsWon[0] >= CFG.target || roundsWon[1] >= CFG.target) { matchEnd(); return; }
  ROUND.num++; const half = Math.floor(CFG.target / 2), prev = ROUND.atk;
  ROUND.atk = (ROUND.num <= half) ? ROUND.initAtk : 1 - ROUND.initAtk; ROUND.def = 1 - ROUND.atk;
  resetRound();
  if (prev != ROUND.atk) feed('🔄 Taraflar değişti: şimdi ' + teamName(P.team) + 'sın');
}
function updateBombMesh() {
  if (bomb.state == 'carried' && bomb.carrier) { const pos = bomb.carrier === P ? pp : bomb.carrier.g.position; bomb.mesh.position.set(pos.x, 1.0, pos.z - (bomb.carrier === P ? 0 : 0)); bomb.mesh.visible = bomb.carrier !== P || P.dead; if (bomb.carrier !== P) bomb.mesh.position.set(pos.x - Math.sin(bomb.carrier.g.rotation.y) * .27, 1.25, pos.z - Math.cos(bomb.carrier.g.rotation.y) * .27); }
  else if (bomb.state == 'dropped' || bomb.state == 'planted') { bomb.mesh.position.copy(bomb.pos); bomb.mesh.visible = true; }
  else bomb.mesh.visible = false;
  if (bomb.mesh.visible) { if (bomb.state != 'carried') bomb.mesh.rotation.y += .02; const blink = ROUND.phase == 'planted' ? (1 - bomb.timer / FUSE_TIME) * 8 + 2 : 1; bomb.mesh.userData.lt.material.color.setHex(Math.sin(performance.now() * .006 * blink) > 0 ? 0xff2222 : 0x400000); }
}
function updateBombLogic(dt) {
  if (ROUND.phase == 'prep') { ROUND.timer -= dt; if (ROUND.timer <= 0) { ROUND.phase = 'live'; ROUND.timer = LIVE_TIME; buyOpen = false; $('buy').style.display = 'none'; } return; }
  if (ROUND.phase == 'live') {
    ROUND.timer -= dt;
    if (bomb.carrier === P && !P.dead) { const site = inSite(pp); if (site && keys.KeyE) { bomb.plantProg += dt / PLANT_TIME; if (bomb.plantProg >= 1) doPlant(site); } else bomb.plantProg = Math.max(0, bomb.plantProg - dt * 1.5); }
    else if (!bomb.carrier && bomb.state == 'dropped' && P.team == ROUND.atk && !P.dead) { if (pp.distanceTo(bomb.pos) < PICKUP_RANGE && keys.KeyE && !prevE) { bomb.carrier = P; bomb.state = 'carried'; feed('🔫 Sen bombayı aldın'); } }
    if (ROUND.timer <= 0) endRound(ROUND.def, 'time'); else if (aliveCount(ROUND.atk) === 0) endRound(ROUND.def, 'elim'); else if (aliveCount(ROUND.def) === 0) endRound(ROUND.atk, 'elim');
  } else if (ROUND.phase == 'planted') {
    bomb.timer -= dt; let contrib = false;
    if (!P.dead && P.team == ROUND.def && pp.distanceTo(bomb.pos) < DEFUSE_RANGE && keys.KeyE) contrib = true;
    if (!contrib) for (const b of B) { if (!b.dead && b.team == ROUND.def && b.g.position.distanceTo(bomb.pos) < DEFUSE_RANGE) { contrib = true; break; } }
    bomb.defuseProg = Math.max(0, Math.min(1, bomb.defuseProg + (contrib ? dt / DEFUSE_TIME : -dt * .4)));
    if (bomb.defuseProg >= 1) endRound(ROUND.def, 'defuse'); else if (bomb.timer <= 0) { explodeBomb(); endRound(ROUND.atk, 'explode'); }
    if (ROUND.phase == 'planted' && aliveCount(ROUND.atk) === 0 && aliveCount(ROUND.def) === 0) endRound(ROUND.atk, 'explode');
  } else if (ROUND.phase == 'end') { ROUND.timer -= dt; if (ROUND.timer <= 0) nextRound(); }
  prevE = !!keys.KeyE;
}
function hurt(e, a, kt, kn, kb) {
  if (e.dead || over || ROUND.phase == 'end') return;
  if (e === P && P.armor > 0) a *= P.armor >= 100 ? .667 : .8;
  e.hp -= a;
  if (e === P) { tn(150, 60, .2, .35); $('dm').style.opacity = .7; setTimeout(() => $('dm').style.opacity = 0, 120); }
  if (e.hp <= 0 && !e.dead) {
    e.dead = true; e.deaths = (e.deaths || 0) + 1;
    if (kb) { kb.kills = (kb.kills || 0) + 1; if (kb === P) { P.money = Math.min(9000, P.money + 300); feed('+$300 (eleme)'); } }
    if (e === P) {
      DK = kb && kb.g ? kb : null; DP = (kb && kb.g ? kb.g.position : pp).clone(); dcT = 0; md = 0; rm = 0; zoom = 0; specIdx = 0;
      PB.g.visible = true; PB.g.position.copy(pp); PB.g.rotation.set(0, yaw + Math.PI, 0); PB.mdl.anim(0, 0, 0);
      $('dead').style.display = 'block'; $('dead').innerHTML = 'Seni <b>' + kn + '</b> vurdu';
    } else { e.fallT = 0; e.mdl.marker.visible = false; e.mdl.flash(false); spark(e.g.position.clone().setY(1.2), 0xc02020); }
    feed(kn + ' ▸ ' + e.n);
    if (e === bomb.carrier) dropBombAt(e === P ? pp : e.g.position);
  }
}

/* ===========================================================
   BOT YAPAY ZEKASI
   =========================================================== */
function upd(b, dt, now) {
  if (b.dead) { b.fallT += dt; b.g.rotation.x = Math.max(-1.5, -6 * b.fallT); b.mdl.anim(0, 0, 0); return; }
  let best = null, bd = 1e9;
  for (const f of foes(b.team)) { const q = f === P ? pp : f.g.position, dsq = q.distanceToSquared(b.g.position); if (dsq < bd) { bd = dsq; best = f; } }
  const q = best ? (best === P ? pp : best.g.position) : null, ed = best ? Math.sqrt(bd) : 1e9;
  let mvT = null;
  if (b === bomb.carrier && ROUND.phase == 'live') mvT = MAP.sites[ROUND.site];
  else if (b.team == ROUND.atk && bomb.state == 'dropped' && ROUND.phase == 'live' && !bomb.carrier) mvT = bomb.pos;
  else if (b.team == ROUND.def && ROUND.phase == 'planted') mvT = bomb.pos;
  let moved = false;
  if (mvT) {
    const dx = mvT.x - b.g.position.x, dz = mvT.z - b.g.position.z, dd = Math.max(.1, Math.hypot(dx, dz));
    b.g.rotation.y = best && ed < 30 ? Math.atan2(q.x - b.g.position.x, q.z - b.g.position.z) : Math.atan2(dx, dz);
    if (dd > 1.3) {
      const ox = b.g.position.x, oz = b.g.position.z, es = b.esc > 0, v = 4.6 * dt * (es ? 1.25 : 1); let mx = dx / dd, mz = dz / dd;
      if (es) { const px = -dz / dd, pz = dx / dd; mx = mx * .25 + px * b.sd * .85; mz = mz * .25 + pz * b.sd * .85; }
      b.esc -= dt; b.g.position.x += mx * v; b.g.position.z += mz * v; col(b.g.position, .4); moved = true;
      if (!es && Math.hypot(b.g.position.x - ox, b.g.position.z - oz) < v * .3) { b.esc = 1.1; b.sd = rnd() < .5 ? -1 : 1; }
    }
    if (b.team == ROUND.atk && bomb.state == 'dropped' && !bomb.carrier && b.g.position.distanceTo(bomb.pos) < 1.3) { bomb.carrier = b; bomb.state = 'carried'; feed('🔫 ' + b.n + ' bombayı aldı'); }
    if (b === bomb.carrier && ROUND.phase == 'live') { const site = inSite(b.g.position); if (site) { bomb.plantProg += dt / PLANT_TIME; if (bomb.plantProg >= 1) doPlant(site); } else bomb.plantProg = Math.max(0, bomb.plantProg - dt * 1.5); }
  } else if (best) {
    const fx = (q.x - b.g.position.x) / ed, fz = (q.z - b.g.position.z) / ed;
    b.g.rotation.y = Math.atan2(q.x - b.g.position.x, q.z - b.g.position.z);
    b.st -= dt; if (b.st < 0) { b.st = 1 + rnd() * 2; b.sd = rnd() < .5 ? -1 : 1; }
    const f = ed > (b.tp == 2 ? 26 : 16) ? 1 : ed < 8 ? -.6 : 0, v = 5 * dt, ox = b.g.position.x, oz = b.g.position.z, es = b.esc > 0, m = es ? 1.4 : .6, ff = es ? .15 : f;
    b.esc -= dt; b.g.position.x += (fx * ff - fz * b.sd * m) * v; b.g.position.z += (fz * ff + fx * b.sd * m) * v; col(b.g.position, .4);
    if (!es && Math.hypot(b.g.position.x - ox, b.g.position.z - oz) < v * .35) { b.esc = .9; b.sd = -b.sd; }
    moved = true;
    if (ROUND.phase == 'live' && b !== bomb.carrier) { b.gc -= dt; if (b.gc <= 0 && ed > 12 && ed < 40) { b.gc = 14 + rnd() * 16; nade(new T.Vector3(b.g.position.x, 1.6, b.g.position.z), new T.Vector3((q.x - b.g.position.x) / 1.2 + (rnd() - .5) * 3, 9.5, (q.z - b.g.position.z) / 1.2 + (rnd() - .5) * 3), b.team, b.n, b); } }
  }
  b.amt += ((moved ? 1 : 0) - b.amt) * Math.min(1, dt * 10); if (moved) b.ph += dt * 9;
  b.mdl.anim(b.ph, b.amt, now);
  if (b.fT > 0) { b.fT -= dt; if (b.fT <= 0) b.mdl.flash(false); }
  if (best && ed < 80) {
    b.cd -= dt;
    if (b.cd <= 0) {
      b.cd = b.rt * (.7 + rnd() * .6);
      const o = new T.Vector3(b.g.position.x, 1.5, b.g.position.z), tg = new T.Vector3(q.x, q.y + 1.3, q.z); rc.set(o, tg.clone().sub(o).normalize()); rc.far = ed;
      if (!rc.intersectObjects(OM).length) {
        const hit = rnd() < Math.max(.12, b.ac - ed / 100); if (!hit) tg.add(new T.Vector3((rnd() - .5) * 2.5, (rnd() - .5) * 1.5, (rnd() - .5) * 2.5));
        const mp = b.mdl.muzzleWorld(new T.Vector3()); b.mdl.flash(true); b.fT = .06;
        tracer(mp, tg, 0xffd080); sfx(b.tp == 2 ? 2 : 1, Math.min(.8, 16 / (ed + 6)));
        if (hit) hurt(best, best === P ? b.dm : b.dm * 3, b.team, b.n, b);
      }
    }
  }
}
function prepWander(dt, now) {
  for (const b of B) {
    if (b.dead) continue; b.ph += dt * 4; b.wT = (b.wT || 0) - dt; if (b.wT <= 0) { b.wT = 1 + rnd() * 2; b.wa = rnd() * 6.283; }
    b.g.position.x += Math.cos(b.wa) * 1.1 * dt; b.g.position.z += Math.sin(b.wa) * 1.1 * dt; col(b.g.position, .4);
    if (b.team == 0) b.g.position.z = Math.max(MAP.BARZ + 1, b.g.position.z); else b.g.position.z = Math.min(-(MAP.BARZ + 1), b.g.position.z);
    b.g.rotation.y = Math.atan2(Math.sin(b.wa), Math.cos(b.wa)) * -1 + Math.PI / 2; b.amt += (.7 - b.amt) * Math.min(1, dt * 6); b.mdl.anim(b.ph, b.amt, now);
  }
}

/* ===========================================================
   EL BOMBASI
   =========================================================== */
function nade(p, v, team, who, kb) {
  const m = new T.Mesh(new T.SphereGeometry(.09, 10, 8), new T.MeshStandardMaterial({ color: 0x3b4a2c, roughness: .5, metalness: .6 })); m.castShadow = true; S.add(m);
  GN.push({ m, p: p.clone(), v, t: 2.6, team, who, kb });
}
function throwN() {
  if (gr <= 0 || P.dead || !run || over || (ROUND.phase != 'live' && ROUND.phase != 'planted')) return; gr--;
  const d = new T.Vector3(0, 0, -1).applyEuler(C.rotation), p = C.position.clone().addScaledVector(d, .5);
  nade(p, d.multiplyScalar(17).add(new T.Vector3(0, 4.5, 0)), P.team, 'Sen', P); tn(600, 300, .08, .2, 'square');
}
function boom(p, g) {
  const dp = pp.distanceTo(p); nz(1.6, 2600, 60, Math.min(1, 30 / (dp + 8)) * 1.2); tn(90, 22, 1.3, .9); XL.position.set(p.x, p.y + 1.5, p.z); XL.intensity = 14; shake = Math.max(shake, Math.min(.5, 12 / (dp + 4)));
  [[1.4, 0xff8c2a, .55], [1, 0x333333, 2.2]].forEach(a => { const s = new T.Mesh(new T.SphereGeometry(a[0], 14, 10), new T.MeshBasicMaterial({ color: a[1], transparent: true })); s.position.set(p.x, p.y + 1, p.z); S.add(s); FX.push({ o: s, t: a[2], l: a[2], k: 1 }); });
  for (const e of B.filter(b => !b.dead).concat(P.dead ? [] : [P])) {
    if (e.team == g.team) continue; const q = e === P ? pp : e.g.position, dd = Math.hypot(q.x - p.x, q.y + 1 - p.y, q.z - p.z);
    if (dd < 9) { const o = new T.Vector3(p.x, p.y + .5, p.z), tg = new T.Vector3(q.x, q.y + 1.2, q.z); rc.set(o, tg.clone().sub(o).normalize()); rc.far = dd; if (!rc.intersectObjects(OM).length) hurt(e, Math.round(220 * (1 - dd / 9)), g.team, g.who, g.kb); }
  }
}
function nadeUpd(dt) {
  for (let i = GN.length - 1; i >= 0; i--) {
    const g = GN[i]; g.t -= dt; g.v.y -= 18 * dt; g.p.addScaledVector(g.v, dt);
    const q = g.p.clone(); col(q, .12); if (q.x != g.p.x) { g.v.x *= -.45; g.p.x = q.x; } if (q.z != g.p.z) { g.v.z *= -.45; g.p.z = q.z; }
    const h = gh(g.p, .12) + .09; if (g.p.y < h) { g.p.y = h; if (g.v.y < -2) tn(1200, 700, .05, .12); g.v.y *= -.35; g.v.x *= .75; g.v.z *= .75; }
    g.m.position.copy(g.p); g.m.rotation.x += dt * 8;
    if (g.t <= 0) { boom(g.p, g); S.remove(g.m); GN.splice(i, 1); }
  }
}

/* ===========================================================
   ÖLÜM KAMERASI / İZLEME
   =========================================================== */
const V = [0, 0, 0, 0, 0, 0].map(() => new T.Vector3());
const specTargets = () => B.filter(b => !b.dead);
function deathCam() {
  if (dcT > 3.4) {
    $('spechint').style.display = 'block'; const arr = specTargets();
    if (arr.length) {
      specIdx = ((specIdx % arr.length) + arr.length) % arr.length; const t = arr[specIdx], tp = t.g.position, a2 = yaw + (dcT - 3.4) * .12;
      if (C.fov != 75) { C.fov = 75; C.updateProjectionMatrix(); }
      C.position.set(tp.x + Math.sin(a2) * 4, tp.y + 2.2, tp.z + Math.cos(a2) * 4); C.lookAt(tp.x, tp.y + 1.3, tp.z); return;
    }
  }
  if (C.fov != 75) { C.fov = 75; C.updateProjectionMatrix(); }
  const [hd, fw, orb, lie, tg, kl] = V, e1 = Math.min(1, dcT / .9), e = e1 * e1 * (3 - 2 * e1), f2a = Math.min(1, Math.max(0, dcT - 2.2)), f2 = f2a * f2a * (3 - 2 * f2a), a = yaw + Math.PI + .6 + dcT * .08, kp = DK && DK.g ? DK.g.position : DP;
  hd.set(pp.x, pp.y + 1.7, pp.z); fw.set(-Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch)).multiplyScalar(5).add(hd);
  orb.set(pp.x + Math.sin(a) * 3.2, pp.y + 1.9, pp.z + Math.cos(a) * 3.2); lie.set(pp.x - Math.sin(yaw) * .6, pp.y + .5, pp.z - Math.cos(yaw) * .6); kl.set(kp.x, kp.y + 1.4, kp.z); tg.set(pp.x, pp.y + 1, pp.z);
  C.position.copy(hd).lerp(orb, e).lerp(lie, f2); C.lookAt(fw.lerp(tg, e).lerp(kl, f2));
}

/* ===========================================================
   MARKET / SKOR / MİNİ HARİTA
   =========================================================== */
function buildBoard() {
  let rows = '<tr><th>Oyuncu</th><th>Takım</th><th>K</th><th>Ö</th></tr>';
  const all = [{ n: P.n, team: P.team, kills: P.kills, deaths: P.deaths, me: 1 }].concat(B.map(b => ({ n: b.n, team: b.team, kills: b.kills || 0, deaths: b.deaths || 0 })));
  all.sort((a, b) => b.kills - a.kills);
  for (const p of all) rows += '<tr class="' + (p.me ? 'me' : '') + '"><td>' + p.n + '</td><td>' + teamName(p.team) + '</td><td>' + p.kills + '</td><td>' + p.deaths + '</td></tr>';
  $('board').innerHTML = '<table>' + rows + '</table>';
}
function buildBuy() {
  let h = '<h3>Market (Hazırlık aşamasında)</h3>';
  W.forEach((w, i) => { if (w.knife) return; h += '<div class="bi' + (owned[i] ? ' own' : '') + '">' + (i + 1) + '. ' + w.n + '<b>' + (owned[i] ? '✔ Alındı' : '$' + w.cost) + '</b></div>'; });
  h += '<div class="bi">Z. Zırh 50<b>' + (P.armor >= 50 ? '✔' : '$400') + '</b></div><div class="bi">X. Zırh 100<b>' + (P.armor >= 100 ? '✔' : '$650') + '</b></div>';
  h += '<div style="margin-top:10px;font-size:12px;opacity:.7">1-7 silah · Z/X zırh · B ile kapat · Paran: $' + P.money + '</div>'; $('buy').innerHTML = h;
}
function tryBuy(i) { if (owned[i]) return; if (P.money < W[i].cost) return; P.money -= W[i].cost; owned[i] = true; setW(i); buildBuy(); }
function tryBuyArmor(v, cost) { if (P.armor >= v) return; if (P.money < cost) return; P.money -= cost; P.armor = v; buildBuy(); }
let mmCtx = null;
function drawMinimap() {
  if (!MAP) return; const cvs = $('mm'), cx = cvs.width / 2, cy = cvs.height / 2, sc = (cvs.width * .42) / MAP.MX;
  mmCtx.clearRect(0, 0, cvs.width, cvs.height); mmCtx.fillStyle = 'rgba(20,24,28,.9)'; mmCtx.fillRect(0, 0, cvs.width, cvs.height); mmCtx.strokeStyle = '#444'; mmCtx.strokeRect(1, 1, cvs.width - 2, cvs.height - 2);
  mmCtx.fillStyle = 'rgba(130,140,150,.35)';
  for (const o of O) mmCtx.fillRect(cx + (o.x - o.w / 2) * sc, cy + (o.z - o.d / 2) * sc, Math.max(1, o.w * sc), Math.max(1, o.d * sc));
  for (const k in MAP.sites) { const s = MAP.sites[k]; mmCtx.fillStyle = 'rgba(224,180,0,.45)'; mmCtx.beginPath(); mmCtx.arc(cx + s.x * sc, cy + s.z * sc, s.r * sc, 0, 7); mmCtx.fill(); mmCtx.fillStyle = '#ffe27a'; mmCtx.font = '9px sans-serif'; mmCtx.fillText(k, cx + s.x * sc - 3, cy + s.z * sc + 3); }
  if (bomb.state == 'planted') { mmCtx.fillStyle = '#ff3030'; mmCtx.beginPath(); mmCtx.arc(cx + bomb.pos.x * sc, cy + bomb.pos.z * sc, 3, 0, 7); mmCtx.fill(); }
  mmCtx.fillStyle = '#4ad46a'; for (const b of B) { if (b.dead || b.team != P.team) continue; mmCtx.beginPath(); mmCtx.arc(cx + b.g.position.x * sc, cy + b.g.position.z * sc, 2.5, 0, 7); mmCtx.fill(); }
  if (!P.dead) { mmCtx.save(); mmCtx.translate(cx + pp.x * sc, cy + pp.z * sc); mmCtx.rotate(-yaw); mmCtx.fillStyle = '#fff'; mmCtx.beginPath(); mmCtx.moveTo(0, -5); mmCtx.lineTo(3, 4); mmCtx.lineTo(-3, 4); mmCtx.closePath(); mmCtx.fill(); mmCtx.restore(); }
}

/* ===========================================================
   OYUNCU: ateş / bıçak / hareket
   =========================================================== */
function reload() { if (rel <= 0 && am[cw] < W[cw].m && !W[cw].knife) { rel = W[cw].rl; tn(900, 500, .05, .15, 'square'); setTimeout(() => tn(1400, 800, .06, .18, 'square'), W[cw].rl * 500); } }
const tv = new T.Vector3();
const FXMAP = [[0xffcf6b, 2, .05], [0xbfc4c8, 3, .04], [0xff8a2a, 6, .07], [0xffcf6b, 2, .05], [0x7ec8ff, 5, .06], [0x9bdc6a, 3, .05], [0xffa54a, 7, .08]];

function meleeAttack(type) {
  if (ROUND.phase != 'live' && ROUND.phase != 'planted') return;
  if (fcd > 0 || P.dead || !run || over || atkT >= 0 || drawT > .45) return;
  atkType = type; atkT = 0; atkHit = false;
  if (type == 'stab') { atkDur = .72; fcd = .8; swoosh(.7); }
  else { atkDur = .5; fcd = .46; slashDir = -slashDir; swoosh(1); }
  kick = .4;
}
function knifeHit() {
  const reach = atkType == 'stab' ? 2.9 : 2.5, tg = B.filter(b => b.team != P.team && !b.dead).flatMap(b => b.parts);
  let best = null;
  for (const off of [[0, 0], [-.1, 0], [.1, 0], [0, -.12]]) {
    rc.far = reach; rc.setFromCamera({ x: off[0], y: off[1] }, C);
    const walls = rc.intersectObjects(OM)[0], h = rc.intersectObjects(tg)[0];
    if (h && (!walls || walls.distance > h.distance) && (!best || h.distance < best.distance)) best = h;
  }
  if (best && best.object.userData.b) {
    const u = best.object.userData, e = u.b;
    const fx = Math.sin(e.g.rotation.y), fz = Math.cos(e.g.rotation.y), tx = pp.x - e.g.position.x, tz = pp.z - e.g.position.z, back = (fx * tx + fz * tz) / Math.max(.01, Math.hypot(tx, tz)) < -.2;
    const dmg = back ? 220 : atkType == 'stab' ? 90 : (u.h ? 110 : W[cw].d);
    hurt(e, dmg, P.team, back ? 'Sen (sırttan bıçak)' : 'Sen (bıçak)', P);
    clink(); tn(300, 120, .12, .25, 'sawtooth'); burst(best.point, 0xb02020, 6, .05);
    $('x').className = 'h'; setTimeout(() => $('x').className = '', 100);
  } else {
    const h = rc.intersectObjects(OM)[0]; if (h && h.distance < reach) { clink(); spark(h.point, 0xffffff); }
  }
}
function shoot() {
  if (ROUND.phase != 'live' && ROUND.phase != 'planted') return; const w = W[cw];
  if (!owned[cw] || rel > 0 || fcd > 0 || P.dead || !run || over) return;
  if (w.knife) { meleeAttack('slash'); return; }
  if (am[cw] <= 0) { reload(); return; }
  const tnow = performance.now() / 1000; if (tnow - lastShot > .35) streak = 0; lastShot = tnow; streak++;
  am[cw]--; sfx(Math.min(cw, 4), 1); fcd = w.r; kick = 1; fl.intensity = 4; pitch += w.d > 50 ? .03 : .006;
  const tg = B.filter(b => b.team != P.team && !b.dead).flatMap(b => b.parts), base = w.sp * (zoom ? .3 : 1), mult = streak <= 4 ? .18 : Math.min(2.1, .18 + (streak - 4) * .32), sq = base * mult;
  VM[cw].userData.muzzle.getWorldPosition(tv);
  const fxp = FXMAP[cw] || FXMAP[2]; burst(tv, fxp[0], fxp[1], fxp[2]);
  for (let i = 0; i < w.pl; i++) {
    rc.far = 300; rc.setFromCamera({ x: (rnd() - .5) * sq * 6, y: (rnd() - .5) * sq * 6 }, C);
    const h = rc.intersectObjects(OM.concat(tg))[0], e = h ? h.point : rc.ray.at(150, new T.Vector3()); tracer(tv.clone(), e);
    if (h) { spark(h.point); if (h.object.userData.b) { const u = h.object.userData; hurt(u.b, u.h ? w.d * 2.5 : w.d, P.team, 'Sen' + (u.h ? ' (kafa)' : ''), P); tn(1900, 1300, .06, .2); $('x').className = 'h'; setTimeout(() => $('x').className = '', 100); } }
  }
  if (am[cw] == 0) reload();
}
function playerUpdate(dt) {
  if (P.dead) {
    dcT += RD; const k = Math.min(1, dcT / 2.6), e = k * k * (3 - 2 * k);
    PB.g.rotation.x = -1.5 * e; PB.lg[0].rotation.x = .6 * e; PB.lg[1].rotation.x = -.15 * e;
    ts = dcT < 2.4 ? .22 : dcT < 3.4 ? .22 + (dcT - 2.4) * .78 : 1; return;
  }
  yaw += ((keys.ArrowLeft ? 1 : 0) - (keys.ArrowRight ? 1 : 0)) * 2 * dt; pitch = Math.max(-1.4, Math.min(1.4, pitch + ((keys.ArrowUp ? 1 : 0) - (keys.ArrowDown ? 1 : 0)) * 1.5 * dt));
  const f = (keys.KeyW ? 1 : 0) - (keys.KeyS ? 1 : 0), s = (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0), l = Math.hypot(f, s) || 1, v = (keys.ShiftLeft ? 9 : 5.5) * dt * (zoom ? .6 : 1) * (W[cw].knife ? 1.12 : 1);
  pp.x += (-Math.sin(yaw) * f + Math.cos(yaw) * s) / l * v; pp.z += (-Math.cos(yaw) * f - Math.sin(yaw) * s) / l * v; col(pp, .4);
  if (ROUND.phase == 'prep') { if (P.team == 0) pp.z = Math.max(MAP.BARZ, pp.z); else pp.z = Math.min(-MAP.BARZ, pp.z); }
  mv = (keys.KeyW || keys.KeyS || keys.KeyA || keys.KeyD) && pp.y <= gh(pp, .4) ? 1 : 0; vy -= 22 * dt; pp.y += vy * dt; const g = gh(pp, .4); if (pp.y <= g) { pp.y = g; vy = keys.Space ? 8 : 0; }
  fcd -= dt; fl.intensity *= .6; if (rel > 0) { rel -= dt; if (rel <= 0) am[cw] = W[cw].m; }
  zoom = (rm && !W[cw].knife) ? 1 : 0;
  if (zoom && W[cw].z) { breath += ((keys.ShiftLeft ? 0 : 1) - breath) * Math.min(1, dt * 2.2); const n = performance.now() * .0014; swY = Math.sin(n) * .0016 * breath + Math.sin(n * 2.3) * .0006 * breath; swP = Math.cos(n * .8) * .0013 * breath + Math.cos(n * 3.1) * .0005 * breath; } else { swY = 0; swP = 0; breath = 1; }
  const tf = zoom ? (W[cw].z ? 14 : 52) : 75; C.fov += (tf - C.fov) * .25; C.updateProjectionMatrix();
  if (ROUND.phase == 'live' || ROUND.phase == 'planted') { if (md && (W[cw].a || W[cw].knife || !P.fired)) shoot(); if (!md) P.fired = 0; else if (!W[cw].a && !W[cw].knife) P.fired = 1; }
  if (inspect > 0) inspect = Math.max(0, inspect - dt); if (fTrick > 0) fTrick = Math.max(0, fTrick - dt); if (drawT > 0) drawT = Math.max(0, drawT - dt);
  if (atkT >= 0) { atkT += dt; if (!atkHit && atkT / atkDur >= .42) { atkHit = true; knifeHit(); } if (atkT >= atkDur) atkT = -1; }
}

/* ===========================================================
   MENÜ / BAŞLATMA
   =========================================================== */
function start() {
  au();
  P.team = 0; CFG.target = sel.target; CFG.mapId = sel.mapId;
  MAP = maps.MAP_LIST[sel.mapId].b();
  maps.addBarrier(MAP.BARZ, MAP.MX);
  maps.addSite('A', MAP.sites.A.x, MAP.sites.A.z, MAP.sites.A.r); maps.addSite('B', MAP.sites.B.x, MAP.sites.B.z, MAP.sites.B.r);
  addBanner(MAP.SPZ - 4, 0); addBanner(-(MAP.SPZ - 4), 1);
  $('mapname').textContent = '🗺 ' + MAP.name;
  bomb.mesh = makeBombMesh();
  ROUND.initAtk = sel.role == 0 ? P.team : 1 - P.team; ROUND.atk = ROUND.initAtk; ROUND.def = 1 - ROUND.atk; ROUND.num = 1; roundsWon = [0, 0];
  [4, 5].forEach((n, k) => { for (let i = 1; i <= n; i++) mkBot(k, i); });
  mkBot(0, 0); PB = B.pop(); PB.g.visible = false;
  resetRound(); setW(2); renderWL();
  $('menu').style.display = 'none'; $('hud').style.display = 'block'; run = true; over = false; paused = false;
  try { R.domElement.requestPointerLock(); } catch (e) { }
}
function togglePause() {
  if (!run || over) return; paused = !paused; $('pause').style.display = paused ? 'flex' : 'none';
  if (paused) { document.exitPointerLock && document.exitPointerLock(); } else { try { R.domElement.requestPointerLock(); } catch (e) { } }
}

function emblem(side) {
  const c = document.createElement('canvas'); c.width = 120; c.height = 80; const x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, 0, 80);
  if (side == 0) { g.addColorStop(0, '#6a4528'); g.addColorStop(1, '#2a1a10'); } else { g.addColorStop(0, '#2c4f82'); g.addColorStop(1, '#0e1a2e'); }
  x.fillStyle = g; x.fillRect(0, 0, 120, 80);
  x.fillStyle = 'rgba(0,0,0,.35)'; x.beginPath(); x.ellipse(60, 90, 46, 34, 0, 0, 7); x.fill();
  if (side == 0) {
    x.fillStyle = '#6a5a3c'; x.beginPath(); x.ellipse(60, 84, 36, 26, 0, Math.PI, 0); x.fill();
    x.fillStyle = '#0c0c0c'; x.beginPath(); x.ellipse(60, 40, 21, 26, 0, 0, 7); x.fill();
    x.fillStyle = '#cf9b71'; x.fillRect(44, 34, 32, 8); x.fillStyle = '#0c0c0c'; x.fillRect(48, 36, 7, 3); x.fillRect(65, 36, 7, 3);
    x.fillStyle = '#9a1c14'; x.fillRect(38, 22, 44, 7);
  } else {
    x.fillStyle = '#2a3f66'; x.beginPath(); x.ellipse(60, 84, 36, 26, 0, Math.PI, 0); x.fill();
    x.fillStyle = '#d8a67c'; x.beginPath(); x.ellipse(60, 46, 18, 23, 0, 0, 7); x.fill();
    x.fillStyle = '#1c2229'; x.beginPath(); x.ellipse(60, 36, 26, 26, 0, Math.PI, 0); x.fill(); x.fillRect(34, 35, 52, 4);
    x.fillStyle = '#0a0f14'; x.fillRect(42, 40, 36, 9); x.fillStyle = '#3a6aa0'; x.fillRect(44, 42, 32, 4);
    x.fillStyle = '#2c3238'; x.fillRect(32, 40, 6, 12); x.fillRect(82, 40, 6, 12);
  }
  x.fillStyle = '#fff'; x.font = '900 16px Arial'; x.textAlign = 'left'; x.fillText(side == 0 ? 'T' : 'CT', 6, 18);
  return c;
}
function mapThumb(i) {
  const c = document.createElement('canvas'); c.width = 120; c.height = 80; const x = c.getContext('2d');
  const sk = [['#5f8cc8', '#f0c58e', '#b89a78'], ['#4a3f74', '#c9713f', '#7c8087'], ['#10151f', '#3a3a46', '#3a3d42'], ['#9db4cc', '#e9eef2', '#dfe6ec'], ['#7b5a8a', '#f6b46e', '#3a3c40']][i];
  const g = x.createLinearGradient(0, 0, 0, 44); g.addColorStop(0, sk[0]); g.addColorStop(1, sk[1]); x.fillStyle = g; x.fillRect(0, 0, 120, 44);
  x.fillStyle = sk[2]; x.fillRect(0, 44, 120, 36);
  x.fillStyle = 'rgba(0,0,0,.4)';
  if (i == 0) { x.beginPath(); x.moveTo(0, 44); x.lineTo(30, 20); x.lineTo(70, 44); x.fill(); x.fillStyle = '#b03a2e'; x.fillRect(20, 52, 26, 10); x.fillStyle = '#2e5fa8'; x.fillRect(70, 58, 26, 10); }
  if (i == 1) { x.fillStyle = 'rgba(28,58,82,.9)'; x.fillRect(0, 36, 120, 12); x.fillStyle = '#4a5560'; x.fillRect(10, 30, 30, 22); x.fillStyle = '#d07a1c'; x.fillRect(70, 22, 4, 28); x.fillRect(58, 22, 30, 3); x.fillStyle = '#2e8a4a'; x.fillRect(60, 58, 26, 10); }
  if (i == 2) { x.fillStyle = '#ffd890'; for (let k = 0; k < 6; k++) x.fillRect(8 + k * 19, 12, 10, 4); x.fillStyle = '#59616b'; x.fillRect(14, 50, 32, 14); x.fillStyle = '#d07a1c'; x.fillRect(14, 48, 32, 4); x.fillStyle = '#8c949c'; x.fillRect(80, 40, 14, 30); }
  if (i == 3) { x.fillStyle = '#9a6a42'; x.fillRect(16, 38, 34, 22); x.fillStyle = '#f6f9fc'; x.beginPath(); x.moveTo(12, 38); x.lineTo(33, 22); x.lineTo(54, 38); x.fill(); x.fillStyle = '#1f4a33'; x.beginPath(); x.moveTo(80, 60); x.lineTo(92, 30); x.lineTo(104, 60); x.fill(); }
  if (i == 4) { x.fillStyle = '#4a3a3a'; x.fillRect(6, 10, 24, 40); x.fillRect(80, 4, 30, 46); x.fillStyle = '#ffd890'; for (let k = 0; k < 8; k++) x.fillRect(10 + (k % 2) * 10, 14 + (k >> 1) * 8, 5, 4); x.fillStyle = '#e8c020'; x.fillRect(0, 62, 120, 2); x.fillStyle = '#b03a2e'; x.fillRect(44, 54, 24, 8); }
  return c;
}
function opt(id, items, key) {
  const el = $(id);
  items.forEach(it => {
    const b = document.createElement('button'); b.className = 'ob' + (sel[key] == it.v ? ' s' : '');
    if (it.cv) b.appendChild(it.cv);
    const t = document.createElement('span'); t.textContent = it.t; b.appendChild(t);
    if (it.d) { const s = document.createElement('small'); s.textContent = it.d; b.appendChild(s); }
    b.onclick = () => { sel[key] = it.v; [...el.children].forEach(c => c.classList.remove('s')); b.classList.add('s'); };
    el.appendChild(b);
  });
}
function initMenu() {
opt('rl', [{ v: 0, t: 'Terörist', d: 'Saldırı: bombayı A/B bölgesine kur', cv: emblem(0) }, { v: 1, t: 'Anti-Terörist', d: 'Savunma: bombayı çöz, bölgeyi koru', cv: emblem(1) }], 'role');
opt('mp', maps.MAP_LIST.map((m, i) => ({ v: i, t: m.n, d: m.d, cv: mapThumb(i) })), 'mapId');
opt('md', [{ v: 5, t: 'Tam Gaz', d: 'İlk 5 tur' }, { v: 13, t: 'Derecesiz', d: 'İlk 13 tur' }], 'target');
$('go').onclick = () => start();
$('resume').onclick = togglePause;
mmCtx = $('mm').getContext('2d');
}

/* ===========================================================
   GİRDİLER
   =========================================================== */
addEventListener('keydown', e => {
  keys[e.code] = 1;
  if (e.code == 'Escape') togglePause();
  if (e.code == 'Tab' && run) { e.preventDefault(); $('board').style.display = 'block'; buildBoard(); }
  if (paused) return;
  if (e.code == 'KeyB' && ROUND.phase == 'prep' && run) { buyOpen = !buyOpen; $('buy').style.display = buyOpen ? 'block' : 'none'; if (buyOpen) buildBuy(); }
  if (buyOpen) { const m = /^Digit([1-7])$/.exec(e.code); if (m) { tryBuy(m[1] - 1); return; } if (e.code == 'KeyZ') { tryBuyArmor(50, 400); return; } if (e.code == 'KeyX') { tryBuyArmor(100, 650); return; } }
  if (e.code == 'KeyR' && run) reload();
  if (e.code == 'KeyG' && !e.repeat) throwN();
  if (e.code == 'KeyF' && !e.repeat && run && !P.dead && atkT < 0 && drawT <= 0) { if (W[cw].knife) { fTrick = FTRICK; clink(); } else inspect = INSPECT; }
  const m = /^Digit([1-9])$/.exec(e.code); if (m && run && !buyOpen) setW(m[1] - 1);
  if (e.code == 'Space') e.preventDefault();
});
addEventListener('keyup', e => { keys[e.code] = 0; if (e.code == 'Tab') $('board').style.display = 'none'; });
addEventListener('wheel', e => { if (run && !paused) { let n = cw; for (let k = 0; k < W.length; k++) { n = (n + (e.deltaY > 0 ? 1 : W.length - 1)) % W.length; if (owned[n]) break; } setW(n); } });
addEventListener('contextmenu', e => e.preventDefault());
addEventListener('mousemove', e => { if (paused || P.dead) return; if (document.pointerLockElement || noLock && e.buttons) { const k = .0022 * (zoom ? (W[cw].z ? .25 : .5) : 1); yaw -= e.movementX * k; pitch = Math.max(-1.4, Math.min(1.4, pitch - e.movementY * k)); } });
addEventListener('mousedown', e => {
  if (!run || paused) return;
  if (P.dead) { if (dcT > 3.4) { const arr = specTargets(); if (arr.length) specIdx = (specIdx + (e.button == 2 ? -1 : 1) + arr.length) % arr.length; } return; }
  if (e.button == 2) { rm = 1; if (W[cw].knife) meleeAttack('stab'); } else md = 1;
  if (!document.pointerLockElement && !noLock) try { R.domElement.requestPointerLock(); } catch (x) { }
});
addEventListener('mouseup', e => { if (e.button == 2) rm = 0; else md = 0; });
document.addEventListener('pointerlockerror', () => noLock = true);

/* ===========================================================
   ANA DÖNGÜ
   =========================================================== */
let last = performance.now(), lastHud = '';
export function initGame() {
  initMenu();
  last = performance.now();
  loop();
}
function loop() {
  requestAnimationFrame(loop);
  const now = performance.now();
  if (paused) { last = now; R.render(S, C); return; }
  RD = Math.min(.05, (now - last) / 1000); const dt = RD * ts; last = now;
  const tsec = now / 1000;
  if (run && !over && ROUND.phase != 'end') { playerUpdate(dt); if (ROUND.phase == 'live' || ROUND.phase == 'planted') { B.forEach(b => upd(b, dt, tsec)); nadeUpd(dt); } else if (ROUND.phase == 'prep') prepWander(dt, tsec); }
  else if (run && ROUND.phase == 'end') { if (P.dead) playerUpdate(dt); B.forEach(b => { if (!b.dead) { b.amt *= .9; b.mdl.anim(b.ph, b.amt, tsec); } else upd(b, dt, tsec); }); }
  if (run && !over) updateBombLogic(RD);
  if (maps.BARRIERS.length) maps.BARRIERS.forEach(w => w.visible = ROUND.phase == 'prep');
  if (bomb.mesh) updateBombMesh();
  BANNERS.forEach(f => { f.cl.rotation.y = Math.sin(bt * .25) * .06; });
  maps.snowUpdate(dt);
  XL.intensity *= .88; shake *= .92;
  for (let i = FX.length - 1; i >= 0; i--) {
    const f = FX[i]; f.t -= dt; const k = f.t / f.l; f.o.material.opacity = Math.max(0, k); if (f.k == 1) f.o.scale.setScalar(1 + (1 - k) * 2);
    if (f.t <= 0) { S.remove(f.o); if (f.o.geometry) f.o.geometry.dispose(); f.o.material.dispose(); FX.splice(i, 1); }
  }
  if (P.dead) deathCam(); else { C.position.set(pp.x + (rnd() - .5) * shake, pp.y + 1.7 + (mv ? Math.sin(bt) * .03 : 0) + (rnd() - .5) * shake, pp.z + (rnd() - .5) * shake); C.rotation.set(pitch + swP, yaw + swY, 0); }
  su.position.copy(C.position).addScaledVector(sd0, 250);
  if (run) updateHud();
  bt += dt * (mv ? (keys.ShiftLeft ? 13 : 9) : 1.5); stp += mv && !P.dead ? dt * (keys.ShiftLeft ? 2.4 : 1.7) : 0; if (stp > 1) { stp = 0; nz(.07, 800, 200, .1); }
  swap = Math.max(0, swap - dt * 3.5);
  if (run) animateGun(dt, tsec);
  $('sco').style.display = zoom && W[cw].z && !P.dead ? 'block' : 'none'; $('x').style.display = (zoom && W[cw].z && !P.dead) ? 'none' : 'block';
  gun.visible = !P.dead && !(zoom && W[cw].z);
  R.render(S, C);
}

function updateHud() {
  $('s0').textContent = roundsWon[0]; $('s1').textContent = roundsWon[1]; $('hb').style.width = Math.max(0, P.hp) + '%';
  $('am').innerHTML = (W[cw].knife ? '—' : (rel > 0 ? 'şarjör' : am[cw])) + '<br><small>' + W[cw].n + ' · Bomba ' + gr + ' [G]</small>';
  $('mn').textContent = '$' + P.money + (P.armor > 0 ? ' · 🛡' + P.armor : '');
  $('dead').style.display = P.dead ? 'block' : 'none';
  const n0 = $('n0'), n1 = $('n1'), s0 = sideOf(0), s1 = sideOf(1), key = s0 + '' + s1;
  if (key != lastHud) { lastHud = key; n0.textContent = 'TAKIM · ' + (s0 ? 'AT' : 'T'); n1.textContent = (s1 ? 'AT' : 'T') + ' · RAKİP'; n0.className = 'tn ' + (s0 ? 'tCT' : 'tT'); n1.className = 'tn ' + (s1 ? 'tCT' : 'tT'); }
  const myside = SIDES[sideOf(P.team)].n;
  $('ph').textContent = ROUND.phase == 'prep' ? ('Hazırlık ' + Math.ceil(ROUND.timer) + 's · ' + myside) : ROUND.phase == 'live' ? ('Tur ' + ROUND.num + ' · ' + Math.ceil(ROUND.timer) + 's · ' + myside) : ROUND.phase == 'planted' ? ('BOMBA KURULDU · ' + Math.ceil(bomb.timer) + 's') : 'Tur bitti';
  $('bi').style.display = (bomb.carrier === P) ? 'block' : 'none';
  let promptTxt = '', prog = 0, showProg = false;
  if (ROUND.phase == 'live' && bomb.carrier === P) { const site = inSite(pp); if (site) { promptTxt = 'Kurmak için E basılı tut (' + site + ')'; prog = bomb.plantProg; showProg = true; } else promptTxt = 'Bombayı A veya B bölgesine götür'; }
  else if (ROUND.phase == 'live' && bomb.state == 'dropped' && P.team == ROUND.atk && !P.dead && pp.distanceTo(bomb.pos) < PICKUP_RANGE) promptTxt = 'Bombayı almak için E';
  else if (ROUND.phase == 'planted' && P.team == ROUND.def && !P.dead && pp.distanceTo(bomb.pos) < DEFUSE_RANGE) { promptTxt = 'Çözmek için E basılı tut'; prog = bomb.defuseProg; showProg = true; }
  else if (ROUND.phase == 'prep') promptTxt = 'Market için B tuşuna bas';
  $('prompt').style.display = promptTxt ? 'block' : 'none'; $('prompt').innerHTML = promptTxt + (showProg ? '<div id="pbar"><div id="pbf" style="width:' + (prog * 100) + '%"></div></div>' : '');
  drawMinimap();
}

/* ---- silah / bıçak animasyonu ---- */
function animateGun(dt, tm) {
  const w = W[cw], cg = VM[cw], ud = cg.userData, mk2 = mv ? 1 : .25, sr = mv && keys.ShiftLeft ? 1 : 0;
  if (w.knife) {
    ud.fl.forEach(f => f.visible = false);
    const trick = fTrick > 0 ? 1 - fTrick / FTRICK : -1, draw = drawT > 0 ? 1 - drawT / DRAWT : -1;
    knifeAnimate(ud, trick, draw, tm);
    // temel duruş: bıçağı sola/yukarı yatır, kamerada görünür kıl
    let px = .22, py = -.17, pz = -.44, rx = .42, ry = .5, rz = -.22;
    px += Math.sin(bt * .5) * .012 * mk2 - sr * .05; py += -Math.abs(Math.cos(bt * .5)) * .014 * mk2 - swap * .15;
    if (atkT >= 0) {
      const u = atkT / atkDur, e = u < .28 ? -sm(0, .28, u) : u < .55 ? -1 + 2 * sm(.28, .55, u) : 1 - sm(.55, 1, u);
      if (atkType == 'slash') {
        const d = slashDir;
        rz += e * d * 1.05; ry += e * d * .6; rx += -Math.abs(e) * .18 + (e > 0 ? e * .25 : 0);
        px += -e * d * .24; py += -Math.abs(e) * .05 + (e < 0 ? -e * .05 : 0); pz += e > 0 ? -e * .12 : 0;
      } else {
        rx += -e * .3; ry += -e * .12; rz += e * .1;
        pz += e > 0 ? -e * .46 : -e * .14; py += e > 0 ? e * .03 : -e * .02; px += e > 0 ? -e * .05 : 0;
      }
    }
    if (fTrick > 0) { const t = 1 - fTrick / FTRICK, lift = Math.sin(sm(0, .12, t) * Math.PI / 2) * (1 - sm(.9, 1, t)); py += lift * .06; pz += lift * .05; rx += lift * .2; ry -= lift * .25; }
    gun.position.set(px, py, pz); gun.rotation.set(rx + swap * .6, ry, rz);
    kick *= .85;
  } else {
    const rp = rel > 0 ? 1 - rel / w.rl : 0, rk = rel > 0 ? Math.sin(rp * Math.PI) : 0;
    if (ud.mag) {
      const off = rel > 0 ? (rp < .3 ? sm(0, .3, rp) : rp < .55 ? 1 : 1 - sm(.55, .85, rp)) : 0;
      ud.mag.position.y = -off * .3; ud.mag.visible = off < .98;
    }
    ud.fl.forEach(f => f.visible = fl.intensity > .8);
    if (ud.pump) { const p = fcd > 0 ? 1 - fcd / w.r : 1, k = Math.sin(sm(.25, .8, p) * Math.PI); ud.pump.position.z = k * .15; }
    if (ud.bolt) { const p = fcd > 0 ? 1 - fcd / w.r : 1, k = Math.sin(sm(.3, .85, p) * Math.PI); ud.bolt.position.z = ud.boltZ + k * .09; ud.bolt.rotation.z = -k * 1.1; }
    const iu = inspect > 0 ? 1 - inspect / INSPECT : 0, ie = inspect > 0 ? sm(0, .18, iu) * (1 - sm(.84, 1, iu)) : 0;
    const iy = ie * (.5 + 1.0 * Math.sin(sm(.2, .8, iu) * Math.PI)), iz = ie * (.3 + .6 * sm(.2, .55, iu) * (1 - sm(.6, .85, iu))), ix = ie * (.12 + .1 * Math.sin(sm(.3, .9, iu) * Math.PI * 2));
    const tx = (zoom ? 0 : .22) + Math.sin(bt * .5) * .012 * mk2 - sr * .05 - ie * .1, ty = (zoom ? -.14 : -.2) - Math.abs(Math.cos(bt * .5)) * .014 * mk2 - rk * .16 - swap * .4 + ie * .06, tz = -.45 + (zoom ? .08 : 0) + ie * .12;
    gun.position.x += (tx - gun.position.x) * .25; gun.position.y += (ty - gun.position.y) * .25; gun.position.z = tz + kick * .07;
    gun.rotation.x = kick * .15 + rk * .5 + swap * .9 + sr * .15 + ix; gun.rotation.z = rk * .6 + Math.sin(bt * .5) * .02 * mk2 + iz; gun.rotation.y = sr * .35 + Math.sin(bt * .25) * .01 + iy;
    kick *= .85;
  }
}
