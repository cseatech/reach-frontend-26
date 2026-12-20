import { useEffect, useRef, type ReactNode } from 'react';

export interface ZoomScene {
  id: string;
  content: ReactNode;
}

interface ZoomStageProps {
  scenes: ZoomScene[];
  scrollPerSceneVh?: number;
  activeHash?: string;
}

export function ZoomStage({ scenes, scrollPerSceneVh = 125, activeHash }: ZoomStageProps) {
  const runwayRef = useRef<HTMLDivElement>(null);
  const layerRefs = useRef<(HTMLDivElement | null)[]>([]);

  const scrollToSceneIndex = (targetIndex: number, smooth = false) => {
    const runway = runwayRef.current;
    if (!runway || targetIndex < 0 || targetIndex >= scenes.length) return false;

    const maxIndex = Math.max(1, scenes.length - 1);
    const totalScrollable = Math.max(1, runway.offsetHeight - window.innerHeight);
    const runwayTop = runway.getBoundingClientRect().top + window.scrollY;
    const targetY = runwayTop + (targetIndex / maxIndex) * totalScrollable;

    window.scrollTo({
      top: targetY,
      behavior: smooth ? 'smooth' : 'auto',
    });
    return true;
  };

  const scrollToTarget = (rawKey: string, smooth = true) => {
    const key = rawKey.replace(/^#/, '').trim().toLowerCase();
    if (!key) return false;

    if (key === 'home' || key === 'hero' || key === 'top') {
      return scrollToSceneIndex(0, smooth);
    }

    const directIndex = scenes.findIndex((scene, idx) => {
      if (scene.id.toLowerCase() === key) return true;
      const layerEl = layerRefs.current[idx];
      return Boolean(layerEl?.querySelector(`[id="${key}" i]`));
    });
    if (directIndex !== -1) {
      return scrollToSceneIndex(directIndex, smooth);
    }

    const fuzzyIndex = scenes.findIndex((scene) => {
      const id = scene.id.toLowerCase();
      return key.includes(id) || id.includes(key);
    });
    if (fuzzyIndex !== -1) {
      return scrollToSceneIndex(fuzzyIndex, smooth);
    }

    if (key.includes('contact')) {
      const contactEl =
        document.getElementById('contact') || document.querySelector<HTMLElement>('footer.footer');
      if (contactEl && !runwayRef.current?.contains(contactEl)) {
        const y = contactEl.getBoundingClientRect().top + window.scrollY;
        window.scrollTo({ top: y, behavior: smooth ? 'smooth' : 'auto' });
        return true;
      }
      return scrollToSceneIndex(scenes.length - 1, smooth);
    }

    return false;
  };

  useEffect(() => {
    if (activeHash) {
      scrollToTarget(activeHash, true);
    }
  }, [activeHash, scenes.length]);

  useEffect(() => {
    const runway = runwayRef.current;
    if (!runway) return;

    const origScrollIntoView = Element.prototype.scrollIntoView;

    Element.prototype.scrollIntoView = function (arg?: boolean | ScrollIntoViewOptions) {
      if (runway.contains(this)) {
        const idx = layerRefs.current.findIndex(
          (layer) => layer && (layer === this || layer.contains(this))
        );
        if (idx !== -1) {
          const smooth = typeof arg === 'object' ? arg?.behavior !== 'instant' : true;
          scrollToSceneIndex(idx, smooth);
          return;
        }
      }
      origScrollIntoView.call(this, arg);
    };

    return () => {
      Element.prototype.scrollIntoView = origScrollIntoView;
    };
  }, [scenes.length]);

  useEffect(() => {
    const IN_PAGE_SECTIONS = ['home', 'about', 'sponsors', 'developers', 'contact'];

    const onClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      const clickable = target?.closest<HTMLElement>('a, button');
      if (!clickable) return;

      if (clickable.tagName === 'A') {
        const href = clickable.getAttribute('href') || '';
        const hashIndex = href.indexOf('#');
        if (hashIndex !== -1) {
          const pathPart = href.slice(0, hashIndex);
          const hashPart = href.slice(hashIndex + 1);
          if (hashPart && (!pathPart || pathPart === '/' || pathPart === window.location.pathname)) {
            if (scrollToTarget(hashPart, true)) {
              e.preventDefault();
              e.stopPropagation();
              window.history.replaceState(null, '', `#${hashPart}`);
              return;
            }
          }
        }
      }

      const inNav = Boolean(clickable.closest('nav, header, .navbar'));
      if (!inNav) return;

      if (clickable.tagName === 'A') {
        const href = clickable.getAttribute('href') || '';
        if (href && href !== '/' && !href.startsWith('#') && !href.startsWith('/#')) return;
      }

      const label = (clickable.textContent || '').trim().toLowerCase();
      const matched = IN_PAGE_SECTIONS.find((sec) => label === sec || label.includes(sec));
      if (matched && scrollToTarget(matched, true)) {
        e.preventDefault();
        e.stopPropagation();
      }
    };

    const onHashChange = () => {
      if (window.location.hash) {
        scrollToTarget(window.location.hash, true);
      }
    };

    document.addEventListener('click', onClick, true);
    window.addEventListener('hashchange', onHashChange);
    return () => {
      document.removeEventListener('click', onClick, true);
      window.removeEventListener('hashchange', onHashChange);
    };
  }, [scenes.length]);

  // Sequential Fade-Out -> Fade-In Zoom Engine (no overlap)
  useEffect(() => {
    const runway = runwayRef.current;
    if (!runway) return;

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const maxIndex = Math.max(1, scenes.length - 1);

    let targetProgress = 0;
    let currentProgress = 0;
    let raf = 0;

    const readTarget = () => {
      const rect = runway.getBoundingClientRect();
      const totalScrollable = Math.max(1, runway.offsetHeight - window.innerHeight);
      const scrolled = Math.min(totalScrollable, Math.max(0, -rect.top));
      return (scrolled / totalScrollable) * maxIndex;
    };

    const applyTransforms = (progress: number) => {
      // Dwell zone: 0..0.10 | Fade out finishes at 0.48 | Next section starts fading in at 0.52 (absDelta = 0.48)
      const dwell = 0.1;
      const cutoff = 0.48;

      for (let i = 0; i < scenes.length; i++) {
        const el = layerRefs.current[i];
        if (!el) continue;

        const delta = progress - i;
        const absDelta = Math.abs(delta);

        // Completely hidden once past the midpoint so two sections never overlap
        if (absDelta >= cutoff) {
          if (el.style.visibility !== 'hidden') {
            el.style.opacity = '0';
            el.style.visibility = 'hidden';
            el.style.pointerEvents = 'none';
          }
          continue;
        }

        if (el.style.visibility !== 'visible') {
          el.style.visibility = 'visible';
        }

        const t = absDelta <= dwell ? 0 : Math.min(1, (absDelta - dwell) / (cutoff - dwell));
        const eased = t * t * (3 - 2 * t);

        let scale = 1;
        const opacity = Math.max(0, 1 - eased);

        if (!reduce) {
          if (delta < 0) {
            // Incoming scene: emerges from depth (0.68 -> 1)
            scale = 1 - eased * 0.32;
          } else if (delta > 0) {
            // Leaving scene: zooms past camera (1 -> 1.45)
            scale = 1 + eased * 0.45;
          }
        }

        el.style.transform = `translate3d(0, 0, 0) scale(${scale.toFixed(4)})`;
        el.style.opacity = opacity.toFixed(3);
        el.style.zIndex = '10';
        el.style.pointerEvents = absDelta < 0.25 ? 'auto' : 'none';
      }
    };

    const tick = () => {
      raf = 0;
      const diff = targetProgress - currentProgress;

      if (reduce || Math.abs(diff) < 0.0005) {
        currentProgress = targetProgress;
        applyTransforms(currentProgress);
        return;
      }

      currentProgress += diff * 0.14;
      applyTransforms(currentProgress);
      raf = requestAnimationFrame(tick);
    };

    const onScroll = () => {
      targetProgress = readTarget();
      if (!raf) raf = requestAnimationFrame(tick);
    };

    targetProgress = readTarget();
    currentProgress = targetProgress;
    applyTransforms(currentProgress);

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [scenes.length]);

  return (
    <div
      ref={runwayRef}
      className="zoom-stage-runway"
      style={{
        position: 'relative',
        height: `${scenes.length * scrollPerSceneVh}vh`,
      }}
    >
      <div
        className="zoom-stage-viewport"
        style={{
          position: 'sticky',
          top: 0,
          height: '100vh',
          width: '100%',
          overflow: 'hidden',
        }}
      >
        {scenes.map((scene, i) => (
          <div
            key={scene.id}
            ref={(el) => {
              layerRefs.current[i] = el;
            }}
            data-scene-id={scene.id}
            className="zoom-stage-layer"
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              willChange: 'transform, opacity',
              transformOrigin: 'center center',
              backfaceVisibility: 'hidden',
            }}
          >
            <div className="zoom-stage-inner">{scene.content}</div>
          </div>
        ))}
      </div>
    </div>
  );
}