import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { CSSProperties } from 'react';
import Orb from './Orb';
import LightTunnel from './LightTunnel';
import LineSpiral from './LineSpiral';
import Lightning from './Lightning';
import './Loader.css';

export const loaderConfig = {
  duration: 4000,
  phases: { absorb: 1500, ignite: 1500, burst: 1000, reduced: 250 },
  colors: {
    primary: '#FF4500', secondary: '#FF4500', depth: '#4A1206',
    background: '#0B0B0B', highlight: '#fff1c2', orange: '#ff7800',
    rimYellow: '#ffc35c', sun: '#d73d0c',
  },
  orb: {
    colors: ['#ffc35c', '#ffc35c', '#4a1206'],
    hoverIntensity: 1, trail: 0, rotateOnHover: true, followCursor: true,
    bleed: 1.5, speed: 1.5, forceHoverState: true, intro: false,
  },
  tunnel: {
    cableColor: '#ffd2a8', pulseColor: '#ff7700', cableCount: 20000, speed: 0.19,
    pulseDensity: 1, flowDirection: 'inward', mouseInteraction: true, clickSurge: true, intro: false,
  },
  spiral: {
    colors: ['#b3370a', '#d53a09', '#d73b0c'], lines: 5, layers: 3,
    twist: 0.8, speed: 1, spin: 0.2, streaks: 0.6, glow: 0.6,
    mouseInteraction: true, clickBurst: true, warp: 0.7, paused: true,
  },
  lightning: {
    color: '#f97316', bolts: 3, spread: 0.8, branches: 0.8, xOffset: 0,
    angle: 0, size: 1, thickness: 1, glow: 0.9, intensity: 1, speed: 1,
    flicker: 0.85, mouseInteraction: true, mouseStrength: 1, clickStrike: true,
    intro: true, fade: 0, opacity: 1, lightMode: false,
  },
  size: { orbVmin: 70, orbMax: 420, coreRatio: 0.8, rimMaskRatio: 0.4 },
  easing: { smooth: (t: number) => t * t * (3 - 2 * t), springRate: 8 },
  motion: { burstStartScale: 0.12, burstEndScale: 1.6, revealFeather: 0.12, burstFadeStart: 0.55 },
  growth: { radiusStep: 2.5 },
  glow: { max: 0.65, pulseBase: 0.92, pulseAmount: 0.08, pulsePeriod: 130 },
  rendering: { dpr: 1 },
  glitter: { count: 28, radius: 0.65, minSize: 1, sizeRange: 2, flicker: 5, opacity: 0.45, flickerAmount: 0.4 },
} as const;

const clamp = (n: number) => Math.max(0, Math.min(1, n));
const smooth = (n: number) => loaderConfig.easing.smooth(clamp(n));
const blastGrowth = (n: number, radius: number) => {
  const progress = clamp(n);
  if (progress >= 1 || radius <= 0) return progress;
  const step = loaderConfig.growth.radiusStep;
  return Math.floor(progress * radius / step) * step / radius;
};
const spring = (n: number) => {
  const rate = loaderConfig.easing.springRate;
  const t = clamp(n);
  return (1 - (1 + rate * t) * Math.exp(-rate * t)) / (1 - (1 + rate) * Math.exp(-rate));
};
const particles = Array.from({ length: loaderConfig.glitter.count }, (_, i) => {
  const angle = i * 2.3999632297;
  const radius = Math.sqrt((i + 1) / loaderConfig.glitter.count) * loaderConfig.glitter.radius;
  return {
    x: 50 + Math.cos(angle) * radius * 50,
    y: 50 + Math.sin(angle) * radius * 50,
    size: loaderConfig.glitter.minSize + ((i * 17) % 11) / 11 * loaderConfig.glitter.sizeRange,
    phase: i * 1.7,
  };
});

type LoaderProps = { onComplete: () => void };

