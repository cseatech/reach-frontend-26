import React, { useEffect, useRef } from "react";

interface SolarGlowProps {
  size?: number;
  className?: string;
}

const VERTEX_SHADER = `#version 300 es
in vec2 a_position;
void main() {
  gl_Position = vec4(a_position, 0.0, 1.0);
}
`;

const FRAGMENT_SHADER = `#version 300 es
precision highp float;

uniform vec2 u_resolution;
uniform float u_time;
out vec4 fragColor;

float hash(vec3 p) {
  p = fract(p * 0.3183099 + 0.1);
  p *= 17.0;
  return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
}

float noise3D(vec3 x) {
  vec3 i = floor(x);
  vec3 f = fract(x);
  f = f * f * (3.0 - 2.0 * f);

  return mix(
    mix(mix(hash(i + vec3(0,0,0)), hash(i + vec3(1,0,0)), f.x),
        mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
    mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x),
        mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y),
    f.z
  );
}

float fbm(vec3 p) {
  float value = 0.0;
  float amp = 0.5;
  for (int i = 0; i < 6; i++) {
    value += amp * noise3D(p);
    p = p * 2.03 + vec3(13.1, 7.7, 5.3);
    amp *= 0.5;
  }
  return value;
}

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * u_resolution.xy) / min(u_resolution.x, u_resolution.y);
  float r = length(uv);

  // Palette tuned to the image: dark burnt umber -> deep rust -> fiery orange -> gold -> bright yellow-white
  vec3 bgOuter = vec3(0.08, 0.025, 0.0);
  vec3 rustGlow = vec3(0.42, 0.13, 0.0);
  vec3 midOrange = vec3(0.95, 0.42, 0.02);
  vec3 brightGold = vec3(1.0, 0.80, 0.14);
  vec3 hotCore = vec3(1.0, 0.96, 0.68);

  // Background vignette + warm radial falloff
  float vignette = smoothstep(0.95, 0.12, r);
  vec3 col = mix(bgOuter, rustGlow, smoothstep(0.85, 0.22, r) * 0.75);

  // Wispy corona / solar filaments outside the disc
  float angle = atan(uv.y, uv.x);
  vec2 polarCoord = vec2(angle * 3.0, r * 6.5);
  float wispNoise = fbm(vec3(polarCoord * 1.6, r * 4.0 + u_time * 0.12));
  float coronaMask = exp(-max(r - 0.27, 0.0) * 6.5) * smoothstep(0.18, 0.34, r);
  float filaments = smoothstep(0.32, 0.82, wispNoise) * coronaMask;
  col += mix(midOrange, brightGold, filaments) * filaments * 1.15;

  // Inner bloom halo right around the limb
  float halo = exp(-pow((r - 0.31) * 7.5, 2.0));
  col += brightGold * halo * 0.65;

  // Sphere surface (radius ~ 0.305)
  float radius = 0.305;
  if (r < radius) {
    float z = sqrt(max(radius * radius - r * r, 0.0));
    vec3 normal = normalize(vec3(uv, z));

    // Domain-warped 3D FBM for granulation & plasma cells
    vec3 q = vec3(
      fbm(normal * 4.2 + vec3(0.0, 1.2, 2.4)),
      fbm(normal * 4.2 + vec3(5.2, 1.3, 0.7)),
      fbm(normal * 4.2 + vec3(2.8, 6.1, 1.9))
    );
    float surface = fbm(normal * 6.5 + q * 2.4 + vec3(u_time * 0.12, u_time * 0.08, u_time * 0.16));

    // Limb brightening (brighter toward the edge of the sphere, matching the photo)
    float ndotv = clamp(normal.z, 0.0, 1.0);
    float limb = pow(1.0 - ndotv, 1.35);

    vec3 sphereCol = mix(midOrange, brightGold, smoothstep(0.22, 0.68, surface));
    sphereCol = mix(sphereCol, hotCore, clamp(limb * 0.75 + surface * 0.35, 0.0, 1.0));

    // Subtle edge blend so the limb stays incandescent
    float edgeMask = smoothstep(radius, radius - 0.012, r);
    col = mix(col, sphereCol * 1.22, edgeMask);
  }

  // Slight corner darkening for the square vignette look
  col *= mix(0.55, 1.05, vignette);

  // Gentle tone mapping
  col = col / (1.0 + col * 0.28);
  col = pow(max(col, 0.0), vec3(1.0 / 2.2));

  fragColor = vec4(col, 1.0);
}
`;

export const SolarGlow: React.FC<SolarGlowProps> = ({
  size = 512,
  className = "",
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext("webgl2", { antialias: true });
    if (!gl) return;

    const compileShader = (type: number, source: string) => {
      const shader = gl.createShader(type);
      if (!shader) return null;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        console.error(gl.getShaderInfoLog(shader));
        gl.deleteShader(shader);
        return null;
      }
      return shader;
    };

    const vs = compileShader(gl.VERTEX_SHADER, VERTEX_SHADER);
    const fs = compileShader(gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    if (!vs || !fs) return;

    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);

    const quadBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quadBuffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );

    const posLoc = gl.getAttribLocation(program, "a_position");
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(size * dpr);
    canvas.height = Math.round(size * dpr);

    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.useProgram(program);

    const resLoc = gl.getUniformLocation(program, "u_resolution");
    gl.uniform2f(resLoc, canvas.width, canvas.height);

    const timeLoc = gl.getUniformLocation(program, "u_time");
    let frame = 0;
    let start = 0;
    const render = (now: number) => {
      if (!start) start = now;
      gl.uniform1f(timeLoc, (now - start) / 1000);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
      frame = requestAnimationFrame(render);
    };
    frame = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(frame);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      gl.deleteBuffer(quadBuffer);
    };
  }, [size]);

  return (
    <canvas
      ref={canvasRef}
      style={{ width: "100%", height: "100%" }}
      className={className}
      aria-label="Glowing solar sphere"
    />
  );
};

export default SolarGlow;