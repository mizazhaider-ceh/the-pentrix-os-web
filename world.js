/* The Arctic of The PenTrix OS, drawn live by the graphics card (WebGL2, no library).
   The left mountain is Linux and blue, the right one is pentesting and red. Mountains, islands, shadows and the northern lights were made with our own program and saved as data in the folder w/. */
class World {
  constructor(canvas) {
    const gl = this.gl = canvas.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance', stencil: false });
    if (!gl) throw Error('no WebGL2');
    this.cv = canvas; this.scale = 1; this.ready = false; this.reflect = true;
    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); this.ready = false; this.onlost?.(); });
  }

  async load(progress = () => {}) {
    const names = ['land-height.webp', 'isle-height.webp', 'land-s.jpg', 'isle-s.jpg', 'aurora.jpg', 'noise.webp']; let n = 0;
    const get = async f => { const r = await fetch('w/' + f); if (!r.ok) throw Error(f); const b = await createImageBitmap(await r.blob(), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }); progress(++n / names.length); return b; };
    const [lh, ih, land, isle, aur, noise] = await Promise.all(names.map(get)), gl = this.gl;
    const small = innerWidth < 700 || gl.getParameter(gl.MAX_TEXTURE_SIZE) < 4096;
    const height = (img, k, o) => { const c = new OffscreenCanvas(img.width, img.height), x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0); const d = x.getImageData(0, 0, img.width, img.height).data, h = new Float32Array(img.width * img.height); for (let i = 0; i < h.length; i++) h[i] = (d[4 * i] * 256 + d[4 * i + 1]) / k - o; return h; };
    this.H = height(lh, 6, 10); this.IH = height(ih, 100, 4);
    this.T = { land: this.tex(land, 1), isle: this.tex(isle, 1), aur: this.tex(aur, 1, gl.CLAMP_TO_EDGE), noise: this.tex(noise, 1, gl.REPEAT) };
    this.build(small); await this.programs(); this.size(); this.ready = true; this.small = small;
  }
  /* the sharp pictures come when everything already runs; quiet() waits until nobody scrolls */
  async sharp(quiet) {
    if (this.small || navigator.connection?.saveData) return;
    for (const [k, f] of [['isle', 'isle.jpg'], ['land', 'land.jpg']]) { const r = await fetch('w/' + f); if (!r.ok) return; const b = await createImageBitmap(await r.blob(), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }); await quiet(); if (!this.ready) return; const old = this.T[k]; this.T[k] = this.tex(b, 1); this.gl.deleteTexture(old); b.close(); }
  }

  tex(img, k, wrap = this.gl.CLAMP_TO_EDGE) {
    const gl = this.gl, t = gl.createTexture(); let src = img;
    if (k !== 1) { src = new OffscreenCanvas(img.width * k, img.height * k); src.getContext('2d').drawImage(img, 0, 0, src.width, src.height); }
    gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB8, gl.RGB, gl.UNSIGNED_BYTE, src); gl.generateMipmap(gl.TEXTURE_2D);
    for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, wrap], [gl.TEXTURE_WRAP_T, wrap]]) gl.texParameteri(gl.TEXTURE_2D, a, b);
    const e = gl.getExtension('EXT_texture_filter_anisotropic'); if (e) gl.texParameterf(gl.TEXTURE_2D, e.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(e.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
    return t;
  }

  /* height of the land in metres */
  at(x, z) { const n = 1024, a = Math.min(n - 2, Math.max(0, (x + 4608) / 9 - .5)), b = Math.min(n - 2, Math.max(0, z / 9 - .5)), i = a | 0, j = b | 0, u = a - i, w = b - j, H = this.H, p = j * n + i; return (H[p] * (1 - u) + H[p + 1] * u) * (1 - w) + (H[p + n] * (1 - u) + H[p + n + 1] * u) * w; }

  mesh(h, idx) {
    const gl = this.gl, v = gl.createVertexArray(); gl.bindVertexArray(v);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, h, gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 1, gl.FLOAT, false, 0, 0);
    const sets = idx.map(a => { const b = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, b); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, a, gl.STATIC_DRAW); return { b, n: a.length }; });
    gl.bindVertexArray(null); return { v, sets };
  }

  build(small) {
    const gl = this.gl, n = 1024;
    const eyes = [[0, 900, -3000], [-40, 300, -1700], [0, 60, -900], [0, 7, 0], [150, 260, 300], [500, 700, 700], [900, 1300, 1300], [300, 500, 500], [-150, 260, 300], [-500, 700, 700], [-900, 1300, 1300], [-300, 500, 500], [0, 1250, 900], [500, 1300, -300], [0, 950, -2600], [-500, 1200, 100]];
    const grid = (h, w, x0, y0, m, st, min, ox, oz, sx) => { const o = new Uint32Array(6 * Math.ceil(m / st) ** 2); let k = 0;
      for (let j = 0; j + st < m; j += st) for (let i = 0; i + st < m; i += st) { const a = (y0 + j) * w + x0 + i, b = a + st, c = a + st * w, d = c + st, A = h[a], B = h[b], C = h[c], D = h[d]; if (Math.max(A, B, C, D) < min) continue;
        if (sx) { const L = sx * st, nx = -(B + D - A - C) / 2 / L, nz = -(C + D - A - B) / 2 / L, X = ox + (i + st / 2) * sx, Z = oz + (j + st / 2) * sx, Y = (A + B + C + D) / 4; let see = false; for (const e of eyes) if (nx * (e[0] - X) + (e[1] - Y) + nz * (e[2] - Z) > -L * 1.2) { see = true; break; } if (!see) continue; }
        if (Math.abs(A - D) < Math.abs(B - C)) { o[k++] = a; o[k++] = c; o[k++] = d; o[k++] = a; o[k++] = d; o[k++] = b; } else { o[k++] = a; o[k++] = c; o[k++] = b; o[k++] = b; o[k++] = c; o[k++] = d; } }
      return o.slice(0, k); };
    const fine = grid(this.H, n, 0, 0, n, small ? 2 : 1, -1, -4603.5, 4.5, 9), rough = grid(this.H, n, 0, 0, n, small ? 4 : 3, -1, -4603.5, 4.5, 9);
    this.land = this.mesh(this.H, [fine, rough]);
    const tiles = [-150, -430, 93, -215, -470, 68.2, 128, -820, 108.5, 190, -770, 62, -250, -1220, 186, -160, -1290, 77.5, 330, -1500, 232.5, 230, -1430, 83.7, -460, -1950, 294.5, 420, -2300, 263.5, 70, -250, 31, -46, -170, 23.2, -26, 35, 24, 28.5, 38, 24];
    this.isles = []; for (let c = 0; c < 14; c++) this.isles.push({ x: tiles[3 * c], z: tiles[3 * c + 1], r: tiles[3 * c + 2], cx: c % 4, cy: c >> 2, set: c });
    this.isle = this.mesh(this.IH, this.isles.map((t, c) => grid(this.IH, n, t.cx * 256, t.cy * 256, 256, c < 12 ? 2 : 1, -.4)));
    // two trails, each one a smooth zigzag from the shore to the top: L is Linux, R is pentesting
    this.trails = { L: this.zigzag([-1000, 1700], [-2920, 3604], -420, 3.5, 24), R: this.zigzag([1090, 1830], [2586, 3934], 470, 4.5, 20) };
    // two strands of light leave the two shores, turn around each other over the water and become one point
    const soft = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
    const strand = side => { const P = []; for (let i = 0; i <= 460; i++) { const t = i / 460, R = .70 * Math.pow(1 - t, 1.15), w = -.62 + t * Math.PI * 3.1, z = 1850 + (300 - 1850) * (1 - Math.pow(1 - t, 1.35)), k = soft(0, .16, t), u = .575 * (1 - k) + R * Math.cos(w) * k, v = .001 * (1 - k) + (.305 + R * .56 * Math.sin(w)) * k; P.push([side * u * z, Math.max(7, 6.5 + v * z), z]); } return this.ribbon(P); };
    this.strands = [strand(-1), strand(1)];
    // the bridge: two strands wound around one arc, from top to top
    const p = this.trails.L.Q.at(-1), q = this.trails.R.Q.at(-1);
    const arc = (turn, rad) => { const P = []; for (let i = 0; i <= 520; i++) { const t = i / 520, h = 4 * t * (1 - t), w = turn + t * Math.PI * 14, k = rad * Math.min(1, h * 2.2); P.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t + 330 * h + k * Math.sin(w), p[2] + (q[2] - p[2]) * t - 260 * h + k * Math.cos(w)]); } return this.ribbon(P); };
    this.bridge = [arc(0, 62), arc(Math.PI, 62)]; this.mid = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2 + 330, (p[2] + q[2]) / 2 - 260];
    const beam = o => this.ribbon(Array.from({ length: 13 }, (_, i) => [o[0], o[1] - 6 + 5600 * i / 12, o[2]])); this.beams = { L: beam(p), R: beam(q) };
    this.empty = gl.createVertexArray(); gl.bindVertexArray(null);
  }
  zigzag(A, B, wide, waves, count) {
    const gl = this.gl, P = [], N = 560, L = Math.hypot(B[0] - A[0], B[1] - A[1]), px = (B[1] - A[1]) / L, pz = -(B[0] - A[0]) / L;
    for (let i = 0; i <= N; i++) { const t = i / N, w = wide * Math.sin(t * Math.PI * 2 * waves) * Math.pow(1 - t, .75) * Math.min(1, t * 9); P.push([A[0] + (B[0] - A[0]) * t + px * w, A[1] + (B[1] - A[1]) * t + pz * w]); }
    const Q = P.map(([x, z]) => { let y = -9; for (const [a, b] of [[0, 0], [14, 0], [-14, 0], [0, 14], [0, -14]]) y = Math.max(y, this.at(x + a, z + b)); return [x, Math.max(y, 0) + 9, z]; });
    for (let k = 0; k < 4; k++) { const y = Q.map(q => q[1]); for (let i = 1; i < N; i++) Q[i][1] = Math.max((y[i - 1] + 2 * y[i] + y[i + 1]) / 4, y[i] - 3); }
    const T = this.ribbon(Q); T.count = count;
    const d = []; for (let c = 0; c < count; c++) d.push(...this.onTrail(T, c / (count - 1)), c / (count - 1));
    T.dots = gl.createVertexArray(); gl.bindVertexArray(T.dots); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(d), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 16, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 1, gl.FLOAT, false, 16, 12);
    return T;
  }
  /* a line through points, drawn as a flat band that always looks at you; s runs from 0 to 1 along it */
  ribbon(Q) {
    const gl = this.gl, N = Q.length - 1; let s = [0]; for (let i = 1; i <= N; i++) s.push(s[i - 1] + Math.hypot(Q[i][0] - Q[i - 1][0], Q[i][1] - Q[i - 1][1], Q[i][2] - Q[i - 1][2])); s = s.map(v => v / s[N]);
    const v = []; for (let i = 0; i <= N; i++) { const a = Q[Math.max(0, i - 1)], b = Q[Math.min(N, i + 1)]; for (const e of [-1, 1]) v.push(...Q[i], ...a, ...b, e, s[i]); }
    const va = gl.createVertexArray(); gl.bindVertexArray(va); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW);
    [[0, 3, 0], [1, 3, 12], [2, 3, 24], [3, 2, 36]].forEach(([l, c, o]) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, c, gl.FLOAT, false, 44, o); });
    return { Q, s, v: va, n: 2 * (N + 1) };
  }
  onTrail(T, t) { const s = T.s, Q = T.Q; let a = 0, b = s.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (s[m] <= t) a = m; else b = m; } const k = Math.min(1, Math.max(0, (t - s[a]) / (s[b] - s[a] || 1))); return Q[a].map((v, i) => v + (Q[b][i] - v) * k); }

  async programs() {   // all programs are translated at the same time, so the page does not freeze
    const gl = this.gl, par = gl.getExtension('KHR_parallel_shader_compile'), job = [];
    const HEAD = `#version 300 es
precision highp float; precision highp int;
uniform vec4 uCam,uRot,uView; uniform float uDay,uDawn,uTime,uDim,uMir,uPass; uniform vec2 uPx,uTone;
float tn(float ax){return smoothstep(0.,1.,clamp(uTone.x+uTone.y*ax,0.,1.));}
vec3 red(vec3 c){return vec3(c.b*1.04+c.r*.2,c.r*.45+c.g*.13,c.r*.55+c.g*.20);}
vec3 duo(vec3 c,float t){return mix(c,red(c),t);}
const float HW=.5625,FS=.75;
float K(){return (uView.x-.5)*2.*HW;}
vec4 proj(vec3 d){float xr=d.x*uRot.x-d.z*uRot.y,zr=d.x*uRot.y+d.z*uRot.x,u=xr/uCam.w,v=d.y/uCam.w-K()*zr;
 return vec4((u*uRot.z+v*uRot.w-uView.w*zr)*uView.y,(-u*uRot.w+v*uRot.z)*uView.z,(zr*(24000.+1.5)-2.*24000.*1.5)/(24000.-1.5),zr);}
vec3 ray(vec2 n){float u0=n.x/uView.y+uView.w,v0=n.y/uView.z,u=(u0*uRot.z-v0*uRot.w)*uCam.w,v=(u0*uRot.w+v0*uRot.z+K())*uCam.w;return normalize(vec3(u*uRot.x+uRot.y,v,uRot.x-u*uRot.y));}`;
    const FRAG = `uniform sampler2D uT,uNoise,uAur,uRef; out vec4 O;
float ns(vec2 p){return texture(uNoise,p).r;}
uint hs(ivec2 p){uint h=uint(p.x)*374761393u+uint(p.y)*668265263u;h=(h^(h>>13))*1274126177u;return h^(h>>16);} float rn(ivec2 p){return float(hs(p)&0xffffffu)/16777215.;}
float dawn(){return uDawn;}
vec3 skyB(vec3 d){float e=max(d.y/sqrt(d.x*d.x+d.z*d.z+1e-9),0.),ax=d.x/(abs(d.z)+1e-6),g=exp(-e*5.2),c=exp(-ax*ax*5.5);
 return vec3(.0020,.0065,.017)+vec3(.007,.055,.135)*g*(.34+.70*c)+vec3(.07,.36,.62)*exp(-e*17.)*(.10+c*c*.80)+vec3(.35,.72,.95)*exp(-e*60.)*exp(-ax*ax*30.)*.8;}
vec3 skyN(vec3 d){float ax=d.x/(abs(d.z)+1e-6),e=max(d.y,0.);vec3 s=skyB(d);s+=vec3(.012,.085,.20)*exp(-e*6.5)*uTone.y*smoothstep(.12,.75,abs(ax));return duo(s,tn(ax));}
vec3 skyD(vec3 d,float cl){float e=max(d.y/sqrt(d.x*d.x+d.z*d.z+1e-9),0.),ax=d.x/(abs(d.z)+1e-6);vec3 s=mix(vec3(.80,.90,.98),vec3(.20,.45,.80),(1.-exp(-e*4.2))*.80);
 s+=vec3(.24,.18,.10)*exp(-e*7.)*exp(-(ax-.55)*(ax-.55)*3.);
 if(cl>.5){float cy=1./(e+.10);vec2 p=vec2(ax*1.5*cy*.34+uTime*.004,cy*.75);float w=texture(uNoise,p*.10).b*.62+texture(uNoise,p*.27+.3).b*.38;s=mix(s,vec3(.96,.98,1.),smoothstep(.45,.72,w)*.62*smoothstep(.02,.16,e));}return s;}
vec3 sky(vec3 d,float cl){vec3 s=uDay<.002?skyN(d):uDay>.998?skyD(d,cl):mix(skyN(d),skyD(d,cl),uDay);
 if(uDawn>.002){float e=max(d.y,0.),ax=d.x/(abs(d.z)+1e-6);s+=uDawn*(vec3(.85,.30,.07)*exp(-e*11.)+vec3(.20,.055,.10)*exp(-e*3.4))*(.30+.70*exp(-(ax-.25)*(ax-.25)*2.2))*.62;}return s;}
vec3 back(vec3 d,float stars){vec3 s=sky(d,1.);float nk=1.-smoothstep(.01,.34,uDay);if(nk<=0.)return s;float px=.5+.5*d.x/d.z/FS,py=.77-(d.y/d.z)/FS*.5/HW;
 if(d.z>.05&&py<.62&&px>-.05&&px<1.05){float w=texture(uNoise,vec2(px*1.3+uTime*.0035,.2+uTime*.0021)).b-.5;vec3 a=texture(uAur,vec2(px+w*.010,(py+w*.012)*576./330.)).rgb;float sh=.72+.62*smoothstep(.25,.75,texture(uNoise,vec2(px*2.1-uTime*.006,.71)).b);vec3 q=a*a*2.;float l=max(q.g,max(q.r,q.b)),tt=tn(d.x/d.z*1.5);s+=mix(mix(q,l*vec3(.02,.42,1.),.62)*1.05,l*vec3(1.05,.07,.13),tt)*sh*nk*smoothstep(-.05,.02,px)*smoothstep(1.05,.98,px)*smoothstep(-.10,.03,py);}
 const vec3 M=vec3(.4397,.3624,.8218);vec3 X=normalize(cross(vec3(0,1,0),M)),Y=cross(M,X);float dm=dot(d,M);
 if(dm>.5){float mx=dot(d,X)/dm/.0385,my=-dot(d,Y)/dm/.0385,r=length(vec2(mx,my));
 if(r<1.02){float z=sqrt(max(1.-r*r,0.)),l=mx*.86-my*.08-z*.50,tx=.62+.75*texture(uNoise,vec2(mx,my)*.13+.4).b;s=mix(s,mix(sky(d,0.),vec3(.86,.94,1.)*smoothstep(-.05,.55,l)*tx*1.05+vec3(.003,.011,.026),nk),smoothstep(1.015,.985,r)*nk);stars=0.;}
 s+=vec3(.10,.24,.42)*.16*smoothstep(.90,1.05,r)*exp(-max(r-.7,0.)*1.5)*smoothstep(-1.8,1.3,mx)*nk;}
 if(stars>.5&&d.y>0.){float el=asin(d.y);vec2 u=vec2(atan(d.x,d.z),el)*172.;ivec2 i=ivec2(floor(u))+512;float q=rn(i);if(q>.974){vec2 c=.2+.6*vec2(rn(i+ivec2(7,0)),rn(i+ivec2(0,13)));float m=(q-.974)/.026,m3=m*m*m,R=(.070+.10*m3)*max(1.,uPx.y),k=length(fract(u)-c);
  s+=vec3(.75,.9,1.)*exp(-k*k/(R*R))*(.12+.95*m3)/max(1.,uPx.y)*smoothstep(0.,.42,el)*(.80+.20*sin(uTime*(.6+2.*rn(i+3))+40.*q))*nk;}}
 return s;}
float gam(float x){return x<=.0031308?12.92*x:1.055*pow(x,1./2.4)-.055;}
vec3 out_(vec3 c,vec2 n){if(uPass>.5)return sqrt(c*.5);float vx=n.x/uView.y+uView.w,vy=n.y/uView.z/HW;c*=1.-.30*vx*vx*vx*vx-.16*vy*vy*vy*vy;c*=uDim;
 vec3 a=c*1.25;a=clamp(a*(2.51*a+.03)/(a*(2.43*a+.59)+.14),0.,1.);vec3 b=c*.98;b=clamp(b/(1.+.10*b*b),0.,1.);c=mix(a,b,smoothstep(.12,.9,uDay));
 c=vec3(gam(c.r),gam(c.g),gam(c.b));ivec2 p=ivec2(gl_FragCoord.xy);return c+(rn(p)+rn(p+5000)-1.)/255.;}`;
    const mk = (vs, fs) => { const p = gl.createProgram(), sh = [[gl.VERTEX_SHADER, HEAD + vs], [gl.FRAGMENT_SHADER, HEAD + FRAG + fs]].map(([t, s]) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); gl.attachShader(p, o); return o; }); gl.linkProgram(p); const q = { p, u: {}, sh }; job.push(q); return q; };
    this.P = {
      back: mk(`out vec2 n;void main(){n=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(n,1.,1.);}`,
        `in vec2 n;
void main(){vec3 d=ray(n);if(uMir>.5){d.y=abs(d.y);O=vec4(out_(back(d,0.),n),1);return;}
 if(d.y>=0.){O=vec4(out_(back(d,1.),n),1);return;}
 vec3 o=uCam.xyz;float tw=min(o.y/max(-d.y,1e-5),90000.);vec2 w=d.xz*tw,W=o.xz+w;float hi=smoothstep(14.,120.,o.y),T=uTime;
 float fa=1./(1.+tw*tw/2.5e7),at=fa/(1.+tw*.010)*(1.-.72*smoothstep(14.,160.,o.y));
 mat2 Q=mat2(.921,.390,-.390,.921);vec2 p=W*vec2(.35,1.1)*.115;float n1=mix(1.,.35,hi)*(texture(uNoise,p+vec2(T*.010,T*.016)).r+texture(uNoise,Q*p*1.31+vec2(.37-T*.012,.11+T*.009)).g-1.)*.62;
 float n2=(texture(uNoise,Q*W*vec2(.06,.16)*.12+vec2(T*.004,-T*.006)).g-.5)*.8;
 vec2 p3=W*vec2(1.5,4.2)*.12;float lo=1.-hi;float n3=lo*(texture(uNoise,p3+vec2(-T*.03,T*.05)).r+texture(uNoise,p3*.87+vec2(T*.04,T*.03)).g-1.)*.55;
 vec3 N=normalize(vec3((.050*n1+.02*n3)*at,1.,(.17*n1+.13*n2+.07*n3)*(.12*fa+.88*at)));
 vec3 r=reflect(d,N);r.y=max(r.y,.002);r=normalize(r);float F=.04+.96*pow(1.-max(-dot(d,N),0.),4.2);
 vec3 q;if(uPx.x>.5){vec4 c=proj(vec3(r.x,-r.y,r.z));vec2 uv=c.xy/c.w*.5+.5;vec3 s=texture(uRef,clamp(uv,.002,.998)).rgb;q=s*s*2.;}else q=sky(r,0.);
 float ax=w.x/(w.y+1.);float big=((texture(uNoise,Q*W*.00061+vec2(T*.0008,0)).b+texture(uNoise,W.yx*.00137-T*.0006).b-1.)*.55),mid=(texture(uNoise,Q*W*.0083+T*.002).r-.5)*.8;
 float gl=exp(-ax*ax*mix(95.,26.,hi))*pow(clamp(.52+mix(1.9*n1+1.2*n3,1.5*big+.5*mid*smoothstep(900.,200.,o.y),hi),0.,1.),2.2)*(.25+.75*smoothstep(6.,160.,tw))*mix(1.,.62,hi);
 vec3 a=q*(.72*F+.05)+vec3(.0012,.006,.014)+duo(vec3(.02,.34,.72),tn(ax))*gl*.80,b=q*(.80*F+.08)+vec3(.045,.17,.27)+vec3(.75,.85,.95)*gl*.10;
 O=vec4(out_(mix(a,b,uDay)+dawn()*vec3(.30,.13,.05)*gl*.5,n),1);}`),
      land: mk(`layout(location=0) in float h;uniform vec4 uGrid,uTile;out vec3 w;out vec2 t;
void main(){int s=int(uGrid.w);vec2 c=vec2(float(gl_VertexID%s),float(gl_VertexID/s));vec2 l=(c-uTile.xy);vec2 p=uTile.z>.5?uGrid.xy+uGrid.z*(2.*l/255.-1.):uGrid.xy+uGrid.z*(l+.5);
 t=uTile.z>.5?(uTile.xy/256.*512.+.5+l/255.*511.)/2048.:(c+.5)/1024.;w=vec3(p.x,h,p.y);vec3 d=w-uCam.xyz;if(uMir>.5)d.y=-h-uCam.y;gl_Position=proj(d);}`,
        `in vec3 w;in vec2 t;uniform vec4 uTile;
void main(){if(w.y<-.02)discard;vec3 d=w-uCam.xyz;float D=length(d);float nr=uTile.z;vec3 m=texture(uT,t).rgb;
 float near=nr>.5?smoothstep(420.,20.,D):smoothstep(3200.,500.,D)*.8;if(near>.01){vec2 s=nr>.5?vec2(w.x*.9+w.y*.4,w.z*.9+w.y*.6)*.11:vec2(w.x+w.y*.3,w.z+w.y*.4)*.0075;float e=(texture(uNoise,s).r-.5)+(texture(uNoise,s*3.7).g-.5)*.9+(texture(uNoise,s.yx*11.3).g-.5)*.9;m.r=clamp(m.r+e*.50*near*(.30+m.r),0.,1.);m.g*=1.+e*1.1*near;m.b*=1.+e*.5*near;}
 float sn=clamp((m.r-.30)/.70,0.,1.),rk=mix(min(m.r/.30,1.)*1.4,1.,sn);
 vec3 a=vec3(0),b=vec3(0);
 if(uDay<.998){float q=smoothstep(-520.,520.,w.x),f=nr>.5?.55:1.02;a=mix(vec3(.030,.045,.070)*rk,vec3(.80,.90,1.),sn)*mix(vec3(.30,.64,1.04)*f*m.g+vec3(.04,.30,.68)*.44*m.b+vec3(.018,.062,.135)*.39,vec3(1.20,.25,.25)*f*m.g+vec3(.80,.07,.12)*.46*m.b+vec3(.17,.035,.045)*.39,q);}
 if(uDay>.002)b=mix(vec3(.10,.125,.16)*rk,vec3(.92,.95,1.),sn)*(vec3(1.02,.95,.84)*(nr>.5?.80:.92)*m.g+vec3(.20,.33,.52)*.72*m.b+vec3(.24,.34,.48)*.577);
 vec3 c=mix(a,b,uDay)+dawn()*vec3(.55,.20,.09)*m.g*(.15+.85*sn)*.55;
 if(nr<.5){float y=max(w.y,0.),f=(1.-exp(-D/9500.))*exp(-y/900.);vec3 g=sky(normalize(vec3(d.x,.02*D,d.z)),0.);c=mix(c,g,clamp(f,0.,.96));c=mix(c,g*1.05,exp(-y/55.)*smoothstep(900.,5200.,D)*.55);}
 vec2 n=uPass>.5?vec2(0):(gl_FragCoord.xy*uPx2.xy*2.-1.);O=vec4(out_(c,n),1);}`.replace('void main(){if', 'uniform vec2 uPx2;\nvoid main(){if')),
      line: mk(`layout(location=0) in vec3 p;layout(location=1) in vec3 a;layout(location=2) in vec3 b;layout(location=3) in vec2 e;uniform vec3 uLine;uniform float uWide;out float s;out float k;
vec4 q(vec3 v){return proj(vec3(v.x-uCam.x,(uMir>.5?-v.y:v.y)-uCam.y,v.z-uCam.z));}
void main(){vec4 c=q(p),A=q(a),B=q(b);if(min(A.w,min(B.w,c.w))<2.){gl_Position=vec4(2.,2.,2.,1.);return;}vec2 t=normalize((B.xy/B.w-A.xy/A.w)*uLine.xy+vec2(1e-5,0.));s=e.y;k=e.x;float w=max(uLine.z,uWide/uCam.w/c.w*uView.z*uLine.y*.5);c.xy+=vec2(-t.y,t.x)*e.x*w/uLine.xy*2.*c.w;c.z-=.0006*c.w;gl_Position=c;}`,
        `in float s;in float k;uniform vec4 uCol;uniform float uAt,uKind,uCut;void main(){float K=abs(k),w=smoothstep(1.,.6,K);vec3 c=uCol.rgb;
 if(uKind<.5){float on=step(s,uAt),dash=step(.45,fract(s*150.));vec4 v=on>.5?vec4(c,1.):vec4(1.,1.,1.,.42*dash);O=vec4(v.rgb,1.)*v.a*smoothstep(1.,.55,K)*uCol.a;return;}
 if(uKind<1.5){float r=fract(s*9.-uTime*.22),p=exp(-r*7.)*smoothstep(0.,.09,r)*1.5;O=vec4(c*(.30+.55*p)*exp(-K*K*5.)*w*smoothstep(uAt+.001,uAt-.004,s)*uCol.a,0.);return;}
 if(uKind>3.5){O=vec4(c*exp(-K*K*7.)*w*pow(1.-s,2.4)*.62*uCol.a,0.);return;}
 float r=fract(s*(uKind>2.5?5.:4.)-uTime*.16),p=exp(-r*5.)*smoothstep(0.,.13,r)*1.6,f,h;
 if(uKind>2.5){f=smoothstep(uAt+.004,uAt-.03,1.-abs(2.*s-1.));h=exp(-(s-.5)*(s-.5)*90.)*smoothstep(.97,1.,uAt);c=mix(vec3(0.,.62,1.),vec3(1.,.20,.26),smoothstep(.30,.70,s));}
 else{f=smoothstep(uAt+.004,uAt-.03,s)*smoothstep(0.,.02,s)*smoothstep(uCut+.02,uCut-.06,s);h=smoothstep(.62,1.,s);}
 float tip=exp(-abs((uKind>2.5?1.-abs(2.*s-1.):s)-uAt)*46.)*step(uAt,.995);
 c=mix(c,vec3(1.),h*.8);O=vec4((c*exp(-K*K*6.)*(.34+.40*p+.6*tip)+mix(c,vec3(1.),.62)*exp(-K*K*110.)*(.75+.5*p+tip))*w*f*uCol.a,0.);}`),
      dot: mk(`layout(location=0) in vec3 p;layout(location=1) in float s;uniform vec3 uLine;uniform float uAt;out float on;void main(){vec4 c=proj(p-uCam.xyz);on=smoothstep(s-.012,s+.004,uAt);c.z-=.0012*c.w;gl_Position=c;gl_PointSize=uLine.z*mix(.82,1.,on);}`,
        `in float on;uniform vec4 uCol;void main(){float r=length(gl_PointCoord-.5)*2.;float a=smoothstep(1.,.86,r);vec3 c=mix(mix(uCol.rgb*.13+.02,uCol.rgb,on),vec3(1),smoothstep(.62,.72,r));O=vec4(c,1.)*a*uCol.a;}`),
      // a soft star of light at one place
      star: mk(`uniform vec4 uPos;uniform vec3 uLine;void main(){vec4 c=proj(vec3(uPos.x-uCam.x,(uMir>.5?-uPos.y:uPos.y)-uCam.y,uPos.z-uCam.z));c.z-=.004*c.w;gl_Position=c;gl_PointSize=uPos.w*uLine.z;}`,
        `uniform vec4 uCol;void main(){vec2 q=(gl_PointCoord-.5)*2.;float r=length(q),e=smoothstep(1.,.5,r);float g=exp(-r*r*9.)*.55+exp(-r*r*90.)*1.2+exp(-abs(q.y)*70.)*exp(-abs(q.x)*4.5)*.5;O=vec4(mix(uCol.rgb,vec3(1.),smoothstep(.22,.03,r))*g*e*uCol.a,0.);}`),
      // sparks in the air: blue on one side, red on the other
      spark: mk(`uniform vec3 uLine;out vec4 v;float h(float n){return fract(sin(n)*43758.5453);}
void main(){float i=float(gl_VertexID);vec3 r=vec3(h(i*1.13+.7),h(i*2.71+3.1),h(i*3.37+9.2)),B=vec3(1100.,460.,1300.);
 vec3 d=(fract(r-uCam.xyz/B+vec3(.006*(r.y-.5),.004+.008*r.x,.003*(r.z-.5))*uTime)-.5)*B;vec4 c=proj(d);gl_Position=c;float z=max(c.w,1.);
 float a=smoothstep(640.,240.,length(d))*smoothstep(10.,60.,c.w)*step(2.,uCam.y+d.y);a*=.25+.75*pow(.5+.5*sin(uTime*(.8+2.*r.z)+i),2.);
 float t=smoothstep(.2,.8,uTone.x+uTone.y*d.x/z*1.3);v=vec4(mix(vec3(.35,.80,1.),vec3(1.,.36,.30),t),a);gl_PointSize=clamp((1.1+2.*r.z*r.z)*uLine.z/z,1.5,16.);}`,
        `in vec4 v;uniform vec4 uCol;void main(){float r=length(gl_PointCoord-.5)*2.;O=vec4(v.rgb*(exp(-r*r*5.)*smoothstep(1.,.6,r))*v.a*uCol.a,0.);}`),
    };
    for (const q of job) {
      while (par && !gl.getProgramParameter(q.p, par.COMPLETION_STATUS_KHR)) await new Promise(r => setTimeout(r, 12));
      if (!gl.getProgramParameter(q.p, gl.LINK_STATUS)) throw Error(q.sh.map(o => gl.getShaderInfoLog(o)).join(' ') + gl.getProgramInfoLog(q.p));
      for (let i = gl.getProgramParameter(q.p, gl.ACTIVE_UNIFORMS); i--;) { const n = gl.getActiveUniform(q.p, i).name; q.u[n] = gl.getUniformLocation(q.p, n); }
    }
  }

  size() {
    const gl = this.gl, w = innerWidth, h = this.cv.clientHeight || innerHeight, d = Math.min(devicePixelRatio || 1, 1.5) * this.scale;
    const W = Math.max(2, Math.round(w * d)), Hh = Math.max(2, Math.round(h * d)); this.cssW = w; this.cssH = h;
    if (this.cv.width !== W || this.cv.height !== Hh) { this.cv.width = W; this.cv.height = Hh; }
    const rw = this.rw = Math.max(2, W >> 1), rh = this.rh = Math.max(2, Hh >> 1);
    if (this.fbW !== rw || this.fbH !== rh) { this.fbW = rw; this.fbH = rh;
      if (this.rt) { gl.deleteTexture(this.rt); gl.deleteRenderbuffer(this.rd); gl.deleteFramebuffer(this.fb); }
      this.rt = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, this.rt); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGB10_A2, rw, rh); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b);
      this.rd = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, this.rd); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, rw, rh);
      this.fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, this.fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.rt, 0); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, this.rd); gl.bindFramebuffer(gl.FRAMEBUFFER, null); }
  }

  view(c) { const A = this.cssW / this.cssH, wide = A >= 16 / 9; return [c.hyc, wide ? 1 : 16 / 9 / A, wide ? A : 16 / 9, wide ? 0 : (c.pan || 0) * (1 - A * 9 / 16)]; }
  /* where a point of the world is on the screen, in CSS pixels */
  screen(c, p) { const v = this.view(c), cw = Math.cos(c.yaw), sw = Math.sin(c.yaw), cr = Math.cos(c.roll), sr = Math.sin(c.roll), x = p[0] - c.x, y = p[1] - c.y, z = p[2] - c.z, zr = x * sw + z * cw, u = (x * cw - z * sw) / zr / c.foc, w = y / zr / c.foc - (c.hyc - .5) * 1.125; return [((u * cr + w * sr - v[3]) * v[1] * .5 + .5) * this.cssW, (.5 - (-u * sr + w * cr) * v[2] * .5) * this.cssH]; }

  draw(c, time) {
    if (!this.ready) return; const gl = this.gl, P = this.P, v = this.view(c), W = this.cv.width, Hh = this.cv.height;
    const use = (q, mir, pass) => { const u = q.u; gl.useProgram(q.p); gl.uniform4f(u.uCam, c.x, c.y, c.z, c.foc); gl.uniform4f(u.uRot, Math.cos(c.yaw), Math.sin(c.yaw), Math.cos(c.roll), Math.sin(c.roll)); gl.uniform4f(u.uView, ...v); const k = c.day || 0; gl.uniform1f(u.uDay, k < .001 ? 0 : k > .999 ? 1 : Math.pow(k, 2.6)); gl.uniform1f(u.uDawn, Math.pow(Math.max(0, 4 * k * (1 - k)), 1.3)); gl.uniform1f(u.uTime, time); gl.uniform1f(u.uDim, c.dim ?? 1); gl.uniform1f(u.uMir, mir); gl.uniform1f(u.uPass, pass); const T = c.tone || [.5, 1.05]; gl.uniform2f(u.uTone, T[0], T[1]); gl.uniform2f(u.uPx, this.reflect && !mir ? 1 : 0, 900 / (pass ? this.rh : Hh)); if (u.uPx2) gl.uniform2f(u.uPx2, 1 / W, 1 / Hh);
      gl.uniform1i(u.uT, 0); gl.uniform1i(u.uNoise, 1); gl.uniform1i(u.uAur, 2); gl.uniform1i(u.uRef, 3); return u; };
    const bind = (i, t) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); };
    bind(1, this.T.noise); bind(2, this.T.aur); bind(3, null); gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE);
    const scene = (mir, pass) => {
      gl.disable(gl.DEPTH_TEST); gl.depthMask(false); use(P.back, mir, pass); gl.bindVertexArray(this.empty); gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.depthFunc(gl.LEQUAL); gl.clear(gl.DEPTH_BUFFER_BIT); const u = use(P.land, mir, pass);
      bind(0, this.T.land); gl.uniform4f(u.uGrid, -4608, 0, 9, 1024); gl.uniform4f(u.uTile, 0, 0, 0, 0); gl.bindVertexArray(this.land.v); let s = this.land.sets[mir ? 1 : 0]; gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, s.b); gl.drawElements(gl.TRIANGLES, s.n, gl.UNSIGNED_INT, 0);
      bind(0, this.T.isle); gl.bindVertexArray(this.isle.v); for (const t of this.isles) { if (t.z + t.r < c.z || Math.hypot(t.x - c.x, t.z - c.z) > t.r * 60) continue; s = this.isle.sets[t.set]; gl.uniform4f(u.uGrid, t.x, t.z, t.r, 1024); gl.uniform4f(u.uTile, t.cx * 256, t.cy * 256, 1, 0); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, s.b); gl.drawElements(gl.TRIANGLES, s.n, gl.UNSIGNED_INT, 0); }
    };
    const px = W / this.cssW, BLUE = [0, .66, 1], RED = [1, .27, .33];
    /* light is added to the picture; the water gets it too, because the mirror is drawn with the same lines */
    const lights = (mir, pass) => {
      const k = pass ? .5 : 1, w = pass ? this.rw : W, h = pass ? this.rh : Hh; gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); gl.depthFunc(gl.LEQUAL);
      const u = use(P.line, mir, pass), go = (t, kind, col, a, at, px_, wide) => { if (a < .004) return; gl.uniform1f(u.uKind, kind); gl.uniform4f(u.uCol, ...col, a); gl.uniform1f(u.uAt, at); gl.uniform3f(u.uLine, w, h, px_ * px * k); gl.uniform1f(u.uWide, wide); gl.bindVertexArray(t.v); gl.drawArrays(gl.TRIANGLE_STRIP, 0, t.n); };
      for (const [n, col] of [['L', BLUE], ['R', RED]]) { const t = c[n]; if (!t) continue; const T = this.trails[n]; go(this.beams[n], 4, col, t.beam || 0, 1, 7, 30);
        if (t.a > 0) { go(T, 1, col, t.a, t.at, 11, 0); if (!mir) { gl.depthFunc(gl.GREATER); go(T, 0, col, .22 * t.a, t.at, 2.4, 0); gl.depthFunc(gl.LEQUAL); go(T, 0, col, t.a, t.at, 2.4, 0); } } }
      if (c.strand?.a > 0) gl.uniform1f(u.uCut, c.strand.cut ?? 2), this.strands.forEach((t, i) => go(t, 2, i ? RED : BLUE, c.strand.a, c.strand.at, 10, 19));
      if (c.bridge?.a > 0) this.bridge.forEach(t => go(t, 3, BLUE, c.bridge.a, c.bridge.at, 8, 24));
      const v = use(P.star, mir, pass); gl.uniform3f(v.uLine, w, h, px * k); gl.bindVertexArray(this.empty); const star = (q, size, col, a) => { if (a < .004) return; gl.uniform4f(v.uPos, ...q, size); gl.uniform4f(v.uCol, ...col, a); gl.drawArrays(gl.POINTS, 0, 1); };
      for (const [n, col] of [['L', BLUE], ['R', RED]]) { const t = c[n]; if (t) star(this.trails[n].Q.at(-1), 190, col, t.beam || 0); }
      if (c.bridge) star(this.mid, 420, [.80, .72, 1], c.bridge.star || 0); if (c.strand) star([0, 98, 300], 520, [.78, .74, 1], c.strand.star || 0);
      if (!mir) {
        for (const [n, col] of [['L', BLUE], ['R', RED]]) { const t = c[n]; if (!(t?.dots > 0)) continue; const T = this.trails[n], w = use(P.dot, 0, 0); gl.uniform3f(w.uLine, W, Hh, 17 * px); gl.uniform1f(w.uAt, t.at); gl.bindVertexArray(T.dots); gl.depthFunc(gl.GREATER); gl.uniform4f(w.uCol, ...col, .35 * t.dots); gl.drawArrays(gl.POINTS, 0, T.count); gl.depthFunc(gl.LEQUAL); gl.uniform4f(w.uCol, ...col, t.dots); gl.drawArrays(gl.POINTS, 0, T.count); }
        const air = (c.air ?? 1) * Math.max(0, 1 - 3 * (c.day || 0)) * (c.dim ?? 1); if (air > .01) { const w = use(P.spark, 0, 0); gl.uniform3f(w.uLine, W, Hh, Hh * .62 / c.foc * v_()); gl.uniform4f(w.uCol, 1, 1, 1, air); gl.bindVertexArray(this.empty); gl.drawArrays(gl.POINTS, 0, this.cssW < 700 ? 700 : 1500); }
      }
      gl.disable(gl.BLEND); gl.depthMask(true); gl.depthFunc(gl.LEQUAL);
    }, v_ = () => v[2] * .9;
    if (this.reflect) { gl.bindFramebuffer(gl.FRAMEBUFFER, this.fb); gl.viewport(0, 0, this.rw, this.rh); scene(1, 1); lights(1, 1); gl.bindFramebuffer(gl.FRAMEBUFFER, null); bind(3, this.rt); }
    gl.viewport(0, 0, W, Hh); scene(0, 0); lights(0, 0);
    gl.bindVertexArray(null);
  }
}
