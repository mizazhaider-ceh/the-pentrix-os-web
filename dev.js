/* The developer: a command asks who he is, the name is decoded, and two orbits of light, blue and red, turn around the eagle */
{
const $ = id => document.getElementById(id), box = $('big'), back = $('ob'), front = $('of'), sec = $('developer');
if (!window.PTX?.calm) {
  const nam = $('nam'), full = nam.textContent, who = $('who'), cmd = who.textContent; let on = false, seen = false, t0 = 0, last = 0, rx = 0, ry = 0, gx = 0, gy = 0, waves = [], S = 0, D = 1;
  sec.classList.add('hide'); who.textContent = '';
  const dots = Array.from({ length: 46 }, (_, i) => ({ a: i * 2.399, r: .30 + .22 * ((i * .618) % 1), s: .05 + .10 * ((i * .37) % 1), z: (i * .73) % 1, c: i % 2 }));
  const size = () => { S = box.clientWidth; D = Math.min(2, devicePixelRatio || 1); for (const c of [back, front]) c.width = c.height = Math.round(S * D); };
  new ResizeObserver(size).observe(box); size();
  const C = ['0,168,255', '255,77,90'];
  function draw(t) {
    t = Math.max(0, t);
    const g = [back, front].map(c => { const x = c.getContext('2d'); x.setTransform(D, 0, 0, D, 0, 0); x.clearRect(0, 0, S, S); x.globalCompositeOperation = 'lighter'; x.lineCap = 'round'; return x; }), m = S / 2, k = Math.min(1, Math.max(0, (t - 900) / 900)), show = k * k * (3 - 2 * k);
    for (let o = 0; o < 2; o++) {
      const tilt = (o ? 1 : -1) * .50, ca = Math.cos(tilt), sa = Math.sin(tilt), A = S * .465, B = S * .135, dir = o ? -1 : 1, head = dir * t / 1000 * (o ? .92 : .80) + o * 2.1, at = a => { const x = Math.cos(a) * A, y = Math.sin(a) * B; return [m + x * ca - y * sa, m + x * sa + y * ca, Math.sin(a)]; };
      for (const f of [0, 1]) { const x = g[f]; x.strokeStyle = `rgba(${C[o]},${(f ? .26 : .12) * show})`; x.lineWidth = 1.2; x.beginPath(); for (let i = 0; i <= 40; i++) { const p = at((f ? 0 : Math.PI) + i / 40 * Math.PI); i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]); } x.stroke(); }
      const N = 54, L = 2.3; let p = at(head);
      for (let i = 1; i <= N; i++) { const q = at(head - dir * i / N * L), e = Math.pow(1 - i / N, 1.7) * show, x = g[p[2] > 0 ? 1 : 0], far = p[2] > 0 ? 1 : .5; for (const [w, a] of [[13, .11], [5.5, .26], [2, .95]]) { x.strokeStyle = `rgba(${w === 2 ? (o ? '255,200,204' : '196,234,255') : C[o]},${a * e * far})`; x.lineWidth = w * (S / 560) * (.75 + .35 * p[2]); x.beginPath(); x.moveTo(p[0], p[1]); x.lineTo(q[0], q[1]); x.stroke(); } p = q; }
      const h = at(head), x = g[h[2] > 0 ? 1 : 0], r = S * .045 * (1 + .25 * h[2]), l = x.createRadialGradient(h[0], h[1], 0, h[0], h[1], r); l.addColorStop(0, `rgba(255,255,255,${.95 * show})`); l.addColorStop(.18, `rgba(${C[o]},${.75 * show})`); l.addColorStop(1, `rgba(${C[o]},0)`); x.fillStyle = l; x.beginPath(); x.arc(h[0], h[1], r, 0, 7); x.fill();
    }
    for (const d of dots) { const a = d.a + t / 1000 * d.s * (d.c ? -1 : 1), x = m + Math.cos(a) * d.r * S * .96, y = m + Math.sin(a) * d.r * S * .96, e = (.25 + .6 * Math.pow(.5 + .5 * Math.sin(t / 900 + d.a * 3), 2)) * show; g[0].fillStyle = `rgba(${d.c ? '255,150,158' : '140,214,255'},${e})`; g[0].beginPath(); g[0].arc(x, y, .9 + 1.4 * d.z, 0, 7); g[0].fill(); }
    waves = waves.filter(w => t - w < 1500); for (const w of waves) { const u = Math.max(0, (t - w) / 1500), r = S * .50 * (1 - Math.pow(1 - u, 2.4)), a = Math.pow(1 - u, 1.4); for (const [l, q] of [[16, .16], [5, .4], [1.8, .9]]) { g[1].strokeStyle = `rgba(150,222,255,${a * q})`; g[1].lineWidth = l * (1 - .5 * u); g[1].beginPath(); g[1].arc(m, m, r, 0, 7); g[1].stroke(); } }
  }
  // the name is decoded letter by letter; every letter keeps its own width, so the line never jumps
  function decode() {
    nam.setAttribute('aria-label', full); nam.innerHTML = full.split(' ').map(w => `<span class="w" aria-hidden="true">${[...w].map(c => `<span>${c}</span>`).join('')}</span>`).join(' '); const L = [...nam.querySelectorAll('.w>span')], real = L.map(e => e.textContent), W = L.map(e => e.getBoundingClientRect().width), Z = '01<>/{}#$%&*+=?ABCDEF'; L.forEach((e, i) => { e.style.width = W[i] + 'px'; }); nam.classList.add('dec'); const s = performance.now();
    const f = t => { let left = 0; L.forEach((e, i) => { const end = 260 + i * 52; if (t - s >= end) { if (e.dataset.k !== '1') { e.textContent = real[i]; e.dataset.k = '1'; e.className = 'ok'; } } else { left++; e.textContent = t - s < end - 330 ? '' : Z[(Math.random() * Z.length) | 0]; } }); if (left) requestAnimationFrame(f); else setTimeout(() => { nam.textContent = full; nam.classList.remove('dec'); }, 500); }; requestAnimationFrame(f);
  }
  function begin() { seen = true; sec.classList.add('typing'); [...cmd].forEach((c, i) => setTimeout(() => { who.textContent += c; }, 250 + i * 95)); setTimeout(() => { sec.classList.remove('hide', 'typing'); t0 = performance.now(); waves.push(0); decode(); }, 250 + cmd.length * 95 + 320); }
  const tick = t => { if (!on) return; requestAnimationFrame(tick); const dt = Math.min(100, t - last); last = t; const k = 1 - Math.exp(-dt / 170); rx += (gx - rx) * k; ry += (gy - ry) * k; $('tilt').style.transform = `rotateY(${(rx * 17).toFixed(2)}deg) rotateX(${(-ry * 13).toFixed(2)}deg)`; if (t0) draw(t - t0); };
  new IntersectionObserver(l => { const v = l.at(-1).isIntersecting; if (v && !on) { on = true; last = performance.now(); requestAnimationFrame(tick); } else if (!v) on = false; }).observe(box);
  new IntersectionObserver((l, o) => { if (l.at(-1).isIntersecting && !seen) { o.disconnect(); begin(); } }, { threshold: .30 }).observe(sec);
  if (matchMedia('(pointer:fine)').matches) { sec.addEventListener('pointermove', e => { const r = box.getBoundingClientRect(); gx = Math.max(-1, Math.min(1, (e.clientX - r.left - r.width / 2) / innerWidth * 1.7)); gy = Math.max(-1, Math.min(1, (e.clientY - r.top - r.height / 2) / innerHeight * 1.5)); }, { passive: true }); sec.addEventListener('pointerleave', () => { gx = gy = 0; }); }
  box.addEventListener('pointerdown', () => { if (t0) waves.push(performance.now() - t0); });
}
}
