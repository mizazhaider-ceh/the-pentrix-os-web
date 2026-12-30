{
const $ = id => document.getElementById(id), R = document.documentElement;
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t;
const ss = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * x * (x * (x * 6 - 15) + 10); };   // a very soft step from a to b
if (calm) R.classList.add('flat');

/* ---------- 0. The eagle that draws itself: 48 pictures on one sheet, made from the start animation of PenTrix ---------- */
const sheet = new Image(); sheet.src = 'img/eagle-draw.webp';
function cell(g, t, size) { if (!sheet.naturalWidth) return; const i = Math.min(47, t | 0), f = t - i, put = n => g.drawImage(sheet, n % 8 * 420, (n >> 3) * 420, 420, 420, 0, 0, size, size); g.globalAlpha = 1; put(i); if (f > .02 && i < 47) { g.globalAlpha = f; put(i + 1); g.globalAlpha = 1; } }
const pad = document.createElement('canvas'); pad.width = pad.height = 420; const pg = pad.getContext('2d', { willReadFrequently: true });
/* black becomes transparent: the brightness of a point is its strength */
function ghost(cv, t) { if (!sheet.naturalWidth) return false; cell(pg, t, 420); const d = pg.getImageData(0, 0, 420, 420), a = d.data; for (let i = 0; i < a.length; i += 4) { const m = Math.max(a[i], a[i + 1], a[i + 2]); if (m < 7) { a[i + 3] = 0; continue; } const k = 255 / m; a[i] *= k; a[i + 1] *= k; a[i + 2] *= k; a[i + 3] = m; } cv.getContext('2d').putImageData(d, 0, 0); return true; }

/* ---------- 1. Camera paths. Every value is a curve without corners, so the flight never jerks ---------- */
function curve(keys, soft = 26) {
  const N = 720, v = []; let i = 0;
  for (let k = 0; k <= N; k++) { const u = k / N; while (i < keys.length - 2 && u > keys[i + 1][0]) i++; const [a, x] = keys[i], [b, y] = keys[i + 1], t = cl((u - a) / (b - a)); v.push(mix(x, y, t)); }
  let w = v; for (let r = 0; r < 4; r++) { const o = []; let s = 0; const at = j => w[cl(j, 0, N)]; for (let j = -soft; j <= soft; j++) s += at(j); for (let j = 0; j <= N; j++) { o.push(s / (2 * soft + 1)); s += at(j + soft + 1) - at(j - soft); } w = o; }
  const a = w[0], b = w[N], A = keys[0][1], B = keys.at(-1)[1], fx = w.map((x, j) => x + (A - a) * (1 - j / N) + (B - b) * j / N);   // the ends stay exact
  return u => { const x = cl(u) * N, j = Math.min(N - 1, x | 0), t = x - j, g = k => fx[cl(k, 0, N)], p = g(j - 1), q = g(j), r = g(j + 1), z = g(j + 2); return q + .5 * t * (r - p + t * (2 * p - 5 * q + 4 * r - z + t * (3 * (q - r) + z - p))); };
}
const path = (o, soft) => { const f = Object.entries(o).map(([k, v]) => [k, curve(v, soft)]); return u => Object.fromEntries(f.map(([k, g]) => [k, g(u)])); };
const flight = path({ z: [[0, -3000], [.30, -2250], [.60, -1000], [.84, -230], [1, 0]], y: [[0, 900], [.25, 520], [.50, 150], [.70, 40], [.86, 14], [1, 6.5]], x: [[0, 0], [.30, -50], [.52, 34], [.74, -10], [1, 0]], hyc: [[0, .77], [.26, .64], [.46, .64], [.70, .74], [1, .77]], roll: [[0, 0], [.20, .035], [.42, -.045], [.64, .028], [.84, 0], [1, 0]], yaw: [[0, 0], [.24, -.022], [.46, .024], [.70, -.010], [1, 0]], foc: [[0, .75], [1, .75]] });
const ascent = path({ x: [[0, 150], [.5, 470], [1, 900]], y: [[0, 260], [.5, 700], [1, 1330]], z: [[0, 300], [.5, 760], [1, 1430]], yaw: [[0, .52], [.5, .50], [1, .47]], hyc: [[0, .80], [.5, .73], [1, .62]], roll: [[0, 0], [1, 0]], foc: [[0, .50], [1, .50]] }, 40);
const mirror = f => u => { const c = f(u); return { ...c, x: -c.x, yaw: -c.yaw, roll: -c.roll }; }, climbs = { L: mirror(ascent), R: ascent };
/* a climb starts softly and comes to rest at the top */
const E = p => mix(p, ss(0, 1, p), .5 + .5 * p);
/* start softly, fly at an even speed, land softly */
const glide = (x, a, b) => { const v = 1 / (1 - a / 2 - b / 2); return x < a ? v * x * x / 2 / a : x > 1 - b ? 1 - v * (1 - x) * (1 - x) / 2 / b : v * (x - a / 2); };
let cross = null, home = null;   // both begin where a climb ends, so they are made when the climbs are known
const crossing = h => path({ x: [[0, -900], [.45, -760], [1, -520]], y: [[0, 1330], [.5, 1290], [1, 1120]], z: [[0, 1430], [.45, 900], [1, 60]], yaw: [[0, -.47], [.22, -.40], [.72, .40], [1, .56]], hyc: [[0, h], [1, .66]], roll: [[0, 0], [.4, .05], [.8, 0], [1, 0]], foc: [[0, .50], [1, .62]] }, 50);
const homing = h => path({ x: [[0, 900], [.20, 560], [.44, 0], [1, 0]], y: [[0, 1330], [.20, 1230], [.44, 960], [.55, 930], [.78, 330], [1, 6.5]], z: [[0, 1430], [.20, 0], [.44, -2560], [.55, -2480], [.78, -1150], [1, 0]], yaw: [[0, .47], [.30, .12], [.44, 0], [1, 0]], hyc: [[0, h], [.44, .70], [.55, .70], [.78, .66], [1, .77]], roll: [[0, 0], [.16, -.05], [.40, 0], [.70, .03], [.88, 0], [1, 0]], foc: [[0, .50], [.44, .75], [1, .75]] }, 34);
const BAY = { x: 0, y: 6.5, z: 0, yaw: 0, roll: 0, hyc: .77, foc: .75 };

