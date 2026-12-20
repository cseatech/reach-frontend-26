import {
  EMBER_FRAGMENT_SHADER,
  EMBER_VERTEX_SHADER,
  FLAME_FRAGMENT_SHADER,
  FLAME_VERTEX_SHADER,
} from './shaders';

export type FireQuality = 'auto' | 'low' | 'medium' | 'high';

export interface FireEngineOptions {
  intensity: number;
  brightness: number;
  particleDensity: number;
  speed: number;
  glowIntensity: number;
  quality: FireQuality;
  enabled: boolean;
  transparent: boolean;
  reducedMotion: boolean;
}

interface QualityProfile {
  dprCap: number;
  resolutionScale: number;
  shaderQuality: number;
  maxParticles: number;
}

const MAX_POOL_PARTICLES = 3200;

function resolveQualityProfile(quality: FireQuality): QualityProfile {
  const isMobile =
    typeof window !== 'undefined' &&
    (window.innerWidth <= 768 ||
      (typeof navigator !== 'undefined' && /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent)));
  const cores = typeof navigator !== 'undefined' && navigator.hardwareConcurrency ? navigator.hardwareConcurrency : 4;

  let resolved: Exclude<FireQuality, 'auto'> = quality === 'auto' ? 'high' : quality;
  if (quality === 'auto') {
    if (isMobile || cores <= 4) {
      resolved = 'medium';
    } else if (cores <= 2) {
      resolved = 'low';
    }
  }

  switch (resolved) {
    case 'low':
      return { dprCap: 1.0, resolutionScale: 0.65, shaderQuality: 0.0, maxParticles: 900 };
    case 'medium':
      return { dprCap: 1.5, resolutionScale: 0.82, shaderQuality: 0.5, maxParticles: 1850 };
    case 'high':
    default:
      return { dprCap: isMobile ? 1.5 : 2.0, resolutionScale: 1.0, shaderQuality: 1.0, maxParticles: MAX_POOL_PARTICLES };
  }
}

function compileShader(gl: WebGLRenderingContext, type: number, source: string): WebGLShader {
  const shader = gl.createShader(type);
  if (!shader) throw new Error('Unable to create WebGL shader');
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const info = gl.getShaderInfoLog(shader) || 'Unknown shader compile error';
    gl.deleteShader(shader);
    throw new Error(info);
  }
  return shader;
}

function linkProgram(gl: WebGLRenderingContext, vertSrc: string, fragSrc: string): WebGLProgram {
  const vert = compileShader(gl, gl.VERTEX_SHADER, vertSrc);
  const frag = compileShader(gl, gl.FRAGMENT_SHADER, fragSrc);
  const program = gl.createProgram();
  if (!program) {
    gl.deleteShader(vert);
    gl.deleteShader(frag);
    throw new Error('Unable to create WebGL program');
  }
  gl.attachShader(program, vert);
  gl.attachShader(program, frag);
  gl.linkProgram(program);
  gl.deleteShader(vert);
  gl.deleteShader(frag);

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const info = gl.getProgramInfoLog(program) || 'Unknown program link error';
    gl.deleteProgram(program);
    throw new Error(info);
  }
  return program;
}

/** Deterministic PRNG so ember distribution stays consistent and natural. */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Generates a fixed-size GPU vertex buffer for all ember quads.
 * Layout per vertex (11 floats):
 *   corner (2), origin (2), velocity (2), params (3: phase, life, size), style (2: temp, seed)
 */
