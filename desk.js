/* The small PenTrix computer on the page: power button, start animation, desktop, windows, terminal, labs.
   Everything is a model. It never leaves this page and it never uses the network. */
{
const $ = id => document.getElementById(id), P = window.PTX, calm = P.calm, CH = P.CH;
const el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const small = () => $('pc').clientWidth < 720;

/* ---------- icons of PenTrix: the same lines as in the system ---------- */
const B = 'stroke="#1fa8ff"', ico = d => `<svg viewBox="0 0 512 512" aria-hidden="true"><rect x="24" y="24" width="464" height="464" rx="112" fill="#0c1a2b" stroke="#3f8fc4" stroke-width="12"/><g fill="none" stroke="#f5f7fb" stroke-width="26" stroke-linecap="round" stroke-linejoin="round">${d}</g></svg>`;
const ICON = {
  learn: ico(`<path d="M172 262V336Q172 372 256 372Q340 372 340 336V262"/><path ${B} d="M396 206V300"/><path d="M256 134L408 206L256 278L104 206Z"/>`),
  tools: ico(`<path ${B} d="M256 112L384 156V256Q384 350 256 402Q128 350 128 256V156Z"/><path d="M200 256L242 298L318 214"/>`),
  labs: ico(`<path d="M214 118H298M230 118V214L146 356Q134 390 170 390H342Q378 390 366 356L282 214V118"/><path ${B} d="M190 316H322"/>`),
  term: ico(`<path d="M130 166L222 256L130 346"/><path ${B} d="M270 346H384"/>`),
  mast: ico(`<path d="M126 176L196 246L126 316"/><path ${B} d="M236 316H300"/><path ${B} d="M322 214L350 242L402 176"/>`),
  look: ico(`<rect x="122" y="140" width="268" height="232" rx="26"/><circle ${B} cx="196" cy="206" r="20"/><path ${B} d="M130 334L214 268L262 310L322 246L382 316"/>`),
  about: ico(`<circle cx="256" cy="256" r="142"/><path ${B} d="M256 244V330"/><path d="M256 180V184"/>`),
};

/* ---------- the ten practice targets. The pictures are our own drawings ---------- */
const box = (x, y, w, h, f, r = 4) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}"/>`, many = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
const PIC = {
  juice: ['#ffb14a', '#2a1605', c => box(24, 40, 272, 18, '#5a320c') + many(8, i => { const x = 24 + i % 4 * 70, y = 70 + (i >> 2) * 62; return box(x, y, 62, 54, '#46270a') + `<path d="M${x + 22} ${y + 12}h18l-3 30h-12z" fill="${['#ffb14a', '#ff7a3d', '#ffe07a', '#8fe36b'][i % 4]}"/>`; })],
  dvwa: ['#7fe08a', '#0b1f10', c => many(7, i => box(24, 44 + i * 20, 66, 13, i === 2 ? c : '#1d4426')) + box(104, 44, 192, 20, '#1d4426') + box(104, 76, 130, 22, '#f2fff4') + box(242, 76, 54, 22, c) + many(4, i => box(104, 114 + i * 17, [170, 120, 185, 90][i], 8, '#2c6338'))],
  vampi: ['#c9a2ff', '#150c26', c => `<text x="26" y="66" font-family="JetBrains Mono,monospace" font-size="14" fill="${c}">GET /users/v1</text>` + many(6, i => box(26 + [0, 16, 32, 32, 16, 0][i], 82 + i * 17, [10, 90, 150, 110, 70, 10][i], 9, ['#6b4a9c', '#8fe9bd', '#ffd98a', '#8fe9bd', '#ffd98a', '#6b4a9c'][i]))],
  graph: ['#ff86c8', '#260a1c', c => [[160, 60], [80, 105], [240, 105], [110, 165], [210, 165]].map(([x, y], i, a) => a.slice(i + 1).map(([p, q]) => `<path d="M${x} ${y}L${p} ${q}" stroke="#7a2f5b" stroke-width="2.5"/>`).join('')).join('') + [[160, 60], [80, 105], [240, 105], [110, 165], [210, 165]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="13" fill="${c}"/>`).join('')],
  goat: ['#ff9d8a', '#28100b', c => many(5, i => `<circle cx="${40 + i * 60}" cy="62" r="13" fill="${i < 3 ? c : '#5a2a20'}"/>` + (i < 4 ? box(56 + i * 60, 60, 28, 4, '#5a2a20', 2) : '')) + box(24, 94, 272, 94, '#401c14') + many(3, i => box(40, 110 + i * 18, [200, 160, 220][i], 9, '#8a4a3b')) + box(40, 166, 70, 14, c)],
  muti: ['#7dc4ff', '#081a2b', c => box(24, 40, 272, 20, '#12395c') + many(10, i => box(24 + (i % 2) * 140, 72 + (i >> 1) * 24, 132, 17, '#12395c') + box(30 + (i % 2) * 140, 76 + (i >> 1) * 24, 9, 9, c))],
  vuln: ['#5fe6d0', '#06211d', c => many(5, i => box(30 + i * 54, 158 - i * 22, 44, 30 + i * 22, i < 2 ? c : '#17544a')) + box(24, 192, 272, 4, '#17544a')],
  crapi: ['#8fb6ff', '#0a1430', c => `<path d="M70 150v-26l24-8 22-26h72l30 26 34 8v26z" fill="${c}"/><circle cx="112" cy="152" r="17" fill="#0a1430" stroke="${c}" stroke-width="7"/><circle cx="214" cy="152" r="17" fill="#0a1430" stroke="${c}" stroke-width="7"/>` + box(24, 40, 90, 12, '#1f3570') + box(206, 40, 90, 12, '#1f3570') + box(24, 180, 272, 5, '#1f3570')],
  secret: ['#ffe07a', '#231c05', c => many(3, i => `<g transform="translate(${64 + i * 92} 104) rotate(${[-20, 8, 30][i]})" fill="none" stroke="${i === 1 ? c : '#73601c'}" stroke-width="9" stroke-linecap="round"><circle r="19"/><path d="M0 19v50M0 48h15M0 66h11"/></g>`)],
  wacko: ['#ff9fb0', '#250b12', c => many(6, i => { const x = 24 + i % 3 * 94, y = 42 + (i / 3 | 0) * 76; return box(x, y, 84, 66, '#4a1a26') + `<circle cx="${x + 24}" cy="${y + 22}" r="8" fill="${c}"/><path d="M${x + 8} ${y + 56}l22-22 14 12 14-18 18 28z" fill="#8c3b4e"/>`; })],
};
const pic = k => { const [c, bg, f] = PIC[k]; return `<svg class="lp" viewBox="0 0 320 208" aria-hidden="true"><rect width="320" height="208" fill="${bg}"/><rect width="320" height="26" fill="#0007"/>${many(3, i => `<circle cx="${14 + i * 13}" cy="13" r="4" fill="#fff5"/>`)}<rect x="60" y="7" width="200" height="12" rx="6" fill="#fff2"/>${f(c)}</svg>`; };
const LABS = [
  ['juice', 'OWASP Juice Shop', 'A modern web shop with a long list of mistakes to find', 'All levels', 1], ['dvwa', 'DVWA', 'The classic: one page for each kind of mistake', 'Beginner', 1], ['vampi', 'VAmPI', 'A small API without a website around it', 'Medium', 1], ['graph', 'Damn Vulnerable GraphQL App', 'What can go wrong when one address answers every question', 'Medium', 0],
  ['goat', 'WebGoat', 'Guided lessons, step by step', 'Beginner', 0], ['muti', 'Mutillidae II', 'The whole OWASP Top 10 in one place', 'Beginner', 0], ['vuln', 'VulnerableApp', 'The same mistake in rising levels', 'Medium', 0], ['crapi', 'crAPI', 'A big, realistic API for car owners', 'Advanced', 0], ['secret', 'WrongSecrets', 'Passwords and keys in the wrong places', 'Medium', 0], ['wacko', 'WackoPicko', 'An older photo site, still good for practice', 'Medium', 0],
].map(([k, name, text, level, inside], i) => ({ k, name, text, level, inside, port: 4001 + i }));
$('lgrid').innerHTML = LABS.map((l, i) => `<li class="${i < 4 ? 'big' : ''}">${pic(l.k)}<h3>${l.name}</h3><p>${l.text}</p><small>${l.level}</small></li>`).join('');

/* ---------- the computer ---------- */
const pc = $('pc'), scr = $('scr'), W = {}; let state = 'off', top_ = 5, wall = small() ? 'w2' : 'w1', picked = false, light = false, running = null, lesson = false, timer = 0;
const WALLS = [['w1', 'The PenTrix OS'], ['w2', 'Arctic night'], ['w3', 'Moon over the fjord'], ['w4', 'Eagle eye'], ['w5', 'The PenTrix OS, light'], ['w6', 'Arctic day']];
let best = 0; try { const m = JSON.parse(localStorage.getItem('ptx-pc') || '{}'); if (WALLS.some(x => x[0] === m.wall) && m.picked) { wall = m.wall; picked = true; } light = !!m.light; if (light && !picked) wall = small() ? 'w6' : 'w5'; best = +m.best || 0; } catch { }
const keep = () => { try { localStorage.setItem('ptx-pc', JSON.stringify({ wall, picked, light, best })); } catch { } };
const status = t => { $('pst').textContent = t; };
const seat = () => { const b = pc.getBoundingClientRect(); return b.top + scrollY - Math.max(74, (innerHeight - b.height + 40) / 2); };
function power() { if (state !== 'off') return off(); const b = pc.getBoundingClientRect(); if (b.bottom > innerHeight || b.top < 70) P.go(seat()); boot(); }
function off() { clearTimeout(timer); for (const k in W) closeW(k); state = 'off'; pc.className = 'pc'; status('Switched off'); $('pwr').setAttribute('aria-label', 'Switch PenTrix on'); menu(false); }
function boot() {
  state = 'boot'; pc.className = 'pc boot' + (light ? ' lt' : ''); status('Starting'); $('pwr').setAttribute('aria-label', 'Switch PenTrix off'); setWall(wall);
  const cv = $('bcv'), g = cv.getContext('2d'), t0 = performance.now(); g.clearRect(0, 0, cv.width, cv.height);
  if (calm || !P.sheet.naturalWidth) { timer = setTimeout(desk, calm ? 300 : 1200); return; }
  const step = t => { if (state !== 'boot') return; const s = (t - t0) / 1000; P.cell(g, Math.min(47, s * 13.5), cv.width); if (s > 4.4) desk(); else requestAnimationFrame(step); }; requestAnimationFrame(step);
}
function desk() { if (state !== 'boot') return; state = 'on'; pc.className = 'pc on' + (light ? ' lt' : ''); status('Running'); timer = setTimeout(() => { if (state === 'on' && !Object.keys(W).length) open(want || 'term'); want = null; }, 650); }
let want = null;
const start = app => { scrollTo({ top: seat(), behavior: 'instant' }); if (state === 'on') open(app); else { want = app; if (state === 'off') boot(); } };
function setWall(w, by) { wall = w; if (by) { picked = true; keep(); } $('wal').style.backgroundImage = `url(pc/${w}.webp)`; scr.classList.toggle('lw', w === 'w5' || w === 'w6'); W.look?.draw(); }
function theme(l) { light = l; pc.classList.toggle('lt', l); if (!picked) setWall((l ? ['w5', 'w6'] : ['w1', 'w2'])[+small()]); W.look?.draw(); $('thm').setAttribute('aria-pressed', l); keep(); }

/* windows */
const APPS = { learn: ['PenTrix Academy', academy, 74, 80, 15, 9], tools: ['Security Tools', tools, 72, 78, 17, 12], labs: ['Lab Center', labs, 78, 86, 14, 6], term: ['Terminal', terminal, 60, 70, 26, 12], mast: ['Command Mastery', mastery, 56, 62, 24, 14], look: ['Look', look, 56, 66, 24, 16], about: ['About The PenTrix OS', about, 58, 70, 22, 13] };
function open(id) {
  menu(false); if (W[id]) { W[id].w.hidden = false; front(id); return W[id]; }
  const [name, make, w, h, x, y] = APPS[id], e = el('div', 'wi', `<div class="wt"><span class="wi-i">${ICON[id]}</span><b>${name}</b><span class="wb"><button type="button" aria-label="Hide ${name}"><svg viewBox="0 0 16 16"><path d="M3 11h10"/></svg></button><button type="button" aria-label="Make ${name} big or small"><svg viewBox="0 0 16 16"><path d="M3.5 3.5h9v9h-9z"/></svg></button><button type="button" aria-label="Close ${name}"><svg viewBox="0 0 16 16"><path d="M3.5 3.5l9 9M12.5 3.5l-9 9"/></svg></button></span></div><div class="wc"></div>`);
  e.setAttribute('role', 'group'); e.setAttribute('aria-label', name); Object.assign(e.style, { width: w + '%', height: h + '%', left: x + '%', top: y + '%' }); $('dsk').append(e);
  const [mi, ma, cl] = e.querySelectorAll('.wb button'), o = W[id] = { w: e, c: e.querySelector('.wc'), id };
  mi.onclick = () => { e.hidden = true; bar(); }; ma.onclick = () => e.classList.toggle('max'); cl.onclick = () => closeW(id); e.addEventListener('pointerdown', () => front(id));
  const t = e.querySelector('.wt'); t.addEventListener('dblclick', () => e.classList.toggle('max'));
  t.addEventListener('pointerdown', a => {
    if (a.target.closest('button') || small() || e.classList.contains('max')) return; const D = $('dsk').getBoundingClientRect(), r = e.getBoundingClientRect(), dx = a.clientX - r.left, dy = a.clientY - r.top; t.setPointerCapture(a.pointerId);
    const mv = b => { e.style.left = Math.max(-r.width * .6, Math.min(D.width - 80, b.clientX - D.left - dx)) / D.width * 100 + '%'; e.style.top = Math.max(0, Math.min(D.height - 36, b.clientY - D.top - dy)) / D.height * 100 + '%'; }, up = () => { t.removeEventListener('pointermove', mv); t.removeEventListener('pointerup', up); t.removeEventListener('pointercancel', up); };
    t.addEventListener('pointermove', mv); t.addEventListener('pointerup', up); t.addEventListener('pointercancel', up);
  });
  make(o); front(id); return o;
}
function closeW(id) { W[id]?.w.remove(); delete W[id]; if (id === 'learn') lesson = false; bar(); }
function front(id) { W[id].w.style.zIndex = ++top_; bar(id); }
function bar(id) { let best = null; for (const k in W) if (!W[k].w.hidden && (!best || +W[k].w.style.zIndex > +W[best].w.style.zIndex)) best = k; for (const k in W) W[k].w.classList.toggle('fr', k === best);
  $('tsk').replaceChildren(...Object.keys(W).map(k => { const b = el('button', k === best ? 'fr' : '', `${ICON[k]}<span>${APPS[k][0]}</span>`); b.type = 'button'; b.onclick = () => { if (k === best) { W[k].w.hidden = true; bar(); } else open(k); }; return b; })); }

/* right mouse button on the empty desktop */
const cx = $('ctx'), hideC = () => { cx.hidden = true; };
$('scr').addEventListener('contextmenu', e => { if (state !== 'on' || e.target.closest('.wi,#pan,#mnu,#ctx')) return; e.preventDefault(); const r = scr.getBoundingClientRect(); cx.replaceChildren(...[['Open the terminal', () => open('term')], ['Change the wallpaper', () => open('look')], [light ? 'Dark theme' : 'Light theme', () => theme(!light)], ['Switch off', off]].map(([t, f]) => { const b = el('button', '', t); b.type = 'button'; b.onclick = () => { hideC(); f(); }; return b; })); cx.hidden = false; cx.style.left = Math.min(e.clientX - r.left, r.width - 240) + 'px'; cx.style.top = Math.min(e.clientY - r.top, r.height - 180) + 'px'; });
$('scr').addEventListener('pointerdown', e => { if (!e.target.closest('#ctx')) hideC(); });

/* menu */
const mn = $('mnu'); function menu(on) { mn.hidden = !on; $('mbt').setAttribute('aria-expanded', on); if (on) { $('msr').value = ''; list(''); if (!small()) $('msr').focus({ preventScroll: true }); } }
function list(q) { $('mls').replaceChildren(...Object.keys(APPS).filter(k => APPS[k][0].toLowerCase().includes(q.toLowerCase())).map(k => { const b = el('button', '', `${ICON[k]}<span>${APPS[k][0]}</span>`); b.type = 'button'; b.onclick = () => open(k); return b; })); if (!$('mls').children.length) $('mls').textContent = 'No program with this name.'; }
$('msr').addEventListener('input', e => list(e.target.value)); $('msr').addEventListener('keydown', e => { if (e.key === 'Enter') $('mls').querySelector('button')?.click(); }); $('mbt').onclick = () => menu(mn.hidden); $('mof').onclick = off;
scr.addEventListener('pointerdown', e => { if (!mn.hidden && !e.target.closest('#mnu,#mbt')) menu(false); }); scr.addEventListener('keydown', e => { if (e.key === 'Escape' && !mn.hidden) { menu(false); $('mbt').focus(); } });
$('dic').replaceChildren(...Object.keys(APPS).map(k => { const b = el('button', '', `${ICON[k]}<span>${APPS[k][0].replace('About The PenTrix OS', 'About')}</span>`); b.type = 'button'; b.onclick = () => open(k); return b; }));
$('thm').onclick = () => theme(!light); $('pwr').onclick = power; $('pon').onclick = power;
const clock = () => { $('clk').textContent = new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }); }; clock(); setInterval(clock, 15000);
if (document.fullscreenEnabled) { $('ful').hidden = false; $('ful').onclick = () => document.fullscreenElement ? document.exitFullscreen() : pc.requestFullscreen().catch(() => { $('ful').hidden = true; }); document.addEventListener('fullscreenchange', () => { $('ful').textContent = document.fullscreenElement ? 'Make it small again' : 'Use the full screen'; }); }

/* ---------- Terminal ---------- */
const FS = { '~': { Desktop: 0, academy: 0, hunts: 0, 'notes.txt': 'Things to learn: pipes, rights, SSH.\nFirst the question, then the tool.' }, '~/Desktop': {}, '~/academy': { 'start-here.txt': 'Welcome. Read one idea, type one command, look what happens.', 'names.txt': 'bob\nanna\nbob\ncarl\nanna\nbob' }, '~/hunts': {} };
const T = { cwd: '~', hist: [], scope: { yes: [], no: [], perm: '' } };
const TOOL = {
  nmap: ['Find computers and services', 'finds computers, open ports and services in a network'], masscan: ['Find computers and services', 'checks very many ports in a short time'], dnsrecon: ['Find computers and services', 'collects the DNS records of a domain'], whatweb: ['Find computers and services', 'tells you what a website is made of'], whois: ['Find computers and services', 'tells you who registered a domain or an address'],
  ffuf: ['Websites', 'tries many words in a web address'], gobuster: ['Websites', 'finds hidden folders, files and subdomains'], dirsearch: ['Websites', 'finds hidden pages and brings its own word list'], sqlmap: ['Websites', 'checks a website for SQL injection'], 'testssl.sh': ['Websites', 'checks how well a server encrypts'], wafw00f: ['Websites', 'tells you if a firewall stands in front of a website'],
  john: ['Passwords', 'tests how strong stored passwords are'], hashcat: ['Passwords', 'does the same with the power of the graphics card'], wireshark: ['Network traffic', 'shows every packet on a network, line by line'], tcpdump: ['Network traffic', 'the same idea, in the terminal'], gdb: ['Programs from the inside', 'stops a program and lets you look into it'], strace: ['Programs from the inside', 'shows what a program asks the system for'],
};
const path = p => { if (!p || p === '~' || p === '/home/user') return '~'; p = p.replace(/^\/home\/user\//, '~/'); const a = (p[0] === '~' ? p : T.cwd + '/' + p).split('/'), o = []; for (const x of a) { if (x === '..') { if (o.length > 1) o.pop(); } else if (x && x !== '.') o.push(x); } return o.join('/'); };
const fileOf = p => { const f = path(p), i = f.lastIndexOf('/'), d = f.slice(0, i), n = f.slice(i + 1); return FS[d] && Object.hasOwn(FS[d], n) && FS[d][n] !== 0 ? FS[d][n] : null; };
const real = p => p.replace('~', '/home/user'), rows = a => a.map(([x, y]) => `  <b class="k">${esc(x).padEnd(small() ? 13 : 20)}</b>${esc(y)}`).join('\n');
const CMD = {
  help: () => 'Try these. They work like in a real terminal, only smaller.\n' + rows([['pentrix', 'the eagle and this computer'], ['pentrix start', 'where you are, and what you can do'], ['ls   cd   pwd', 'look around'], ['cat notes.txt', 'read a file'], ['mkdir   touch   rm', 'make and delete'], ['man nmap', 'read about a tool'], ['ptx-hunt new test', 'start a test with permission'], ['clear', 'an empty page']]),
  pwd: () => real(T.cwd), whoami: () => 'user', id: () => 'uid=1000(user) gid=1000(user) groups=1000(user)', hostname: () => 'pentrix', date: () => new Date().toString().slice(0, 24), uname: a => a.includes('-a') ? 'Linux pentrix 6.12 (a model in your browser) x86_64 GNU/Linux' : 'Linux', echo: a => esc(a.join(' ')), history: () => T.hist.map((h, i) => String(i + 1).padStart(4) + '  ' + esc(h)).join('\n'),
  ls: a => { const p = path(a.filter(x => x[0] !== '-')[0] || T.cwd), d = FS[p]; if (!d) return fileOf(p) != null ? esc(p.split('/').pop()) : no(`ls: cannot access '${a.at(-1)}': No such file or directory`); return Object.keys(d).map(n => d[n] === 0 ? `<b class="k">${esc(n)}</b>` : esc(n)).join('  '); },
  cd: a => { const p = path(a[0]); if (!FS[p]) return no(`bash: cd: ${a[0]}: No such file or directory`); T.cwd = p; return ''; },
  cat: a => a.length ? a.map(f => { const t = fileOf(f); return t == null ? no(`cat: ${f}: ${FS[path(f)] ? 'Is a directory' : 'No such file or directory'}`) : esc(t); }).join('\n') : no('cat: name a file, for example cat notes.txt'),
  mkdir: a => a.map(n => { const p = path(n), d = p.slice(0, p.lastIndexOf('/')); if (!FS[d]) return no(`mkdir: cannot create directory '${n}': No such file or directory`); if (Object.hasOwn(FS[d], p.split('/').pop())) return no(`mkdir: cannot create directory '${n}': File exists`); FS[p] = {}; FS[d][p.split('/').pop()] = 0; return ''; }).filter(Boolean).join('\n'),
  touch: a => { for (const n of a) { const p = path(n), d = p.slice(0, p.lastIndexOf('/')); if (FS[d]) FS[d][p.split('/').pop()] ??= ''; } return ''; },
  rm: a => a.filter(x => x[0] !== '-').map(n => { const p = path(n), d = p.slice(0, p.lastIndexOf('/')), k = p.split('/').pop(); if (!FS[d] || !Object.hasOwn(FS[d], k)) return no(`rm: cannot remove '${n}': No such file or directory`); if (FS[d][k] === 0) { if (!a.some(x => /^-.*r/.test(x))) return no(`rm: cannot remove '${n}': Is a directory`); delete FS[p]; } delete FS[d][k]; return ''; }).filter(Boolean).join('\n'),
  man: a => { const t = TOOL[a[0]]; return t ? `<b>${esc(a[0]).toUpperCase()}</b>\n    ${a[0]} ${t[1]}.\n\n    Group: ${t[0]}\n    Use it only on your own systems, or where you have written permission.` : a[0] ? `No manual entry for ${esc(a[0])}` : 'What manual page do you want?\nFor example, try: man nmap'; },
  pentrix: a => { switch (a[0]) {
    case undefined: return `<span class="ff"><img src="img/eagle-dark.svg" alt="The PenTrix eagle"><span><b>THE PENTRIX OS</b>\n<i>Security. Research. Learning. Engineering.</i>\n\n${rows([['System', 'a model in your browser'], ['Base', 'Debian 13'], ['Desktop', 'Xfce 4.20'], ['Shell', 'bash'], ['Built by', 'MIHx01'], ['Help', 'pentrix help']])}</span></span>`;
    case 'start': return `<b>Where you are</b>\n${rows([['Started from', 'this web page'], ['Academy', '24 chapters, 195 lessons'], ['Labs', running ? LABS.find(l => l.k === running).name + ' is running' : 'none is running']])}\n\n<b>What you can do now</b>\n${rows([['pentrix learn', 'open the lessons'], ['pentrix tools', 'see the security tools'], ['pentrix lab', 'open the Lab Center'], ['pentrix help', 'first commands']])}`;
    case 'learn': open('learn'); return 'The Academy is open.'; case 'tools': open('tools'); return 'Security Tools is open.'; case 'lab': case 'labs': open('labs'); return 'The Lab Center is open.'; case 'help': return CMD.help(); case 'about': open('about'); return '';
    case 'doctor': return ['System name', 'Desktop session', 'Programs', 'Pictures and theme', 'Academy'].map(x => `  <b class="g">PASS</b>   ${x}`).join('\n') + '\n\n0 failed. This model is healthy.'; default: return no(`pentrix: I do not know "${a[0]}". Type pentrix help.`); } },
  'ptx-hunt': a => { if (a[0] === 'new' && a[1]) { const n = a[1].replace(/[^\w-]/g, ''); FS['~/hunts/' + n] = { 'notes.md': '# ' + n + '\nPermission: not set yet' }; FS['~/hunts'][n] = 0; return `Made /home/user/hunts/${n}. Only you can open it.\n\n  cd ~/hunts/${n}\n  ptx-scope set permission https://example.com/rules\n  ptx-scope add shop.example\n  ptx-scope forbid pay.shop.example\n  ptx-scope check pay.shop.example`; } return 'Start with: ptx-hunt new test'; },
  'ptx-scope': a => { const s = T.scope, x = esc(a[1] || ''), hit = (l, h) => l.some(d => h === d || h.endsWith('.' + d)); if (a[0] === 'set' && a[1] === 'permission' && a[2]) { s.perm = a[2]; return `Written down. Your permission: ${esc(a[2])}`; } if (a[0] === 'add' && x) { s.yes.push(x); return `You may test ${x}`; } if (a[0] === 'forbid' && x) { s.no.push(x); return `Leave alone: ${x}`; }
    if (a[0] === 'check' && x) return !s.perm ? '<b class="r">Stop.</b> There is no permission yet. Use: ptx-scope set permission LINK' : hit(s.no, x) ? `<b class="r">Stop.</b> ${x} is on the list of things to leave alone.` : hit(s.yes, x) ? `<b class="g">Go.</b> ${x} is in your scope.` : `<b class="r">Stop.</b> ${x} is not in your scope.`; return 'Use: ptx-scope set permission LINK, add NAME, forbid NAME, check NAME'; },
  sudo: () => 'This small model has no administrator. In PenTrix, sudo asks for your password.', exit: () => { setTimeout(() => closeW('term'), 50); return ''; }, apt: () => 'This model cannot install programs. In PenTrix they come from Debian 13.',
};
CMD.fastfetch = CMD.neofetch = () => CMD.pentrix([]);
const no = t => `<span class="r">${esc(t)}</span>`;
function terminal(o) {
  o.c.className = 'wc te'; o.c.setAttribute('data-lenis-prevent', ''); o.c.innerHTML = '<div class="to" aria-live="polite"></div><form><div class="pr"></div><label><span class="k">$</span><input aria-label="Command" autocomplete="off" autocapitalize="off" spellcheck="false"></label></form>';
  const out = o.c.querySelector('.to'), f = o.c.querySelector('form'), inp = o.c.querySelector('input'), pr = o.c.querySelector('.pr'); let at = T.hist.length;
  const head = () => `<b class="g">user@pentrix</b>  <b class="k">${esc(T.cwd)}</b>`; const prompt = () => { pr.innerHTML = head(); }; prompt();
  o.run = line => { out.insertAdjacentHTML('beforeend', `${head()}\n<b class="k">$</b> ${esc(line)}\n`); line = line.trim(); if (line) { T.hist.push(line); at = T.hist.length; const [c, ...a] = line.split(/\s+/); if (c === 'clear') out.textContent = ''; else { const r = Object.hasOwn(CMD, c) ? CMD[c](a) : Object.hasOwn(TOOL, c) ? `${esc(c)} is a real program. This page has no network, so it cannot run here.\nRead about it with: man ${esc(c)}` : no(`bash: ${c}: command not found`); out.insertAdjacentHTML('beforeend', r ? r + '\n\n' : '\n'); if (c === 'pwd' && lesson) done(); } } else out.insertAdjacentHTML('beforeend', '\n'); prompt(); o.c.scrollTop = o.c.scrollHeight; };
  f.addEventListener('submit', e => { e.preventDefault(); const v = inp.value; inp.value = ''; o.run(v); });
  inp.addEventListener('keydown', e => { if (e.key === 'ArrowUp' && at > 0) { inp.value = T.hist[--at]; e.preventDefault(); } if (e.key === 'ArrowDown') { at = Math.min(T.hist.length, at + 1); inp.value = T.hist[at] ?? ''; e.preventDefault(); } if (e.key === 'Tab' && inp.value) { const w = inp.value.split(' '), l = w.at(-1), m = (w.length > 1 ? Object.keys(FS[T.cwd] || {}) : Object.keys(CMD)).filter(x => x.startsWith(l)); if (m.length === 1) { w[w.length - 1] = m[0]; inp.value = w.join(' '); e.preventDefault(); } } });
  o.c.addEventListener('click', () => { if (!getSelection().toString()) inp.focus({ preventScroll: true }); }); o.run('pentrix'); out.insertAdjacentHTML('beforeend', 'Type <b class="g">help</b> and press Enter.\n\n'); if (!small()) inp.focus({ preventScroll: true });
}

/* ---------- Academy ---------- */
const CAN = Object.fromEntries(CH.L.map(([k], i) => [k, P.CAN.L[i]]));
let draw = null;
function done() { const e = W.learn?.c.querySelector('#ok'); if (e) { e.className = 'ok'; e.textContent = T.cwd === '~' ? 'Right. The terminal answered /home/user. This is your home folder, and you are in it now.' : `Right. The terminal answered ${real(T.cwd)}. So you are in that folder. Type cd to go home.`; } }
function academy(o) {
  o.c.className = 'wc ac'; o.c.innerHTML = `<div class="sd" data-lenis-prevent><button type="button" data-c="">Start page</button>${CH.L.map(([k, t]) => `<button type="button" data-c="${k}"><b>${k}</b>${esc(t)}</button>`).join('')}</div><div class="mn" data-lenis-prevent></div>`; const m = o.c.querySelector('.mn');
  draw = k => { lesson = k === 'B2'; o.c.querySelectorAll('.sd button').forEach(b => b.classList.toggle('on', b.dataset.c === k)); m.scrollTop = 0; const t = CH.L.find(x => x[0] === k);
    m.innerHTML = !k ? `<div class="hd"><img src="${light ? 'img/eagle-light.svg' : 'img/eagle-dark.svg'}" alt=""><div><h4>Welcome to the Academy</h4><p>Start with the first commands. You need no knowledge for this.</p></div><button type="button" class="pb" data-c="B2">Start</button></div><dl><div><dt>24</dt><dd>chapters</dd></div><div><dt>195</dt><dd>lessons</dd></div><div><dt>119</dt><dd>commands</dd></div><div><dt>24</dt><dd>exams</dd></div></dl><p>Choose a chapter on the left to see what you can do after it.</p>`
      : k === 'B2' ? `<h4>Where am I?</h4><p>A terminal always stands in one folder. Every command works from there. So the first question is always: where am I?</p><p>The command <code>pwd</code> prints the folder that you are in. The letters stand for "print working directory".</p><div class="tk"><b>Your task</b><span>Open the terminal, type <code>pwd</code> and press Enter.</span></div><p id="ok" role="status">I am waiting for your command.</p><button type="button" class="pb" data-t>Open the terminal</button>`
      : `<h4>${esc(t[1])}</h4><p>After this chapter you can ${CAN[k]}.</p><p>In PenTrix the lesson stands here, with a real terminal next to it. On this page you can try the first lesson.</p><button type="button" class="pb" data-c="B2">Try the first lesson</button>`; };
  o.c.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if ('t' in b.dataset) { const t = open('term'); if (!small()) { Object.assign(o.w.style, { left: '1%', width: '55%', top: '4%' }); Object.assign(t.w.style, { left: '50%', width: '49%', top: '24%' }); } t.c.querySelector('input').focus({ preventScroll: true }); } else if ('c' in b.dataset) draw(b.dataset.c); }); draw('');
}

