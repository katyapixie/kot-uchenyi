/* Сцена, вариант 2: высокая крона с желудями, пряди мха, спиральная цепь, кот ходит туда-обратно.
   Ширина сцены подстраивается под экран: высота всегда 640 единиц, дерево по центру. */
(() => {
  const NS = 'http://www.w3.org/2000/svg';
  const svg = document.getElementById('scene'), cb = document.getElementById('back'), cf = document.getElementById('front');
  const $ = id => document.getElementById(id);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const E = (t, a, p) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); p.appendChild(e); return e; };
  const f = n => n.toFixed(1);
  let sd = 73; const R = () => (sd = sd * 16807 % 2147483647) / 2147483647;
  const leafD = (x, y, len, wid, ang) => { const dx = Math.cos(ang), dy = Math.sin(ang), nx = dy, ny = -dx, tx = x + dx * len, ty = y + dy * len, mx = x + dx * len * .45, my = y + dy * len * .45; return `M${f(x)},${f(y)}Q${f(mx + nx * wid)},${f(my + ny * wid)} ${f(tx)},${f(ty)}Q${f(mx - nx * wid)},${f(my - ny * wid)} ${f(x)},${f(y)}Z`; };
  const circD = (x, y, r) => `M${f(x - r)},${f(y)}a${f(r)},${f(r)} 0 1,0 ${f(2 * r)},0a${f(r)},${f(r)} 0 1,0 ${f(-2 * r)},0Z`;
  const blade = (x, b, h, lean, w) => `M${f(x - w)},${f(b + 8)}Q${f(x - w * .5 + lean * .12)},${f(b - h * .45)} ${f(x + lean)},${f(b - h)}Q${f(x + w * .5 + lean * .12)},${f(b - h * .45)} ${f(x + w)},${f(b + 8)}Z`;
  const VH = 640, hw = y => y < 450 ? 84 + 8 * (y - 200) / 250 : 92 + (y - 450) ** 2 * .0028;
  const y0 = 170, y1 = 590, T = 6 * Math.PI, ee = 18;
  let W = 360, cx = 180, CW = 240;
  const edge = x => 222 + 42 * Math.sqrt(Math.max(0, 1 - ((x - cx) / CW) ** 2));
  const inCrown = (x, y, m) => y < edge(x) - m;
  const P = t => { const yb = y0 + (y1 - y0) * t / T, r = hw(yb) + 4, th = t + Math.PI; return { x: cx + r * Math.sin(th), y: yb + ee * Math.cos(th), z: Math.cos(th), r }; };
  const CAT = `<ellipse cx="2" cy="-34" rx="44" ry="36" fill="transparent"/><g class="tl"><path d="M-26,-22 C-46,-22 -58,-42 -52,-62 C-49,-72 -40,-76 -35,-72 C-42,-64 -44,-52 -38,-42 C-33,-34 -25,-31 -17,-31 Z" fill="#090d1d" stroke="#3a5aa0" stroke-width="1.2"/></g><rect class="lg" x="-22" y="-17" width="8" height="17" rx="4" fill="#090d1d"/><rect class="lg" x="14" y="-17" width="8" height="17" rx="4" fill="#090d1d"/><path d="M-28,-20 C-30,-34 -14,-41 4,-40 C20,-39 32,-34 32,-22 C32,-14 24,-10 14,-10 L-18,-10 C-26,-11 -28,-15 -28,-20 Z" fill="#0b1022" stroke="#3a5aa0" stroke-width="1.2"/><path d="M14,-38 C20,-30 18,-20 24,-14 C28,-20 29,-30 32,-33 C28,-39 20,-41 14,-38 Z" fill="#3b2c28"/><rect class="lg" x="-14" y="-17" width="8" height="17" rx="4" fill="#141a33"/><rect class="lg" x="22" y="-17" width="8" height="17" rx="4" fill="#141a33"/><g class="hd"><path d="M-13,-6 L-11,-27 L-1,-13 Z M13,-6 L11,-27 L1,-13 Z" fill="#0b1022" stroke="#3a5aa0" stroke-width="1"/><path d="M-10,-10 L-9.4,-21 L-4,-13 Z M10,-10 L9.4,-21 L4,-13 Z" fill="#6a2a38"/><path d="M-15,0 C-16,-10 -8,-14 0,-14 C8,-14 16,-10 15,0 C18,4 15,7 17,10 C12,10 11,14 7,14 C4,17 -4,17 -7,14 C-11,14 -12,10 -17,10 C-15,7 -18,4 -15,0 Z" fill="#0b1022" stroke="#3a5aa0" stroke-width="1"/><g class="eye"><ellipse cx="-5.5" cy="-2" rx="4.2" ry="3.8" fill="#c4dc72" stroke="#06132f" stroke-width=".8"/><ellipse cx="-5.5" cy="-2" rx=".9" ry="3.1" fill="#06080c"/><circle cx="-7" cy="-3.3" r="1" fill="#fff"/></g><path d="M3,-2 Q6.5,.4 10,-2" stroke="#5a78b8" stroke-width="1.2" fill="none" stroke-linecap="round"/><path d="M-1.5,4.6 L1.5,4.6 L0,6.5 Z" fill="#5a78b8"/><path d="M-4,7 Q-14,5 -25,7 M-4,8 Q-14,10 -23,13 M4,7 Q14,5 25,7 M4,8 Q14,10 23,13" stroke="#e8f2ff" stroke-opacity=".6" stroke-width=".6" fill="none"/></g>`;
  const LET = 'ãçéõáêóâàú';

  const cat = $('cat'), fx = $('fx');
  const bubble = $('bubble'), bBox = $('bubbleBox'), bPt = $('bubblePt'), bRu = $('bubbleRu');
  bubble.style.transition = 'opacity .45s';
  let head, tail, eye, legs, strands = [], spots = [], motes = [], flies = [], mist = [], fg = null;
  let lit = 0, shownLit = -1;
  const legX = [-18, 18, -10, 26], legS = [1, -1, -1, 1];

  /* ---------- построение сцены под текущий размер экрана ---------- */
  function build() {
    W = Math.max(280, Math.min(3200, VH * innerWidth / Math.max(1, innerHeight)));
    cx = W / 2; CW = Math.max(240, W * .62);
    svg.setAttribute('viewBox', `0 0 ${f(W)} ${VH}`);
    sd = 73;
    for (const id of ['sTrunk', 'sChain', 'sStrands', 'sCrown', 'sAcorns', 'sGrass']) $(id).innerHTML = '';
    fx.innerHTML = '';
    const gr = $('gndRect'); gr.setAttribute('x', -60); gr.setAttribute('width', W + 120);
    const k = (W + 120) / 480;

    const poly = s => { const a = [], b = []; for (let y = 150; y <= 700; y += 10) { a.push(`${f(cx - hw(y) * s)},${y}`); b.unshift(`${f(cx + hw(y) * s)},${y}`); } return 'M' + a.concat(b).join(' L') + 'Z'; };
    const tg = $('sTrunk');
    [[1, '#091d48'], [.74, '#0e2960'], [.44, '#133575']].forEach(([s, c]) => E('path', { d: poly(s), fill: c }, tg));
    for (let i = 0; i < 16; i++) { const x = cx - 80 + i * 10.5 + R() * 4; let d = `M${f(x)},160`; for (let y = 210; y <= 600; y += 50) d += ` Q${f(x + (R() - .5) * 12)},${y - 25} ${f(x + (R() - .5) * 8)},${y}`; E('path', { d, stroke: '#2a5aa6', 'stroke-width': .8, fill: 'none', opacity: f(.15 + R() * .2) }, tg); }

    const ch = $('sChain');
    for (let t = .01, i = 0; t < T; i++) {
      const p = P(t), dt = 26 / Math.sqrt(p.r * p.r + ((y1 - y0) / T) ** 2);
      if (p.z > .03 && p.y > edge(p.x) + 6 && p.y < 556) {
        const a = P(t + dt * .5), b = P(t - dt * .5), ang = Math.atan2(a.y - b.y, a.x - b.x) * 57.3, len = Math.hypot(a.x - b.x, a.y - b.y);
        const g = E('g', { transform: `translate(${f(p.x)},${f(p.y)}) rotate(${f(ang)})`, opacity: f(.55 + .45 * p.z) }, ch);
        if (i % 2 === 0) {
          E('ellipse', { cx: 2, cy: 3, rx: len * .66, ry: 9, fill: 'none', stroke: '#030a1e', 'stroke-width': 6 }, g);
          E('ellipse', { rx: len * .66, ry: 9, fill: 'none', stroke: p.z > .6 ? '#f0bd55' : '#c8913a', 'stroke-width': 5 }, g);
          E('ellipse', { rx: len * .66, ry: 9, fill: 'none', stroke: '#ffe2a0', 'stroke-width': 1, 'stroke-dasharray': `${f(len * .8)} ${f(len * 3)}`, 'stroke-dashoffset': f(len * .2) }, g);
        } else {
          E('rect', { x: -len * .7 + 2, y: -1, width: len * 1.4, height: 7, rx: 3.5, fill: '#030a1e' }, g);
          E('rect', { x: -len * .7, y: -3.5, width: len * 1.4, height: 7, rx: 3.5, fill: p.z > .6 ? '#e0a940' : '#b07c2c' }, g);
          E('rect', { x: -len * .55, y: -2.2, width: len * 1.1, height: 1.4, rx: .7, fill: '#ffe2a0', opacity: .8 }, g);
        }
      }
      t += dt;
    }

    const cr = $('sCrown');
    let base = `M-80,-80 L${f(W + 80)},-80`; for (let x = W + 80; x >= -80; x -= 20) base += ` L${f(x)},${f(edge(Math.max(-40, Math.min(W + 40, x))) - 22)}`;
    E('path', { d: base + 'Z', fill: '#0a1a42' }, cr);
    [['#071535', 150, 44, -8], ['#0b1c46', 170, 36, 0], ['#0f2452', 160, 30, 6], ['#132c60', 130, 24, 10], ['#183670', 96, 18, 14], ['#21477f', 68, 12, 18]].forEach(([col, n, r, m]) => {
      let d = ''; const N = Math.round(n * k);
      for (let i = 0, q = 0; i < N && q < N * 60; q++) {
        const x = R() * (W + 140) - 70, y = -70 + R() * 340; if (!inCrown(x, y, m)) continue;
        const rr = r * (.6 + R() * .6); d += circD(x, y, rr * .55);
        for (let j = 0; j < 9; j++) { const a = R() * 6.283, dd = rr * (.45 + R() * .4), bx = x + Math.cos(a) * dd, by = y + Math.sin(a) * dd * .8; d += leafD(bx, by, rr * .5 * (.7 + R() * .6), rr * .13, Math.atan2(Math.sin(a) + .6, Math.cos(a)) + (R() - .5) * .6); }
        i++;
      }
      E('path', { d, fill: col }, cr);
    });
    let hl = ''; for (let i = 0; i < 260 * k; i++) { const x = R() * (W + 40) - 20, y = -10 + R() * 280; if (!inCrown(x, y, 6)) continue; hl += leafD(x, y, 5 + R() * 7, 1.6 + R(), -2.2 + R() * 1.2); }
    E('path', { d: hl, fill: '#2f5f9e', opacity: .5 }, cr);
    for (let i = 0; i < 36 * k; i++) {
      let x, y, q = 0; do { x = R() * W; y = R() * 250; } while (!inCrown(x, y, 16) && ++q < 50);
      const c = E('circle', { cx: f(x), cy: f(y), r: f(.9 + R() * 1.4), fill: '#9ff0ff', opacity: .4 }, cr);
      if (!reduce) E('animate', { attributeName: 'opacity', values: '.12;.8;.12', dur: f(3 + R() * 4) + 's', begin: '-' + f(R() * 5) + 's', repeatCount: 'indefinite' }, c);
    }

    const sg = $('sStrands'); strands = [];
    for (let x = -14; x <= W + 14; x += 9 + R() * 6) {
      const over = Math.abs(x - cx) < 100, len = over ? 12 + R() * 18 : 60 + R() * 90 + R() * 50, ay = edge(x) - 14;
      const g = E('g', {}, sg); let d = ''; const n = Math.max(4, Math.round(len / 7));
      for (let i = 0; i < n; i++) { const u = i / n, y = ay + u * len, xx = x + Math.sin(u * 3 + x) * 3, sz = 7 * (1 - u * .6); d += leafD(xx, y, sz, sz * .32, Math.PI / 2 + .9) + leafD(xx, y + 2, sz, sz * .32, Math.PI / 2 - .9); }
      d += `M${f(x)},${f(ay)}L${f(x + Math.sin(3 + x) * 3)},${f(ay + len)}`;
      E('path', { d, fill: R() < .5 ? '#0c2250' : '#11295c', stroke: '#0c2250', 'stroke-width': .8 }, g);
      strands.push({ g, ax: x, ay, ph: R() * 6.3, amp: over ? 1 : 2 + R() * 2.2 });
    }

    spots = [];
    for (let row = 0; row < 5; row++) for (let x = 30 + (row % 2 ? 25 : 0); x < W - 18; x += 50) {
      const xx = x + (R() - .5) * 18, y = 92 + row * 38 + (R() - .5) * 14;
      if (xx > 18 && xx < W - 18 && inCrown(xx, y, 20)) spots.push([xx, y]);
    }
    for (let i = spots.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [spots[i], spots[j]] = [spots[j], spots[i]]; }
    shownLit = -1; drawAcorns(false);

    const gg = $('sGrass');
    ['#081a42', '#091d47', '#0a204c', '#0c2451', '#0d2756', '#0f2a5b', '#102d60', '#123064', '#133368'].forEach((col, ri) => {
      const b0 = 588 + ri * 12; let d = ''; const n = Math.round((90 + ri * 9) * k);
      for (let i = 0; i < n; i++) {
        const x = -60 + R() * (W + 120), near = Math.max(0, 1 - Math.abs(x - cx) / 150), b = b0 + (R() - .5) * 14;
        const h = (28 + R() * 58) * (1 - ri * .04) * (1 - .35 * near), lean = (R() - .5) * h * .75, w = 2.2 + R() * 2.8;
        d += blade(x, b, h, lean, w);
      }
      E('path', { d, fill: col }, gg);
      if (ri === 5) { let hd = ''; for (let i = 0; i < 64 * k; i++) { const x = -30 + R() * (W + 60), b = b0 + (R() - .5) * 14, h = 26 + R() * 44, lean = (R() - .5) * h * .8; hd += blade(x, b, h, lean, 1.3); } E('path', { d: hd, fill: '#2a5c9e', opacity: .45 }, gg); }
    });

    cat.innerHTML = CAT;
    head = cat.querySelector('.hd'); tail = cat.querySelector('.tl'); eye = cat.querySelector('.eye'); legs = [...cat.querySelectorAll('.lg')];

    const nm = Math.min(120, Math.round(46 * W / 360));
    motes = [...Array(nm)].map(() => ({ x: R() * W, y: R() * VH, r: 3 + R() * 8, v: 4 + R() * 12, ph: R() * 6.3, tw: .6 + R() * 1.5 }));
    flies = [...Array(Math.min(24, Math.round(9 * W / 360)))].map(() => ({ x: 30 + R() * (W - 60), y: 280 + R() * 300, ph: R() * 6.3, sp: .2 + R() * .4, r: 7 + R() * 7 }));
    mist = [[cx - 80, 548, .22], [cx + 90, 532, .2], [cx, 470, .1]].map(([x, y, a]) => ({ x, y, a, ph: R() * 6 }));
    size();
  }

  /* ---------- холсты: небо сзади, туман и передний план спереди ---------- */
  const bx = cb.getContext('2d'), fxc = cf.getContext('2d');
  const spr = col => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.22, col); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return c; };
  const dust = spr('rgba(140,225,255,.7)'), fly = spr('rgba(220,255,140,.75)');
  function fern(c, x, y, len, ang, side) {
    let px = x, py = y, a = ang; const n = 14, seg = len / n, pts = [];
    for (let i = 0; i <= n; i++) { pts.push([px, py]); px += Math.cos(a) * seg; py += Math.sin(a) * seg; a += side * .07 * (1 + i / n); }
    c.lineWidth = len * .03; c.beginPath(); pts.forEach(([u, v], i) => i ? c.lineTo(u, v) : c.moveTo(u, v)); c.stroke();
    for (let i = 2; i < n; i++) {
      const q = pts[i], r = pts[i + 1], da = Math.atan2(r[1] - q[1], r[0] - q[0]), ll = len * .22 * (1 - i / n * .75);
      for (const s of [-1, 1]) { const an = da + s * 1.05, dx = Math.cos(an), dy = Math.sin(an), nx = dy, ny = -dx, tx = q[0] + dx * ll, ty = q[1] + dy * ll, mx = q[0] + dx * ll * .45, my = q[1] + dy * ll * .45, w = ll * .22; c.beginPath(); c.moveTo(q[0], q[1]); c.quadraticCurveTo(mx + nx * w, my + ny * w, tx, ty); c.quadraticCurveTo(mx - nx * w, my - ny * w, q[0], q[1]); c.fill(); }
    }
  }
  function buildFg() {
    fg = document.createElement('canvas'); fg.width = cf.width; fg.height = cf.height;
    const c = fg.getContext('2d'); c.setTransform(cf.width / W, 0, 0, cf.height / VH, 0, 0);
    try { c.filter = 'blur(1.5px)'; } catch (e) { }
    const Rx = x => W - (360 - x);
    c.fillStyle = c.strokeStyle = '#020717';
    c.beginPath(); c.moveTo(-60, -10); c.lineTo(12, -10); c.bezierCurveTo(20, 200, 2, 420, 18, 560); c.bezierCurveTo(24, 610, 30, 650, 32, 700); c.lineTo(-60, 700); c.fill();
    c.beginPath(); c.moveTo(W + 60, -10); c.lineTo(Rx(352), -10); c.bezierCurveTo(Rx(346), 190, Rx(360), 420, Rx(344), 570); c.bezierCurveTo(Rx(340), 620, Rx(338), 660, Rx(336), 700); c.lineTo(W + 60, 700); c.fill();
    c.strokeStyle = 'rgba(110,160,255,.22)'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(12, -10); c.bezierCurveTo(20, 200, 2, 420, 18, 560); c.stroke();
    c.beginPath(); c.moveTo(Rx(352), -10); c.bezierCurveTo(Rx(346), 190, Rx(360), 420, Rx(344), 570); c.stroke();
    try { c.filter = 'blur(1.1px)'; } catch (e) { }
    c.fillStyle = c.strokeStyle = '#020614';
    fern(c, 26, 668, 250, -1.95, -1); fern(c, 72, 668, 125, -1.25, 1); fern(c, Rx(316), 668, 200, -1.2, 1); fern(c, Rx(350), 668, 105, -2.05, -1);
    let s2 = 9; const r2 = () => (s2 = s2 * 16807 % 2147483647) / 2147483647;
    c.strokeStyle = 'rgba(8,24,62,.75)'; c.lineWidth = 1.8;
    for (let i = 0; i < 28 * W / 360; i++) { const x = r2() * (W + 60) - 30, tip = 606 + 12 * Math.sin(x * .05) - r2() * 30; c.beginPath(); c.moveTo(x, 690); c.quadraticCurveTo(x + (r2() - .5) * 10, (690 + tip) / 2, x + (r2() - .5) * 18, tip); c.stroke(); }
  }
  function size() {
    const dpr = Math.min(2, devicePixelRatio || 1);
    for (const c of [cb, cf]) { c.width = Math.round(innerWidth * dpr); c.height = Math.round(innerHeight * dpr); }
    bx.setTransform(cb.width / W, 0, 0, cb.height / VH, 0, 0); fxc.setTransform(cf.width / W, 0, 0, cf.height / VH, 0, 0);
    buildFg();
  }

  /* ---------- жёлуди: горят по числу выученного ---------- */
  function acorn(x, y, on, pop) {
    const g = E('g', { transform: `translate(${f(x)},${f(y)})` }, $('sAcorns'));
    if (on) { E('circle', { cy: 3, r: 15, fill: '#ffd36b', opacity: .13 }, g); E('circle', { cy: 3, r: 8.5, fill: '#ffd36b', opacity: .24 }, g); }
    E('path', { d: 'M-2,-8 C-8,-12 -12,-9 -14,-5 C-10,-6 -6,-6 -2,-8 Z', fill: on ? '#1d4a7a' : '#0f2550' }, g);
    E('ellipse', { cy: 3, rx: 4.6, ry: 6.2, fill: on ? '#ffcf5a' : '#1c1a30', stroke: on ? '#fff1c4' : '#3e3a55', 'stroke-width': .7 }, g);
    if (on) E('ellipse', { cx: -1.5, cy: 1, rx: 1.3, ry: 2.3, fill: '#fff6d8', opacity: .8 }, g);
    E('path', { d: 'M-5.6,-1 C-5.6,-7.6 5.6,-7.6 5.6,-1 Q0,1 -5.6,-1 Z', fill: on ? '#9a6a26' : '#141226', stroke: on ? '#ffd98a' : '#3e3a55', 'stroke-width': .6 }, g);
    E('path', { d: 'M0,-6.5 L0,-10', stroke: on ? '#ffd98a' : '#3e3a55', 'stroke-width': 1 }, g);
    if (pop && !reduce) { let s = 2.6; const fn = () => { s += (1 - s) * .13; g.setAttribute('transform', `translate(${f(x)},${f(y)}) scale(${s.toFixed(3)})`); if (s > 1.01) requestAnimationFrame(fn); }; fn(); }
  }
  function drawAcorns(animate) {
    const n = Math.min(lit, spots.length);
    $('sAcorns').innerHTML = '';
    spots.forEach(([x, y], i) => acorn(x, y, i < n, animate && i >= shownLit && i < n && shownLit >= 0));
    shownLit = n;
  }

  /* ---------- облачко над котом ---------- */
  let bubbleT = 0, bubbleIdx = 0;
  function showBubble(pt, ru, secs, x, y) {
    bPt.textContent = pt; bRu.textContent = ru || '';
    const bxp = Math.max(95, Math.min(W - 95, x)), byp = Math.max(60, y);
    bPt.setAttribute('x', f(bxp)); bPt.setAttribute('y', f(byp)); bRu.setAttribute('x', f(bxp)); bRu.setAttribute('y', f(byp + 18));
    let w = 160; try { w = Math.max(bPt.getComputedTextLength(), bRu.getComputedTextLength()) + 30; } catch (e) { }
    bBox.setAttribute('x', f(bxp - w / 2)); bBox.setAttribute('y', f(byp - 22)); bBox.setAttribute('width', f(w)); bBox.setAttribute('height', ru ? 50 : 34);
    bubble.style.opacity = 1; bubbleT = secs || 4;
  }

  /* ---------- анимация ---------- */
  const parts = []; let stars = [], starT = 1.2, s = -1, dir = 1, pause = 1, gait = 0, time = 0, last = performance.now(), fxT = 0, held = false;
  let blinkAt = 2.5, blinkP = -1, catX = cx, catY = 400;
  function frame(now) {
    requestAnimationFrame(frame);
    if (!cb.width || !cb.height) return;
    const dt = Math.min(.05, (now - last) / 1000); last = now; time += dt;
    const g = bx.createRadialGradient(cx, 380, 10, cx, 380, Math.max(470, W * .7));
    g.addColorStop(0, '#2b6db8'); g.addColorStop(.45, '#103576'); g.addColorStop(1, '#061740');
    bx.globalCompositeOperation = 'source-over'; bx.globalAlpha = 1; bx.fillStyle = g; bx.fillRect(-40, -40, W + 80, VH + 80);
    bx.globalCompositeOperation = 'lighter';
    for (const m of motes) { if (!reduce) { m.y -= m.v * dt; m.x += Math.sin(time * .5 + m.ph) * 5 * dt; if (m.y < -10) { m.y = VH + 10; m.x = R() * W; } } bx.globalAlpha = .15 + .45 * (.5 + .5 * Math.sin(time * m.tw + m.ph)); bx.drawImage(dust, m.x - m.r, m.y - m.r, m.r * 2, m.r * 2); }
    if (!reduce) {
      starT -= dt;
      if (starT <= 0) { starT = 2 + R() * 3; const left = R() < .5, gapL = cx - 110, gapR = cx + 110; stars.push({ x: left ? 16 + R() * Math.max(10, gapL - 30) : gapR + R() * Math.max(10, W - gapR - 30), y: 250 + R() * 60, a: (left ? 100 + R() * 20 : 60 + R() * 20) * Math.PI / 180, l: 0 }); }
      for (let i = stars.length - 1; i >= 0; i--) {
        const st = stars[i]; st.l += dt; const k = st.l / .8, hx = st.x + Math.cos(st.a) * 240 * st.l, hy = st.y + Math.sin(st.a) * 240 * st.l;
        const gr = bx.createLinearGradient(hx, hy, hx - Math.cos(st.a) * 70, hy - Math.sin(st.a) * 70); gr.addColorStop(0, 'rgba(220,250,255,.95)'); gr.addColorStop(1, 'rgba(120,200,255,0)');
        bx.globalAlpha = Math.max(0, 1 - k); bx.strokeStyle = gr; bx.lineWidth = 1.5; bx.beginPath(); bx.moveTo(hx, hy); bx.lineTo(hx - Math.cos(st.a) * 70, hy - Math.sin(st.a) * 70); bx.stroke(); bx.drawImage(dust, hx - 6, hy - 6, 12, 12);
        if (k >= 1) stars.splice(i, 1);
      }
      for (const st of strands) st.g.setAttribute('transform', `rotate(${f(Math.sin(time * .7 + st.ph) * st.amp)} ${f(st.ax)} ${f(st.ay)})`);
    }
    fxc.globalCompositeOperation = 'source-over'; fxc.globalAlpha = 1; fxc.clearRect(-40, -40, W + 80, VH + 80);
    fxc.globalCompositeOperation = 'lighter';
    for (const m of mist) { const x = m.x + Math.sin(time * .1 + m.ph) * 50, gm = fxc.createRadialGradient(x, m.y, 0, x, m.y, 150); gm.addColorStop(0, `rgba(165,205,255,${m.a})`); gm.addColorStop(1, 'rgba(165,205,255,0)'); fxc.save(); fxc.translate(x, m.y); fxc.scale(1.9 * Math.max(1, W / 360), .4); fxc.translate(-x, -m.y); fxc.fillStyle = gm; fxc.fillRect(x - 160, m.y - 160, 320, 320); fxc.restore(); }
    fxc.globalCompositeOperation = 'source-over';
    if (fg && fg.width && fg.height) { fxc.save(); fxc.setTransform(1, 0, 0, 1, 0, 0); fxc.drawImage(fg, 0, 0); fxc.restore(); }
    fxc.globalCompositeOperation = 'lighter';
    for (const fl of flies) { if (!reduce) fl.ph += dt * fl.sp; const x = fl.x + Math.sin(fl.ph * 1.3) * 40, y = fl.y + Math.cos(fl.ph) * 30; fxc.globalAlpha = .25 + .6 * Math.max(0, Math.sin(time * 1.7 + fl.ph * 3)); fxc.drawImage(fly, x - fl.r, y - fl.r, fl.r * 2, fl.r * 2); }

    const walking = !held && !reduce;
    if (walking) {
      if (pause > 0) pause -= dt;
      else { s += dir * .17 * dt; gait += dt * 7; if (s > 1 || s < -1) { s = Math.max(-1, Math.min(1, s)); dir = -dir; pause = 1.6; if (R() < .55) { const list = window.BUBBLES || [['Olá!', 'Привет!']]; const [pt, ru] = list[bubbleIdx++ % list.length]; showBubble(pt, ru, 3.6, catX, catY - 150); } } }
    }
    const moving = walking && pause <= 0, t = 3 * Math.PI + .84 * s, p = P(t), q = P(t + .02), ang = Math.max(-16, Math.min(16, Math.atan2(q.y - p.y, q.x - p.x) * 57.3)), S = 1.6;
    catX = p.x; catY = p.y;
    cat.setAttribute('transform', `translate(${f(p.x)},${f(p.y - 8)}) rotate(${f(ang)}) scale(${dir * S},${S})`);
    head.setAttribute('transform', `translate(28,-42) scale(${dir},1)`);
    tail.setAttribute('transform', `rotate(${f(Math.sin(time * 1.5) * 8)} -22 -26)`);
    legs.forEach((l, i) => l.setAttribute('transform', `rotate(${f(moving ? Math.sin(gait) * 18 * legS[i] : 0)} ${legX[i]} -16)`));
    blinkAt -= dt;
    if (blinkAt <= 0 && blinkP < 0) { blinkP = 0; blinkAt = 2.5 + Math.random() * 4; }
    if (blinkP >= 0) { blinkP += dt / .2; const kk = 1 - Math.sin(Math.min(1, blinkP) * Math.PI) * .94; eye.setAttribute('transform', `translate(-5.5,-2) scale(1,${kk.toFixed(3)}) translate(5.5,2)`); if (blinkP >= 1) { eye.removeAttribute('transform'); blinkP = -1; } }
    fxT -= dt;
    if (moving && fxT <= 0) {
      fxT = .7; const hx = p.x + dir * 30 * S, hy = p.y - 112;
      const el = E('text', { x: hx, y: hy, 'font-size': dir > 0 ? 23 : 21, fill: dir > 0 ? '#ffd56b' : '#bfe9ff', stroke: '#06132f', 'stroke-width': 3, 'paint-order': 'stroke', 'font-family': 'Philosopher, Georgia, serif', 'text-anchor': 'middle', 'pointer-events': 'none' }, fx);
      el.textContent = dir > 0 ? (R() < .5 ? '♪' : '♫') : LET[Math.floor(R() * LET.length)];
      parts.push({ el, x: hx, y: hy, l: 0, dx: (R() - .5) * 18, r: (R() - .5) * 30 });
    }
    for (let i = parts.length - 1; i >= 0; i--) { const o = parts[i]; o.l += dt; const x = o.x + o.dx * o.l, y = o.y - o.l * 24; o.el.setAttribute('x', f(x)); o.el.setAttribute('y', f(y)); o.el.setAttribute('transform', `rotate(${f(o.r * o.l)} ${f(x)} ${f(y)})`); o.el.setAttribute('opacity', Math.max(0, 1 - o.l / 2.2).toFixed(2)); if (o.l > 2.2) { o.el.remove(); parts.splice(i, 1); } }
    if (bubbleT > 0) { bubbleT -= dt; if (bubbleT <= 0) bubble.style.opacity = 0; }
  }

  let rt = 0, lastW = 0;
  addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { const nw = VH * innerWidth / Math.max(1, innerHeight); if (Math.abs(nw - lastW) > 4) { lastW = nw; parts.forEach(o => o.el.remove()); parts.length = 0; build(); } else size(); }, 180); });
  lastW = VH * innerWidth / Math.max(1, innerHeight);
  build();

  const tap = () => window.App && window.App.openMenu();
  cat.style.cursor = 'pointer';
  cat.addEventListener('click', tap);
  cat.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tap(); } });

  window.Scene = {
    setLights(n) { const prev = lit; lit = n; if (spots.length) drawAcorns(n > prev); },
    hold(v) { held = v; if (v) bubble.style.opacity = 0; },
    say(pt, ru) { showBubble(pt, ru, 5, catX, catY - 150); }
  };
  requestAnimationFrame(frame);
  setTimeout(() => showBubble('Olá! Toca em mim.', 'Привет! Нажми на меня.', 5, catX, catY - 150), 900);
})();