function buildEmberPool(count: number): Float32Array {
  const floatsPerVertex = 11;
  const vertsPerQuad = 6;
  const data = new Float32Array(count * vertsPerQuad * floatsPerVertex);
  const rand = mulberry32(20261220);

  const corners: [number, number][] = [
    [-1, -1],
    [1, -1],
    [-1, 1],
    [-1, 1],
    [1, -1],
    [1, 1],
  ];

  let ptr = 0;
  for (let i = 0; i < count; i++) {
    const roll = rand();
    let ox = 0;
    let oy = 0;
    let vx = 0;
    let vy = 0;
    let size = 0.004;
    let temp = 0.5;
    let life = 2.0 + rand() * 3.8;

    if (roll < 0.44) {
      // Central collision sparks: dense outward burst in all directions
      const angle = rand() * Math.PI * 2.0;
      const dist = Math.pow(rand(), 1.25) * 0.28;
      ox = Math.cos(angle) * dist * 1.15;
      oy = Math.sin(angle) * dist * 0.85;
      const spd = 0.08 + Math.pow(rand(), 1.4) * 0.36;
      vx = Math.cos(angle) * spd;
      vy = Math.sin(angle) * spd;
      size = 0.0022 + Math.pow(rand(), 2.2) * 0.0068;
      temp = 0.35 + rand() * 0.65;
      life = 1.4 + rand() * 3.2;
    } else if (roll < 0.72) {
      // Left stream embers trailing outward and slightly toward center-right
      ox = -0.95 + rand() * 0.92;
      const band = 0.06 + (1.0 - Math.abs(ox)) * 0.14;
      oy = (rand() + rand() - 1.0) * band;
      vx = 0.05 + rand() * 0.24;
      vy = (rand() - 0.5) * 0.22;
      size = 0.002 + Math.pow(rand(), 2.4) * 0.006;
      temp = 0.18 + rand() * 0.72;
    } else {
      // Right stream embers trailing outward and slightly toward center-left
      ox = 0.03 + rand() * 0.92;
      const band = 0.06 + (1.0 - Math.abs(ox)) * 0.15;
      oy = (rand() + rand() - 1.0) * band;
      vx = -(0.05 + rand() * 0.24);
      vy = (rand() - 0.5) * 0.22;
      size = 0.002 + Math.pow(rand(), 2.4) * 0.006;
      temp = 0.18 + rand() * 0.72;
    }

    const phase = rand();
    const seed = rand();

    for (let c = 0; c < vertsPerQuad; c++) {
      data[ptr++] = corners[c][0];
      data[ptr++] = corners[c][1];
      data[ptr++] = ox;
      data[ptr++] = oy;
      data[ptr++] = vx;
      data[ptr++] = vy;
      data[ptr++] = phase;
      data[ptr++] = life;
      data[ptr++] = size;
      data[ptr++] = temp;
      data[ptr++] = seed;
    }
  }

  return data;
}

export class FireCollisionEngine {
  private canvas: HTMLCanvasElement;
  private gl: WebGLRenderingContext | null = null;

  private flameProgram: WebGLProgram | null = null;
  private emberProgram: WebGLProgram | null = null;
  private quadBuffer: WebGLBuffer | null = null;
  private emberBuffer: WebGLBuffer | null = null;

  // Cached uniform & attribute locations (no string lookups inside rAF)
  private flameLoc = {
    aPosition: -1,
    uResolution: null as WebGLUniformLocation | null,
    uTime: null as WebGLUniformLocation | null,
    uIntensity: null as WebGLUniformLocation | null,
    uBrightness: null as WebGLUniformLocation | null,
    uGlow: null as WebGLUniformLocation | null,
    uQuality: null as WebGLUniformLocation | null,
    uTransparent: null as WebGLUniformLocation | null,
  };

  private emberLoc = {
    aCorner: -1,
    aOrigin: -1,
    aVelocity: -1,
    aParams: -1,
    aStyle: -1,
    uResolution: null as WebGLUniformLocation | null,
    uTime: null as WebGLUniformLocation | null,
    uIntensity: null as WebGLUniformLocation | null,
    uBrightness: null as WebGLUniformLocation | null,
    uGlow: null as WebGLUniformLocation | null,
  };

  private options: FireEngineOptions;
  private profile: QualityProfile;

  private rafId: number | null = null;
  private lastTimestamp = 0;
  private elapsed = 14.37; // start mid-flow so the very first frame shows rich curls
  private isVisible = true;
  private isContextLost = false;
  private isDisposed = false;

