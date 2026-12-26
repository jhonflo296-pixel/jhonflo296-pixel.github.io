import { faceRig } from '../content';

/**
 * Motor WebGL2 de malla elástica (efecto chicle) con resorte amortiguado,
 * rubor reactivo al estiramiento y transición suave entre 14 expresiones.
 * Soporta dos modos:
 * - 'avatar': disco circular oscuro + 14 expresiones WebP transparentes con recorte de busto.
 * - 'portrait': retrato completo con encuadre cover y la misma deformación elástica.
 */

const GRID = 128;
const SLOTS = 4;
const SIGMA = 0.072; // radio de arrastre en UV
const SPRING = 260;
const DAMPING = 11;
const FADE = 0.09; // crossfade entre expresiones en segundos

export type FaceMode = 'avatar' | 'portrait';

const faceVert = `#version 300 es
in vec2 aUv;
uniform vec2 uView;
uniform vec4 uStage; // x, y, w, h
uniform vec4 uGrab[${SLOTS}];
out vec2 vUv;
out float vStretch;
void main() {
  vec2 p = uStage.xy + aUv * uStage.zw;
  float refSize = max(uStage.z, uStage.w);
  float s = 0.0;
  for (int i = 0; i < ${SLOTS}; i++) {
    vec2 d = aUv - uGrab[i].xy;
    float len = length(uGrab[i].zw) / max(refSize, 1.0);
    float sig = ${SIGMA} * (1.0 + 0.35 * len);
    float w = exp(-dot(d, d) / (2.0 * sig * sig));
    p += uGrab[i].zw * w;
    s += w * len;
  }
  vUv = aUv;
  vStretch = s;
  vec2 c = p / max(uView, vec2(1.0)) * 2.0 - 1.0;
  gl_Position = vec4(c.x, -c.y, 0.0, 1.0);
}`;

const faceFrag = `#version 300 es
precision highp float;
in vec2 vUv;
in float vStretch;
uniform sampler2D uA;
uniform sampler2D uB;
uniform float uMix;
uniform vec4 uDisc;
uniform float uUseDisc;
uniform float uFlush;
uniform vec4 uCheeks;
uniform vec4 uFace;
uniform vec3 uNose;
uniform vec2 uUvScale;
uniform vec2 uUvOffset;
out vec4 outColor;

float blob(vec2 p, vec2 c, float r) {
  vec2 d = p - c;
  return exp(-dot(d, d) / (2.0 * r * r));
}

void main() {
  vec2 sampleUv = vUv * uUvScale + uUvOffset;
  vec4 c = mix(texture(uA, sampleUv), texture(uB, sampleUv), uMix);

  if (uUseDisc > 0.5) {
    // Debajo del centro del disco el busto se recorta suavemente; arriba sobresale la cabeza.
    float inDisc = 1.0 - smoothstep(uDisc.z - uDisc.w, uDisc.z + uDisc.w, length(vUv - uDisc.xy));
    c *= max(step(vUv.y, uDisc.y), inDisc);
  }

  // Rubor en mejillas y nariz al estirar demasiado el rostro.
  vec3 rgb = c.a > 0.0 ? c.rgb / c.a : vec3(0.0);
  float skin = smoothstep(0.04, 0.16, rgb.r - rgb.b);
  float blush = blob(vUv, uCheeks.xy, 0.055) + blob(vUv, uCheeks.zw, 0.055) + 0.8 * blob(vUv, uNose.xy, uNose.z);
  vec2 e = (vUv - uFace.xy) / uFace.zw;
  float face = 1.0 - smoothstep(0.55, 1.05, length(e));
  float m = blush * smoothstep(0.0, 0.5, uFlush) + face * smoothstep(0.4, 1.0, uFlush) * 0.9;
  m += clamp(vStretch * 0.7, 0.0, 0.45);
  m = clamp(m, 0.0, 1.0) * skin;
  rgb *= mix(vec3(1.0), vec3(1.08, 0.56, 0.54), m);

  outColor = vec4(rgb * c.a, c.a);
}`;

