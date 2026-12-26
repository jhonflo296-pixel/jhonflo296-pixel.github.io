import { useEffect, useRef } from 'react';

const VERT = `#version 300 es
precision highp float;
const vec2 POS[3] = vec2[](vec2(-1.0, -1.0), vec2(3.0, -1.0), vec2(-1.0, 3.0));
out vec2 vUv;
void main() {
  vec2 p = POS[gl_VertexID];
  vUv = p * 0.5 + 0.5;
  gl_Position = vec4(p, 0.0, 1.0);
}
`;

// Vivid dark-editorial aurora ribbons + subtle horizon depth grid + film grain dithering
const FRAG = `#version 300 es
precision highp float;
in vec2 vUv;
uniform vec2 uRes;
uniform float uTime;
uniform vec2 uPointer;
out vec4 outColor;

float hash21(vec2 p) {
  uvec2 q = uvec2(ivec2(p) + 16384);
  q = q * 1664525u + 1013904223u;
  q.x += q.y * 1664525u;
  q.y += q.x * 1664525u;
  q = q ^ (q >> 16u);
  q.x += q.y * 1664525u;
  return float(q.x) * (1.0 / 4294967296.0);
}

float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float amp = 0.5;
  for (int i = 0; i < 4; i++) {
    v += amp * vnoise(p);
    p *= 2.03;
    amp *= 0.5;
  }
  return v;
}

void main() {
  vec2 uv = vUv;
  float aspect = uRes.x / max(uRes.y, 1.0);
  vec2 p = (uv - 0.5) * vec2(aspect, 1.0);

  float t = uTime * 0.22;
  vec2 ptr = (uPointer - 0.5) * vec2(aspect, 1.0);

  // Palette anchored at #05070c with single electric icy-cyan hue (#38bdf8)
  vec3 cGround = vec3(0.020, 0.027, 0.047);
  vec3 cAbyss  = vec3(0.027, 0.075, 0.145);
  vec3 cCobalt = vec3(0.045, 0.220, 0.365);
  vec3 cCyan   = vec3(0.220, 0.741, 0.973);
  vec3 cIce    = vec3(0.840, 0.955, 1.000);

  vec3 col = cGround;

  // Volumetric ambient aura weighted toward the right/upper showcase zone
  vec2 heroGlowPos = vec2(aspect * 0.26 + sin(t * 0.55) * 0.08, 0.10 + cos(t * 0.42) * 0.06);
  float dHero = dot(p - heroGlowPos, p - heroGlowPos);
  col = mix(col, cAbyss, exp(-dHero * 1.45) * 0.95);

  // Layered diagonal undulating aurora ribbons
  float warp = fbm(vec2(p.x * 1.45 - t * 0.35, p.y * 1.35 + t * 0.22));
  float diag = p.y - p.x * 0.32 - 0.08;

  float band1 = sin(diag * 4.8 + warp * 3.8 + t * 0.9);
  float ribbon1 = exp(-abs(band1) * 5.2) * smoothstep(-0.35, 0.65, p.x + 0.25);

  float band2 = sin((p.y + p.x * 0.24 + 0.22) * 6.0 - warp * 3.1 + t * 0.7);
  float ribbon2 = exp(-abs(band2) * 6.5) * smoothstep(-0.5, 0.55, p.x + 0.35);

  float core1 = pow(clamp(ribbon1, 0.0, 1.0), 2.1);
  float core2 = pow(clamp(ribbon2, 0.0, 1.0), 2.4);

  col += cCobalt * (ribbon1 * 0.62 + ribbon2 * 0.44);
  col += cCyan * (core1 * 0.42 + core2 * 0.26);
  col += cIce * pow(core1, 3.0) * 0.16;

  // Perspective horizon coordinate grid on lower third
  float horizon = 0.44;
  if (uv.y < horizon) {
    float depth = horizon - uv.y;
    float z = 0.11 / max(depth, 0.008);
    float gx = abs(fract((uv.x - 0.5) * aspect * z * 1.35) - 0.5);
    float gz = abs(fract(z * 0.95 - t * 1.05) - 0.5);
    float lineX = 1.0 - smoothstep(0.0, 0.045, gx);
    float lineZ = 1.0 - smoothstep(0.0, 0.048, gz);
    float grid = max(lineX, lineZ);
    float fade = smoothstep(0.0, 0.16, depth) * (1.0 - smoothstep(0.28, 0.44, depth));
    float ptrGrid = exp(-dot(p - ptr, p - ptr) * 3.8);
    col += cCyan * grid * fade * (0.095 + ptrGrid * 0.16);
  }

  // Smooth cursor-tracking light bloom
  float dPtr = dot(p - ptr, p - ptr);
  float ptrBloom = exp(-dPtr * 3.4);
  col += cCyan * ptrBloom * 0.18;
  col += cIce * pow(ptrBloom, 3.2) * 0.06;

  // Soft edge framing + seamless bottom apron into #05070c
  float vig = smoothstep(1.55, 0.35, length(p * vec2(0.75, 1.05)));
  col = mix(cGround, col, mix(0.32, 1.0, vig));
  float bottomApron = smoothstep(0.0, 0.18, uv.y);
  col = mix(cGround, col, bottomApron);

  // Subtle top vignette for crisp navbar legibility
  float topShade = smoothstep(1.0, 0.78, uv.y);
  col = mix(cGround, col, mix(0.68, 1.0, topShade));

  // Fine film grain dithering to prevent dark banding
  float grain = (hash21(gl_FragCoord.xy + vec2(fract(uTime) * 61.0, 17.0)) - 0.5) * 0.018;
  outColor = vec4(col + grain, 1.0);
}
`;

