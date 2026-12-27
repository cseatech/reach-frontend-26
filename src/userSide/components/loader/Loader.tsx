import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { CSSProperties } from 'react';
import LightTunnel from './LightTunnel';
import Galaxy from './Galaxy';
import sunVideo from './sun-intro.mp4';
import sunVideoMobile from './sun-intro-mobile.mp4';
import reachMagma from './reach-magma.png';
import './Loader.css';

export const loaderConfig = {
  duration: 6000,
  timing: {
    tunnelMs: 1500,
    afterGalaxyMs: 2000,
    fadeMs: 100,
    blastMs: 2000,
  },
  phases: { absorb: 1500, ignite: 1500, burst: 1000, reduced: 250 },
  colors: {
    primary: '#FF4500', secondary: '#FF4500', depth: '#4A1206',
    background: '#000000', highlight: '#fff1c2', orange: '#ff7800',
    rimYellow: '#ffc35c', sun: '#d73d0c',
    solarYellow: '#ffc400', solarEdge: '#fff18a', solarGlow: '#ff8500',
  },
  tunnel: {
    cableColor: '#d43515ff', pulseColor: '#ea750eff', cableCount: 10000, speed: 0.35,
    centerX: 0, centerY: 0,
    pulseDensity: 4, flowDirection: 'inward', mouseInteraction: true, clickSurge: true, intro: false,
  },
  growth: { radiusStep: 2.5 },
  rendering: { dpr: 1 },
} as const;

const clamp = (n: number) => Math.max(0, Math.min(1, n));

type LoaderProps = { onComplete: () => void };

export function Loader({ onComplete }: LoaderProps) {
  const [reduced, setReduced] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
  const [tunnelActive, setTunnelActive] = useState(false);
  const [afterGalaxy, setAfterGalaxy] = useState(false);
  const [showWordmark, setShowWordmark] = useState(false);
  const wordmarkShown = useRef(false);
  const videoEnded = useRef(false);
  const tunnelStart = useRef<number | null>(null);
  const tunnelDuration = useRef(2000);
  const tunnelFinished = useRef(false);
  const scene = useRef<HTMLDivElement>(null);
  const tunnel = useRef<HTMLDivElement>(null);
  const sun = useRef<HTMLVideoElement>(null);
  const callback = useRef(onComplete);
  const completed = useRef(false);
  callback.current = onComplete;

  useEffect(() => {
    const video = sun.current;
    if (!video) return;
    let active = true;
    const enableSound = () => {
      video.muted = false;
      void video.play().catch(() => {});
    };
    video.muted = false;
    void video.play().catch((error: DOMException) => {
      if (!active || error.name === 'AbortError') return;
      document.addEventListener('click', enableSound, { once: true });
      document.addEventListener('touchend', enableSound, { once: true });
      document.addEventListener('keydown', enableSound, { once: true });
    });
    return () => {
      active = false;
      document.removeEventListener('click', enableSound);
      document.removeEventListener('touchend', enableSound);
      document.removeEventListener('keydown', enableSound);
      video.pause();
      video.currentTime = 0;
    };
  }, [reduced]);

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
    const tick = () => {
      if (completed.current) return;
      const video = sun.current;
      if (!reduced && !wordmarkShown.current && tunnelFinished.current && video &&
          Number.isFinite(video.duration) && video.duration - video.currentTime <= 0.85) {
        wordmarkShown.current = true;
        setShowWordmark(true);
      }
      if (!reduced && tunnelStart.current !== null && !tunnelFinished.current) {
        const elapsed = performance.now() - tunnelStart.current;
        const duration = tunnelDuration.current;
        const fade = Math.min(loaderConfig.timing.fadeMs, duration / 2);
        if (elapsed >= duration) {
          tunnelFinished.current = true;
          setTunnelActive(false);
          {
            setAfterGalaxy(true);
          }
        } else if (tunnel.current) {
          tunnel.current.style.opacity = String(Math.min(clamp(elapsed / fade), clamp((duration - elapsed) / fade)));
        }
      }
      if (videoEnded.current && tunnelStart.current !== null &&
          performance.now() >= tunnelStart.current + loaderConfig.timing.tunnelMs +
            loaderConfig.timing.afterGalaxyMs + loaderConfig.timing.blastMs) {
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
    '--loader-solar-yellow': loaderConfig.colors.solarYellow,
    '--loader-solar-edge': loaderConfig.colors.solarEdge,
    '--loader-solar-glow': loaderConfig.colors.solarGlow,
  } as CSSProperties;

  if (typeof document === 'undefined') return null;
  return createPortal(
    <div className="ember-loader" style={style} onPointerDown={() => {
      const video = sun.current;
      if (video && video.paused) {
        video.muted = false;
        void video.play().catch(() => {});
      }
      if (tunnelStart.current === null) {
        tunnelStart.current = performance.now();
        tunnelDuration.current = loaderConfig.timing.tunnelMs;
        setTunnelActive(true);
      }
    }}>
      <div className="ember-loader__scene" ref={scene}>
        {!reduced && tunnelActive && <>
          <div className="ember-loader__tunnel" ref={tunnel}>
            <LightTunnel {...loaderConfig.tunnel} dpr={loaderConfig.rendering.dpr} />
          </div>
        </>}
        <div className="ember-loader__star">
            <video
              ref={sun}
              className="ember-loader__sun-video"
              autoPlay
              playsInline
              preload="auto"
              aria-hidden="true"
              src={typeof window !== 'undefined' && window.matchMedia('(max-width: 767px)').matches ? sunVideoMobile : sunVideo}
              onCanPlay={(event) => {
                void event.currentTarget.play().catch(() => {});
              }}
              onEnded={() => {
                videoEnded.current = true;
                if (tunnelStart.current !== null && !reduced) return;
                if (!completed.current) {
                  completed.current = true;
                  callback.current();
                }
              }}
              onError={() => {
                if (!completed.current) {
                  completed.current = true;
                  callback.current();
                }
              }}
            />
          </div>
        {!reduced && tunnelStart.current === null && <div className="ember-loader__galaxy">
          <Galaxy density={1.4} glowIntensity={0.3} flareIntensity={0} starSpeed={0.5} mouseRepulsion clickWarp starColors={['#ff9200', '#ffab00', '#ffab00']} starSize={1} twinkleIntensity={0}/>
        </div>}
        {!reduced && afterGalaxy && <div className="ember-loader__galaxy ember-loader__galaxy--full">
          <Galaxy density={1.4} glowIntensity={0.3} flareIntensity={0} starSpeed={0.8}
            mouseRepulsion={false} clickWarp starColors={['#840101', '#ff5c00', '#ff7700']}
            starSize={1} twinkleIntensity={0} speed={0.7} rotationSpeed={0.1} layers={8} />
        </div>}
        {!reduced && afterGalaxy && showWordmark &&
          <div className="ember-loader__wordmark">
            <img src={reachMagma} alt="Reach" />
          </div>}
      </div>
    </div>, document.body
  );
}