/* ---------- Security Tools ---------- */
function tools(o) {
  o.c.className = 'wc ac'; o.c.innerHTML = `<div class="sd" data-lenis-prevent><input type="search" placeholder="Search: port, website ..." aria-label="Search the tools"><div></div></div><div class="mn" data-lenis-prevent></div>`; const m = o.c.querySelector('.mn'), l = o.c.querySelector('.sd div'), s = o.c.querySelector('input');
  const show = k => { l.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.k === k)); m.innerHTML = !k ? `<h4>Before you start</h4><p>These tools can do damage. Answer four questions first.</p><ol><li>Where is the written permission?</li><li>What may you test?</li><li>What must you leave alone?</li><li>Which checklist fits this test?</li></ol><p>Then choose a tool on the left.</p>` : `<h4>${k}</h4><p>${k} ${TOOL[k][1]}.</p><p class="so">Group: ${TOOL[k][0]}</p><div class="tk"><b>Practice first</b><span>Try it on a lab on your own computer before you use it in a test with permission.</span></div><button type="button" class="pb" data-m="${k}">Read about it in the terminal</button>`; };
  const fill = q => { const a = Object.keys(TOOL).filter(k => (k + TOOL[k].join(' ')).toLowerCase().includes(q.toLowerCase())); l.innerHTML = (q ? '' : '<button type="button" data-k="">Before you start</button>') + a.map(k => `<button type="button" data-k="${k}"><b class="tn">${k}</b></button>`).join('') || '<p>No tool with this word.</p>'; };
  s.addEventListener('input', () => fill(s.value)); o.c.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.m) { const t = open('term'); t.run('man ' + b.dataset.m); } else show(b.dataset.k); }); fill(''); show('');
}