/* ---------- 2. The page is measured once. While you scroll, only transform and opacity change ---------- */
const S = {}, F = {}; let vh = 1, vw = 1, max = 1;
function measure() {
  vw = innerWidth; vh = innerHeight; const y = scrollY;
  for (const k of ['top', 'lesson', 'chapters', 'hack', 'pentest', 'day', 'daylight', 'tools', 'builds', 'developer', 'why', 'thanks', 'end']) { const r = $(k).getBoundingClientRect(); S[k] = { a: r.top + y, h: r.height, b: r.bottom + y }; }
  max = Math.max(1, R.scrollHeight - vh); const f = $('frame'), old = f.style.transform; f.style.transform = 'none'; const p = f.offsetParent, r = f.getBoundingClientRect(), q = $('desk').getBoundingClientRect(); f.style.transform = old;
  Object.assign(F, { s: Math.max(vw / r.width, q.height / r.height), x: vw / 2 - (r.left + r.width / 2), y: q.height / 2 - (r.top - q.top + r.height / 2) }); for (const k in climbers) climbers[k].rh = climbers[k].H = climbers[k].w = 0; world?.size(); for (const h of hooks) h.size(vw, vh, S); dirty = true;
}
const set = (e, o, tf = '') => { const h = o < .004; if (e._h !== h) { e._h = h; e.classList.toggle('off', h); } if (h) return; o = o > .996 ? 1 : +o.toFixed(3); if (e._o !== o) e.style.opacity = e._o = o; if (e._t !== tf) e.style.transform = e._t = tf; };
const part = (k, y) => cl((y - S[k].a) / Math.max(1, S[k].h - vh));
const inout = (p, a, b, f = .03) => ss(a, a + f, p) * (1 - ss(b - f, b, p));

let lockAt = -1;
function drawLock(p) {   // the two lights become one point, and out of this point the eagle draws itself
  const ready = sheet.naturalWidth > 0, t = cl((p - .508) / .062) * 47, a = ready ? ss(.566, .582, p) : ss(.525, .575, p); $('lki').style.opacity = a.toFixed(3); $('lkc').style.opacity = ready ? (1 - ss(.578, .592, p)).toFixed(3) : 0;
  if (ready && p > .49 && p < .60 && Math.abs(t - lockAt) > .04) { lockAt = t; ghost($('lkc'), t); }
}
function sceneTop(p) {
  const g = cl(p / .075), u = cl(p / .56);
  drawLock(p); set($('eagle'), 1 - ss(.25, 1, g), `translate3d(0,${-34 * g}px,0) scale(${1 + .22 * g})`); set($('htxt'), 1 - ss(.10, .75, g), `translate3d(0,${-70 * g}px,0)`); set($('cue'), 1 - ss(0, .4, g)); $('hero').style.pointerEvents = g > .5 ? 'none' : '';
  [[.095, .225], [.245, .375], [.395, .497]].forEach(([a, b], i) => set($('b' + i), inout(p, a, b, .035), `translate3d(0,${mix(30, -30, cl((p - a) / (b - a)))}px,0)`));
  set($('lock'), ss(.505, .512, p) * (1 - ss(.605, .63, p)), `scale(${mix(1.06, 1, ss(.505, .60, p))})`);
  const m = ss(.615, .745, p), sc = Math.pow(F.s, 1 - m); set($('frame'), ss(.595, .625, p), `translate3d(${F.x * (1 - m)}px,${F.y * (1 - m)}px,0) scale(${sc})`);
  set($('s1'), ss(.80, .835, p)); set($('s2'), ss(.895, .93, p)); set($('src'), ss(.74, .77, p));
  [['desktop', .715, .805], ['c1', .815, .90], ['c2', .915, 2]].forEach(([k, a, b]) => set($(k), inout(p, a, b, .024), `translate3d(0,${mix(22, 0, ss(a, a + .035, p)) - 22 * ss(b - .024, b, p)}px,0)`));
  const go = 1 - ss(.60, .66, p);
  return { ...flight(u), z: flight(u).z + 5 * ss(.6, 1, p), dim: mix(1, .15, ss(.60, .73, p)), pan: mix(mix(-.62, .62, ss(.19, .30, p)), 0, ss(.36, .46, p)), still: u < .5 ? 0 : 1,
    L: { a: ss(.085, .11, p) * go, at: ss(.07, .27, p), beam: ss(.215, .25, p) * go }, R: { a: ss(.225, .25, p) * go, at: ss(.21, .41, p), beam: ss(.355, .39, p) * go },
    strand: { a: ss(.38, .40, p) * (1 - ss(.60, .64, p)), at: cl((p - .385) / .128), cut: mix(1.1, .50, ss(.508, .540, p)), star: ss(.492, .512, p) * mix(1, .12, ss(.512, .545, p)) * (1 - ss(.60, .635, p)) } };
}

