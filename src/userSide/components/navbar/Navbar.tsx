import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { useLocation, useNavigate } from 'react-router-dom';
import { BrandBurnMorph } from './BrandBurnMorph';
import ScrollFloat from './ScrollFloat';
import './Navbar.css';
import { IgnisLoginButton, IgnisRegisterButton } from '../general/Buttons';

export type AppView = 'home' | 'about' | 'events' | 'workshops';

interface NavbarProps {
  onOpenRegister?: () => void;
  onOpenLogin?: () => void;
  currentUser?: { name: string; email: string; passId?: string } | null;
  onLogout?: () => void;
  currentView: AppView;
  onNavigate: (view: AppView, sectionId?: string) => void;
}

interface NavItem {
  label: string;
  view: AppView;
  id: string;
}

interface SlotLinkProps {
  label: string;
  isActive: boolean;
  ariaCurrent?: 'page' | 'location';
  labelRef?: React.Ref<HTMLSpanElement>;
  onClick: () => void;
}

interface IndicatorRect {
  left: number;
  top: number;
  width: number;
}

const INDICATOR_BASELINE_GAP_PX = 5;

function findFirstNonEmptyTextNode(
  root: HTMLElement,
): { node: Text; start: number; end: number } | null {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let current = walker.nextNode();
  while (current) {
    if (current.nodeType === Node.TEXT_NODE) {
      const textNode = current as Text;
      const raw = textNode.nodeValue ?? '';
      const start = raw.search(/\S/);
      if (start !== -1) {
        const end = raw.trimEnd().length;
        if (end > start) {
          return { node: textNode, start, end };
        }
      }
    }
    current = walker.nextNode();
  }
  return null;
}

function measureActiveText(
  labelEl: HTMLElement,
  indicatorEl: HTMLElement,
): IndicatorRect | null {
  const match = findFirstNonEmptyTextNode(labelEl);
  if (!match) return null;

  const parentEl =
    (indicatorEl.offsetParent as HTMLElement | null) || indicatorEl.parentElement;
  if (!parentEl) return null;

  const range = document.createRange();
  range.setStart(match.node, match.start);
  range.setEnd(match.node, match.end);

  const textRect = range.getBoundingClientRect();
  const parentRect = parentEl.getBoundingClientRect();
  if (parentRect.width === 0 || textRect.width === 0) return null;

  const ls = Number.parseFloat(getComputedStyle(labelEl).letterSpacing);
  const letterSpacing = Number.isFinite(ls) && ls > 0 ? ls : 0;

  return {
    left: textRect.left - parentRect.left - parentEl.clientLeft,
    top: textRect.bottom - parentRect.top - parentEl.clientTop + INDICATOR_BASELINE_GAP_PX,
    width: Math.max(0, textRect.width - letterSpacing),
  };
}

function getIndicatorBaseWidth(indicatorEl: HTMLElement): number {
  return indicatorEl.offsetWidth || 100;
}

function toIndicatorTransform(
  left: number,
  top: number,
  width: number,
  baseWidth: number,
): string {
  return `translate3d(${left.toFixed(2)}px, ${top.toFixed(2)}px, 0) scaleX(${(width / baseWidth).toFixed(5)})`;
}

/** Style 3: Forged Slot-Roll mechanical dual-text nav link with active float & sparks. */
export const ForgedSlotNavLink: React.FC<SlotLinkProps> = ({
  label,
  isActive,
  ariaCurrent,
  labelRef,
  onClick,
}) => (
  <button
    type="button"
    onClick={onClick}
    aria-current={ariaCurrent}
    className={`reach-nav__link reach-nav-link ${isActive ? 'reach-nav__link--active is-active' : ''}`}
  >
    <span className="reach-nav-label">
      <span className="slot-glow" aria-hidden="true" />
      <span ref={labelRef} className="reach-nav__label" aria-hidden="true">
        {label}
      </span>
      <span className="slot-window">
        <span className="slot-text slot-text--idle">{label}</span>
        <span className="slot-text slot-text--active" aria-hidden="true">
          <ScrollFloat
            tag="span"
            trigger="active"
            active={isActive}
            effect="float"
            splitBy="chars"
            direction="up"
            order="start"
            fromColor="var(--color-primary)"
            animationDuration={0.48}
            ease="back.out(1.35)"
            stagger={0.025}
            distance={110}
            stretch={1.95}
            containerClassName="reach-nav-scroll"
            textClassName="reach-nav-scroll-text"
          >
            {label}
          </ScrollFloat>
        </span>
      </span>
      <span className="slot-sparks" aria-hidden="true">
        <span className="slot-spark slot-spark--1" />
        <span className="slot-spark slot-spark--2" />
        <span className="slot-spark slot-spark--3" />
        <span className="slot-spark slot-spark--4" />
        <span className="slot-spark slot-spark--5" />
        <span className="slot-spark slot-spark--6" />
        <span className="slot-spark slot-spark--7" />
      </span>
    </span>
  </button>
);

