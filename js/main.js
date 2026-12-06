import * as THREE from 'three';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {PENS} from './pens.js';

const $ = s => document.querySelector(s), rnd = (a, b) => a + Math.random() * (b - a);
const HW = 8, HD = 5, G = 17, WIN = 5;
let diff = 1, scores = [0, 0], turn = 0, round = 0, state = 'menu', slow = 0, shake = 0, settleT = 0, aiT = 0, crossed = false, focus = null;
let role = 'local', me = 0, conn = null, peer = null, sel = 0, mx = 0, my = 0, lastSend = 0, drag = null;
const online = () => role !== 'local', side = () => role === 'guest' ? -1 : 1;
const send = m => { try { conn && conn.open && conn.send(m); } catch (e) {} };

/* ---------- renderer / scene ---------- */
const renderer = new THREE.WebGLRenderer({antialias: true});
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15;
document.body.prepend(renderer.domElement);
const scene = new THREE.Scene(); scene.background = new THREE.Color(0x10131c); scene.fog = new THREE.Fog(0x10131c, 22, 50);
const cam = new THREE.PerspectiveCamera(48, 1, .1, 100);
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, cam)); composer.addPass(new UnrealBloomPass(new THREE.Vector2(1, 1), .5, .5, .92)); composer.addPass(new OutputPass());
function resize() { renderer.setSize(innerWidth, innerHeight); composer.setSize(innerWidth, innerHeight); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); }
addEventListener('resize', resize); resize();

scene.add(new THREE.HemisphereLight(0xaabbdd, 0x3a2512, .7));
const spot = new THREE.SpotLight(0xffe6b8, 1200, 0, .8, .7, 2); spot.position.set(-2, 17, 5);
spot.castShadow = true; spot.shadow.mapSize.set(2048, 2048); spot.shadow.bias = -.0003; scene.add(spot);
const win = new THREE.PointLight(0x9fc4ff, 120, 40, 2); win.position.set(-12, 6, -4); scene.add(win);

