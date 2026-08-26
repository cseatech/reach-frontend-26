import { useState } from 'react';
import { OceanCanvas } from './components/OceanCanvas';
import { OpeningAnimation } from './components/OpeningAnimation';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { AboutSection } from './components/AboutSection';
import { EventsSection } from './components/EventsSection';
import { FlagshipSection } from './components/FlagshipSection';
import { WorkshopsSection } from './components/WorkshopsSection';
import { ScheduleSection } from './components/ScheduleSection';
import { TeamSection } from './components/TeamSection';
import { SponsorsFaqSection } from './components/SponsorsFaqSection';
import { RegistrationModal } from './components/RegistrationModal';

export function App() {
  const [showOpening, setShowOpening] = useState(true);
  const [registerModalOpen, setRegisterModalOpen] = useState(false);
  const [preselectedEventId, setPreselectedEventId] = useState<string | undefined>();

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

      {/* Fixed Navigation Header matching reference image */}
      <Navbar onOpenRegister={handleOpenGeneralRegister} onOpenLogin={handleOpenGeneralRegister} />

      {/* Main Content Sections */}
      <main className="relative z-10">
        {/* Hero Section matching reference image */}
        <HeroSection onOpenRegister={handleOpenGeneralRegister} />

        {/* About Section matching reference image */}
        <AboutSection />

        {/* Events Section matching 5 featured event cards in reference image */}
        <EventsSection onSelectEventForRegister={(eventId) => handleOpenRegisterWithEvent(eventId)} />

        {/* Flagship Hackathons & Workshops */}
        <FlagshipSection onOpenRegister={handleOpenGeneralRegister} />
        <WorkshopsSection onOpenRegister={handleOpenGeneralRegister} />

        {/* Schedule & Team */}
        <ScheduleSection />
        <TeamSection />

        {/* Sponsors, FAQ & CTA Banner matching reference image */}
        <SponsorsFaqSection onOpenRegister={handleOpenGeneralRegister} />
      </main>

      {/* Registration & Ticket Pass Generator Modal */}
      <RegistrationModal
        isOpen={registerModalOpen}
        onClose={() => setRegisterModalOpen(false)}
        preselectedEventId={preselectedEventId}
      />
    </div>
  );
}

export default App;