/* ---------- Lab Center ---------- */
function labs(o) {
  o.c.className = 'wc la'; o.c.setAttribute('data-lenis-prevent', ''); let one = null, say = 'Only one lab runs at a time. Every lab stays on this computer.';
  const btn = l => running === l.k ? `<button type="button" data-s="${l.k}">Stop</button><button type="button" class="pb" data-o="${l.k}">Open</button>` : `<button type="button" class="pb" data-r="${l.k}">Run</button><button type="button" data-o="${l.k}">Details</button>`;
  o.draw = () => { const l = LABS.find(x => x.k === one); o.c.innerHTML = l ? `<button type="button" class="bk" data-o="">Back to all labs</button><div class="ld">${pic(l.k)}<div><h4>${l.name}</h4><p>${l.text}.</p><p class="st${running === l.k ? ' on' : ''}">${running === l.k ? 'Running' : 'Stopped'}</p><dl class="fa"><dt>Address</dt><dd><code>127.0.0.1:${l.port}</code></dd><dt>Level</dt><dd>${l.level}</dd><dt>Comes with</dt><dd>${l.inside ? 'the ISO, works without internet' : 'one click, downloaded once'}</dd></dl><div class="lb">${running === l.k ? `<button type="button" data-s="${l.k}">Stop</button>` : `<button type="button" class="pb" data-r="${l.k}">Run</button>`}</div><p class="so">The picture is a drawing. In PenTrix the real lab opens in the browser.</p></div></div>` : `<p class="lsay" role="status">${say}</p><div class="lg">${LABS.map(l => `<div class="lc${running === l.k ? ' on' : ''}">${pic(l.k)}<b>${l.name}</b><span class="st${running === l.k ? ' on' : ''}">${running === l.k ? 'Running' : 'Stopped'}</span><div class="lb">${btn(l)}</div></div>`).join('')}</div>`; };
  o.c.addEventListener('click', e => { const b = e.target.closest('button'), d = b?.dataset; if (!d) return; if (d.r) { const old = LABS.find(l => l.k === running), n = LABS.find(l => l.k === d.r); say = old && old !== n ? `${n.name} is running. ${old.name} was stopped, because only one lab runs at a time.` : `${n.name} is running at 127.0.0.1:${n.port}.`; running = d.r; } else if (d.s) { say = `${LABS.find(l => l.k === d.s).name} is stopped. Nothing is left running.`; running = null; } else if ('o' in d) { one = d.o || null; o.c.scrollTop = 0; } const y = o.c.scrollTop; o.draw(); o.c.scrollTop = y; }); o.draw();
}