/* ---------- Indian school wooden bench ---------- */
function benchTex() {
  const W = 1024, H = 640, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
  const planks = 3, ph = H / planks, tones = ['#7a4a26', '#6b3f20', '#82522b'];
  for (let k = 0; k < planks; k++) {
    x.fillStyle = tones[k]; x.fillRect(0, k * ph, W, ph);
    for (let i = 0; i < 90; i++) { x.strokeStyle = `rgba(${25 + Math.random() * 40 | 0},${10 + Math.random() * 20 | 0},4,${.08 + Math.random() * .2})`; x.lineWidth = .6 + Math.random() * 2.2; x.beginPath(); const y = k * ph + Math.random() * ph; x.moveTo(0, y); for (let u = 0; u <= W; u += 48) x.lineTo(u, y + Math.sin(u * .012 + i * 3) * 3 + (Math.random() - .5) * 1.5); x.stroke(); }
    x.fillStyle = '#1a0c04'; x.fillRect(0, k * ph - 2, W, 4);
    for (let n = 0; n < 2; n++) { const kx = rnd(60, W - 60), ky = k * ph + rnd(30, ph - 30); for (let r = 4; r > 0; r--) { x.strokeStyle = `rgba(30,12,4,${.25 + r * .1})`; x.lineWidth = 2; x.beginPath(); x.ellipse(kx, ky, r * 6, r * 3, 0, 0, 7); x.stroke(); } }
  }
  for (let i = 0; i < 70; i++) { x.strokeStyle = `rgba(230,190,140,${Math.random() * .22})`; x.lineWidth = 1; x.beginPath(); const a = rnd(0, W), b = rnd(0, H); x.moveTo(a, b); x.lineTo(a + rnd(-60, 60), b + rnd(-25, 25)); x.stroke(); }
  for (let i = 0; i < 9; i++) { const g = x.createRadialGradient(0, 0, 1, 0, 0, 30); g.addColorStop(0, 'rgba(20,40,150,.7)'); g.addColorStop(1, 'rgba(20,40,150,0)'); x.save(); x.translate(rnd(40, W - 40), rnd(30, H - 30)); x.scale(rnd(.5, 1.6), rnd(.5, 1)); x.fillStyle = g; x.beginPath(); x.arc(0, 0, 30, 0, 7); x.fill(); x.restore(); }
  x.fillStyle = 'rgba(15,6,2,.55)'; x.font = 'bold 30px "Comic Sans MS",cursive';
  x.fillText('RAHUL ♥ PRIYA', 70, 80); x.fillText('10-B  ROLL 23', 700, 560); x.fillText('PEN FIGHT KING', 560, 120); x.font = '26px cursive'; x.fillText('|||| |||| ||', 90, 560); x.fillText('IND vs PAK', 300, 330);
  x.strokeStyle = 'rgba(15,6,2,.5)'; x.lineWidth = 3; x.beginPath(); x.moveTo(850, 300); x.lineTo(900, 380); x.moveTo(900, 300); x.lineTo(850, 380); x.stroke();
  x.fillStyle = '#120804'; x.beginPath(); x.arc(940, 70, 26, 0, 7); x.fill(); x.strokeStyle = '#5a3a1c'; x.lineWidth = 5; x.stroke();
  x.setLineDash([16, 14]); x.strokeStyle = 'rgba(255,240,200,.22)'; x.lineWidth = 3; x.beginPath(); x.moveTo(512, 24); x.lineTo(512, 616); x.stroke();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
const top = new THREE.Mesh(new THREE.PlaneGeometry(HW * 2, HD * 2), new THREE.MeshStandardMaterial({map: benchTex(), roughness: .6}));
top.rotation.x = -Math.PI / 2; top.receiveShadow = true; scene.add(top);
const wood = new THREE.MeshStandardMaterial({color: 0x4a2a14, roughness: .75}), iron = new THREE.MeshStandardMaterial({color: 0x1d2735, metalness: .8, roughness: .45});
const box = (w, h, d, x, y, z, m) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; scene.add(o); return o; };
box(HW * 2 + .5, .7, HD * 2 + .5, 0, -.37, 0, wood);
box(HW * 2 + .6, .09, .12, 0, .01, HD + .27, new THREE.MeshStandardMaterial({color: 0x2d170a, roughness: .6}));
for (const sx of [-1, 1]) for (const sz of [-1, 1]) { box(.32, 8.5, .32, sx * (HW - .6), -4.6, sz * (HD - .5), iron); box(.5, .12, .5, sx * (HW - .6), -.8, sz * (HD - .5), iron); }
box(HW * 2 - 1.2, .25, .25, 0, -5, HD - .5, iron); box(HW * 2 - 1.2, .25, .25, 0, -5, -HD + .5, iron);
const ft = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#6c7078'; x.fillRect(0, 0, 256, 256); for (let i = 0; i < 1800; i++) { x.fillStyle = `rgba(${Math.random() < .5 ? 255 : 0},${Math.random() < .5 ? 255 : 0},${Math.random() < .5 ? 255 : 0},.05)`; x.fillRect(rnd(0, 256), rnd(0, 256), 3, 3); } x.strokeStyle = '#4a4e55'; x.lineWidth = 3; x.strokeRect(0, 0, 256, 256); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(20, 20); t.colorSpace = THREE.SRGBColorSpace; return t; })();
const floor = new THREE.Mesh(new THREE.CircleGeometry(70, 48), new THREE.MeshStandardMaterial({map: ft, roughness: .9})); floor.rotation.x = -Math.PI / 2; floor.position.y = -9; floor.receiveShadow = true; scene.add(floor);

