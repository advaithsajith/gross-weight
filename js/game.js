'use strict';
/* GROSS WEIGHT (Hanging Weight, part four, the decline) — two kids go into the old plant to find a cousin. The phone lies. */
(function () {
  const T = HW.T, W = HW.W, H = HW.H, c = HW.c, A = HW.A, U = HW.U, B = HW.B;
  const $ = id => document.getElementById(id);
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  let M, PU;
  HW.D = { see: 1, susp: 1, spd: 1, wind: 1, stun: 1, pit: 8, mercy: 1 };
  const P = HW.P = { x: 0, z: 0, yaw: 0, pitch: 0, tyaw: 0, tpitch: 0, eye: 1.36, vx: 0, vz: 0, stam: 100, exhaust: false, regenT: 0, flash: true, bob: 0, speed: 0, stepAcc: 0, fd: new THREE.Vector3(0, 0, -1), hidden: false, slowT: 0, run: false };
  const S = HW.S = { mode: 'load', step: 0, F: {}, timers: [], subQ: [], subT: 0, hintT: 0, objT: 0, holdT: 0, cur: null, t: 0, fade: 0, nolock: false, sens: 1, mx: 0, mIn: false, nv: false, nvB: 100, hasCam: false, target: null, crT: 0, trail: [], line: false, white: 0 };
  const Dv = { x: 0, z: 0, yaw: 0, mode: 'follow', rig: null, nx: 0, nz: 0, thinkT: 0, spd: 0, int: null };   // Dev
  const Cr = { x: 0, z: 0, yaw: 0, on: false, mesh: null, nx: 0, nz: 0, thinkT: 0, grace: 0, t: 0 };            // what comes out of the hopper
  const K = {};
  const tileOf = v => Math.floor(v / T);
  function zoneAt(x, z) { const k = M.zat(tileOf(x), tileOf(z)); return k ? HW.ZONES[k] : null; }
  const after = (s, fn) => S.timers.push({ t: s, fn });
  function look(y, p) { P.yaw = P.tyaw = y; if (p !== undefined) P.pitch = P.tpitch = p; }
  function pan(x, z) { const dx = x - P.x, dz = z - P.z, d = Math.hypot(dx, dz); return { pan: clamp((dx * Math.cos(P.yaw) - dz * Math.sin(P.yaw)) / (d + 0.6), -1, 1), gain: clamp(1 - d / 20, 0, 1), d }; }
  HW.pan = (x, z) => pan(x, z); HW.beamOn = () => false; HW.game = { onSpotted() { }, onLost() { }, hurt() { }, pulledOut() { }, guardUp() { return false; }, onPit() { }, onClimb() { } };
  const store = { set(k, v) { try { localStorage.setItem('hw.' + k, v); } catch (e) { } }, get(k) { try { return localStorage.getItem('hw.' + k); } catch (e) { return null; } } };

  // ---------- UI ----------
  const COL = { DEV: '#e0903a', TARIQ: '#9ab0c8', 'THE LINE': '#c83a30', MUM: '#c8a0c0' };
  function say(lines, who) { (Array.isArray(lines) ? lines : [lines]).forEach(l => S.subQ.push({ who: who || '', text: l })); }
  function hint(t, s) { const h = $('hint'); h.textContent = t; h.style.opacity = 1; S.hintT = s || 7; }
  function objective(t, from) { const o = $('obj'); o.children[0].textContent = from || 'MINA'; o.children[0].style.color = from ? '#7aa66a' : ''; o.children[1].textContent = t; o.style.opacity = 1; S.objT = 9; if (from) A.keyBeep(); }
  function updSubs(dt) {
    if (S.subT > 0) { S.subT -= dt; if (S.subT <= 0) $('sub').innerHTML = ''; }
    else if (S.subQ.length) { const s = S.subQ.shift(); S.subT = (1.9 + s.text.length * 0.05) * (S.subQ.length > 2 ? 0.7 : 1); $('sub').innerHTML = (s.who ? '<i style="color:' + (COL[s.who] || '#9aa68a') + '">' + s.who + ':</i> ' : '') + s.text; const n = Math.min(24, 4 + (s.text.length >> 2)); if (s.who === 'THE LINE') { A.whisper(0, 0.6); A.squelch(0.3); } else if (s.who) A.radio(n); }
    if (S.hintT > 0) { S.hintT -= dt; if (S.hintT <= 0) $('hint').style.opacity = 0; }
    if (S.objT > 0) { S.objT -= dt; if (S.objT <= 0) $('obj').style.opacity = 0.5; }
  }
  function showPaper(html, cls, done) { const sh = $('sheet'); sh.className = 'sheet' + (cls ? ' ' + cls : ''); sh.innerHTML = html; $('paper').classList.add('show'); S.mode = 'paper'; S.paperDone = done || null; A.paper(); }
  function closePaper() { $('paper').classList.remove('show'); S.mode = 'play'; A.paper(); const f = S.paperDone; S.paperDone = null; if (f) f(); }
  function card(title, sub, done) { $('cardT').textContent = title; $('cardS').textContent = sub; $('card').classList.add('show'); S.mode = 'card'; S.cardDone = done; A.punch(); unlockPtr(); }
  function closeCard() { $('card').classList.remove('show'); S.mode = 'play'; lockPtr(); const f = S.cardDone; S.cardDone = null; if (f) f(); }

  // ---------- world ----------
  let crumbs = [], grinder, furnaceMesh, cousin, lockMeat = [], tendrils = [], patches = [], chalk = [];
  function mkRig(model, sc) {
    const md = HW.MODELS[model], mat = HW.dynMat('m_' + model), root = new THREE.Group(), R = {};
    const pv = n => md.parts[n].pivot;
    const add = (n, par) => { const o = new THREE.Mesh(HW.partGeo(model, n), mat); o.frustumCulled = false; const a = pv(n), b = par ? pv(par) : [0, 0, 0]; o.position.set(a[0] - b[0], a[1] - b[1], a[2] - b[2]); (par ? R[par] : root).add(o); R[n] = o; };
    add('hips'); add('torso', 'hips'); add('head', 'torso'); for (const s of ['R', 'L']) { add('uarm' + s, 'torso'); add('farm' + s, 'uarm' + s); add('thigh' + s, 'hips'); add('shin' + s, 'thigh' + s); }
    const hy = pv('hips')[1]; let ph = 0; root.scale.setScalar(sc || 1);
    return { root, mat, pose(dt, speed, mode, t) {
      const sw = Math.min(1, speed / 1.6); ph += dt * (2 + speed * 2); const s = Math.sin(ph), co = Math.cos(ph);
      R.thighR.rotation.x = -s * 0.7 * sw; R.thighL.rotation.x = s * 0.7 * sw; R.shinR.rotation.x = Math.max(0, co) * 0.9 * sw; R.shinL.rotation.x = Math.max(0, -co) * 0.9 * sw;
      R.hips.position.y = hy + Math.abs(co) * 0.04 * sw; R.torso.rotation.x = mode === 'held' ? 0.5 : mode === 'lured' ? -0.05 : speed > 3.6 ? 0.28 : 0.06;
      R.uarmR.rotation.x = mode === 'held' ? -2.2 + Math.sin(t * 11) * 0.3 : mode === 'lured' ? 0 : s * 0.7 * sw; R.uarmL.rotation.x = mode === 'held' ? -2.2 - Math.sin(t * 11) * 0.3 : mode === 'lured' ? 0 : -s * 0.7 * sw; R.farmR.rotation.x = R.farmL.rotation.x = speed > 3.6 ? -1.2 : -0.15;
      R.head.rotation.y = mode === 'lured' ? 0 : Math.sin(t * 0.9) * 0.3; R.head.rotation.x = mode === 'lured' ? -0.25 : 0;
    } };
  }
  function shr(part, sc) { const m = new THREE.Mesh(HW.partGeo('shrink', part), HW.dynMat('m_shrink')); m.frustumCulled = false; m.scale.setScalar(sc || 1); m.visible = false; HW.scene.add(m); return m; }
  function inter(id, x, y, z, label, hold, r) { const o = { id, x, y, z, label, hold: hold || 0, r: r || 2.0, on: false }; M.INT.push(o); return o; }
  function mark(lines, x, y, z) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.45), HW.dynMat(HW.makeSign(lines, '#242624', '#e8e4d8', 128, 64, 17), { emis: 0.25 })); m.position.set(x, y, z); m.frustumCulled = false; HW.scene.add(m); chalk.push(m); return m; }
  const PATCH_AT = [[36.5, 30.5], [30.5, 32.5], [22.5, 32.5], [14.5, 32.5]];
  function buildDynamic() {
    const sc = HW.scene;
    for (const d of M.doors) {
      d.ns = !!(M.zat(d.x, d.z - 1) && M.zat(d.x, d.z + 1));
      const tex = d.kind === 'gate' ? 'gate' : d.kind === 'cold' ? 'doorcold' : 'door';
      const g = HW.dynGroup(() => { if (d.ns) B.box(tex, T / 2, 1.1, 0, T - 0.04, 2.2, 0.07, 0, 'fit'); else B.box(tex, 0, 1.1, T / 2, 0.07, 2.2, T - 0.04, 0, 'fit'); });
      g.position.set(d.ns ? d.wx - T / 2 : d.wx, 0, d.ns ? d.wz : d.wz - T / 2); sc.add(g); d.mesh = g;
      d.locked = (d.id === 'exit' || d.id === 'knock') ? 'Welded. The builders did that.' : null;
      d.int = { id: 'door', x: d.wx, y: 1.1, z: d.wz, r: 1.75, label: 'OPEN', hold: 0, on: true, door: d }; M.INT.push(d.int);
    }
    for (let i = 0; i < 8; i++) { const g = HW.dynGroup(() => B.decal('crumb', 0, 0, 0.34, i * 1.3, 0.02), { emis: 0.7 }); g.visible = false; sc.add(g); crumbs.push(g); }
    Dv.rig = mkRig('kid', 1); sc.add(Dv.rig.root);
    const hp = M.hopper; grinder = new THREE.Group(); grinder.position.set(hp.x, -1.02, hp.z); const gm = HW.dynMat('m_grinder'); grinder.userData.m = gm;
    for (const n of ['augerA', 'augerB', 'bed']) { const me = new THREE.Mesh(HW.partGeo('grinder', n), gm), pv = HW.MODELS.grinder.parts[n].pivot; me.position.set(pv[0], pv[1], pv[2]); me.frustumCulled = false; grinder.add(me); grinder.userData[n] = me; }
    sc.add(grinder);
    furnaceMesh = HW.dynGroup(() => B.card('fire', 0, -0.5, 0, 1.3, 1.0, -1.571), { emis: 0 }); furnaceMesh.position.set(M.furnace.x - 0.04, M.furnace.y, M.furnace.z); sc.add(furnaceMesh);
    cousin = new THREE.Mesh(HW.partGeo('cousin', 'body'), HW.dynMat('m_cousin')); cousin.frustumCulled = false; cousin.position.set(M.plate.x0 + T * 1.4, 0, hp.z); cousin.rotation.y = -1.571; cousin.scale.setScalar(1.15); sc.add(cousin);
    Cr.mesh = shr('mass', 0.46);
    for (let i = 0; i < 3; i++) { const m = shr('bud', 1.6 + i * 0.5); m.position.set(c(6) - 0.5, 0.5 + i * 0.45, 24 * T + 0.75); lockMeat.push(m); }
    [[23.5, 25.5], [24.6, 26.2], [23.9, 27], [25.2, 25.2], [22.8, 26.4]].forEach((t, i) => { const m = shr('tendril', 1.3); m.position.set(c(t[0]), 0.02, c(t[1])); m.rotation.set(0.2, i * 1.3, 0.25); tendrils.push(m); });
    PATCH_AT.forEach((t, i) => { const m = shr('node', 1.5); m.position.set(c(t[0]), 0, c(t[1])); m.rotation.y = i; patches.push(m); });
    mark(['T >> COOLER', 'DONT TRUST', 'THE PHONE'], c(9.4), 1.4, c(26.4)); mark(['T WAS HERE', 'IT HAS NO HANDS'], c(24.6), 1.2, c(16.9)); mark(['OUT >>'], c(36.5), 1.5, c(33.5));
    for (const o of M.INT) if (!o.door) o.on = false;
    inter('phone', c(5.1), 1.1, c(31.75), 'PICK UP THE PHONE', 0.5, 1.9);
    inter('locker9', c(6) - 0.36, 1.2, 24 * T + 0.75, 'OPEN LOCKER 9', 0.8, 1.8);
    inter('chalk1', c(9.4), 1.4, c(26.4), 'READ THE CHALK', 0, 2.2);
    inter('bag', c(24.6), 0.4, c(16.4), 'TARIQ’S BAG', 0.6, 2.0);
    Dv.int = inter('dev', 0, 1.1, 0, 'GRAB DEV', 0.5, 1.9);
  }
  const intr = id => M.INT.find(o => o.id === id);
  const TXT = 'TARIQ — TEXT';
  const STEPS = [
    { o: 'Tariq came here on Thursday. Nobody has seen him since. Staff door.', i: [], t: [7, 34] },
    { o: 'That’s his ringtone. Reception desk.', i: ['phone'] },
    { o: 'im in the lockers. come quick', from: TXT, i: ['locker9'] },
    { o: 'There is chalk on the wall. That is Tariq’s handwriting.', i: ['chalk1'] },
    { o: 'cutting room. hurry. bring dev', from: TXT, i: ['bag'], t: [24, 26] },
    { o: 'DEV. Stop him.', i: ['dev'] },
    { o: 'Tariq’s chalk goes on, toward rendering. Follow it.', i: [], t: [38, 36] },
    { o: 'RUN. The way you came in. Follow the chalk.', i: [], t: [7, 39] }
  ];
  function go(n) {
    S.step = n; const st = STEPS[n]; objective(st.o, st.from);
    for (const o of M.INT) if (!o.door) o.on = false; st.i.forEach(id => { const o = intr(id); if (o) o.on = true; });
    const o = st.i.map(intr).find(o => o && o.on); S.target = st.t || (o && n < 5 ? [tileOf(o.x), tileOf(o.z)] : null); S.crT = 0;
    if (n === 5) { Dv.mode = 'lured'; say(['Devan? Devan, love, it’s Mum. I’m on the kill floor. Come here.'], 'MUM'); after(3, () => say(['Dev. Dev! Your mum is at work. DEV.'], '')); hint('Catch him before he reaches the pit.', 6); }
  }
  function snap() { A.click(); S.white = 1; }
  function useInt(o) {
    if (o.door) { const d = o.door; if (d.locked) { say(d.locked, ''); A.rattle(0); return; } if (d.held) { d.held = false; o.hold = 0; A.bang(0.8, 0); d.want = 1; return; } d.want = d.want ? 0 : 1; A.latch(0); if (d.want) A.creak(0, 0.08); return; }
    const id = o.id;
    if (id === 'phone') return showPaper('TARIQ’S PHONE — notes app\n\nmeat van stopped coming to the estate in march\nthen the bins behind the chippy. every night. cleaned out\nthen cats. 6 posters on our road\nmrs okafors dog thursday before last\n\nall of it is downhill from the old plant\n\ngoing in thursday before the builders start. if im not back by friday IT IS THE PLANT\n\ndont let mina come', '', () => { o.on = false; after(0.8, () => { if (S.step === 1) go(2); }); say(['His phone. He’d never leave his phone.'], 'DEV'); });
    if (id === 'locker9') { A.creak(0, 0.3); A.squelch(0.9); A.sting(false); lockMeat.forEach(m => m.visible = true); say(['That’s not him. That’s… that’s mince, Min. It’s moving.'], 'DEV'); say(['Tariq has his phone in my hand. So who is texting.'], ''); return go(3); }
    if (id === 'chalk1') return showPaper('Chalk, on the locker room wall. His capital Ts.\n\nT >> COOLER\n\nDONT TRUST THE PHONE\n\nIT SENDS WHAT YOU WANT TO READ', '', () => { say(['Chalk says cooler. Phone says cutting room. I know which one I believe.'], 'DEV'); go(4); });
    if (id === 'bag') return showPaper('Tariq’s bag. A camcorder with a night setting, and his notebook.\n\nit has no hands. thats why it hasnt left\nit moves things when you arent looking but it cant carry itself\nit had a man once. a foreman. hes dead in the breaker room, i found him\nso now it wants a new one. it tried my voice on me\n\nit isnt clever yet. it copies. it doesnt think\n\nit wants something to think with', '', () => { S.hasCam = true; hint('CLICK — night vision, on Tariq’s camera.', 7); say(['Bin the phone, Min.'], 'DEV'); o.on = false; S.target = null; after(4, () => { if (S.step === 4) go(5); }); });
    if (id === 'dev') {
      if (Dv.mode === 'held') { Dv.mode = 'follow'; A.squelch(0.8); tendrils.forEach(m => m.visible = false); o.on = false; say(['It had my ankle. It had my ANKLE.', 'The phone brought us in here. Chalk. We follow the chalk.'], 'DEV'); return; }
      Dv.mode = 'follow'; o.on = false; A.thump(0.6); say(['…that wasn’t her. It did her voice. It did her voice exactly.'], 'DEV'); say(['It copies. Tariq wrote that. It copies.'], ''); return after(5, () => { if (S.step === 5) go(6); });
    }
  }
  function trap() { S.F.trap = true; Dv.mode = 'held'; Dv.x = c(24); Dv.z = c(26); tendrils.forEach(m => m.visible = true); A.sting(true); A.squelch(1); say(['MIN! MINA!'], 'DEV'); Dv.int.label = 'PULL HIM OUT'; Dv.int.hold = 1.6; Dv.int.on = true; objective('got one', TXT); }
  function lost() { S.mode = 'dead'; A.scream(0.9, 0); unlockPtr(); card('HE WENT IN', 'IT ONLY NEEDED ONE OF YOU.', () => { Dv.x = c(30.5); Dv.z = c(14.5); P.x = c(25); P.z = c(16.8); look(-1.57, 0); Dv.int.on = true; Dv.mode = 'lured'; }); }
  function meet() {
    S.F.met = true; S.mode = 'scene'; for (const k in K) K[k] = false; setNVq(false); A.sting(true); look(Math.atan2(-(cousin.position.x - P.x), -(cousin.position.z - P.z)), -0.05); S.line = true; A.grind(0.2);
    say(['Min. You came. It said you would. I told it you wouldn’t.'], 'TARIQ');
    say(['It doesn’t hurt. That’s the worst bit. It’s using my head to think with.'], 'TARIQ');
    say(['short', 'I was copying. Now I am working it out. Doors. Locks. Names. Mina. Devan.'], 'THE LINE');
    say(['It knows the doors now, because I know them. GO. Follow my chalk. Don’t read anything it sends you.'], 'TARIQ');
    after(26, () => { say(['two more'], 'THE LINE'); S.mode = 'play'; escape(); });
  }
  function escape() {
    go(7); Cr.on = true; Cr.x = M.hopper.x - 1; Cr.z = M.hopper.z; Cr.grace = 4.4; Cr.mesh.visible = true; patches.forEach(m => m.visible = true); A.powerDown();
    for (const id of ['render', 'recep', 'entry']) { const d = M.doors.find(d => d.id === id); d.open = d.want = 0; d.held = true; d.int.hold = 1.1; }
    A.bang(1, 0); hint('SHIFT — run. It is holding the doors: HOLD E to force them.', 8);
    for (const m of furnaceMesh.userData.mats) m.uniforms.uEmis.value = 1.6;
  }
  function caught() { S.mode = 'dead'; A.squelch(1); A.scream(0.8, 0); unlockPtr(); card('TWO MORE', 'IT HAS THREE TO THINK WITH NOW.', () => { P.x = c(39.4); P.z = c(36.5); look(1.57, 0); P.stam = 100; Dv.x = c(39.4); Dv.z = c(37.4); escape(); }); }
  function ending() {
    S.mode = 'end'; store.set('gross.ending', 'out'); A.grind(0); unlockPtr(); Cr.on = false;
    $('endH').textContent = 'GROSS WEIGHT';
    $('endTxt').innerHTML = 'You do not stop until the estate. Dev is sick in the road. Neither of you says his name.<br><br>Behind you every window in the plant has gone red, the way a hand goes red held over a torch.<br><br>The builders come on Monday. Nobody stops them. Nobody would believe two kids.<br><br>It was never short of meat. It was short of something to think with.<br><br><span style="color:#c83a30">It is not short any more. The decline timeline ends in TARE.</span>';
    $('end').classList.add('show');
  }

  // ---------- Dev and the thing ----------
  const dP = new Int16Array(W * H), dF = new Int16Array(W * H), dC = new Int16Array(W * H), q = new Int32Array(W * H), N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  function bfs(tx, tz, d) { d.fill(-1); if (!M.inb(tx, tz)) return; let h = 0, t = 0; const s = tz * W + tx; d[s] = 0; q[t++] = s; while (h < t) { const i = q[h++], x = i % W, z = (i / W) | 0; for (const [ax, az] of N4) { const nx = x + ax, nz = z + az; if (!M.inb(nx, nz)) continue; const j = nz * W + nx; if (d[j] < 0 && HW.aiPass(nx, nz)) { d[j] = d[i] + 1; q[t++] = j; } } } }
  function stepTo(e, d, stopAt) { const tx = tileOf(e.x), tz = tileOf(e.z), here = d[tz * W + tx]; if (here >= 0 && here <= stopAt) { e.nx = e.x; e.nz = e.z; return here; } for (const [ax, az] of N4) { const j = (tz + az) * W + tx + ax; if (M.inb(tx + ax, tz + az) && d[j] >= 0 && (here < 0 || d[j] < here)) { e.nx = c(tx + ax); e.nz = c(tz + az); break; } } return here; }
  function moveE(e, spd, dt) { const mx = e.nx - e.x, mz = e.nz - e.z, ml = Math.hypot(mx, mz); if (ml > 0.05) { const st = Math.min(ml, spd * dt); e.x += mx / ml * st; e.z += mz / ml * st; e.yaw = Math.atan2(mx, mz); return spd; } return 0; }
  function openFor(e) { const dr = M.doorAt[M.idx(tileOf(e.nx), tileOf(e.nz))]; if (dr && dr.open < 1 && !dr.locked && !(dr.held && e === Dv)) { dr.open = dr.want = 1; } }
  function updDev(dt) {
    let spd = 0;
    if (Dv.mode === 'follow') { Dv.thinkT -= dt; if (Dv.thinkT <= 0) { Dv.thinkT = 0.2; bfs(tileOf(P.x), tileOf(P.z), dF); stepTo(Dv, dF, 1); } spd = moveE(Dv, P.run ? 4.9 : 3.4, dt); openFor(Dv); if (Math.hypot(P.x - Dv.x, P.z - Dv.z) > 14 && !M.losTiles(P.x, P.z, Dv.x, Dv.z)) { Dv.x = P.x; Dv.z = P.z; } }
    else if (Dv.mode === 'lured') { Dv.thinkT -= dt; if (Dv.thinkT <= 0) { Dv.thinkT = 0.3; bfs(36, 18, dF); if (stepTo(Dv, dF, 0) === 0) return lost(); } spd = moveE(Dv, 1.5, dt); openFor(Dv); Dv.int.x = Dv.x; Dv.int.z = Dv.z; }
    else { Dv.int.x = Dv.x; Dv.int.z = Dv.z; }
    const r = Dv.rig; r.root.position.set(Dv.x, 0, Dv.z); if (!spd && Dv.mode === 'follow') Dv.yaw = Math.atan2(P.x - Dv.x, P.z - Dv.z); r.root.rotation.y = Dv.yaw; r.pose(dt, spd, Dv.mode, S.t);
    const a = HW.ambAt(Dv.x, Dv.z); r.mat.uniforms.uAmb.value.set(a[0] + 0.05, a[1] + 0.05, a[2] + 0.05);
  }
  function updCrawler(dt) {
    if (!Cr.on) return; Cr.t += dt; if (Math.hypot(P.x - Cr.x, P.z - Cr.z) < 1.0) return caught();
    if ((Cr.grace -= dt) <= 0) { Cr.thinkT -= dt; if (Cr.thinkT <= 0) { Cr.thinkT = 0.25; bfs(tileOf(P.x), tileOf(P.z), dC); if (stepTo(Cr, dC, 0) === 0) { Cr.nx = P.x; Cr.nz = P.z; } } moveE(Cr, 3.85, dt); openFor(Cr); Cr.sT = (Cr.sT || 0) - dt; if (Cr.sT <= 0) { Cr.sT = 0.3; const pn = pan(Cr.x, Cr.z); A.squelch(0.5 * pn.gain * pn.gain); } }
    const m = Cr.mesh, w = Math.sin(Cr.t * 9); m.position.set(Cr.x, Math.abs(w) * 0.06, Cr.z); m.rotation.y = Cr.yaw + Math.PI; m.scale.set(0.46 + w * 0.04, 0.46 - w * 0.05, 0.46);
    const a = HW.ambAt(Cr.x, Cr.z); m.material.uniforms.uAmb.value.set(0.07 + a[0], 0.02 + a[1], 0.02 + a[2]);
  }

  // ---------- player ----------
  function pickInt() {
    let best = null, bs = 1e9; const fx = -Math.sin(P.yaw), fz = -Math.cos(P.yaw);
    for (const o of M.INT) { if (!o.on) continue; const dx = o.x - P.x, dz = o.z - P.z, d = Math.hypot(dx, dz); if (d > o.r) continue; const dot = (dx * fx + dz * fz) / (d + 1e-4); if (d > 0.55 && dot < 0.5) continue; if (!o.door && !M.losTiles(P.x, P.z, o.x, o.z)) continue; const sc = d - dot * 0.9 + (o.door ? 0.35 : 0); if (sc < bs) { bs = sc; best = o; } }
    return best;
  }
  function updInteract(dt) {
    const pr = $('prompt'), o = pickInt(); if (o !== S.cur) { S.cur = o; S.holdT = 0; }
    if (!o) { pr.style.display = 'none'; return; }
    if (o.door) o.label = o.door.locked ? 'TRY DOOR' : o.door.held ? 'FORCE THE DOOR' : o.door.want ? 'CLOSE' : 'OPEN';
    pr.style.display = 'block'; pr.children[1].textContent = (o.hold ? 'HOLD — ' : '') + o.label; const bar = pr.children[2];
    if (o.hold) { bar.style.display = 'block'; if (K.KeyE) { S.holdT += dt; if (S.holdT >= o.hold) { S.holdT = 0; K.KeyE = false; useInt(o); return; } } else S.holdT = Math.max(0, S.holdT - dt * 2); bar.firstChild.style.width = (100 * S.holdT / o.hold) + '%'; } else bar.style.display = 'none';
  }
  function updPlayer(dt) {
    if (K.ArrowLeft) P.tyaw += dt * 2.2; if (K.ArrowRight) P.tyaw -= dt * 2.2;
    if (S.nolock && S.mIn && Math.abs(S.mx) > 0.8 && document.pointerLockElement !== $('view')) P.tyaw -= Math.sign(S.mx) * (Math.abs(S.mx) - 0.8) / 0.2 * 2.6 * dt;
    const k = Math.min(1, dt * 20); P.yaw += (P.tyaw - P.yaw) * k; P.pitch += (P.tpitch - P.pitch) * k;
    let mx = 0, mz = 0; if (K.KeyW) mz += 1; if (K.KeyS) mz -= 1; if (K.KeyD) mx += 1; if (K.KeyA) mx -= 1;
    const run = P.run = !!(K.ShiftLeft || K.ShiftRight) && mz > 0 && !P.exhaust; let sp = run ? 4.8 : 3.1; if (P.slowT > 0) { P.slowT -= dt; sp *= 0.4; }
    const fx = -Math.sin(P.yaw), fz = -Math.cos(P.yaw), rx = Math.cos(P.yaw), rz = -Math.sin(P.yaw);
    let tx = fx * mz + rx * mx, tz = fz * mz + rz * mx; const tl = Math.hypot(tx, tz); if (tl > 0) { tx = tx / tl * sp; tz = tz / tl * sp; }
    P.vx += (tx - P.vx) * Math.min(1, dt * 10); P.vz += (tz - P.vz) * Math.min(1, dt * 10);
    const ox = P.x, oz = P.z, r = HW.collide(P.x + P.vx * dt, P.z + P.vz * dt, 0.25); P.x = r[0]; P.z = r[1];
    const moved = Math.hypot(P.x - ox, P.z - oz); P.speed = moved / dt;
    if (run && P.speed > 2) { P.stam -= 12 * dt; P.regenT = 1.1; if (P.stam <= 0) { P.stam = 0; P.exhaust = true; } } else { P.regenT -= dt; if (P.regenT <= 0) P.stam = Math.min(100, P.stam + 12 * dt); if (P.stam > 30) P.exhaust = false; }
    P.stepAcc += moved; if (P.stepAcc > (run ? 0.95 : 0.7)) { P.stepAcc = 0; const Z = zoneAt(P.x, P.z); A.step(Z ? Z.step : 'conc', run ? 0.24 : 0.12, 0); }
    P.bob += moved * 7;
    const st = $('stam'); st.style.opacity = P.stam < 99 ? 0.8 : 0; st.firstChild.style.width = P.stam + '%';
    if (S.nv) { S.nvB -= 7 * dt; if (S.nvB <= 0) { S.nvB = 0; setNV(false); S.nvLock = true; } } else { S.nvB = Math.min(100, S.nvB + 7 * dt); if (S.nvB > 25) S.nvLock = false; }
    const segs = $('batt').children, n = Math.ceil(S.nvB / 20); for (let i = 0; i < 5; i++) segs[i].className = i < n ? '' : 'off'; $('batt').style.opacity = S.hasCam ? 0.85 : 0;
    // story triggers
    const Z = zoneAt(P.x, P.z), zn = Z && Z.name;
    if (S.step === 0 && zn === 'reception') { A.phone(10); go(1); }
    if (S.step === 4 && zn === 'cutting' && !S.F.trap) trap();
    if (S.step === 6 && !S.F.met && zn === 'render' && tileOf(P.x) >= 38 && tileOf(P.z) >= 35) meet();
    if (S.step === 7) { for (const m of patches) if (Math.hypot(P.x - m.position.x, P.z - m.position.z) < 0.75 && P.slowT <= 0) { P.slowT = 1.3; A.squelch(0.9); hint('It has your foot. Keep moving.', 2); } if (zn === 'yard' && tileOf(P.z) >= 38) ending(); }
  }
  function setNV(on) { if (!S.hasCam) return; if (on && (S.nvLock || S.nvB <= 2)) { A.dry(); return; } setNVq(on); A.click(); }
  function setNVq(on) { S.nv = on; $('nv').style.display = on ? 'block' : 'none'; }
  function updCrumbs(dt) {
    S.crT -= dt;
    if (S.crT <= 0) { S.crT = 0.5; S.trail = []; if (S.target) { bfs(S.target[0], S.target[1], dP); let i = tileOf(P.z) * W + tileOf(P.x); for (let s = 0; s < 8 && dP[i] > 0; s++) { const x = i % W, z = (i / W) | 0; for (const [ax, az] of N4) { const j = (z + az) * W + x + ax; if (M.inb(x + ax, z + az) && dP[j] === dP[i] - 1) { i = j; break; } } if (s > 0) S.trail.push(i); } } }
    for (let i = 0; i < crumbs.length; i++) { const g = crumbs[i], t = S.trail[i]; if (t === undefined) { g.visible = false; continue; } g.visible = true; g.position.set(c(t % W), 0, c((t / W) | 0)); for (const m of g.userData.mats) { m.uniforms.uEmis.value = 0.45; m.uniforms.uAmb.value.set(0.1, 0.1, 0.1); } }
  }
  function updWorld(dt) {
    const br = 1 + Math.sin(S.t * 2.2) * 0.05;
    for (const m of lockMeat.concat(tendrils, patches)) if (m.visible) { m.scale.y = m.scale.x * br; m.material.uniforms.uAmb.value.set(S.nv ? 0.5 : 0.1, 0.03, 0.03); }
    tendrils.forEach((m, i) => { if (m.visible) m.rotation.x = 0.2 + Math.sin(S.t * 5 + i) * 0.25; });
    cousin.scale.set(1.15 * br, 1.15 / br, 1.15 * br); cousin.material.uniforms.uAmb.value.set(0.22, 0.12, 0.1);
    for (const m of chalk) { m.rotation.y = Math.atan2(P.x - m.position.x, P.z - m.position.z); const a = HW.ambAt(m.position.x, m.position.z); m.material.uniforms.uAmb.value.set(a[0] + 0.05, a[1] + 0.05, a[2] + 0.05); }
    for (const d of M.doors) { if (d.open !== d.want) { const dl = d.want - d.open, st = 2.4 * dt; d.open = Math.abs(dl) <= st ? d.want : d.open + Math.sign(dl) * st; } if (d.kind === 'gate') d.mesh.position.y = d.open * 1.95; else d.mesh.rotation.y = (d.ns ? -1 : 1) * d.open * 1.72; const a = HW.ambAt(d.wx, d.wz); HW.setAmb(d.mesh, a[0], a[1], a[2]); }
  }
  function runTimers(dt) { for (let i = S.timers.length - 1; i >= 0; i--) { const t = S.timers[i]; t.t -= dt; if (t.t <= 0) { S.timers.splice(i, 1); t.fn(); } } }
  function update(dt) { S.t += dt; runTimers(dt); if (S.mode !== 'play') return; updPlayer(dt); if (S.mode !== 'play') return; updInteract(dt); updDev(dt); if (S.mode !== 'play') return; updCrawler(dt); updSubs(dt); updCrumbs(dt); updWorld(dt); S.fade = Math.min(1, S.fade + dt * 0.6); }
  function scene(dt) { S.t += dt; runTimers(dt); updSubs(dt); updWorld(dt); Dv.rig.pose(dt, 0, 'follow', S.t); $('prompt').style.display = 'none'; const k = Math.min(1, dt * 6); P.yaw += (P.tyaw - P.yaw) * k; P.pitch += (P.tpitch - P.pitch) * k; P.speed = 0; }
  function common(dt) {
    U.uTime.value += dt; const cam = HW.camera;
    cam.position.set(P.x, P.eye + Math.sin(P.bob) * 0.03 * clamp(P.speed / 3, 0, 1), P.z); cam.rotation.set(P.pitch, P.yaw, Math.sin(P.bob * 0.5) * 0.012 + Math.sin(S.t * 0.9) * 0.006);
    U.uPower.value = 0; U.uFlI.value += (((P.flash && !S.nv) ? 1.2 : 0) - U.uFlI.value) * Math.min(1, dt * 20);
    const cp = Math.cos(P.pitch); P.fd.set(-Math.sin(P.yaw) * cp, Math.sin(P.pitch), -Math.cos(P.yaw) * cp); U.uFlDir.value.copy(P.fd); U.uFlPos.value.set(P.x, P.eye - 0.1, P.z);
    U.uEye.value += ((S.nv ? 44 : 1.0) - U.uEye.value) * Math.min(1, dt * 8);
    const Z = zoneAt(P.x, P.z), out = Z && Z.out; U.uFogFar.value += ((out ? 28 : S.nv ? 22 : 16) - U.uFogFar.value) * dt * 2;
    const f = S.line ? 1.2 + Math.sin(S.t * 11) * 0.2 : 0; U.uDynPos.value[1].set(M.hopper.x - 1.4, 1.5, M.hopper.z + 0.6); U.uDynCol.value[1].set(f * 1.5, f * 0.5, f * 0.12); U.uDynCol.value[0].set(0, 0, 0);
    if (S.line) { grinder.userData.augerA.rotation.x += 2.2 * dt; grinder.userData.augerB.rotation.x -= 2.2 * dt; }
    grinder.userData.m.uniforms.uAmb.value.set(0.03 + f * 0.1, 0.02, 0.02);
    if (S.white > 0) S.white -= dt * 3;
    const fear = Cr.on ? clamp(1 - Math.hypot(P.x - Cr.x, P.z - Cr.z) / 12, 0, 1) : 0;
    PU.uFade.value = S.fade * (1 + Math.max(0, S.white) * 2.5); PU.uIns.value = 0.04 + S.step * 0.04; PU.uChase.value = Cr.on ? 0.5 : S.mode === 'scene' ? 0.25 : 0; PU.uPulse.value = 0.5 + 0.5 * Math.sin(S.t * 6); PU.uCold.value = S.nv ? 0 : 0.3; PU.uFlash.value = 0;
    $('rec').textContent = S.hasCam ? 'REC ●  ' + new Date(1000 * (75600 + S.t)).toISOString().substr(11, 8) : '';
    A.update(dt, { power: 0, outdoor: out, cold: Z && Z.cold, ins: 0.1 + S.step * 0.08, fear, chase: Cr.on ? 0.7 : 0, scrape: 0, scrapePan: 0, tired: clamp(1 - P.stam / 60, 0, 1), dead: S.mode === 'title' || S.mode === 'end' || S.mode === 'dead' });
  }
  function tick(dt) { if (S.mode === 'play') update(dt); else if (S.mode === 'scene') scene(dt); if (S.mode !== 'load') common(dt); }
  let last = 0;
  function frame(now) { requestAnimationFrame(frame); const dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now; tick(dt); HW.render(); }
  HW.step = (sec, h) => { h = h || 1 / 30; for (let t = 0; t < sec; t += h) tick(h); HW.render(); return S.mode; };

  function lockPtr() { const cv = $('view'); try { const p = cv.requestPointerLock && cv.requestPointerLock(); if (p && p.catch) p.catch(() => { S.nolock = true; }); } catch (e) { S.nolock = true; } }
  function unlockPtr() { try { if (document.pointerLockElement) document.exitPointerLock(); } catch (e) { } }
  function pause(on) { if (on && S.mode === 'play') { S.mode = 'pause'; $('pause').classList.add('show'); unlockPtr(); } else if (!on && S.mode === 'pause') { $('pause').classList.remove('show'); S.mode = 'play'; lockPtr(); } }
  function begin() {
    S.F = {}; S.timers = []; S.subQ = []; S.subT = 0; $('sub').innerHTML = ''; S.nvB = 100; S.hasCam = false; setNVq(false); S.line = false; A.grind(0); Cr.on = false; Cr.mesh.visible = false; P.slowT = 0;
    for (const m of lockMeat.concat(tendrils, patches)) m.visible = false; for (const m of furnaceMesh.userData.mats) m.uniforms.uEmis.value = 0;
    for (const d of M.doors) { d.open = 0; d.want = 0; d.held = false; d.int.hold = 0; }
    P.x = c(7); P.z = c(40.3); look(0, 0); P.vx = P.vz = 0; P.stam = 100; Dv.x = c(8); Dv.z = c(40.6); Dv.mode = 'follow'; Dv.int.label = 'GRAB DEV'; Dv.int.hold = 0.5; S.fade = 0; go(0);
    after(1.2, () => say(['Builders start Monday. After that it’s flats and nobody gets in.'], 'DEV'));
    after(5, () => say(['He said Thursday. He said if he wasn’t back, it’s the plant.'], ''));
    hint('MOUSE — look.  WASD — move.  SHIFT — run.  E — use.  F — torch.', 10);
  }
  function bind() {
    addEventListener('keydown', e => {
      if (e.code === 'Tab' || e.code === 'Space' || e.code.indexOf('Arrow') === 0) e.preventDefault(); if (e.repeat) return; K[e.code] = true;
      if (S.mode === 'paper') { if (e.code === 'KeyE' || e.code === 'Escape' || e.code === 'Space') { K.KeyE = false; closePaper(); } return; }
      if (S.mode === 'card' || S.mode === 'dead') { if (e.code === 'KeyE' || e.code === 'Space' || e.code === 'Enter') { K.KeyE = false; closeCard(); } return; }
      if (e.code === 'Escape') return pause(S.mode === 'play');
      if (S.mode !== 'play') return;
      if (e.code === 'KeyF') { P.flash = !P.flash; A.click(); }
      if (e.code === 'KeyV' || e.code === 'KeyQ') setNV(!S.nv);
      if (e.code === 'KeyE' && S.cur && !S.cur.hold) useInt(S.cur);
    });
    addEventListener('keyup', e => { K[e.code] = false; }); addEventListener('blur', () => { for (const k in K) K[k] = false; });
    document.addEventListener('mousemove', e => { const r = $('stage').getBoundingClientRect(); S.mx = clamp((e.clientX - r.left) / r.width * 2 - 1, -1, 1); S.mIn = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom; if (S.mode !== 'play') return; if (document.pointerLockElement !== $('view') && !S.nolock) return; P.tyaw -= e.movementX * 0.0023 * S.sens; P.tpitch = clamp(P.tpitch - e.movementY * 0.0023 * S.sens, -1.3, 1.3); });
    $('view').addEventListener('mousedown', () => { if (S.mode !== 'play') return; if (document.pointerLockElement !== $('view') && !S.nolock) { lockPtr(); return; } setNV(!S.nv); });
    $('nv').addEventListener('mousedown', () => { if (S.mode === 'play') setNV(!S.nv); });
    $('card').addEventListener('mousedown', closeCard);
    document.addEventListener('pointerlockchange', () => { if (document.pointerLockElement !== $('view') && S.mode === 'play' && !S.nolock) pause(true); });
    document.addEventListener('pointerlockerror', () => { S.nolock = true; });
    $('start').onclick = () => { A.init(); $('title').classList.remove('show'); card('TWO YEARS LATER', 'THE PLANT IS SOLD. THE FOREMAN IS DEAD. IT IS STILL IN THERE.', begin); };
    $('resume').onclick = () => pause(false);
    const toTitle = () => { for (const id of ['pause', 'end']) $(id).classList.remove('show'); $('title').classList.add('show'); S.mode = 'title'; A.grind(0); setNVq(false); };
    $('restart').onclick = toTitle; $('endBtn').onclick = toTitle;
    $('sens').oninput = e => { S.sens = +e.target.value; }; $('vol').oninput = e => A.setVol(+e.target.value);
  }
  addEventListener('load', () => {
    HW.initGfx($('view')); PU = HW.PU;
    HW.loadTextures(() => HW.loadModels(['grader', 'carcass', 'body', 'barrel', 'shotgun', 'grinder', 'cage', 'scale', 'cart', 'shrink', 'kid', 'cousin'], () => {
      HW.buildWorld(); M = HW.M; buildDynamic(); bind(); P.x = c(7); P.z = c(40.3); Dv.x = c(8); Dv.z = c(40.6); S.mode = 'title'; $('load').style.display = 'none'; requestAnimationFrame(frame);
    }));
  });
  HW.dbg = { S, P, K, Dv, Cr, go, begin() { for (const id of ['title', 'card', 'end', 'paper']) $(id).classList.remove('show'); S.mode = 'play'; begin(); }, setNV, meet, escape, tp(tx, tz, y) { P.x = c(tx); P.z = c(tz); if (y !== undefined) look(y, 0); Dv.x = P.x; Dv.z = P.z; }, look, state() { return { mode: S.mode, step: S.step, x: +(P.x / T).toFixed(1), z: +(P.z / T).toFixed(1), dev: [Dv.mode, +(Dv.x / T).toFixed(1), +(Dv.z / T).toFixed(1)], cr: Cr.on ? [+(Cr.x / T).toFixed(1), +(Cr.z / T).toFixed(1)] : null, cur: S.cur && (S.cur.id + (S.cur.door ? ':' + S.cur.door.id : '')), target: S.target }; } };
})();
