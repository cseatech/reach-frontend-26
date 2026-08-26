import React, { useState } from 'react';
import { ChevronDown, HelpCircle, ArrowRight, Mail } from 'lucide-react';
import { SYNC_DATA } from '../data/syncData';

interface SponsorsFaqSectionProps {
  onOpenRegister: () => void;
}

export const SponsorsFaqSection: React.FC<SponsorsFaqSectionProps> = ({ onOpenRegister }) => {
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const toggleFaq = (idx: number) => {
    setOpenFaqIndex(openFaqIndex === idx ? null : idx);
  };

  return (
    <section id="sponsors" className="relative py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto font-jakarta">
      {/* Sponsors Grid */}
      <div className="mb-24">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <p className="text-xs font-semibold tracking-widest text-cyan-400 uppercase mb-2">
            SPONSORS & PARTNERS
          </p>
          <h2 className="font-jakarta text-3xl sm:text-4xl font-extrabold text-white">
            Supporting Innovation Across the Deep
          </h2>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {SYNC_DATA.sponsors.map((sp) => (
            <div
              key={sp.name}
              className="aquatic-card p-6 rounded-2xl border border-cyan-500/20 aquatic-card-hover flex flex-col items-center justify-center text-center group cursor-pointer"
            >
              <span className="text-3xl mb-2 group-hover:scale-125 transition-transform">
                {sp.logo}
              </span>
              <h3 className="font-jakarta text-sm font-bold text-white group-hover:text-cyan-300 transition-colors">
                {sp.name}
              </h3>
              <p className="text-[10px] font-mono text-slate-400 mt-1">
                {sp.category}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* FAQ Accordion */}
      <div id="faq" className="max-w-4xl mx-auto mb-28">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-cyan-950/80 border border-cyan-500/30 text-cyan-300 text-xs font-mono mb-3">
            <HelpCircle className="w-4 h-4 text-cyan-400" />
            <span>KNOWLEDGE BASE</span>
          </div>
          <h2 className="font-jakarta text-3xl sm:text-4xl font-extrabold text-white">
            Frequently Asked Questions
          </h2>
        </div>

        <div className="space-y-4">
          {SYNC_DATA.faqs.map((faq, idx) => {
            const isOpen = openFaqIndex === idx;
            return (
              <div
                key={faq.question}
                className="aquatic-card rounded-2xl border border-cyan-500/20 overflow-hidden transition-all"
              >
                <button
                  onClick={() => toggleFaq(idx)}
                  className="w-full p-5 text-left flex items-center justify-between gap-4 cursor-pointer focus:outline-none"
                >
                  <span className="font-jakarta text-base font-bold text-white hover:text-cyan-300 transition-colors">
                    {faq.question}
                  </span>
                  <div
                    className={`p-1.5 rounded-lg bg-cyan-950/80 border border-cyan-500/30 text-cyan-400 transition-transform duration-300 ${
                      isOpen ? 'rotate-180 bg-cyan-500 text-black' : ''
                    }`}
                  >
                    <ChevronDown className="w-4 h-4" />
                  </div>
                </button>

                {isOpen && (
                  <div className="px-5 pb-5 pt-1 text-sm text-slate-300 font-jakarta border-t border-cyan-500/10 leading-relaxed font-light">
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* CTA Bottom Banner (Matching reference image) */}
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

      {/* Bottom Footer (Matching reference image) */}
      <footer id="contact" className="pt-8 border-t border-cyan-500/20 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-jakarta text-slate-400">
        <p>© 2026 CSEA-CEG. All Rights Reserved.</p>

        {/* Social SVGs (Matching reference image) */}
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
          <a href="mailto:sync2026@cseaceg.org.in" className="text-slate-400 hover:text-cyan-400 transition-colors">
            <Mail className="w-4 h-4" />
          </a>
        </div>
      </footer>
    </section>
  );
};
