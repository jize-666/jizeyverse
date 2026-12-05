// ASCII background engine (PRD §6c).
// A scene is a small GLSL function evaluated once per character cell (pass 1, low-res texture:
// rgb = colour, a = glyph index). Pass 2 draws every cell's glyph from a font atlas at full res.
// The reveal runs in three steps (Zefan, 5 Dec): empty black, then abstract numbers (`dig`, 0..1: flickering
// digits gathering in drifting clusters), then a per-cell random threshold against `rev` turns them into the scene.

export const GLYPHS = " .,:;'`-~=+*^|/\\#%@&ovVOx$80123456789"; // the last ten are the digits 0-9
const NAMES = { SP: ' ', DOT: '.', COM: ',', COL: ':', SEM: ';', APO: "'", BT: '`', DASH: '-', TIL: '~', EQ: '=',
  PLUS: '+', STAR: '*', CAR: '^', BAR: '|', SL: '/', BS: '\\', HASH: '#', PCT: '%', AT: '@', AMP: '&',
  o: 'o', v: 'v', V: 'V', O: 'O', x: 'x', DOL: '$', N8: '8' };
const GLSL_GLYPHS = Object.entries(NAMES).map(([k, c]) => `const float G_${k}=${GLYPHS.indexOf(c)}.;`).join('\n')
  + `\nconst float G_D0=${GLYPHS.length - 10}.;`;

// Shared helpers every scene can use. h11/h21 are mirrored in JS where a scene needs the same numbers.
export const GLSL_NOISE = `
float h11(float n){return fract(sin(n*127.1)*43758.5453);}
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+vec2(17.1,9.7);a*=.5;}return s;}`;
export const h11 = n => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); };