const discVert = `#version 300 es
in vec2 aUv;
uniform vec2 uView;
uniform vec4 uStage;
uniform vec3 uDisc;
out vec2 vP;
void main() {
  vP = (aUv * 2.0 - 1.0) * (uDisc.z + 0.01);
  vec2 p = uStage.xy + (uDisc.xy + vP) * uStage.zw;
  vec2 c = p / max(uView, vec2(1.0)) * 2.0 - 1.0;
  gl_Position = vec4(c.x, -c.y, 0.0, 1.0);
}`;

const discFrag = `#version 300 es
precision highp float;
in vec2 vP;
uniform vec3 uDisc;
uniform float uAa;
uniform vec3 uColor;
out vec4 outColor;
void main() {
  float a = 1.0 - smoothstep(uDisc.z - uAa, uDisc.z + uAa, length(vP));
  outColor = vec4(uColor * a, a);
}`;

type Slot = {
  pointer: number | null;
  ax: number;
  ay: number;
  ox: number;
  oy: number;
  vx: number;
  vy: number;
  tx: number;
  ty: number;
  live: boolean;
};

export type StageBox = { x: number; y: number; w: number; h: number };

function compile(gl: WebGL2RenderingContext, vs: string, fs: string) {
  const prog = gl.createProgram()!;
  for (const [type, src] of [
    [gl.VERTEX_SHADER, vs],
    [gl.FRAGMENT_SHADER, fs],
  ] as const) {
    const sh = gl.createShader(type)!;
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      throw new Error(gl.getShaderInfoLog(sh) ?? 'shader');
    }
    gl.attachShader(prog, sh);
  }
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    throw new Error(gl.getProgramInfoLog(prog) ?? 'link');
  }
  return prog;
}

function getUniforms(gl: WebGL2RenderingContext, prog: WebGLProgram, names: string[]) {
  return Object.fromEntries(names.map((n) => [n, gl.getUniformLocation(prog, n)])) as Record<
    string,
    WebGLUniformLocation | null
  >;
}

export class FaceEngine {
  flush = 0;
  private gl: WebGL2RenderingContext;
  private faceProg: WebGLProgram;
  private discProg: WebGLProgram;
  private fu: Record<string, WebGLUniformLocation | null>;
  private du: Record<string, WebGLUniformLocation | null>;
  private faceVao: WebGLVertexArrayObject;
  private discVao: WebGLVertexArrayObject;
  private indexCount: number;
  private textures = new Map<string, WebGLTexture>();
  private images: Map<string, HTMLImageElement>;
  private alpha: Uint8ClampedArray;
  private alphaSize = 256;
  private slots: Slot[] = Array.from({ length: SLOTS }, () => ({
    pointer: null,
    ax: 0,
    ay: 0,
    ox: 0,
    oy: 0,
    vx: 0,
    vy: 0,
    tx: 0,
    ty: 0,
    live: false,
  }));
  private stage: StageBox = { x: 0, y: 0, w: 1, h: 1 };
  private view = { w: 1, h: 1, dpr: 1 };
  private texA: string;
  private texB: string;
  private mix = 0;
  private lastHeld = 0;
  private raf = 0;
  private last = 0;
  private discColor: [number, number, number];
  private mode: FaceMode = 'avatar';
  private paused = false;
  private lost = false;