/* ---------- pens ---------- */
function makePen(sp) {
  const {L, R, col} = sp, g = new THREE.Group(), flip = new THREE.Group(); g.add(flip);
  const mat = new THREE.MeshPhysicalMaterial({color: col, roughness: .25, metalness: sp.id > 22 ? .9 : .15, clearcoat: 1, emissive: col, emissiveIntensity: .22});
  const metal = new THREE.MeshStandardMaterial({color: 0xdddddd, metalness: 1, roughness: .2}), glow = new THREE.MeshBasicMaterial({color: new THREE.Color(col).multiplyScalar(2.5)});
  const mk = (geo, m, x) => { const o = new THREE.Mesh(geo, m); o.castShadow = true; o.position.x = x; o.rotation.z = -Math.PI / 2; flip.add(o); return o; };
  mk(new THREE.CylinderGeometry(R, R, L * .7, sp.s), mat, -.05 * L);
  mk(new THREE.CylinderGeometry(R * 1.05, R * 1.05, L * .1, sp.s), metal, -.45 * L);
  mk(new THREE.CylinderGeometry(R * .55, R, L * .13, 24), metal, .365 * L);
  mk(new THREE.ConeGeometry(R * .55, L * .07, 16), metal, .465 * L);
  mk(new THREE.CylinderGeometry(R * 1.1, R * 1.1, .07, sp.s), glow, .2 * L);
  const clip = new THREE.Mesh(new THREE.BoxGeometry(L * .22, .03, .05), metal); clip.position.set(-.33 * L, R * 1.1, 0); clip.castShadow = true; flip.add(clip);
  return {g, flip, ...sp, x: 0, z: 0, y: 0, a: 0, vx: 0, vz: 0, vy: 0, w: 0, air: false, fall: false, t: 0, T: 1, roll: 0, owner: 0, tg: null};
}
const pens = [null, null];
function setPen(i, idx) {
  const o = pens[i], n = makePen(PENS[idx]); n.owner = i;
  if (o) { scene.remove(o.g); Object.assign(n, {x: o.x, z: o.z, a: o.a}); n.g.visible = o.g.visible; }
  pens[i] = n; scene.add(n.g); n.g.position.set(n.x, n.R, n.z); n.g.rotation.y = -n.a;
}
const ends = p => { const c = Math.cos(p.a) * p.L / 2, s = Math.sin(p.a) * p.L / 2; return [p.x - c, p.z - s, p.x + c, p.z + s]; };
function segX(A, B) {
  const [a, b, c, d] = ends(A), [e, f, g, h] = ends(B), o = (px, py, qx, qy, rx, ry) => Math.sign((qy - py) * (rx - qx) - (qx - px) * (ry - qy));
  return o(a, b, c, d, e, f) != o(a, b, c, d, g, h) && o(e, f, g, h, a, b) != o(e, f, g, h, c, d);
}

/* ---------- particles ---------- */
const N = 700, pp = new Float32Array(N * 3), pc = new Float32Array(N * 3), pb = new Float32Array(N * 3), pv = new Float32Array(N * 3), pl = new Float32Array(N), pd = new Float32Array(N);
for (let i = 0; i < N; i++) pp[i * 3 + 1] = -99;
const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pp, 3)); pg.setAttribute('color', new THREE.BufferAttribute(pc, 3));
const spr = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, '#fff'); g.addColorStop(1, '#0000'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
const pts = new THREE.Points(pg, new THREE.PointsMaterial({size: .3, map: spr, vertexColors: true, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true})); pts.frustumCulled = false; scene.add(pts);
let pi = 0;
function emit(x, y, z, n, col, spd = 5, life = 1) {
  const c = new THREE.Color(col);
  for (let k = 0; k < n; k++) { const i = pi++ % N, a = rnd(0, 6.28), u = rnd(.2, 1) * spd; pp.set([x, y, z], i * 3); pv.set([Math.cos(a) * u, rnd(.3, 1) * spd * .9, Math.sin(a) * u], i * 3); pb.set([c.r * 2, c.g * 2, c.b * 2], i * 3); pl[i] = 1; pd[i] = 1 / (life * rnd(.5, 1)); }
}
function updParticles(dt) {
  for (let i = 0; i < N; i++) {
    const j = i * 3; if (pl[i] <= 0) { pc[j] = pc[j + 1] = pc[j + 2] = 0; continue; }
    pl[i] -= pd[i] * dt; pv[j + 1] -= 14 * dt; pp[j] += pv[j] * dt; pp[j + 1] = Math.max(.02, pp[j + 1] + pv[j + 1] * dt); pp[j + 2] += pv[j + 2] * dt;
    const l = Math.max(pl[i], 0); pc[j] = pb[j] * l; pc[j + 1] = pb[j + 1] * l; pc[j + 2] = pb[j + 2] * l;
  }
  pg.attributes.position.needsUpdate = pg.attributes.color.needsUpdate = true;
}

/* ---------- audio ---------- */
let ac, nb;
function initAudio() { ac ||= new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); if (!nb) { nb = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } }
function sfx(t, v = 1) {
  if (!ac) return; const n = ac.currentTime, g = ac.createGain(); g.connect(ac.destination);
  const osc = (type, f0, f1, dur, vol) => { const o = ac.createOscillator(); o.type = type; o.frequency.setValueAtTime(f0, n); o.frequency.exponentialRampToValueAtTime(f1, n + dur); o.connect(g); g.gain.setValueAtTime(vol * v, n); g.gain.exponentialRampToValueAtTime(.001, n + dur); o.start(n); o.stop(n + dur); };
  if (t === 'hit') { osc('triangle', 220, 45, .16, .6); osc('square', 1400, 500, .04, .15); }
  if (t === 'land') osc('triangle', 130, 40, .14, .5);
  if (t === 'win') [523, 659, 784, 1046].forEach((f, i) => { const o = ac.createOscillator(), gg = ac.createGain(); o.type = 'square'; o.frequency.value = f; o.connect(gg); gg.connect(ac.destination); gg.gain.setValueAtTime(.001, n + i * .09); gg.gain.linearRampToValueAtTime(.15, n + i * .09 + .02); gg.gain.exponentialRampToValueAtTime(.001, n + i * .09 + .35); o.start(n + i * .09); o.stop(n + i * .09 + .4); });
  if (t === 'whoosh') { const s = ac.createBufferSource(), f = ac.createBiquadFilter(); s.buffer = nb; f.type = 'bandpass'; f.Q.value = 2; f.frequency.setValueAtTime(300, n); f.frequency.exponentialRampToValueAtTime(2400, n + .35); s.connect(f); f.connect(g); g.gain.setValueAtTime(.001, n); g.gain.linearRampToValueAtTime(.5, n + .12); g.gain.exponentialRampToValueAtTime(.001, n + .45); s.start(n); s.stop(n + .5); }
}
function ev(k, x, z, c, v) {
  if (k === 'land') { emit(x, .1, z, 24, c, 4, .7); shake += .35; sfx('land'); }
  if (k === 'hit') { emit(x, .2, z, 14, 0xffffff, 4, .5); sfx('hit', v); shake += v * .4; }
  if (k === 'cross') emit(x, .3, z, 90, 0xffe14d, 9, 1.4);
  if (k === 'off') emit(x, .3, z, 40, c, 8, 1.2);
}
const fx = (k, x, z, c, v = 1) => { ev(k, x, z, c, v); send({t: 'ev', k, x, z, c, v}); };