const VS = `#version 300 es
layout(location=0) in vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;

// uGrid: cols, rows. uCellUV: one cell in scene units (screen height = 1). uT: seconds.
// uDig: abstract numbers 0..1. uRev: the scene 0..1 (each cell passes through a digit on its way in).
const sceneShader = s => `#version 300 es
precision highp float;
uniform vec2 uGrid,uCellUV;uniform float uT,uRev,uDig;uniform vec3 uTint;
out vec4 o;
${GLSL_GLYPHS}
${GLSL_NOISE}
${s.glsl}
void main(){
 vec2 cell=vec2(floor(gl_FragCoord.x),uGrid.y-1.-floor(gl_FragCoord.y));
 vec2 uv=(cell+.5)*uCellUV;
 vec4 s=scene(cell,uv,uT);
 vec3 col=s.rgb;float g=s.a;
 vec2 vc=uv-vec2(uGrid.x*uCellUV.x*.5,.5);
 col*=1.-.38*smoothstep(.35,1.05,length(vc*vec2(.75,1.25)));
 float st=pow(h21(cell*.71+3.1),.65)*.72;
 float lp=clamp((uRev-st)/.28,0.,1.);
 // Abstract numbers, in depth: four layers of sparse digits stream toward the viewer from a drifting
 // vanishing point (perspective, so the layers slide past each other: parallax). Far ones are single
 // specks, near ones swell into flickering clusters and pass by. Behind them, a faint grain of digits.
 // Every digit flickers and changes at its own pace.
 float dl=0.;
 if(uDig>0.){
  vec2 pc=vc+vec2(sin(uT*.31),cos(uT*.23))*.07;
  for(int i=0;i<4;i++){
   float fi=float(i),z=fract(fi*.25+.13-uT*.11),zz=mix(.06,1.,z*z);
   vec2 q=pc*zz*22.+vec2(fi*13.7,fi*7.3),id=floor(q);
   if(h21(id+fi*31.)<1.-(.1+.16*uDig))continue;
   float d=length(fract(q)-.5-(vec2(h21(id+1.3),h21(id+2.7))-.5)*.5)/.1;
   if(d>=1.||h21(cell+floor(uT*9.)+fi)<d*.75)continue;
   float a=smoothstep(1.,.72,z)*smoothstep(.02,.2,z)*smoothstep(fi*.17,fi*.17+.3,uDig)*(1.-d*.55);
   dl=max(dl,a);
  }
  float cl=vn(cell*vec2(.05,.065)+vec2(uT*.45,-uT*.3));
  if(cl*.7+h21(cell*1.73+5.9)*.3>1.-uDig*.45)dl=max(dl,.3*cl);
 }
 float rate=3.+15.*h21(cell+7.7);
 float dg=G_D0+floor(h21(cell*1.31+floor(uT*rate+h21(cell+2.)*9.))*10.);
 float fl=h21(cell*.77+floor(uT*rate*.6));
 vec3 dcol=mix(vec3(.62,.66,.68),uTint*1.5,.4)*(.3+.7*fl)*(.3+1.5*dl);
 if(lp<=0.){ if(dl>0.){g=dg;col=dcol;} else {g=0.;col=vec3(0.);} }
 else if(lp<.45){ g=dg; col=mix(dcol,col,lp/.45)*(.7+lp); }
 else col*=.45+.55*smoothstep(.45,1.,lp);
 o=vec4(col*1.12,g/255.);
}`;

const DRAW = `#version 300 es
precision highp float;
uniform sampler2D uCells,uAtlas;uniform vec2 uCellPx;uniform float uRows,uH;
out vec4 o;
void main(){
 vec2 fc=vec2(gl_FragCoord.x,uH-gl_FragCoord.y);
 vec2 cell=floor(fc/uCellPx);vec2 lp=fc-cell*uCellPx;
 vec4 c=texelFetch(uCells,ivec2(int(cell.x),int(uRows-1.-cell.y)),0);
 float g=floor(c.a*255.+.5);
 float m=texelFetch(uAtlas,ivec2(int(g*uCellPx.x+lp.x),int(lp.y)),0).a;
 float lum=max(c.r,max(c.g,c.b));
 o=vec4(c.rgb*m+(g>0.?c.rgb*.10*lum:vec3(0.)),1.);
}`;

// Character size in CSS px. Small and nearly square, so the scene reads as a dense mosaic (Zefan's references).
export const cellSize = w => (w < 700 ? 3.5 : w < 1400 ? 4 : 4.5);
const CELL_ASPECT = 1.3;
const ease = k => (k < .5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2);

export class AsciiBackground {
  static supported() {
    try { return !!document.createElement('canvas').getContext('webgl2'); } catch { return false; }
  }

  constructor(canvas, { font = '"JetBrains Mono", ui-monospace, Menlo, Consolas, monospace', onStats,
    reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches } = {}) {
    this.cv = canvas; this.font = font; this.onStats = onStats; this.rm = reducedMotion;
    const gl = this.gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
    if (!gl) throw new Error('WebGL2 not available');
    this.scenes = new Map(); this.progs = new Map();
    this.rev = 0; this.dig = 0; this.veil = 0; this.scene = null; this.state = null;
    this.steps = []; this.raf = 0; this.t0 = performance.now();
    this.dprScale = 1; this.frames = 0; this.fpsT = 0; this.fps = 60; this.slow = 0; this.statT = 0;
    this.draw = this._prog(DRAW);
    gl.bindVertexArray(gl.createVertexArray());
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    canvas.style.opacity = '0'; canvas.style.visibility = 'hidden';
    this.ready = (document.fonts ? Promise.race([document.fonts.load(`700 16px ${font}`), new Promise(r => setTimeout(r, 1500))]) : Promise.resolve())
      .catch(() => {}).then(() => this._layout());
    this._onResize = () => { clearTimeout(this._rz); this._rz = setTimeout(() => this._layout(), 150); };
    addEventListener('resize', this._onResize);
  }

  add(scene) { this.scenes.set(scene.id, scene); return this; }

  // Black (fading over the page, or at once with cut: the screen is already black), any other scene back to
  // numbers and out, a moment of empty black, the abstract numbers, then the scene. long: the slower intro
  // for the first scene after the page (the Water Table).
  show(id, { fast = false, onStart, cut = false, long = false } = {}) {
    if (!this.scenes.has(id)) throw new Error(`Unknown ASCII scene: ${id}`);
    const k = this.rm || fast, steps = [], fresh = this.scene !== id || this.rev < .05;
    steps.push({ prop: 'veil', to: 1, ms: cut ? 0 : k ? 150 : 400 });
    if (this.scene !== id) {
      steps.push({ prop: 'rev', to: 0, ms: k ? 150 : 700 });
      steps.push({ prop: 'dig', to: 0, ms: k ? 100 : 400 });
      steps.push({ call: () => this._use(id) });
    }
    if (fresh && !k) steps.push({ wait: long ? 450 : 250 });
    if (onStart) steps.push({ call: onStart });
    steps.push({ prop: 'dig', to: 1, ms: k ? 150 : long ? 1200 : 700 });
    steps.push({ prop: 'rev', to: 1, ms: k ? 250 : long ? 1500 : 1400 });
    return this._run(steps);
  }

  // Back through the numbers to black. With unveil, then take the black away (fading, or at once with cut,
  // when something else covers the screen) so the page underneath shows; without it, make sure it is black
  // (at once with cut).
  hide({ fast = false, unveil = false, cut = false } = {}) {
    const k = this.rm || fast;
    const steps = [{ prop: 'rev', to: 0, ms: k ? 200 : 900 }, { prop: 'dig', to: 0, ms: k ? 100 : 450 }];
    steps.push({ prop: 'veil', to: unveil ? 0 : 1, ms: cut ? 0 : k ? 150 : 400 });
    return this._run(steps);
  }

  get current() { return this.scene; }

  destroy() {
    cancelAnimationFrame(this.raf); removeEventListener('resize', this._onResize);
    this.gl.getExtension('WEBGL_lose_context')?.loseContext();
  }

  // --- internals ---
  _prog(fs) {
    const gl = this.gl, p = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, fs]]) {
      const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      gl.attachShader(p, s);
    }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const loc = {};
    return { p, u: n => (n in loc ? loc[n] : (loc[n] = gl.getUniformLocation(p, n))) };
  }

  _use(id) {
    if (!this.progs.has(id)) this.progs.set(id, this._prog(sceneShader(this.scenes.get(id))));
    this.scene = id; this._sceneLayout();
  }

  _sceneLayout() {
    const s = this.scenes.get(this.scene);
    if (s && this.cols) this.state = s.layout ? s.layout({ aspect: this.cv.width / this.cv.height, cellUV: this.cellUV }) : null;
  }

  _layout() {
    const gl = this.gl, dpr = Math.min(window.devicePixelRatio || 1, 2) / this.dprScale;
    const css = cellSize(innerWidth);
    this.cw = Math.max(3, Math.round(css * dpr)); this.ch = Math.round(this.cw * CELL_ASPECT);
    this.cv.width = Math.round(innerWidth * dpr); this.cv.height = Math.round(innerHeight * dpr);
    this.cols = Math.ceil(this.cv.width / this.cw); this.rows = Math.ceil(this.cv.height / this.ch);
    this.cellUV = [this.cw / this.cv.height, this.ch / this.cv.height];
    const a = document.createElement('canvas'); a.width = GLYPHS.length * this.cw; a.height = this.ch;
    const c = a.getContext('2d');
    c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = `700 ${Math.round(this.ch * 1.08)}px ${this.font}`;
    for (let i = 1; i < GLYPHS.length; i++) {
      c.save(); c.beginPath(); c.rect(i * this.cw, 0, this.cw, this.ch); c.clip();
      c.fillText(GLYPHS[i], i * this.cw + this.cw / 2, this.ch * .55); c.restore();
    }
    for (const t of [this.atlas, this.cells]) if (t) gl.deleteTexture(t);
    if (this.fb) gl.deleteFramebuffer(this.fb);
    this.atlas = this._tex(a); this.cells = this._tex(null, this.cols, this.rows);
    this.fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, this.fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.cells, 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    this._sceneLayout();
  }

  _tex(src, w, h) {
    const gl = this.gl, t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST],
      [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    if (src) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
    else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    return t;
  }

  // Runs steps one after another. A newer call cancels the older one, whose promise resolves false.
  _run(steps) {
    this._done?.(false);
    return new Promise(done => {
      this._done = done; this.steps = steps;
      this.ready.then(() => this._wake());
    });
  }

  _wake() {
    if (this.raf) return;
    this.cv.style.visibility = 'visible';
    this.raf = requestAnimationFrame(t => this._tick(t));
  }

  _tick(now) {
    this.raf = 0;
    while (this.steps.length) {
      const s = this.steps[0];
      if (s.call) { s.call(); this.steps.shift(); continue; }
      if (s.wait != null) { s.t0 ??= now; if (now - s.t0 < s.wait) break; this.steps.shift(); continue; }
      // A tween's length scales with the distance left, so a half-done dissolve reverses in half the time.
      if (s.t0 == null) { s.t0 = now; s.from = this[s.prop]; s.ms *= Math.abs(s.to - s.from); }
      const k = s.ms > 0 ? Math.min(1, (now - s.t0) / s.ms) : 1;
      this[s.prop] = s.from + (s.to - s.from) * (s.prop === 'veil' ? ease(k) : k);
      if (k < 1) break;
      this.steps.shift();
    }
    if (!this.steps.length && this._done) { this._done(true); this._done = null; }
    this.cv.style.opacity = String(this.veil);
    if (this.veil > 0 && this.scene) this._frame(now);
    if (this.veil > 0 || this.steps.length) this.raf = requestAnimationFrame(t => this._tick(t));
    else this.cv.style.visibility = 'hidden';
  }

  _frame(now) {
    const gl = this.gl, s = this.scenes.get(this.scene), P = this.progs.get(this.scene);
    const t = this.rm ? 7 : (now - this.t0) / 1000;
    this._watch(now);
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.fb); gl.viewport(0, 0, this.cols, this.rows);
    gl.useProgram(P.p);
    gl.uniform2f(P.u('uGrid'), this.cols, this.rows); gl.uniform2f(P.u('uCellUV'), ...this.cellUV);
    gl.uniform1f(P.u('uT'), t); gl.uniform1f(P.u('uRev'), this.rev); gl.uniform1f(P.u('uDig'), this.dig);
    gl.uniform3fv(P.u('uTint'), s.tint || [.4, .5, .55]);
    s.uniforms?.(gl, P.u, t, this.state);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, this.cv.width, this.cv.height);
    const D = this.draw; gl.useProgram(D.p);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.cells); gl.uniform1i(D.u('uCells'), 0);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, this.atlas); gl.uniform1i(D.u('uAtlas'), 1);
    gl.uniform2f(D.u('uCellPx'), this.cw, this.ch); gl.uniform1f(D.u('uRows'), this.rows); gl.uniform1f(D.u('uH'), this.cv.height);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (this.onStats && now - this.statT > 250) {
      this.statT = now;
      this.onStats(s.stats ? s.stats(t, this.fps, this.state) : '', { cols: this.cols, rows: this.rows, fps: this.fps });
    }
  }

  // Frame-rate watchdog: two slow seconds in a row drop the render resolution one step (phones).
  _watch(now) {
    this.frames++;
    if (!this.fpsT) { this.fpsT = now; return; }
    if (now - this.fpsT < 1000) return;
    this.fps = Math.round(this.frames * 1000 / (now - this.fpsT)); this.frames = 0; this.fpsT = now;
    this.slow = this.fps < 40 ? this.slow + 1 : 0;
    if (this.slow >= 2 && this.dprScale < 2) { this.dprScale += .5; this.slow = 0; this._layout(); }
  }
}
