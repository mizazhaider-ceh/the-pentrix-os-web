/* The story: a setup that lives in one computer, tries to move, becomes one system, and then starts everywhere */
{
const $ = id => document.getElementById(id), P = window.PTX, sec = $('why');
if (P && !P.calm) {
  sec.classList.add('live');
  const { ss, cl, mix, S } = P, cv = $('wc'), g = cv.getContext('2d'), wi = $('wi'), wb = [...sec.querySelectorAll('.yb')], eagle = new Image(); eagle.src = 'img/eagle-dark.svg';
  const chips = ['my framework', 'tools', 'scripts', 'settings', 'word lists', 'notes', 'aliases', 'templates'], TRY = [1, 4, 6];
  const layers = [['Debian 13, stable', '#8fa3b8', '#8fa3b8'], ['Xfce desktop', '#5cc3ff', '#5cc3ff'], ['Linux and pentesting', '#00a8ff', '#ff4d5a'], ['Tools and labs', '#f5f7fb', '#f5f7fb']];
  let W = 1, H = 1, U = 1, D = 1, tall = false, s = 0, on = false, run = 0;
  const size = () => { D = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; if (!W) return; cv.width = W * D; cv.height = H * D; tall = W < 600; U = tall ? Math.min(W / 400, H / 572) : Math.min(W / 840, H / 540); };
  const rr = (x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
  const text = (t, x, y, f = 600, z = 16, c = '#f5f7fb', al = 'center') => { g.font = `${f} ${z}px Inter,sans-serif`; g.textAlign = al; g.textBaseline = 'middle'; g.fillStyle = c; g.fillText(t, x, y); };
  const slot = i => [i % 2 ? 86 : -86, -58 + (i >> 1) * 46];
  function pc(x, y, k, a, title, dashed) {   // a computer: screen, title bar and foot
    if (a < .01) return; g.save(); g.globalAlpha *= a; g.translate(x, y); g.scale(k, k);
    g.fillStyle = '#16283b'; g.beginPath(); g.moveTo(-216, 142); g.lineTo(216, 142); g.lineTo(236, 158); g.lineTo(-236, 158); g.closePath(); g.fill();
    rr(-192, -130, 384, 268, 14); g.fillStyle = '#08101a'; g.fill(); g.lineWidth = 2; g.strokeStyle = '#33506e'; g.stroke(); rr(-191, -129, 382, 32, [13, 13, 0, 0]); g.fillStyle = '#132538'; g.fill(); text(title, 0, -112, 600, 15, '#c4d5e6');
    if (dashed) { g.setLineDash([6, 6]); g.strokeStyle = '#3d5b7a'; g.lineWidth = 1.5; chips.forEach((_, i) => { const [a, b] = slot(i); rr(a - 78, b - 18, 156, 36, 8); g.stroke(); }); g.setLineDash([]); }
    g.restore();
  }
  function chip(i, x, y, k, a, warn = 0, rot = 0) { if (a < .01) return; g.save(); g.globalAlpha *= a; g.translate(x, y); g.rotate(rot); g.scale(k, k); rr(-78, -18, 156, 36, 8); g.fillStyle = i ? '#173450' : '#00a8ff'; g.fill(); if (warn > .02) { g.lineWidth = 2.5; g.strokeStyle = `rgba(255,77,90,${warn})`; g.stroke(); } text(chips[i], 0, 1, 600, 16, i ? '#e9f3fc' : '#000'); g.restore(); }
  function slab(x, y, w, h, t, c1, c2, a) {   // one layer, seen from the corner
    if (a < .01) return; g.save(); g.globalAlpha *= a; g.translate(x, y); const f = (p, c) => { g.fillStyle = c; g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); };
    const shade = (c, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(c.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
    f([[-w, 0], [0, h], [0, h + t], [-w, t]], shade(c1, .50)); f([[w, 0], [0, h], [0, h + t], [w, t]], shade(c2, .34)); f([[-w, 0], [0, -h], [0, h]], shade(c1, .86)); f([[w, 0], [0, -h], [0, h]], shade(c2, .86)); g.restore();
  }
  function glow(x, y, r, c, a) { if (a < .01) return; const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(${c},${a})`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
  function draw(t) {
    g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, W, H); g.translate(W * .5, H * .5); g.scale(U, U); g.globalAlpha = 1;
    const m = ss(.72, 1.12, s), out = ss(1.92, 2.22, s), A = tall ? [0, -132] : [-200, 0], B = tall ? [0, 142] : [200, 0], k1 = mix(tall ? 1 : 1.34, tall ? .80 : .86, m), a1 = [A[0] * m - (tall ? 0 : 60 * out), A[1] * m], kb = tall ? .80 : .86, b1 = [mix(tall ? 0 : 640, B[0], m) + (tall ? 0 : 60 * out), mix(tall ? 520 : 0, B[1], m)];
    pc(a1[0], a1[1], k1, 1 - out, 'WSL on Windows'); pc(b1[0], b1[1], kb, m * (1 - out), 'Another computer', true);
    // the plan: chips leave the old computer, circle, and every question gets its answer
    const orb = ss(1.95, 2.35, s), sink = ss(2.55, 2.95, s), core = ss(2.45, 2.95, s) * (1 - ss(3.0, 3.2, s)); glow(0, 0, 200 * (.6 + .4 * core), '92,195,255', .55 * core); if (core > .05) { g.fillStyle = `rgba(255,255,255,${core})`; g.beginPath(); g.arc(0, 0, 9 * core, 0, 7); g.fill(); }
    if (orb > .01 && sink < .99) { g.save(); g.globalAlpha = orb * (1 - sink); g.strokeStyle = '#2b4a68'; g.lineWidth = 1.5; for (const r of [1, .62, .28]) { g.beginPath(); g.ellipse(0, 0, (tall ? 150 : 290) * r, (tall ? 190 : 185) * r, 0, 0, 7); g.stroke(); } g.restore(); }
    chips.forEach((_, i) => {
      const [x, y] = slot(i), ap = ss(.04 + i * .075, .22 + i * .075, s), X = a1[0] + x * k1, Y = a1[1] + y * k1; let px = X, py = Y + 24 * (1 - ap), pk = k1, w = 0, rot = 0; const j = TRY.indexOf(i);
      if (j >= 0) { const q = cl((s - 1.16 - j * .10) / .50), f = Math.sin(Math.PI * q) * .60; px = mix(px, b1[0] + x * kb, f); py = mix(py, b1[1] + y * kb, f) - (tall ? 0 : 70 * Math.sin(Math.PI * q)); w = Math.pow(Math.sin(Math.PI * q), 3); rot = .10 * Math.sin(2 * Math.PI * q); }
      if (orb > 0) { const an = i / 8 * 6.283 + s * 1.5 + t * .00012, r = 1 - sink; px = mix(px, Math.cos(an) * (tall ? 150 : 290) * r, orb); py = mix(py, Math.sin(an) * (tall ? 190 : 185) * r, orb); pk = mix(pk, mix(tall ? .66 : .90, .2, sink), orb); }
      chip(i, px, py, pk, ap * (1 - ss(.75, 1, sink)), w, rot);
      if (orb > .5 && sink < .6) { const ok = ss(2.28 + i * .035, 2.36 + i * .035, s); g.save(); g.globalAlpha = (orb - .5) * 2 * (1 - sink / .6); g.translate(px + 78 * pk, py - 20 * pk); g.fillStyle = ok > .5 ? '#3fe08f' : '#f5f7fb'; g.beginPath(); g.arc(0, 0, 14 * (1 + .35 * Math.sin(Math.PI * ok)), 0, 7); g.fill(); if (ok > .5) { g.strokeStyle = '#04160c'; g.lineWidth = 3; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(-6, 0); g.lineTo(-1.5, 5); g.lineTo(6.5, -5); g.stroke(); } else text('?', 0, 1, 700, 18, '#0b111b'); g.restore(); }
    });
    // the layers, and then the finished system in every computer
    const end = ss(3.92, 4.30, s), sx = mix(tall ? -66 : -120, 0, end), sy = mix(0, tall ? -150 : -120, end), sk = mix(1, .50, end), hw = tall ? 118 : 184, hh = tall ? 38 : 56, gap = mix(tall ? 92 : 100, 34, end);
    if (s > 2.95) {
      g.save(); g.translate(sx, sy); g.scale(sk, sk); glow(0, 0, 330, '0,168,255', .30 * end);
      layers.forEach(([n, c1, c2], i) => { const a = ss(3.0 + i * .13, 3.22 + i * .13, s), y = (1.5 - i) * gap - 150 * (1 - a); slab(0, y, hw, hh, 24, c1, c2, a); const l = a * (1 - ss(3.85, 4.0, s)); if (l > .01) { g.save(); g.globalAlpha = l; g.strokeStyle = '#6f8aa5'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(hw + 6, y + 10); g.lineTo(hw + (tall ? 18 : 40), y + 10); g.stroke(); if (tall) { const [p, ...q] = n.split(/ (?=and|stable|desktop)/); text(p, hw + 24, y + (q.length ? 0 : 10), 650, 17, '#fff', 'left'); if (q.length) text(q.join(' '), hw + 24, y + 22, 650, 17, '#fff', 'left'); } else text(n, hw + 52, y + 11, 650, 21, '#fff', 'left'); g.restore(); } });
      g.restore();
    }
    if (end > .01) (tall ? [[-112, 96], [112, 96], [0, 212]] : [[-262, 128], [0, 176], [262, 128]]).forEach(([x, y], i) => {
      const a = ss(4.10 + i * .08, 4.32 + i * .08, s), go = ss(4.30 + i * .10, 4.58 + i * .10, s), lit = ss(4.55 + i * .10, 4.72 + i * .10, s), k = tall ? .40 : .56, y0 = sy + 62; pc(x, y + 30 * (1 - a), k, a, 'PenTrix');
      if (go > .01) { g.save(); g.lineCap = 'round'; const q = [0, y0, x * .1, (y0 + y) / 2, x, y - 134 * k]; g.setLineDash([400 * go, 900]); for (const [w, o] of [[10, .16], [2.5, 1]]) { g.lineWidth = w; g.strokeStyle = `rgba(${['0,168,255', '185,162,255', '255,77,90'][i]},${o})`; g.beginPath(); g.moveTo(q[0], q[1]); g.quadraticCurveTo(q[2], q[3], q[4], q[5]); g.stroke(); } g.restore(); }
      if (lit > .01 && eagle.naturalWidth) { glow(x, y + 10 * k, 170 * k, '92,195,255', .40 * lit); const z = 176 * k * mix(.8, 1, lit); g.globalAlpha = lit; g.drawImage(eagle, x - z / 2, y + 20 * k - z / 2, z, z); g.globalAlpha = 1; }
    });
  }
  const loop = t => { if (!on) { run = 0; return; } run = requestAnimationFrame(loop); if (W > 1) draw(t); };
  const put = (e, o, y) => { e.style.opacity = o.toFixed(3); e.style.transform = `translate3d(0,${y.toFixed(1)}px,0)`; e.style.visibility = o < .004 ? 'hidden' : 'visible'; };
  P.hook({ size, at(y, vh) {
    const k = S.why, now = y + vh > k.a && y < k.b; if (now !== on) { on = now; if (on && !run) run = requestAnimationFrame(loop); } if (!now) return;
    s = cl((y - k.a) / (k.h - vh)) * 5; const T = [[-1, .80], [.98, 1.84], [2.0, 2.86], [3.02, 3.86], [4.04, 9]];
    wb.forEach((e, i) => { const [a, b] = T[i], n = i ? ss(a, a + .16, s) : 1, o = 1 - ss(b, b + .14, s); put(e, n * o, 34 * (1 - n) - 26 * (1 - o)); }); put(wi, ss(.92, 1.10, s) * (1 - ss(3.88, 4.02, s)), 0);
  } });
}
}
