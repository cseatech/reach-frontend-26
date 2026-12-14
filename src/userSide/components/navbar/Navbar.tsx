
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  Award,
  CalendarDays,
  Home,
  Info,
  LogIn,
  LogOut,
  Mail,
  User,
  UserPlus,
  Wrench,
} from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { BrandBurnMorph } from './BrandBurnMorph';
import './Navbar.css';

export type AppView = 'home' | 'events' | 'workshops';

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
  index: string;
  view: AppView;
  id: string;
  icon: React.ComponentType<{ className?: string; 'aria-hidden'?: boolean }>;
}

const NAV_LINKS: NavItem[] = [
  { label: 'Home', index: '01', view: 'home', id: 'hero', icon: Home },
  { label: 'About', index: '02', view: 'home', id: 'about', icon: Info },
  { label: 'Events', index: '03', view: 'events', id: 'events', icon: CalendarDays },
  { label: 'Workshops', index: '04', view: 'workshops', id: 'workshops', icon: Wrench },
  { label: 'Sponsors', index: '05', view: 'home', id: 'sponsors', icon: Award },
  { label: 'Contact', index: '06', view: 'home', id: 'contact', icon: Mail },
];

interface SparkParticle {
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

function SparklingTipCanvas({ reduceMotion }: { reduceMotion: boolean }) {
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

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = 160;
    const height = 64;
    const originX = 132;
    const originY = 12;

    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const spawnSpark = (initialAge = 0): SparkParticle => {
      const forward = Math.random() < 0.2;
      const angle = forward
        ? (Math.random() - 0.35) * 0.9
        : Math.PI + (Math.random() - 0.25) * 1.45;
      const speed = forward ? 38 + Math.random() * 75 : 58 + Math.random() * 175;
      return {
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

    const sparks: SparkParticle[] = Array.from({ length: 48 }, (_, i) =>
      spawnSpark((i / 48) * 0.36),
    );

    let raf = 0;
    let alive = true;
    let last = performance.now();

    const drawFrame = (now: number) => {
      raf = 0;
      if (!alive) return;
      const dt = Math.min(0.033, Math.max(0.004, (now - last) / 1000));
      last = now;
      const t = now / 1000;

      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < sparks.length; i += 1) {
        const sp = sparks[i];
        if (!reduceMotion) {
          sp.age += dt;
          if (sp.age >= sp.ttl || sp.x < -8 || sp.x > width + 8 || sp.y > height + 8) {
            sparks[i] = spawnSpark(0);
            continue;
          }
          sp.vx *= Math.pow(0.24, dt);
          sp.vy = sp.vy * Math.pow(0.38, dt) + 160 * dt;
          sp.x += sp.vx * dt;
          sp.y += sp.vy * dt;
        } else {
          const p = sp.age / sp.ttl;
          sp.x = originX + sp.vx * sp.age * 0.55;
          sp.y = originY + sp.vy * sp.age * 0.55 + 75 * sp.age * sp.age;
          if (p > 1) sp.age = 0;
        }
      }

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.lineCap = 'butt';

      // Sharp molten tip wedge extending cleanly along the 3px lava line (no circular blob)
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

      // High-intensity crisp ballistic spark streaks & Y-fork branches
      for (const sp of sparks) {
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

      if (!reduceMotion && alive) {
        raf = requestAnimationFrame(drawFrame);
      }
    };

    drawFrame(last);
    return () => {
      alive = false;
      cancelAnimationFrame(raf);
    };
  }, [reduceMotion]);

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
  const [heroTitleVisible, setHeroTitleVisible] = useState(() => location.pathname === '/');
  const [activeSection, setActiveSection] = useState('home');
  const [drawerPath, setDrawerPath] = useState<string | null>(null);
  const [isBrandBurning, setIsBrandBurning] = useState(false);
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
  const drawerRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const pointerRef = useRef<HTMLDivElement>(null);

  const mobileMenuOpen = drawerPath === location.pathname;
  const isHomeRoute = location.pathname === '/' && currentView === 'home';
  const isAuthPage =
    location.pathname === '/login' ||
    location.pathname === '/register' ||
    location.pathname === '/forgot-password';
  const reduceMotion = Boolean(shouldReduceMotion) || isAuthPage;
  const brandMode: 'csea' | 'reach' =
    isHomeRoute && heroTitleVisible ? 'csea' : 'reach';

  // Track Home Hero REACH visibility (CSEA -> REACH 2027 burn trigger) & scroll-spy sections
  useEffect(() => {
    const checkBrandAndSections = () => {
      setScrolled(window.scrollY > 36);

      if (location.pathname !== '/') {
        setHeroTitleVisible(false);
        return;
      }

      const headerBottom = headerRef.current?.getBoundingClientRect().bottom ?? 72;
      const heroTitle = document.querySelector('#hero h1');
      const heroSection = document.getElementById('hero');

      if (heroTitle) {
        setHeroTitleVisible(heroTitle.getBoundingClientRect().bottom > headerBottom + 4);
      } else if (heroSection) {
        const rect = heroSection.getBoundingClientRect();
        setHeroTitleVisible(rect.top + rect.height * 0.45 > headerBottom);
      } else {
        setHeroTitleVisible(window.scrollY < 180);
      }

      // Scroll-spy for Home sections (Home / Sponsors / Contact)
      const isAtBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 40;
      if (isAtBottom) {
        setActiveSection('contact');
        return;
      }

      const sections = ['hero', 'about', 'sponsors', 'contact'];
      const navThreshold = 180;
      let current = 'home';
      for (const id of sections) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= navThreshold) {
          current = id === 'hero' ? 'home' : id;
        }
      }
      setActiveSection(current);
    };

    checkBrandAndSections();
    // Re-check briefly after route transitions mount HeroSection
    const t1 = window.setTimeout(checkBrandAndSections, 80);
    const t2 = window.setTimeout(checkBrandAndSections, 350);

    window.addEventListener('scroll', checkBrandAndSections, { passive: true });
    window.addEventListener('resize', checkBrandAndSections, { passive: true });
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.removeEventListener('scroll', checkBrandAndSections);
      window.removeEventListener('resize', checkBrandAndSections);
    };
  }, [location.pathname]);

  // Buttery smooth interpolated scroll line & sparkling tip below navbar
  useEffect(() => {
    if (isAuthPage) return undefined;
    let raf = 0;
    let last = performance.now();
    let smoothProgress = -1;
    let targetProgress = 0;

    const readTarget = () => {
      const maxScroll = Math.max(
        0,
        document.documentElement.scrollHeight - window.innerHeight,
      );
      targetProgress =
        maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
      if (smoothProgress < 0) smoothProgress = targetProgress;
    };

    const paint = (now: number) => {
      raf = 0;
      const dt = Math.min(0.05, Math.max(0.004, (now - last) / 1000));
      last = now;
      readTarget();

      const diff = targetProgress - smoothProgress;
      if (reduceMotion || Math.abs(diff) < 0.0003) {
        smoothProgress = targetProgress;
      } else {
        smoothProgress += diff * (1 - Math.exp(-dt * 24));
      }

      const track = trackRef.current;
      const bar = barRef.current;
      const ptr = pointerRef.current;
      if (track && bar && ptr) {
        const trackWidth = track.clientWidth || window.innerWidth;
        const rightClip = Math.max(0, (1 - smoothProgress) * 100);
        const tipX = Math.min(smoothProgress * trackWidth, Math.max(0, trackWidth - 18));

        bar.style.clipPath = `inset(0 ${rightClip.toFixed(3)}% 0 0)`;
        ptr.style.transform = `translate3d(${tipX.toFixed(2)}px, 0, 0)`;
        ptr.style.opacity = smoothProgress > 0.001 ? '1' : '0';
      }

      if (Math.abs(targetProgress - smoothProgress) >= 0.0003 && !reduceMotion) {
        raf = requestAnimationFrame(paint);
      }
    };

    const wake = () => {
      readTarget();
      if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(paint);
      }
    };

    wake();
    window.addEventListener('scroll', wake, { passive: true });
    window.addEventListener('resize', wake, { passive: true });
    const ro = new ResizeObserver(wake);
    ro.observe(document.documentElement);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', wake);
      window.removeEventListener('resize', wake);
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

  // Move focus to drawer when opened, handle Escape & Tab focus trap
  useEffect(() => {
    if (!mobileMenuOpen) return;

    drawerRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setDrawerPath(null);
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

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileMenuOpen]);

  const closeDrawer = () => {
    setDrawerPath(null);
  };

  const handleToggleMobile = () => {
    setDrawerPath((prev) => (prev === location.pathname ? null : location.pathname));
  };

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

  const isLinkActive = (link: NavItem) => {
    const isEventsRoute =
      currentView === 'events' ||
      location.pathname === '/events' ||
      location.pathname.startsWith('/events/');
    const isWorkshopsRoute =
      currentView === 'workshops' ||
      location.pathname === '/workshops' ||
      location.pathname.startsWith('/workshops/');

    if (isEventsRoute) return link.view === 'events';
    if (isWorkshopsRoute) return link.view === 'workshops';
    if (isHomeRoute) {
      if (link.view !== 'home') return false;
      return activeSection === (link.id === 'hero' ? 'home' : link.id);
    }
    return false;
  };

  const getAriaCurrent = (link: NavItem): 'page' | 'location' | undefined => {
    if (!isLinkActive(link)) return undefined;
    if (link.view === 'events' || link.view === 'workshops' || link.id === 'hero') return 'page';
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
      <header ref={headerRef} className={headerClassName}>
        <div
          className={`reach-header__clip${isBrandBurning ? ' reach-header__clip--burning' : ''}`}
        >
          <div className="reach-header__inner">
            {/* Brand: CSEA Lava Logo at Home Hero -> burning-paper morph to REACH 2027 on scroll */}
            <button
              type="button"
              onClick={handleBrandClick}
              className="reach-brand"
              aria-label={brandMode === 'csea' ? 'CSEA Home' : 'REACH 2027 Home'}
            >
              <BrandBurnMorph
                mode={brandMode}
                reduceMotion={reduceMotion}
                wordmarkBounds={wordmarkBounds}
                onBoundsChange={handleBoundsChange}
                onBurnStateChange={setIsBrandBurning}
              />
            </button>

            {/* Desktop primary navigation */}
            <nav className="reach-nav" aria-label="Primary">
              {NAV_LINKS.map((link) => {
                const active = isLinkActive(link);
                const Icon = link.icon;
                return (
                  <button
                    key={link.label}
                    type="button"
                    onClick={() => handleLinkClick(link)}
                    aria-current={getAriaCurrent(link)}
                    className={`reach-nav__link ${active ? 'reach-nav__link--active' : ''}`}
                  >
                    <span className="reach-nav__content">
                      <Icon className="w-4 h-4 reach-nav__icon" aria-hidden={true} />
                      <span>{link.label}</span>
                    </span>
                  </button>
                );
              })}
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
                    <User className="w-4 h-4 reach-icon--accent" aria-hidden="true" />
                    <span className="reach-btn__name">{currentUser.name}</span>
                  </button>
                  {onLogout && (
                    <button
                      type="button"
                      onClick={handleLogoutClick}
                      className="reach-btn reach-btn--logout"
                      title="Logout"
                    >
                      <LogOut className="w-4 h-4" aria-hidden="true" />
                      <span>Logout</span>
                    </button>
                  )}
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={handleLoginClick}
                    aria-current={location.pathname === '/login' ? 'page' : undefined}
                    className="reach-btn reach-btn--secondary"
                  >
                    <LogIn className="w-4 h-4 reach-icon--accent" aria-hidden="true" />
                    <span>Login</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleRegisterClick}
                    aria-current={location.pathname === '/register' ? 'page' : undefined}
                    className="reach-btn reach-btn--primary"
                  >
                    <UserPlus className="w-4 h-4" aria-hidden="true" />
                    <span>Register</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </>
              )}
            </div>

            {/* Mobile menu toggle */}
            <button
              ref={hamburgerRef}
              type="button"
              onClick={handleToggleMobile}
              className="reach-hamburger"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-nav-drawer"
            >
              <span className="reach-hamburger__box" aria-hidden="true">
                <span className="reach-hamburger__line reach-hamburger__line--top" />
                <span className="reach-hamburger__line reach-hamburger__line--mid" />
                <span className="reach-hamburger__line reach-hamburger__line--bot" />
              </span>
            </button>
          </div>
        </div>

        {/* Streaming lava scroll line with realistic sparkling tip */}
        {!isAuthPage && (
          <div ref={trackRef} className="reach-scroll-track" aria-hidden="true">
            <div ref={barRef} className="reach-scroll-progress" />
            <div ref={pointerRef} className="reach-scroll-pointer">
              <SparklingTipCanvas reduceMotion={reduceMotion} />
            </div>
          </div>
        )}
      </header>

      {/* Mobile navigation drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            <motion.div
              key="reach-drawer-backdrop"
              className="reach-drawer-backdrop"
              initial={reduceMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={reduceMotion ? undefined : { opacity: 0 }}
              transition={reduceMotion ? { duration: 0 } : { duration: 0.2 }}
              onClick={closeDrawer}
              aria-hidden="true"
            />

            <motion.div
              key="reach-drawer"
              ref={drawerRef}
              id="mobile-nav-drawer"
              role="dialog"
              aria-modal="true"
              aria-label="Mobile navigation"
              tabIndex={-1}
              className="reach-drawer"
              initial={reduceMotion ? false : { x: '100%' }}
              animate={{ x: 0 }}
              exit={reduceMotion ? undefined : { x: '100%' }}
              transition={
                reduceMotion ? { duration: 0 } : { duration: 0.25, ease: [0.4, 0, 0.2, 1] }
              }
            >
              <nav className="reach-drawer__nav" aria-label="Primary mobile">
                {NAV_LINKS.map((link) => {
                  const active = isLinkActive(link);
                  const Icon = link.icon;
                  return (
                    <button
                      key={link.label}
                      type="button"
                      onClick={() => handleLinkClick(link)}
                      aria-current={getAriaCurrent(link)}
                      className={`reach-drawer__link ${active ? 'reach-drawer__link--active' : ''}`}
                    >
                      <span className="reach-drawer__link-main">
                        <span className="reach-drawer__index" aria-hidden="true">
                          {link.index}
                        </span>
                        <Icon className="w-5 h-5 reach-nav__icon" aria-hidden={true} />
                        <span className="reach-drawer__label">{link.label}</span>
                      </span>
                    </button>
                  );
                })}
              </nav>

              <div className="reach-drawer__actions">
                {currentUser ? (
                  <div className="reach-drawer__profile-card">
                    <div className="reach-drawer__profile-meta">
                      <User className="w-4 h-4 reach-icon--accent" aria-hidden="true" />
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
                        <LogOut className="w-4 h-4" aria-hidden="true" />
                        <span>Logout</span>
                      </button>
                    )}
                  </div>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={handleLoginClick}
                      aria-current={location.pathname === '/login' ? 'page' : undefined}
                      className="reach-btn reach-btn--secondary"
                    >
                      <LogIn className="w-4 h-4 reach-icon--accent" aria-hidden="true" />
                      <span>Login</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleRegisterClick}
                      aria-current={location.pathname === '/register' ? 'page' : undefined}
                      className="reach-btn reach-btn--primary"
                    >
                      <UserPlus className="w-4 h-4" aria-hidden="true" />
                      <span>Register</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
};