export function MeshShaderCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext('webgl2', {
      alpha: false,
      antialias: false,
      powerPreference: 'low-power',
    });
    if (!gl) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const finePointer = window.matchMedia('(hover: hover)').matches;

    const compile = (type: number, source: string) => {
      const s = gl.createShader(type);
      if (!s) return null;
      gl.shaderSource(s, source);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        gl.deleteShader(s);
        return null;
      }
      return s;
    };

    let program: WebGLProgram | null = null;
    let vs: WebGLShader | null = null;
    let fs: WebGLShader | null = null;
    let uRes: WebGLUniformLocation | null = null;
    let uTime: WebGLUniformLocation | null = null;
    let uPointer: WebGLUniformLocation | null = null;

    const initProgram = () => {
      vs = compile(gl.VERTEX_SHADER, VERT);
      fs = compile(gl.FRAGMENT_SHADER, FRAG);
      if (!vs || !fs) return false;

      program = gl.createProgram();
      if (!program) return false;
      gl.attachShader(program, vs);
      gl.attachShader(program, fs);
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return false;

      uRes = gl.getUniformLocation(program, 'uRes');
      uTime = gl.getUniformLocation(program, 'uTime');
      uPointer = gl.getUniformLocation(program, 'uPointer');
      return true;
    };

    if (!initProgram()) return;

    let width = 1;
    let height = 1;
    let visible = true;
    let lost = false;
    let raf = 0;
    let resizeRaf = 0;
    const pointer = { x: 0.72, y: 0.56, tx: 0.72, ty: 0.56 };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = Math.max(1, Math.floor(canvas.clientWidth * dpr));
      height = Math.max(1, Math.floor(canvas.clientHeight * dpr));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      gl.viewport(0, 0, width, height);
    };

    const draw = (timeSec: number) => {
      if (lost || !program) return;
      gl.useProgram(program);
      gl.uniform2f(uRes, width, height);
      gl.uniform1f(uTime, timeSec);
      gl.uniform2f(uPointer, pointer.x, pointer.y);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    resize();

    const ro = new ResizeObserver(() => {
      cancelAnimationFrame(resizeRaf);
      resizeRaf = requestAnimationFrame(() => {
        resize();
        if (reduced) draw(2.4);
      });
    });
    ro.observe(canvas);

    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.01 },
    );
    io.observe(canvas);

    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      if (!r.width || !r.height) return;
      pointer.tx = (e.clientX - r.left) / r.width;
      pointer.ty = 1 - (e.clientY - r.top) / r.height;
    };

    if (finePointer && !reduced) {
      window.addEventListener('pointermove', onMove, { passive: true });
    }

    const onLost = (e: Event) => {
      e.preventDefault();
      lost = true;
    };
    const onRestored = () => {
      lost = false;
      if (initProgram()) {
        resize();
        draw(2.4);
      }
    };
    canvas.addEventListener('webglcontextlost', onLost);
    canvas.addEventListener('webglcontextrestored', onRestored);

    if (reduced) {
      draw(2.4);
    } else {
      const start = performance.now();
      const tick = (now: number) => {
        if (visible && !document.hidden && !lost) {
          pointer.x += (pointer.tx - pointer.x) * 0.055;
          pointer.y += (pointer.ty - pointer.y) * 0.055;
          draw((now - start) / 1000);
        }
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    }

    return () => {
      cancelAnimationFrame(raf);
      cancelAnimationFrame(resizeRaf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('webglcontextlost', onLost);
      canvas.removeEventListener('webglcontextrestored', onRestored);
      if (program) gl.deleteProgram(program);
      if (vs) gl.deleteShader(vs);
      if (fs) gl.deleteShader(fs);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}