export function Loader({ onComplete }: LoaderProps) {
  const [reduced, setReduced] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
  const [stormActive, setStormActive] = useState(false);
  const scene = useRef<HTMLDivElement>(null);
  const tunnel = useRef<HTMLDivElement>(null);
  const core = useRef<HTMLDivElement>(null);
  const glow = useRef<HTMLDivElement>(null);
  const glitter = useRef<HTMLDivElement>(null);
  const burst = useRef<HTMLDivElement>(null);
  const callback = useRef(onComplete);
  const completed = useRef(false);
  callback.current = onComplete;

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const change = () => setReduced(media.matches);
    media.addEventListener('change', change);
    return () => media.removeEventListener('change', change);
  }, []);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    const appRoot = document.getElementById('root');
    const previousInert = appRoot?.inert ?? false;
    if (appRoot) appRoot.inert = true;
    document.body.style.overflow = 'hidden';
    let frame = 0;
    let start: number | undefined;
    let stormVisible = false;
    const tick = (now: number) => {
      if (completed.current) return;
      start ??= now;
      const elapsed = now - start;
      const config = loaderConfig;
      const ignition = smooth((elapsed - config.phases.absorb) / config.phases.ignite);
      const release = clamp((elapsed - config.phases.absorb - config.phases.ignite) / config.phases.burst);
      if (reduced) {
        if (scene.current) scene.current.style.opacity = String(1 - smooth(elapsed / config.phases.reduced));
      } else {
        const growth = blastGrowth(elapsed / config.phases.absorb, (core.current?.offsetWidth ?? 0) / 2);
        const showStorm = elapsed >= config.phases.absorb && elapsed < config.phases.absorb + config.phases.ignite;
        if (showStorm !== stormVisible) {
          stormVisible = showStorm;
          setStormActive(showStorm);
        }
        if (tunnel.current) tunnel.current.style.opacity = String(1 - clamp(growth));
        if (core.current) {
          const radius = core.current.offsetWidth / 2;
          const hollow = radius * (1 - growth);
          const mask = hollow > 0
            ? `radial-gradient(circle, transparent ${hollow}px, black ${hollow}px)`
            : 'none';
          core.current.style.maskImage = mask;
          core.current.style.webkitMaskImage = mask;
          core.current.style.setProperty('--ignition', String(ignition));
        }
        if (glow.current) glow.current.style.opacity = String(ignition * config.glow.max * (config.glow.pulseBase + config.glow.pulseAmount * Math.sin(elapsed / config.glow.pulsePeriod)));
        if (glitter.current) {
          glitter.current.style.opacity = String(ignition * (1 - release));
          Array.from(glitter.current.children).forEach((node, i) => {
            (node as HTMLElement).style.opacity = String(config.glitter.opacity + config.glitter.flickerAmount * Math.sin(elapsed / 1000 * config.glitter.flicker + particles[i].phase));
          });
        }
        if (burst.current) {
          const expansion = spring(release);
          const scale = config.motion.burstStartScale + (config.motion.burstEndScale - config.motion.burstStartScale) * expansion;
          burst.current.style.transform = `scale(${scale})`;
          burst.current.style.opacity = String(release > 0 ? 1 - smooth((release - config.motion.burstFadeStart) / (1 - config.motion.burstFadeStart)) : 0);
        }
        if (scene.current && release > 0) {
          const maxRadius = Math.hypot(window.innerWidth, window.innerHeight) / 2;
          const edge = spring(release) * maxRadius * (1 + config.motion.revealFeather);
          const feather = maxRadius * config.motion.revealFeather;
          const mask = `radial-gradient(circle at center, transparent ${Math.max(0, edge - feather)}px, black ${edge}px)`;
          scene.current.style.maskImage = mask;
          scene.current.style.webkitMaskImage = mask;
        }
      }
      if (elapsed >= (reduced ? config.phases.reduced : config.duration)) {
        completed.current = true;
        callback.current();
        return;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      document.body.style.overflow = previousOverflow;
      if (appRoot) appRoot.inert = previousInert;
    };
  }, [reduced]);

  const style = {
    '--loader-background': loaderConfig.colors.background,
    '--loader-primary': loaderConfig.colors.primary,
    '--loader-secondary': loaderConfig.colors.secondary,
    '--loader-depth': loaderConfig.colors.depth,
    '--loader-highlight': loaderConfig.colors.highlight,
    '--loader-orange': loaderConfig.colors.orange,
    '--loader-rim-yellow': loaderConfig.colors.rimYellow,
    '--loader-sun': loaderConfig.colors.sun,
    '--loader-orb-size': `min(${loaderConfig.size.orbVmin}vmin, ${loaderConfig.size.orbMax}px)`,
    '--loader-core-ratio': loaderConfig.size.coreRatio,
    '--loader-rim-mask': loaderConfig.size.rimMaskRatio,
    '--loader-burst-start': loaderConfig.motion.burstStartScale,
  } as CSSProperties;

  if (typeof document === 'undefined') return null;
  return createPortal(
    <div className="ember-loader" style={style} aria-hidden="true">
      <div className="ember-loader__scene" ref={scene}>
        {!reduced && <>
          <div className="ember-loader__tunnel" ref={tunnel}>
            <LightTunnel {...loaderConfig.tunnel} dpr={loaderConfig.rendering.dpr} />
          </div>
          <div className="ember-loader__star">
            <div className="ember-loader__glow" ref={glow} />
            <div className="ember-loader__core" ref={core} />
            <div className="ember-loader__rim"><Orb colors={[...loaderConfig.orb.colors]}
              hoverIntensity={loaderConfig.orb.hoverIntensity} trail={loaderConfig.orb.trail}
              rotateOnHover={loaderConfig.orb.rotateOnHover} followCursor={loaderConfig.orb.followCursor}
              bleed={loaderConfig.orb.bleed} speed={loaderConfig.orb.speed} forceHoverState
              intro={loaderConfig.orb.intro} dpr={loaderConfig.rendering.dpr} /></div>
            <div className="ember-loader__glitter" ref={glitter}>
              {particles.map((particle, i) => <i key={i} style={{
                left: `${particle.x}%`, top: `${particle.y}%`,
                width: particle.size, height: particle.size,
              }} />)}
            </div>
          </div>
          {stormActive && <div className="ember-loader__lightning">
            {[-1.5, 0, 1.5].map(xOffset => (
              <div className="ember-loader__lightning-layer" key={xOffset}>
                <Lightning {...loaderConfig.lightning} xOffset={xOffset} />
              </div>
            ))}
          </div>}
         </>}
      </div>
      {!reduced && <div className="ember-loader__burst" ref={burst}>
        <LineSpiral {...loaderConfig.spiral} colors={[...loaderConfig.spiral.colors]} dpr={loaderConfig.rendering.dpr} />
      </div>}
    </div>, document.body
  );
}