/* ---------- Command Mastery: read the task, type the command ---------- */
const TASK = [
  ['Show all files in this folder, also the hidden ones.', /^ls\s+(-\w*[aA]\w*|--all|--almost-all)(\s+-\w+)*$/, 'ls -a', 'The letter a stands for all. Hidden files begin with a dot.'], ['Go one folder up.', /^cd\s+\.\.\/?$/, 'cd ..', 'Two dots always mean the folder above.'], ['Go home. The shortest way counts.', /^cd(\s+~\/?)?$/, 'cd', 'cd without a name brings you to your home folder.'],
  ['Make a folder with the name test.', /^mkdir\s+(-p\s+)?(\.\/)?test\/?$/, 'mkdir test', 'mkdir is short for make directory.'], ['Copy a.txt to b.txt.', /^cp\s+(-\w+\s+)?a\.txt\s+(\.\/)?b\.txt$/, 'cp a.txt b.txt', 'First the source, then the target.'], ['Give old.txt the new name new.txt.', /^mv\s+(-\w+\s+)?old\.txt\s+(\.\/)?new\.txt$/, 'mv old.txt new.txt', 'Linux has no own command for renaming. Moving does it.'],
  ['Show the last lines of log.txt.', /^tail(\s+-(n\s*)?\d+)?\s+log\.txt$/, 'tail log.txt', 'tail shows the end, head shows the beginning.'], ['Find the word error in log.txt.', /^grep\s+(-\w+\s+)*["']?error["']?\s+log\.txt$/, 'grep error log.txt', 'First the word, then the file.'], ['Count the lines of names.txt.', /^(wc\s+-l\s+(<\s*)?names\.txt|cat\s+names\.txt\s*\|\s*wc\s+-l)$/, 'wc -l names.txt', 'wc counts. The letter l stands for lines.'],
  ['Only you may read and write key.txt. Nobody else may do anything.', /^chmod\s+(0?600|u=rw,go=|u=rw,g=,o=)\s+key\.txt$/, 'chmod 600 key.txt', 'Read counts 4 and write counts 2, together 6. Group and others get 0.'], ['Which user are you?', /^(whoami|id(\s+-un)?)$/, 'whoami', 'It is one word: who am I.'], ['How much space is free on the disks? Use sizes that people can read.', /^df\s+(-\w*[hH]\w*|--human-readable)$/, 'df -h', 'df is short for disk free, h for human readable.'],
  ['Open the manual of tar.', /^(man\s+(1\s+)?tar|info\s+tar)$/, 'man tar', 'man opens the manual. The letter q closes it.'], ['Find all files in /etc that end with .conf.', /^find\s+\/etc\/?\s+(-type\s+f\s+)?-i?name\s+(["'])\*\.conf\2(\s+-type\s+f)?$/, 'find /etc -name "*.conf"', 'The quotes are important. Without them the shell reads the star before find does.'],
];
function mastery(o) {
  o.c.className = 'wc cm'; o.c.setAttribute('data-lenis-prevent', ''); let at = 0, res = [], ok = false;
  const show = (m = '', k = '') => { const t = TASK[at]; o.c.innerHTML = at >= TASK.length ? `<p class="cq">${res.filter(x => x).length} of ${TASK.length} without help</p><p>PenTrix itself trains 119 commands with 559 tasks like these.</p><div class="lb"><button type="button" class="pb" data-a="new">Once more</button></div>`
    : `<div class="cd" aria-hidden="true">${TASK.map((_, i) => `<i class="${i < res.length ? (res[i] ? 'y' : 'n') : ''}"></i>`).join('')}</div><p class="cq">${t[0]}</p><form><input aria-label="Your command" autocomplete="off" autocapitalize="off" spellcheck="false" ${ok ? 'readonly' : ''} value="${ok ? esc(o.val) : ''}"><button class="pb">${ok ? 'Next' : 'Check'}</button></form><p class="ca ${k}" role="status">${m || 'Type the command and press Enter.'}</p><div class="cl"><span>Task ${at + 1} of ${TASK.length}${best ? `. Your best: ${best}` : ''}</span>${ok ? '' : '<button type="button" class="bk" data-a="help">Show the answer</button>'}</div>`; if (!small() || ok) o.c.querySelector('input')?.focus({ preventScroll: true }); };
  o.c.addEventListener('submit', e => { e.preventDefault(); if (ok) { ok = false; at++; if (at >= TASK.length) { best = Math.max(best, res.filter(x => x).length); keep(); } show(); return; } const v = o.c.querySelector('input').value.trim().replace(/^\$\s*/, ''); if (!v) return; const t = TASK[at]; if (t[1].test(v)) { ok = true; o.val = v; res[at] ??= 1; show(`<b>Right.</b> ${t[3]}`, 'ok'); } else { const c = v.split(/\s+/)[0], g = t[2].split(' ')[0]; o.c.querySelector('.ca').className = 'ca no'; o.c.querySelector('.ca').innerHTML = c === g ? `<b>${esc(c)}</b> is the right command. Look again at what stands behind it.` : 'Not this one. Read the task again, or look at the answer.'; o.c.querySelector('input').select(); } });
  o.c.addEventListener('click', e => { const a = e.target.closest('[data-a]')?.dataset.a; if (a === 'new') { at = 0; res = []; ok = false; show(); } if (a === 'help') { res[at] = 0; const t = TASK[at]; o.c.querySelector('.ca').className = 'ca'; o.c.querySelector('.ca').innerHTML = `<code>${esc(t[2])}</code> ${t[3]} Now type it yourself.`; o.c.querySelector('input').focus({ preventScroll: true }); } });
  show();
}

/* ---------- Look and About ---------- */
function look(o) { o.c.className = 'wc lo'; o.c.setAttribute('data-lenis-prevent', ''); o.draw = () => { o.c.innerHTML = `<h4>Theme</h4><div class="sg"><button type="button" data-l="0" aria-pressed="${!light}">Dark</button><button type="button" data-l="1" aria-pressed="${light}">Light</button></div><h4>Wallpaper</h4><div class="wg">${WALLS.map(([k, n]) => `<button type="button" data-w="${k}" aria-pressed="${k === wall}" aria-label="${n}"><img src="pc/${k}.webp" alt="" loading="lazy"><span>${n}</span></button>`).join('')}</div>`; }; o.c.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const w = b.dataset.w, l = b.dataset.l; if (w) setWall(w, true); else theme(l === '1'); o.c.querySelector(w ? `[data-w="${w}"]` : `[data-l="${l}"]`)?.focus({ preventScroll: true }); }); o.draw(); }
function about(o) { o.c.className = 'wc lo'; o.c.setAttribute('data-lenis-prevent', ''); o.c.innerHTML = `<div class="hd"><img src="img/eagle-dark.svg" alt="" class="dk"><img src="img/eagle-light.svg" alt="" class="li"><div><h4>The PenTrix OS</h4><p>An independent Linux based on Debian, for learning, bug bounty work and security tests with permission.</p></div></div><dl class="fa"><dt>Based on</dt><dd>Debian 13</dd><dt>Desktop</dt><dd>Xfce 4.20</dd><dt>Programs</dt><dd>GNU GPL, version 3 or later</dd><dt>Lessons</dt><dd>CC BY 4.0: share them and name us</dd><dt>Built by</dt><dd>MIHx01, Muhammad Izaz Haider</dd></dl><p class="so">Almost everything else was made by other people. Thank you.</p>`; }

$('thm').setAttribute('aria-pressed', light);
document.querySelectorAll('[data-app]').forEach(b => b.addEventListener('click', e => { e.preventDefault(); start(b.dataset.app); }));
status('Switched off');
window.PTXPC = { start, boot, off, open, get state() { return state; } };
}