  private onContextLostBound: (e: Event) => void;
  private onContextRestoredBound: () => void;

  // Adaptive frame pacing (lightweight moving average)
  private slowFrameStreak = 0;
  private adaptiveScale = 1.0;

  constructor(canvas: HTMLCanvasElement, options: FireEngineOptions) {
    this.canvas = canvas;
    this.options = { ...options };
    this.profile = resolveQualityProfile(options.quality);

    this.onContextLostBound = (e: Event) => {
      e.preventDefault();
      this.isContextLost = true;
      this.stopLoop();
    };
    this.onContextRestoredBound = () => {
      this.isContextLost = false;
      if (!this.isDisposed) {
        this.initGL();
        this.resize();
        this.renderSingleFrame();
        this.syncLoopState();
      }
    };

    this.canvas.addEventListener('webglcontextlost', this.onContextLostBound, false);
    this.canvas.addEventListener('webglcontextrestored', this.onContextRestoredBound, false);

    this.initGL();
    this.resize();
    this.renderSingleFrame();
    this.syncLoopState();
  }

  private initGL(): void {
    const gl = this.canvas.getContext('webgl', {
      alpha: true,
      antialias: false, // shader handles smooth anti-aliased edges cleanly
      depth: false,
      stencil: false,
      premultipliedAlpha: true,
      preserveDrawingBuffer: false,
      powerPreference: 'high-performance',
    });

    if (!gl) {
      this.gl = null;
      return;
    }
    this.gl = gl;

    // Build programs
    this.flameProgram = linkProgram(gl, FLAME_VERTEX_SHADER, FLAME_FRAGMENT_SHADER);
    this.emberProgram = linkProgram(gl, EMBER_VERTEX_SHADER, EMBER_FRAGMENT_SHADER);

    // Full-screen triangle (more cache-friendly than a 2-triangle quad)
    const tri = new Float32Array([-1, -1, 3, -1, -1, 3]);
    this.quadBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.quadBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, tri, gl.STATIC_DRAW);