/* ---------- 3. The two climbs ---------- */
const CH = {
  L: [['B1', 'Welcome to PenTrix and Linux'], ['B2', 'The first commands'], ['B3', 'Users and rights: the basics'], ['1', 'Package managers'], ['2', 'Secure Shell (SSH)'], ['3', 'Text editors'], ['4', 'Terminal multiplexers'], ['5', 'Alternative shells'], ['6', 'User management'], ['7', 'File systems'], ['8', 'Advanced permissions'], ['9', 'Hard and soft links'], ['10', 'File structure exploration'], ['11', 'systemd'], ['12', 'Network configuration'], ['13', 'NTP: the right time'], ['14', 'Scheduling'], ['15', 'Archiving and backup'], ['16', 'Logging'], ['17', 'Bash scripting'], ['18', 'Basic DNS and DHCP'], ['S1', 'Processes and performance'], ['S2', 'Security and troubleshooting'], ['N1', 'Networking fundamentals']],
  R: ['Permission, scope and law', 'How a pentest works', 'Your lab, proxy and notes', 'Networks', 'Map the application', 'Configuration', 'Identity', 'Authentication', 'Sessions and JWT', 'SQL injection', 'Cross-site scripting', 'Other injection', 'Access control', 'SSRF and redirects', 'Business logic and uploads', 'The client side', 'APIs and GraphQL', 'Passwords and hashes', 'From website to server', 'Evidence, risk and report'].map((t, i) => ['P' + (i + 1), t]),
};
const CAN = {
  L: ['find your way on the desktop and start your first lesson', 'move through folders and read files', 'tell who may read, write or run a file', 'install, update and remove programs', 'work on another computer, safely', 'edit a file without a mouse', 'keep many terminals open in one window', 'choose the shell that fits you', 'add people and groups', 'attach disks and see what fills them', 'use special rights and access lists', 'give one file two names', 'know what lives in /etc, /var and the others', 'start, stop and check services', 'give a computer its address', 'keep the clock right', 'let work run at night', 'pack files and bring them back', 'read what the system wrote down', 'let a script do the boring work', 'run a small name server', 'find the program that makes a computer slow', 'close open doors and repair a sick system', 'follow a packet through a network'],
  R: ['say what you may test, and where you must stop', 'plan a test from the first question to the report', 'watch every request between browser and server', 'find open services and understand their answers', 'draw a map of a website before you touch it', 'find what was left open by mistake', 'check how accounts are made and named', 'test logins, lockouts and password resets', 'check cookies and tokens', 'show why data and commands must not mix', 'find where a page runs the text of a stranger', 'recognise the same mistake in other languages', 'prove that somebody sees what is not theirs', 'test what a server fetches for you', 'bend the rules of a shop without breaking its code', 'check what the browser stores and trusts', 'test the doors that have no website', 'judge how well passwords are stored', 'explain how one website mistake opens a server', 'write a report that gets things repaired'],
};
const climbers = {}; for (const k of ['L', 'R']) { const ol = $('list' + k), n = CH[k].length; ol.innerHTML = CH[k].map(([b, t]) => `<li><b>${b}</b><span>${t}</span></li>`).join(''); climbers[k] = { ol, n, li: [...ol.children], tag: $('tag' + k), can: $('can' + k), last: -1, w: 0, look: null, y: null }; }
function list(k, at) {
  const c = climbers[k], i = Math.round(at * (c.n - 1)), h = c.rh ||= c.li[0].offsetHeight, H = c.H ||= c.ol.parentNode.clientHeight, y = (H / 2 - (at * (c.n - 1) + .5) * h).toFixed(1);
  if (i !== c.last) { c.last = i; c.li.forEach((l, j) => l.className = j < i ? 'done' : j === i ? 'now' : ''); c.tag.textContent = CH[k][i][1]; c.can.textContent = `After this you can ${CAN[k][i]}.`; c.w = 0; }
  if (y !== c.y) c.ol.style.transform = `translate3d(0,${c.y = y}px,0)`;
}
const up = p => cl((p - .05) / .87);
for (const k in climbers) climbers[k].ol.addEventListener('click', e => { const i = climbers[k].li.indexOf(e.target.closest('li')), g = S[k === 'L' ? 'chapters' : 'pentest']; if (i >= 0 && lenis) lenis.scrollTo(g.a + (.05 + .87 * i / (climbers[k].n - 1)) * (k === 'L' ? .72 : 1) * (g.h - vh), { duration: 1.2 }); });
function climb(k, p) { const e = E(p), c = climbs[k](e); if (climbers[k].look) c.hyc = climbers[k].look(e); return c; }
function sceneBlue(p) {
  const P = cl(p / .72), x = cl((p - .72) / .28), at = up(P), t = ss(.25, .85, x), gone = ss(.725, .775, p); list('L', at);
  set($('climbL'), 1 - gone); set($('cross'), ss(.81, .88, p), `translate3d(0,${mix(26, 0, ss(.81, .90, p))}px,0)`);
  const c = x > 0 && cross ? cross(glide(x, .25, .32)) : climb('L', P);
  return { ...c, dim: 1, tone: [t, Math.sin(Math.PI * t) * 1.05], L: { a: 1 - ss(.9, .97, p), at, dots: 1 - gone, beam: ss(.66, .72, p) }, R: { a: ss(.80, .90, p), at: 0, dots: 0, beam: 0 }, at, tagA: 1 - gone, pan: mix(-.22, 0, x), still: x > .5 ? 5 : 2 };
}
function sceneRed(p) { const at = up(p); list('R', at); return { ...climb('R', p), dim: 1, tone: [1, 0], R: { a: 1, at, dots: 1, beam: ss(.92, 1, p) }, at, tagA: 1, pan: .22, still: 4 }; }
/* the camera looks up along the trail: the line of light stays in the picture, from the shore to the top */
function aim() {
  for (const k of ['L', 'R']) { const K = []; for (let i = 0; i <= 30; i++) { let lo = 0, hi = 1; const e = i / 30; for (let n = 0; n < 18; n++) { const m = (lo + hi) / 2; if (E(m) < e) lo = m; else hi = m; } const c = climbs[k](e), q = world.onTrail(world.trails[k], up(lo)), f = mix(.86, .40, ss(0, 1, e)), dx = q[0] - c.x, dz = q[2] - c.z, w = (q[1] - c.y) / (dx * Math.sin(c.yaw) + dz * Math.cos(c.yaw)) / c.foc; K.push([e, cl(.5 + (w - (.5 - f) / .8889) / 1.125, .45, 1)]); } climbers[k].look = curve(K, 44); }
  cross = crossing(climbers.L.look(1)); home = homing(climbers.R.look(1));
}
function tag(k, c) { const o = climbers[k], q = world.screen(c, world.onTrail(world.trails[k], c.at)); o.w ||= o.tag.offsetWidth; set(o.tag, c.tagA, `translate3d(${cl(q[0] + 24, 12, vw - o.w - 12)}px,${q[1] - 20}px,0)`); }