/* ---------- physics (host / local only) ---------- */
const power = (pw, p) => (3 + 13 * pw) * p.pow, flightD = (pw, p) => power(pw, p) * 2 * (4 + 3 * pw) / G;
function flick(p, dx, dz, pw, w) {
  const vy = 4 + 3 * pw, v = power(pw, p);
  Object.assign(p, {vx: dx * v, vz: dz * v, vy, T: 2 * vy / G, t: 0, air: true, a: Math.atan2(dz, dx), w: w ?? rnd(-3, 3) * (1.3 - .09 * p.ctrl) * (.5 + pw)});
  sfx('whoosh'); state = 'move'; settleT = 0; send({t: 'flicked'}); hud();
}
function land(p) {
  p.y = 0; p.air = false; p.flip.rotation.z = 0; const o = pens[1 - p.owner];
  if (Math.abs(p.x) > HW || Math.abs(p.z) > HD) { p.fall = true; p.vy = 0; roundEnd(1 - p.owner, 'OFF THE DESK!'); return; }
  fx('land', p.x, p.z, p.col);
  if (segX(p, o) && !o.fall) { crossed = true; p.vx = p.vz = p.w = o.vx = o.vz = o.w = 0; p.y = o.R + p.R; fx('cross', p.x, p.z, 0); roundEnd(p.owner, p.owner === 0 ? 'CROSS!' : 'GOT CROSSED!', true); return; }
  p.vx *= .45; p.vz *= .45;
}
function collide(A, B) {
  const ca = Math.cos(A.a), sa = Math.sin(A.a), cb = Math.cos(B.a), sb = Math.sin(B.a), rr = A.R + B.R, na = Math.ceil(A.L / (A.R * 2)), nb2 = Math.ceil(B.L / (B.R * 2));
  for (let i = 0; i <= na; i++) for (let j = 0; j <= nb2; j++) {
    const oa = (i / na - .5) * A.L, ob = (j / nb2 - .5) * B.L;
    let dx = A.x + ca * oa - B.x - cb * ob, dz = A.z + sa * oa - B.z - sb * ob; const d = Math.hypot(dx, dz);
    if (d < rr && d > 1e-6) {
      dx /= d; dz /= d; const pen = (rr - d) / 2; A.x += dx * pen; A.z += dz * pen; B.x -= dx * pen; B.z -= dz * pen;
      const rv = (A.vx - B.vx) * dx + (A.vz - B.vz) * dz;
      if (rv < 0) {
        const J = -1.6 * rv / (1 / A.m + 1 / B.m); A.vx += dx * J / A.m; A.vz += dz * J / A.m; B.vx -= dx * J / B.m; B.vz -= dz * J / B.m;
        A.w += (ca * oa * dz - sa * oa * dx) * J / A.m * 1.4; B.w -= (cb * ob * dz - sb * ob * dx) * J / B.m * 1.4;
        if (-rv > .8) fx('hit', A.x + ca * oa, A.z + sa * oa, 0, Math.min(1, -rv / 6));
      }
    }
  }
}
function step(dt) {
  for (const p of pens) {
    if (p.air) {
      p.t += dt; p.vy -= G * dt; p.y += p.vy * dt; p.x += p.vx * dt; p.z += p.vz * dt; p.a += p.w * dt; p.flip.rotation.z = -2 * Math.PI * Math.min(p.t / p.T, 1);
      if (p.y <= 0 && p.vy < 0) land(p);
    } else if (p.fall) { p.vy -= G * dt; p.y += p.vy * dt; p.x += p.vx * dt; p.z += p.vz * dt; p.flip.rotation.z += dt * 4; }
    else if (!crossed) {
      const sp = Math.hypot(p.vx, p.vz), dec = (5 + .5 * p.m) * dt;
      if (sp <= dec) p.vx = p.vz = 0; else { p.vx *= (sp - dec) / sp; p.vz *= (sp - dec) / sp; }
      p.w *= Math.exp(-2.6 * dt); p.x += p.vx * dt; p.z += p.vz * dt; p.a += p.w * dt; p.roll += (-p.vx * Math.sin(p.a) + p.vz * Math.cos(p.a)) / p.R * dt;
      if (Math.abs(p.x) > HW || Math.abs(p.z) > HD) { p.fall = true; roundEnd(1 - p.owner, 'KNOCKED OFF!'); }
    }
  }
  if (!crossed && pens.every(p => !p.air && !p.fall)) collide(pens[0], pens[1]);
}
function place(p) { p.g.position.set(p.x, p.R + p.y, p.z); p.g.rotation.y = -p.a; p.flip.rotation.x = p.roll; if (p.air && Math.random() < .8) emit(p.x - Math.cos(p.a) * p.L * .3, p.y + p.R, p.z - Math.sin(p.a) * p.L * .3, 1, p.col, .6, .5); }

