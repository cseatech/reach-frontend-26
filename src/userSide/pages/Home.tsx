import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { HeroSection } from '../components/home/HeroSection';
import { EventHighlightsSection } from '../components/home/EventHighlightsSection';
import { SponsorsFaqSection } from '../components/home/SponsorsFaqSection';
import { DevelopersSection } from '../components/home/DevelopersSection';
import { ContactSection } from '../components/home/ContactSection';
import { ZoomStage } from '../components/home/ZoomStage';
import { Footer } from '../components/home/Footer';
import { HeroVolcanoEffects } from '../components/home/HeroVolcanoEffects';
import '../components/home/ReachHome.css';

export function Home() {
  const auth = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(max-width: 768px)').matches : false
  );

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 768px)');
    const onChange = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    setIsMobile(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    if (!isMobile || !location.hash) return;
    const id = location.hash.replace('#', '');
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [isMobile, location.hash]);

  const scenes = [
    {
      id: 'hero',
      content: (
        <HeroSection
          onOpenAuth={(mode) => navigate(mode === 'register' ? '/register' : '/login')}
        />
      ),
    },
    { id: 'events', content: <EventHighlightsSection onExploreEvents={() => navigate('/events')} /> },
    {
      id: 'sponsors',
      content: (
        <SponsorsFaqSection
          onOpenRegister={auth.isAuthenticated ? undefined : () => navigate('/register')}
        />
      ),
    },
    { id: 'developers', content: <DevelopersSection /> },
    { id: 'contact', content: <ContactSection /> },
    { id: 'footer', content: <Footer /> },
  ];

  return (
    <>
      <div className="ignis-backdrop" aria-hidden="true">
        <HeroVolcanoEffects
          blastPoint={null}
          isMobile={isMobile}
          reduceMotion={false}
          showVolcano={false}
        />
      </div>
      <div className="w-full" style={{ position: 'relative', zIndex: 1 }}>
      {isMobile ? (
        <div
          className="flex flex-col w-full pt-20 pb-6 gap-12"
          style={{ overflowX: 'clip' }}
        >
          {scenes.map((scene) => (
            <div
              key={scene.id}
              id={scene.id}
              className="w-full scroll-mt-20"
            >
              {scene.content}
            </div>
          ))}
        </div>
      ) : (
        <ZoomStage scenes={scenes} scrollPerSceneVh={125} activeHash={location.hash} />
      )}
      </div>
    </>
  );
}