  constructor(
    private canvas: HTMLCanvasElement,
    images: Map<string, HTMLImageElement>,
    base: string,
    discColor: string,
  ) {
    const gl = canvas.getContext('webgl2', {
      premultipliedAlpha: true,
      antialias: true,
      alpha: true,
    });
    if (!gl) throw new Error('webgl2');
    this.gl = gl;
    this.images = images;
    this.texA = this.texB = base;
    this.discColor = [1, 3, 5].map(
      (i) => parseInt(discColor.slice(i, i + 2), 16) / 255,
    ) as [number, number, number];

    this.faceProg = compile(gl, faceVert, faceFrag);
    this.discProg = compile(gl, discVert, discFrag);
    this.fu = getUniforms(gl, this.faceProg, [
      'uView',
      'uStage',
      'uGrab',
      'uA',
      'uB',
      'uMix',
      'uDisc',
      'uUseDisc',
      'uFlush',
      'uCheeks',
      'uFace',
      'uNose',
      'uUvScale',
      'uUvOffset',
    ]);
    this.du = getUniforms(gl, this.discProg, ['uView', 'uStage', 'uDisc', 'uAa', 'uColor']);

    const n = GRID + 1;
    const uv = new Float32Array(n * n * 2);
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        uv[(y * n + x) * 2] = x / GRID;
        uv[(y * n + x) * 2 + 1] = y / GRID;
      }
    }
    const idx = new Uint16Array(GRID * GRID * 6);
    let k = 0;
    for (let y = 0; y < GRID; y++) {
      for (let x = 0; x < GRID; x++) {
        const a = y * n + x;
        idx.set([a, a + 1, a + n, a + 1, a + n + 1, a + n], k);
        k += 6;
      }
    }
    this.indexCount = idx.length;
    this.faceVao = this.vao(this.faceProg, uv, idx);
    this.discVao = this.vao(this.discProg, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), null);

    // Copia alpha de baja resolución para detectar clics sobre píxeles opacos del avatar.
    const c = document.createElement('canvas');
    c.width = c.height = this.alphaSize;
    const ctx = c.getContext('2d', { willReadFrequently: true })!;
    ctx.drawImage(images.get(base)!, 0, 0, this.alphaSize, this.alphaSize);
    this.alpha = ctx.getImageData(0, 0, this.alphaSize, this.alphaSize).data;

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    this.texture(base);

    canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
      this.lost = true;
    });
  }

  private vao(prog: WebGLProgram, data: Float32Array, idx: Uint16Array | null) {
    const gl = this.gl;
    const vao = gl.createVertexArray()!;
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'aUv');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    if (idx) {
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);
    }
    gl.bindVertexArray(null);
    return vao;
  }

  private texture(key: string) {
    let tex = this.textures.get(key);
    if (tex) return tex;
    const img = this.images.get(key);
    if (!img) return null;
    const gl = this.gl;
    tex = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    this.textures.set(key, tex);
    return tex;
  }

  /** Precarga el resto de expresiones para que los cambios no tengan tirones. */
  warm() {
    const keys = [...this.images.keys()].filter((k) => !this.textures.has(k));
    const next = () => {
      if (this.lost) return;
      const k = keys.shift();
      if (!k) return;
      this.texture(k);
      window.setTimeout(next, 25);
    };
    next();
  }

  setMode(mode: FaceMode, key: string) {
    this.mode = mode;
    this.texA = key;
    this.texB = key;
    this.mix = 1;
    // Suavizar deformaciones residuales al cambiar de modo
    for (const s of this.slots) {
      s.pointer = null;
    }
    this.updateStageForMode();
  }

  setPaused(paused: boolean) {
    this.paused = paused;
  }

  resize(w: number, h: number, dpr: number) {
    this.view = { w: Math.max(1, w), h: Math.max(1, h), dpr };
    this.canvas.width = Math.max(1, Math.round(w * dpr));
    this.canvas.height = Math.max(1, Math.round(h * dpr));
    this.updateStageForMode();
  }

  private updateStageForMode() {
    const { w, h } = this.view;
    if (this.mode === 'portrait') {
      this.stage = { x: 0, y: 0, w, h };
    } else {
      const size = Math.min(w, h) * 0.96;
      this.stage = {
        x: (w - size) / 2,
        y: Math.max(8, (h - size) * 0.54),
        w: size,
        h: size,
      };
    }
  }

  setFace(key: string) {
    if (key === this.texB) return;
    if (this.mix >= 0.5) this.texA = this.texB;
    this.texB = key;
    this.mix = 0;
  }

  private displace(u: number, v: number) {
    let dx = 0;
    let dy = 0;
    const refSize = Math.max(this.stage.w, this.stage.h);
    for (const s of this.slots) {
      if (!s.live) continue;
      const len = Math.hypot(s.ox, s.oy) / Math.max(refSize, 1);
      const sig = SIGMA * (1 + 0.35 * len);
      const w = Math.exp(-((u - s.ax) ** 2 + (v - s.ay) ** 2) / (2 * sig * sig));
      dx += s.ox * w;
      dy += s.oy * w;
    }
    return [dx, dy];
  }

  pick(px: number, py: number) {
    const { x, y, w, h } = this.stage;
    let u = (px - x) / Math.max(w, 1);
    let v = (py - y) / Math.max(h, 1);
    for (let i = 0; i < 5; i++) {
      const [dx, dy] = this.displace(u, v);
      u = (px - dx - x) / Math.max(w, 1);
      v = (py - dy - y) / Math.max(h, 1);
    }
    if (u < 0 || v < 0 || u >= 1 || v >= 1) return null;
    if (this.mode === 'portrait') {
      return { u, v };
    }
    const { disc } = faceRig;
    if (v > disc.y && Math.hypot(u - disc.x, v - disc.y) > disc.r) return null;
    const a =
      this.alpha[
        (Math.floor(v * this.alphaSize) * this.alphaSize + Math.floor(u * this.alphaSize)) * 4 + 3
      ];
    return a > 120 ? { u, v } : null;
  }

  grab(pointer: number, u: number, v: number, px: number, py: number) {
    const free =
      this.slots.find((s) => !s.live) ??
      this.slots
        .filter((s) => s.pointer === null)
        .sort((a, b) => Math.hypot(a.ox, a.oy) - Math.hypot(b.ox, b.oy))[0];
    if (!free) return;
    Object.assign(free, { pointer, ax: u, ay: v, ox: 0, oy: 0, vx: 0, vy: 0, live: true });
    this.drag(pointer, px, py);
  }

  drag(pointer: number, px: number, py: number) {
    const s = this.slots.find((slot) => slot.pointer === pointer);
    if (!s) return;
    const { x, y, w, h } = this.stage;
    const cx = Math.min(Math.max(px, 4), this.view.w - 4);
    const cy = Math.min(Math.max(py, 4), this.view.h - 4);
    const tx = cx - (x + s.ax * w);
    const ty = cy - (y + s.ay * h);
    const len = Math.hypot(tx, ty);
    const max = Math.min(w, h) * 0.72;
    const k = len > 0 ? (max * Math.tanh(len / max)) / len : 0;
    s.tx = tx * k;
    s.ty = ty * k;
  }

  release(pointer: number) {
    const s = this.slots.find((slot) => slot.pointer === pointer);
    if (s) s.pointer = null;
  }

  poke(u: number, v: number) {
    const s = this.slots.find((slot) => !slot.live);
    if (!s) return;
    const refSize = Math.min(this.stage.w, this.stage.h);
    Object.assign(s, {
      pointer: null,
      ax: u,
      ay: v,
      ox: 0,
      oy: 0,
      vx: (0.5 - u) * refSize * 2.2,
      vy: refSize * 0.9,
      live: true,
    });
  }

  get held() {
    return this.slots.some((s) => s.pointer !== null);
  }

  get stretch() {
    const refSize = Math.max(1, Math.min(this.stage.w, this.stage.h));
    return Math.max(0, ...this.slots.map((s) => (s.live ? Math.hypot(s.ox, s.oy) / refSize : 0)));
  }

  getStageCenter() {
    return {
      cx: this.stage.x + this.stage.w / 2,
      cy: this.stage.y + this.stage.h / 2,
      size: Math.min(this.stage.w, this.stage.h),
    };
  }

  start() {
    if (this.raf) return;
    const tick = (t: number) => {
      this.raf = requestAnimationFrame(tick);
      if (this.paused || document.hidden || this.lost) {
        this.last = t;
        return;
      }
      const dt = Math.min((t - (this.last || t)) / 1000, 1 / 30);
      this.last = t;
      this.step(dt, t);
      this.draw();
    };
    this.raf = requestAnimationFrame(tick);
  }

  stop() {
    cancelAnimationFrame(this.raf);
    this.raf = 0;
    this.last = 0;
  }

  private step(dt: number, now: number) {
    for (const s of this.slots) {
      if (!s.live) continue;
      if (s.pointer !== null) {
        const nx = s.ox + (s.tx - s.ox) * Math.min(1, dt * 38);
        const ny = s.oy + (s.ty - s.oy) * Math.min(1, dt * 38);
        s.vx = dt > 0 ? (nx - s.ox) / dt : 0;
        s.vy = dt > 0 ? (ny - s.oy) / dt : 0;
        s.ox = nx;
        s.oy = ny;
        continue;
      }
      const h = dt / 3;
      for (let i = 0; i < 3; i++) {
        s.vx += (-SPRING * s.ox - DAMPING * s.vx) * h;
        s.vy += (-SPRING * s.oy - DAMPING * s.vy) * h;
        s.ox += s.vx * h;
        s.oy += s.vy * h;
      }
      if (Math.hypot(s.ox, s.oy) < 0.25 && Math.hypot(s.vx, s.vy) < 6) s.live = false;
    }

    if (this.held) {
      this.lastHeld = now;
      this.flush = Math.min(1, this.flush + dt * 0.3 * Math.min(1, this.stretch / 0.4 + 0.15));
    } else if (now - this.lastHeld > 1600) {
      this.flush = Math.max(0, this.flush - dt * 0.07);
    }

    if (this.mix < 1) {
      this.mix = Math.min(1, this.mix + dt / FADE);
      if (this.mix >= 1) this.texA = this.texB;
    }
  }

  private computeCoverUv(key: string): { scale: [number, number]; offset: [number, number] } {
    if (this.mode !== 'portrait') {
      return { scale: [1, 1], offset: [0, 0] };
    }
    const img = this.images.get(key);
    if (!img || !img.naturalWidth || !img.naturalHeight) {
      return { scale: [1, 1], offset: [0, 0] };
    }
    const imgRatio = img.naturalWidth / img.naturalHeight;
    const boxRatio = this.stage.w / Math.max(this.stage.h, 1);
    if (boxRatio > imgRatio) {
      const sy = imgRatio / boxRatio;
      return { scale: [1, sy], offset: [0, (1 - sy) * 0.22] }; // bias slightly toward top for portrait
    }
    const sx = boxRatio / imgRatio;
    return { scale: [sx, 1], offset: [(1 - sx) * 0.5, 0] };
  }

  private draw() {
    const gl = this.gl;
    const { w, h, dpr } = this.view;
    const stage = this.stage;
    const { disc, cheeks, face, nose } = faceRig;

    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);

    if (this.mode === 'avatar') {
      gl.useProgram(this.discProg);
      gl.uniform2f(this.du.uView, w, h);
      gl.uniform4f(this.du.uStage, stage.x, stage.y, stage.w, stage.h);
      gl.uniform3f(this.du.uDisc, disc.x, disc.y, disc.r);
      gl.uniform1f(this.du.uAa, 1 / Math.max(1, stage.w * dpr));
      gl.uniform3f(this.du.uColor, ...this.discColor);
      gl.bindVertexArray(this.discVao);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }

    const texA = this.texture(this.texA);
    const texB = this.texture(this.texB);
    if (!texA || !texB) return;

    const uvCfg = this.computeCoverUv(this.texB);

    gl.useProgram(this.faceProg);
    gl.uniform2f(this.fu.uView, w, h);
    gl.uniform4f(this.fu.uStage, stage.x, stage.y, stage.w, stage.h);
    const g = new Float32Array(SLOTS * 4);
    this.slots.forEach((s, i) => s.live && g.set([s.ax, s.ay, s.ox, s.oy], i * 4));
    gl.uniform4fv(this.fu.uGrab, g);
    gl.uniform4f(this.fu.uDisc, disc.x, disc.y, disc.r, 1 / Math.max(1, stage.w * dpr));
    gl.uniform1f(this.fu.uUseDisc, this.mode === 'avatar' ? 1.0 : 0.0);
    gl.uniform1f(this.fu.uFlush, this.flush);
    gl.uniform4f(this.fu.uCheeks, cheeks[0].x, cheeks[0].y, cheeks[1].x, cheeks[1].y);
    gl.uniform4f(this.fu.uFace, face.x, face.y, face.rx, face.ry);
    gl.uniform3f(this.fu.uNose, nose.x, nose.y, nose.r);
    gl.uniform2f(this.fu.uUvScale, uvCfg.scale[0], uvCfg.scale[1]);
    gl.uniform2f(this.fu.uUvOffset, uvCfg.offset[0], uvCfg.offset[1]);
    gl.uniform1f(this.fu.uMix, this.mix);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, texA);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, texB);
    gl.uniform1i(this.fu.uA, 0);
    gl.uniform1i(this.fu.uB, 1);
    gl.bindVertexArray(this.faceVao);
    gl.drawElements(gl.TRIANGLES, this.indexCount, gl.UNSIGNED_SHORT, 0);
  }

  destroy() {
    this.stop();
    this.gl.getExtension('WEBGL_lose_context')?.loseContext();
  }
}