/* ---------- game flow ---------- */
function banner(t, c = '#fff') { const m = $('#msg'); m.textContent = t; m.style.color = c; m.classList.remove('show'); void m.offsetWidth; m.classList.add('show'); }
const hex = c => '#' + c.toString(16).padStart(6, '0');
function hud() {
  $('#s0').textContent = scores[me]; $('#s1').textContent = scores[1 - me];
  $('.you b').style.color = hex(pens[me].col); $('.foe b').style.color = hex(pens[1 - me].col); $('.you small').textContent = 'YOU'; $('.foe small').textContent = online() ? 'FRIEND' : 'RIVAL';
  $('#turn').textContent = state === 'aim' ? 'YOUR FLICK' : state === 'ai' ? "RIVAL'S TURN" : state === 'wait' ? "FRIEND'S TURN" : '...'; $('#turn').style.borderColor = hex(pens[turn === me ? me : 1 - me].col);
}
const turnState = () => turn === me ? 'aim' : (online() ? 'wait' : 'ai');
function applyLayout(m) { // used by host (locally) and guest
  crossed = false; focus = null; scores = m.scores; round = m.round; turn = m.turn;
  m.sel.forEach((s, i) => { if (pens[i].id !== s) setPen(i, s); });
  pens.forEach((p, i) => { Object.assign(p, {x: m.pos[i][0], z: m.pos[i][1], a: m.pos[i][2], y: 0, vx: 0, vz: 0, vy: 0, w: 0, air: false, fall: false, roll: 0}); p.flip.rotation.z = 0; p.g.visible = true; place(p); });
  state = turnState(); aiT = 1.2; $('#menu').classList.add('hide'); hud();
}
function layout() {
  const m = {t: 'layout', scores, round, turn: round % 2, sel: [pens[0].id, pens[1].id], pos: [[rnd(-6.2, -2.8), rnd(-3, 3), rnd(0, 6.28)], [rnd(2.8, 6.2), rnd(-3, 3), rnd(0, 6.28)]]};
  applyLayout(m); send(m);
}
function roundEnd(w, msg, c) {
  if (state === 'round' || state === 'over') return;
  state = 'round'; scores[w]++; const f = {x: pens[w].x, z: pens[w].z}, e = pens[1 - w];
  const m = {t: 'round', w, msg, c, f, sc: scores.slice()}; fx('off', e.x, e.z, pens[w].col); showRound(m);
  send({...m, msg: msg === 'CROSS!' ? 'GOT CROSSED!' : msg === 'GOT CROSSED!' ? 'CROSS!' : msg});
  setTimeout(() => { if (scores[w] >= WIN) { state = 'over'; send({t: 'over', w}); showOver(w); } else { round++; layout(); } }, 2400);
}
function showRound(m) { state = 'round'; scores = m.sc; sfx('win'); banner(m.msg, hex(pens[m.w].col)); if (m.c) { slow = 1.3; focus = new THREE.Vector3(m.f.x, 0, m.f.z); } hud(); }
function endTurn() { turn ^= 1; state = turnState(); aiT = 1.1; send({t: 'turn', turn}); hud(); }
function aiShoot() {
  const A = pens[1], B = pens[0], s = [1.3, .7, .22][diff], tx = B.x + (Math.random() + Math.random() - 1) * s * 1.6, tz = B.z + (Math.random() + Math.random() - 1) * s * 1.6;
  const dx = tx - A.x, dz = tz - A.z, dist = Math.hypot(dx, dz); let lo = 0, hi = 1;
  for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2; flightD(m, A) < dist ? lo = m : hi = m; }
  flick(A, dx / dist, dz / dist, Math.max(.12, (lo + hi) / 2));
}