/* ---------- 4. The two lights join, then back to the bay, and the sun comes up ---------- */
function sceneDay(p) {
  const u = cl(p / .56), k = ss(.62, .88, p), c = u < 1 && home ? home(glide(u, .22, .26)) : BAY, a = ss(.52, .58, p), n = 1 - ss(.60, .72, p), t = ss(.02, .20, p);
  set($('one'), inout(p, .20, .42, .04), `translate3d(0,${mix(22, -22, cl((p - .20) / .22))}px,0)`);
  set($('dk'), a * (1 - ss(.67, .735, p)), `translate3d(0,${mix(24, 0, a) - 16 * ss(.67, .735, p)}px,0)`); set($('lt'), ss(.75, .82, p), `translate3d(0,${mix(18, 0, ss(.75, .82, p))}px,0)`);
  set($('card'), a, `translate3d(0,${mix(50, 0, a)}px,0)`); set($('cl'), ss(.69, .82, p));
  return { ...c, z: c.z + 5 * ss(.56, 1, p), dim: 1, day: k, tone: [mix(1, .5, t), 1.05 * t], L: { a: n * t, at: 1, beam: n * t * .8 }, R: { a: n, at: 1, dots: 1 - ss(0, .06, p), beam: n * .8 }, bridge: { a: 1 - ss(.49, .56, p), at: ss(.12, .30, p) * 1.001, star: ss(.285, .315, p) * (1 - ss(.49, .55, p)) }, still: k > .5 ? 3 : p < .48 ? 5 : 1 };
}
const sceneEnd = (y) => { const t = ss(0, 1, cl((y + vh - S.end.a) / S.end.h)); return { ...BAY, y: mix(46, 7, t), z: mix(-90, 4, t), dim: 1, day: 1, still: 3 }; };

/* ---------- 5. One clock for everything ---------- */
let world = null, dirty = true, lenis = null, lastY = -1, cam = null, prev = 0, slow = 0, seen = 0, ey = null, moved = 0, odd = 0, tried = []; const stills = [];
const still = i => { if (!R.classList.contains('nogl')) return; ['first', 'night', 'climb', 'day', 'red', 'one'].forEach((n, k) => { let e = stills[k]; if (!e) { e = k ? new Image() : $('still').firstElementChild; if (k) { e.src = `img/${n}.jpg`; e.alt = ''; $('still').append(e); } e.style.transition = 'opacity .9s ease'; stills[k] = e; } e.style.opacity = k === i ? 1 : 0; }); };
/* ---------- 4b. Scenes in other files (the story, the teachers) are told where the page is ---------- */
const hooks = [];