const NAV_LINKS: NavItem[] = [
  { label: 'Home', view: 'home', id: 'hero' },
  { label: 'About', view: 'about', id: 'about' },
  { label: 'Events', view: 'events', id: 'events' },
  { label: 'Workshops', view: 'workshops', id: 'workshops' },
  { label: 'Sponsors', view: 'home', id: 'sponsors' },
  { label: 'Contact', view: 'home', id: 'contact' },
];

interface SparkParticle {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  ttl: number;
  width: number;
  streakLen: number;
  forkAt: number;
  forkAngle: number;
  seed: number;
}

interface SparklingTipCanvasProps {
  reduceMotion: boolean;
  scrollSettledRef: React.RefObject<boolean>;
  wakeTipRef: React.RefObject<(() => void) | null>;
}

function SparklingTipCanvas({
  reduceMotion,
  scrollSettledRef,
  wakeTipRef,
}: SparklingTipCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const styles = getComputedStyle(document.documentElement);
    const emberRed = styles.getPropertyValue('--color-primary').trim() || '#D8402C';
    const marigold = styles.getPropertyValue('--color-secondary').trim() || '#F2A93C';
    const turmeric = styles.getPropertyValue('--color-accent').trim() || '#F5C84C';
    const warmBone = styles.getPropertyValue('--color-light').trim() || '#F7EFE6';

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const width = 160;
    const height = 64;
    const originX = 132;
    const originY = 12;

    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const spawnSpark = (initialAge = 0, active = true): SparkParticle => {
      const forward = Math.random() < 0.2;
      const angle = forward
        ? (Math.random() - 0.35) * 0.9
        : Math.PI + (Math.random() - 0.25) * 1.45;
      const speed = forward ? 38 + Math.random() * 75 : 58 + Math.random() * 175;
      return {
        active,
        x: originX + (Math.random() - 0.5) * 2,
        y: originY + (Math.random() - 0.5) * 1.5,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - Math.random() * 24,
        age: initialAge,
        ttl: 0.24 + Math.random() * 0.44,
        width: 1.0 + Math.random() * 1.35,
        streakLen: 0.04 + Math.random() * 0.055,
        forkAt: Math.random() < 0.45 ? 0.28 + Math.random() * 0.28 : 2,
        forkAngle: (Math.random() < 0.5 ? -1 : 1) * (0.38 + Math.random() * 0.45),
        seed: Math.random() * Math.PI * 2,
      };
    };

    const sparks: SparkParticle[] = Array.from({ length: 48 }, () => spawnSpark(0, false));

    let raf = 0;
    let alive = true;
    let last = performance.now();

    const drawTipWedge = () => {
      const tipWedge = ctx.createLinearGradient(originX - 14, originY, originX + 7, originY);
      tipWedge.addColorStop(0, emberRed);
      tipWedge.addColorStop(0.55, turmeric);
      tipWedge.addColorStop(0.88, warmBone);
      tipWedge.addColorStop(1, 'transparent');
      ctx.fillStyle = tipWedge;
      ctx.beginPath();
      ctx.moveTo(originX - 14, originY - 1.5);
      ctx.lineTo(originX + 7, originY);
      ctx.lineTo(originX - 14, originY + 1.5);
      ctx.closePath();
      ctx.fill();
    };

    const drawFrame = (now: number) => {
      raf = 0;
      if (!alive) return;
      const dt = Math.min(0.033, Math.max(0.004, (now - last) / 1000));
      last = now;
      const t = now / 1000;
      const emitting = !scrollSettledRef.current && !reduceMotion;
      let hasAliveSpark = false;

      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < sparks.length; i += 1) {
        const sp = sparks[i];
        if (!sp.active) {
          if (emitting) {
            sparks[i] = spawnSpark(Math.random() * 0.08, true);
            hasAliveSpark = true;
          }
          continue;
        }
        if (!reduceMotion) {
          sp.age += dt;
          if (sp.age >= sp.ttl || sp.x < -8 || sp.x > width + 8 || sp.y > height + 8) {
            if (emitting) {
              sparks[i] = spawnSpark(0, true);
              hasAliveSpark = true;
            } else {
              sp.active = false;
            }
            continue;
          }
          hasAliveSpark = true;
          sp.vx *= Math.pow(0.24, dt);
          sp.vy = sp.vy * Math.pow(0.38, dt) + 160 * dt;
          sp.x += sp.vx * dt;
          sp.y += sp.vy * dt;
        } else {
          hasAliveSpark = false;
        }
      }

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.lineCap = 'butt';

      // Sharp molten tip wedge extending cleanly along the 3px lava line (no circular blob)
      drawTipWedge();

      // High-intensity crisp ballistic spark streaks & Y-fork branches
      for (const sp of sparks) {
        if (!sp.active) continue;
        const life = sp.age / sp.ttl;
        const crackle = reduceMotion ? 1 : 0.72 + 0.28 * Math.sin(t * 64 + sp.seed);
        const alpha = Math.max(0.25, (1 - Math.pow(life, 1.5)) * crackle);

        const bodyColor =
          life < 0.35 ? warmBone : life < 0.68 ? turmeric : life < 0.88 ? marigold : emberRed;
        const tailColor = life < 0.45 ? turmeric : emberRed;

        const tailX = sp.x - sp.vx * sp.streakLen;
        const tailY = sp.y - sp.vy * sp.streakLen;

        const streakGrad = ctx.createLinearGradient(tailX, tailY, sp.x, sp.y);
        streakGrad.addColorStop(0, tailColor);
        streakGrad.addColorStop(0.3, bodyColor);
        streakGrad.addColorStop(1, warmBone);

        ctx.globalAlpha = alpha;
        ctx.strokeStyle = streakGrad;
        ctx.lineWidth = Math.max(0.75, sp.width * (1 - life * 0.35));
        ctx.beginPath();
        ctx.moveTo(tailX, tailY);
        ctx.lineTo(sp.x, sp.y);
        ctx.stroke();

        // Mid-flight forked spark split
        if (life >= sp.forkAt) {
          const branchLen = Math.hypot(sp.vx, sp.vy) * 0.032;
          const baseAngle = Math.atan2(sp.vy, sp.vx);
          const bx = sp.x + Math.cos(baseAngle + sp.forkAngle) * branchLen;
          const by = sp.y + Math.sin(baseAngle + sp.forkAngle) * branchLen;
          ctx.globalAlpha = alpha * 0.88;
          ctx.strokeStyle = life < 0.65 ? turmeric : marigold;
          ctx.lineWidth = Math.max(0.6, sp.width * 0.72);
          ctx.beginPath();
          ctx.moveTo(sp.x, sp.y);
          ctx.lineTo(bx, by);
          ctx.stroke();
        }
      }

      ctx.restore();

      // Sleep automatically once scroll settles and all particles extinguish
      if (!reduceMotion && alive && (!scrollSettledRef.current || hasAliveSpark)) {
        raf = requestAnimationFrame(drawFrame);
      }
    };

    const wakeTip = () => {
      if (!alive || reduceMotion) return;
      let anyActive = false;
      for (let i = 0; i < sparks.length; i += 1) {
        if (sparks[i].active) {
          anyActive = true;
          break;
        }
      }
      if (!anyActive && !scrollSettledRef.current) {
        for (let i = 0; i < sparks.length; i += 1) {
          sparks[i] = spawnSpark((i / sparks.length) * 0.16, true);
        }
      }
      if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(drawFrame);
      }
    };

    wakeTipRef.current = wakeTip;
    drawFrame(last);

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      wakeTipRef.current = null;
    };
  }, [reduceMotion, scrollSettledRef, wakeTipRef]);

  return <canvas ref={canvasRef} className="reach-flame-canvas" aria-hidden="true" />;
}