/* ---------- aiming ---------- */
const dots = [], ray = new THREE.Raycaster(), plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), mouse = new THREE.Vector2();
const gm = () => new THREE.MeshBasicMaterial({color: new THREE.Color(0xfff2b0).multiplyScalar(1.6), side: THREE.DoubleSide});
for (let i = 0; i < 26; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(.07, 8, 8), gm()); m.visible = false; scene.add(m); dots.push(m); }
const ring = new THREE.Mesh(new THREE.RingGeometry(.4, .5, 40), gm()); ring.rotation.x = -Math.PI / 2; ring.visible = false; scene.add(ring);
function wp(e) { mouse.set(e.clientX / innerWidth * 2 - 1, -e.clientY / innerHeight * 2 + 1); ray.setFromCamera(mouse, cam); const v = new THREE.Vector3(); return ray.ray.intersectPlane(plane, v) ? v : null; }
function aimInfo() { const dx = drag.s.x - drag.c.x, dz = drag.s.z - drag.c.z, l = Math.hypot(dx, dz); return {dx: dx / (l || 1), dz: dz / (l || 1), pw: Math.min(l / 4.5, 1)}; }
addEventListener('pointerdown', e => { if (state !== 'aim' || e.target.closest('.ui')) return; const p = wp(e); if (p) drag = {s: p, c: p.clone()}; });
addEventListener('pointermove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; if (drag) drag.c = wp(e) || drag.c; });
addEventListener('pointerup', () => {
  if (!drag) return; const a = aimInfo(); drag = null; if (a.pw <= .06 || state !== 'aim') return;
  if (role === 'guest') { const p = pens[me]; send({t: 'flick', dx: a.dx, dz: a.dz, pw: a.pw, w: rnd(-3, 3) * (1.3 - .09 * p.ctrl) * (.5 + a.pw)}); state = 'move'; sfx('whoosh'); hud(); }
  else flick(pens[me], a.dx, a.dz, a.pw);
});
function guides() {
  const on = drag && state === 'aim', a = on ? aimInfo() : null, p = pens[me];
  $('#power').style.opacity = on ? 1 : 0; if (on) $('#power i').style.width = a.pw * 100 + '%';
  const sd = on && a.pw > .06; ring.visible = sd;
  dots.forEach((d, i) => { d.visible = sd; if (!sd) return; const v = power(a.pw, p), vy = 4 + 3 * a.pw, T = 2 * vy / G, t = T * i / (dots.length - 1); d.position.set(p.x + a.dx * v * t, p.R + vy * t - .5 * G * t * t, p.z + a.dz * v * t); d.scale.setScalar(.6 + .6 * (1 - i / dots.length)); });
  if (sd) ring.position.set(p.x + a.dx * flightD(a.pw, p), .04, p.z + a.dz * flightD(a.pw, p));
}

/* ---------- menu + pen picker ---------- */
const STAT = [['Weight', 'w'], ['Length', 'l'], ['Power', 'p'], ['Control', 'c']];
function pick(i) {
  sel = i; if (state === 'menu') setPen(0, i); document.querySelectorAll('.chip').forEach((c, k) => c.classList.toggle('on', k === i));
  const s = PENS[i]; $('#stats').style.setProperty('--c', hex(s.col));
  $('#stats').innerHTML = `<h3>${s.name}</h3>` + STAT.map(([n, k]) => `<span>${n}</span><span class="bar"><i style="width:${s[k] * 10}%"></i></span>`).join('');
}
PENS.forEach((s, i) => { const b = document.createElement('button'); b.className = 'chip'; b.style.setProperty('--c', hex(s.col)); b.textContent = s.name; b.onclick = () => pick(i); $('#pens').append(b); });
function showMenu(t) { document.body.classList.remove('play'); const m = $('#menu'); m.classList.remove('hide'); m.querySelector('h1').innerHTML = t ? t.replace('\n', '<br>') : 'PEN<br>FIGHT'; $('#power').style.opacity = 0; }
function showOver(w) {
  showMenu(w === me ? 'YOU\nWIN!' : 'YOU\nLOSE'); $('#status').textContent = '';
  if (online()) { $('#menu').classList.add('online'); $('#again').style.display = role === 'host' ? 'block' : 'none'; if (role === 'guest') $('#status').textContent = 'Waiting for host to start a rematch…'; }
  else $('#start').textContent = 'REMATCH';
}
document.querySelectorAll('.diff button').forEach(b => b.onclick = () => { diff = +b.dataset.d; document.querySelectorAll('.diff button').forEach(x => x.classList.toggle('on', x == b)); });
function begin() { scores = [0, 0]; round = 0; layout(); }
$('#start').onclick = () => { initAudio(); role = 'local'; me = 0; $('#menu').classList.remove('online'); setPen(0, sel); setPen(1, Math.floor(rnd(0, 25))); begin(); };
$('#again').onclick = () => { $('#again').style.display = 'none'; $('#menu').classList.remove('online'); begin(); };

/* ---------- online (WebRTC through PeerJS; GitHub Pages only serves the files) ---------- */
const st = t => $('#status').textContent = t;
function wire(c) {
  conn = c; c.on('close', () => { st('Friend disconnected.'); banner('FRIEND LEFT', '#ff6b6b'); state = 'menu'; showMenu(); $('#menu').classList.remove('online'); role = 'local'; });
  c.on('data', onMsg);
}
$('#mk').onclick = () => {
  initAudio(); const code = Array.from({length: 5}, () => 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[Math.random() * 31 | 0]).join('');
  peer?.destroy(); peer = new Peer('penfight-' + code); role = 'host'; me = 0; setPen(0, sel); st('Creating room…');
  peer.on('open', () => st(`Room code: ${code} — share it with your friend. Waiting…`));
  peer.on('connection', c => { c.on('open', () => { wire(c); st('Friend joined!'); }); });
  peer.on('error', e => st('Network error: ' + e.type + ' (try again)'));
};
$('#join').onclick = () => {
  initAudio(); const code = $('#code').value.trim().toUpperCase(); if (code.length < 5) return st('Enter the 5-letter room code.');
  peer?.destroy(); peer = new Peer(); role = 'guest'; me = 1; st('Connecting…');
  peer.on('open', () => { const c = peer.connect('penfight-' + code, {reliable: true}); c.on('open', () => { wire(c); setPen(1, sel); send({t: 'hello', pen: sel}); st('Connected! Waiting for host…'); }); });
  peer.on('error', e => { st(e.type === 'peer-unavailable' ? 'Room not found. Check the code.' : 'Network error: ' + e.type); role = 'local'; me = 0; });
};
function onMsg(m) {
  if (role === 'host') {
    if (m.t === 'hello') { setPen(1, m.pen); setPen(0, sel); $('#menu').classList.add('online'); begin(); }
    if (m.t === 'flick' && state === 'wait' && turn === 1) flick(pens[1], m.dx, m.dz, m.pw, m.w);
    return;
  }
  if (m.t === 'layout') { $('#menu').classList.add('online'); applyLayout(m); $('#menu').classList.add('hide'); }
  if (m.t === 'st') m.s.forEach((s, i) => { pens[i].tg = s; });
  if (m.t === 'ev') ev(m.k, m.x, m.z, m.c, m.v);
  if (m.t === 'flicked') { state = 'move'; sfx('whoosh'); hud(); }
  if (m.t === 'turn') { turn = m.turn; state = turnState(); hud(); }
  if (m.t === 'round') showRound(m);
  if (m.t === 'over') { state = 'over'; setTimeout(() => showOver(m.w), 2400); }
}

/* ---------- main loop ---------- */
let last = performance.now(); const look = new THREE.Vector3(0, -.2, .3), camPos = new THREE.Vector3(), base = new THREE.Vector3(), tgt = new THREE.Vector3();
function loop(now) {
  requestAnimationFrame(loop); const rdt = Math.min((now - last) / 1000, .05); last = now;
  let ts = 1; if (slow > 0) { slow -= rdt; ts = .22; } const dt = rdt * ts;
  if (role !== 'guest') { const n = Math.ceil(dt / (1 / 180)); for (let i = 0; i < n; i++) step(dt / n); }
  else pens.forEach(p => { const s = p.tg; if (!s) return; const k = 1 - Math.exp(-25 * rdt); p.x += (s[0] - p.x) * k; p.y = s[1]; p.z += (s[2] - p.z) * k; p.a += (s[3] - p.a) * k; p.flip.rotation.z = s[4]; p.roll = s[5]; p.air = !!s[6]; });
  if (state !== 'menu' || pens[0]) pens.forEach(p => place(p));
  updParticles(dt); if (state !== 'menu') guides();
  if (role === 'host' && conn && now - lastSend > 33) { lastSend = now; send({t: 'st', s: pens.map(p => [p.x, p.y, p.z, p.a, p.air ? p.flip.rotation.z : p.fall ? p.flip.rotation.z : 0, p.roll, p.air ? 1 : 0].map(v => +v.toFixed(3)))}); }
  if (role !== 'guest') {
    if (state === 'move') { const calm = pens.every(p => !p.air && !p.fall && Math.hypot(p.vx, p.vz) < .1 && Math.abs(p.w) < .3); settleT = calm ? settleT + dt : 0; if (settleT > .5) endTurn(); }
    else if (state === 'ai' && (aiT -= dt) <= 0) aiShoot();
  }
  shake *= Math.exp(-7 * rdt);
  if (state === 'menu') { pens[0].a += rdt * .7; pens[0].x = 0; pens[0].z = 0; pens[1].g.visible = false; cam.position.set(0, 3.4, 6.4); cam.lookAt(-1.7, 0, 0); }
  else {
    const s = side(); base.set(s * mx * 2.2, 12.5 - my * 1.2, s * (11.5 + my * 1.6)); tgt.set(0, -.2, s * .3);
    const fl = pens.find(p => p.air); if (fl) tgt.set(s * fl.x * .25, 0, s * (fl.z * .25 + .3));
    if (focus) { base.set(s * focus.x * .6, 5.2, s * (focus.z * .6 + 5.5)); tgt.set(s * focus.x, 0, s * focus.z); }
    camPos.lerp(base, 1 - Math.exp(-3 * rdt)); look.lerp(tgt, 1 - Math.exp(-4 * rdt));
    cam.position.copy(camPos).add(new THREE.Vector3(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).multiplyScalar(shake * .25)); cam.lookAt(look);
  }
  composer.render();
}
setPen(0, 0); setPen(1, 1); pick(0); camPos.set(0, 12.5, 11.5); requestAnimationFrame(loop);
