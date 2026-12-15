import { useEffect, useRef } from 'react';

interface GlitterWarpProps {
  colors?: [string, string, string, string];
  speed?: number;
  density?: number;
  glitterIntensity?: number;
  className?: string;
}

const hexToRgb = (hex: string): [number, number, number] => {
  const clean = hex.replace('#', '');
  const n = parseInt(clean, 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
};

const VERT_SRC = `
  attribute vec2 a_pos;
  void main() {
    gl_Position = vec4(a_pos, 0.0, 1.0);
  }
`;

const FRAG_SRC = `
  precision highp float;

  uniform vec2 u_res;
  uniform float u_time;
  uniform float u_speed;
  uniform float u_density;
  uniform float u_glitter;
  uniform vec3 u_c0;
  uniform vec3 u_c1;
  uniform vec3 u_c2;
  uniform vec3 u_c3;

  float hash21(vec2 p) {
    p = fract(p * vec2(234.34, 435.345));
    p += dot(p, p + 34.23);
    return fract(p.x * p.y);
  }

  vec3 pickColor(float id) {
    if (id < 0.28) return u_c0;
    if (id < 0.62) return u_c1;
    if (id < 0.86) return u_c2;
    return u_c3;
  }

  vec3 starLayer(vec2 uv, float depth, float t) {
    vec2 gv = fract(uv) - 0.5;
    vec2 id = floor(uv);
    vec3 col = vec3(0.0);

    for (int y = -1; y <= 1; y++) {
      for (int x = -1; x <= 1; x++) {
        vec2 offs = vec2(float(x), float(y));
        float n = hash21(id + offs);
        float n2 = fract(n * 34.56);
        vec2 shift = vec2(n - 0.5, n2 - 0.5) * 0.72;
        vec2 dVec = gv - offs - shift;

        float dist = length(dVec);
        float size = mix(0.012, 0.042, fract(n * 17.3));

        float twinkle = 0.55 + 0.45 * sin(t * (4.0 + n * 7.0) + n * 62.83);
        float core = smoothstep(size, 0.0, dist);
        float glow = (size * 0.55) / (dist * dist + 0.004);
        float flare = max(0.0, 1.0 - abs(dVec.x * dVec.y * 420.0)) * smoothstep(size * 3.2, 0.0, dist);

        float star = (core + glow * 0.22 + flare * u_glitter) * twinkle;
        col += pickColor(fract(n * 91.7)) * star * smoothstep(1.0, 0.15, depth);
      }
    }
    return col;
  }

  void main() {
    vec2 uv = (gl_FragCoord.xy - 0.5 * u_res.xy) / min(u_res.x, u_res.y);
    float r = length(uv);
    float t = u_time * u_speed;

    float rot = t * 0.08;
    mat2 m = mat2(cos(rot), -sin(rot), sin(rot), cos(rot));
    uv = m * uv;

    vec3 acc = vec3(0.0);
    const float LAYERS = 6.0;

    for (float i = 0.0; i < LAYERS; i++) {
      float depth = fract(i / LAYERS - t * 0.28);
      float scale = mix(16.0, 1.2, depth) * u_density;
      float fade = smoothstep(0.0, 0.18, depth) * smoothstep(1.0, 0.78, depth);
      vec2 layerUV = uv * scale + vec2(i * 17.3, i * 31.7);
      acc += starLayer(layerUV, depth, u_time) * fade;
    }

    float coreGlow = exp(-r * 3.8) * 0.22;
    acc += mix(u_c0, u_c1, 0.55) * coreGlow;

    float alpha = clamp(max(acc.r, max(acc.g, acc.b)), 0.0, 1.0);
    gl_FragColor = vec4(acc, alpha);
  }
`;

export function GlitterWarp({
  colors = ['#D8402C', '#F2A93C', '#F5C84C', '#F7EFE6'],
  speed = 0.75,
  density = 1.0,
  glitterIntensity = 0.9,
  className = '',
}: GlitterWarpProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: false });
    if (!gl) return;

    const compile = (type: number, src: string) => {
      const sh = gl.createShader(type)!;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      return sh;
    };

    const vs = compile(gl.VERTEX_SHADER, VERT_SRC);
    const fs = compile(gl.FRAGMENT_SHADER, FRAG_SRC);
    const prog = gl.createProgram()!;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );

    const posLoc = gl.getAttribLocation(prog, 'a_pos');
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const uRes = gl.getUniformLocation(prog, 'u_res');
    const uTime = gl.getUniformLocation(prog, 'u_time');
    const uSpeed = gl.getUniformLocation(prog, 'u_speed');
    const uDensity = gl.getUniformLocation(prog, 'u_density');
    const uGlitter = gl.getUniformLocation(prog, 'u_glitter');
    const uColors = [
      gl.getUniformLocation(prog, 'u_c0'),
      gl.getUniformLocation(prog, 'u_c1'),
      gl.getUniformLocation(prog, 'u_c2'),
      gl.getUniformLocation(prog, 'u_c3'),
    ];

    colors.forEach((hex, idx) => {
      const [r, g, b] = hexToRgb(hex);
      gl.uniform3f(uColors[idx], r, g, b);
    });
    gl.uniform1f(uSpeed, speed);
    gl.uniform1f(uDensity, density);
    gl.uniform1f(uGlitter, glitterIntensity);

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(uRes, canvas.width, canvas.height);
    };
    resize();
    window.addEventListener('resize', resize);

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0;
    const start = performance.now();

    const render = (now: number) => {
      const elapsed = reduceMotion ? 0 : (now - start) / 1000;
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(uTime, elapsed);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
      if (!reduceMotion) raf = requestAnimationFrame(render);
    };

    raf = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      gl.deleteBuffer(buf);
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, [colors, speed, density, glitterIntensity]);

  return <canvas ref={canvasRef} className={`glitter-warp-layer ${className}`} aria-hidden="true" />;
}