function place(y) {
  const a = y < S.lesson.a - 2, c = !a && y < S.hack.a, e = !a && !c && y < S.day.a, d = y >= S.day.a && y < S.daylight.a;
  cam = a ? sceneTop(part('top', y)) : c ? sceneBlue(part('chapters', y)) : e ? sceneRed(part('pentest', y)) : d ? sceneDay(part('day', y)) : sceneEnd(y);
  cam.show = a || (c && y + vh > S.chapters.a) || (e && y + vh > S.pentest.a) || d || y + vh > S.end.a; still(cam.still);
  if ((c || e) && world?.ready) tag(c ? 'L' : 'R', cam);
  for (const h of hooks) h.at(y, vh); const t = y + 40, white = (t > S.daylight.a && t < S.tools.a) || (t > S.tools.b && t < S.developer.a) || t > S.thanks.b, dawn = d && cam.day > .62;
  nav.classList.toggle('day', white || dawn); nav.classList.toggle('solid', !white && !dawn && (y > S.lesson.a - 60)); $('alt').style.clipPath = `inset(0 ${(100 - 100 * cl(y / max)).toFixed(2)}% 0 0)`;
}
const nav = $('nav'); let mx = 0, my = 0, tx = 0, ty = 0; if (matchMedia('(pointer:fine)').matches) addEventListener('pointermove', e => { tx = e.clientX / vw - .5; ty = e.clientY / vh - .5; }, { passive: true });
function tick(t) {
  requestAnimationFrame(tick); lenis.raf(t); const goal = lenis.scroll, dt = Math.min(200, t - prev); prev = t;
  // the picture follows the scroll with a soft hand, also for a scroll bar, a finger or the keyboard
  ey = ey == null || Math.abs(goal - ey) > 3 * vh || Math.abs(goal - ey) < .05 ? goal : ey + (goal - ey) * (1 - Math.exp(-dt / 110));
  if (ey !== lastY || dirty) { lastY = ey; dirty = false; moved = t; place(ey); }
  if (!world?.ready || !cam.show) { seen = 0; return; }
  if (t - moved > 3000 && (odd = (odd + 1) % (window.PTXPC && PTXPC.state !== 'off' && ey > S.day.b - vh ? 4 : 2))) return;   // nobody scrolls: half the work, cooler laptop
  const s = t / 1000, high = cl(cam.y / 900);   // a little air under the wings, also when you do not scroll
  mx += (tx - mx) * (1 - Math.exp(-dt / 260)); my += (ty - my) * (1 - Math.exp(-dt / 260)); const free = 1 - (cam.tagA || 0);   // not while a label must stay at its place
  world.draw({ ...cam, yaw: cam.yaw + mx * .030 * free, hyc: cam.hyc + my * .016 * free, x: cam.x + Math.sin(s * .23) * (.25 + 13 * high), y: cam.y + Math.sin(s * .31) * (.12 + 9 * high) }, s);
  // too slow for this graphics card? Draw fewer points. If that does not help, the screen itself is the limit: go back.
  if (dt < 200 && ++seen > 20) { slow = slow ? slow + (dt - slow) * .06 : dt; if (seen > 90 && slow > 21 && tried !== null) { tried.push(slow); if (tried.length > 2 && slow > tried[0] * .88) { world.scale = 1; tried = null; } else if (world.scale > .55) world.scale *= .82; else { world.reflect = false; tried = null; } world.size(); seen = 1; slow = 0; } }
}
if (calm) { document.querySelectorAll('.list li').forEach(l => l.className = 'done'); document.querySelectorAll('.off').forEach(e => e.classList.remove('off')); const f = () => { nav.classList.toggle('solid', scrollY > 40); }; addEventListener('scroll', f, { passive: true }); f(); }
else {
  history.scrollRestoration = 'manual'; lenis = new Lenis({ lerp: .1, wheelMultiplier: .9, autoRaf: false });
  const noGl = e => { console.warn('3D is off:', e?.message || e); world = null; $('world').style.display = 'none'; R.classList.add('nogl'); dirty = true; };
  try {
    const w = new World($('world')), i = w.gl.getExtension('WEBGL_debug_renderer_info'), n = i ? w.gl.getParameter(i.UNMASKED_RENDERER_WEBGL) : '';
    if (/swiftshader|llvmpipe|basic render|software/i.test(n) && !location.search.includes('3d')) throw Error('this computer has no graphics card for the browser');
    w.onlost = () => noGl('the graphics card stopped'); world = w; w.load().then(() => { aim(); dirty = true; $('world').classList.add('on'); w.sharp(async () => { while (performance.now() - moved < 700) await new Promise(r => setTimeout(r, 250)); }); }, noGl);
  } catch (e) { noGl(e); }
  measure(); requestAnimationFrame(tick);
  let rz; const later = () => { clearTimeout(rz); rz = setTimeout(measure, 120); }; addEventListener('resize', later); new ResizeObserver(later).observe(document.body); document.fonts?.ready.then(measure);
  document.querySelectorAll('a[href^="#"]:not([href^="#p-"])').forEach(a => a.addEventListener('click', e => { e.preventDefault(); const h = a.hash.slice(1), y = h === 'top' ? 0 : $(h).getBoundingClientRect().top + scrollY - (h === 'developer' ? 0 : 0); shut(); lenis.scrollTo(Math.max(0, y - Math.max(0, h === 'top' ? 0 : 96 - parseFloat(getComputedStyle($(h)).paddingTop) - (S[h]?.h > 3 * vh ? 96 : 0))), { duration: cl(Math.abs(y - scrollY) / 4200, 1.1, 3.2), easing: x => ss(0, 1, x) }); }));
  // the first moment: the eagle draws itself where the logo stands
  const im = $('eagle').firstElementChild, cv = $('eagle').lastElementChild; let shown = false; const show = () => { if (shown) return; shown = true; im.style.opacity = 1; cv.style.opacity = 0; };
  if (scrollY < 40) { im.style.opacity = 0; setTimeout(() => { if (!sheet.naturalWidth) show(); }, 1500); sheet.decode().then(() => { if (shown) return; let t0 = 0; const st = t => { if (shown) return; t0 ||= t; const k = (t - t0) / 2900; if (k >= 1) { ghost(cv, 47); show(); return; } ghost(cv, k * 47); requestAnimationFrame(st); }; requestAnimationFrame(st); }, show); }
  // the bars grow once, when you reach them
  const io = new IntersectionObserver(l => l.forEach(x => { if (x.isIntersecting) { x.target.classList.remove('wait'); io.unobserve(x.target); } }), { threshold: .35 }); for (const e of [$('types').parentNode, $('blist')]) { e.classList.add('wait'); io.observe(e); }
}