    // Fixed-size GPU ember pool (allocated once, recycled forever on GPU)
    const emberData = buildEmberPool(MAX_POOL_PARTICLES);
    this.emberBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.emberBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, emberData, gl.STATIC_DRAW);

    // Cache locations for Flame pass
    this.flameLoc.aPosition = gl.getAttribLocation(this.flameProgram, 'aPosition');
    this.flameLoc.uResolution = gl.getUniformLocation(this.flameProgram, 'uResolution');
    this.flameLoc.uTime = gl.getUniformLocation(this.flameProgram, 'uTime');
    this.flameLoc.uIntensity = gl.getUniformLocation(this.flameProgram, 'uIntensity');
    this.flameLoc.uBrightness = gl.getUniformLocation(this.flameProgram, 'uBrightness');
    this.flameLoc.uGlow = gl.getUniformLocation(this.flameProgram, 'uGlow');
    this.flameLoc.uQuality = gl.getUniformLocation(this.flameProgram, 'uQuality');
    this.flameLoc.uTransparent = gl.getUniformLocation(this.flameProgram, 'uTransparent');

    // Cache locations for Ember pass
    this.emberLoc.aCorner = gl.getAttribLocation(this.emberProgram, 'aCorner');
    this.emberLoc.aOrigin = gl.getAttribLocation(this.emberProgram, 'aOrigin');
    this.emberLoc.aVelocity = gl.getAttribLocation(this.emberProgram, 'aVelocity');
    this.emberLoc.aParams = gl.getAttribLocation(this.emberProgram, 'aParams');
    this.emberLoc.aStyle = gl.getAttribLocation(this.emberProgram, 'aStyle');
    this.emberLoc.uResolution = gl.getUniformLocation(this.emberProgram, 'uResolution');
    this.emberLoc.uTime = gl.getUniformLocation(this.emberProgram, 'uTime');
    this.emberLoc.uIntensity = gl.getUniformLocation(this.emberProgram, 'uIntensity');
    this.emberLoc.uBrightness = gl.getUniformLocation(this.emberProgram, 'uBrightness');
    this.emberLoc.uGlow = gl.getUniformLocation(this.emberProgram, 'uGlow');
  }

  public updateOptions(next: Partial<FireEngineOptions>): void {
    const qualityChanged = next.quality !== undefined && next.quality !== this.options.quality;
    this.options = { ...this.options, ...next };
    if (qualityChanged) {
      this.profile = resolveQualityProfile(this.options.quality);
      this.adaptiveScale = 1.0;
      this.slowFrameStreak = 0;
      this.resize();
    }
    this.renderSingleFrame();
    this.syncLoopState();
  }

  public setVisible(visible: boolean): void {
    if (this.isVisible === visible) return;
    this.isVisible = visible;
    this.syncLoopState();
  }

  public resize(): void {
    if (!this.gl || this.isDisposed) return;
    const rect = this.canvas.getBoundingClientRect();
    const cssWidth = Math.max(rect.width, 1);
    const cssHeight = Math.max(rect.height, 1);
    const rawDpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
    const dpr = Math.min(rawDpr, this.profile.dprCap);
    const scale = this.profile.resolutionScale * this.adaptiveScale;

    const targetW = Math.max(1, Math.round(cssWidth * dpr * scale));
    const targetH = Math.max(1, Math.round(cssHeight * dpr * scale));

    if (this.canvas.width !== targetW || this.canvas.height !== targetH) {
      this.canvas.width = targetW;
      this.canvas.height = targetH;
      this.gl.viewport(0, 0, targetW, targetH);
    }
  }

  private shouldAnimate(): boolean {
    return (
      !this.isDisposed &&
      !this.isContextLost &&
      !!this.gl &&
      this.isVisible &&
      this.options.enabled &&
      !this.options.reducedMotion
    );
  }

  private syncLoopState(): void {
    if (this.shouldAnimate()) {
      if (this.rafId === null) {
        this.lastTimestamp = 0;
        this.rafId = requestAnimationFrame(this.tick);
      }
    } else {
      this.stopLoop();
    }
  }

  private stopLoop(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  private tick = (timestamp: number): void => {
    if (!this.shouldAnimate()) {
      this.rafId = null;
      return;
    }

    if (this.lastTimestamp === 0) {
      this.lastTimestamp = timestamp;
    }
    const rawDt = (timestamp - this.lastTimestamp) * 0.001;
    this.lastTimestamp = timestamp;

    // Clamp delta time to prevent jumps after tab switches
    const dt = Math.min(Math.max(rawDt, 0.0), 0.05);
    this.elapsed += dt * Math.max(this.options.speed, 0.0);

    // Gentle adaptive resolution scaling on sustained frame drops in 'auto' mode
    if (this.options.quality === 'auto' && rawDt > 0.032) {
      this.slowFrameStreak++;
      if (this.slowFrameStreak > 45 && this.adaptiveScale > 0.65) {
        this.adaptiveScale = Math.max(0.65, this.adaptiveScale - 0.12);
        this.slowFrameStreak = 0;
        this.resize();
      }
    } else if (rawDt < 0.02) {
      this.slowFrameStreak = Math.max(0, this.slowFrameStreak - 1);
    }

    this.renderSingleFrame();
    this.rafId = requestAnimationFrame(this.tick);
  };

  public renderSingleFrame(): void {
    const gl = this.gl;
    if (!gl || this.isContextLost || !this.flameProgram || !this.emberProgram) return;

    const w = this.canvas.width;
    const h = this.canvas.height;
    gl.viewport(0, 0, w, h);
    gl.clearColor(0, 0, 0, this.options.transparent ? 0 : 1);
    gl.clear(gl.COLOR_BUFFER_BIT);

    // --- Pass 1: Colliding Turbulent Flame Streams ---
    gl.disable(gl.BLEND);
    gl.useProgram(this.flameProgram);

    gl.bindBuffer(gl.ARRAY_BUFFER, this.quadBuffer);
    gl.enableVertexAttribArray(this.flameLoc.aPosition);
    gl.vertexAttribPointer(this.flameLoc.aPosition, 2, gl.FLOAT, false, 0, 0);

    gl.uniform2f(this.flameLoc.uResolution, w, h);
    gl.uniform1f(this.flameLoc.uTime, this.elapsed);
    gl.uniform1f(this.flameLoc.uIntensity, this.options.intensity);
    gl.uniform1f(this.flameLoc.uBrightness, this.options.brightness);
    gl.uniform1f(this.flameLoc.uGlow, this.options.glowIntensity);
    gl.uniform1f(this.flameLoc.uQuality, this.profile.shaderQuality);
    gl.uniform1f(this.flameLoc.uTransparent, this.options.transparent ? 1.0 : 0.0);

    gl.drawArrays(gl.TRIANGLES, 0, 3);

    // --- Pass 2: GPU-Accelerated Additive Ember Pool ---
    const activeParticles = Math.min(
      MAX_POOL_PARTICLES,
      Math.max(0, Math.round(this.profile.maxParticles * this.options.particleDensity))
    );

    if (activeParticles > 0) {
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE); // crisp additive light accumulation
      gl.useProgram(this.emberProgram);

      const stride = 11 * 4;
      gl.bindBuffer(gl.ARRAY_BUFFER, this.emberBuffer);

      gl.enableVertexAttribArray(this.emberLoc.aCorner);
      gl.vertexAttribPointer(this.emberLoc.aCorner, 2, gl.FLOAT, false, stride, 0);

      gl.enableVertexAttribArray(this.emberLoc.aOrigin);
      gl.vertexAttribPointer(this.emberLoc.aOrigin, 2, gl.FLOAT, false, stride, 2 * 4);

      gl.enableVertexAttribArray(this.emberLoc.aVelocity);
      gl.vertexAttribPointer(this.emberLoc.aVelocity, 2, gl.FLOAT, false, stride, 4 * 4);

      gl.enableVertexAttribArray(this.emberLoc.aParams);
      gl.vertexAttribPointer(this.emberLoc.aParams, 3, gl.FLOAT, false, stride, 6 * 4);

      gl.enableVertexAttribArray(this.emberLoc.aStyle);
      gl.vertexAttribPointer(this.emberLoc.aStyle, 2, gl.FLOAT, false, stride, 9 * 4);

      gl.uniform2f(this.emberLoc.uResolution, w, h);
      gl.uniform1f(this.emberLoc.uTime, this.elapsed);
      gl.uniform1f(this.emberLoc.uIntensity, this.options.intensity);
      gl.uniform1f(this.emberLoc.uBrightness, this.options.brightness);
      gl.uniform1f(this.emberLoc.uGlow, this.options.glowIntensity);

      gl.drawArrays(gl.TRIANGLES, 0, activeParticles * 6);
    }
  }

  public dispose(): void {
    if (this.isDisposed) return;
    this.isDisposed = true;
    this.stopLoop();

    this.canvas.removeEventListener('webglcontextlost', this.onContextLostBound, false);
    this.canvas.removeEventListener('webglcontextrestored', this.onContextRestoredBound, false);

    if (this.gl) {
      if (this.quadBuffer) this.gl.deleteBuffer(this.quadBuffer);
      if (this.emberBuffer) this.gl.deleteBuffer(this.emberBuffer);
      if (this.flameProgram) this.gl.deleteProgram(this.flameProgram);
      if (this.emberProgram) this.gl.deleteProgram(this.emberProgram);
    }

    this.quadBuffer = null;
    this.emberBuffer = null;
    this.flameProgram = null;
    this.emberProgram = null;
    this.gl = null;
  }
}
