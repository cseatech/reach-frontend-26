import React from 'react';
import { ArrowRight, Mail } from 'lucide-react';
import sponsorsData from '../data/sponsors.json';
import contactsData from '../data/contacts.json';
import { DevelopersSection } from './DevelopersSection';

interface SponsorsFaqSectionProps {
  onOpenRegister: () => void;
}

export const SponsorsFaqSection: React.FC<SponsorsFaqSectionProps> = ({ onOpenRegister }) => {
  return (
    <div className="relative font-jakarta">
      {/* Sponsors Section */}
      <section id="sponsors" className="relative pt-24 pb-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <p className="text-xs font-semibold tracking-widest text-cyan-400 uppercase mb-2">
            SPONSORS & PARTNERS
          </p>
          <h2 className="font-jakarta text-3xl sm:text-4xl font-extrabold text-white">
            Supporting Innovation Across the Deep
          </h2>
          <div className="w-20 h-1 bg-gradient-to-r from-transparent via-cyan-400 to-transparent mx-auto mt-3 rounded-full shadow-[0_0_12px_#00f0ff]" />
        </div>

        <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8 sm:gap-10">
          {sponsorsData.map((sp) => (
            <a
              key={sp.name}
              href={sp.website}
              target="_blank"
              rel="noreferrer"
              className="aquatic-card p-8 sm:p-10 rounded-3xl border border-cyan-500/30 aquatic-card-hover flex flex-col items-center justify-between text-center group cursor-pointer shadow-[0_15px_40px_rgba(0,10,30,0.6)] hover:border-cyan-400/60 hover:shadow-[0_0_35px_rgba(0,240,255,0.3)] transition-all duration-300 min-h-[240px]"
            >
              {/* Category Pill Tag */}
              <span className="text-xs font-mono uppercase tracking-widest text-cyan-300 px-4 py-1.5 rounded-full bg-cyan-950/80 border border-cyan-500/30 mb-6">
                {sp.category}
              </span>

              {/* Stored Image File from public/sponsors/ */}
              <div className="h-20 sm:h-24 w-full flex items-center justify-center mb-6">
                <img
                  src={sp.logo}
                  alt={sp.name}
                  className="max-h-16 sm:max-h-20 max-w-[220px] object-contain group-hover:scale-105 transition-transform duration-300 filter drop-shadow-[0_0_15px_rgba(0,240,255,0.3)]"
                  loading="lazy"
                />
              </div>

              {/* Sponsor Name */}
              <div>
                <h3 className="font-outfit text-xl sm:text-2xl font-extrabold text-white group-hover:text-cyan-300 transition-colors">
                  {sp.name}
                </h3>
              </div>
            </a>
          ))}
        </div>
      </section>

      {/* Developers Section: Circular 6-Member Auto-Revolving Carousel after Sponsors */}
      <DevelopersSection />

      {/* Contact Us & CTA Banner */}
      <section id="contact-section" className="relative pb-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        {/* Contact Us */}
        <div className="mb-20">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <p className="text-xs font-semibold tracking-widest text-cyan-400 uppercase mb-2">
              REACH OUT
            </p>
            <h2 className="font-jakarta text-3xl sm:text-4xl font-extrabold text-white">
              Contact Us
            </h2>
            <div className="w-20 h-1 bg-gradient-to-r from-transparent via-cyan-400 to-transparent mx-auto mt-3 rounded-full shadow-[0_0_12px_#00f0ff]" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {contactsData.map((c) => (
              <div
                key={`${c.name}-${c.phone}`}
                className="aquatic-card p-5 rounded-2xl border border-cyan-500/20 aquatic-card-hover flex flex-col items-center text-center"
              >
                <h3 className="font-jakarta text-sm font-bold text-white">{c.name}</h3>
                <p className="text-[10px] font-mono text-cyan-400 mt-1 uppercase tracking-wide">{c.role}</p>
                <a href={`tel:${c.phone.replace(/\s+/g, '')}`} className="text-xs text-slate-300 mt-2 hover:text-cyan-300 transition-colors">
                  {c.phone}
                </a>
                <a href={`mailto:${c.email}`} className="text-[11px] text-slate-400 mt-1 hover:text-cyan-300 transition-colors break-all">
                  {c.email}
                </a>
              </div>
            ))}
          </div>
        </div>

        {/* CTA Bottom Banner */}
        <div className="p-8 sm:p-12 rounded-3xl aquatic-card border border-cyan-500/30 shadow-[0_0_50px_rgba(0,240,255,0.2)] relative overflow-hidden mb-16">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6 relative z-10">
            <div>
              <h3 className="font-jakarta text-2xl sm:text-4xl font-extrabold text-white mb-2">
                Be a part of something extraordinary.
              </h3>
              <p className="text-slate-300 text-sm font-light">
                Join us at SYNC and make waves together.
              </p>
            </div>

            <button
              onClick={onOpenRegister}
              className="btn-pill-glow px-8 py-3.5 rounded-full font-jakarta font-bold text-xs tracking-wider uppercase flex items-center gap-2 cursor-pointer flex-shrink-0"
            >
              <span>REGISTER NOW</span>
              <ArrowRight className="w-4 h-4 text-cyan-300" />
            </button>
          </div>
        </div>

        {/* Bottom Footer */}
        <footer id="contact" className="pt-8 border-t border-cyan-500/20 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-jakarta text-slate-400">
          <p>© 2025 CSEA-CEG. All Rights Reserved.</p>

          {/* Social SVGs */}
          <div className="flex items-center gap-4">
            {/* Instagram */}
            <a href="https://instagram.com" target="_blank" rel="noreferrer" className="text-slate-400 hover:text-cyan-400 transition-colors">
              <svg viewBox="0 0 24 24" className="w-4 h-4 fill-none stroke-current stroke-2">
                <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
              </svg>
            </a>

            {/* LinkedIn */}
            <a href="https://linkedin.com" target="_blank" rel="noreferrer" className="text-slate-400 hover:text-cyan-400 transition-colors">
              <svg viewBox="0 0 24 24" className="w-4 h-4 fill-none stroke-current stroke-2">
                <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
                <rect x="2" y="9" width="4" height="12" />
                <circle cx="4" cy="4" r="2" />
              </svg>
            </a>

            {/* GitHub */}
            <a href="https://github.com" target="_blank" rel="noreferrer" className="text-slate-400 hover:text-cyan-400 transition-colors">
              <svg viewBox="0 0 24 24" className="w-4 h-4 fill-none stroke-current stroke-2">
                <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" />
              </svg>
            </a>

            {/* Mail */}
            <a href="mailto:sync25@cseaceg.org.in" className="text-slate-400 hover:text-cyan-400 transition-colors">
              <Mail className="w-4 h-4" />
            </a>
          </div>
        </footer>
      </section>
    </div>
  );
};