/* the menu on small screens */
const nb = $('nb'), nl = $('nl'), shut = () => { nl.classList.remove('on'); nb.setAttribute('aria-expanded', false); nb.textContent = 'Menu'; };
nb.addEventListener('click', () => { const on = nl.classList.toggle('on'); nb.setAttribute('aria-expanded', on); nb.textContent = on ? 'Close' : 'Menu'; }); if (calm) nl.addEventListener('click', shut);

/* ---------- 6. The small terminal ---------- */
const FILES = { 'names.txt': 'bob\nanna\nbob\ncarl\nanna\nbob', 'start-here.txt': 'Welcome. Try: cat names.txt' };
const order = [[0, 1, 2, 3, 4, 5], [1, 4, 0, 2, 5, 3]], NAMES = FILES['names.txt'].split('\n'), pipe = $('pipe'), cols = [...pipe.children];
const chips = NAMES.map((n, i) => { const g = document.createElement('span'), c = document.createElement('span'); g.className = 'chip idle'; c.className = 'chip ' + n; g.textContent = c.textContent = n; pipe.append(g, c); return { n, g, c, i }; });
let stage = 0;
function chipsMove() {
  const spot = (col, row) => [cols[col].offsetLeft + 12, 76 + row * 34], wd = cols[0].offsetWidth - 24;
  chips.forEach(k => { k.g.style.width = k.c.style.width = wd + 'px'; const a = spot(0, k.i); k.g.style.transform = `translate(${a[0]}px,${a[1]}px)`;
    let s = a, o = stage ? 1 : 0, txt = k.n;
    if (stage === 2) s = spot(1, order[1].indexOf(k.i));
    if (stage === 3) { const u = ['anna', 'bob', 'carl'], same = order[1].filter(i => NAMES[i] === k.n); s = spot(2, u.indexOf(k.n)); o = same.at(-1) === k.i ? 1 : 0; txt = `${same.length} ${k.n}`; }
    k.c.style.transform = `translate(${s[0]}px,${s[1]}px)`; k.c.style.opacity = o; if (stage === 3) setTimeout(() => stage === 3 && (k.c.textContent = txt), calm ? 0 : 620); else k.c.textContent = txt; });
  cols.forEach((c, i) => c.classList.toggle('on', i < stage));
}
const names = f => { if (!(f in FILES)) throw `No such file or directory`; return FILES[f].split('\n'); };
const read = (c, a, s) => { const f = a.filter(x => x[0] !== '-'); return f.length ? f.flatMap(x => { try { return names(x); } catch (e) { throw `${c}: ${c === 'sort' ? 'cannot read: ' : ''}${x}: ${e}`; } }) : s; };
const need = (c, s) => { if (!s) throw `${c}: this small terminal needs a file or a pipe here`; return s; };
const cmp = (a, b) => a < b ? -1 : a > b ? 1 : 0;
const C = {
  ls: () => Object.keys(FILES), pwd: () => ['/home/user/academy'], whoami: () => ['user'], echo: a => [a.join(' ')],
  cat: (a, s) => need('cat', read('cat', a, s)),
  sort: (a, s) => { const l = [...need('sort', read('sort', a, s))], n = a.some(x => /^-\w*n/.test(x)); l.sort(n ? (x, y) => (parseFloat(x) || 0) - (parseFloat(y) || 0) || cmp(x, y) : cmp); return a.some(x => /^-\w*r/.test(x)) ? l.reverse() : l; },
  uniq: (a, s) => { const o = []; for (const l of need('uniq', read('uniq', a, s))) o.at(-1)?.[1] === l ? o.at(-1)[0]++ : o.push([1, l]); return o.map(([n, l]) => a.includes('-c') ? String(n).padStart(7) + ' ' + l : l); },
  wc: (a, s) => { const l = need('wc', read('wc', a, s)); return [String(l.length)]; },
  head: (a, s) => { const n = parseInt((a.join(' ').match(/-n? ?(\d+)/) || [])[1] ?? 10); return need('head', read('head', a.filter(x => !/^\d+$/.test(x)), s)).slice(0, n); },
  grep: (a, s) => { const [w, ...f] = a.filter(x => x[0] !== '-'); if (!w) throw 'usage: grep WORD FILE'; return need('grep', read('grep', f, s)).filter(l => l.includes(w)); },
  help: () => ['You can use: ls, cat, sort, uniq, wc -l, head, grep, echo, pwd, clear', 'Files here: ' + Object.keys(FILES).join(', ')],
};
const out = $('out'), say = $('say'), cmd = $('cmd'), done = [], hist = []; let hi = 0;
const put = (t, c) => { const e = document.createElement('span'); if (c) e.className = c; e.textContent = t; out.append(e); };
const tell = (k, h) => { say.className = k; say.innerHTML = h; };
function run(line) {
  put('user@pentrix', 'u'); put('  ~/academy\n', 'p'); put('$ ', 'p'); put(line + '\n');
  line = line.trim(); if (!line) return; done.push(line); if (done.length > 30) done.shift();
  if (line === 'clear') { out.textContent = ''; return; }
  let s = null; const seen = [];
  try {
    if (/[;&<>`$]/.test(line)) throw 'This small terminal knows only simple commands and the pipe |';
    for (const part of line.split('|')) { const [c, ...a] = (part.match(/"[^"]*"|'[^']*'|\S+/g) || []).map(x => x.replace(/^(['"])(.*)\1$/, '$2')); if (!c) throw 'bash: syntax error near unexpected token `|\''; if (!Object.hasOwn(C, c)) throw `bash: ${c}: command not found`; s = C[c](a, s); seen.push(c + (c === 'uniq' && a.includes('-c') ? ' -c' : '')); }
    put(s.join('\n') + (s.length ? '\n\n' : '\n'));
  } catch (e) { put((typeof e === 'string' ? e : 'Something went wrong') + '\n\n', 'e'); tell('no', /not found/.test(e) ? 'This command does not exist here. Look for a typing mistake, or type <code>help</code>.' : 'Look at the red line in the terminal. It says what is wrong.'); out.scrollTop = out.scrollHeight; return; }
  const r = s.join('\n'), good = '      2 anna\n      3 bob\n      1 carl';
  if ([...s].sort().join() === good.split('\n').sort().join()) { stage = 3; tell('ok', '<b>Right.</b> <code>sort</code> put the equal names together, so <code>uniq -c</code> could count them.'); }
  else if (seen.at(-1) === 'uniq -c') { stage = 1; tell('no', 'Almost. <code>uniq</code> counts only equal lines that stand next to each other. Put <code>sort</code> in front of it.'); }
  else if (seen.at(-1) === 'sort' && r === 'anna\nanna\nbob\nbob\nbob\ncarl') { stage = 2; tell('', 'Good. Equal names stand together now. Add one more pipe: <code>| uniq -c</code>'); }
  else if (r === FILES['names.txt']) { stage = 1; tell('', 'These are the six names from the file. Now give them to <code>sort</code> with a pipe.'); }
  else tell('', 'That works too. The goal is still open: count every name.');
  chipsMove(); out.scrollTop = out.scrollHeight;
}
put('Type help to see what you can do.\n\n');
$('f').addEventListener('submit', e => { e.preventDefault(); hist.push(cmd.value); hi = hist.length; run(cmd.value); cmd.value = ''; });
cmd.addEventListener('keydown', e => { if (e.key === 'ArrowUp' && hi > 0) { cmd.value = hist[--hi]; e.preventDefault(); } if (e.key === 'ArrowDown') { hi = Math.min(hist.length, hi + 1); cmd.value = hist[hi] ?? ''; e.preventDefault(); } });
document.querySelectorAll('.term .keys button').forEach(b => b.addEventListener('click', () => run(b.dataset.c)));
new ResizeObserver(chipsMove).observe(pipe);

/* ---------- 7. The shop with the missing rule. Everything happens on this page ---------- */
const INV = { 1040: ['Carl', [['USB stick, 64 GB', 11.5], ['Cable, 2 m', 6]]], 1041: ['Anna', [['Notebook', 4.5], ['Pen, blue', 2]]], 1042: ['Bob', [['Keyboard', 49], ['Mouse', 19]]] }, eur = n => '€ ' + n.toFixed(2);
const H = { fixed: false, proof: 0, shut: 0, own: 0 }, view = $('view'), num = $('num'), hs = $('hsay'), steps = [...$('steps').children], esc = t => String(t).replace(/[^\w-]/g, '');
const hint = (k, h) => { hs.className = k; hs.innerHTML = h; };
function shop() {
  const end = H.shut && H.own, at = end ? 4 : H.fixed ? 3 : H.proof ? 2 : 1; steps.forEach((l, i) => l.className = i < at ? 'ok' : i === at ? 'on' : '');
  $('code').classList.toggle('fixed', H.fixed); $('fix').textContent = H.fixed ? 'Take the rule away' : 'Add the missing rule'; $('cs').textContent = H.fixed ? 'The rule is in' : 'The code of the shop';
  const f = $('find'); f.hidden = !end; $('proof').textContent = H.proof ? `Anna opened invoice ${H.proof}. It belongs to ${INV[H.proof][0]}.` : '';
}
function visit(v, quiet) {
  v = esc(v).slice(0, 5); num.value = v; const i = Object.hasOwn(INV, v) ? INV[v] : null, mine = v === '1041';
  if (!i) { view.innerHTML = `<div class="shut"><b>404</b><p>There is no invoice with the number ${v || 'that you typed'}.</p></div>`; hint('', 'Nothing here. Numbers often follow each other. Try one that is close to yours.'); return; }
  if (!mine && H.fixed) { H.shut = 1; view.innerHTML = '<div class="shut"><b>403</b><p>This invoice does not belong to you.</p></div>'; hint('ok', H.own ? '<b>Repaired and proven.</b> The other invoice is closed and yours still opens. Your report is ready below.' : '<b>Closed.</b> Now open number 1041 once more. A good repair does not lock out the right person.'); shop(); return; }
  view.innerHTML = `<div class="inv${mine ? '' : ' other'}"><h4>Invoice ${v}</h4><p>For ${i[0]}</p><table>${i[1].map(([n, p]) => `<tr><td>${n}</td><td>${eur(p)}</td></tr>`).join('')}<tr><td>Total</td><td>${eur(i[1].reduce((s, x) => s + x[1], 0))}</td></tr></table>${mine ? '' : `<p class="st">You are Anna. This is the invoice of ${i[0]}.</p>`}</div>`;
  if (mine) { if (H.fixed) { H.own = 1; hint('ok', H.shut ? '<b>Repaired and proven.</b> The other invoice is closed and yours still opens. Your report is ready below.' : 'Yours still opens. Now try the invoice of somebody else.'); } else if (!quiet) hint('', 'This one is yours. That is how it should be. Now try another number.'); }
  else { H.proof = +v; hint('no', `<b>You found it.</b> The shop showed Anna the invoice of ${i[0]}. It never asked who she is. Now repair it.`); }
  shop();
}
$('addr').addEventListener('submit', e => { e.preventDefault(); visit(num.value); });
document.querySelectorAll('.bro .keys button').forEach(b => b.addEventListener('click', () => visit(b.dataset.n)));
$('fix').addEventListener('click', () => { H.fixed = !H.fixed; H.shut = H.own = 0; shop(); hint('', H.fixed ? (H.proof ? 'The rule is in. Never trust a repair that you did not test: open the other invoice again.' : 'The rule is in. But what was wrong without it? Take it away once and look.') : 'The rule is gone. The shop is open for everybody again.'); });
visit('1041', true); shop();

/* ---------- 8. The exam question ---------- */
const WHO = ['You', 'Group', 'All others'], bits = [[1, 1, 1], [0, 0, 0], [0, 0, 0]], VAL = [4, 2, 1];
$('rwx').innerHTML = WHO.map((w, i) => `<fieldset><legend>${w}</legend>${['read', 'write', 'run'].map((n, j) => `<button type="button" data-i="${i}" data-j="${j}" aria-label="${w}: ${n}">${'rwx'[j]}</button>`).join('')}</fieldset>`).join('');
function rights() {
  const n = bits.map(b => b.reduce((s, x, j) => s + x * VAL[j], 0));
  document.querySelectorAll('#rwx button').forEach(b => b.setAttribute('aria-pressed', !!bits[b.dataset.i][b.dataset.j]));
  $('chm').innerHTML = `chmod <b>${n.join('')}</b> backup.sh`;
  const full = n.join('');
  $('ans').textContent = full === '750' ? 'Right. The group has read 4 and run 1, together 5. All others have nothing, and that is 0.' : n[2] ? 'All others may do nothing. Take their letters away.' : n[0] !== 7 ? 'You need all three: read 4, write 2 and run 1 make 7.' : n[1] ? `Your group has ${n[1]} now. It should read and run, but not write.` : 'Read counts 4, write counts 2, run counts 1. Now give your group what it needs.';
}
$('rwx').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { bits[b.dataset.i][b.dataset.j] ^= 1; rights(); } }); rights();

