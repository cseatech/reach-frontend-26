import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { HeroSection } from '../components/home/HeroSection';
import { AboutSection } from '../components/home/AboutSection';
import { EventHighlightsSection } from '../components/home/EventHighlightsSection';
import { SponsorsFaqSection } from '../components/home/SponsorsFaqSection';
import { DevelopersSection } from '../components/home/DevelopersSection';
import { ContactSection } from '../components/home/ContactSection';
import { GlitterWarp } from '../components/home/GlitterWrap';
import { ZoomStage } from '../components/home/ZoomStage';
import { Footer } from '../components/home/Footer';
import { TorchRibbonCursor } from '../components/home/TorchRibbonCursor';
import '../components/home/ReachHome.css';

const WARP_COLORS: [string, string, string, string] = ['#D8402C', '#F2A93C', '#F5C84C', '#F7EFE6'];

export function Home() {
  const auth = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const scrollToScene = (index: number, total: number) => {
    const runway = document.querySelector<HTMLElement>('.zoom-stage-runway');
    if (!runway) return;
    const totalScrollable = runway.offsetHeight - window.innerHeight;
    const targetY = runway.offsetTop + (index / (total - 1)) * totalScrollable;
    window.scrollTo({ top: targetY, behavior: 'smooth' });
  };

  const scenes = [
    {
      id: 'hero',
      content: (
        <HeroSection
          onOpenAuth={(mode) => navigate(mode === 'register' ? '/register' : '/login')}
        />
      ),
    },
    //{ id: 'about', content: <AboutSection /> },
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
      {/* <TorchRibbonCursor /> */}

      {/* <div className="ignis-backdrop" aria-hidden="true">
        <img src="/bg.jpeg" alt="" className="ignis-bg-img" /> 
        <GlitterWarp
          colors={WARP_COLORS}
          speed={1.2}
          //starDensity={1.2}
          className="w-full h-full opacity-90 mix-blend-screen"
        />
        <div className="ignis-vignette" />
      </div> */}

      <div className="w-full" style={{ position: 'relative', zIndex: 1 }}>
        <ZoomStage scenes={scenes} scrollPerSceneVh={125} activeHash={location.hash} />
      </div>
    </>
  );
}