export const Navbar: React.FC<NavbarProps> = ({
  onOpenRegister,
  onOpenLogin,
  currentUser,
  onLogout,
  currentView,
  onNavigate,
}) => {
  const navigate = useNavigate();
  const location = useLocation();
  const shouldReduceMotion = useReducedMotion();

  const [scrolled, setScrolled] = useState(false);
  const [scrollToggle, setScrollToggle] = useState<'none' | 'enter' | 'exit'>('none');
  const [heroTitleVisible, setHeroTitleVisible] = useState(() => location.pathname === '/');
  const [activeSection, setActiveSection] = useState('home');
  const [drawerState, setDrawerState] = useState<{ path: string | null; seqId: number }>({
    path: null,
    seqId: 0,
  });
  const [wordmarkBounds, setWordmarkBounds] = useState<{
    left: number;
    width: number;
    right: number;
  } | null>(null);

  const handleBoundsChange = useCallback(
    (next: { left: number; width: number; right: number }) => {
      setWordmarkBounds((prev) => {
        if (
          prev &&
          Math.abs(prev.left - next.left) < 0.5 &&
          Math.abs(prev.width - next.width) < 0.5 &&
          Math.abs(prev.right - next.right) < 0.5
        ) {
          return prev;
        }
        return next;
      });
    },
    [],
  );

  const headerRef = useRef<HTMLElement>(null);
  const hamburgerRef = useRef<HTMLButtonElement>(null);
  const toggleTextInnerRef = useRef<HTMLSpanElement>(null);
  const toggleTextAnimRef = useRef<Animation | null>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const pointerRef = useRef<HTMLDivElement>(null);
  const scrollSettledRef = useRef(true);
  const wakeTipRef = useRef<(() => void) | null>(null);

  const mobileMenuOpen = drawerState.path === location.pathname;
  const isHomeRoute = location.pathname === '/' && currentView === 'home';
  const isAuthPage =
    location.pathname === '/login' ||
    location.pathname === '/register' ||
    location.pathname === '/forgot-password';
  const reduceMotion = Boolean(shouldReduceMotion) || isAuthPage;
  const brandMode: 'csea' | 'reach' =
    isHomeRoute && heroTitleVisible ? 'csea' : 'reach';

  const toggleLines =
    drawerState.seqId === 0 || reduceMotion
      ? [mobileMenuOpen ? 'Close' : 'Menu']
      : mobileMenuOpen
        ? ['Menu', 'Close', 'Menu', 'Close', 'Close']
        : ['Close', 'Menu', 'Close', 'Menu', 'Menu'];

  // Track Home Hero visibility via compositor IntersectionObserver & zero-reflow scroll-spy
  useEffect(() => {
    let scrollRaf = 0;
    let heroObserver: IntersectionObserver | null = null;
    let mountObserver: MutationObserver | null = null;
    let observedEl: Element | null = null;
    let docHeight = document.documentElement.scrollHeight;
    let sectionTops: Array<{ name: string; top: number }> = [];

    const measureLayout = () => {
      docHeight = document.documentElement.scrollHeight;
      if (location.pathname !== '/') {
        sectionTops = [];
        return;
      }
      const ids = ['hero', 'sponsors', 'contact'];
      const next: Array<{ name: string; top: number }> = [];
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el) {
          next.push({
            name: id === 'hero' ? 'home' : id,
            top: el.getBoundingClientRect().top + window.scrollY,
          });
        }
      }
      sectionTops = next;
    };

    const evaluateScroll = () => {
      scrollRaf = 0;
      const y = window.scrollY;
      setScrolled((prev) => {
        const next = y > 36;
        if (prev === next) return prev;
        setScrollToggle(next ? 'enter' : 'exit');
        return next;
      });

      if (location.pathname !== '/') return;

      if (window.innerHeight + y >= docHeight - 40) {
        setActiveSection((prev) => (prev === 'contact' ? prev : 'contact'));
        return;
      }

      const runway = document.querySelector<HTMLElement>('.zoom-stage-runway');
      if (runway) {
        const layers = runway.querySelectorAll<HTMLElement>('[data-scene-id]');
        if (layers.length > 0) {
          const rect = runway.getBoundingClientRect();
          const totalScrollable = Math.max(1, runway.offsetHeight - window.innerHeight);
          const scrolled = Math.min(totalScrollable, Math.max(0, -rect.top));
          const maxIndex = Math.max(1, layers.length - 1);
          const activeIndex = Math.round((scrolled / totalScrollable) * maxIndex);
          const sceneId = layers[activeIndex]?.dataset.sceneId ?? 'hero';
          const mapped =
            sceneId === 'sponsors'
              ? 'sponsors'
              : sceneId === 'contact'
                ? 'contact'
                : 'home';
          setActiveSection((prev) => (prev === mapped ? prev : mapped));
          return;
        }
      }

      const navThreshold = y + 180;
      let current = 'home';
      for (let i = 0; i < sectionTops.length; i += 1) {
        if (sectionTops[i].top <= navThreshold) {
          current = sectionTops[i].name;
        }
      }
      setActiveSection((prev) => (prev === current ? prev : current));
    };

    const onScroll = () => {
      if (!scrollRaf) {
        scrollRaf = requestAnimationFrame(evaluateScroll);
      }
    };

    const connectHeroObserver = () => {
      if (location.pathname !== '/') {
        setHeroTitleVisible(false);
        return true;
      }
      const target =
        document.querySelector('#hero h1') ?? document.getElementById('hero');
      if (!target) {
        setHeroTitleVisible(window.scrollY < 180);
        return false;
      }
      if (target === observedEl && heroObserver) return true;

      heroObserver?.disconnect();
      observedEl = target;
      const headerHeight = headerRef.current?.offsetHeight ?? 68;
      heroObserver = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (entry) {
            setHeroTitleVisible(entry.isIntersecting);
          }
        },
        {
          threshold: 0,
          rootMargin: `-${headerHeight + 4}px 0px 0px 0px`,
        },
      );
      heroObserver.observe(target);
      measureLayout();
      evaluateScroll();
      return true;
    };

    measureLayout();
    evaluateScroll();

    if (!connectHeroObserver() && location.pathname === '/') {
      mountObserver = new MutationObserver(() => {
        if (connectHeroObserver()) {
          mountObserver?.disconnect();
          mountObserver = null;
        }
      });
      mountObserver.observe(document.body, { childList: true, subtree: true });
    }

    const tSync = window.setTimeout(() => {
      measureLayout();
      connectHeroObserver();
      evaluateScroll();
    }, 350);

    const onResize = () => {
      heroObserver?.disconnect();
      heroObserver = null;
      observedEl = null;
      measureLayout();
      connectHeroObserver();
      onScroll();
    };

    const ro = new ResizeObserver(() => {
      measureLayout();
    });
    ro.observe(document.documentElement);

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });

    return () => {
      cancelAnimationFrame(scrollRaf);
      window.clearTimeout(tSync);
      heroObserver?.disconnect();
      mountObserver?.disconnect();
      ro.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
    };
  }, [location.pathname]);

  // Buttery smooth interpolated scroll line & sparkling tip below navbar (cached bounds)
  useEffect(() => {
    if (isAuthPage) return undefined;
    let raf = 0;
    let last = performance.now();
    let smoothProgress = -1;
    let targetProgress = 0;
    let maxScroll = 0;
    let trackWidth = window.innerWidth;

    const measureBounds = () => {
      maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      trackWidth = trackRef.current?.clientWidth || window.innerWidth;
    };

    const readTarget = () => {
      targetProgress = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
      if (smoothProgress < 0) smoothProgress = targetProgress;
    };

    const paint = (now: number) => {
      raf = 0;
      const dt = Math.min(0.05, Math.max(0.004, (now - last) / 1000));
      last = now;
      readTarget();

      const diff = targetProgress - smoothProgress;
      if (reduceMotion || Math.abs(diff) < 0.0005) {
        smoothProgress = targetProgress;
        scrollSettledRef.current = true;
      } else {
        scrollSettledRef.current = false;
        smoothProgress += diff * (1 - Math.exp(-dt * 24));
      }

      const bar = barRef.current;
      const ptr = pointerRef.current;
      if (bar && ptr) {
        const tipX = Math.min(smoothProgress * trackWidth, Math.max(0, trackWidth - 18));

        bar.style.transform = `scaleX(${smoothProgress.toFixed(5)})`;
        ptr.style.transform = `translate3d(${tipX.toFixed(2)}px, 0, 0)`;
        ptr.style.opacity = smoothProgress > 0.001 ? '1' : '0';
      }

      if (!scrollSettledRef.current && !reduceMotion) {
        raf = requestAnimationFrame(paint);
      }
    };

    const wake = (fromScroll = false) => {
      readTarget();
      const diff = Math.abs(targetProgress - smoothProgress);
      if (fromScroll || diff >= 0.0005) {
        scrollSettledRef.current = false;
        wakeTipRef.current?.();
      } else {
        scrollSettledRef.current = true;
      }
      if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(paint);
      }
    };

    const handleScrollWake = () => {
      wake(true);
    };

    const handleBounds = () => {
      measureBounds();
      wake(false);
    };

    measureBounds();
    wake(false);
    window.addEventListener('scroll', handleScrollWake, { passive: true });
    window.addEventListener('resize', handleBounds, { passive: true });
    const ro = new ResizeObserver(handleBounds);
    ro.observe(document.documentElement);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', handleScrollWake);
      window.removeEventListener('resize', handleBounds);
      ro.disconnect();
    };
  }, [isAuthPage, location.pathname, reduceMotion]);

  // Lock background scroll while mobile drawer is open
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [mobileMenuOpen]);

  const closeDrawer = useCallback(() => {
    setDrawerState((prev) => {
      if (prev.path === null) return prev;
      return { path: null, seqId: prev.seqId + 1 };
    });
  }, []);

  const handleToggleMobile = () => {
    setDrawerState((prev) => ({
      path: prev.path === location.pathname ? null : location.pathname,
      seqId: prev.seqId + 1,
    }));
  };

  // Multi-cycle WAAPI slot roll for the mobile Menu / Close button label
  useLayoutEffect(() => {
    const inner = toggleTextInnerRef.current;
    if (!inner) return undefined;

    toggleTextAnimRef.current?.cancel();
    toggleTextAnimRef.current = null;

    const lineCount = toggleLines.length;
    if (
      drawerState.seqId === 0 ||
      reduceMotion ||
      lineCount <= 1 ||
      typeof inner.animate !== 'function'
    ) {
      inner.style.transform = 'translate3d(0, 0%, 0)';
      return undefined;
    }

    const finalShift = ((lineCount - 1) / lineCount) * 100;
    const finalTransform = `translate3d(0, -${finalShift.toFixed(4)}%, 0)`;
    inner.style.transform = finalTransform;

    const anim = inner.animate(
      [
        { transform: 'translate3d(0, 0%, 0)' },
        { transform: finalTransform },
      ],
      {
        duration: (0.5 + lineCount * 0.07) * 1000,
        easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
        fill: 'forwards',
      },
    );
    toggleTextAnimRef.current = anim;
    anim.onfinish = () => {
      if (toggleTextAnimRef.current === anim) {
        inner.style.transform = finalTransform;
        toggleTextAnimRef.current = null;
        anim.cancel();
      }
    };

    return () => {
      if (toggleTextAnimRef.current === anim) {
        toggleTextAnimRef.current = null;
      }
      anim.cancel();
    };
  }, [drawerState.seqId, mobileMenuOpen, reduceMotion, toggleLines.length]);

  // Move focus to drawer when opened, handle Escape, Tab trap, outside-click & desktop resize
  useEffect(() => {
    if (!mobileMenuOpen) return undefined;

    const focusTimer = window.requestAnimationFrame(() => {
      drawerRef.current?.focus({ preventScroll: true });
    });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeDrawer();
        hamburgerRef.current?.focus();
        return;
      }

      if (event.key === 'Tab' && drawerRef.current) {
        const focusable = Array.from(
          drawerRef.current.querySelectorAll<HTMLElement>(
            'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])',
          ),
        );
        if (hamburgerRef.current) {
          focusable.unshift(hamburgerRef.current);
        }
        if (focusable.length === 0) return;

        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (!target) return;
      if (drawerRef.current?.contains(target)) return;
      if (hamburgerRef.current?.contains(target)) return;
      closeDrawer();
    };

    const desktopMedia = window.matchMedia('(min-width: 768px)');
    const handleViewportChange = () => {
      if (desktopMedia.matches) {
        closeDrawer();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('pointerdown', handlePointerDown);
    desktopMedia.addEventListener('change', handleViewportChange);

    return () => {
      window.cancelAnimationFrame(focusTimer);
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('pointerdown', handlePointerDown);
      desktopMedia.removeEventListener('change', handleViewportChange);
    };
  }, [closeDrawer, mobileMenuOpen]);

  const handleBrandClick = () => {
    closeDrawer();
    setActiveSection('home');
    onNavigate('home', 'hero');
  };

  const handleLinkClick = (link: NavItem) => {
    closeDrawer();
    if (link.view === 'home') {
      setActiveSection(link.id === 'hero' ? 'home' : link.id);
      onNavigate('home', link.id);
    } else {
      setActiveSection(link.id);
      onNavigate(link.view);
    }
  };

  const handleLoginClick = () => {
    closeDrawer();
    if (onOpenLogin) {
      onOpenLogin();
    } else {
      navigate('/login');
    }
  };

  const handleRegisterClick = () => {
    closeDrawer();
    if (onOpenRegister) {
      onOpenRegister();
    } else {
      navigate('/register');
    }
  };

  const handleProfileClick = () => {
    closeDrawer();
    navigate('/profile');
  };

  const handleLogoutClick = () => {
    closeDrawer();
    onLogout?.();
  };

  const navRef = useRef<HTMLElement>(null);
  const labelRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const indicatorRef = useRef<HTMLSpanElement>(null);
  const prevRectRef = useRef<IndicatorRect | null>(null);
  const activeAnimRef = useRef<Animation | null>(null);

  const isLinkActive = (link: NavItem) => {
    const isAboutRoute =
      currentView === 'about' ||
      location.pathname === '/about' ||
      location.pathname.startsWith('/about/');
    const isEventsRoute =
      currentView === 'events' ||
      location.pathname === '/events' ||
      location.pathname.startsWith('/events/');
    const isWorkshopsRoute =
      currentView === 'workshops' ||
      location.pathname === '/workshops' ||
      location.pathname.startsWith('/workshops/');

    if (isAboutRoute) return link.view === 'about';
    if (isEventsRoute) return link.view === 'events';
    if (isWorkshopsRoute) return link.view === 'workshops';
    if (isHomeRoute) {
      if (link.view !== 'home') return false;
      return activeSection === (link.id === 'hero' ? 'home' : link.id);
    }
    return false;
  };

  const activeNavIndex = NAV_LINKS.findIndex((link) => isLinkActive(link));
  const activeIndexRef = useRef(activeNavIndex);

  useLayoutEffect(() => {
    activeIndexRef.current = activeNavIndex;
  }, [activeNavIndex]);

  const snapIndicatorTo = useCallback((index: number) => {
    const indicator = indicatorRef.current;
    const label = index >= 0 ? labelRefs.current[index] : null;
    if (!indicator || !label) return;

    const nextRect = measureActiveText(label, indicator);
    if (!nextRect) return;

    activeAnimRef.current?.cancel();
    activeAnimRef.current = null;

    const baseWidth = getIndicatorBaseWidth(indicator);
    indicator.style.transform = toIndicatorTransform(
      nextRect.left,
      nextRect.top,
      nextRect.width,
      baseWidth,
    );
    indicator.style.opacity = '1';
    prevRectRef.current = nextRect;
  }, []);

  // Two-phase GPU-composited "Trace & Travel" indicator across active nav link transitions
  useLayoutEffect(() => {
    const nav = navRef.current;
    const indicator = indicatorRef.current;
    if (!nav || !indicator) return;

    if (activeNavIndex < 0) {
      activeAnimRef.current?.cancel();
      activeAnimRef.current = null;
      indicator.style.opacity = '0';
      prevRectRef.current = null;
      return;
    }

    const label = labelRefs.current[activeNavIndex];
    if (!label) return;

    const nextRect = measureActiveText(label, indicator);
    if (!nextRect) return;

    let startRect = prevRectRef.current;
    const previousAnim = activeAnimRef.current;
    if (previousAnim) {
      if (previousAnim.playState === 'running') {
        const parentEl =
          (indicator.offsetParent as HTMLElement | null) || indicator.parentElement || nav;
        const parentRect = parentEl.getBoundingClientRect();
        const indRect = indicator.getBoundingClientRect();
        if (indRect.width > 0.5) {
          startRect = {
            left: indRect.left - parentRect.left - parentEl.clientLeft,
            top: indRect.top - parentRect.top - parentEl.clientTop,
            width: indRect.width,
          };
        }
      }
      // Always cancel prior WAAPI animation so `fill: 'forwards'` never overrides inline styles
      previousAnim.cancel();
      activeAnimRef.current = null;
    }

    const baseWidth = getIndicatorBaseWidth(indicator);
    const finalTransform = toIndicatorTransform(
      nextRect.left,
      nextRect.top,
      nextRect.width,
      baseWidth,
    );

    if (!startRect || reduceMotion || typeof indicator.animate !== 'function') {
      indicator.style.transform = finalTransform;
      indicator.style.opacity = '1';
      prevRectRef.current = nextRect;
      return;
    }

    if (
      Math.abs(startRect.left - nextRect.left) < 0.5 &&
      Math.abs(startRect.top - nextRect.top) < 0.5 &&
      Math.abs(startRect.width - nextRect.width) < 0.5
    ) {
      indicator.style.transform = finalTransform;
      indicator.style.opacity = '1';
      prevRectRef.current = nextRect;
      return;
    }

    const bridgeLeft = Math.min(startRect.left, nextRect.left);
    const bridgeRight = Math.max(startRect.left + startRect.width, nextRect.left + nextRect.width);
    const bridgeWidth = Math.max(0, bridgeRight - bridgeLeft);

    indicator.style.opacity = '1';
    const anim = indicator.animate(
      [
        {
          transform: toIndicatorTransform(
            startRect.left,
            nextRect.top,
            startRect.width,
            baseWidth,
          ),
          offset: 0,
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
        },
        {
          transform: toIndicatorTransform(bridgeLeft, nextRect.top, bridgeWidth, baseWidth),
          offset: 0.42,
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
        },
        {
          transform: finalTransform,
          offset: 1,
        },
      ],
      {
        duration: 360,
        fill: 'forwards',
      },
    );

    indicator.style.transform = finalTransform;
    activeAnimRef.current = anim;
    prevRectRef.current = nextRect;

    anim.onfinish = () => {
      if (activeAnimRef.current === anim) {
        indicator.style.transform = finalTransform;
        activeAnimRef.current = null;
        anim.cancel();
      }
    };
  }, [activeNavIndex, reduceMotion]);

  // Keep indicator snapped on viewport resize or Syne font load without a travel animation
  useEffect(() => {
    const nav = navRef.current;
    if (!nav) return undefined;

    let resizeRaf = 0;
    const realign = () => {
      if (activeIndexRef.current >= 0) {
        snapIndicatorTo(activeIndexRef.current);
      }
    };
    const scheduleRealign = () => {
      if (resizeRaf) return;
      resizeRaf = requestAnimationFrame(() => {
        resizeRaf = 0;
        realign();
      });
    };

    const ro = new ResizeObserver(scheduleRealign);
    ro.observe(nav);
    for (const label of labelRefs.current) {
      if (label) ro.observe(label);
    }

    window.addEventListener('resize', scheduleRealign, { passive: true });
    let cancelled = false;
    if (document.fonts?.ready) {
      void document.fonts.ready.then(() => {
        if (!cancelled) realign();
      });
    }

    return () => {
      cancelled = true;
      if (resizeRaf) cancelAnimationFrame(resizeRaf);
      ro.disconnect();
      window.removeEventListener('resize', scheduleRealign);
      activeAnimRef.current?.cancel();
      activeAnimRef.current = null;
    };
  }, [snapIndicatorTo]);

  const getAriaCurrent = (link: NavItem): 'page' | 'location' | undefined => {
    if (!isLinkActive(link)) return undefined;
    if (
      link.view === 'about' ||
      link.view === 'events' ||
      link.view === 'workshops' ||
      link.id === 'hero'
    ) {
      return 'page';
    }
    return 'location';
  };

  const headerClassName = [
    'reach-header',
    scrolled ? 'reach-header--scrolled' : '',
    mobileMenuOpen ? 'reach-header--menu-open' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <>
      <header
        ref={headerRef}
        className={headerClassName}
        data-scroll-toggle={scrollToggle}
      >
        <div className="reach-nav__backdrop" aria-hidden="true" />
        <div className="reach-header__inner">
          {/* Brand: CSEA Lava Logo at Home Hero -> burning-paper morph to REACH'27 on scroll */}
          <button
            type="button"
            onClick={handleBrandClick}
            className="reach-brand"
            aria-label={brandMode === 'csea' ? 'CSEA Home' : "REACH '27 Home"}
          >
            <BrandBurnMorph
              mode={brandMode}
              reduceMotion={reduceMotion}
              wordmarkBounds={wordmarkBounds}
              onBoundsChange={handleBoundsChange}
            />
          </button>

          {/* Desktop primary navigation */}
          <nav ref={navRef} className="reach-nav" aria-label="Primary">
            {NAV_LINKS.map((link, index) => (
              <ForgedSlotNavLink
                key={link.label}
                label={link.label}
                isActive={isLinkActive(link)}
                ariaCurrent={getAriaCurrent(link)}
                labelRef={(el) => {
                  labelRefs.current[index] = el;
                }}
                onClick={() => handleLinkClick(link)}
              />
            ))}
            <span ref={indicatorRef} className="reach-nav__indicator" aria-hidden="true" />
          </nav>

          {/* Desktop auth CTAs (separated Login & Register, or Profile & Logout) */}
          <div className="reach-actions">
            {currentUser ? (
              <>
                <button
                  type="button"
                  onClick={handleProfileClick}
                  aria-current={location.pathname === '/profile' ? 'page' : undefined}
                  className="reach-btn reach-btn--profile"
                  title="View Profile"
                >
                  <span className="reach-btn__name">{currentUser.name}</span>
                </button>
                {onLogout && (
                  <button
                    type="button"
                    onClick={handleLogoutClick}
                    className="reach-btn reach-btn--logout"
                    title="Logout"
                  >
                    <span>Logout</span>
                  </button>
                )}
              </>
            ) : (
              <>
                <IgnisLoginButton
                  isCurrent={location.pathname === '/login'}
                  onClick={handleLoginClick}
                  buttonText='Login'
                />
                <IgnisRegisterButton
                  isCurrent={location.pathname === '/register'}
                  onClick={handleRegisterClick}
                  buttonText='Register'
                />
              </>
            )}
          </div>

          {/* Mobile menu toggle: StaggeredMenu slot-rolling Menu/Close + 225deg spinning plus */}
          <button
            ref={hamburgerRef}
            type="button"
            onClick={handleToggleMobile}
            className="reach-hamburger sm-toggle-btn"
            data-open={mobileMenuOpen ? 'true' : 'false'}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-drawer"
          >
            <span className="sm-toggle-textWrap" aria-hidden="true">
              <span ref={toggleTextInnerRef} className="sm-toggle-textInner">
                {toggleLines.map((line, i) => (
                  <span className="sm-toggle-textLine" key={`${drawerState.seqId}-${i}`}>
                    {line}
                  </span>
                ))}
              </span>
            </span>
            <span className="sm-icon" aria-hidden="true">
              <span className="sm-icon-bar sm-icon-bar-top" />
              <span className="sm-icon-bar sm-icon-bar-mid" />
              <span className="sm-icon-bar sm-icon-bar-bot" />
            </span>
          </button>
        </div>

        {/* Zero-repaint streaming lava scroll line with idle-sleeping sparkling tip */}
        {!isAuthPage && (
          <div ref={trackRef} className="reach-scroll-track" aria-hidden="true">
            <div ref={barRef} className="reach-scroll-progress">
              <div className="reach-scroll-stream" />
            </div>
            <div ref={pointerRef} className="reach-scroll-pointer">
              <SparklingTipCanvas
                reduceMotion={reduceMotion}
                scrollSettledRef={scrollSettledRef}
                wakeTipRef={wakeTipRef}
              />
            </div>
          </div>
        )}
      </header>

      {/* Mobile staggered navigation drawer */}
      <div
        className="sm-drawer-root"
        data-open={mobileMenuOpen ? 'true' : 'false'}
        aria-hidden={!mobileMenuOpen}
      >
        <div
          className="reach-drawer-backdrop sm-backdrop"
          onClick={closeDrawer}
          aria-hidden="true"
        />

        <div className="sm-prelayers" aria-hidden="true">
          <div className="sm-prelayer sm-prelayer-1" />
          <div className="sm-prelayer sm-prelayer-2" />
        </div>

        <div
          ref={drawerRef}
          id="mobile-nav-drawer"
          role="dialog"
          aria-modal={mobileMenuOpen}
          aria-label="Mobile navigation"
          tabIndex={mobileMenuOpen ? -1 : undefined}
          className="reach-drawer sm-mobile-panel"
        >
          <nav className="reach-drawer__nav" aria-label="Primary mobile">
            {NAV_LINKS.map((link, index) => {
              const active = isLinkActive(link);
              return (
                <button
                  key={link.label}
                  type="button"
                  onClick={() => handleLinkClick(link)}
                  aria-current={getAriaCurrent(link)}
                  className={`reach-drawer__link ${active ? 'reach-drawer__link--active is-active' : ''}`}
                  style={{ '--sm-i': index } as React.CSSProperties}
                >
                  <span className="sm-item-mask">
                    <span className="reach-drawer__label sm-item-label">{link.label}</span>
                  </span>
                </button>
              );
            })}
          </nav>

          <div className="reach-drawer__actions">
            {currentUser ? (
              <div
                className="reach-drawer__profile-card sm-cta-item"
                style={{ '--sm-cta-i': 0 } as React.CSSProperties}
              >
                <div className="reach-drawer__profile-meta">
                  <div className="min-w-0">
                    <p className="reach-drawer__profile-name">{currentUser.name}</p>
                    <p className="reach-drawer__profile-email">{currentUser.email}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleProfileClick}
                  aria-current={location.pathname === '/profile' ? 'page' : undefined}
                  className="reach-btn reach-btn--profile"
                >
                  <span>View Profile</span>
                </button>
                {onLogout && (
                  <button
                    type="button"
                    onClick={handleLogoutClick}
                    className="reach-btn reach-btn--logout"
                  >
                    <span>Logout</span>
                  </button>
                )}
              </div>
            ) : (
              <>
                <div
                  className="sm-cta-item"
                  style={{ '--sm-cta-i': 0 } as React.CSSProperties}
                >
                  <IgnisLoginButton
                    isCurrent={location.pathname === '/login'}
                    onClick={handleLoginClick}
                    buttonText='Login'
                  />
                </div>
                <div
                  className="sm-cta-item"
                  style={{ '--sm-cta-i': 1 } as React.CSSProperties}
                >
                  <IgnisRegisterButton
                    isCurrent={location.pathname === '/register'}
                    onClick={handleRegisterClick}
                    buttonText='Register'
                  />
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </>
  );
};
