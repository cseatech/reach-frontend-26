import React, { useEffect, useRef } from 'react';
import { FireCollisionEngine, type FireQuality } from './engine';
import './FireCollisionEffect.css';

export interface FireCollisionEffectProps {
  /** Collision & turbulence energy intensity (default: 1.0) */
  intensity?: number;
  /** Overall flame & ember brightness multiplier (default: 1.0) */
  brightness?: number;
  /** Particle density multiplier relative to the active quality tier (default: 1.0) */
  particleDensity?: number;
  /** Animation playback speed multiplier (default: 1.0) */
  speed?: number;
  /** Emissive halo / bloom glow intensity (default: 1.0) */
  glowIntensity?: number;
  /** Rendering quality tier ('auto' adapts to device & frame time) */
  quality?: FireQuality;
  /** Enable and mount the WebGL effect (default: true; false unmounts and frees GPU memory) */
  enabled?: boolean;
  /** Keep canvas background transparent so parent background shows through (default: true) */
  transparent?: boolean;
  /** Additional CSS class name */
  className?: string;
  /** Additional inline styles */
  style?: React.CSSProperties;
}

/**
 * High-performance real-time colliding fire streams effect rendered on the GPU
 * via WebGL + GLSL shaders. Zero per-frame React re-renders and zero external dependencies.
 */
export const FireCollisionEffect: React.FC<FireCollisionEffectProps> = ({
  intensity = 1.0,
  brightness = 1.0,
  particleDensity = 1.0,
  speed = 1.0,
  glowIntensity = 1.0,
  quality = 'auto',
  enabled = true,
  transparent = true,
  className = '',
  style,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<FireCollisionEngine | null>(null);

  // Initialize WebGL engine only while enabled (safe under React Strict Mode)
  useEffect(() => {
    if (!enabled) return;
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const motionQuery =
      typeof window !== 'undefined' && typeof window.matchMedia === 'function'
        ? window.matchMedia('(prefers-reduced-motion: reduce)')
        : null;

    const engine = new FireCollisionEngine(canvas, {
      intensity,
      brightness,
      particleDensity,
      speed,
      glowIntensity,
      quality,
      enabled,
      transparent,
      reducedMotion: motionQuery ? motionQuery.matches : false,
    });
    engineRef.current = engine;

    // ResizeObserver for responsive container sizing
    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => {
            engine.resize();
            engine.renderSingleFrame();
          })
        : null;
    resizeObserver?.observe(container);

    const handleWindowResize = () => {
      engine.resize();
      engine.renderSingleFrame();
    };
    window.addEventListener('resize', handleWindowResize, { passive: true });

    // IntersectionObserver pauses rendering when scrolled offscreen
    const intersectionObserver =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              const entry = entries[0];
              if (entry) {
                engine.setVisible(entry.isIntersecting);
              }
            },
            { threshold: 0.01 }
          )
        : null;
    intersectionObserver?.observe(container);

    // Pause when browser tab is hidden to save GPU/battery
    const handleVisibilityChange = () => {
      engine.setVisible(!document.hidden);
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    // Listen for prefers-reduced-motion changes
    const handleMotionChange = (e: MediaQueryListEvent) => {
      engine.updateOptions({ reducedMotion: e.matches });
    };
    motionQuery?.addEventListener('change', handleMotionChange);

    return () => {
      resizeObserver?.disconnect();
      intersectionObserver?.disconnect();
      window.removeEventListener('resize', handleWindowResize);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      motionQuery?.removeEventListener('change', handleMotionChange);
      engine.dispose();
      engineRef.current = null;
    };
    // Intentionally mount/unmount when enabled toggles; other live prop changes flow below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled]);

  // Push prop updates directly into the engine without remounting WebGL
  useEffect(() => {
    if (!enabled) return;
    engineRef.current?.updateOptions({
      intensity,
      brightness,
      particleDensity,
      speed,
      glowIntensity,
      quality,
      enabled,
      transparent,
    });
  }, [intensity, brightness, particleDensity, speed, glowIntensity, quality, enabled, transparent]);

  if (!enabled) return null;

  return (
    <div
      ref={containerRef}
      className={`fire-collision-root ${transparent ? '' : 'fire-collision-opaque'} ${className}`.trim()}
      style={style}
      aria-hidden="true"
    >
      <canvas ref={canvasRef} className="fire-collision-canvas" />
    </div>
  );
};

export default FireCollisionEffect;