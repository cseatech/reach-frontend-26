import { useState } from 'react';
import { OceanCanvas } from './components/OceanCanvas';
import { OpeningAnimation } from './components/OpeningAnimation';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { AboutSection } from './components/AboutSection';
import { EventsSection } from './components/EventsSection';
import { SponsorsFaqSection } from './components/SponsorsFaqSection';
import { RegistrationModal } from './components/RegistrationModal';
import { LoginModal } from './components/LoginModal';

export function App() {
  const [showOpening, setShowOpening] = useState(true);
  const [registerModalOpen, setRegisterModalOpen] = useState(false);
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [preselectedEventId, setPreselectedEventId] = useState<string | undefined>();
  const [currentUser, setCurrentUser] = useState<{ name: string; email: string; passId?: string } | null>(null);

  const handleOpenRegisterWithEvent = (eventId: string) => {
    setPreselectedEventId(eventId);
    setRegisterModalOpen(true);
  };

  const handleOpenGeneralRegister = () => {
    setPreselectedEventId(undefined);
    setRegisterModalOpen(true);
  };

  return (
    <div className="relative min-h-screen bg-[#020814] text-slate-100 selection:bg-cyan-500 selection:text-black">
      {/* Opening Intro Animation Sequence */}
      {showOpening && (
        <OpeningAnimation onComplete={() => setShowOpening(false)} />
      )}

      {/* HTML5 Canvas Underwater Background (Jellyfish, Caustics, Glow, Seabed) */}
      <OceanCanvas />

      {/* Fixed Navigation Header */}
      <Navbar
        onOpenRegister={handleOpenGeneralRegister}
        onOpenLogin={() => setLoginModalOpen(true)}
        currentUser={currentUser}
        onLogout={() => setCurrentUser(null)}
      />

      {/* Main Content Sections */}
      <main className="relative z-10">
        {/* Hero Section */}
        <HeroSection onOpenRegister={handleOpenGeneralRegister} />

        {/* About Section */}
        <AboutSection />

        {/* Events Section */}
        <EventsSection onSelectEventForRegister={(eventId) => handleOpenRegisterWithEvent(eventId)} />

        {/* Sponsors, FAQ & CTA Banner */}
        <SponsorsFaqSection onOpenRegister={handleOpenGeneralRegister} />
      </main>

      {/* Registration & Ticket Pass Generator Modal */}
      <RegistrationModal
        isOpen={registerModalOpen}
        onClose={() => setRegisterModalOpen(false)}
        preselectedEventId={preselectedEventId}
      />

      {/* Participant Login Modal */}
      <LoginModal
        isOpen={loginModalOpen}
        onClose={() => setLoginModalOpen(false)}
        onLoginSuccess={(user) => {
          setCurrentUser(user);
          setLoginModalOpen(false);
        }}
      />
    </div>
  );
}

export default App;