/* ---------- 9. Lists ---------- */
$('types').innerHTML = [['One answer', 14], ['Several answers', 6], ['Fill in the blank', 8], ['Match or put in order', 4], ['Read the output', 4], ['Do it in the terminal', 4]].map(([t, n]) => `<li>${t}<b>${n}</b><i style="width:${n / 14 * 100}%"></i></li>`).join('');
$('grp').innerHTML = [['Find computers and services', 'nmap  masscan  netdiscover  arp-scan  dnsrecon  whatweb'], ['Websites', 'ffuf  gobuster  dirsearch  wfuzz  sqlmap  wafw00f  testssl.sh'], ['Passwords', 'john  hashcat  hydra  medusa  cewl  hashid'], ['Network traffic', 'wireshark  tcpdump  bettercap  scapy  impacket'], ['Wi-Fi', 'aircrack-ng  wifite  hcxdumptool  hcxtools'], ['Programs from the inside', 'gdb  strace  ltrace  binwalk  pwntools']].map(([t, l]) => `<div><h3>${t}</h3><span>${l.split('  ').map(x => `<span class="nw">${x}</span>`).join(', ')}</span></div>`).join('');
$('blist').innerHTML = [[1, 2.2, 'Plain Debian with KDE, to prove that the build works.'], [2, 1.17, 'Xfce instead of KDE, and the name The PenTrix OS.'], [3, 1.2, 'The look: eagle start menu, start animation, wallpaper.'], [4, 1.37, 'The first Academy chapters, the terminal and the security tools.'], [5, 1.67, 'All 24 chapters with exams, Command Mastery, a dark and a light theme.'], [6, 3.15, 'More security tools and four new apps. The Academy opens in 0.8 seconds instead of 2.6, measured on the build computer.']].map(([n, g, t]) => `<li class="${n === 6 ? 'new' : ''}"><h3>Build ${n}</h3><div><div class="b" style="--w:${g / 3.15 * 100}">${g} GB</div></div><p>${t}</p></li>`).join('');

/* ---------- 10. Keep the visitor's work when a new version of the page arrives ---------- */
const hot = window.claude?.hot, start = s => { chipsMove(); (s?.done || []).forEach(run); if (s?.bits) { s.bits.forEach((b, i) => bits[i] = b); rights(); } if (s?.H) { Object.assign(H, s.H); shop(); } };
hot?.snapshot?.(() => ({ done, bits, H }));
hot?.ready ? hot.ready(start) : start(hot?.data);
window.PTX = { calm, CH, CAN, sheet, cell, ghost, ss, cl, mix, lenis, S, hook: h => { hooks.push(h); if (!calm) measure(); }, go: y => lenis ? lenis.scrollTo(y, { duration: .9 }) : scrollTo(0, y) };
}
